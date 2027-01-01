import {
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  WhatsappIcon,
} from "@/components/ui/brand-icons";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Code,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  Home,
  Layers,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Share2,
  Terminal,
  User,
  type LucideIcon,
} from "lucide-react";

export type LucideIconKey =
  | "linkedin"
  | "instagram"
  | "github"
  | "whatsapp"
  | "code"
  | "code-2"
  | "mail"
  | "download"
  | "arrow-up-right"
  | "arrow-right"
  | "copy"
  | "message-circle"
  | "globe"
  | "home"
  | "briefcase"
  | "map-pin"
  | "send"
  | "terminal"
  | "external-link"
  | "file-text"
  | "phone"
  | "folder-kanban"
  | "layers"
  | "link-2"
  | "share-2"
  | "user";

export type LucideIconOption = {
  value: LucideIconKey;
  label: string;
  icon: LucideIcon;
};

export const LUCIDE_ICON_OPTIONS: LucideIconOption[] = [
  { value: "linkedin", label: "Linkedin", icon: LinkedinIcon },
  { value: "instagram", label: "Instagram", icon: InstagramIcon },
  { value: "github", label: "Github", icon: GithubIcon },
  { value: "whatsapp", label: "WhatsApp", icon: WhatsappIcon },
  { value: "code", label: "Code", icon: Code },
  { value: "code-2", label: "Code 2", icon: Code2 },
  { value: "mail", label: "Mail", icon: Mail },
  { value: "download", label: "Download", icon: Download },
  { value: "arrow-up-right", label: "Arrow Up Right", icon: ArrowUpRight },
  { value: "arrow-right", label: "Arrow Right", icon: ArrowRight },
  { value: "copy", label: "Copy", icon: Copy },
  { value: "message-circle", label: "Message Circle", icon: MessageCircle },
  { value: "globe", label: "Globe", icon: Globe },
  { value: "home", label: "Home", icon: Home },
  { value: "briefcase", label: "Briefcase", icon: Briefcase },
  { value: "map-pin", label: "Map Pin", icon: MapPin },
  { value: "send", label: "Send", icon: Send },
  { value: "terminal", label: "Terminal", icon: Terminal },
  { value: "external-link", label: "External Link", icon: ExternalLink },
  { value: "file-text", label: "File Text", icon: FileText },
  { value: "phone", label: "Phone", icon: Phone },
  { value: "folder-kanban", label: "Folder Kanban", icon: FolderKanban },
  { value: "layers", label: "Layers", icon: Layers },
  { value: "link-2", label: "Link", icon: Link2 },
  { value: "share-2", label: "Share", icon: Share2 },
  { value: "user", label: "User", icon: User },
];

export const LUCIDE_ICON_MAP: Record<LucideIconKey, LucideIcon> =
  Object.fromEntries(
    LUCIDE_ICON_OPTIONS.map((item) => [item.value, item.icon]),
  ) as Record<LucideIconKey, LucideIcon>;
