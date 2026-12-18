"use client";

import { useEffect, useState } from "react";
import Art from "./Art";
import type { Project } from "@/lib/data";

/* Gambar yang punya versi kecil 960px (`nama-960.webp`) di /public/projects.
   Nilainya adalah lebar asli gambar. Di mobile browser memilih versi 960px,
   bukan gambar 1900px untuk kotak yang hanya selebar ~320px. */
const WIDTHS: Record<string, number> = {
  "/projects/badutzy-studio.webp": 1903,
  "/projects/badutzy-studio/tablet.webp": 1031,
  "/projects/badutzy-website.webp": 1906,
  "/projects/badutzy/tablet.webp": 1150,
  "/projects/boxsiege-website.webp": 1908,
  "/projects/boxsiege/tablet.webp": 1148,
  "/projects/chained-together.webp": 1911,
  "/projects/chained-together/tablet.webp": 1086,
  "/projects/class-website.webp": 1916,
  "/projects/class/tablet.webp": 1156,
  "/projects/equinox-website.webp": 1907,
  "/projects/equinox/tablet.webp": 1083,
  "/projects/fritzy-force/tablet.webp": 1153,
  "/projects/fritzyforce-website.webp": 1916,
  "/projects/jkt48-guess-who.webp": 1919,
  "/projects/jkt48-guess-who/tablet.webp": 1163,
  "/projects/jkt48-stream.webp": 1912,
  "/projects/jkt48-stream/tablet.webp": 1154,
  "/projects/jkt48-website.webp": 1911,
  "/projects/jkt48/tablet.webp": 1153,
  "/projects/quiz-materi.webp": 1918,
  "/projects/quiz-materi/tablet.webp": 1162,
  "/projects/solar-system.webp": 1916,
  "/projects/solar-system/tablet.webp": 1160,
  "/projects/super-pixel-website.webp": 1904,
  "/projects/super-pixel/tablet.webp": 1077,
  "/projects/trash-collector.webp": 1901,
  "/projects/trash-collector/tablet.webp": 1080,
  "/projects/valo-guess-who.webp": 1916,
  "/projects/valo-guess-who/tablet.webp": 1159,
  "/projects/vyrezta-website.webp": 1903,
  "/projects/vyrezta/tablet.webp": 1144,
};

const SIZES_CARD = "(max-width: 700px) calc(100vw - 2.5rem), (max-width: 1100px) 60vw, 720px";
const SIZES_WIDE = "(max-width: 700px) calc(100vw - 2.5rem), (max-width: 1100px) 90vw, 1100px";

function responsive(src: string, wide: boolean) {
  const w = WIDTHS[src];
  if (!w) return {};
  return {
    srcSet: `${src.replace(/\.webp$/, "-960.webp")} 960w, ${src} ${w}w`,
    sizes: wide ? SIZES_WIDE : SIZES_CARD,
  };
}

export default function CoverImage({ p, lazy = true }: { p: Project; lazy?: boolean }) {
  const imgs = p.images && p.images.length > 1 ? p.images : null;
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!imgs) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % imgs.length), 4000);
    return () => window.clearInterval(t);
  }, [imgs]);

  const alt = `${p.title}, ${p.kind.toLowerCase()} project by Rizky Maulana Putra`;

  if (!imgs) {
    return p.image ? (
      <img
        src={p.image}
        {...responsive(p.image, !lazy)}
        alt={alt}
        loading={lazy ? "lazy" : undefined}
        decoding="async"
      />
    ) : (
      <Art kind={p.art} />
    );
  }

  return (
    <div className="cover-stack">
      {imgs.map((src, k) => (
        <img
          key={src}
          src={src}
          {...responsive(src, !lazy)}
          alt={k === 0 ? alt : ""}
          aria-hidden={k === 0 ? undefined : true}
          className={k === i ? "on" : undefined}
          loading={lazy ? "lazy" : undefined}
          decoding="async"
          draggable={false}
        />
      ))}
    </div>
  );
}