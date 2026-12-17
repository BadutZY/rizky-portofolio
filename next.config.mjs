const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

/** Static assets are not fingerprinted, so cache for a day and revalidate in the background. */
const assetCache = { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" };

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  async redirects() {
    return [
      // The old Open Graph image URL now lives under /og.
      { source: "/opengraph-image", destination: "/og/home", permanent: false },
    ];
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Lets crawlers and AI agents discover the machine-readable versions from any page.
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
