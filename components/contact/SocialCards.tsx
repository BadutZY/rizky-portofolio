"use client";

import { useRef } from "react";
import { site, socials } from "@/lib/data";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import Magnetic from "@/components/ui/Magnetic";
import CopyEmail from "@/components/pages/CopyEmail";
import { scrambleTo } from "@/lib/scramble";
import { ripple } from "./fx";

type Item = { label: string; href: string; icon: string; handle: string; mail?: boolean };

/** One big row per platform. The fill sweeps in from the side the pointer entered, the handle decodes, the arrow flies out. */
function Row({ s, i }: { s: Item; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const handle = useRef<HTMLElement>(null);
  const cancel = useRef<() => void>(() => {});

  const enter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (el) {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ox", e.clientY < r.top + r.height / 2 ? "0%" : "100%");
    }
    if (handle.current) {
      cancel.current();
      cancel.current = scrambleTo(handle.current, s.handle, 520);
    }
  };
  const leave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--ox", e.clientY < r.top + r.height / 2 ? "0%" : "100%");
  };

  const link = (
    <Magnetic strength={0.05}>
      <a
        ref={ref}
        className="ct-row ct-rip spot"
        href={s.href}
        {...(s.mail ? {} : { target: "_blank", rel: "noreferrer" })}
        data-cursor={s.label}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onPointerDown={ripple}
      >
        <span className="ct-row-n">0{i + 1}</span>
        <span className="cinfo-ic ct-row-ic">
          <Icon name={s.icon} size={22} />
        </span>
        <span className="ct-row-txt">
          <b>{s.label}</b>
          <em ref={handle}>{s.handle}</em>
        </span>
        <span className="ct-row-go" aria-hidden>
          <Icon name="arrow-up-right" size={22} className="ct-go-a" />
          <Icon name="arrow-up-right" size={22} className="ct-go-b" />
        </span>
      </a>
    </Magnetic>
  );

  return (
    <Reveal as="li" delay={i * 110} variant="up">
      {s.mail ? (
        <div className="ct-row-mail">
          {link}
          <CopyEmail className="ct-copy-row" size={22} />
        </div>
      ) : (
        link
      )}
    </Reveal>
  );
}

/** Big links to the social accounts, where a direct message works best. Once site.email is filled in (lib/data.ts), an Email row with a copy button is added at the bottom. */
export default function SocialCards() {
  const items: Item[] = [...socials];
  if (site.email.trim()) items.push({ label: "Email", href: `mailto:${site.email}`, icon: "mail", handle: site.email, mail: true });

  return (
    <div className="form-card ct-card" id="ct-start">
      <p className="ct-kicker">
        <i /> Direct message
      </p>
      <h2 className="sc-t ct-title">Let&apos;s talk</h2>
      <p className="lead lead-mut">The easiest way to reach me is a direct message. Pick whichever platform you like best.</p>
      <ul className="ct-rows">
        {items.map((s, i) => (
          <Row key={s.label} s={s} i={i} />
        ))}
      </ul>
    </div>
  );
}