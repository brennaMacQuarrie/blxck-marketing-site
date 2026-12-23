import type { Metadata } from "next";
import { connection } from "next/server";
import { getShopProducts, shippingCents } from "@/lib/shop";
import { site } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { Eclipse } from "@/components/ui/Eclipse";
import { ShopFront } from "@/components/shop/ShopFront";

/** Preview only: not linked, not in the sitemap, and hidden from search until launch. */
export const metadata: Metadata = {
  title: "Shop",
  description: "BLXCK hoodies and tees, printed to order and shipped across Canada.",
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
            <h1 className="font-heading text-[clamp(2.6rem,8vw,6rem)] font-normal leading-[0.98] tracking-[-0.01em] text-hi">
              Shop.
            </h1>
          </Reveal>
          <Reveal fade={false} delay={0.05}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mid">
              Black on black. Printed to order and shipped across Canada.
            </p>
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
