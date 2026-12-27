type Props = {};

export default function TerminalAbout({}: Props) {
  return (
    <div className="mb-4 space-y-3">
      <div>
        <h6 className="text-accent_primary mb-1 font-semibold">About Me :</h6>
        <p className="text-slate-300">
          Frontend Engineer specializing in Next.js and TypeScript, with a
          strong foundation in JavaScript and TypeScript. Skilled in designing
          and developing websites tailored to client requirements, with a focus
          on performance, scalability, and delivering exceptional user
          experiences.
        </p>
      </div>
      <div>
        <h6 className="text-accent_primary mb-1 font-semibold">Languages :</h6>
        <ul className="space-y-0.5 text-slate-300">
          <li>• Indonesian — Native or Bilingual</li>
          <li>• English — Basic</li>
        </ul>
      </div>
    </div>
  );
}
