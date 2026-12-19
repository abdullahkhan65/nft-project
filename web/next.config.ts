import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Fonts read from disk by the share-image route must ship with the serverless function.
  outputFileTracingIncludes: {
    "/api/card/[address]": ["./src/assets/fonts/**", "./src/assets/og-art/**"],
  },
  partialPrefetching: true,
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
