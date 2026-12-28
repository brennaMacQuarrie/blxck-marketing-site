/**
 * Checkout and fulfilment.
 * 1. createCheckout: prices the bag from Printful and opens a Stripe payment page.
 * 2. fulfil: once Stripe says it's paid, adds the order to Printful as a DRAFT.
 *    Runs from the thank-you page, and every 10 minutes from /api/shop/sync for
 *    anyone who paid but closed the tab. Safe to run twice for the same order.
 * Env: STRIPE_SECRET_KEY, PRINTFUL_TOKEN.
 */
import { createHash } from "node:crypto";
import { enquiryInbox, sendEmail } from "@/lib/email";
import { getShopProducts, printfulHeaders, shippingCents } from "@/lib/shop";
import { provinces, taxOn, type Province } from "@/lib/shop-tax";
import { site } from "@/lib/site";

export type Address = { name: string; email: string; address1: string; address2: string; city: string; province: Province; postal: string };

type Session = {
  id: string;
  url: string | null;
  payment_status: "paid" | "unpaid" | "no_payment_required";
  amount_total: number | null;
  customer_email: string | null;
  metadata: Record<string, string> | null;
};

async function stripe<T>(path: string, body?: URLSearchParams): Promise<T> {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: { Authorization: `Bearer ${key}` },
    body,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Stripe ${res.status} (${data?.error?.param ?? data?.error?.type}): ${data?.error?.message}`);
  return data as T;
}

/** Returns the Stripe payment page address, or a reason the bag can't be sold. */
export async function createCheckout(bag: Map<number, number>, to: Address, origin: string): Promise<{ url: string } | { error: "unavailable" | "stock" }> {
  const products = await getShopProducts();
  if (!products) return { error: "unavailable" };
  const lines = [];
  for (const [id, qty] of bag) {
    const product = products.find((p) => p.variants.some((v) => v.id === id));
    const variant = product?.variants.find((v) => v.id === id);
    if (!product || !variant?.available) return { error: "stock" };
    lines.push({ name: `${product.name}, size ${variant.size}`, cents: variant.cents, qty });
  }
  const goods = lines.reduce((n, l) => n + l.cents * l.qty, 0);
  const tax = taxOn(goods + shippingCents, to.province);

  const form = new URLSearchParams({
    mode: "payment",
    "allowed_payment_method_types[0]": "card",
    customer_email: to.email,
    success_url: `${origin}/shop/thank-you?order={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/shop#bag`,
    "payment_intent_data[receipt_email]": to.email,
    "payment_intent_data[description]": "BLXCK Apparel order",
  });
  [...lines, { name: "Shipping in Canada", cents: shippingCents, qty: 1 }, { name: tax.label, cents: tax.cents, qty: 1 }].forEach((l, i) => {
    form.set(`line_items[${i}][quantity]`, String(l.qty));
    form.set(`line_items[${i}][price_data][currency]`, "cad");
    form.set(`line_items[${i}][price_data][unit_amount]`, String(l.cents));
    form.set(`line_items[${i}][price_data][product_data][name]`, l.name);
  });
  const meta = { shop: "blxck", items: [...bag].map(([id, q]) => `${id}:${q}`).join(","), goods, tax: tax.cents, shipping: shippingCents, ...to };
  for (const [k, v] of Object.entries(meta)) if (v !== "") form.set(`metadata[${k}]`, String(v));

  const session = await stripe<Session>("checkout/sessions", form);
  if (!session.url) throw new Error("Stripe returned no payment page");
  return { url: session.url };
}

async function printfulOrder(path: string, body?: unknown) {
  const res = await fetch(`https://api.printful.com/orders${path}`, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: { ...printfulHeaders(), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => null) };
}

/** Printful allows 32 characters, so the Stripe id is shortened to a fixed code. */
const orderCode = (sessionId: string) => createHash("sha256").update(sessionId).digest("hex").slice(0, 32);

const dollars = (cents: string | number) => (Number(cents) / 100).toFixed(2);

async function fulfil(s: Session): Promise<void> {
  const m = s.metadata;
  if (m?.shop !== "blxck" || s.payment_status !== "paid") return;
  const code = orderCode(s.id);
  const existing = await printfulOrder(`/@${code}`);
  if (existing.status === 200) return;
  if (existing.status !== 404) throw new Error(`Printful order lookup returned ${existing.status}`);

  // No `confirm`, so Printful keeps it as a draft: not printed or billed until approved there.
  const made = await printfulOrder("", {
    external_id: code,
    recipient: {
      name: m.name,
      email: m.email,
      address1: m.address1,
      address2: m.address2 ?? "",
      city: m.city,
      state_code: m.province,
      country_code: "CA",
      zip: m.postal,
    },
    items: m.items.split(",").map((i) => {
      const [id, quantity] = i.split(":").map(Number);
      return { sync_variant_id: id, quantity };
    }),
    retail_costs: { currency: "CAD", subtotal: dollars(m.goods), shipping: dollars(m.shipping), tax: dollars(m.tax) },
  });
  if (made.status !== 200) {
    // The page and the sync can race: whoever lost finds the order already there.
    if ((await printfulOrder(`/@${code}`)).status === 200) return;
    throw new Error(`Printful order for ${s.id} returned ${made.status}: ${JSON.stringify(made.data?.error)}`);
  }

  await sendEmail({
    to: enquiryInbox(site.contact.email),
    replyTo: m.email,
    subject: `New shop order: $${dollars(s.amount_total ?? 0)} from ${m.name}`,
    text: [
      `${m.name} (${m.email}) paid $${dollars(s.amount_total ?? 0)}.`,
      `Ships to ${m.city}, ${provinces[m.province as Province]?.name ?? m.province}.`,
      "",
      `It's waiting in Printful as a draft, order ${made.data?.result?.id}. Nothing is printed until you approve it:`,
      "https://www.printful.com/dashboard/default/orders",
    ].join("\n"),
  });
}

/** For the thank-you page. True once Stripe says the order is paid. */
export async function finishOrder(sessionId: string): Promise<{ paid: boolean; email: string } | null> {
  if (!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(sessionId)) return null;
  let session: Session;
  try {
    session = await stripe<Session>(`checkout/sessions/${sessionId}`);
  } catch (err) {
    console.error("Order lookup failed:", err);
    return null;
  }
  if (session.metadata?.shop !== "blxck") return null;
  // The customer has paid either way, so a Printful hiccup is left for the sync to retry.
  await fulfil(session).catch((err) => console.error("Order not in Printful yet:", err));
  return { paid: session.payment_status === "paid", email: session.customer_email ?? "" };
}

/** Catches paid orders from the last 3 days that never reached Printful. */
export async function syncOrders() {
  const since = Math.floor(Date.now() / 1000) - 3 * 24 * 60 * 60;
  let after = "", failed = 0, more = true;
  while (more) {
    const page = await stripe<{ data: Session[]; has_more: boolean }>(
      `checkout/sessions?status=complete&limit=100&created[gte]=${since}${after && `&starting_after=${after}`}`,
    );
    for (const s of page.data) {
      try {
        await fulfil(s);
      } catch (err) {
        failed++;
        console.error("Shop sync:", err);
      }
    }
    after = page.data.at(-1)?.id ?? "";
    more = page.has_more && !!after;
  }
  return failed;
}
