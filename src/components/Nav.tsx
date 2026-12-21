"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/homelab", label: "Homelab" },
  { href: "/blog", label: "Blog" },
  { href: "/social", label: "Social" },
];

type Theme = "horizon" | "singularity";

/** Horizon / Singularity switch. The active side is styled from the
 *  [data-theme] attribute on <html> (set pre-paint by the layout script),
 *  so it is right even before hydration; this only flips the attribute,
 *  remembers the choice, and keeps aria-pressed in sync. */
function ThemeToggle() {
  const [theme, setThemeState] = useState<Theme | null>(null);

  useEffect(() => {
    const t = document.documentElement.getAttribute("data-theme");
    setThemeState(t === "horizon" ? "horizon" : "singularity");
  }, []);

  const setTheme = (t: Theme) => {
    document.documentElement.setAttribute("data-theme", t);
    try {
      localStorage.setItem("theme", t);
    } catch {}
    setThemeState(t);
  };

  return (
    <div className="theme-toggle" role="group" aria-label="Site theme">
      <button type="button" className="tt-opt tt-horizon" aria-pressed={theme === "horizon"} onClick={() => setTheme("horizon")}>
        Horizon
      </button>
      <span className="tt-sep" aria-hidden="true">/</span>
      <button type="button" className="tt-opt tt-singularity" aria-pressed={theme === "singularity"} onClick={() => setTheme("singularity")}>
        Singularity
      </button>
    </div>
  );
}

export default function Nav({ handle }: { handle: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Link href="/" className="brand" aria-label={`${handle}, home`}>
          <span className="brand-dot" />
          {handle}
        </Link>
        <div className="nav-right">
          <nav id="site-nav" className={`nav-links${open ? " open" : ""}`} aria-label="Main">
            {links.map((l) => (
              <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
          <button
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
