import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import { getShopProducts, shippingCents } from "@/lib/shop";
import { site } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { Eclipse } from "@/components/ui/Eclipse";
import { ShopFront } from "@/components/shop/ShopFront";

/** Preview only: not linked, not in the sitemap, and hidden from search until launch. */
export const metadata: Metadata = {
  title: "BLXCK Apparel",
  description: "Hoodies and tees from BLXCK Marketing.",
  robots: { index: false, follow: false },
};

export default async function ShopPage() {
  // Load at request time so a Printful outage can never break a site build.
  await connection();
  const products = await getShopProducts();

  return (
    <>
      <section className="space-bg-1 relative overflow-hidden pt-32 pb-14 md:pt-40">
        <Eclipse
          color="teal"
          className="left-1/2 top-[-18%] h-[56vmin] w-[80vmin] -translate-x-1/2 opacity-30"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-(--spacing-gutter)">
          <Reveal fade={false}>
            <h1>
              <Image
                src="/shop/blxck-apparel.webp"
                alt="BLXCK Apparel"
                width={1600}
                height={500}
                priority
                sizes="(min-width: 768px) 672px, 92vw"
                className="-ml-[min(3.8%,1.6rem)] h-auto w-full max-w-2xl"
              />
            </h1>
          </Reveal>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-(--spacing-gutter)">
          {products?.length ? (
            <ShopFront products={products} shippingCents={shippingCents} />
          ) : (
            <p className="max-w-xl text-lg leading-relaxed text-mid">
              The shop is taking a short break. Please check back soon, or email{" "}
              <a href={`mailto:${site.contact.email}`} className="text-hi underline underline-offset-4">
                {site.contact.email}
              </a>
              .
            </p>
          )}
        </div>
      </section>
    </>
  );
}
