"use client";

import { Fragment, useEffect, useRef } from "react";
import { whenGo } from "@/lib/motion";
import { attachTitleGlitch } from "@/lib/title-glitch";
import { attachAsciiLens } from "@/lib/ascii-lens";

const LAYERS = ["r", "c", "s1", "s2", "x"] as const;

export default function GlitchTitle({
  text,
  delay = 150,
  stagger = 30,
}: {
  text: string;
  delay?: number;
  stagger?: number;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    let io: IntersectionObserver | undefined;
    const stop = whenGo(() => {
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            el.classList.add("in");
            io?.disconnect();
          }
        },
        { rootMargin: "0px 0px -5% 0px", threshold: 0.1 },
      );
      io.observe(el);
    });
    return () => {
      stop();
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !inner || !canvas) return;
    const stopGlitch = attachTitleGlitch(inner);
    const stopLens = attachAsciiLens(wrap, inner, canvas);
    return () => {
      stopGlitch();
      stopLens();
    };
  }, [text]);

  const words = text.split(" ");
  let n = 0;

  return (
    <span ref={wrapRef} className="gt-wrap">
      <span
        ref={innerRef}
        className="st gt"
        aria-hidden
        style={{ "--base": `${delay}ms`, "--gap": `${stagger}ms` } as React.CSSProperties}
      >
        {words.map((w, wi) => (
          <Fragment key={wi}>
            <span className="st-word gt-word" data-gword>
              {Array.from(w).map((c, ci) => (
                <span key={ci} className="st-mask">
                  <span className="st-c" style={{ "--i": n++ } as React.CSSProperties}>
                    {c}
                  </span>
                </span>
              ))}
              {LAYERS.map((k) => (
                <span key={k} className="gt-ov" data-k={k}>
                  {Array.from(w).map((c, ci) => (
                    <span key={ci} className="st-mask">
                      {c}
                    </span>
                  ))}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </span>
      <canvas ref={canvasRef} className="gt-canvas" aria-hidden />
    </span>
  );
}
