"use client";
import { CornerDownLeft, Download, ExternalLink, Loader2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  CmsLandingPageData,
  CmsProject,
  CmsSkill,
  CmsTerminalCommand,
  PublicPortfolioPayload,
} from "@/services/cms";
import TerminalAbout from "./TerminalAbout";
import TerminalContact from "./TerminalContact";
import TerminalEducation from "./TerminalEducation";
import TerminalExperience from "./TerminalExperience";
import TerminalHeader from "./TerminalHeader";
import TerminalHelp from "./TerminalHelp";
import TerminalProjects from "./TerminalProjects";
import TerminalResume from "./TerminalResume";
import TerminalSkills from "./TerminalSkills";
import TerminalWhoami from "./TerminalWhoami";

interface OutputItem {
  command?: string;
  content: React.ReactNode;
  id: number;
  loading?: boolean;
}

type BoundDataPayload = {
  landingPage?: CmsLandingPageData | null;
  skills?: CmsSkill[];
  projects?: CmsProject[];
};

const DEFAULT_COMMANDS = [
  "whoami",
  "about",
  "experience",
  "education",
  "skills",
  "projects",
  "contact",
  "cv",
  "resume",
  "help",
  "clear",
];

type TerminalProps = {
  commands?: CmsTerminalCommand[];
  portfolio?: PublicPortfolioPayload;
};

function renderNotFound(rawCommand: string): React.ReactNode {
  return (
    <div className="mb-2 text-xs text-slate-300">
      <p>Command not found: {rawCommand}</p>
      <p>
        Type <span className="text-accent_primary">{`"help"`}</span> for a list
        of available commands
      </p>
    </div>
  );
}

function renderLoadingLine(rawCommand: string): React.ReactNode {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-2 inline-flex items-center gap-2 text-xs text-slate-400"
    >
      <Loader2
        size={13}
        strokeWidth={1.75}
        className="text-accent_primary animate-spin"
      />
      <span>Running {rawCommand}...</span>
    </div>
  );
}

function renderBoundCommand(
  cmd: CmsTerminalCommand,
  boundData?: BoundDataPayload | null,
  portfolio?: PublicPortfolioPayload,
): React.ReactNode {
  const lp = boundData?.landingPage ?? portfolio?.landingPage;

  switch (cmd.boundSource) {
    case "about":
      if (!lp?.about) return <TerminalAbout />;
      return (
        <div className="mb-2 space-y-2 text-xs">
          <p className="text-accent_primary font-semibold">
            {cmd.heading || "About Me"} :
          </p>
          <p className="text-slate-300">{lp.about.description}</p>
        </div>
      );

    case "experience":
      if (!lp?.experience?.items?.length) return <TerminalExperience />;
      return (
        <div className="mb-2 space-y-3 text-xs">
          <p className="text-accent_primary font-semibold">
            {cmd.heading || "Work Experience"} :
          </p>
          {lp.experience.items.map((exp, idx) => (
            <div
              key={`${exp.company}-${idx}`}
              className="border-accent_primary/40 border-l-2 pl-3"
            >
              <p className="font-semibold text-white">
                {exp.role}{" "}
                <span className="text-accent_primary">@ {exp.company}</span>
              </p>
              <p className="text-[11px] text-slate-400">
                {exp.startDate} — {exp.endDate} · {exp.location}
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-300">
                {exp.jobdesks.map((item, jIdx) => (
                  <li key={jIdx}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );

    case "education":
      if (!lp?.experience?.educations?.length) return <TerminalEducation />;
      return (
        <div className="mb-2 space-y-3 text-xs">
          <p className="text-accent_primary font-semibold">
            {cmd.heading || "Education"} :
          </p>
          {lp.experience.educations.map((edu, idx) => (
            <div
              key={`${edu.institution}-${idx}`}
              className="border-accent_primary/40 border-l-2 pl-3"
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
      const skills = boundData?.skills ?? portfolio?.skills ?? [];
      if (skills.length === 0) return <TerminalSkills />;
      const grouped = new Map<string, string[]>();
      for (const skill of skills) {
        const list = grouped.get(skill.type) ?? [];
        list.push(skill.name);
        grouped.set(skill.type, list);
      }
      return (
        <div className="mb-2 space-y-1.5 text-xs">
          <p className="text-accent_primary font-semibold">
            {cmd.heading || "Skills"} :
          </p>
          {Array.from(grouped.entries()).map(([category, items]) => (
            <div key={category}>
              <span className="text-sky-300">{category}</span>
              <span className="text-slate-500"> : </span>
              <span className="text-slate-200">{items.join(", ")}</span>
            </div>
          ))}
        </div>
      );
    }

    case "projects": {
      const projects = boundData?.projects ?? portfolio?.projects ?? [];
      if (projects.length === 0) return <TerminalProjects />;
      return (
        <div className="mb-2 space-y-1.5 text-xs">
          <p className="text-accent_primary font-semibold">
            {cmd.heading || "Projects"} :
          </p>
          <ul className="space-y-1">
            {projects.slice(0, 8).map((project) => (
              <li key={project.slug} className="flex items-center gap-2">
                <Link
                  href={`/projects/${project.slug}`}
                  className="hover:text-accent_primary text-slate-200 underline underline-offset-4"
                >
                  {project.title}
                </Link>
                <span className="text-[11px] text-slate-500">
                  ({project.year})
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    case "contact":
      if (!lp?.contact?.information?.length) return <TerminalContact />;
      return (
        <div className="mb-2 space-y-1.5 text-xs">
          <p className="text-accent_primary font-semibold">
            {cmd.heading || "Contact"} :
          </p>
          <ul className="space-y-1">
            {lp.contact.information.map((item, idx) => (
              <li
                key={`${item.title}-${idx}`}
                className="flex items-center gap-2"
              >
                <span className="text-accent_primary w-20 shrink-0">
                  {item.title}
                </span>
                <a
                  href={item.url}
                  target={item.url.startsWith("http") ? "_blank" : undefined}
                  rel={item.url.startsWith("http") ? "noreferrer" : undefined}
                  className="hover:text-accent_primary truncate text-slate-300 underline underline-offset-4"
                >
                  {item.value || item.url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      );

    case "cv": {
      const cvUrl = lp?.about?.cv?.trim() || "";
      return (
        <div className="mb-2 space-y-2 text-xs">
          <p className="text-accent_primary font-semibold">
            {cmd.heading || "Curriculum Vitae"} :
          </p>
          <p className="text-slate-300">
            {lp?.about?.title || "Muhammad Asrul Rifa Anwar"} —{" "}
            {lp?.hero?.subtitle || "Frontend Engineer"}
          </p>
          {cvUrl ? (
            <div className="flex flex-wrap gap-4 pt-0.5">
              <a
                href={cvUrl}
                download={cvUrl.startsWith("/") ? "myCV.pdf" : undefined}
                target={cvUrl.startsWith("http") ? "_blank" : undefined}
                rel={cvUrl.startsWith("http") ? "noreferrer" : undefined}
                className="text-accent_primary inline-flex items-center gap-1.5 underline underline-offset-4"
              >
                <Download size={13} strokeWidth={1.5} />
                Download CV (.pdf)
              </a>
              <a
                href={cvUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-300 underline underline-offset-4 hover:text-white"
              >
                <ExternalLink size={13} strokeWidth={1.5} />
                Preview in new tab
              </a>
            </div>
          ) : (
            <p className="text-slate-500">CV file is not configured yet.</p>
          )}
        </div>
      );
    }
  }
}

function renderDynamicCommand(
  cmd: CmsTerminalCommand,
  boundData?: BoundDataPayload | null,
  portfolio?: PublicPortfolioPayload,
): React.ReactNode {
  switch (cmd.outputType) {
    case "bound":
      return renderBoundCommand(cmd, boundData, portfolio);

    case "key-value":
      return (
        <div className="mb-2 space-y-1 text-xs">
          {cmd.heading && (
            <p className="text-accent_primary font-semibold">{cmd.heading} :</p>
          )}
          {cmd.keyValueRows.map((row, idx) => (
            <p key={idx} className="text-slate-300">
              <span className="text-accent_primary">{row.key}</span>
              <span className="text-slate-500"> : </span>
              {row.href ? (
                <a
                  href={row.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-accent_primary underline underline-offset-2"
                >
                  {row.value || row.href}
                </a>
              ) : (
                <span>{row.value}</span>
              )}
            </p>
          ))}
        </div>
      );

    case "timeline":
      return (
        <div className="mb-2 space-y-3 text-xs">
          {cmd.heading && (
            <p className="text-accent_primary font-semibold">{cmd.heading} :</p>
          )}
          {cmd.timelineItems.map((item, idx) => (
            <div key={idx} className="border-accent_primary/40 border-l-2 pl-3">
              <p className="font-semibold text-white">
                {item.title}{" "}
                {item.period && (
                  <span className="font-normal text-slate-400">
                    ({item.period})
                  </span>
                )}
              </p>
              {item.subtitle && <p className="text-sky-300">{item.subtitle}</p>}
              {item.meta && (
                <p className="mt-0.5 text-slate-300">{item.meta}</p>
              )}
              {item.bullets.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-300">
                  {item.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      );

    case "grouped-list":
      return (
        <div className="mb-2 space-y-1.5 text-xs">
          {cmd.heading && (
            <p className="text-accent_primary font-semibold">{cmd.heading} :</p>
          )}
          {cmd.groups.map((group, idx) => (
            <div key={idx}>
              <span className="text-sky-300">{group.label}</span>
              <span className="text-slate-500"> : </span>
              <span className="text-slate-200">{group.items.join(", ")}</span>
            </div>
          ))}
        </div>
      );

    case "links":
      return (
        <div className="mb-2 space-y-1.5 text-xs">
          {cmd.heading && (
            <p className="text-accent_primary font-semibold">{cmd.heading} :</p>
          )}
          {cmd.subtitle && <p className="text-slate-300">{cmd.subtitle}</p>}
          <ul className="space-y-1 pt-0.5">
            {cmd.links.map((link, idx) => (
              <li key={idx}>
                <a
                  href={link.href}
                  download={link.download || undefined}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                  className="text-accent_primary inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-sky-300"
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
        </div>
      );

    case "rich-text":
      return (
        <div
          className="[&_a]:text-accent_primary [&_h2]:text-accent_primary mb-2 text-xs text-slate-300 [&_a]:underline [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1 [&_p]:mb-1.5 [&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-4"
          dangerouslySetInnerHTML={{ __html: cmd.richTextHtml }}
        />
      );
  }
}

function renderFallbackBuiltin(
  command: string,
  rawCommand: string,
): React.ReactNode {
  switch (command) {
    case "whoami":
      return <TerminalWhoami />;
    case "about":
      return <TerminalAbout />;
    case "experience":
    case "exp":
    case "work":
      return <TerminalExperience />;
    case "education":
    case "edu":
      return <TerminalEducation />;
    case "skills":
    case "skill":
      return <TerminalSkills />;
    case "projects":
    case "project":
      return <TerminalProjects />;
    case "contact":
      return <TerminalContact />;
    case "cv":
    case "resume":
      return <TerminalResume />;
    default:
      return renderNotFound(rawCommand);
  }
}

function waitMinDuration(startedAt: number, minMs: number): Promise<void> {
  const remaining = minMs - (Date.now() - startedAt);
  if (remaining <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    window.setTimeout(resolve, remaining);
  });
}

const Terminal: React.FC<TerminalProps> = ({ commands, portfolio }) => {
  const [input, setInput] = useState<string>("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [liveCommands, setLiveCommands] = useState<CmsTerminalCommand[]>(() =>
    (commands ?? []).filter((cmd) => cmd.enabled),
  );
  const [output, setOutput] = useState<OutputItem[]>(() => [
    { content: null, id: 0 },
  ]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef<number>(1);
  const abortControllerRef = useRef<AbortController | null>(null);

  const hasCmsCommands = liveCommands.length > 0;

  const availableCommandNames = useMemo(() => {
    if (!hasCmsCommands) return DEFAULT_COMMANDS;
    const names = new Set<string>(["help", "clear"]);
    for (const cmd of liveCommands) {
      names.add(cmd.command);
      for (const alias of cmd.aliases) {
        names.add(alias);
      }
    }
    return Array.from(names);
  }, [liveCommands, hasCmsCommands]);

  useEffect(() => {
    if (window.innerWidth > 1024) {
      inputRef.current?.focus({ preventScroll: true });
    }
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (terminalRef.current && output.length > 1) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output]);

  const executeCommand = useCallback(
    async (rawValue: string) => {
      const rawCommand = rawValue.trim();
      if (!rawCommand) return;

      const command = rawCommand.toLowerCase();

      setHistory((prev) => [...prev, rawCommand]);
      setHistoryIndex(-1);
      setInput("");

      if (command === "clear") {
        abortControllerRef.current?.abort();
        abortControllerRef.current = null;
        setIsExecuting(false);
        setOutput([]);
        inputRef.current?.focus({ preventScroll: true });
        return;
      }

      if (isExecuting) return;

      const id = nextIdRef.current++;
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const startedAt = Date.now();
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const minLoadingMs = prefersReducedMotion ? 0 : 180;

      setIsExecuting(true);
      setOutput((prev) => [
        ...prev,
        {
          command: rawCommand,
          content: renderLoadingLine(rawCommand),
          id,
          loading: true,
        },
      ]);

      try {
        if (command === "help") {
          try {
            const response = await fetch("/api/terminal", {
              cache: "no-store",
              signal: controller.signal,
            });
            await waitMinDuration(startedAt, minLoadingMs);
            if (controller.signal.aborted) return;

            if (response.ok) {
              const json = (await response.json()) as {
                data?: CmsTerminalCommand[];
              };
              const refreshed = (json.data ?? []).filter((cmd) => cmd.enabled);
              if (refreshed.length > 0) {
                setLiveCommands(refreshed);
              }
            }
          } catch {
            await waitMinDuration(startedAt, minLoadingMs);
            if (controller.signal.aborted) return;
          }

          setOutput((prev) =>
            prev.map((item) =>
              item.id === id
                ? { ...item, content: "HELP", loading: false }
                : item,
            ),
          );
          return;
        }

        let resolvedContent: React.ReactNode;

        try {
          const response = await fetch(
            `/api/terminal/${encodeURIComponent(command)}`,
            {
              cache: "no-store",
              signal: controller.signal,
            },
          );
          await waitMinDuration(startedAt, minLoadingMs);
          if (controller.signal.aborted) return;

          if (response.ok) {
            const json = (await response.json()) as {
              data?: {
                command: CmsTerminalCommand;
                boundData?: BoundDataPayload | null;
              };
            };
            if (json.data?.command) {
              resolvedContent = renderDynamicCommand(
                json.data.command,
                json.data.boundData,
                portfolio,
              );
            } else {
              resolvedContent = renderNotFound(rawCommand);
            }
          } else if (response.status === 404) {
            resolvedContent = renderNotFound(rawCommand);
          } else {
            // Backend unreachable (503) — gracefully fall back to cached CMS / builtin commands
            const cachedMatch = liveCommands.find(
              (item) =>
                item.command === command || item.aliases.includes(command),
            );
            resolvedContent = cachedMatch
              ? renderDynamicCommand(cachedMatch, null, portfolio)
              : renderFallbackBuiltin(command, rawCommand);
          }
        } catch {
          await waitMinDuration(startedAt, minLoadingMs);
          if (controller.signal.aborted) return;

          const cachedMatch = liveCommands.find(
            (item) =>
              item.command === command || item.aliases.includes(command),
          );
          resolvedContent = cachedMatch
            ? renderDynamicCommand(cachedMatch, null, portfolio)
            : renderFallbackBuiltin(command, rawCommand);
        }

        if (controller.signal.aborted) return;

        setOutput((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, content: resolvedContent, loading: false }
              : item,
          ),
        );
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setIsExecuting(false);
          window.requestAnimationFrame(() => {
            inputRef.current?.focus({ preventScroll: true });
          });
        }
      }
    },
    [isExecuting, liveCommands, portfolio],
  );

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInput(event.target.value);
    setHistoryIndex(-1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      (event.key === "Enter" ||
        event.code === "Enter" ||
        event.code === "NumpadEnter") &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.stopPropagation();
      void executeCommand(event.currentTarget.value);
      return;
    }

    if (event.key === "ArrowUp") {
      if (history.length === 0) return;
      event.preventDefault();
      const nextIndex =
        historyIndex === -1
          ? history.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
    } else if (event.key === "ArrowDown") {
      if (historyIndex === -1) return;
      event.preventDefault();
      if (historyIndex >= history.length - 1) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    } else if (event.key === "Tab") {
      const partial = event.currentTarget.value.trim().toLowerCase();
      if (!partial) return;
      const match = availableCommandNames.find((cmd) =>
        cmd.startsWith(partial),
      );
      if (match) {
        event.preventDefault();
        setInput(match);
      }
    }
  };

  const helpCommandItems = useMemo(
    () =>
      hasCmsCommands
        ? liveCommands.map((cmd) => ({
            cmd: cmd.command,
            desc: cmd.description,
          }))
        : undefined,
    [hasCmsCommands, liveCommands],
  );

  return (
    <div className="bg-primary/80 font-firacode dark:bg-primary/50 relative w-full overflow-hidden rounded-xl border-2 border-white/10 text-xs backdrop-blur-lg">
      <div className="flex w-full items-center justify-between px-3 py-2">
        <div className="flex gap-1">
          <div className="h-3 w-3 rounded-full bg-red-500"></div>
          <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
          <div className="h-3 w-3 rounded-full bg-green-500"></div>
        </div>
        {isExecuting && (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <Loader2
              size={11}
              strokeWidth={1.75}
              className="text-accent_primary animate-spin"
            />
            running
          </span>
        )}
      </div>
      <div
        ref={terminalRef}
        onClick={() => inputRef.current?.focus()}
        className="h-96 w-full overflow-x-hidden overflow-y-scroll rounded-xl pb-8"
        id="terminal"
      >
        <div>
          <TerminalHeader />
          {output.map((item) => (
            <div
              className="flex flex-col gap-1 text-xs leading-relaxed text-white"
              key={item.id}
            >
              {item.command && (
                <p className="px-4 text-slate-400">
                  <span className="text-accent_primary mr-2">$</span>
                  {item.command}
                </p>
              )}
              <div className="px-6">
                {item.id === 0 || item.content === "HELP" ? (
                  <TerminalHelp
                    onRunCommand={(cmd) => void executeCommand(cmd)}
                    commands={helpCommandItems}
                  />
                ) : (
                  item.content
                )}
              </div>
              {!item.loading && <TerminalHeader customStyles="my-1.5" />}
            </div>
          ))}
        </div>
        <div className="input flex items-center gap-2 px-4 text-xs text-white">
          <span className="text-accent_primary">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            disabled={isExecuting}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={
              isExecuting
                ? "executing command..."
                : "type 'help', 'experience', 'cv'..."
            }
            aria-label="terminal-input"
            autoComplete="off"
            spellCheck={false}
            className="w-full border-none bg-transparent text-xs text-white outline-none placeholder:text-slate-500 disabled:opacity-60"
          />
          <button
            type="button"
            disabled={isExecuting}
            onClick={(e) => {
              e.stopPropagation();
              void executeCommand(inputRef.current?.value ?? input);
            }}
            aria-label="Run command"
            className="hover:text-accent_primary shrink-0 text-slate-400 transition-colors disabled:opacity-60"
          >
            {isExecuting ? (
              <Loader2
                size={13}
                strokeWidth={1.75}
                className="text-accent_primary animate-spin"
              />
            ) : (
              <CornerDownLeft size={13} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Terminal;
