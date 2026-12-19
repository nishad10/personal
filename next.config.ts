import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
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
