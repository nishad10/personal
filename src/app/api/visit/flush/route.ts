import { flush } from "@/lib/visits";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Daily Vercel Cron job (see vercel.json): writes buffered visits to the store so a quiet
 * day is never left sitting in the buffer. Calling it by hand does no harm: it only ever
 * writes what is already buffered, and never more than once an hour.
 *
 * Fails closed, like /api/stats: if CRON_SECRET is not set the endpoint refuses to run
 * at all (503) rather than flushing for anyone who asks. Vercel sends the secret as
 * the cron's Authorization bearer automatically.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) {
    return Response.json(
      { error: "Flush is not set up yet: the CRON_SECRET environment variable is missing." },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const result = await flush(true);
  return Response.json(result, { headers: { "cache-control": "no-store" } });
}
