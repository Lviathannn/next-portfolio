import { useQuery } from "@tanstack/react-query";
import { Download, ExternalLink } from "lucide-react";
import { defaultLandingPageValues } from "@/features/landing-page/defaults";
import { useProjectsQuery } from "@/features/projects/projects-store";
import { useSkillsQuery } from "@/features/skills/skills-store";
import { getLandingPage } from "@/lib/landing-page-api";
import type { TerminalCommandFormValues } from "../schemas";
import type { TerminalBoundSource } from "../types";

type TerminalOutputPreviewProps = {
  value: Pick<
    TerminalCommandFormValues,
    | "command"
    | "description"
    | "outputType"
    | "boundSource"
    | "heading"
    | "subtitle"
    | "keyValueRows"
    | "timelineItems"
    | "groups"
    | "links"
    | "richTextHtml"
  >;
  showHelpPreview?: boolean;
};

function BoundSourcePreview({
  source,
  heading,
}: {
  source: TerminalBoundSource;
  heading: string;
}) {
  const { data: landingPageRes } = useQuery({
    queryKey: ["landing-page"],
    queryFn: getLandingPage,
  });
  const { data: skills = [] } = useSkillsQuery();
  const { data: projects = [] } = useProjectsQuery();

  const lp = landingPageRes?.data ?? defaultLandingPageValues;

  switch (source) {
    case "about":
      return (
        <div className="space-y-3">
          <div>
            <p className="text-primary mb-1 font-semibold">
              {heading || "About Me"} :
            </p>
            <p className="text-slate-300">{lp.about.description}</p>
          </div>
        </div>
      );

    case "experience":
      return (
        <div className="space-y-3">
          <p className="text-primary font-semibold">
            {heading || "Work Experience"} :
          </p>
          {lp.experience.items.map((exp, idx) => (
            <div
              key={`${exp.company}-${idx}`}
              className="border-primary/40 border-l-2 pl-3"
            >
              <p className="font-semibold text-white">
                {exp.role} <span className="text-primary">@ {exp.company}</span>
              </p>
              <p className="text-[11px] text-slate-400">
                {exp.startDate} – {exp.endDate} · {exp.location}
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-300">
                {exp.jobdesks.slice(0, 2).map((item, jIdx) => (
                  <li key={jIdx}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );

    case "education":
      return (
        <div className="space-y-3">
          <p className="text-primary font-semibold">
            {heading || "Education"} :
          </p>
          {lp.experience.educations.map((edu, idx) => (
            <div
              key={`${edu.institution}-${idx}`}
              className="border-primary/40 border-l-2 pl-3"
            >
              <p className="font-semibold text-white">
                {edu.institution}{" "}
                <span className="font-normal text-slate-400">
                  ({edu.period})
                </span>
              </p>
              <p className="text-sky-300">{edu.program}</p>
              {edu.skills.length > 0 && (
                <p className="mt-0.5 text-slate-300">
                  {edu.skills.join(" · ")}
                </p>
              )}
            </div>
          ))}
        </div>
      );

    case "skills": {
      const grouped = new Map<string, string[]>();
      for (const skill of skills) {
        const list = grouped.get(skill.type) ?? [];
        list.push(skill.name);
        grouped.set(skill.type, list);
      }
      const entries = Array.from(grouped.entries());

      return (
        <div className="space-y-2">
          <p className="text-primary font-semibold">{heading || "Skills"} :</p>
          {entries.length === 0 ? (
            <p className="text-slate-500">No skills added yet.</p>
          ) : (
            entries.map(([category, items]) => (
              <div key={category}>
                <span className="text-sky-300">{category}</span>
                <span className="text-slate-500"> : </span>
                <span className="text-slate-200">{items.join(", ")}</span>
              </div>
            ))
          )}
        </div>
      );
    }

    case "projects":
      return (
        <div className="space-y-1.5">
          <p className="text-primary font-semibold">
            {heading || "Projects"} :
          </p>
          {projects.length === 0 ? (
            <p className="text-slate-500">No projects added yet.</p>
          ) : (
            <ul className="space-y-1">
              {projects.slice(0, 6).map((project) => (
                <li key={project.id} className="flex items-center gap-2">
                  <span className="text-slate-200">{project.title}</span>
                  <span className="text-[11px] text-slate-500">
                    ({project.year})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      );

    case "contact":
      return (
        <div className="space-y-1.5">
          <p className="text-primary font-semibold">{heading || "Contact"} :</p>
          <ul className="space-y-1">
            {lp.contact.information.map((item, idx) => (
              <li
                key={`${item.title}-${idx}`}
                className="flex items-center gap-2"
              >
                <span className="text-primary w-20 shrink-0">{item.title}</span>
                <span className="truncate text-slate-300">
                  {item.value || item.url}
                </span>
              </li>
            ))}
          </ul>
        </div>
      );

    case "cv":
      return (
        <div className="space-y-2">
          <p className="text-primary font-semibold">
            {heading || "Curriculum Vitae"} :
          </p>
          <p className="text-slate-300">
            {lp.about.title} — {lp.hero.subtitle}
          </p>
          <div className="flex flex-wrap gap-4 pt-0.5">
            <span className="text-primary inline-flex items-center gap-1.5 underline underline-offset-4">
              <Download size={13} strokeWidth={1.5} />
              Download CV (.pdf)
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-300 underline underline-offset-4">
              <ExternalLink size={13} strokeWidth={1.5} />
              Preview in new tab
            </span>
          </div>
        </div>
      );
  }
}

export function TerminalOutputPreview({
  value,
  showHelpPreview = false,
}: TerminalOutputPreviewProps) {
  const commandLabel = value.command.trim() || "command";

  const renderBody = () => {
    switch (value.outputType) {
      case "bound":
        return (
          <BoundSourcePreview
            source={value.boundSource}
            heading={value.heading}
          />
        );

      case "key-value": {
        const rows = value.keyValueRows.filter((r) => r.key || r.value);
        return (
          <div className="space-y-1.5">
            {value.heading && (
              <p className="text-primary font-semibold">{value.heading} :</p>
            )}
            {rows.length === 0 ? (
              <p className="text-slate-500">Add key-value rows to preview...</p>
            ) : (
              rows.map((row, index) => (
                <p key={index} className="text-slate-300">
                  <span className="text-primary">{row.key || "key"}</span>
                  <span className="text-slate-500"> : </span>
                  {row.href ? (
                    <a
                      href={row.href}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-primary underline underline-offset-2"
                    >
                      {row.value || row.href}
                    </a>
                  ) : (
                    <span>{row.value || "value"}</span>
                  )}
                </p>
              ))
            )}
          </div>
        );
      }

      case "timeline": {
        const items = value.timelineItems.filter((item) => item.title);
        return (
          <div className="space-y-3">
            {value.heading && (
              <p className="text-primary font-semibold">{value.heading} :</p>
            )}
            {items.length === 0 ? (
              <p className="text-slate-500">
                Add timeline entries to preview...
              </p>
            ) : (
              items.map((item, index) => (
                <div key={index} className="border-primary/40 border-l-2 pl-3">
                  <p className="font-semibold text-white">
                    {item.title}{" "}
                    {item.period && (
                      <span className="font-normal text-slate-400">
                        ({item.period})
                      </span>
                    )}
                  </p>
                  {item.subtitle && (
                    <p className="text-sky-300">{item.subtitle}</p>
                  )}
                  {item.meta && (
                    <p className="mt-0.5 text-slate-300">{item.meta}</p>
                  )}
                  {item.bullets.filter(Boolean).length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-300">
                      {item.bullets.filter(Boolean).map((bullet, bIdx) => (
                        <li key={bIdx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))
            )}
          </div>
        );
      }

      case "grouped-list": {
        const groups = value.groups.filter((g) => g.label || g.items.length);
        return (
          <div className="space-y-2">
            {value.heading && (
              <p className="text-primary font-semibold">{value.heading} :</p>
            )}
            {groups.length === 0 ? (
              <p className="text-slate-500">Add groups to preview...</p>
            ) : (
              groups.map((group, index) => (
                <div key={index}>
                  <span className="text-sky-300">{group.label || "Group"}</span>
                  <span className="text-slate-500"> : </span>
                  <span className="text-slate-200">
                    {group.items.length > 0 ? group.items.join(", ") : "—"}
                  </span>
                </div>
              ))
            )}
          </div>
        );
      }

      case "links": {
        const links = value.links.filter((l) => l.label || l.href);
        return (
          <div className="space-y-2">
            {value.heading && (
              <p className="text-primary font-semibold">{value.heading} :</p>
            )}
            {value.subtitle && (
              <p className="text-slate-300">{value.subtitle}</p>
            )}
            {links.length === 0 ? (
              <p className="text-slate-500">Add links to preview...</p>
            ) : (
              <ul className="space-y-1.5 pt-0.5">
                {links.map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href || "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary inline-flex items-center gap-1.5 underline underline-offset-4 transition-colors hover:text-sky-300"
                    >
                      {link.download ? (
                        <Download size={13} strokeWidth={1.5} />
                      ) : (
                        <ExternalLink size={13} strokeWidth={1.5} />
                      )}
                      <span>{link.label || link.href}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      }

      case "rich-text":
        return value.richTextHtml.trim() ? (
          <div
            className="[&_a]:text-primary [&_h2]:text-primary text-slate-300 [&_a]:underline [&_code]:rounded [&_code]:bg-white/[0.06] [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-slate-100 [&_h2]:mb-1 [&_h2]:font-semibold [&_h3]:mb-1 [&_h3]:font-medium [&_h3]:text-sky-300 [&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:text-white [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:space-y-0.5 [&_ul]:pl-4"
            dangerouslySetInnerHTML={{ __html: value.richTextHtml }}
          />
        ) : (
          <p className="text-slate-500">
            Write rich text content to preview...
          </p>
        );
    }
  };

  return (
    <div className="space-y-3">
      {/* Authentic macOS terminal frame */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#080a0f] font-mono text-xs">
        <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0e1118] px-3.5 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-red-500/80" />
            <span className="size-2.5 rounded-full bg-amber-400/80" />
            <span className="size-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-muted-foreground text-[11px]">
            asrul-portfolio.web.id — zsh
          </span>
          <span className="w-10" aria-hidden="true" />
        </div>

        <div className="max-h-96 space-y-2.5 overflow-y-auto p-4 leading-relaxed">
          <p className="text-slate-400">
            <span className="text-primary mr-2">$</span>
            <span className="text-white">{commandLabel}</span>
          </p>

          <div className="pl-4">{renderBody()}</div>

          <p className="pt-1 text-slate-500">
            <span className="text-primary mr-2">$</span>
            <span className="inline-block h-3.5 w-1.5 bg-slate-500/70 align-middle" />
          </p>
        </div>
      </div>

      {/* Help line preview */}
      {showHelpPreview && (
        <div className="rounded-lg border border-white/[0.07] bg-[#0b0d12] px-3.5 py-2.5 font-mono text-xs">
          <p className="text-muted-foreground mb-1 text-[11px]">
            Entry in <span className="text-slate-300">$ help</span>
          </p>
          <div className="flex items-baseline gap-3">
            <span className="text-foreground w-24 shrink-0 truncate">
              {commandLabel}
            </span>
            <span className="text-muted-foreground truncate">
              - {value.description.trim() || "Short command description"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
