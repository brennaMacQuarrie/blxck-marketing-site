"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { isProvince, provinces, taxOn } from "@/lib/shop-tax";
import { money, type Bag } from "./bag";

const field =
  "mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-void px-3 text-base text-hi outline-none transition-colors focus:border-teal";

function Field({ label, name, ...rest }: { label: string; name: string } & React.ComponentProps<"input">) {
  return (
    <label className="block text-sm text-mid">
      {label}
      <input name={name} className={field} required {...rest} />
    </label>
  );
}

/** Totals, delivery address and the button that opens Stripe's payment page. */
export function Checkout({ items, subtotal, shippingCents }: { items: Bag; subtotal: number; shippingCents: number }) {
  const [province, setProvince] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const tax = isProvince(province) ? taxOn(subtotal + shippingCents, province) : null;
  const total = subtotal + shippingCents + (tax?.cents ?? 0);

  async function pay(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const address = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/shop/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...address, items }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.assign(data.url);
        return;
      }
      setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("We couldn't reach the shop. Please check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={pay} className="rounded-2xl border border-white/[0.08] bg-ink/70 p-6">
      <h3 className="text-lg text-hi">Ship to</h3>
      <div className="mt-4 space-y-4">
        <Field label="Full name" name="name" autoComplete="name" maxLength={100} />
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={200} />
        <Field label="Street address" name="address1" autoComplete="address-line1" maxLength={150} />
        <Field label="Apartment or unit (optional)" name="address2" autoComplete="address-line2" maxLength={100} required={false} />
        <Field label="City" name="city" autoComplete="address-level2" maxLength={80} />
        <label className="block text-sm text-mid">
          Province or territory
          <select name="province" required autoComplete="address-level1" value={province} onChange={(e) => setProvince(e.target.value)} className={field}>
            <option value="" disabled>Choose one</option>
            {Object.entries(provinces).map(([code, p]) => (
              <option key={code} value={code}>{p.name}</option>
            ))}
          </select>
        </label>
        <Field label="Postal code" name="postal" autoComplete="postal-code" maxLength={7} />
      </div>
      <dl className="mt-6 space-y-3 border-t border-white/[0.08] pt-6 text-sm tabular-nums">
        <div className="flex justify-between text-mid"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
        <div className="flex justify-between text-mid"><dt>Shipping in Canada</dt><dd>{money(shippingCents)}</dd></div>
        <div className="flex justify-between text-mid"><dt>{tax?.label ?? "Tax"}</dt><dd>{tax ? money(tax.cents) : "Choose a province"}</dd></div>
        <div className="flex justify-between border-t border-white/[0.08] pt-3 text-base font-semibold text-hi"><dt>{tax ? "Total" : "Total before tax"}</dt><dd>{money(total)}</dd></div>
      </dl>
      <Button type="submit" disabled={busy} className="mt-6 w-full py-3 disabled:cursor-wait disabled:opacity-60">
        {busy ? "Opening payment page…" : "Continue to payment"}
      </Button>
      <p role="alert" className="mt-3 text-center text-sm text-hi">{error}</p>
      <p className="mt-1 text-center text-sm text-mid">You&apos;ll pay by card on Stripe&apos;s secure page.</p>
    </form>
  );
}
