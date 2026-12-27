import SectionTitle from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/button";
import { socials } from "@/constants/dummy";
import { Download } from "lucide-react";
import Image from "next/image";
import AboutImage from "@/public/me.jpeg";

export default function AboutSection() {
  return (
    <section
      id="about"
      className="mt-24 flex flex-col items-center gap-16 pb-6 lg:pt-24"
    >
      <SectionTitle
        as="h2"
        className="text-[2.1875rem] font-bold text-slate-600 dark:text-white md:text-[2.8125rem] md:font-bold"
        title="About Me"
        tagStyle="text-accent_primary font-bold"
      />

      <div className="flex w-full flex-col-reverse items-center justify-between gap-14 lg:flex-row">
        <article className="w-full max-w-xl">
          <h3 className="max-w-lg text-[2.5rem] font-bold leading-none text-slate-600 dark:text-white lg:text-[3rem]">
            Muhammad Asrul Rifa Anwar
          </h3>
          <p className="mt-5 text-slate-500 dark:text-slate-300">
            I am a Frontend Engineer specializing in Next Js and Typescript,
            with a strong foundation in JavaScript and Typescript. Skilled in
            designing and developing we bsites tailored to client requirements,
            with a focus on performance, scalab ility, and delivering
            exceptional user experiences.
          </p>

          <div className="mt-5 flex items-end gap-3">
            <Button className="hover:bg-accent_hover! bg-accent_primary! text-dark! mt-5 flex items-center gap-2 shadow-2xl">
              <a
                href="/myCV.pdf"
                download="myCV.pdf"
                className="flex gap-3 text-white dark:text-dark"
              >
                Download CV
                <Download size={18} />
              </a>
            </Button>
            {socials.map((social) => (
              <Button
                key={social.name}
                variant="outline"
                size="icon"
                className="hover:text-accent_primary! bg-transparent! border-none text-slate-500 dark:text-white"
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
        <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-2xl lg:max-w-sm">
          <Image
            src={AboutImage}
            alt="Muhammad Asrul Rifa Anwar"
            fill
            sizes="(max-width: 1024px) 320px, 384px"
            className="object-cover object-top"
            placeholder="blur"
          />
        </div>
      </div>
    </section>
  );
}
