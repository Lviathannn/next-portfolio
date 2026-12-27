type Props = {};

export default function TerminalWhoami({}: Props) {
  return (
    <div className="mb-4 space-y-1 text-slate-300">
      <p>
        <span className="text-accent_primary">name</span> : Muhammad Asrul
      </p>
      <p>
        <span className="text-accent_primary">role</span> : Frontend Engineer @
        PT. Bank Sinarmas, Tbk.
      </p>
      <p>
        <span className="text-accent_primary">focus</span> : Next.js,
        TypeScript, Monorepo &amp; Micro Frontend
      </p>
      <p>
        <span className="text-accent_primary">location</span> : Jakarta,
        Indonesia
      </p>
      <p>
        <span className="text-accent_primary">website</span> :{" "}
        <a
          href="https://asrul-portfolio.web.id"
          target="_blank"
          rel="noreferrer"
          className="hover:text-accent_primary underline underline-offset-2"
        >
          asrul-portfolio.web.id
        </a>
      </p>
    </div>
  );
}
