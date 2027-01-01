import Terminal from "@/components/features/terminal/Terminal";
import { Button } from "@/components/ui/button";
import { CmsIcon } from "@/components/ui/CmsIcon";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Blob from "../../ui/Blob";
import Brand from "@/components/features/brand/Brand";
import type {
  CmsHeroMarqueeItem,
  CmsLandingPageData,
  CmsTerminalCommand,
  PublicPortfolioPayload,
} from "@/services/cms";

type Props = {
  hero?: CmsLandingPageData["hero"];
  terminalCommands?: CmsTerminalCommand[];
  portfolio?: PublicPortfolioPayload;
};

const DEFAULT_HERO: CmsLandingPageData["hero"] = {
  title: "Hello, I'm Asrul",
  subtitle: "Frontend Engineer",
  description:
    "Transforming Pixels into Poetry, Conjuring Captivating Web Journeys as a Front-End Wizard",
  stackList: [],
  buttons: [
    { variant: "default", text: "About Me", icon: "code", url: "#about" },
    {
      variant: "outline",
      text: "Contact Me",
      icon: "mail",
      url: "mailto:work.asrul@gmail.com",
    },
  ],
};

function renderHeroTitle(title: string) {
  const commaIdx = title.indexOf(",");
  if (commaIdx !== -1 && commaIdx < title.length - 1) {
    const firstLine = title.slice(0, commaIdx + 1);
    const secondLine = title.slice(commaIdx + 1).trim();
    return (
      <>
        {firstLine}
        <br />
        {secondLine}{" "}
      </>
    );
  }
  return <>{title} </>;
}

function resolveMarqueeItems(
  stackList?: CmsLandingPageData["hero"]["stackList"],
): CmsHeroMarqueeItem[] | undefined {
  if (!Array.isArray(stackList) || stackList.length === 0) return undefined;

  const items = stackList.filter(
    (item): item is CmsHeroMarqueeItem =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof item.image === "string" &&
      item.image.trim().length > 0,
  );

  return items.length > 0 ? items : undefined;
}

export default function MainSection({
  hero,
  terminalCommands,
  portfolio,
}: Props) {
  const data = hero ?? DEFAULT_HERO;
  const brandItems = resolveMarqueeItems(data.stackList);

  return (
    <section className="relative w-full">
      <article className="relative z-10 flex w-full flex-col items-center justify-between gap-20 lg:flex-row lg:gap-0 lg:py-28">
        <ScrollReveal className="w-full" direction="up" delay={0}>
          <h1 className="text-[2.8125rem] leading-none font-extrabold text-slate-700 drop-shadow-[0_0_15px_rgba(200,218,189,0.5)] sm:text-[3.75rem] md:text-[4rem] lg:text-[5rem] dark:text-white dark:drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
            {renderHeroTitle(data.title)}
            <span className="wave inline-block text-[3.125rem] md:text-[3.75rem]">
              👋
            </span>
          </h1>

          <h2 className="my-2 text-2xl font-semibold text-slate-600 drop-shadow-[0_0_15px_rgba(200,218,189,0.5)] lg:text-3xl dark:text-slate-300">
            {data.subtitle}
          </h2>

          <p className="mt-2 max-w-lg text-slate-500 lg:text-xl dark:text-slate-300">
            {data.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {data.buttons.map((btn, idx) => {
              const isPrimary = btn.variant === "default" || idx === 0;
              return (
                <Button
                  key={`${btn.text}-${idx}`}
                  asChild
                  variant={isPrimary ? "default" : "outline"}
                  size="lg"
                  className={
                    isPrimary
                      ? "bg-accent_primary! hover:bg-accent_hover! dark:text-dark! inline-flex items-center gap-2 shadow-2xl"
                      : "hover:border-accent_primary! hover:text-accent_primary! inline-flex items-center gap-2 border-slate-300 bg-transparent! text-slate-700 dark:border-white/20 dark:text-white"
                  }
                >
                  <a
                    href={btn.url || "#about"}
                    className="flex items-center gap-2"
                  >
                    <CmsIcon name={btn.icon} size={18} strokeWidth={1.75} />
                    {btn.text}
                  </a>
                </Button>
              );
            })}
          </div>
        </ScrollReveal>

        <ScrollReveal className="w-full" direction="up" delay={0.12}>
          <Terminal commands={terminalCommands} portfolio={portfolio} />
        </ScrollReveal>
      </article>

      <Blob className="bg-accent_primary/50 md:bg-accent_primary -top-10 -left-20 h-60 w-60 blur-2xl md:h-72 md:w-72 md:blur-[90px] lg:-left-44 lg:h-96 lg:w-96 lg:blur-[110px]" />

      <Blob className="bg-accent_secondary/50 md:bg-accent_secondary top-44 -right-20 h-56 w-56 blur-2xl md:h-64 md:w-64 md:blur-[90px] lg:-right-60 lg:bottom-40 lg:h-96 lg:w-96 lg:blur-[110px]" />

      <ScrollReveal direction="up" delay={0.2}>
        <Brand items={brandItems} />
      </ScrollReveal>
    </section>
  );
}
