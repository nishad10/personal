/**
 * Where the visit log is kept.
 *
 *  - On Vercel: a private Vercel Blob store connected to the project
 *    (it provides BLOB_READ_WRITE_TOKEN). Nothing in it is publicly readable.
 *  - Locally: a folder, when VISIT_LOG_DIR is set (used for testing).
 *  - Otherwise: no store. Visits are still buffered in the runtime cache and
 *    written out once a store is connected.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

export type StoreKind = "blob" | "folder" | "none";

export function storeKind(): StoreKind {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.VISIT_LOG_DIR) return "folder";
  return "none";
}

/** Read a text file from the store. Returns null when it does not exist. */
export async function readText(name: string): Promise<string | null> {
  const kind = storeKind();
  if (kind === "blob") {
    const { get } = await import("@vercel/blob");
    // useCache: false reads from origin so a file that was just rewritten is never stale.
    const res = await get(name, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200) return null;
    return await new Response(res.stream).text();
  }
  if (kind === "folder") {
    try {
      return await fs.readFile(path.join(process.env.VISIT_LOG_DIR as string, name), "utf8");
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw err;
    }
  }
  return null;
}

/** Write (or replace) a text file in the store. */
export async function writeText(name: string, body: string, contentType: string): Promise<void> {
  const kind = storeKind();
  if (kind === "blob") {
    const { put } = await import("@vercel/blob");
    await put(name, body, { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType });
    return;
  }
  if (kind === "folder") {
    const file = path.join(process.env.VISIT_LOG_DIR as string, name);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, body, "utf8");
    return;
  }
  throw new Error("No visit store is configured");
}
