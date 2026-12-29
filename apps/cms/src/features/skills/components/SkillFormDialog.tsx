import { useEffect, useMemo, useState } from "react";
import { Form, Formik } from "formik";
import { Check, Code2, ImageIcon, Loader2, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import {
  FormFieldInput,
  FormFieldMedia,
  FormFieldSelect,
} from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { countPendingFiles } from "@/lib/form-data";
import { validateWithZod } from "@/lib/formik-zod";
import {
  defaultSkillFormValues,
  skillFormSchema,
  type SkillFormValues,
} from "../schemas";
import {
  useCreateSkillMutation,
  useUpdateSkillMutation,
} from "../skills-store";
import { SKILL_TYPE_OPTIONS, type SkillRecord } from "../types";

type SkillFormDialogProps = {
  open: boolean;
  skill: SkillRecord | null;
  onOpenChange: (open: boolean) => void;
};

function SkillLiveTilePreview({
  name,
  type,
  image,
}: {
  name: string;
  type: string;
  image: string | File;
}) {
  const objectUrl = useMemo(() => {
    if (!(image instanceof File)) return null;
    return URL.createObjectURL(image);
  }, [image]);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const previewSrc =
    image instanceof File
      ? objectUrl
      : typeof image === "string" && image.trim()
        ? image.trim()
        : null;

  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-white/[0.08] bg-[#0b0d12] p-3">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] p-2">
        {previewSrc ? (
          <img
            src={previewSrc}
            alt={name || "Skill icon"}
            className="size-full object-contain"
          />
        ) : (
          <ImageIcon
            size={18}
            strokeWidth={1.5}
            className="text-muted-foreground"
          />
        )}
      </div>

      <div className="min-w-0">
        <p className="text-foreground truncate text-sm font-medium">
          {name.trim() || "Skill name"}
        </p>
        <p className="text-muted-foreground font-mono text-xs">{type}</p>
      </div>
    </div>
  );
}

export function SkillFormDialog({
  open,
  skill,
  onOpenChange,
}: SkillFormDialogProps) {
  const createMutation = useCreateSkillMutation();
  const updateMutation = useUpdateSkillMutation();

  // Retain skill metadata during Dialog close animation
  const [cachedSkill, setCachedSkill] = useState<SkillRecord | null>(skill);
  if (open && skill !== cachedSkill) {
    setCachedSkill(skill);
  }

  const activeSkill = open ? skill : cachedSkill;
  const isEdit = Boolean(activeSkill);

  const initialValues: SkillFormValues = useMemo(() => {
    if (activeSkill) {
      return {
        name: activeSkill.name,
        type: activeSkill.type,
        image: activeSkill.image,
      };
    }
    return defaultSkillFormValues;
  }, [activeSkill]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <Formik<SkillFormValues>
          initialValues={initialValues}
          enableReinitialize
          validate={validateWithZod(skillFormSchema)}
          onSubmit={async (values, { setSubmitting, resetForm }) => {
            const pendingFiles = countPendingFiles(values);
            const toastId = toast.loading(
              isEdit ? "Updating skill" : "Adding skill",
              {
                description:
                  pendingFiles > 0
                    ? "Preparing FormData with icon upload..."
                    : isEdit
                      ? `Saving ${values.name}...`
                      : `Adding ${values.name} to skills...`,
              },
            );

            try {
              if (isEdit && activeSkill) {
                const updated = await updateMutation.mutateAsync({
                  id: activeSkill.id,
                  values,
                });
                toast.success("Skill updated", {
                  id: toastId,
                  description: `${updated.name} (${updated.type}) updated`,
                });
              } else {
                const created = await createMutation.mutateAsync(values);
                toast.success("Skill added", {
                  id: toastId,
                  description: `${created.name} added under ${created.type}`,
                });
              }
              resetForm();
              onOpenChange(false);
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
          {({ values, isSubmitting }) => (
            <Form noValidate className="flex flex-col overflow-hidden">
              <DialogHeader>
                <div className="min-w-0 space-y-1">
                  <DialogTitle className="flex items-center gap-2">
                    {isEdit ? (
                      <Pencil
                        size={16}
                        strokeWidth={1.5}
                        className="text-primary shrink-0"
                      />
                    ) : (
                      <Code2
                        size={16}
                        strokeWidth={1.5}
                        className="text-primary shrink-0"
                      />
                    )}
                    <span>{isEdit ? "Edit Skill" : "Add Skill"}</span>
                  </DialogTitle>
                  <DialogDescription>
                    Shown on /skills and the homepage tech stack stat card
                  </DialogDescription>
                </div>

                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Close modal"
                    className="size-8 shrink-0"
                  >
                    <X size={16} strokeWidth={1.5} />
                  </Button>
                </DialogClose>
              </DialogHeader>

              <div className="space-y-4 overflow-y-auto px-6 py-5">
                <SkillLiveTilePreview
                  name={values.name}
                  type={values.type}
                  image={values.image}
                />

                <FormFieldInput
                  name="name"
                  label="Name"
                  placeholder="TypeScript"
                />

                <FormFieldSelect
                  name="type"
                  label="Type"
                  options={SKILL_TYPE_OPTIONS}
                />

                <FormFieldMedia
                  name="image"
                  label="Image"
                  description="Square PNG or SVG icon. Uploaded to Cloudinary on submit."
                  accept="image/png,image/svg+xml,image/webp,image/jpeg,image/avif"
                  kind="image"
                  labelRight={
                    <span className="text-muted-foreground inline-flex items-center gap-1 font-mono text-[11px]">
                      <ImageIcon size={12} strokeWidth={1.5} />
                      Icon
                    </span>
                  }
                />
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                </DialogClose>

                <Button type="submit" size="default" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2
                      size={14}
                      strokeWidth={1.75}
                      className="animate-spin"
                    />
                  ) : (
                    <Check size={14} strokeWidth={1.75} />
                  )}
                  <span>
                    {isSubmitting
                      ? "Saving..."
                      : isEdit
                        ? "Save Changes"
                        : "Add Skill"}
                  </span>
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
