type Props = {};

const educations = [
  {
    institution: "Alterra Academy",
    program: "Frontend Engineering With React",
    period: "2024",
    skills: "HTML · JavaScript · React.js · Next.js · TypeScript",
  },
  {
    institution: "STMIK Mardira Indonesia",
    program: "Teknik Informatika",
    period: "2021 - 2025",
    skills: "HTML · JavaScript · PHP · C++ · Python",
  },
];

export default function TerminalEducation({}: Props) {
  return (
    <div className="mb-4 space-y-3">
      <h6 className="text-accent_primary font-semibold">Education :</h6>
      {educations.map((edu) => (
        <div
          key={edu.institution}
          className="border-l-2 border-accent_primary/40 pl-3"
        >
          <p className="font-semibold text-white">
            {edu.institution}{" "}
            <span className="text-xs font-normal text-slate-400">
              ({edu.period})
            </span>
          </p>
          <p className="text-accent_secondary text-xs">{edu.program}</p>
          <p className="mt-1 text-xs text-slate-300">Skills: {edu.skills}</p>
        </div>
      ))}
    </div>
  );
}
