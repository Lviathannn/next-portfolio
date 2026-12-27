import { Download, ExternalLink } from "lucide-react";

type Props = {};

export default function TerminalResume({}: Props) {
  return (
    <div className="mb-4 space-y-2">
      <h6 className="text-accent_primary font-semibold">Curriculum Vitae :</h6>
      <p className="text-slate-300">
        Muhammad Asrul — Frontend Engineer (Next.js &amp; TypeScript)
      </p>
      <div className="flex flex-wrap gap-4 pt-1">
        <a
          href="/myCV.pdf"
          download="Muhammad-Asrul-CV.pdf"
          className="text-accent_primary hover:text-accent_secondary inline-flex items-center gap-1.5 underline underline-offset-4"
        >
          <Download size={14} />
          Download CV (.pdf)
        </a>
        <a
          href="/myCV.pdf"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-slate-300 underline underline-offset-4 hover:text-white"
        >
          <ExternalLink size={14} />
          Preview in new tab
        </a>
      </div>
    </div>
  );
}
