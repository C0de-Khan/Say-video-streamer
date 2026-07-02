import type { NextConfig } from "next";
import os from "node:os";

function getAllowedDevOrigins() {
  const origins = new Set<string>(["localhost", "127.0.0.1"]);

  for (const interfaces of Object.values(os.networkInterfaces())) {
    for (const info of interfaces ?? []) {
      if (info.family === "IPv4" && !info.internal) {
        origins.add(info.address);
      }
    }
  }

  return [...origins];
}

const nextConfig: NextConfig = {
  allowedDevOrigins: getAllowedDevOrigins(),
};

export default nextConfig;
