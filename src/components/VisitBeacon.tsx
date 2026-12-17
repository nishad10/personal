"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { reportView } from "@/lib/visit-client";

/** Tells the site's own visit log about each page view. Renders nothing. */
export default function VisitBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || pathname.startsWith("/stats")) return;
    void reportView(pathname);
  }, [pathname]);
  return null;
}
