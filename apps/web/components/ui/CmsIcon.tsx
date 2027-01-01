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
  FolderGit2,
  Globe,
  Home,
  Layers,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Terminal,
  User,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  "arrow-right": ArrowRight,
  "arrow-up-right": ArrowUpRight,
  briefcase: Briefcase,
  code: Code,
  "code-2": Code2,
  copy: Copy,
  download: Download,
  "external-link": ExternalLink,
  "file-text": FileText,
  "folder-git-2": FolderGit2,
  globe: Globe,
  home: Home,
  layers: Layers,
  "link-2": Link2,
  mail: Mail,
  "map-pin": MapPin,
  "message-circle": MessageCircle,
  phone: Phone,
  send: Send,
  terminal: Terminal,
  user: User,
};

type CmsIconProps = {
  name?: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
};

export function CmsIcon({
  name,
  size = 16,
  strokeWidth = 1.5,
  className,
}: CmsIconProps) {
  const Icon = (name && ICON_MAP[name]) || Globe;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} />;
}
