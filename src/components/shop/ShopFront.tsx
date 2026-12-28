"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ShopProduct } from "@/lib/shop";
import { Button } from "@/components/ui/Button";
import { BuyBox, ProductPhoto } from "./BuyBox";
import { MAX_QTY, money, setQty, useBag } from "./bag";

function ProductCard({ product }: { product: ShopProduct }) {
  const href = `/shop/${product.slug}`;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-ink/70 transition-colors hover:border-white/25">
      <Link href={href} className="group block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal" aria-label={`View the ${product.name}`}>
        <ProductPhoto
          product={product}
          sizes="(min-width: 1152px) 540px, (min-width: 768px) 46vw, 92vw"
          zoom
        />
      </Link>
      <div className="flex flex-1 flex-col p-6 md:p-8">
        <h2 className="text-2xl text-hi">
          <Link href={href} className="underline-offset-4 hover:underline">{product.name}</Link>
        </h2>
        {product.blurb && <p className="mt-3 leading-relaxed text-mid">{product.blurb}</p>}
        <Link href={href} className="mt-3 w-fit text-sm font-semibold text-hi underline underline-offset-4 hover:text-teal">
          Details and size chart
        </Link>
        <BuyBox product={product} />
      </div>
    </article>
  );
}

export function ShopFront({ products, shippingCents }: { products: ShopProduct[]; shippingCents: number }) {
  const bag = useBag();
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

  const step =
    "flex h-11 w-11 items-center justify-center text-lg text-hi transition-colors hover:bg-white/10 disabled:opacity-40";

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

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
                    <Link href={`/shop/${product.slug}`} className="font-semibold text-hi underline-offset-4 hover:underline">{product.name}</Link>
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
