import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";

// Geist Mono is only used for tiny labels, so it must not compete with the
// hero for preload bandwidth on every page. The geist package's font object
// always preloads, so the same variable woff2 is self-hosted here with
// preload off and font-display: swap (the CSS variable name is unchanged).
const GeistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  preload: false,
  display: "swap",
  adjustFontFallback: false,
  fallback: [
    "ui-monospace",
    "SFMono-Regular",
    "Roboto Mono",
    "Menlo",
    "Monaco",
    "Liberation Mono",
    "DejaVu Sans Mono",
    "Courier New",
    "monospace",
  ],
  weight: "100 900",
});
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Starfield from "@/components/Starfield";
import VisitBeacon from "@/components/VisitBeacon";
import { Analytics } from "@vercel/analytics/next";
import { site, activeSocials } from "@content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nishad10.vercel.app"),
  title: { default: `${site.name} · ${site.role}`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    type: "website",
    url: "/",
    siteName: site.name,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: `${site.name} — ${site.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
    images: ["/og.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

// Structured data for search engines: who this is and what the site is.
// Built from content/site.ts so it cannot drift from the visible copy.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: site.name,
      jobTitle: site.role,
      worksFor: { "@type": "Organization", name: site.company },
      url: "https://nishad10.vercel.app/",
      sameAs: activeSocials.map((s) => s.url),
    },
    {
      "@type": "WebSite",
      name: site.name,
      url: "https://nishad10.vercel.app/",
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {/* Before first paint: pick the theme (a saved choice wins, else the
            system preference — light lands on horizon, dark on singularity)
            and mark JS as available so reveal animations only hide content
            when they can also show it. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var t=null;try{t=localStorage.getItem('theme');}catch(e){}if(t!=='horizon'&&t!=='singularity'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'horizon':'singularity';}document.documentElement.setAttribute('data-theme',t);document.documentElement.classList.add('js');})();",
          }}
        />
        <a className="skip" href="#main">Skip to content</a>
        <div className="backdrop" aria-hidden="true">
          <Starfield />
          <div className="orb a" />
          <div className="orb b" />
        </div>
        <Nav handle={site.handle} />
        <main id="main">{children}</main>
        <Footer />
        {/* Vercel Web Analytics: cookieless page-view counts, shown per page in the Vercel dashboard. */}
        <Analytics />
        {/* The site's own visit log (kept indefinitely): see src/lib/visits.ts. */}
        <VisitBeacon />
      </body>
    </html>
  );
}
