import Terminal from "@/components/features/terminal/Terminal";
import { Button } from "@/components/ui/button";
import Blob from "../../ui/Blob";
import { Download } from "lucide-react";
import Brand from "@/components/features/brand/Brand";
type Props = {};

export default function MainSection({}: Props) {
  return (
    <section className="relative w-full">
      <article className="relative z-10 flex w-full flex-col items-center justify-between gap-20 lg:flex-row lg:py-28">
        <div className="w-full ">
          <h1 className="text-[2.8125rem] font-extrabold leading-none text-slate-700 drop-shadow-[0_0_15px_rgba(200,218,189,0.5)] dark:text-white dark:drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] sm:text-[3.75rem] md:text-[4rem] lg:text-[5rem]">
            Hello,
            <br />
            I’m Asrul{" "}
            <span className="wave inline-block text-[3.125rem] md:text-[3.75rem]">
              👋
            </span>
          </h1>

          <h2 className="my-2 text-2xl font-semibold text-slate-600 drop-shadow-[0_0_15px_rgba(200,218,189,0.5)] dark:text-slate-300 lg:text-3xl">
            Frontend Engineer
          </h2>

          <p className="mt-2 max-w-lg text-slate-500 dark:text-slate-300 lg:text-xl">
            Transforming Pixels into Poetry, Conjuring Captivating Web Journeys
            as a Front-End Wizard
          </p>

          <Button className="bg-accent_primary! hover:bg-accent_hover! dark:text-dark! mt-5 flex items-center gap-2 shadow-2xl">
            <a href="/myCV.pdf" download="myCV.pdf" className="flex gap-3">
              Download CV
              <Download size={18} />
            </a>
          </Button>
        </div>

        <Terminal />
      </article>

      <Blob className="-left-20 -top-10 h-72 w-72 bg-accent_primary blur-[90px] lg:-left-44 lg:h-96 lg:w-96 lg:blur-[120px]" />

      <Blob className="-right-20 top-44 h-64 w-64 bg-accent_secondary blur-[90px]   lg:-right-60 lg:bottom-40 lg:h-96 lg:w-96 lg:blur-[120px]" />

      <Brand />
    </section>
  );
}
