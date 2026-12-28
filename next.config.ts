import type { NextConfig } from "next";

// `output: "standalone"` is enabled for the Docker image (NEXT_STANDALONE=1).
// Local `npm run build && npm start` uses the regular Next server.
const nextConfig: NextConfig = {
  ...(process.env.NEXT_STANDALONE === "1" ? { output: "standalone" as const } : {}),
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
