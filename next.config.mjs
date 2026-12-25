/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The content security policy is set per request in src/proxy.ts, because it carries a one-time code.
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      ],
    }];
  },
  experimental: {
    // Going back to a page seen in the last minute is instant. Saving or posting clears this.
    staleTimes: { dynamic: 60 },
    serverActions: { bodySizeLimit: "1mb" },
  },
};

export default nextConfig;
