export type TerminalOutputType =
  "bound" | "key-value" | "timeline" | "grouped-list" | "links" | "rich-text";

export type TerminalBoundSource =
  | "about"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "contact"
  | "cv";

export type TerminalKeyValueRow = {
  key: string;
  value: string;
  href?: string;
};

export type TerminalTimelineItem = {
  title: string;
  subtitle: string;
  period: string;
  meta?: string;
  bullets: string[];
};

export type TerminalGroupItem = {
  label: string;
  items: string[];
};

export type TerminalLinkItem = {
  label: string;
  href: string;
  download?: boolean;
};

export type TerminalCommandRecord = {
  id: string;
  command: string;
  aliases: string[];
  description: string;
  enabled: boolean;
  outputType: TerminalOutputType;
  boundSource: TerminalBoundSource;
  heading: string;
  subtitle: string;
  keyValueRows: TerminalKeyValueRow[];
  timelineItems: TerminalTimelineItem[];
  groups: TerminalGroupItem[];
  links: TerminalLinkItem[];
  richTextHtml: string;
  updatedAt: string;
};

export const TERMINAL_OUTPUT_TYPE_OPTIONS: {
  value: TerminalOutputType;
  label: string;
  meta: string;
}[] = [
  { value: "bound", label: "Bound CMS Data", meta: "Auto-sync" },
  { value: "key-value", label: "Key-Value", meta: "Profile / specs" },
  { value: "timeline", label: "Timeline", meta: "History / edu" },
  { value: "grouped-list", label: "Grouped List", meta: "Categories" },
  { value: "links", label: "Links", meta: "URLs / downloads" },
  { value: "rich-text", label: "Rich Text", meta: "WYSIWYG" },
];

export const TERMINAL_BOUND_SOURCE_OPTIONS: {
  value: TerminalBoundSource;
  label: string;
  meta: string;
}[] = [
  { value: "about", label: "About Me", meta: "Landing Page" },
  { value: "experience", label: "Experience", meta: "Landing Page" },
  { value: "education", label: "Education", meta: "Landing Page" },
  { value: "skills", label: "Skills", meta: "Skills Page" },
  { value: "projects", label: "Projects", meta: "Projects Page" },
  { value: "contact", label: "Contact", meta: "Landing Page" },
  { value: "cv", label: "CV / Resume", meta: "Landing Page" },
];

export function getOutputTypeLabel(type: TerminalOutputType): string {
  return (
    TERMINAL_OUTPUT_TYPE_OPTIONS.find((opt) => opt.value === type)?.label ??
    type
  );
}

export function getBoundSourceLabel(source: TerminalBoundSource): string {
  return (
    TERMINAL_BOUND_SOURCE_OPTIONS.find((opt) => opt.value === source)?.label ??
    source
  );
}
