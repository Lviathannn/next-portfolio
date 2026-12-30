import { getIn, useFormikContext } from "formik";
import { FormFieldInput, FormFieldTextarea } from "@/components/form";
import type { LandingPageFormValues } from "../schemas";

type SectionHeaderFieldsProps = {
  prefix:
    | "about.sectionHeader"
    | "experience.sectionHeader"
    | "featuredProject.sectionHeader";
  disabled: boolean;
  showMeta?: boolean;
  previewMeta?: string;
  metaPlaceholder?: string;
  metaHint?: string;
  titlePlaceholder?: string;
  eyebrowPlaceholder?: string;
  descriptionPlaceholder?: string;
};

type SectionHeaderData = {
  eyebrow?: string;
  title?: string;
  description?: string;
  meta?: string;
};

export function SectionHeaderFields({
  prefix,
  disabled,
  showMeta = true,
  previewMeta,
  metaPlaceholder = "Frontend Engineer",
  metaHint,
  titlePlaceholder = "Section title",
  eyebrowPlaceholder = "Profile",
  descriptionPlaceholder = "Short single-sentence summary shown beneath the heading",
}: SectionHeaderFieldsProps) {
  const { values } = useFormikContext<LandingPageFormValues>();
  const header = (getIn(values, prefix) ?? {}) as SectionHeaderData;
  const resolvedPreviewMeta = showMeta ? header.meta : previewMeta;

  return (
    <div className="space-y-4">
      {/* Live preview mirroring apps/web SectionTitle */}
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-medium">
          <span className="text-primary">
            {header.eyebrow || eyebrowPlaceholder}
          </span>
          {resolvedPreviewMeta && (
            <>
              <span aria-hidden="true" className="text-white/20">
                ·
              </span>
              <span className="text-muted-foreground tabular-nums">
                {resolvedPreviewMeta}
              </span>
            </>
          )}
        </div>
        <p className="text-foreground mt-1.5 text-lg leading-tight font-medium tracking-[-0.02em]">
          {header.title || titlePlaceholder}
        </p>
        {header.description && (
          <p className="text-muted-foreground mt-1 max-w-[52ch] text-xs leading-relaxed">
            {header.description}
          </p>
        )}
      </div>

      {showMeta ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormFieldInput
            name={`${prefix}.eyebrow`}
            label="Eyebrow"
            placeholder={eyebrowPlaceholder}
            disabled={disabled}
          />
          <FormFieldInput
            name={`${prefix}.meta`}
            label="Meta"
            placeholder={metaPlaceholder}
            description={metaHint}
            disabled={disabled}
          />
        </div>
      ) : (
        <FormFieldInput
          name={`${prefix}.eyebrow`}
          label="Eyebrow"
          placeholder={eyebrowPlaceholder}
          disabled={disabled}
        />
      )}

      <FormFieldInput
        name={`${prefix}.title`}
        label="Heading"
        placeholder={titlePlaceholder}
        disabled={disabled}
      />

      <FormFieldTextarea
        name={`${prefix}.description`}
        label="Subtitle"
        placeholder={descriptionPlaceholder}
        rows={2}
        disabled={disabled}
      />
    </div>
  );
}
