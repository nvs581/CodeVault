import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["lightningcss"],
  outputFileTracingIncludes: {
    "/api/css": [
      "./node_modules/lightningcss/**/*",
      "./node_modules/lightningcss-linux-x64-gnu/**/*",
    ],
  },
};

export default nextConfig;
