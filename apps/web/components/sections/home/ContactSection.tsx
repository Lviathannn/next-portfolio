"use client";

import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { GridCard } from "@/components/features/gridcard/GridCard";
import Blob from "@/components/ui/Blob";
import { CmsIcon } from "@/components/ui/CmsIcon";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { Button } from "@/components/ui/button";
import type { CmsLandingPageData } from "@/services/cms";

const DEFAULT_CONTACT: CmsLandingPageData["contact"] = {
  location: "West Java, Indonesia",
  title: "Get in touch with Me",
  description:
    "For Next.js and TypeScript work, frontend engineering roles, or product collaborations, email is the fastest way to reach me.",
  information: [
    {
      icon: "mail",
      title: "Email",
      value: "work.asrul@gmail.com",
      url: "mailto:work.asrul@gmail.com",
    },
    {
      icon: "message-circle",
      title: "WhatsApp",
      value: "+62 819-5280-1343",
      url: "https://wa.me/6281952801343",
    },
    {
      icon: "code-2",
      title: "GitHub",
      value: "Open profile",
      url: "https://github.com/Lviathannn",
    },
    {
      icon: "briefcase",
      title: "LinkedIn",
      value: "Open profile",
      url: "https://www.linkedin.com/in/muhammadasrulrifaanwar/",
    },
    {
      icon: "globe",
      title: "Instagram",
      value: "Open profile",
      url: "https://www.instagram.com/lviathann/",
    },
  ],
  button1: {
    text: "Send an email",
    variant: "default",
    icon: "mail",
    url: "mailto:work.asrul@gmail.com",
  },
  button2: {
    text: "Copy email",
    variant: "outline",
    icon: "copy",
    email: "work.asrul@gmail.com",
  },
};

function renderAccentTitle(title: string) {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) return title;
  const lastWord = words.pop();
  return (
    <>
      {words.join(" ")} <span className="text-accent_primary">{lastWord}</span>
    </>
  );
}

type ContactSectionProps = {
  contact?: CmsLandingPageData["contact"];
};

export default function ContactSection({ contact }: ContactSectionProps) {
  const data = contact ?? DEFAULT_CONTACT;
  const emailToCopy = data.button2?.email || "work.asrul@gmail.com";
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${emailToCopy}`;
    }
  };

  return (
    <section id="contact" className="relative">
      <ScrollReveal direction="up" className="w-full">
        <GridCard className="relative w-full">
          <div className="z-10 grid w-full grid-cols-1 gap-10 rounded-2xl p-6 text-white sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-14">
            <div className="flex flex-col items-start lg:col-span-7">
              <p className="font-firacode text-[13px] font-medium text-slate-400">
                {data.location}
              </p>

              <h2 className="mt-4 text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-white sm:text-4xl lg:text-[2.75rem]">
                {renderAccentTitle(data.title)}
              </h2>

              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-slate-300">
                {data.description}
              </p>

              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                <Button
                  asChild
                  className="bg-accent_primary! hover:bg-accent_secondary! text-primary! h-11 w-full rounded-lg px-6 text-[15px] font-medium transition-colors duration-150 active:scale-[0.98] sm:w-auto"
                >
                  <a
                    href={data.button1.url}
                    className="inline-flex items-center justify-center gap-2"
                  >
                    <CmsIcon
                      name={data.button1.icon}
                      size={16}
                      strokeWidth={1.75}
                    />
                    {data.button1.text}
                  </a>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyEmail}
                  className="flex h-11 w-full gap-2 space-x-2 rounded-lg border-white/15 bg-transparent! px-6 text-[15px] font-medium text-slate-200 transition-colors duration-150 hover:border-white/30 hover:bg-white/5! hover:text-white active:scale-[0.98] sm:w-auto"
                >
                  {copied ? (
                    <>
                      <Check
                        size={16}
                        strokeWidth={1.75}
                        className="text-accent_primary"
                      />
                      Email copied
                    </>
                  ) : (
                    <>
                      <CmsIcon
                        name={data.button2.icon}
                        size={16}
                        strokeWidth={1.5}
                      />
                      {data.button2.text}
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ul>
                {data.information.map((item, idx) => {
                  const isExternal = item.url.startsWith("http");
                  const isMail = item.url.startsWith("mailto:");
                  return (
                    <li key={`${item.title}-${idx}`}>
                      <a
                        href={item.url}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noreferrer" : undefined}
                        className="group flex items-center justify-between gap-4 py-3.5 text-sm transition-colors duration-150"
                      >
                        <span className="flex items-center gap-3 text-slate-400">
                          <CmsIcon
                            name={item.icon}
                            size={16}
                            strokeWidth={1.5}
                            className="shrink-0"
                          />
                          {item.title}
                        </span>
                        <span className="font-firacode group-hover:text-accent_primary inline-flex items-center gap-1.5 text-[13px] text-slate-200 transition-colors">
                          {item.value || item.url}
                          {!isMail && (
                            <ArrowUpRight size={14} strokeWidth={1.5} />
                          )}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </GridCard>
      </ScrollReveal>

      <Blob className="bg-accent_primary/30 top-12 -left-20 h-52 w-52 blur-2xl md:h-64 md:w-64 md:blur-[90px] lg:-left-36 lg:h-72 lg:w-72 lg:blur-[110px]" />
      <Blob className="-right-20 bottom-4 h-52 w-52 bg-blue-500/30 blur-2xl md:h-64 md:w-64 md:blur-[90px] lg:-right-36 lg:h-72 lg:w-72 lg:blur-[110px]" />
    </section>
  );
}
