import {
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
} from "@/components/ui/BrandIcons";
import { Globe, Mail, PhoneIcon } from "lucide-react";
import React from "react";

type Props = {};

export default function TerminalContact({}: Props) {
  return (
    <div className="mb-4">
      <h6 className="text-accent_primary mb-2 font-semibold">Contact :</h6>
      <ul className="space-y-1.5">
        <li>
          <a
            href="mailto:muhammad.asrul.rifa@gmail.com"
            className="hover:text-accent_primary flex items-center gap-2"
          >
            <Mail size={15} />
            <p>muhammad.asrul.rifa@gmail.com</p>
          </a>
        </li>
        <li>
          <a
            href="https://wa.me/6281952801343"
            target="_blank"
            rel="noreferrer"
            className="hover:text-accent_primary flex items-center gap-2"
          >
            <PhoneIcon size={15} />
            <p>WhatsApp (081952801343)</p>
          </a>
        </li>
        <li>
          <a
            href="https://asrul-portfolio.web.id"
            target="_blank"
            rel="noreferrer"
            className="hover:text-accent_primary flex items-center gap-2"
          >
            <Globe size={15} />
            <p>asrul-portfolio.web.id</p>
          </a>
        </li>
        <li>
          <a
            href="https://www.linkedin.com/in/muhammadasrulrifaanwar/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-accent_primary flex items-center gap-2"
          >
            <LinkedinIcon size={15} />
            <p>LinkedIn</p>
          </a>
        </li>
        <li>
          <a
            href="https://github.com/Lviathannn"
            target="_blank"
            rel="noreferrer"
            className="hover:text-accent_primary flex items-center gap-2"
          >
            <GithubIcon size={15} />
            <p>GitHub</p>
          </a>
        </li>
        <li>
          <a
            href="https://www.instagram.com/lviathann/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-accent_primary flex items-center gap-2"
          >
            <InstagramIcon size={15} />
            <p>Instagram</p>
          </a>
        </li>
      </ul>
    </div>
  );
}
