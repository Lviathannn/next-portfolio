import Blob from "@/components/ui/Blob";
import { CmsIcon } from "@/components/ui/CmsIcon";
import ScrollReveal from "@/components/ui/ScrollReveal";
import SectionTitle from "@/components/ui/SectionTitle";
import { normalizeImageSrc } from "@/components/ui/ServeImage";
import { Button } from "@/components/ui/button";
import { socials as defaultSocials } from "@/constants/dummy";
import type { CmsLandingPageData } from "@/services/cms";
import Image from "next/image";

type AboutSectionProps = {
  about?: CmsLandingPageData["about"];
};

export default function AboutSection({ about }: AboutSectionProps) {
  const header = about?.sectionHeader ?? {
    eyebrow: "Profile",
    title: "About Me",
    description: "Background, engineering focus, and downloadable resume",
    meta: "Frontend Engineer",
  };
  const profileName = about?.title || "Muhammad Asrul Rifa Anwar";
  const bio =
    about?.description ||
    "I am a Frontend Engineer specializing in Next.js and TypeScript, with a strong foundation in JavaScript and modern web architecture. Skilled in designing and developing websites tailored to client requirements, with a focus on performance, scalability, and delivering exceptional user experiences.";
  const cvUrl = about?.cv?.trim() || "";
  const buttonText = about?.button?.text || "Download CV";
  const buttonIcon = about?.button?.icon || "download";
  const imageSrc = normalizeImageSrc(about?.image);

  return (
    <section
      id="about"
      className="relative mt-24 flex scroll-mt-24 flex-col items-center gap-16 pb-6 lg:pt-24"
    >
      <ScrollReveal direction="up" className="w-full">
        <SectionTitle
          as="h2"
          eyebrow={header.eyebrow}
          title={header.title}
          description={header.description}
          meta={header.meta || undefined}
        />
      </ScrollReveal>

      <div className="flex w-full flex-col-reverse items-center justify-between gap-14 lg:flex-row">
        <ScrollReveal className="w-full max-w-xl" direction="up" delay={0.08}>
          <article className="w-full">
            <h3 className="max-w-lg text-[2.5rem] leading-none font-bold text-slate-600 lg:text-[3rem] dark:text-white">
              {profileName}
            </h3>
            <p className="mt-5 text-slate-500 dark:text-slate-300">{bio}</p>

            <div className="mt-5 flex items-end gap-3">
              {cvUrl && (
                <Button
                  className="hover:bg-accent_hover! bg-accent_primary! text-dark! mt-5 flex items-center gap-2 shadow-2xl"
                  size="lg"
                >
                  <a
                    href={cvUrl}
                    download={cvUrl.startsWith("/") ? "myCV.pdf" : undefined}
                    target={cvUrl.startsWith("http") ? "_blank" : undefined}
                    rel={cvUrl.startsWith("http") ? "noreferrer" : undefined}
                    className="dark:text-dark flex items-center gap-3 text-white"
                  >
                    <CmsIcon name={buttonIcon} size={18} strokeWidth={1.75} />
                    {buttonText}
                  </a>
                </Button>
              )}

              {about?.socials && about.socials.length > 0
                ? about.socials.map((social, idx) => (
                    <Button
                      key={`${social.url}-${idx}`}
                      variant="outline"
                      size="icon"
                      className="hover:text-accent_primary! border-none bg-transparent! text-slate-500 dark:text-white"
                      aria-label={`Link to ${social.alt}`}
                    >
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Link to ${social.alt}`}
                      >
                        <CmsIcon
                          name={social.icon}
                          size={18}
                          strokeWidth={1.5}
                        />
                      </a>
                    </Button>
                  ))
                : defaultSocials.map((social) => (
                    <Button
                      key={social.name}
                      variant="outline"
                      size="icon"
                      className="hover:text-accent_primary! border-none bg-transparent! text-slate-500 dark:text-white"
                      aria-label={`Link to ${social.name}`}
                    >
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Link to ${social.name}`}
                      >
                        <social.Icon size={18} />
                      </a>
                    </Button>
                  ))}
            </div>
          </article>
        </ScrollReveal>
        <ScrollReveal
          className="relative aspect-square w-full max-w-xs overflow-hidden rounded-2xl bg-slate-200/60 lg:max-w-sm dark:bg-white/5"
          direction="up"
          delay={0.16}
        >
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={profileName}
              fill
              sizes="(max-width: 1024px) 320px, 384px"
              className="object-cover object-top"
            />
          ) : (
            <div className="font-firacode flex h-full w-full items-center justify-center text-4xl font-semibold text-slate-400 dark:text-slate-600">
              {profileName
                .split(" ")
                .slice(0, 2)
                .map((word) => word[0])
                .join("")
                .toUpperCase()}
            </div>
          )}
        </ScrollReveal>
      </div>

      <Blob className="via-accent_primary/30 top-1/2 left-1/2 h-44 w-3/4 -translate-x-1/2 -translate-y-1/2 bg-linear-to-r from-sky-500/30 to-emerald-400/20 blur-2xl md:h-56 md:blur-[95px] lg:h-64 lg:blur-[115px]" />
      <Blob className="top-16 right-6 h-48 w-48 bg-cyan-400/25 blur-2xl md:right-12 md:h-64 md:w-64 md:blur-[85px]" />
    </section>
  );
}
