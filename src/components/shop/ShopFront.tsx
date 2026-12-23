"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ShopProduct } from "@/lib/shop";
import { Button } from "@/components/ui/Button";

const MAX_QTY = 10;
const money = (cents: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(cents / 100);

/** Bag: Printful variant id → quantity. */
type Bag = Record<number, number>;

function ProductCard({ product, onAdd }: { product: ShopProduct; onAdd: (variantId: number) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const variant = product.variants.find((v) => v.id === picked);
  const prices = product.variants.map((v) => v.cents);
  const low = Math.min(...prices);
  const price = variant ? money(variant.cents) : `${low === Math.max(...prices) ? "" : "From "}${money(low)}`;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-ink/70">
      {/* Light backdrop: black garments with a black logo vanish on the dark page. */}
      <div className="relative aspect-square bg-[radial-gradient(circle_at_50%_40%,#f4f5f7,#bcbebe)]">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          priority
          sizes="(min-width: 1152px) 540px, (min-width: 768px) 46vw, 92vw"
          className="object-contain p-4 mix-blend-multiply md:p-6"
        />
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-2xl text-hi">{product.name}</h2>
          <p className="text-lg font-semibold tabular-nums text-hi" aria-live="polite">{price}</p>
        </div>
        {product.blurb && <p className="mt-3 leading-relaxed text-mid">{product.blurb}</p>}
        {product.facts.length > 0 && (
          <ul className="mt-4 space-y-1 text-sm text-lo">
            {product.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-hi">Size</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <label key={v.id} className={v.available ? "cursor-pointer" : "cursor-not-allowed"}>
                <input
                  type="radio"
                  name={`size-${product.id}`}
                  className="peer sr-only"
                  checked={picked === v.id}
                  disabled={!v.available}
                  onChange={() => setPicked(v.id)}
                />
                <span className="flex h-11 min-w-11 items-center justify-center rounded-lg border border-white/15 px-3 text-sm font-medium text-hi transition-colors hover:border-white/40 peer-checked:border-hi peer-checked:bg-hi peer-checked:text-void peer-disabled:border-white/5 peer-disabled:text-lo peer-disabled:line-through peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal">
                  {v.size}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-auto pt-8">
          <Button
            type="button"
            className="w-full py-3 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!variant}
            onClick={() => variant && onAdd(variant.id)}
          >
            {variant ? "Add to bag" : "Choose a size"}
          </Button>
        </div>
      </div>
    </article>
  );
}

export function ShopFront({ products, shippingCents }: { products: ShopProduct[]; shippingCents: number }) {
  const [bag, setBag] = useState<Bag>({});
  const [notice, setNotice] = useState("");
  // The floating bag button would cover the bag itself, so hide it there.
  const bagRef = useRef<HTMLElement>(null);
  const [bagInView, setBagInView] = useState(false);
  useEffect(() => {
    if (!bagRef.current) return;
    const seen = new IntersectionObserver(([e]) => setBagInView(e.isIntersecting));
    seen.observe(bagRef.current);
    return () => seen.disconnect();
  }, []);

  const lines = products.flatMap((product) =>
    product.variants.filter((v) => bag[v.id]).map((variant) => ({ product, variant, qty: bag[variant.id] })),
  );
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.variant.cents, 0);

  const setQty = (id: number, qty: number) =>
    setBag((b) => {
      const next = { ...b };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(qty, MAX_QTY);
      return next;
    });

  const add = (id: number) => {
    const product = products.find((p) => p.variants.some((v) => v.id === id));
    const size = product?.variants.find((v) => v.id === id)?.size;
    setQty(id, (bag[id] ?? 0) + 1);
    setNotice(`${product?.name}, size ${size}, is in your bag.`);
  };

  const step =
    "flex h-11 w-11 items-center justify-center text-lg text-hi transition-colors hover:bg-white/10 disabled:opacity-40";

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={add} />
        ))}
      </div>

      <p className="sr-only" role="status">{notice}</p>

      {count > 0 && !bagInView && (
        <a
          href="#bag"
          className="fixed bottom-5 right-5 z-40 rounded-full bg-hi px-5 py-3 text-sm font-semibold text-void shadow-lg shadow-black/40 transition-colors hover:bg-white"
        >
          View bag ({count})
        </a>
      )}

      <section ref={bagRef} id="bag" aria-labelledby="bag-title" className="mt-16 scroll-mt-28 md:mt-20">
        <h2 id="bag-title" className="text-[clamp(1.8rem,4vw,2.8rem)] text-hi">Your bag.</h2>
        {lines.length === 0 ? (
          <p className="mt-4 text-mid">Nothing in here yet. Pick a size above to get started.</p>
        ) : (
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
            <ul className="divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-ink/70 px-6">
              {lines.map(({ product, variant, qty }) => (
                <li key={variant.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
                  <div className="min-w-40 flex-1">
                    <p className="font-semibold text-hi">{product.name}</p>
                    <p className="mt-1 text-sm text-mid">Size {variant.size}</p>
                  </div>
                  <div className="flex items-center overflow-hidden rounded-lg border border-white/15">
                    <button type="button" className={step} aria-label={`Remove one ${product.name}, size ${variant.size}`} onClick={() => setQty(variant.id, qty - 1)}>
                      −
                    </button>
                    <span className="w-8 text-center text-sm tabular-nums text-hi">{qty}</span>
                    <button type="button" className={step} disabled={qty >= MAX_QTY} aria-label={`Add one ${product.name}, size ${variant.size}`} onClick={() => setQty(variant.id, qty + 1)}>
                      +
                    </button>
                  </div>
                  <p className="w-20 text-right font-semibold tabular-nums text-hi">{money(variant.cents * qty)}</p>
                </li>
              ))}
            </ul>
            <div className="rounded-2xl border border-white/[0.08] bg-ink/70 p-6">
              <dl className="space-y-3 text-sm tabular-nums">
                <div className="flex justify-between text-mid"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
                <div className="flex justify-between text-mid"><dt>Shipping in Canada</dt><dd>{money(shippingCents)}</dd></div>
                <div className="flex justify-between border-t border-white/[0.08] pt-3 text-base font-semibold text-hi"><dt>Total before tax</dt><dd>{money(subtotal + shippingCents)}</dd></div>
              </dl>
              <Button type="button" disabled className="mt-6 w-full cursor-not-allowed py-3 opacity-50">
                Checkout
              </Button>
              <p className="mt-3 text-center text-sm text-lo">Checkout is off in this preview.</p>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
