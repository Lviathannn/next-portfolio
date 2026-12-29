import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  TriangleAlert,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      position="top-center"
      closeButton
      icons={{
        success: (
          <CheckCircle2
            size={18}
            strokeWidth={1.75}
            className="text-primary shrink-0"
          />
        ),
        error: (
          <AlertCircle
            size={18}
            strokeWidth={1.75}
            className="text-destructive shrink-0"
          />
        ),
        loading: (
          <Loader2
            size={18}
            strokeWidth={1.75}
            className="shrink-0 animate-spin text-slate-300"
          />
        ),
        info: (
          <Info
            size={18}
            strokeWidth={1.75}
            className="shrink-0 text-sky-400"
          />
        ),
        warning: (
          <TriangleAlert
            size={18}
            strokeWidth={1.75}
            className="shrink-0 text-amber-400"
          />
        ),
      }}
      toastOptions={{
        classNames: {
          toast:
            "rounded-2xl! border! border-white/12! bg-[#12141b]/95! px-4! py-3.5! text-foreground! shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)]! backdrop-blur-md! font-sans!",
          title: "text-sm! font-medium! tracking-[-0.01em]! text-foreground!",
          description: "text-xs! leading-relaxed! text-slate-400!",
          icon: "mr-1!",
          loading: "border-white/15! bg-[#12141b]/95!",
          success:
            "border-primary/35! bg-[#0e1b19]/95! [&_[data-title]]:text-teal-200! [&_[data-description]]:text-teal-100/70!",
          error:
            "border-red-400/35! bg-[#1e1114]/95! [&_[data-title]]:text-red-200! [&_[data-description]]:text-red-100/70!",
          closeButton:
            "rounded-full! border! border-white/15! bg-[#181b24]! text-slate-400! transition-colors! hover:border-white/25! hover:text-white!",
        },
      }}
      {...props}
    />
  );
}
