import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // the depth reader and the music are large and rarely change, so a browser fetches them once
  headers: async () => ["/depth/:file*", "/music/:file*"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] })),
};

export default nextConfig;
