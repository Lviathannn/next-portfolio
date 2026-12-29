import { useId, useState } from "react";
import { Check, ChevronsUpDown, Plus, Search, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldComboboxTagsProps = {
  name: string;
  label?: string;
  description?: string;
  placeholder?: string;
  suggestions?: string[];
  disabled?: boolean;
  containerClassName?: string;
};

export function FormFieldComboboxTags({
  name,
  label,
  description,
  placeholder = "Add or select tags...",
  suggestions = [],
  disabled,
  containerClassName,
}: FormFieldComboboxTagsProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<string[]>(
    name,
    "FormFieldComboboxTags",
  );

  const tags = Array.isArray(value) ? value : [];
  const isDisabled = disabled ?? isSubmitting;

  const addTag = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const exists = tags.some(
      (tag) => tag.toLowerCase() === trimmed.toLowerCase(),
    );
    if (!exists) {
      void formik.setFieldValue(name, [...tags, trimmed]);
    }
    setQuery("");
  };

  const removeTag = (target: string) => {
    void formik.setFieldValue(
      name,
      tags.filter((tag) => tag !== target),
    );
  };

  const toggleTag = (target: string) => {
    const exists = tags.some(
      (tag) => tag.toLowerCase() === target.toLowerCase(),
    );
    if (exists) {
      void formik.setFieldValue(
        name,
        tags.filter((tag) => tag.toLowerCase() !== target.toLowerCase()),
      );
    } else {
      void formik.setFieldValue(name, [...tags, target]);
    }
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filteredSuggestions = normalizedQuery
    ? suggestions.filter((item) => item.toLowerCase().includes(normalizedQuery))
    : suggestions;

  const canCreateCustom =
    Boolean(normalizedQuery) &&
    !suggestions.some((item) => item.toLowerCase() === normalizedQuery) &&
    !tags.some((item) => item.toLowerCase() === normalizedQuery);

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
              {tags.length === 0 ? (
                <span className="text-muted-foreground/70 px-0.5">
                  {placeholder}
                </span>
              ) : (
                tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-foreground inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 font-mono text-xs"
                  >
                    {tag}
                    {!isDisabled && (
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label={`Remove ${tag}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeTag(tag);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            removeTag(tag);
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

            <ChevronsUpDown
              size={14}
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
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag(query);
                }
              }}
              placeholder="Search or type custom tag..."
              className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-xs focus:outline-none"
            />
          </div>

          <ul className="max-h-56 space-y-0.5 overflow-y-auto">
            {canCreateCustom && (
              <li>
                <button
                  type="button"
                  onClick={() => addTag(query)}
                  className="text-primary hover:bg-primary/10 flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors"
                >
                  <Plus size={14} strokeWidth={1.75} />
                  <span>Add &ldquo;{query.trim()}&rdquo;</span>
                </button>
              </li>
            )}

            {filteredSuggestions.length === 0 && !canCreateCustom ? (
              <li className="text-muted-foreground px-2.5 py-2 text-xs">
                Type a tag and press Enter
              </li>
            ) : (
              filteredSuggestions.map((item) => {
                const isSelected = tags.some(
                  (tag) => tag.toLowerCase() === item.toLowerCase(),
                );
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => toggleTag(item)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-100",
                        isSelected
                          ? "text-foreground bg-white/[0.08]"
                          : "hover:text-foreground text-slate-300 hover:bg-white/[0.05]",
                      )}
                    >
                      <span className="truncate font-mono text-xs">{item}</span>
                      {isSelected && (
                        <Check
                          size={14}
                          strokeWidth={1.75}
                          className="text-primary shrink-0"
                        />
                      )}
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
