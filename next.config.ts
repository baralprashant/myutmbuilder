import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // Signing up and signing in are one action with Google. Handled here
        // rather than as a page so old links get a real 308 instead of a
        // prerendered 200 that redirects in the browser.
        source: "/sign-up",
        destination: "/sign-in",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
