/** @type {import("next").NextConfig} */
const nextConfig = {
  images: { unoptimized: true, remotePatterns: [{ protocol: "https", hostname: "**" }] },
  experimental: { serverComponentsExternalPackages: ["bcryptjs"] },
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
};
module.exports = nextConfig;
