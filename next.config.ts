import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The private data files live in data/ (pulled in by scripts/pull-private.mjs). Ship them with the API routes.
  outputFileTracingIncludes: {
    "/api/*": ["./data/launches.sqlite", "./data/library.json"],
  },
};

export default nextConfig;
