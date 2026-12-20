import type { NextConfig } from "next";

// On Vercel a missing API_URL would silently point the live site at "localhost", so stop the build.
if (process.env.VERCEL && !process.env.API_URL) throw new Error("Set API_URL in the Vercel project settings");

const API_URL = process.env.API_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  // The browser calls /api/... on the website's own address, and Next.js passes it on to Express.
  // So the login cookie belongs to the website and there are no CORS problems.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
