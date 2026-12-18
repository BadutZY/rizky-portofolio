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

/** Aset di /public tidak punya hash di nama file. Cache 1 tahun supaya lolos audit
 *  "Gunakan durasi cache yang efisien". Kalau suatu gambar diganti isinya, ubah juga
 *  nama filenya (mis. logo.webp -> logo-v2.webp) agar pengunjung dapat versi baru. */
const assetCache = { key: "Cache-Control", value: "public, max-age=31536000, immutable" };

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  experimental: {
    /* CSS di-inline ke HTML, jadi tidak ada lagi file CSS yang memblokir render
       (audit "Permintaan pemblokiran render" + rantai dependensi jaringan). */
    inlineCss: true,
  },

  /* Next.js 15 selalu menyertakan polyfill (Array.prototype.at/flat/flatMap,
     Object.fromEntries/hasOwn, String.prototype.trimStart/trimEnd) ke bundle utama.
     Semua fitur itu sudah ada di browser modern (Chrome 92+, Safari 15.4+, Firefox 90+),
     jadi polyfill-nya diganti modul kosong. Ini yang menghapus audit "JavaScript Versi Lama". */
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