import { cn } from "@/utils/utils";
import { ArrowRight } from "lucide-react";

type Props = {
  customStyles?: string;
};

export default function TerminalHeader({ customStyles = "" }: Props) {
  return (
    <div
      className={cn(
        "mb-1.5 flex h-5 w-full items-center justify-between px-3 text-xs",
        customStyles,
      )}
    >
      <p className="text-accent_primary flex items-center gap-1">
        <ArrowRight size={13} className="text-accent_secondary" />
        asrul@<span className="text-accent_secondary">next</span>~
      </p>
      <p className="text-accent_primary flex items-center gap-1.5 font-light">
        <span className="border-accent_primary flex h-3.5 w-3.5 items-center justify-center rounded-full border text-[10px]">
          N
        </span>{" "}
        {process.env.NEXT_PUBLIC_NEXT_VERSION}
      </p>
    </div>
  );
}
