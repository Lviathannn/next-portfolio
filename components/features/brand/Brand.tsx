import Image from "next/image";
import Nextjs from "/public/nextjs.svg";
import TailwindCSS from "/public/tailwindcss.svg";
import Turborepo from "/public/turborepo.png";
import Postgre from "/public/postgreSQL.png";
import Tanstack from "/public/tanstack.svg";

const brands = [
  { alt: "Next.js", src: Nextjs, heightClass: "h-6 sm:h-10" },
  { alt: "Tailwind CSS", src: TailwindCSS, heightClass: "h-6 sm:h-10" },
  { alt: "PostgreSQL", src: Postgre, heightClass: "h-8 sm:h-12" },
  { alt: "Turborepo", src: Turborepo, heightClass: "h-7 sm:h-14" },
  { alt: "Tanstack", src: Tanstack, heightClass: "h-8 sm:h-12" },
];

const trackItems = [...brands, ...brands];

export default function Brand() {
  return (
    <div className="mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] group relative my-10 flex w-full select-none overflow-hidden py-2 opacity-35 grayscale transition-opacity duration-300 hover:opacity-60 dark:opacity-45 dark:invert dark:hover:opacity-70">
      {[0, 1].map((trackIndex) => (
        <div
          key={trackIndex}
          aria-hidden={trackIndex === 1 || undefined}
          className="animate-marquee flex min-w-max shrink-0 items-center gap-16 pr-16 group-hover:paused"
        >
          {trackItems.map((brand, idx) => (
            <div
              key={`${trackIndex}-${brand.alt}-${idx}`}
              className="flex shrink-0 items-center"
            >
              <Image
                alt={brand.alt}
                src={brand.src}
                className={`${brand.heightClass} w-auto object-contain`}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
