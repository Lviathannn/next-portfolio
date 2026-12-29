import { useId, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  LUCIDE_ICON_MAP,
  LUCIDE_ICON_OPTIONS,
  type LucideIconKey,
} from "@/constants/icons";
import { cn } from "@/lib/utils";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldIconSelectProps = {
  name: string;
  label?: string;
  description?: string;
  placeholder?: string;
  disabled?: boolean;
  containerClassName?: string;
};

export function FormFieldIconSelect({
  name,
  label = "Icon",
  description,
  placeholder = "Choose icon",
  disabled,
  containerClassName,
}: FormFieldIconSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<LucideIconKey>(
    name,
    "FormFieldIconSelect",
  );

  const isDisabled = disabled ?? isSubmitting;
  const selected = LUCIDE_ICON_OPTIONS.find((item) => item.value === value);
  const SelectedIcon = value ? LUCIDE_ICON_MAP[value] : undefined;

  const filtered = query.trim()
    ? LUCIDE_ICON_OPTIONS.filter(
        (item) =>
          item.label.toLowerCase().includes(query.trim().toLowerCase()) ||
          item.value.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : LUCIDE_ICON_OPTIONS;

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
              "focus-visible:border-primary focus-visible:ring-ring/25 flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/14 bg-[#0b0d12] px-3.5 text-left text-sm transition-[border-color,background-color] duration-150 hover:border-white/24 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-white/[0.06] disabled:bg-white/[0.025] disabled:text-slate-300/80 disabled:select-none disabled:hover:border-white/[0.06]",
              error && "border-destructive",
            )}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              {SelectedIcon && (
                <SelectedIcon
                  size={15}
                  strokeWidth={1.5}
                  className="text-primary shrink-0"
                />
              )}
              <span
                className={cn(
                  "truncate",
                  selected ? "text-foreground" : "text-muted-foreground/70",
                )}
              >
                {selected ? selected.label : placeholder}
              </span>
            </span>
            <ChevronDown
              size={15}
              strokeWidth={1.5}
              className="text-muted-foreground shrink-0"
            />
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] min-w-52 p-1.5"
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
              placeholder="Search Lucide icon..."
              className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-xs focus:outline-none"
            />
          </div>

          <ul className="max-h-56 space-y-0.5 overflow-y-auto">
            {filtered.length === 0 ? (
              <li className="text-muted-foreground px-2.5 py-2 text-xs">
                No icons found
              </li>
            ) : (
              filtered.map((item) => {
                const Icon = item.icon;
                const isSelected = item.value === value;
                return (
                  <li key={item.value}>
                    <button
                      type="button"
                      onClick={() => {
                        void formik.setFieldValue(name, item.value);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-100",
                        isSelected
                          ? "text-foreground bg-white/[0.08]"
                          : "hover:text-foreground text-slate-300 hover:bg-white/[0.05]",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          size={15}
                          strokeWidth={1.5}
                          className={cn(
                            "shrink-0",
                            isSelected
                              ? "text-primary"
                              : "text-muted-foreground",
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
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
