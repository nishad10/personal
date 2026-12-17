"use client";
import { useEffect, useState } from "react";
import { reportView } from "@/lib/visit-client";

/** "N views" for a page, from the site's own visit log. Shows nothing until a count is known. */
export default function ViewCount({ path }: { path: string }) {
  const [views, setViews] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    void reportView(path).then((n) => { if (live) setViews(n); });
    return () => { live = false; };
  }, [path]);
  if (views === null || views < 1) return null;
  return (
    <>
      <span className="dot" />
      <span>{views.toLocaleString("en-US")} {views === 1 ? "view" : "views"}</span>
    </>
  );
}
