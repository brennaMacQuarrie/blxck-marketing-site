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
  /** Logo close-up, shown on hover and on the item page. */
  closeup?: string;
  variants: ShopVariant[];
};

type Copy = Pick<ShopProduct, "slug" | "name" | "blurb" | "facts" | "imageAlt"> & {
  order: number;
  /** `photo` is the Printful photo the close-up was made from. If the design changes, the close-up is dropped. */
  closeup?: { src: string; photo: string };
};

const hoodie = (order: number, slug: string, name: string, imageAlt: string, closeup: Copy["closeup"], fabric = "Cotton and polyester fleece"): Copy => ({
  order,
  slug,
  name,
  blurb: "The BLXCK logo sits just above the pocket.",
  facts: ["Unisex, regular fit", fabric, "Midweight, 8 oz"],
  imageAlt,
  closeup,
});

/** Our wording for each product, keyed by Printful product id. Others show their Printful name. */
const copy: Record<number, Copy> = {
  511370462: hoodie(1, "hoodie", "BLXCK Hoodie", "Black hoodie with a tonal BLXCK logo above the pocket", { src: "/shop/black-logo.webp", photo: "0a8fc78d8b801b7a90d75f14031cfc51" }, "52% cotton, 48% polyester fleece"),
  513471178: hoodie(2, "heather-hoodie", "Heather BLXCK Hoodie", "Black heather hoodie with a tonal BLXCK logo above the pocket", { src: "/shop/heather-logo.webp", photo: "2db4321c3f946da3d34192a3e3634483" }),
  513466349: hoodie(3, "blue-hoodie", "Blue BLXCK Hoodie", "Royal blue hoodie with a white BLXCK logo above the pocket", { src: "/shop/blue-logo.webp", photo: "c4366552b101b0207cbb56a43df35954" }),
  513423014: hoodie(4, "gray-hoodie", "Gray BLXCK Hoodie", "Light gray hoodie with a black BLXCK logo above the pocket", { src: "/shop/gray-logo.webp", photo: "032327577d873c703b1262d1a473f1f3" }),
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
            closeup: c?.closeup && full.sync_product.thumbnail_url.includes(c.closeup.photo) ? c.closeup.src : undefined,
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
