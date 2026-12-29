import { useState } from "react";
import { Form, Formik } from "formik";
import { Check, LayoutTemplate, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { validateWithZod } from "@/lib/formik-zod";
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
  { key: "experience", label: "Experience" },
  { key: "featuredProject", label: "Featured Project" },
  { key: "contact", label: "Contact" },
  { key: "footer", label: "Footer" },
];

export function LandingPageWorkspace() {
  const [activeTab, setActiveTab] = useState<LandingTabKey>("hero");
  const [isEditing, setIsEditing] = useState(false);
  const [savedValues, setSavedValues] = useState<LandingPageFormValues>(
    defaultLandingPageValues,
  );

  return (
    <Formik<LandingPageFormValues>
      initialValues={savedValues}
      enableReinitialize
      validate={validateWithZod(landingPageSchema)}
      onSubmit={(values, { setSubmitting }) => {
        const toastId = toast.loading("Saving changes", {
          description: "Updating landing page content...",
        });
        setSavedValues(values);
        setIsEditing(false);
        setSubmitting(false);
        toast.success("Landing page saved", {
          id: toastId,
          description: "Changes stored locally (ready for API integration).",
        });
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
          experience: values.experience.items.length,
          featuredProject: values.featuredProject.projectSlugs.length,
        };

        return (
          <Form noValidate className="space-y-6">
            <PageHeader
              icon={LayoutTemplate}
              title="Landing Page"
              subtitle="Manage hero copy, about profile, experience timeline, featured projects, and contact details."
              actions={
                isEditing ? (
                  <div className="flex items-center gap-2.5">
                    <span className="text-muted-foreground hidden items-center gap-1.5 pr-1 font-mono text-xs sm:inline-flex">
                      <span
                        aria-hidden="true"
                        className="bg-primary h-1.5 w-1.5 rounded-full"
                      />
                      {dirty ? "Unsaved changes" : "Editing"}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => {
                        resetForm();
                        setIsEditing(false);
                      }}
                    >
                      <X size={14} strokeWidth={1.75} />
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => void handleSaveClick()}
                    >
                      <Check size={14} strokeWidth={1.75} />
                      Save
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    <Pencil size={14} strokeWidth={1.5} />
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
