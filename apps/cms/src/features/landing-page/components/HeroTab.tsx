import { useMemo } from "react";
import { FieldArray, useFormikContext } from "formik";
import { Plus, Trash2 } from "lucide-react";
import {
  FormFieldIconSelect,
  FormFieldInput,
  FormFieldMultiSelect,
  FormFieldSelect,
  FormFieldTextarea,
} from "@/components/form";
import { Button } from "@/components/ui/button";
import { BUTTON_VARIANT_OPTIONS } from "@/constants/button-variants";
import { SKILL_CATALOG_OPTIONS } from "@/constants/catalog";
import { useSkillsQuery } from "@/features/skills/skills-store";
import type { LandingPageFormValues } from "../schemas";
import { ButtonPreviewStage } from "./ButtonPreviewStage";
import { SectionRow } from "./SectionRow";

type HeroTabProps = {
  isEditing: boolean;
};

export function HeroTab({ isEditing }: HeroTabProps) {
  const { values } = useFormikContext<LandingPageFormValues>();
  const { data: skills } = useSkillsQuery();
  const disabled = !isEditing;

  const skillOptions = useMemo(() => {
    if (!skills || skills.length === 0) return SKILL_CATALOG_OPTIONS;
    return skills.map((skill) => ({
      value: skill.slug ?? skill.id,
      label: skill.name,
      meta: skill.type,
    }));
  }, [skills]);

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

      <SectionRow
        title="Stack marquee"
        description="Skills selected from the Skills catalog whose icons scroll across the hero brand marquee."
        meta={`${String(values.hero.stackList.length).padStart(2, "0")}`}
      >
        <FormFieldMultiSelect
          name="hero.stackList"
          label="Stack List"
          placeholder="Select skills from Skills catalog..."
          options={skillOptions}
          disabled={disabled}
        />
      </SectionRow>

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
