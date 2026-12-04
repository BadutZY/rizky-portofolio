"use client";

import { useState } from "react";
import Icon from "./Icon";
import type { Skill } from "@/lib/data";

const devicon = (name: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${name}/${name}-original.svg`;

export default function SkillIcon({ skill, size = 34 }: { skill: Skill; size?: number }) {
  const [failed, setFailed] = useState(false);

  if (!skill.logo || failed) return <Icon name={skill.icon ?? "code"} size={size - 6} />;

  const src = skill.logo.startsWith("/") || skill.logo.startsWith("http") ? skill.logo : devicon(skill.logo);
  return (
    <img
      className={`sk-logo${skill.mono ? " sk-logo-mono" : ""}`}
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}