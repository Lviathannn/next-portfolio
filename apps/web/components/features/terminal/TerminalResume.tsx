import { Download, ExternalLink } from "lucide-react";

type Props = {
  cvUrl?: string;
};

export default function TerminalResume({ cvUrl }: Props) {
  return (
    <div className="mb-4 space-y-2">
      <h6 className="text-accent_primary font-semibold">Curriculum Vitae :</h6>
      <p className="text-slate-300">
        Muhammad Asrul — Frontend Engineer (Next.js &amp; TypeScript)
      </p>
      {cvUrl ? (
        <div className="flex flex-wrap gap-4 pt-1">
          <a
            href={cvUrl}
            download={
              cvUrl.startsWith("/") ? "Muhammad-Asrul-CV.pdf" : undefined
            }
            target={cvUrl.startsWith("http") ? "_blank" : undefined}
            rel={cvUrl.startsWith("http") ? "noreferrer" : undefined}
            className="text-accent_primary hover:text-accent_secondary inline-flex items-center gap-1.5 underline underline-offset-4"
          >
            <Download size={14} />
            Download CV (.pdf)
          </a>
          <a
            href={cvUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-slate-300 underline underline-offset-4 hover:text-white"
          >
            <ExternalLink size={14} />
            Preview in new tab
          </a>
        </div>
      ) : (
        <p className="text-slate-500">CV file is not configured yet.</p>
      )}
    </div>
  );
}
