import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dashboard moved from /desk. Query strings such as ?from= are carried over.
  redirects: async () => [{ source: "/desk", destination: "/app", permanent: false }],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
