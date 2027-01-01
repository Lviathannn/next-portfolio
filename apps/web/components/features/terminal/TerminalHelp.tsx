type CommandHelpItem = {
  cmd: string;
  desc: string;
};

type Props = {
  onRunCommand?: (command: string) => void;
  commands?: CommandHelpItem[];
};

const defaultCommands: CommandHelpItem[] = [
  { cmd: "whoami", desc: "Quick profile summary" },
  { cmd: "about", desc: "About me & languages" },
  { cmd: "experience", desc: "Work experience" },
  { cmd: "education", desc: "Education & bootcamp" },
  { cmd: "skills", desc: "Tech stack & tools" },
  { cmd: "projects", desc: "Selected projects" },
  { cmd: "contact", desc: "Email & social links" },
  { cmd: "cv", desc: "Download or preview CV" },
];

export default function TerminalHelp({ onRunCommand, commands }: Props) {
  const list = commands && commands.length > 0 ? commands : defaultCommands;

  const renderCommandName = (cmd: string) =>
    onRunCommand ? (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRunCommand(cmd);
        }}
        className="hover:text-accent_primary w-24 shrink-0 cursor-pointer text-left text-white transition-colors"
      >
        {cmd}
      </button>
    ) : (
      <span className="w-24 shrink-0 text-white">{cmd}</span>
    );

  return (
    <div className="mb-1.5 flex flex-col gap-0.5 text-xs leading-relaxed">
      <span className="text-accent_primary font-semibold">
        asrul-portfolio.web.id
      </span>
      <span className="text-slate-500">- - - - - - - - - - -</span>
      <div className="mt-1">
        <span className="text-accent_primary">Commands :</span>
        <ul className="mt-0.5 space-y-0.5 pl-3">
          {list.map(({ cmd, desc }) => (
            <li key={cmd} className="flex gap-2">
              {renderCommandName(cmd)}
              <span className="text-slate-400">- {desc}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-1.5">
        <span className="text-accent_primary">Other :</span>
        <ul className="mt-0.5 space-y-0.5 pl-3">
          <li className="flex gap-2">
            {renderCommandName("clear")}
            <span className="text-slate-400">- Clear terminal</span>
          </li>
          <li className="flex gap-2">
            {renderCommandName("help")}
            <span className="text-slate-400">- Show commands</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
