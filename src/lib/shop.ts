/**
 * Merch shop. Products, prices and stock come from the Printful store
 * (manual order / API type), refreshed every 10 minutes.
 * Env: PRINTFUL_TOKEN.
 */
const API = "https://api.printful.com";
const STORE_ID = "19273995";

/** Flat rate per order, Canada only, in cents. Printful charges us about $11 to $17. */
export const shippingCents = 1500;

export type ShopVariant = { id: number; size: string; cents: number; available: boolean };
export type ShopProduct = {
  id: number;
  name: string;
  blurb: string;
  facts: string[];
  image: string;
  imageAlt: string;
  variants: ShopVariant[];
};

/** Our wording for each product, keyed by Printful product id. Others show their Printful name. */
const copy: Record<number, Pick<ShopProduct, "name" | "blurb" | "facts" | "imageAlt"> & { order: number }> = {
  511370462: {
    order: 1,
    name: "BLXCK Hoodie",
    blurb: "Black on black, with the BLXCK outline just above the pocket.",
    facts: ["Unisex, regular fit", "52% cotton, 48% polyester fleece", "Midweight, 8 oz"],
    imageAlt: "Front of a black hoodie with a tonal BLXCK logo above the pocket",
  },
  511690944: {
    order: 2,
    name: "BLXCK Tee",
    blurb: "Black on black, with a small BLXCK logo at the back of the neck.",
    facts: ["Unisex", "100% ring-spun cotton", "Lightweight, 4.5 oz"],
    imageAlt: "Back of a black t-shirt with a small tonal BLXCK logo below the collar",
  },
};

type PfVariant = {
  id: number;
  size: string;
  retail_price: string;
  currency: string;
  synced: boolean;
  is_ignored: boolean;
  availability_status: string;
};
type PfProduct = { id: number; name: string; thumbnail_url: string; is_ignored: boolean };

async function printful<T>(path: string): Promise<T> {
  const token = process.env.PRINTFUL_TOKEN?.trim();
  if (!token) throw new Error("PRINTFUL_TOKEN is not set");
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}`, "X-PF-Store-Id": STORE_ID },
    next: { revalidate: 600 },
  });
  if (!res.ok) throw new Error(`Printful ${path} returned ${res.status}`);
  return (await res.json()).result as T;
}

/** Everything for sale, or null when Printful can't be reached. */
export async function getShopProducts(): Promise<ShopProduct[] | null> {
  try {
    const list = await printful<PfProduct[]>("/store/products?limit=100");
    const products = await Promise.all(
      list
        .filter((p) => !p.is_ignored)
        .map(async (p) => {
          const full = await printful<{ sync_product: PfProduct; sync_variants: PfVariant[] }>(`/store/products/${p.id}`);
          const c = copy[p.id];
          return {
            id: p.id,
            name: c?.name ?? p.name,
            blurb: c?.blurb ?? "",
            facts: c?.facts ?? [],
            image: full.sync_product.thumbnail_url,
            imageAlt: c?.imageAlt ?? p.name,
            variants: full.sync_variants
              .filter((v) => v.synced && !v.is_ignored && v.currency === "CAD" && Number(v.retail_price) > 0)
              .map((v) => ({
                id: v.id,
                size: v.size,
                cents: Math.round(Number(v.retail_price) * 100),
                available: v.availability_status === "active",
              })),
          };
        }),
    );
    return products
      .filter((p) => p.variants.length > 0)
      .sort((a, b) => (copy[a.id]?.order ?? 99) - (copy[b.id]?.order ?? 99));
  } catch (err) {
    console.error("Shop products unavailable:", err);
    return null;
  }
}
