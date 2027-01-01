import { useMemo } from "react";
import { useFormikContext } from "formik";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { FormFieldInput, FormFieldMultiSelect } from "@/components/form";
import { PROJECT_CATALOG_OPTIONS } from "@/constants/catalog";
import { useProjectsQuery } from "@/features/projects/projects-store";
import type { LandingPageFormValues } from "../schemas";
import { SectionHeaderFields } from "./SectionHeaderFields";
import { SectionRow } from "./SectionRow";

type FeaturedProjectTabProps = {
  isEditing: boolean;
};

export function FeaturedProjectTab({ isEditing }: FeaturedProjectTabProps) {
  const { values, setFieldValue } = useFormikContext<LandingPageFormValues>();
  const { data: projects } = useProjectsQuery();
  const disabled = !isEditing;

  const projectOptions = useMemo(() => {
    if (!projects || projects.length === 0) return PROJECT_CATALOG_OPTIONS;
    return projects.map((project) => ({
      value: project.slug,
      label: project.title,
      meta: project.category,
    }));
  }, [projects]);

  const slugs = values.featuredProject.projectSlugs;
  const selectedProjects = slugs
    .map((slug) => projectOptions.find((opt) => opt.value === slug))
    .filter((opt): opt is (typeof projectOptions)[number] => Boolean(opt));

  const moveItem = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= slugs.length) return;
    const next = [...slugs];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    void setFieldValue("featuredProject.projectSlugs", next);
  };

  const removeItem = (slug: string) => {
    void setFieldValue(
      "featuredProject.projectSlugs",
      slugs.filter((item) => item !== slug),
    );
  };

  return (
    <div className="divide-y divide-white/[0.07]">
      <SectionRow
        title="Section header"
        description="Eyebrow, heading, subtitle, and right-aligned link shown above the stacked project cards."
      >
        <SectionHeaderFields
          prefix="featuredProject.sectionHeader"
          disabled={disabled}
          showMeta={false}
          eyebrowPlaceholder="Selected work"
          titlePlaceholder="Featured Projects"
          descriptionPlaceholder="Highlighted web applications and technical case studies"
        />

        <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
          <FormFieldInput
            name="featuredProject.actionLabel"
            label="Action link label"
            placeholder="All projects"
            disabled={disabled}
          />
          <FormFieldInput
            name="featuredProject.actionHref"
            label="Action link href"
            placeholder="/projects"
            className="font-mono"
            disabled={disabled}
          />
        </div>
      </SectionRow>

      <SectionRow
        title="Selected projects"
        description="Pick entries from the Projects page and control their stacked card order."
        meta={`${String(selectedProjects.length).padStart(2, "0")}`}
      >
        <FormFieldMultiSelect
          name="featuredProject.projectSlugs"
          label="Featured Project"
          placeholder="Select projects from Projects page..."
          options={projectOptions}
          disabled={disabled}
        />

        {selectedProjects.length > 0 && (
          <ol className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.02]">
            {selectedProjects.map((project, idx) => (
              <li
                key={project.value}
                className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="text-primary font-mono text-xs tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="text-foreground truncate font-medium">
                      {project.label}
                    </p>
                    <p className="text-muted-foreground truncate font-mono text-[11px]">
                      /projects/{project.value}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {project.meta && !isEditing && (
                    <span className="text-muted-foreground hidden font-mono text-[11px] sm:inline">
                      {project.meta}
                    </span>
                  )}

                  {isEditing && (
                    <>
                      <button
                        type="button"
                        aria-label={`Move ${project.label} up`}
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, idx - 1)}
                        className="text-muted-foreground hover:text-foreground flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ArrowUp size={13} strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${project.label} down`}
                        disabled={idx === selectedProjects.length - 1}
                        onClick={() => moveItem(idx, idx + 1)}
                        className="text-muted-foreground hover:text-foreground flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ArrowDown size={13} strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${project.label}`}
                        onClick={() => removeItem(project.value)}
                        className="text-muted-foreground hover:bg-destructive/15 hover:text-destructive flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors"
                      >
                        <X size={13} strokeWidth={1.5} />
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </SectionRow>
    </div>
  );
}
