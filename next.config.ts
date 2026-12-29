import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // The home hero falls back to the GitHub avatar when public/profile.jpg
    // is absent (see src/lib/assets.ts); next/image needs the host allowed.
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }],
  },
  // visits.ts classifies paths via blog.ts, which reads content/blog from
  // the filesystem at request time (process.cwd()-joined, so the tracer
  // cannot follow it). Include the posts explicitly in every function that
  // imports the visit log, or blog visits silently group as "(other)".
  outputFileTracingIncludes: {
    "/api/visit": ["./content/blog/**/*"],
    "/api/visit/flush": ["./content/blog/**/*"],
    "/api/stats": ["./content/blog/**/*"],
  },
  // Deliberately no script-src CSP here: the inline theme-init script and
  // the tau-prolog playground (eval) make a strict policy a separate,
  // careful project. These headers are the safe subset — MIME-sniff,
  // referrer and clickjacking hardening (HSTS is Vercel's edge default).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        // Playground data chunks: unfingerprinted file names, changed only
        // on redeploy — an hour of freshness plus a day of
        // stale-while-revalidate keeps repeat playground sessions local.
        source: "/data/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
    ];
  },
  turbopack: {
    resolveAlias: {
      // Tau Prolog's core references these only on Node.js code paths (file
      // consult and terminal input) that the browser demo never takes.
      fs: { browser: "./src/lib/empty.ts" },
      path: { browser: "./src/lib/empty.ts" },
      child_process: { browser: "./src/lib/empty.ts" },
      "readline-sync": { browser: "./src/lib/empty.ts" },
    },
  },
};

export default nextConfig;
