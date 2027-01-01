import { FieldArray, useFormikContext } from "formik";
import { FileText, ImageIcon, Plus, Trash2 } from "lucide-react";
import {
  FormFieldIconSelect,
  FormFieldInput,
  FormFieldMedia,
  FormFieldSelect,
  FormFieldTextarea,
} from "@/components/form";
import { Button } from "@/components/ui/button";
import { BUTTON_VARIANT_OPTIONS } from "@/constants/button-variants";
import type { LandingPageFormValues } from "../schemas";
import { ButtonPreviewStage } from "./ButtonPreviewStage";
import { SectionHeaderFields } from "./SectionHeaderFields";
import { SectionRow } from "./SectionRow";

type AboutTabProps = {
  isEditing: boolean;
};

export function AboutTab({ isEditing }: AboutTabProps) {
  const { values } = useFormikContext<LandingPageFormValues>();
  const disabled = !isEditing;

  return (
    <div className="divide-y divide-white/[0.07]">
      <SectionRow
        title="Section header"
        description="Eyebrow, heading, subtitle, and role meta shown at the top of the About section."
      >
        <SectionHeaderFields
          prefix="about.sectionHeader"
          disabled={disabled}
          eyebrowPlaceholder="Profile"
          titlePlaceholder="About Me"
          metaPlaceholder="Frontend Engineer"
        />
      </SectionRow>

      <SectionRow
        title="Profile & bio"
        description="Full name headline and biographical summary displayed next to your portrait."
      >
        <FormFieldInput
          name="about.title"
          label="Full name"
          placeholder="Muhammad Asrul Rifa Anwar"
          disabled={disabled}
        />

        <FormFieldTextarea
          name="about.description"
          label="Bio"
          placeholder="Write your biography..."
          rows={4}
          disabled={disabled}
        />
      </SectionRow>

      <SectionRow
        title="Media & resume"
        description="Portrait photo and downloadable CV file. Selected files are uploaded to S3 storage when you click Save."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormFieldMedia
            name="about.image"
            label="Image"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/avif"
            kind="image"
            disabled={disabled}
            labelRight={
              <span className="text-muted-foreground inline-flex items-center gap-1 font-mono text-[11px]">
                <ImageIcon size={12} strokeWidth={1.5} />
                Portrait
              </span>
            }
          />

          <FormFieldMedia
            name="about.cv"
            label="CV"
            accept="application/pdf"
            kind="document"
            disabled={disabled}
            labelRight={
              <span className="text-muted-foreground inline-flex items-center gap-1 font-mono text-[11px]">
                <FileText size={12} strokeWidth={1.5} />
                PDF
              </span>
            }
          />
        </div>
      </SectionRow>

      <SectionRow
        title="Primary button"
        description="Download CV or main action rendered beneath your bio."
      >
        <ButtonPreviewStage
          items={[
            {
              text: values.about.button.text || "Download CV",
              variant: values.about.button.variant,
              icon: values.about.button.icon,
              iconPosition: "right",
            },
          ]}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormFieldInput
            name="about.button.text"
            label="Text"
            placeholder="Download CV"
            disabled={disabled}
          />
          <FormFieldIconSelect
            name="about.button.icon"
            label="Icon"
            disabled={disabled}
          />
          <FormFieldSelect
            name="about.button.variant"
            label="Variant"
            options={BUTTON_VARIANT_OPTIONS}
            disabled={disabled}
          />
        </div>
      </SectionRow>

      <FieldArray name="about.socials">
        {({ push, remove }) => (
          <SectionRow
            title="Social links"
            description="External profiles shown next to the About button."
            meta={`${String(values.about.socials.length).padStart(2, "0")}`}
            action={
              isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    push({
                      icon: "globe",
                      url: "",
                      alt: "",
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.75} />
                  Add social
                </Button>
              )
            }
          >
            {values.about.socials.length === 0 ? (
              <p className="text-muted-foreground rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-xs">
                No social links configured.
              </p>
            ) : (
              <div className="space-y-3">
                {values.about.socials.map((_, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-mono text-xs tabular-nums">
                        Social {String(index + 1).padStart(2, "0")}
                      </span>
                      {isEditing && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(index)}
                          className="text-muted-foreground hover:text-destructive h-7 px-2 text-xs"
                        >
                          <Trash2 size={13} strokeWidth={1.5} />
                          Remove
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <FormFieldIconSelect
                        name={`about.socials.${index}.icon`}
                        label="Icon"
                        disabled={disabled}
                      />
                      <FormFieldInput
                        name={`about.socials.${index}.url`}
                        label="URL"
                        placeholder="https://github.com/..."
                        disabled={disabled}
                      />
                      <FormFieldInput
                        name={`about.socials.${index}.alt`}
                        label="Alt"
                        placeholder="GitHub profile"
                        disabled={disabled}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionRow>
        )}
      </FieldArray>
    </div>
  );
}
