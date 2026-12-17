import { flush } from "@/lib/visits";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Daily Vercel Cron job (see vercel.json): writes buffered visits to the store so a quiet
 * day is never left sitting in the buffer. Calling it by hand does no harm: it only ever
 * writes what is already buffered, and never more than once an hour.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const result = await flush(true);
  return Response.json(result, { headers: { "cache-control": "no-store" } });
}
