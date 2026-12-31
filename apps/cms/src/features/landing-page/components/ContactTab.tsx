import { FieldArray, useFormikContext } from "formik";
import { Plus, Trash2 } from "lucide-react";
import {
  FormFieldIconSelect,
  FormFieldInput,
  FormFieldSelect,
  FormFieldTextarea,
} from "@/components/form";
import { Button } from "@/components/ui/button";
import { BUTTON_VARIANT_OPTIONS } from "@/constants/button-variants";
import type { LandingPageFormValues } from "../schemas";
import { ButtonPreviewStage } from "./ButtonPreviewStage";
import { SectionRow } from "./SectionRow";

type ContactTabProps = {
  isEditing: boolean;
};

export function ContactTab({ isEditing }: ContactTabProps) {
  const { values } = useFormikContext<LandingPageFormValues>();
  const disabled = !isEditing;

  return (
    <div className="divide-y divide-white/[0.07]">
      <SectionRow
        title="Contact copy"
        description="Location metadata, headline, and short invitation shown on the contact card."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormFieldInput
            name="contact.location"
            label="Location"
            placeholder="West Java, Indonesia"
            disabled={disabled}
          />
          <FormFieldInput
            name="contact.title"
            label="Title"
            placeholder="Get in touch with Asrul"
            disabled={disabled}
          />
        </div>

        <FormFieldTextarea
          name="contact.description"
          label="Description"
          placeholder="Describe how visitors or teams can reach out..."
          rows={3}
          disabled={disabled}
        />
      </SectionRow>

      <FieldArray name="contact.information">
        {({ push, remove }) => (
          <SectionRow
            title="Contact channels"
            description="Direct links listed on the right side of the contact section."
            meta={`${String(values.contact.information.length).padStart(2, "0")}`}
            action={
              isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    push({
                      icon: "mail",
                      title: "",
                      value: "",
                      url: "",
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.75} />
                  Add channel
                </Button>
              )
            }
          >
            {values.contact.information.length === 0 ? (
              <p className="text-muted-foreground rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-xs">
                No contact channels configured.
              </p>
            ) : (
              <div className="space-y-3">
                {values.contact.information.map((_, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-mono text-xs tabular-nums">
                        Channel {String(index + 1).padStart(2, "0")}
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

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormFieldIconSelect
                        name={`contact.information.${index}.icon`}
                        label="Icon"
                        disabled={disabled}
                      />
                      <FormFieldInput
                        name={`contact.information.${index}.title`}
                        label="Title"
                        placeholder="Email, WhatsApp, GitHub..."
                        disabled={disabled}
                      />
                      <FormFieldInput
                        name={`contact.information.${index}.value`}
                        label="Display text"
                        placeholder="work.asrul@gmail.com or Open profile"
                        disabled={disabled}
                      />
                      <FormFieldInput
                        name={`contact.information.${index}.url`}
                        label="URL"
                        placeholder="mailto:... or https://..."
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

      <SectionRow
        title="Action buttons"
        description="Primary URL action and secondary copy-email button."
      >
        <ButtonPreviewStage
          items={[
            {
              text: values.contact.button1.text || "Button 1",
              variant: values.contact.button1.variant,
              icon: values.contact.button1.icon,
              iconPosition: "right",
            },
            {
              text: values.contact.button2.text || "Button 2",
              variant: values.contact.button2.variant,
              icon: values.contact.button2.icon,
              iconPosition: "left",
            },
          ]}
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <span className="text-muted-foreground font-mono text-xs">
              Button 01 · URL
            </span>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormFieldInput
                name="contact.button1.text"
                label="Text"
                placeholder="Send an email"
                disabled={disabled}
              />
              <FormFieldSelect
                name="contact.button1.variant"
                label="Variant"
                options={BUTTON_VARIANT_OPTIONS}
                disabled={disabled}
              />
              <FormFieldIconSelect
                name="contact.button1.icon"
                label="Icon"
                disabled={disabled}
              />
              <FormFieldInput
                name="contact.button1.url"
                label="URL"
                placeholder="mailto:work.asrul@gmail.com"
                disabled={disabled}
              />
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <span className="text-muted-foreground font-mono text-xs">
              Button 02 · Email
            </span>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormFieldInput
                name="contact.button2.text"
                label="Text"
                placeholder="Copy email"
                disabled={disabled}
              />
              <FormFieldSelect
                name="contact.button2.variant"
                label="Variant"
                options={BUTTON_VARIANT_OPTIONS}
                disabled={disabled}
              />
              <FormFieldIconSelect
                name="contact.button2.icon"
                label="Icon"
                disabled={disabled}
              />
              <FormFieldInput
                name="contact.button2.email"
                label="Email"
                type="email"
                placeholder="Enter your email"
                disabled={disabled}
              />
            </div>
          </div>
        </div>
      </SectionRow>
    </div>
  );
}
