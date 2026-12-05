"use client";

import { Braces } from "lucide-react";
import { useAtlasData } from "./AtlasDataProvider";

export default function StackStrip() {
  const { projects } = useAtlasData();
  const counts = new Map<string, { name: string; count: number }>();
  for (const project of projects) {
    for (const name of project.technologies) {
      const key = name.toLowerCase();
      const entry = counts.get(key);
      if (entry) entry.count += 1;
      else counts.set(key, { name, count: 1 });
    }
  }
  const stack = [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 7);
  if (!stack.length) return null;
  return <div className="atlas-stack" aria-label="Technologies used in projects">
    <div className="atlas-shell atlas-stack-inner">
      <span className="stack-label">Project stack</span>
      <ul style={{ flexWrap: "wrap", paddingBlock: 13 }}>{stack.map(({ name }) =>
        <li key={name}><Braces aria-hidden="true" /><span>{name}</span></li>
      )}</ul>
    </div>
  </div>;
}
