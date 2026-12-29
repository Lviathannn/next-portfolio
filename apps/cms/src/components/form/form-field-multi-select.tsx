import { useId, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { SelectOption } from "@/constants/catalog";
import { cn } from "@/lib/utils";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldMultiSelectProps = {
  name: string;
  label?: string;
  description?: string;
  placeholder?: string;
  options: SelectOption[];
  disabled?: boolean;
  containerClassName?: string;
};

export function FormFieldMultiSelect({
  name,
  label,
  description,
  placeholder = "Select items",
  options,
  disabled,
  containerClassName,
}: FormFieldMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<string[]>(
    name,
    "FormFieldMultiSelect",
  );

  const selectedValues = Array.isArray(value) ? value : [];
  const isDisabled = disabled ?? isSubmitting;

  const toggleValue = (target: string) => {
    const exists = selectedValues.includes(target);
    const next = exists
      ? selectedValues.filter((item) => item !== target)
      : [...selectedValues, target];
    void formik.setFieldValue(name, next);
  };

  const filtered = query.trim()
    ? options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(query.trim().toLowerCase()) ||
          opt.meta?.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : options;

  const selectedOptions = selectedValues
    .map((val) => options.find((opt) => opt.value === val))
    .filter((opt): opt is SelectOption => Boolean(opt));

  return (
    <FormFieldWrapper
      id={fieldId}
      label={label}
      description={description}
      error={error}
      errorId={errorId}
      className={containerClassName}
    >
      <Popover
        open={isDisabled ? false : open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setQuery("");
            void formik.setFieldTouched(name, true);
          }
        }}
      >
        <PopoverTrigger asChild>
          <button
            id={fieldId}
            type="button"
            disabled={isDisabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              "focus-visible:border-primary focus-visible:ring-ring/25 flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/14 bg-[#0b0d12] px-3 py-2 text-left text-sm transition-[border-color,background-color] duration-150 hover:border-white/24 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-white/[0.06] disabled:bg-white/[0.025] disabled:text-slate-300/80 disabled:select-none disabled:hover:border-white/[0.06]",
              error && "border-destructive",
            )}
          >
            <div className="flex flex-1 flex-wrap items-center gap-1.5">
              {selectedOptions.length === 0 ? (
                <span className="text-muted-foreground/70 px-0.5">
                  {placeholder}
                </span>
              ) : (
                selectedOptions.map((item) => (
                  <span
                    key={item.value}
                    className="text-foreground inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 font-mono text-xs"
                  >
                    {item.label}
                    {!isDisabled && (
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label={`Remove ${item.label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleValue(item.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleValue(item.value);
                          }
                        }}
                        className="text-muted-foreground hover:text-foreground rounded-sm transition-colors"
                      >
                        <X size={12} strokeWidth={1.75} />
                      </span>
                    )}
                  </span>
                ))
              )}
            </div>

            <ChevronDown
              size={15}
              strokeWidth={1.5}
              className="text-muted-foreground shrink-0"
            />
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] min-w-60 p-1.5"
        >
          <div className="bg-background/70 mb-1.5 flex items-center gap-2 rounded-lg border border-white/10 px-2.5 py-1.5">
            <Search
              size={14}
              strokeWidth={1.5}
              className="text-muted-foreground shrink-0"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter options..."
              className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-xs focus:outline-none"
            />
          </div>

          <ul className="max-h-60 space-y-0.5 overflow-y-auto">
            {filtered.length === 0 ? (
              <li className="text-muted-foreground px-2.5 py-2 text-xs">
                No matching options
              </li>
            ) : (
              filtered.map((opt) => {
                const isSelected = selectedValues.includes(opt.value);
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => toggleValue(opt.value)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-100",
                        isSelected
                          ? "text-foreground bg-white/[0.08]"
                          : "hover:text-foreground text-slate-300 hover:bg-white/[0.05]",
                      )}
                    >
                      <span className="truncate">{opt.label}</span>
                      <span className="flex shrink-0 items-center gap-2">
                        {opt.meta && (
                          <span className="text-muted-foreground font-mono text-[11px]">
                            {opt.meta}
                          </span>
                        )}
                        <span
                          className={cn(
                            "flex size-4 items-center justify-center rounded border",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-white/20 bg-transparent",
                          )}
                        >
                          {isSelected && <Check size={11} strokeWidth={2.5} />}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </PopoverContent>
      </Popover>
    </FormFieldWrapper>
  );
}
