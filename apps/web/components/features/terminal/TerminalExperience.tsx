type Props = {};

const experiences = [
  {
    role: "Frontend Engineer",
    company: "PT. Bank Sinarmas, Tbk.",
    period: "April 2026 - Present",
    location: "South Tangerang, Indonesia",
    highlights: [
      "Developed and maintained robust web applications by collaborating with stakeholders to translate business requirements into technical solutions.",
      "Collaborated closely with Backend Engineers and QA teams for seamless API integration, debugging, and scalable feature delivery.",
      "Conducted code reviews to maintain high standards of code quality, performance, and team best practices.",
    ],
  },
  {
    role: "Frontend Engineer",
    company: "Synapsis ID",
    period: "May 2024 - January 2026",
    location: "East Jakarta, Indonesia",
    highlights: [
      "Developed websites aligned with Business Analyst requirements to meet functionality and business objectives.",
      "Collaborated with Backend Developers and UI/UX Designers to deliver PRD-compliant web applications.",
      "Debugged and resolved QA-reported issues, improving overall stability and performance.",
    ],
  },
];

export default function TerminalExperience({}: Props) {
  return (
    <div className="mb-4 space-y-4">
      <h6 className="text-accent_primary font-semibold">Work Experience :</h6>
      {experiences.map((exp) => (
        <div
          key={exp.company}
          className="border-l-2 border-accent_primary/40 pl-3"
        >
          <p className="font-semibold text-white">
            {exp.role}{" "}
            <span className="text-accent_primary">@ {exp.company}</span>
          </p>
          <p className="text-xs text-slate-400">
            {exp.period} · {exp.location}
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
            {exp.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
