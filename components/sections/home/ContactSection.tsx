"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { GridCard } from "@/components/features/gridcard/GridCard";
import Blob from "@/components/ui/Blob";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { Button } from "@/components/ui/button";
import { socials } from "@/constants/dummy";

const EMAIL = "work.asrul@gmail.com";

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" className="relative scroll-mt-24 pt-20 pb-8 lg:pt-28">
      <ScrollReveal direction="up" className="w-full">
        <GridCard className="relative w-full">
          <div className="z-10 grid w-full grid-cols-1 gap-10 rounded-2xl p-6 text-white sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-14">
            {/* Left column: plain direct copy + 2 actions */}
            <div className="flex flex-col items-start lg:col-span-7">
              <p className="font-firacode text-[13px] font-medium text-slate-400">
                West Java, Indonesia
              </p>

              <h2 className="mt-4 text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-white sm:text-4xl lg:text-[2.75rem]">
                Get in touch with Asrul
              </h2>

              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-slate-300">
                For Next.js and TypeScript work, frontend engineering roles, or
                product collaborations, email is the fastest way to reach me.
              </p>

              <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                <Button
                  asChild
                  className="bg-accent_primary! hover:bg-accent_secondary! text-primary! h-11 w-full rounded-lg px-6 text-[15px] font-medium transition-colors duration-150 active:scale-[0.98] sm:w-auto"
                >
                  <a
                    href={`mailto:${EMAIL}`}
                    className="inline-flex items-center justify-center gap-2"
                  >
                    Send an email
                    <ArrowUpRight size={16} strokeWidth={1.75} />
                  </a>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyEmail}
                  className="h-11 w-full space-x-2 rounded-lg border-white/15 bg-transparent! px-6 text-[15px] font-medium text-slate-200 transition-colors duration-150 hover:border-white/30 hover:bg-white/5! hover:text-white active:scale-[0.98] sm:w-auto"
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
                      <Copy size={16} strokeWidth={1.5} />
                      Copy email
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ul>
                <li>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="group flex items-center justify-between gap-4 py-3.5 text-sm transition-colors duration-150"
                  >
                    <span className="flex items-center gap-3 text-slate-400">
                      <Mail size={16} strokeWidth={1.5} className="shrink-0" />
                      Email
                    </span>
                    <span className="font-firacode group-hover:text-accent_primary text-[13px] text-slate-200 transition-colors">
                      {EMAIL}
                    </span>
                  </a>
                </li>

                <li>
                  <a
                    href="https://wa.me/6281952801343"
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-4 py-3.5 text-sm transition-colors duration-150"
                  >
                    <span className="flex items-center gap-3 text-slate-400">
                      <MessageCircle
                        size={16}
                        strokeWidth={1.5}
                        className="shrink-0"
                      />
                      WhatsApp
                    </span>
                    <span className="font-firacode group-hover:text-accent_primary inline-flex items-center gap-1.5 text-[13px] text-slate-200 transition-colors">
                      +62 819-5280-1343
                      <ArrowUpRight size={14} strokeWidth={1.5} />
                    </span>
                  </a>
                </li>

                {socials.map((social) => (
                  <li key={social.name}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between gap-4 py-3.5 text-sm transition-colors duration-150"
                    >
                      <span className="flex items-center gap-3 text-slate-400">
                        <social.Icon
                          size={16}
                          strokeWidth={1.5}
                          className="shrink-0"
                        />
                        {social.name}
                      </span>
                      <span className="group-hover:text-accent_primary inline-flex items-center gap-1.5 text-slate-200 transition-colors">
                        Open profile
                        <ArrowUpRight size={14} strokeWidth={1.5} />
                      </span>
                    </a>
                  </li>
                ))}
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
