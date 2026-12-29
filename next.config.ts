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
