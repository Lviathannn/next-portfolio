import { useMemo } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { FieldArray, Form, Formik } from "formik";
import {
  ArrowLeft,
  Check,
  Loader2,
  Pencil,
  Plus,
  Terminal,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  FormFieldCheckbox,
  FormFieldComboboxTags,
  FormFieldInput,
  FormFieldSelect,
  FormFieldWysiwyg,
} from "@/components/form";
import { PageLoadingSkeleton } from "@/components/layout/LoadingScreen";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { validateWithZod } from "@/lib/formik-zod";
import {
  defaultTerminalCommandValues,
  terminalCommandSchema,
  type TerminalCommandFormValues,
} from "../schemas";
import {
  useCreateTerminalCommandMutation,
  useTerminalCommandsQuery,
  useUpdateTerminalCommandMutation,
} from "../terminal-store";
import {
  TERMINAL_BOUND_SOURCE_OPTIONS,
  TERMINAL_OUTPUT_TYPE_OPTIONS,
} from "../types";
import { TerminalOutputPreview } from "./TerminalOutputPreview";

type TerminalCommandFormPageProps =
  { mode: "create"; id?: undefined } | { mode: "edit"; id: string };

export function TerminalCommandFormPage({
  mode,
  id,
}: TerminalCommandFormPageProps) {
  const navigate = useNavigate();
  const { data: commands = [], isPending } = useTerminalCommandsQuery();
  const createMutation = useCreateTerminalCommandMutation();
  const updateMutation = useUpdateTerminalCommandMutation();

  const existing = useMemo(
    () =>
      mode === "edit" && id
        ? commands.find((item) => item.id === id)
        : undefined,
    [mode, id, commands],
  );

  const initialValues: TerminalCommandFormValues = useMemo(() => {
    if (mode === "edit" && existing) {
      return {
        command: existing.command,
        aliases: existing.aliases,
        description: existing.description,
        enabled: existing.enabled,
        outputType: existing.outputType,
        boundSource: existing.boundSource,
        heading: existing.heading,
        subtitle: existing.subtitle,
        keyValueRows:
          existing.keyValueRows.length > 0
            ? existing.keyValueRows
            : defaultTerminalCommandValues.keyValueRows,
        timelineItems:
          existing.timelineItems.length > 0
            ? existing.timelineItems
            : defaultTerminalCommandValues.timelineItems,
        groups:
          existing.groups.length > 0
            ? existing.groups
            : defaultTerminalCommandValues.groups,
        links:
          existing.links.length > 0
            ? existing.links
            : defaultTerminalCommandValues.links,
        richTextHtml: existing.richTextHtml,
      };
    }

    return defaultTerminalCommandValues;
  }, [mode, existing]);

  if (mode === "edit" && isPending) {
    return <PageLoadingSkeleton />;
  }

  if (mode === "edit" && !existing) {
    return (
      <section className="space-y-6">
        <PageHeader
          icon={Terminal}
          title="Command not found"
          subtitle="The requested terminal command does not exist"
          actions={
            <Button asChild variant="outline" size="lg">
              <Link to="/terminal">
                <ArrowLeft size={16} strokeWidth={1.75} />
                <span>Back to Terminal</span>
              </Link>
            </Button>
          }
        />
      </section>
    );
  }

  const isEdit = mode === "edit";

  return (
    <Formik<TerminalCommandFormValues>
      initialValues={initialValues}
      enableReinitialize
      validate={validateWithZod(terminalCommandSchema)}
      onSubmit={async (values, { setSubmitting }) => {
        const toastId = toast.loading(
          isEdit ? "Saving command" : "Creating command",
          {
            description: `Updating $ ${values.command.trim().toLowerCase()}...`,
          },
        );

        try {
          if (isEdit && id) {
            const updated = await updateMutation.mutateAsync({ id, values });
            toast.success("Command updated", {
              id: toastId,
              description: `$ ${updated.command} has been updated`,
            });
          } else {
            const created = await createMutation.mutateAsync(values);
            toast.success("Command created", {
              id: toastId,
              description: `$ ${created.command} added to terminal`,
            });
          }
          await navigate({ to: "/terminal" });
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
      {({ values, dirty, isSubmitting, validateForm, submitForm }) => {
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
              icon={isEdit ? Pencil : Terminal}
              title={isEdit ? `Edit $ ${existing?.command}` : "Add Command"}
              subtitle={
                isEdit
                  ? "Update command aliases, output template, and rendered terminal response"
                  : "Register a new interactive CLI command and configure its rendered output"
              }
              actions={
                <div className="flex items-center gap-2.5">
                  {dirty && (
                    <span className="text-muted-foreground hidden items-center gap-1.5 pr-1 font-mono text-xs sm:inline-flex">
                      <span
                        aria-hidden="true"
                        className="bg-primary h-1.5 w-1.5 rounded-full"
                      />
                      Unsaved changes
                    </span>
                  )}

                  <Button asChild variant="outline" size="lg">
                    <Link to="/terminal">
                      <ArrowLeft size={16} strokeWidth={1.75} />
                      <span>Cancel</span>
                    </Link>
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
                          : "Create Command"}
                    </span>
                  </Button>
                </div>
              }
            />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Left: Command settings + dynamic output builder */}
              <div className="space-y-6 lg:col-span-7">
                {/* Command config */}
                <div className="space-y-4 rounded-xl border border-white/[0.08] bg-white/[0.015] p-5 sm:p-6">
                  <h2 className="text-foreground text-sm font-medium">
                    Command configuration
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormFieldInput
                      name="command"
                      label="Command"
                      placeholder="whoami"
                      description="Lowercase slug typed after $"
                      className="font-mono"
                    />
                    <FormFieldComboboxTags
                      name="aliases"
                      label="Aliases"
                      placeholder="Type alias & press Enter"
                      description="Optional shortcuts (e.g. exp, work)"
                    />
                  </div>

                  <FormFieldInput
                    name="description"
                    label="Description"
                    placeholder="Quick profile summary"
                    description="Displayed next to the command when visitors run help."
                  />

                  <FormFieldCheckbox
                    name="enabled"
                    label="Show this command in terminal and help output"
                  />
                </div>

                {/* Output template builder */}
                <div className="space-y-5 rounded-xl border border-white/[0.08] bg-white/[0.015] p-5 sm:p-6">
                  <div className="space-y-1">
                    <h2 className="text-foreground text-sm font-medium">
                      Output template
                    </h2>
                    <p className="text-muted-foreground text-xs">
                      Choose how the portfolio terminal renders this command
                      response.
                    </p>
                  </div>

                  <FormFieldSelect
                    name="outputType"
                    label="Template type"
                    options={TERMINAL_OUTPUT_TYPE_OPTIONS}
                  />

                  {/* Template 1: Bound CMS Data */}
                  {values.outputType === "bound" && (
                    <div className="space-y-4 border-t border-white/[0.07] pt-4">
                      <FormFieldSelect
                        name="boundSource"
                        label="CMS data source"
                        description="Automatically syncs output from your existing CMS content."
                        options={TERMINAL_BOUND_SOURCE_OPTIONS}
                      />
                      <FormFieldInput
                        name="heading"
                        label="Heading override"
                        placeholder="Optional custom heading"
                      />
                    </div>
                  )}

                  {/* Template 2: Key-Value */}
                  {values.outputType === "key-value" && (
                    <div className="space-y-4 border-t border-white/[0.07] pt-4">
                      <FormFieldInput
                        name="heading"
                        label="Heading"
                        placeholder="Optional section heading"
                      />

                      <FieldArray name="keyValueRows">
                        {({ push, remove }) => (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-foreground text-xs font-medium">
                                Key-value rows
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  push({ key: "", value: "", href: "" })
                                }
                              >
                                <Plus size={14} strokeWidth={1.75} />
                                <span>Add row</span>
                              </Button>
                            </div>

                            {values.keyValueRows.map((_, index) => (
                              <div
                                key={index}
                                className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground font-mono text-xs tabular-nums">
                                    Row {String(index + 1).padStart(2, "0")}
                                  </span>
                                  {values.keyValueRows.length > 1 && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => remove(index)}
                                      className="text-muted-foreground hover:text-destructive h-7 px-2 text-xs"
                                    >
                                      <Trash2 size={13} strokeWidth={1.5} />
                                      <span>Remove</span>
                                    </Button>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <FormFieldInput
                                    name={`keyValueRows.${index}.key`}
                                    label="Key"
                                    placeholder="name"
                                    className="font-mono"
                                  />
                                  <FormFieldInput
                                    name={`keyValueRows.${index}.value`}
                                    label="Value"
                                    placeholder="Muhammad Asrul"
                                  />
                                </div>

                                <FormFieldInput
                                  name={`keyValueRows.${index}.href`}
                                  label="Optional link URL"
                                  type="url"
                                  placeholder="https://asrul-portfolio.web.id"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </FieldArray>
                    </div>
                  )}

                  {/* Template 3: Timeline */}
                  {values.outputType === "timeline" && (
                    <div className="space-y-4 border-t border-white/[0.07] pt-4">
                      <FormFieldInput
                        name="heading"
                        label="Heading"
                        placeholder="Education"
                      />

                      <FieldArray name="timelineItems">
                        {({ push, remove }) => (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-foreground text-xs font-medium">
                                Timeline entries
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  push({
                                    title: "",
                                    subtitle: "",
                                    period: "",
                                    meta: "",
                                    bullets: [],
                                  })
                                }
                              >
                                <Plus size={14} strokeWidth={1.75} />
                                <span>Add entry</span>
                              </Button>
                            </div>

                            {values.timelineItems.map((_, index) => (
                              <div
                                key={index}
                                className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground font-mono text-xs tabular-nums">
                                    Entry {String(index + 1).padStart(2, "0")}
                                  </span>
                                  {values.timelineItems.length > 1 && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => remove(index)}
                                      className="text-muted-foreground hover:text-destructive h-7 px-2 text-xs"
                                    >
                                      <Trash2 size={13} strokeWidth={1.5} />
                                      <span>Remove</span>
                                    </Button>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <FormFieldInput
                                    name={`timelineItems.${index}.title`}
                                    label="Title"
                                    placeholder="Alterra Academy"
                                  />
                                  <FormFieldInput
                                    name={`timelineItems.${index}.period`}
                                    label="Period"
                                    placeholder="2024"
                                  />
                                </div>

                                <FormFieldInput
                                  name={`timelineItems.${index}.subtitle`}
                                  label="Subtitle"
                                  placeholder="Frontend Engineering With React"
                                />

                                <FormFieldInput
                                  name={`timelineItems.${index}.meta`}
                                  label="Meta line"
                                  placeholder="HTML · JavaScript · React.js · Next.js"
                                />

                                <FormFieldComboboxTags
                                  name={`timelineItems.${index}.bullets`}
                                  label="Optional bullet points"
                                  placeholder="Type highlight & press Enter"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </FieldArray>
                    </div>
                  )}

                  {/* Template 4: Grouped list */}
                  {values.outputType === "grouped-list" && (
                    <div className="space-y-4 border-t border-white/[0.07] pt-4">
                      <FormFieldInput
                        name="heading"
                        label="Heading"
                        placeholder="Daily Setup"
                      />

                      <FieldArray name="groups">
                        {({ push, remove }) => (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-foreground text-xs font-medium">
                                Groups
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => push({ label: "", items: [] })}
                              >
                                <Plus size={14} strokeWidth={1.75} />
                                <span>Add group</span>
                              </Button>
                            </div>

                            {values.groups.map((_, index) => (
                              <div
                                key={index}
                                className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground font-mono text-xs tabular-nums">
                                    Group {String(index + 1).padStart(2, "0")}
                                  </span>
                                  {values.groups.length > 1 && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => remove(index)}
                                      className="text-muted-foreground hover:text-destructive h-7 px-2 text-xs"
                                    >
                                      <Trash2 size={13} strokeWidth={1.5} />
                                      <span>Remove</span>
                                    </Button>
                                  )}
                                </div>

                                <FormFieldInput
                                  name={`groups.${index}.label`}
                                  label="Group label"
                                  placeholder="Editor"
                                />

                                <FormFieldComboboxTags
                                  name={`groups.${index}.items`}
                                  label="Items"
                                  placeholder="Type item & press Enter"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </FieldArray>
                    </div>
                  )}

                  {/* Template 5: Links */}
                  {values.outputType === "links" && (
                    <div className="space-y-4 border-t border-white/[0.07] pt-4">
                      <FormFieldInput
                        name="heading"
                        label="Heading"
                        placeholder="Resources"
                      />
                      <FormFieldInput
                        name="subtitle"
                        label="Subtitle"
                        placeholder="Optional summary shown above links"
                      />

                      <FieldArray name="links">
                        {({ push, remove }) => (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-foreground text-xs font-medium">
                                Link items
                              </span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  push({
                                    label: "",
                                    href: "",
                                    download: false,
                                  })
                                }
                              >
                                <Plus size={14} strokeWidth={1.75} />
                                <span>Add link</span>
                              </Button>
                            </div>

                            {values.links.map((_, index) => (
                              <div
                                key={index}
                                className="space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground font-mono text-xs tabular-nums">
                                    Link {String(index + 1).padStart(2, "0")}
                                  </span>
                                  {values.links.length > 1 && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => remove(index)}
                                      className="text-muted-foreground hover:text-destructive h-7 px-2 text-xs"
                                    >
                                      <Trash2 size={13} strokeWidth={1.5} />
                                      <span>Remove</span>
                                    </Button>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <FormFieldInput
                                    name={`links.${index}.label`}
                                    label="Label"
                                    placeholder="Download CV (.pdf)"
                                  />
                                  <FormFieldInput
                                    name={`links.${index}.href`}
                                    label="URL"
                                    type="url"
                                    placeholder="https://..."
                                  />
                                </div>

                                <FormFieldCheckbox
                                  name={`links.${index}.download`}
                                  label="Treat as downloadable file"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </FieldArray>
                    </div>
                  )}

                  {/* Template 6: Rich text (WYSIWYG) */}
                  {values.outputType === "rich-text" && (
                    <div className="border-t border-white/[0.07] pt-4">
                      <FormFieldWysiwyg
                        name="richTextHtml"
                        label="Output content (WYSIWYG)"
                        placeholder="Write custom terminal output..."
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Live macOS terminal preview */}
              <aside className="space-y-3 lg:sticky lg:top-20 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <p className="text-muted-foreground text-xs font-medium">
                    Live terminal preview
                  </p>
                  <span className="text-muted-foreground font-mono text-[11px]">
                    Updates in real time
                  </span>
                </div>

                <TerminalOutputPreview value={values} showHelpPreview />
              </aside>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
}
