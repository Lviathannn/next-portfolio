import { FieldArray, useFormikContext } from "formik";
import { ChevronDown, ChevronUp, ImageIcon, Plus, Trash2 } from "lucide-react";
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
import { SectionRow } from "./SectionRow";

type HeroTabProps = {
  isEditing: boolean;
};

export function HeroTab({ isEditing }: HeroTabProps) {
  const { values } = useFormikContext<LandingPageFormValues>();
  const disabled = !isEditing;

  return (
    <div className="divide-y divide-white/[0.07]">
      <SectionRow
        title="Headline & intro"
        description="Primary greeting, engineering role, and short summary shown above the fold."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormFieldInput
            name="hero.title"
            label="Title"
            placeholder="Hello, I'm Asrul"
            disabled={disabled}
          />
          <FormFieldInput
            name="hero.subtitle"
            label="Subtitle"
            placeholder="Frontend Engineer"
            disabled={disabled}
          />
        </div>

        <FormFieldTextarea
          name="hero.description"
          label="Description"
          placeholder="Short introduction shown below the headline"
          rows={3}
          disabled={disabled}
        />
      </SectionRow>

      <FieldArray name="hero.stackList">
        {({ push, remove, swap }) => (
          <SectionRow
            title="Stack marquee"
            description="Dedicated horizontal wordmark logos that scroll across the hero marquee. Selected files are uploaded to S3 storage when you click Save."
            meta={`${String(values.hero.stackList.length).padStart(2, "0")}`}
            action={
              isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    push({
                      name: "",
                      image: "",
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.75} />
                  Add logo
                </Button>
              )
            }
          >
            {values.hero.stackList.length === 0 ? (
              <p className="text-muted-foreground rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-xs">
                No marquee logos configured. Add wide brand logos to display in
                the hero marquee.
              </p>
            ) : (
              <div className="space-y-3">
                {values.hero.stackList.map((_, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-mono text-xs tabular-nums">
                        Logo {String(index + 1).padStart(2, "0")}
                      </span>

                      {isEditing && (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={index === 0}
                            onClick={() => swap(index, index - 1)}
                            aria-label="Move logo up"
                            title="Move up"
                            className="text-muted-foreground h-7 w-7"
                          >
                            <ChevronUp size={14} strokeWidth={1.75} />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={
                              index === values.hero.stackList.length - 1
                            }
                            onClick={() => swap(index, index + 1)}
                            aria-label="Move logo down"
                            title="Move down"
                            className="text-muted-foreground h-7 w-7"
                          >
                            <ChevronDown size={14} strokeWidth={1.75} />
                          </Button>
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
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormFieldInput
                        name={`hero.stackList.${index}.name`}
                        label="Brand name"
                        placeholder="e.g. Next.js"
                        disabled={disabled}
                      />

                      <FormFieldMedia
                        name={`hero.stackList.${index}.image`}
                        label="Logo image"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/avif"
                        kind="image"
                        disabled={disabled}
                        labelRight={
                          <span className="text-muted-foreground inline-flex items-center gap-1 font-mono text-[11px]">
                            <ImageIcon size={12} strokeWidth={1.5} />
                            Wordmark
                          </span>
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionRow>
        )}
      </FieldArray>

      <FieldArray name="hero.buttons">
        {({ push, remove }) => (
          <SectionRow
            title="Action buttons"
            description="Calls to action rendered below the hero copy."
            meta={`${String(values.hero.buttons.length).padStart(2, "0")}`}
            action={
              isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    push({
                      variant: "outline",
                      text: "",
                      icon: "arrow-right",
                      url: "",
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.75} />
                  Add button
                </Button>
              )
            }
          >
            <ButtonPreviewStage
              items={values.hero.buttons.map((btn) => ({
                text: btn.text,
                variant: btn.variant,
                icon: btn.icon,
                iconPosition: "left",
              }))}
            />

            <div className="space-y-3">
              {values.hero.buttons.map((_, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-muted-foreground font-mono text-xs tabular-nums">
                      Button {String(index + 1).padStart(2, "0")}
                    </span>
                    {isEditing && values.hero.buttons.length > 1 && (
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

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormFieldInput
                      name={`hero.buttons.${index}.text`}
                      label="Text"
                      placeholder="About Me"
                      disabled={disabled}
                    />
                    <FormFieldSelect
                      name={`hero.buttons.${index}.variant`}
                      label="Variant"
                      options={BUTTON_VARIANT_OPTIONS}
                      disabled={disabled}
                    />
                    <FormFieldIconSelect
                      name={`hero.buttons.${index}.icon`}
                      label="Icon"
                      disabled={disabled}
                    />
                    <FormFieldInput
                      name={`hero.buttons.${index}.url`}
                      label="URL"
                      placeholder="#about or mailto:..."
                      disabled={disabled}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SectionRow>
        )}
      </FieldArray>
    </div>
  );
}
