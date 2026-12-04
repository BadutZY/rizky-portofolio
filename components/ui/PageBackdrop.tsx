"use client";

import { useEffect, useRef } from "react";
import { whenGo } from "@/lib/motion";

export type BackdropVariant = "home" | "about" | "projects" | "experience" | "skills" | "contact";

const load = (v: BackdropVariant) => {
  switch (v) {
    case "home":
      return import("@/lib/bg/home");
    case "about":
      return import("@/lib/bg/about");
    case "projects":
      return import("@/lib/bg/projects");
    case "experience":
      return import("@/lib/bg/experience");
    case "skills":
      return import("@/lib/bg/skills");
    case "contact":
      return import("@/lib/bg/contact");
  }
};

export default function PageBackdrop({ variant }: { variant: BackdropVariant }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    let dead = false;
    let stop = () => {};
    let stopGo = () => {};
    (async () => {
      const [{ mountBackdrop }, mod] = await Promise.all([import("@/lib/bg/engine"), load(variant)]);
      if (dead) return;
      stop = mountBackdrop(c, mod.default, variant === "home" ? { maxDpr: 1.25 } : undefined);
      stopGo = whenGo(() => c.classList.add("on"));
    })();
    return () => {
      dead = true;
      stop();
      stopGo();
    };
  }, [variant]);

  return <canvas ref={ref} className="pbg" data-v={variant} aria-hidden />;
}
