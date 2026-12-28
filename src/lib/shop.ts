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
  /** Address of the item's page: /shop/<slug>. */
  slug: string;
  /** Printful's id for the blank garment (size charts). */
  catalogId: number | null;
  name: string;
  blurb: string;
  facts: string[];
  image: string;
  imageAlt: string;
  /** Our own cutout and logo close-up. Without them the Printful photo is shown as is. */
  art?: { cutout: string; closeup: string; closeupAlt: string };
  variants: ShopVariant[];
};

/** Our wording for each product, keyed by Printful product id. Others show their Printful name. */
const copy: Record<number, Pick<ShopProduct, "slug" | "name" | "blurb" | "facts" | "imageAlt" | "art"> & { order: number }> = {
  511370462: {
    order: 1,
    slug: "hoodie",
    name: "BLXCK Hoodie",
    blurb: "The BLXCK outline sits just above the pocket.",
    facts: ["Unisex, regular fit", "52% cotton, 48% polyester fleece", "Midweight, 8 oz"],
    imageAlt: "Front of a black hoodie with a tonal BLXCK logo above the pocket",
    art: { cutout: "/shop/hoodie.webp", closeup: "/shop/hoodie-logo.webp", closeupAlt: "Close-up of the BLXCK logo above the hoodie pocket" },
  },
  511690944: {
    order: 2,
    slug: "tee",
    name: "BLXCK Tee",
    blurb: "A small BLXCK logo sits at the back of the neck.",
    facts: ["Unisex", "100% ring-spun cotton", "Lightweight, 4.5 oz"],
    imageAlt: "Back of a black t-shirt with a small tonal BLXCK logo below the collar",
    art: { cutout: "/shop/tee.webp", closeup: "/shop/tee-logo.webp", closeupAlt: "Close-up of the BLXCK logo below the tee collar" },
  },
};

type PfVariant = {
  id: number;
  size: string;
  product?: { product_id: number };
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
            slug: c?.slug ?? String(p.id),
            catalogId: full.sync_variants[0]?.product?.product_id ?? null,
            name: c?.name ?? p.name,
            blurb: c?.blurb ?? "",
            facts: c?.facts ?? [],
            image: full.sync_product.thumbnail_url,
            imageAlt: c?.imageAlt ?? p.name,
            art: c?.art,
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

export type SizeChart = { sizes: string[]; rows: { label: string; values: string[] }[] };

type PfSizes = {
  size_tables?: {
    type: string;
    measurements: { type_label: string; values: { size: string; value?: string; min_value?: string; max_value?: string }[] }[];
  }[];
};

const chartLabels: Record<string, string> = { Chest: "Fits chest", Length: "Garment length" };

/** Measurements in inches for the sizes we sell, or null if Printful has none. */
export async function getSizeChart(product: ShopProduct): Promise<SizeChart | null> {
  if (!product.catalogId) return null;
  try {
    const data = await printful<PfSizes>(`/products/${product.catalogId}/sizes?unit=inches`);
    const table = data.size_tables?.find((t) => t.type === "measure_yourself");
    if (!table) return null;
    const sizes = product.variants.map((v) => v.size);
    return {
      sizes,
      rows: table.measurements.map((m) => ({
        label: chartLabels[m.type_label] ?? m.type_label,
        values: sizes.map((size) => {
          const v = m.values.find((x) => x.size === size);
          if (!v) return "";
          return v.value?.trim() ?? `${v.min_value?.trim()}–${v.max_value?.trim()}`;
        }),
      })),
    };
  } catch (err) {
    console.error("Size chart unavailable:", err);
    return null;
  }
}
