"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ShopProduct } from "@/lib/shop";
import { Button } from "@/components/ui/Button";
import { addOne, money } from "./bag";

/** Light backdrop: black garments with a black logo vanish on the dark page. */
export function ProductPhoto({ product, sizes, className = "" }: { product: ShopProduct; sizes: string; className?: string }) {
  return (
    <div className="relative aspect-square overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#f4f5f7,#bcbebe)]">
      <Image
        src={product.image}
        alt={product.imageAlt}
        fill
        priority
        sizes={sizes}
        className={`object-contain p-4 mix-blend-multiply md:p-6 ${className}`}
      />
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
