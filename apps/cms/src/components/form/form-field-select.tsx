import { useId, useState, type ReactNode } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { SelectOption } from "@/constants/catalog";
import { cn } from "@/lib/utils";
import { FormFieldWrapper } from "./form-field-wrapper";
import { useFormField } from "./use-form-field";

export type FormFieldSelectProps = {
  name: string;
  label?: string;
  labelRight?: ReactNode;
  description?: string;
  placeholder?: string;
  options: SelectOption[];
  searchable?: boolean;
  disabled?: boolean;
  containerClassName?: string;
};

export function FormFieldSelect({
  name,
  label,
  labelRight,
  description,
  placeholder = "Select an option",
  options,
  searchable = false,
  disabled,
  containerClassName,
}: FormFieldSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const errorId = `${fieldId}-error`;

  const { formik, value, error, isSubmitting } = useFormField<string>(
    name,
    "FormFieldSelect",
  );

  const isDisabled = disabled ?? isSubmitting;
  const selected = options.find((opt) => opt.value === value);
  const filtered = query.trim()
    ? options.filter((opt) =>
        opt.label.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : options;

  return (
    <FormFieldWrapper
      id={fieldId}
      label={label}
      labelRight={labelRight}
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
            <span
              className={cn(
                "truncate",
                selected ? "text-foreground" : "text-muted-foreground/70",
              )}
            >
              {selected ? selected.label : placeholder}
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
          className="w-[var(--radix-popover-trigger-width)] min-w-48 p-1.5"
        >
          {searchable && (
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
                placeholder="Search..."
                className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-xs focus:outline-none"
              />
            </div>
          )}

          <ul className="max-h-56 space-y-0.5 overflow-y-auto">
            {filtered.length === 0 ? (
              <li className="text-muted-foreground px-2.5 py-2 text-xs">
                No options found
              </li>
            ) : (
              filtered.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => {
                        void formik.setFieldValue(name, opt.value);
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
                      <span className="truncate">{opt.label}</span>
                      <span className="flex shrink-0 items-center gap-2">
                        {opt.meta && (
                          <span className="text-muted-foreground font-mono text-[11px]">
                            {opt.meta}
                          </span>
                        )}
                        {isSelected && (
                          <Check
                            size={14}
                            strokeWidth={1.75}
                            className="text-primary"
                          />
                        )}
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
