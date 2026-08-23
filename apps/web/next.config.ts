import type { NextConfig } from "next";
import path from "node:path";

const isWindows = process.platform === "win32";

const nextConfig: NextConfig = {
  output: isWindows ? undefined : "standalone",
  outputFileTracingRoot: isWindows ? undefined : path.join(process.cwd(), "../.."),
  transpilePackages: ["@lost-found/shared"],
};

export default nextConfig;
