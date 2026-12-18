import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "lenis/dist/lenis.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Intro from "@/components/layout/Intro";
import Cursor from "@/components/layout/Cursor";
import ScrollProgress from "@/components/layout/ScrollProgress";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Providers from "@/components/layout/Providers";
import Spotlight from "@/components/layout/Spotlight";
import TransitionProvider from "@/components/layout/TransitionProvider";
import JsonLd from "@/components/seo/JsonLd";
import { socials } from "@/lib/data";
import { siteGraph, siteMeta } from "@/lib/seo";
import "./globals.css";

const font = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font",
});

export const metadata: Metadata = siteMeta();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

const boot = `try{var d=document.documentElement;d.dataset.theme=localStorage.getItem('theme')||'dark';if(sessionStorage.getItem('intro'))d.dataset.intro='skip'}catch(e){}`;

/* Warna dasar langsung ada di HTML: tidak ada layar putih sebelum CSS selesai dimuat
   (memperbaiki frame kosong di awal dan menurunkan Speed Index). */
const critical = `html{background:#000}html[data-theme="light"]{background:#fff}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={font.variable} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: critical }} />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
        {socials.map((s) => (
          <link key={s.href} rel="me" href={s.href} />
        ))}
        <noscript>
          <style>{`.intro,.curtain{display:none!important}html:not([data-ready]){overflow:auto!important}.hl>span,.st-c{transform:none!important}.fade,.rv{opacity:1!important;transform:none!important;clip-path:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <JsonLd data={siteGraph()} />
        <SmoothScroll />
        <Providers>
        <Spotlight />
        <TransitionProvider>
          <Intro />
          <ScrollProgress />
          <Cursor />
          <Header />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer />
        </TransitionProvider>
        </Providers>
      </body>
    </html>
  );
}