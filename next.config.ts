import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prevent source maps from leaking internal paths in production
  productionBrowserSourceMaps: false,

  // Security: add headers to all pages
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },

  // Allow images from external domains used in alumni section
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ui-avatars.com" },
    ],
  },

  // Server-side packages that should not be bundled for client
  serverExternalPackages: ["pdf-parse", "firebase-admin"],
};

export default nextConfig;
