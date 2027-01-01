import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import { Check, LayoutTemplate, Loader2, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { PageLoadingSkeleton } from "@/components/layout/LoadingScreen";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { countPendingFiles } from "@/lib/form-data";
import { validateWithZod } from "@/lib/formik-zod";
import { getLandingPage, saveLandingPage } from "@/lib/landing-page-api";
import { defaultLandingPageValues } from "../defaults";
import { landingPageSchema, type LandingPageFormValues } from "../schemas";
import { AboutTab } from "./AboutTab";
import { ContactTab } from "./ContactTab";
import { ExperienceTab } from "./ExperienceTab";
import { FeaturedProjectTab } from "./FeaturedProjectTab";
import { FooterTab } from "./FooterTab";
import { HeroTab } from "./HeroTab";

type LandingTabKey =
  "hero" | "about" | "experience" | "featuredProject" | "contact" | "footer";

const LANDING_TABS: { key: LandingTabKey; label: string }[] = [
  { key: "hero", label: "Hero" },
  { key: "about", label: "About Me" },
  { key: "experience", label: "Experience & Education" },
  { key: "featuredProject", label: "Featured Project" },
  { key: "contact", label: "Contact" },
  { key: "footer", label: "Footer" },
];

function normalizeHeroStackList(
  raw: unknown,
): LandingPageFormValues["hero"]["stackList"] {
  if (!Array.isArray(raw)) {
    return defaultLandingPageValues.hero.stackList;
  }

  const validItems = raw.filter(
    (item): item is { name: string; image: string } =>
      Boolean(item) &&
      typeof item === "object" &&
      !Array.isArray(item) &&
      typeof (item as { name?: unknown }).name === "string" &&
      typeof (item as { image?: unknown }).image === "string",
  );

  // Gracefully migrate legacy string[] skill-slug marquee values to dedicated logo defaults
  if (validItems.length === 0 && raw.length > 0 && typeof raw[0] === "string") {
    return defaultLandingPageValues.hero.stackList;
  }

  return validItems;
}

function mergeWithDefaults(
  saved: Partial<LandingPageFormValues> | null | undefined,
): LandingPageFormValues {
  if (!saved) return defaultLandingPageValues;

  return {
    hero: {
      ...defaultLandingPageValues.hero,
      ...saved.hero,
      stackList: normalizeHeroStackList(saved.hero?.stackList),
    },
    about: {
      ...defaultLandingPageValues.about,
      ...saved.about,
      sectionHeader: {
        ...defaultLandingPageValues.about.sectionHeader,
        ...saved.about?.sectionHeader,
      },
      button: {
        ...defaultLandingPageValues.about.button,
        ...saved.about?.button,
      },
    },
    experience: {
      ...defaultLandingPageValues.experience,
      ...saved.experience,
      sectionHeader: {
        ...defaultLandingPageValues.experience.sectionHeader,
        ...saved.experience?.sectionHeader,
      },
      items:
        saved.experience?.items && saved.experience.items.length > 0
          ? saved.experience.items
          : defaultLandingPageValues.experience.items,
      educations:
        saved.experience?.educations && saved.experience.educations.length > 0
          ? saved.experience.educations
          : defaultLandingPageValues.experience.educations,
      location: {
        ...defaultLandingPageValues.experience.location,
        ...saved.experience?.location,
      },
    },
    featuredProject: {
      ...defaultLandingPageValues.featuredProject,
      ...saved.featuredProject,
      sectionHeader: {
        ...defaultLandingPageValues.featuredProject.sectionHeader,
        ...saved.featuredProject?.sectionHeader,
      },
    },
    contact: {
      ...defaultLandingPageValues.contact,
      ...saved.contact,
      information:
        saved.contact?.information && saved.contact.information.length > 0
          ? saved.contact.information.map((item) => ({
              ...item,
              value: item.value || item.url,
            }))
          : defaultLandingPageValues.contact.information,
      button1: {
        ...defaultLandingPageValues.contact.button1,
        ...saved.contact?.button1,
      },
      button2: {
        ...defaultLandingPageValues.contact.button2,
        ...saved.contact?.button2,
      },
    },
    footer: { ...defaultLandingPageValues.footer, ...saved.footer },
  };
}

export function LandingPageWorkspace() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<LandingTabKey>("hero");
  const [isEditing, setIsEditing] = useState(false);

  const landingPageQuery = useQuery({
    queryKey: ["landing-page"],
    queryFn: getLandingPage,
  });

  const initialValues = useMemo(
    () => mergeWithDefaults(landingPageQuery.data?.data),
    [landingPageQuery.data?.data],
  );

  const saveMutation = useMutation({
    mutationFn: saveLandingPage,
    onMutate: (values) => {
      const pendingFiles = countPendingFiles(values);
      const toastId = toast.loading("Saving changes", {
        description:
          pendingFiles > 0
            ? `Uploading ${pendingFiles} ${pendingFiles === 1 ? "file" : "files"} to S3 storage and saving...`
            : "Updating landing page content...",
      });
      return { toastId };
    },
    onSuccess: async (result, _values, context) => {
      queryClient.setQueryData(["landing-page"], {
        data: result.data,
        updatedAt: result.updatedAt,
      });

      await queryClient.invalidateQueries({ queryKey: ["media"] });

      setIsEditing(false);

      toast.success("Landing page saved", {
        id: context?.toastId,
        description:
          result.uploadedMedia.length > 0
            ? `Saved content and uploaded ${result.uploadedMedia.length} media ${result.uploadedMedia.length === 1 ? "file" : "files"} to S3 storage.`
            : "Landing page content has been updated.",
      });
    },
    onError: (error, _values, context) => {
      toast.error("Save failed", {
        id: context?.toastId,
        description:
          error instanceof Error
            ? error.message
            : "Could not save landing page content.",
      });
    },
  });

  if (landingPageQuery.isPending) {
    return <PageLoadingSkeleton />;
  }

  return (
    <Formik<LandingPageFormValues>
      initialValues={initialValues}
      enableReinitialize={!isEditing}
      validate={validateWithZod(landingPageSchema)}
      onSubmit={async (values, { setSubmitting }) => {
        try {
          await saveMutation.mutateAsync(values);
        } catch {
          // Error toast handled in mutation onError
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({
        values,
        errors,
        dirty,
        submitCount,
        resetForm,
        isSubmitting,
        validateForm,
        submitForm,
      }) => {
        const pendingFilesCount = countPendingFiles(values);

        const handleSaveClick = async () => {
          const validationErrors = await validateForm();
          const errorTabKeys = Object.keys(validationErrors) as LandingTabKey[];

          if (errorTabKeys.length > 0) {
            setActiveTab(errorTabKeys[0]);
            toast.error("Check required fields", {
              description: "Please fix highlighted fields before saving.",
            });
          }

          await submitForm();
        };

        const tabCounts: Partial<Record<LandingTabKey, number>> = {
          experience:
            values.experience.items.length +
            values.experience.educations.length,
          featuredProject: values.featuredProject.projectSlugs.length,
        };

        return (
          <Form noValidate className="space-y-6">
            <PageHeader
              icon={LayoutTemplate}
              title="Landing Page"
              subtitle="Manage hero copy, about profile, experience and education timelines, featured projects, and contact details."
              actions={
                isEditing ? (
                  <div className="flex items-center gap-2.5">
                    <span className="text-muted-foreground hidden items-center gap-1.5 pr-1 font-mono text-xs sm:inline-flex">
                      <span
                        aria-hidden="true"
                        className="bg-primary h-1.5 w-1.5 rounded-full"
                      />
                      {pendingFilesCount > 0
                        ? `${pendingFilesCount} ${pendingFilesCount === 1 ? "file" : "files"} queued`
                        : dirty
                          ? "Unsaved changes"
                          : "Editing"}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      disabled={isSubmitting}
                      onClick={() => {
                        resetForm();
                        setIsEditing(false);
                      }}
                    >
                      <X size={15} strokeWidth={1.75} />
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="lg"
                      disabled={isSubmitting}
                      onClick={() => void handleSaveClick()}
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
                      {isSubmitting ? "Saving..." : "Save"}
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={landingPageQuery.isPending}
                    onClick={() => setIsEditing(true)}
                  >
                    <Pencil size={15} strokeWidth={1.5} />
                    Edit
                  </Button>
                )
              }
            />

            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as LandingTabKey)}
              className="w-full"
            >
              <TabsList>
                {LANDING_TABS.map((tab) => {
                  const hasTabError =
                    submitCount > 0 && Boolean(errors[tab.key]);
                  const count = tabCounts[tab.key];

                  return (
                    <TabsTrigger key={tab.key} value={tab.key}>
                      <span>{tab.label}</span>
                      {typeof count === "number" && (
                        <span className="text-muted-foreground font-mono text-[11px] tabular-nums">
                          {count}
                        </span>
                      )}
                      {hasTabError && (
                        <span
                          aria-label={`${tab.label} has validation errors`}
                          className="bg-destructive h-1.5 w-1.5 rounded-full"
                        />
                      )}
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              <TabsContent value="hero">
                <HeroTab isEditing={isEditing} />
              </TabsContent>

              <TabsContent value="about">
                <AboutTab isEditing={isEditing} />
              </TabsContent>

              <TabsContent value="experience">
                <ExperienceTab isEditing={isEditing} />
              </TabsContent>

              <TabsContent value="featuredProject">
                <FeaturedProjectTab isEditing={isEditing} />
              </TabsContent>

              <TabsContent value="contact">
                <ContactTab isEditing={isEditing} />
              </TabsContent>

              <TabsContent value="footer">
                <FooterTab isEditing={isEditing} />
              </TabsContent>
            </Tabs>
          </Form>
        );
      }}
    </Formik>
  );
}
