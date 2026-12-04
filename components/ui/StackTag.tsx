"use client";

import SkillIcon from "./SkillIcon";
import { skills, tools, type Skill } from "@/lib/data";

const lookup = new Map<string, Skill>();
for (const t of tools) lookup.set(t.name.toLowerCase(), t);
for (const g of skills) for (const s of g.items) lookup.set(s.name.toLowerCase(), s);

export default function StackTag({ name }: { name: string }) {
  const skill = lookup.get(name.toLowerCase());
  return (
    <li>
      {skill ? <SkillIcon skill={skill} size={18} /> : null}
      {name}
    </li>
  );
}
