import { useMemo } from "react";
import { FieldArray, useFormikContext } from "formik";
import { Plus, Trash2 } from "lucide-react";
import {
  FormFieldComboboxTags,
  FormFieldInput,
  FormFieldMultiSelect,
  FormFieldSelect,
  FormFieldTextarea,
} from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  EDUCATION_TYPE_OPTIONS,
  EXPERIENCE_TYPE_OPTIONS,
  SKILL_CATALOG_OPTIONS,
  TECH_STACK_SUGGESTIONS,
} from "@/constants/catalog";
import { useSkillsQuery } from "@/features/skills/skills-store";
import type { LandingPageFormValues } from "../schemas";
import { SectionHeaderFields } from "./SectionHeaderFields";
import { SectionRow } from "./SectionRow";

type ExperienceTabProps = {
  isEditing: boolean;
};

export function ExperienceTab({ isEditing }: ExperienceTabProps) {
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
        title="Section header"
        description="Unified heading and per-tab period labels displayed above the Experience & Education timeline switcher."
      >
        <SectionHeaderFields
          prefix="experience.sectionHeader"
          disabled={disabled}
          showMeta={false}
          previewMeta={values.experience.experienceTabMeta}
          eyebrowPlaceholder="Background"
          titlePlaceholder="Experience & Education"
          descriptionPlaceholder="Production frontend roles paired with formal informatics studies"
        />

        <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
          <FormFieldInput
            name="experience.experienceTabMeta"
            label="Experience tab meta"
            placeholder="2024 — Present"
            className="font-mono tabular-nums"
            disabled={disabled}
          />
          <FormFieldInput
            name="experience.educationTabMeta"
            label="Education tab meta"
            placeholder="2021 — 2025"
            className="font-mono tabular-nums"
            disabled={disabled}
          />
        </div>
      </SectionRow>

      <FieldArray name="experience.items">
        {({ push, remove }) => (
          <SectionRow
            title="Work experience"
            description="Companies, roles, tenure, numbered responsibilities, and tech stack shown under the Experience tab."
            meta={`${String(values.experience.items.length).padStart(2, "0")}`}
            action={
              isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    push({
                      company: "",
                      role: "",
                      location: "",
                      startDate: "",
                      endDate: "Present",
                      type: "Fulltime",
                      jobdesks: [""],
                      techStack: [],
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.75} />
                  Add experience
                </Button>
              )
            }
          >
            <div className="space-y-4">
              {values.experience.items.map((exp, index) => (
                <div
                  key={index}
                  className="space-y-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-primary font-mono text-xs tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-foreground text-sm font-medium">
                        {exp.company || "New experience"}
                      </span>
                      <span className="text-muted-foreground font-mono text-[11px]">
                        · {exp.type}
                      </span>
                    </div>

                    {isEditing && values.experience.items.length > 1 && (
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
                      name={`experience.items.${index}.company`}
                      label="Company"
                      placeholder="PT. Bank Sinarmas, Tbk."
                      disabled={disabled}
                    />
                    <FormFieldInput
                      name={`experience.items.${index}.role`}
                      label="Role"
                      placeholder="Frontend Engineer"
                      disabled={disabled}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormFieldInput
                      name={`experience.items.${index}.location`}
                      label="Location"
                      placeholder="South Tangerang, Indonesia"
                      disabled={disabled}
                    />
                    <FormFieldSelect
                      name={`experience.items.${index}.type`}
                      label="Type"
                      options={EXPERIENCE_TYPE_OPTIONS}
                      disabled={disabled}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormFieldInput
                      name={`experience.items.${index}.startDate`}
                      label="Start Date"
                      type="month"
                      disabled={disabled}
                    />
                    <FormFieldInput
                      name={`experience.items.${index}.endDate`}
                      label="End Date"
                      placeholder="Present or YYYY-MM"
                      disabled={disabled}
                    />
                  </div>

                  {/* Multiple numbered jobdesk strings */}
                  <FieldArray name={`experience.items.${index}.jobdesks`}>
                    {({ push: pushJobdesk, remove: removeJobdesk }) => (
                      <div className="space-y-3 border-t border-white/[0.06] pt-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-foreground text-sm font-medium">
                            Jobdesk
                          </span>
                          {isEditing && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => pushJobdesk("")}
                              className="h-7 px-2 text-xs"
                            >
                              <Plus size={13} strokeWidth={1.75} />
                              Add point
                            </Button>
                          )}
                        </div>

                        <div className="space-y-2.5">
                          {exp.jobdesks.map((_, jobIdx) => (
                            <div
                              key={jobIdx}
                              className="flex items-start gap-2.5"
                            >
                              <span className="text-primary mt-2.5 w-5 shrink-0 font-mono text-xs tabular-nums">
                                {jobIdx + 1}.
                              </span>
                              <FormFieldInput
                                name={`experience.items.${index}.jobdesks.${jobIdx}`}
                                placeholder="Describe a key responsibility or outcome"
                                disabled={disabled}
                                containerClassName="flex-1"
                              />
                              {isEditing && exp.jobdesks.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Remove jobdesk ${jobIdx + 1}`}
                                  onClick={() => removeJobdesk(jobIdx)}
                                  className="text-muted-foreground hover:text-destructive mt-0.5 size-9 shrink-0"
                                >
                                  <Trash2 size={14} strokeWidth={1.5} />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </FieldArray>

                  <FormFieldComboboxTags
                    name={`experience.items.${index}.techStack`}
                    label="Tech Stack"
                    placeholder="Select or add technologies..."
                    suggestions={TECH_STACK_SUGGESTIONS}
                    disabled={disabled}
                  />
                </div>
              ))}
            </div>
          </SectionRow>
        )}
      </FieldArray>

      <FieldArray name="experience.educations">
        {({ push, remove }) => (
          <SectionRow
            title="Education"
            description="Universities, bootcamps, and certifications shown under the Education tab."
            meta={`${String(values.experience.educations.length).padStart(2, "0")}`}
            action={
              isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    push({
                      institution: "",
                      program: "",
                      period: "",
                      type: "University",
                      summary: "",
                      skills: [],
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.75} />
                  Add education
                </Button>
              )
            }
          >
            <div className="space-y-4">
              {values.experience.educations.map((edu, index) => (
                <div
                  key={index}
                  className="space-y-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-primary font-mono text-xs tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-foreground text-sm font-medium">
                        {edu.institution || "New education"}
                      </span>
                      <span className="text-muted-foreground font-mono text-[11px]">
                        · {edu.type}
                      </span>
                    </div>

                    {isEditing && values.experience.educations.length > 1 && (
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
                      name={`experience.educations.${index}.institution`}
                      label="Institution"
                      placeholder="Alterra Academy"
                      disabled={disabled}
                    />
                    <FormFieldInput
                      name={`experience.educations.${index}.program`}
                      label="Program / Major"
                      placeholder="Frontend Engineering With React"
                      disabled={disabled}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormFieldInput
                      name={`experience.educations.${index}.period`}
                      label="Period"
                      placeholder="2021 — 2025"
                      className="font-mono tabular-nums"
                      disabled={disabled}
                    />
                    <FormFieldSelect
                      name={`experience.educations.${index}.type`}
                      label="Type"
                      options={EDUCATION_TYPE_OPTIONS}
                      disabled={disabled}
                    />
                  </div>

                  <FormFieldTextarea
                    name={`experience.educations.${index}.summary`}
                    label="Summary"
                    placeholder="Key focus areas, coursework, or engineering training..."
                    rows={3}
                    disabled={disabled}
                  />

                  <FormFieldComboboxTags
                    name={`experience.educations.${index}.skills`}
                    label="Skills"
                    placeholder="Select or add skills..."
                    suggestions={TECH_STACK_SUGGESTIONS}
                    disabled={disabled}
                  />
                </div>
              ))}
            </div>
          </SectionRow>
        )}
      </FieldArray>

      <SectionRow
        title="Skills set"
        description="Highlighted skills pulled from the Skills page catalog."
        meta={`${String(values.experience.skillsSet.length).padStart(2, "0")}`}
      >
        <FormFieldMultiSelect
          name="experience.skillsSet"
          label="Skills"
          placeholder="Select skills from Skills page..."
          options={skillOptions}
          disabled={disabled}
        />
      </SectionRow>

      <SectionRow
        title="Map location"
        description="Display labels and coordinates rendered by the interactive location card and its fallback."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormFieldInput
            name="experience.location.label"
            label="Label"
            placeholder="Banjaranyar, Ciamis"
            disabled={disabled}
          />
          <FormFieldInput
            name="experience.location.region"
            label="Region"
            placeholder="Jawa Barat, Indonesia"
            disabled={disabled}
          />
          <FormFieldInput
            name="experience.location.latitude"
            label="Latitude"
            placeholder="-7.509568"
            className="font-mono tabular-nums"
            disabled={disabled}
          />
          <FormFieldInput
            name="experience.location.longitude"
            label="Longitude"
            placeholder="108.582619"
            className="font-mono tabular-nums"
            disabled={disabled}
          />
        </div>
      </SectionRow>
    </div>
  );
}
