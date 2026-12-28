import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getShopProducts, getSizeChart, shippingCents } from "@/lib/shop";
import { BuyBox, ProductPhoto } from "@/components/shop/BuyBox";

type Props = { params: Promise<{ slug: string }> };

async function find(params: Props["params"]) {
  await connection();
  const { slug } = await params;
  return (await getShopProducts())?.find((p) => p.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await find(params);
  return {
    title: product?.name ?? "BLXCK Apparel",
    description: product?.blurb,
    robots: { index: false, follow: false },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await find(params);
  if (!product) notFound();
  const chart = await getSizeChart(product);

  return (
    <section className="pt-28 pb-20 md:pt-32 md:pb-28">
      <div className="mx-auto max-w-6xl px-(--spacing-gutter)">
        <Link href="/shop" className="text-sm text-mid transition-colors hover:text-hi">
          ← Back to the shop
        </Link>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div className="grid gap-4">
            <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
              <ProductPhoto product={product} sizes="(min-width: 1152px) 590px, (min-width: 1024px) 50vw, 92vw" />
            </div>
            {product.closeup && (
              <Image
                src={product.closeup}
                alt={`Close-up of the logo on the ${product.name}`}
                width={1100}
                height={1100}
                sizes="(min-width: 1152px) 590px, (min-width: 1024px) 50vw, 92vw"
                className="h-auto w-full rounded-2xl border border-white/[0.08]"
              />
            )}
          </div>
          <div>
            <h1 className="text-[clamp(2.2rem,5vw,3.6rem)] leading-none text-hi">{product.name}</h1>
            {product.blurb && <p className="mt-5 text-lg leading-relaxed text-mid">{product.blurb}</p>}
            <BuyBox product={product} />
            <ul className="mt-4 space-y-2 border-t border-white/[0.08] pt-6 text-sm text-mid">
              {product.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
              <li>Printed to order</li>
              <li>Ships anywhere in Canada for ${shippingCents / 100} per order</li>
            </ul>
          </div>
        </div>

        {chart && (
          <div className="mt-16 md:mt-20">
            <h2 className="text-[clamp(1.6rem,3.5vw,2.4rem)] text-hi">Size chart.</h2>
            <p className="mt-3 text-mid">In inches. Actual garments can vary by up to 2 inches.</p>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-white/[0.08] bg-ink/70" tabIndex={0} role="region" aria-label="Size chart">
              <table className="w-full text-left text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-white/[0.08] text-hi">
                    <th scope="col" className="px-5 py-4 font-semibold">Size</th>
                    {chart.rows.map((r) => (
                      <th key={r.label} scope="col" className="px-5 py-4 font-semibold">{r.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chart.sizes.map((size, i) => (
                    <tr key={size} className="border-b border-white/[0.05] text-mid last:border-0">
                      <th scope="row" className="px-5 py-3 font-semibold text-hi">{size}</th>
                      {chart.rows.map((r) => (
                        <td key={r.label} className="px-5 py-3">{r.values[i]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
