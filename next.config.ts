
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  sassOptions: {
    quietDeps: true,
  },
};

export default nextConfig;
