import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const assetCache = { key: "Cache-Control", value: "public, max-age=31536000, immutable" };

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  experimental: {
    inlineCss: true,
  },

  webpack(config, { webpack, isServer, dev }) {
    if (!isServer && !dev) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /build[\\/]polyfills[\\/]polyfill-module(\.js)?$/,
          path.join(__dirname, "lib/empty-polyfill.js"),
        ),
      );
    }
    return config;
  },

  async redirects() {
    return [
      { source: "/opengraph-image", destination: "/og/home", permanent: false },
    ];
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/",
        headers: [
          { key: "Link", value: '</llms.txt>; rel="alternate"; type="text/plain", </profile.json>; rel="alternate"; type="application/json"' },
        ],
      },
      { source: "/:all*(webp|png|jpg|jpeg|svg|glb|ico)", headers: [assetCache] },
    ];
  },
};

export default nextConfig;