import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type FormFieldWrapperProps = {
  id: string;
  label?: string;
  labelRight?: ReactNode;
  description?: string;
  error?: string;
  errorId: string;
  className?: string;
  children: ReactNode;
};

export function FormFieldWrapper({
  id,
  label,
  labelRight,
  description,
  error,
  errorId,
  className,
  children,
}: FormFieldWrapperProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {(label || labelRight) && (
        <div className="flex items-center justify-between gap-2">
          {label ? <Label htmlFor={id}>{label}</Label> : <span />}
          {labelRight}
        </div>
      )}

      {children}

      {description && !error && (
        <p className="text-muted-foreground text-xs">{description}</p>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-destructive text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
