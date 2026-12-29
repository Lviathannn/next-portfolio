import { Button } from "@/components/ui/button";
import type { ButtonVariantValue } from "@/constants/button-variants";
import { LUCIDE_ICON_MAP, type LucideIconKey } from "@/constants/icons";

export type PreviewButtonItem = {
  text: string;
  variant: ButtonVariantValue;
  icon?: LucideIconKey;
  iconPosition?: "left" | "right";
};

type ButtonPreviewStageProps = {
  items: PreviewButtonItem[];
};

export function ButtonPreviewStage({ items }: ButtonPreviewStageProps) {
  if (items.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b0d12]">
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-4 py-2">
        <span className="text-muted-foreground font-mono text-[11px]">
          Live preview
        </span>
        <span className="text-muted-foreground/75 font-mono text-[11px] tabular-nums">
          {String(items.length).padStart(2, "0")}{" "}
          {items.length === 1 ? "button" : "buttons"}
        </span>
      </div>

      <div className="cms-grid-surface flex min-h-24 flex-wrap items-center justify-center gap-3 px-6 py-6">
        {items.map((item, idx) => {
          const Icon = item.icon ? LUCIDE_ICON_MAP[item.icon] : undefined;
          const label = item.text.trim() || `Button ${idx + 1}`;
          const iconRight = item.iconPosition === "right";

          return (
            <Button
              key={idx}
              type="button"
              variant={item.variant}
              size="default"
              tabIndex={-1}
              className="pointer-events-none px-5"
            >
              {!iconRight && Icon && <Icon size={16} strokeWidth={1.75} />}
              <span>{label}</span>
              {iconRight && Icon && <Icon size={16} strokeWidth={1.75} />}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
