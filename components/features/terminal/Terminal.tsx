"use client";
import { CornerDownLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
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
}

const AVAILABLE_COMMANDS = [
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

const Terminal: React.FC = () => {
  const [input, setInput] = useState<string>("");
  const [output, setOutput] = useState<OutputItem[]>(() => [
    { content: null, id: 0 },
  ]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef<number>(1);

  useEffect(() => {
    if (window.innerWidth > 1024) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (terminalRef.current && output.length > 1) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output]);

  const executeCommand = useCallback((rawValue: string) => {
    const rawCommand = rawValue.trim();
    if (!rawCommand) return;

    const command = rawCommand.toLowerCase();

    setHistory((prev) => [...prev, rawCommand]);
    setHistoryIndex(-1);

    if (command === "clear") {
      setOutput([]);
      setInput("");
      return;
    }

    const id = nextIdRef.current++;
    let content: React.ReactNode;

    switch (command) {
      case "help":
        content = "HELP";
        break;
      case "whoami":
        content = <TerminalWhoami />;
        break;
      case "about":
        content = <TerminalAbout />;
        break;
      case "experience":
      case "exp":
      case "work":
        content = <TerminalExperience />;
        break;
      case "education":
      case "edu":
        content = <TerminalEducation />;
        break;
      case "skills":
      case "skill":
        content = <TerminalSkills />;
        break;
      case "projects":
      case "project":
        content = <TerminalProjects />;
        break;
      case "contact":
        content = <TerminalContact />;
        break;
      case "cv":
      case "resume":
        content = <TerminalResume />;
        break;
      default:
        content = (
          <div className="mb-2 text-xs text-slate-300">
            <p>Command not found: {rawCommand}</p>
            <p>
              Type <span className="text-accent_primary">{`"help"`}</span> for a
              list of available commands
            </p>
          </div>
        );
    }

    setOutput((prev) => [...prev, { command: rawCommand, content, id }]);
    setInput("");
    inputRef.current?.focus({ preventScroll: true });
  }, []);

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
      executeCommand(event.currentTarget.value);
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
      const match = AVAILABLE_COMMANDS.find((cmd) => cmd.startsWith(partial));
      if (match) {
        event.preventDefault();
        setInput(match);
      }
    }
  };

  return (
    <div className="bg-primary/80 font-firacode dark:bg-primary/50 relative w-full overflow-hidden rounded-xl border-2 border-white/10 text-xs backdrop-blur-lg">
      <div className="flex w-full gap-1 px-3 py-2">
        <div className="h-3 w-3 rounded-full bg-red-500"></div>
        <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
        <div className="h-3 w-3 rounded-full bg-green-500"></div>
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
                  <TerminalHelp onRunCommand={executeCommand} />
                ) : (
                  item.content
                )}
              </div>
              <TerminalHeader customStyles="my-1.5" />
            </div>
          ))}
        </div>
        <div className="input flex items-center gap-2 px-4 text-xs text-white">
          <span className="text-accent_primary">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="type 'help', 'experience', 'cv'..."
            aria-label="terminal-input"
            autoComplete="off"
            spellCheck={false}
            className="w-full border-none bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              executeCommand(inputRef.current?.value ?? input);
            }}
            aria-label="Run command"
            className="hover:text-accent_primary shrink-0 text-slate-400 transition-colors"
          >
            <CornerDownLeft size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Terminal;
