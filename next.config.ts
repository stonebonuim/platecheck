import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["typeorm", "better-sqlite3", "reflect-metadata"],
    experimental: {
    serverMinification: false,
  },
};

export default nextConfig;
