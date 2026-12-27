import React from "react";

type Props = {};

const skillGroups = [
  {
    category: "Language",
    items: ["HTML", "CSS", "JavaScript", "TypeScript"],
  },
  {
    category: "Framework",
    items: ["React.js", "Next.js", "React Native"],
  },
  {
    category: "Styling",
    items: ["Tailwind CSS", "Antd", "Mantine", "Shadcn"],
  },
  {
    category: "Architecture",
    items: ["Monorepo", "Micro Frontend", "SOLID"],
  },
  {
    category: "Build Tools",
    items: ["PNPM", "Vite", "Turborepo", "Nx"],
  },
];

export default function TerminalSkills({}: Props) {
  return (
    <div className="mb-4 space-y-2.5">
      <h6 className="text-accent_primary font-semibold">Skills :</h6>
      {skillGroups.map((group) => (
        <div key={group.category} className="text-xs">
          <span className="text-accent_secondary font-medium">
            {group.category}
          </span>
          <span className="text-slate-400"> : </span>
          <span className="text-slate-200">{group.items.join(", ")}</span>
        </div>
      ))}
    </div>
  );
}
