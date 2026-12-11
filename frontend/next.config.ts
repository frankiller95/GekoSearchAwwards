import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exportación estática (carpeta out/) para servirla desde Laravel en hosting compartido.
  // Cache Components y Partial Prefetching no son compatibles con output: "export".
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  cacheComponents: false,
  partialPrefetching: false,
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
