import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@recebeai/domain",
    "@recebeai/application",
    "@recebeai/infrastructure",
  ],
};

export default nextConfig;
