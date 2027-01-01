import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // the depth reader is large and rarely changes, so a browser fetches it once
  headers: async () => [{ source: "/depth/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] }],
};

export default nextConfig;
