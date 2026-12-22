"use client";

import { useEffect, useState } from "react";
import Art from "./Art";
import type { Project } from "@/lib/data";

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