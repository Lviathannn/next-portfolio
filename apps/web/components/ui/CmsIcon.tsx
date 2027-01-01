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
import {
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  WhatsappIcon,
  YoutubeIcon,
} from "./BrandIcons";

const ICON_MAP: Record<string, LucideIcon> = {
  linkedin: LinkedinIcon,
  instagram: InstagramIcon,
  github: GithubIcon,
  whatsapp: WhatsappIcon,
  youtube: YoutubeIcon,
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
  "folder-kanban": FolderKanban,
  globe: Globe,
  home: Home,
  layers: Layers,
  "link-2": Link2,
  mail: Mail,
  "map-pin": MapPin,
  "message-circle": MessageCircle,
  phone: Phone,
  send: Send,
  "share-2": Share2,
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
