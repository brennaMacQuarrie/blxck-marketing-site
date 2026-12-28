import { syncOrders } from "@/lib/shop-orders";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Run by Vercel every 10 minutes (vercel.json). Repeat runs never duplicate an order. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const allowed = secret
    ? request.headers.get("authorization") === `Bearer ${secret}`
    : request.headers.get("user-agent")?.startsWith("vercel-cron/");
  if (!allowed) return new Response("Not found", { status: 404 });
  try {
    const failed = await syncOrders();
    return Response.json({ ok: failed === 0 }, { status: failed ? 500 : 200 });
  } catch (err) {
    console.error("Shop sync failed:", err);
    return Response.json({ ok: false }, { status: 500 });
  }
}
