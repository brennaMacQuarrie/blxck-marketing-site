"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ShopProduct } from "@/lib/shop";
import { Button } from "@/components/ui/Button";
import { addOne, money } from "./bag";

/**
 * Garment on the galaxy. With `zoom`, hovering or focusing the parent `group`
 * fades in the logo close-up. Items without our own art keep a light backdrop,
 * because black garments vanish on the dark page.
 */
export function ProductPhoto({ product, sizes, zoom = false }: { product: ShopProduct; sizes: string; zoom?: boolean }) {
  const { art } = product;
  if (!art) {
    return (
      <div className="relative aspect-square overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#f4f5f7,#bcbebe)]">
        <Image src={product.image} alt={product.imageAlt} fill priority sizes={sizes} className="object-contain p-4 mix-blend-multiply md:p-6" />
      </div>
    );
  }
  return (
    <div className="relative aspect-square overflow-hidden bg-void">
      <Image src="/shop/galaxy.webp" alt="" fill priority sizes={sizes} className="object-cover object-[50%_45%]" />
      <Image
        src={art.cutout}
        alt={product.imageAlt}
        fill
        priority
        sizes={sizes}
        className="object-contain p-5 drop-shadow-[0_0_14px_rgba(159,216,255,0.65)] md:p-7"
      />
      {zoom && (
        <Image
          src={art.closeup}
          alt=""
          fill
          sizes={sizes}
          className="scale-105 object-cover opacity-0 transition duration-500 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
        />
      )}
    </div>
  );
}

/** Price, size picker and add-to-bag button. */
export function BuyBox({ product }: { product: ShopProduct }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [added, setAdded] = useState("");
  const variant = product.variants.find((v) => v.id === picked);
  const prices = product.variants.map((v) => v.cents);
  const low = Math.min(...prices);
  const price = variant ? money(variant.cents) : `${low === Math.max(...prices) ? "" : "From "}${money(low)}`;

  return (
    <div className="mt-auto pt-6">
      <p className="text-xl font-semibold tabular-nums text-hi" aria-live="polite">{price}</p>
      <fieldset className="mt-5">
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
                onChange={() => {
                  setPicked(v.id);
                  setAdded("");
                }}
              />
              <span className="flex h-11 min-w-11 items-center justify-center rounded-lg border border-white/15 px-3 text-sm font-medium text-hi transition-colors hover:border-white/40 peer-checked:border-hi peer-checked:bg-hi peer-checked:text-void peer-disabled:border-white/5 peer-disabled:text-lo peer-disabled:line-through peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal">
                {v.size}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Button
        type="button"
        className="mt-6 w-full py-3 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!variant}
        onClick={() => {
          if (!variant) return;
          addOne(variant.id);
          setAdded(`Size ${variant.size} is in your bag.`);
        }}
      >
        {variant ? "Add to bag" : "Choose a size"}
      </Button>
      <p role="status" className="mt-3 min-h-6 text-center text-sm text-mid">
        {added && (
          <>
            {added}{" "}
            <Link href="/shop#bag" className="font-semibold text-hi underline underline-offset-4">View bag</Link>
          </>
        )}
      </p>
    </div>
  );
}
