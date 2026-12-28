import { createCheckout } from "@/lib/shop-orders";
import { isProvince, postalCode } from "@/lib/shop-tax";

const MAX_LINES = 20;
const MAX_QTY = 10;

const bad = (error: string, status = 400) => Response.json({ error }, { status });

/** The address the shopper is on. Behind Vercel, request.url can be http, which Stripe refuses for live payments. */
function origin(request: Request) {
  const host = request.headers.get("host") ?? new URL(request.url).host;
  return `${host.startsWith("localhost") ? "http" : "https"}://${host}`;
}

/** Takes the bag and delivery address, returns the Stripe payment page. Prices are never read from the browser. */
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") return bad("Something went wrong. Please try again.");

  const text = (k: string, max: number) => String(data[k] ?? "").trim().slice(0, max);
  const province = text("province", 2);
  const to = { name: text("name", 100), email: text("email", 200), address1: text("address1", 150), address2: text("address2", 100), city: text("city", 80) };
  if (!to.name || !to.address1 || !to.city || !isProvince(province)) return bad("Please fill in your name and full address.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to.email)) return bad("Please check your email address.");
  const postal = postalCode(text("postal", 10), province);
  if (!postal) return bad("That postal code doesn't match the province. Please check both.");

  const items = Object.entries((data.items ?? {}) as Record<string, unknown>).map(([id, q]) => [Number(id), Number(q)] as const);
  if (!items.length) return bad("Your bag is empty.");
  if (items.length > MAX_LINES || items.some(([id, q]) => !Number.isSafeInteger(id) || id <= 0 || !Number.isInteger(q) || q < 1 || q > MAX_QTY)) {
    return bad("Something in your bag isn't right. Please remove it and add it again.");
  }

  try {
    const result = await createCheckout(new Map(items), { ...to, province, postal }, origin(request));
    if ("url" in result) return Response.json(result);
    return result.error === "stock"
      ? bad("Something in your bag just sold out. Please refresh the page and try again.", 409)
      : bad("The shop is taking a short break. Please try again soon.", 503);
  } catch (err) {
    console.error("Checkout failed:", err);
    return bad("We couldn't open the payment page. You haven't been charged. Please try again.", 502);
  }
}
