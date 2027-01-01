import type { LinksType } from "@/@types/type";
import {
  GithubIcon as Github,
  InstagramIcon as Instagram,
  LinkedinIcon as Linkedin,
} from "@/components/ui/BrandIcons";
import { Code2, Home, Terminal } from "lucide-react";

export const menuItems: LinksType = [
  {
    name: "Home",
    href: "/",
    Icon: Home,
  },
  {
    name: "Skills",
    href: "/skills",
    Icon: Code2,
  },
  {
    name: "Projects",
    href: "/projects",
    Icon: Terminal,
  },
];

export const socials: LinksType = [
  {
    name: "Github",
    href: "https://github.com/Lviathannn",
    Icon: Github,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/muhammadasrulrifaanwar/",
    Icon: Linkedin,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/lviathann/",
    Icon: Instagram,
  },
];
