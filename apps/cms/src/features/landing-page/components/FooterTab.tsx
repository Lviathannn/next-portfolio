import { FieldArray, useFormikContext } from "formik";
import { Plus, Trash2 } from "lucide-react";
import { FormFieldIconSelect, FormFieldInput } from "@/components/form";
import { Button } from "@/components/ui/button";
import type { LandingPageFormValues } from "../schemas";
import { SectionRow } from "./SectionRow";

type FooterTabProps = {
  isEditing: boolean;
};

export function FooterTab({ isEditing }: FooterTabProps) {
  const { values } = useFormikContext<LandingPageFormValues>();
  const disabled = !isEditing;

  return (
    <div className="divide-y divide-white/[0.07]">
      <SectionRow
        title="Footer identity"
        description="Name and role displayed in the first column of the site footer."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormFieldInput
            name="footer.title"
            label="Title"
            placeholder="Muhammad Asrul Rifa Anwar"
            disabled={disabled}
          />
          <FormFieldInput
            name="footer.subtitle"
            label="Subtitle"
            placeholder="Frontend Engineer"
            disabled={disabled}
          />
        </div>
      </SectionRow>

      <FieldArray name="footer.navigations">
        {({ push, remove }) => (
          <SectionRow
            title="Navigations"
            description="Internal route links shown under the Navigations column."
            meta={`${String(values.footer.navigations.length).padStart(2, "0")}`}
            action={
              isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    push({
                      href: "",
                      icon: "link-2",
                      text: "",
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.75} />
                  Add link
                </Button>
              )
            }
          >
            {values.footer.navigations.length === 0 ? (
              <p className="text-muted-foreground rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-xs">
                No navigation links configured.
              </p>
            ) : (
              <div className="space-y-3">
                {values.footer.navigations.map((_, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-mono text-xs tabular-nums">
                        Link {String(index + 1).padStart(2, "0")}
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
                      <FormFieldInput
                        name={`footer.navigations.${index}.text`}
                        label="Text"
                        placeholder="Home, Skills, Projects"
                        disabled={disabled}
                      />
                      <FormFieldInput
                        name={`footer.navigations.${index}.href`}
                        label="Href"
                        placeholder="/projects"
                        disabled={disabled}
                      />
                      <FormFieldIconSelect
                        name={`footer.navigations.${index}.icon`}
                        label="Icon"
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

      <FieldArray name="footer.socials">
        {({ push, remove }) => (
          <SectionRow
            title="Socials"
            description="Social media profiles shown under the Social Media column."
            meta={`${String(values.footer.socials.length).padStart(2, "0")}`}
            action={
              isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    push({
                      title: "",
                      url: "",
                      icon: "globe",
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.75} />
                  Add social
                </Button>
              )
            }
          >
            {values.footer.socials.length === 0 ? (
              <p className="text-muted-foreground rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-xs">
                No social links configured.
              </p>
            ) : (
              <div className="space-y-3">
                {values.footer.socials.map((_, index) => (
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
                      <FormFieldInput
                        name={`footer.socials.${index}.title`}
                        label="Title"
                        placeholder="GitHub, LinkedIn..."
                        disabled={disabled}
                      />
                      <FormFieldInput
                        name={`footer.socials.${index}.url`}
                        label="URL"
                        placeholder="https://..."
                        disabled={disabled}
                      />
                      <FormFieldIconSelect
                        name={`footer.socials.${index}.icon`}
                        label="Icon"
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

      <FieldArray name="footer.information">
        {({ push, remove }) => (
          <SectionRow
            title="Information"
            description="Address lines, phone number, email, or closing details."
            meta={`${String(values.footer.information.length).padStart(2, "0")}`}
            action={
              isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => push("")}
                >
                  <Plus size={14} strokeWidth={1.75} />
                  Add line
                </Button>
              )
            }
          >
            {values.footer.information.length === 0 ? (
              <p className="text-muted-foreground rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-xs">
                No information lines added.
              </p>
            ) : (
              <div className="space-y-2.5">
                {values.footer.information.map((_, index) => (
                  <div key={index} className="flex items-start gap-2.5">
                    <span className="text-primary mt-2.5 w-5 shrink-0 font-mono text-xs tabular-nums">
                      {index + 1}.
                    </span>
                    <FormFieldInput
                      name={`footer.information.${index}`}
                      placeholder="Location, phone, email, or note"
                      disabled={disabled}
                      containerClassName="flex-1"
                    />
                    {isEditing && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove information line ${index + 1}`}
                        onClick={() => remove(index)}
                        className="text-muted-foreground hover:text-destructive mt-0.5 size-9 shrink-0"
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </Button>
                    )}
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
