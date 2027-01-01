import { useMemo } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Form, Formik } from "formik";
import {
  ArrowLeft,
  Check,
  FilePlus2,
  FolderKanban,
  Images,
  Loader2,
  Lock,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import {
  FormFieldComboboxTags,
  FormFieldInput,
  FormFieldMediaList,
  FormFieldSelect,
  FormFieldTextarea,
  FormFieldWysiwyg,
} from "@/components/form";
import { PageLoadingSkeleton } from "@/components/layout/LoadingScreen";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { TECH_STACK_SUGGESTIONS } from "@/constants/catalog";
import { countPendingFiles } from "@/lib/form-data";
import { validateWithZod } from "@/lib/formik-zod";
import {
  useCreateProjectMutation,
  useProjectsQuery,
  useUpdateProjectMutation,
} from "../projects-store";
import {
  createProjectSlug,
  defaultProjectFormValues,
  projectFormSchema,
  type ProjectFormValues,
} from "../schemas";
import { PROJECT_CATEGORIES } from "../types";

type ProjectFormPageProps =
  { mode: "create"; slug?: undefined } | { mode: "edit"; slug: string };

const CATEGORY_SELECT_OPTIONS = PROJECT_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

export function ProjectFormPage({ mode, slug }: ProjectFormPageProps) {
  const navigate = useNavigate();
  const { data: projects = [], isPending } = useProjectsQuery();
  const createMutation = useCreateProjectMutation();
  const updateMutation = useUpdateProjectMutation();

  const existingProject = useMemo(
    () =>
      mode === "edit" && slug
        ? projects.find((item) => item.slug === slug)
        : undefined,
    [mode, slug, projects],
  );

  const initialValues: ProjectFormValues = useMemo(() => {
    if (mode === "edit" && existingProject) {
      return {
        title: existingProject.title,
        subtitle: existingProject.subtitle,
        description: existingProject.description,
        images: existingProject.images,
        url: existingProject.url ?? "",
        repoUrl: existingProject.repoUrl ?? "",
        category: existingProject.category,
        year: existingProject.year,
        role: existingProject.role,
        readTime: existingProject.readTime,
        techStack: existingProject.techStack,
        contentHtml: existingProject.contentHtml,
      };
    }

    return defaultProjectFormValues;
  }, [mode, existingProject]);

  if (mode === "edit" && isPending) {
    return <PageLoadingSkeleton />;
  }

  if (mode === "edit" && !existingProject) {
    return (
      <section className="space-y-6">
        <PageHeader
          icon={FolderKanban}
          title="Project not found"
          subtitle="The project you are trying to edit does not exist"
          actions={
            <Button asChild variant="outline" size="lg">
              <Link to="/projects">
                <ArrowLeft size={16} strokeWidth={1.75} />
                <span>Back to Projects</span>
              </Link>
            </Button>
          }
        />

        <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-14 text-center">
          <p className="text-foreground text-sm font-medium">
            No project matched "{slug}"
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Return to the projects catalog to choose an existing entry.
          </p>
        </div>
      </section>
    );
  }

  const isEdit = mode === "edit";

  return (
    <Formik<ProjectFormValues>
      initialValues={initialValues}
      enableReinitialize
      validate={validateWithZod(projectFormSchema)}
      onSubmit={async (values, { setSubmitting }) => {
        const pendingFiles = countPendingFiles(values);
        const toastId = toast.loading(
          isEdit ? "Saving project" : "Creating project",
          {
            description:
              pendingFiles > 0
                ? `Preparing FormData with ${pendingFiles} ${pendingFiles === 1 ? "image" : "images"}...`
                : isEdit
                  ? "Updating project details..."
                  : "Creating new project entry...",
          },
        );

        try {
          if (isEdit && slug) {
            const updated = await updateMutation.mutateAsync({
              slug,
              values,
            });
            toast.success("Project updated", {
              id: toastId,
              description: `${updated.title} has been updated`,
            });
            await navigate({
              to: "/projects/$slug",
              params: { slug: updated.slug },
            });
          } else {
            const created = await createMutation.mutateAsync(values);
            toast.success("Project created", {
              id: toastId,
              description: `${created.title} has been added to projects`,
            });
            await navigate({
              to: "/projects/$slug",
              params: { slug: created.slug },
            });
          }
        } catch (error) {
          toast.error(isEdit ? "Update failed" : "Creation failed", {
            id: toastId,
            description:
              error instanceof Error ? error.message : "Please try again",
          });
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({
        values,
        dirty,
        isSubmitting,
        setFieldValue,
        validateForm,
        submitForm,
      }) => {
        const previewSlug =
          isEdit && existingProject
            ? existingProject.slug
            : createProjectSlug(values.title);
        const pendingFilesCount = countPendingFiles(values);

        const handleSubmitClick = async () => {
          const validationErrors = await validateForm();
          if (Object.keys(validationErrors).length > 0) {
            toast.error("Check required fields", {
              description: "Please fix highlighted fields before saving",
            });
          }
          await submitForm();
        };

        return (
          <Form noValidate className="space-y-6">
            <PageHeader
              icon={isEdit ? Pencil : FilePlus2}
              title={isEdit ? "Edit Project" : "Create Project"}
              subtitle={
                isEdit && existingProject
                  ? `Update ${existingProject.title} metadata, gallery carousel, links, and WYSIWYG content`
                  : "Publish a new project with carousel gallery, summary copy, tech stack, and WYSIWYG content"
              }
              actions={
                <div className="flex items-center gap-2.5">
                  <span className="text-muted-foreground hidden items-center gap-1.5 pr-1 font-mono text-xs sm:inline-flex">
                    {pendingFilesCount > 0 ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="bg-primary h-1.5 w-1.5 rounded-full"
                        />
                        {pendingFilesCount}{" "}
                        {pendingFilesCount === 1 ? "image" : "images"} queued
                      </>
                    ) : dirty ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="bg-primary h-1.5 w-1.5 rounded-full"
                        />
                        Unsaved changes
                      </>
                    ) : null}
                  </span>

                  <Button asChild variant="outline" size="lg">
                    {isEdit && existingProject ? (
                      <Link
                        to="/projects/$slug"
                        params={{ slug: existingProject.slug }}
                      >
                        <ArrowLeft size={16} strokeWidth={1.75} />
                        <span>Cancel</span>
                      </Link>
                    ) : (
                      <Link to="/projects">
                        <ArrowLeft size={16} strokeWidth={1.75} />
                        <span>Cancel</span>
                      </Link>
                    )}
                  </Button>

                  <Button
                    type="button"
                    size="lg"
                    disabled={isSubmitting}
                    onClick={() => void handleSubmitClick()}
                  >
                    {isSubmitting ? (
                      <Loader2
                        size={15}
                        strokeWidth={1.75}
                        className="animate-spin"
                      />
                    ) : (
                      <Check size={15} strokeWidth={1.75} />
                    )}
                    <span>
                      {isSubmitting
                        ? "Saving..."
                        : isEdit
                          ? "Save Changes"
                          : "Create Project"}
                    </span>
                  </Button>
                </div>
              }
            />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Left: Title, Subtitle, Short Description & WYSIWYG Content */}
              <div className="space-y-6 lg:col-span-8">
                <div className="space-y-5 rounded-xl border border-white/[0.08] bg-white/[0.015] p-5 sm:p-6">
                  <FormFieldInput
                    name="title"
                    label="Title"
                    placeholder="My Portfolio"
                    labelRight={
                      previewSlug && (
                        <span className="text-muted-foreground font-mono text-[11px]">
                          /projects/{previewSlug}
                        </span>
                      )
                    }
                  />

                  <FormFieldInput
                    name="subtitle"
                    label="Subtitle"
                    placeholder="A developer portfolio built around an interactive CLI terminal and live telemetry"
                    description="Lead sentence displayed beneath the article title on the project detail page."
                  />

                  <FormFieldTextarea
                    name="description"
                    label="Short description"
                    placeholder="Concise summary for featured cards, project listings, and SEO metadata..."
                    rows={2}
                  />

                  <FormFieldWysiwyg
                    name="contentHtml"
                    label="Content (WYSIWYG)"
                    description="Supports headings, formatted text, lists, code blocks, and links."
                    onApplyReadTime={(readTime) =>
                      void setFieldValue("readTime", readTime)
                    }
                  />
                </div>
              </div>

              {/* Right: Multi-Image Carousel Gallery, Metadata, Optional Links */}
              <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4">
                {/* Gallery images */}
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.015] p-5">
                  <FormFieldMediaList
                    name="images"
                    label="Gallery images"
                    description="First image acts as card cover. Additional images display in the article carousel."
                    maxItems={8}
                    labelRight={
                      <span className="text-muted-foreground inline-flex items-center gap-1 font-mono text-[11px] tabular-nums">
                        <Images size={12} strokeWidth={1.5} />
                        {values.images.length}/8
                      </span>
                    }
                  />
                </div>

                {/* Metadata */}
                <div className="space-y-4 rounded-xl border border-white/[0.08] bg-white/[0.015] p-5">
                  <h2 className="text-foreground text-sm font-medium">
                    Metadata
                  </h2>

                  <FormFieldSelect
                    name="category"
                    label="Category"
                    options={CATEGORY_SELECT_OPTIONS}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <FormFieldInput
                      name="year"
                      label="Year"
                      placeholder="2026"
                      inputMode="numeric"
                      maxLength={4}
                    />
                    <FormFieldInput
                      name="readTime"
                      label="Read Time"
                      placeholder="4 min read"
                    />
                  </div>

                  <FormFieldInput
                    name="role"
                    label="Role"
                    placeholder="Frontend Engineer"
                  />

                  <FormFieldComboboxTags
                    name="techStack"
                    label="Techstack"
                    placeholder="Select or type stack..."
                    suggestions={TECH_STACK_SUGGESTIONS}
                  />
                </div>

                {/* Links */}
                <div className="space-y-4 rounded-xl border border-white/[0.08] bg-white/[0.015] p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-foreground text-sm font-medium">
                      Links
                    </h2>
                    <span className="text-muted-foreground inline-flex items-center gap-1 font-mono text-[11px]">
                      <Lock size={11} strokeWidth={1.5} />
                      Leave blank if private
                    </span>
                  </div>

                  <FormFieldInput
                    name="url"
                    label="URL"
                    type="url"
                    placeholder="https://example.com"
                  />

                  <FormFieldInput
                    name="repoUrl"
                    label="Repo URL"
                    type="url"
                    placeholder="https://github.com/username/repo"
                  />
                </div>
              </aside>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
}
