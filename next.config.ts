import type { NextConfig } from "next";

const config: NextConfig = {
  // Preview only. Remove this and the robots entry in app/layout.tsx when the site is released.
  headers: async () => [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }],
};
export default config;
