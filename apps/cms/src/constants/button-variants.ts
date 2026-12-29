export type ButtonVariantValue =
  "default" | "secondary" | "outline" | "ghost" | "destructive";

export type ButtonVariantOption = {
  value: ButtonVariantValue;
  label: string;
};

export const BUTTON_VARIANT_OPTIONS: ButtonVariantOption[] = [
  { value: "default", label: "Default (Primary)" },
  { value: "outline", label: "Outline" },
  { value: "secondary", label: "Secondary" },
  { value: "ghost", label: "Ghost" },
  { value: "destructive", label: "Destructive" },
];
