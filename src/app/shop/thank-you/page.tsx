import type { Metadata } from "next";
import { finishOrder } from "@/lib/shop-orders";
import { site } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyBag } from "@/components/shop/EmptyBag";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

export default async function ThankYou({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const { order } = await searchParams;
  const result = typeof order === "string" ? await finishOrder(order) : null;

  return (
    <section className="pt-36 pb-28 md:pt-44">
      <div className="mx-auto max-w-3xl px-(--spacing-gutter)">
        {result?.paid && <EmptyBag />}
        <h1 className="text-[clamp(2.2rem,6vw,4rem)] leading-none text-hi">
          {result?.paid ? "Thank you." : "We can't confirm that order yet."}
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-mid">
          {result?.paid
            ? `Your order is in. A receipt is on its way to ${result.email}. Each piece is printed to order, so it needs a little time before it ships.`
            : "If you just paid, please refresh this page in a minute."}
        </p>
        <p className="mt-4 leading-relaxed text-mid">
          Questions? Email{" "}
          <a href={`mailto:${site.contact.email}`} className="text-hi underline underline-offset-4">{site.contact.email}</a>.
        </p>
        <ButtonLink href="/shop" className="mt-8">Back to the shop</ButtonLink>
      </div>
    </section>
  );
}
