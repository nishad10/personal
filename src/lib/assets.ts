import fs from "node:fs";
import path from "node:path";

/**
 * Returns `localPath` when that file exists in /public, otherwise `fallback`.
 * Lets the site build even when an image has not been added to the repo yet.
 */
export function assetOr(localPath: string, fallback: string): string {
  const onDisk = path.join(process.cwd(), "public", localPath.replace(/^\//, ""));
  return fs.existsSync(onDisk) ? localPath : fallback;
}
