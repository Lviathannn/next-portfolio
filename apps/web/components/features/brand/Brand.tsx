import Image from "next/image";
import { normalizeImageSrc } from "@/components/ui/ServeImage";
import Nextjs from "/public/nextjs.svg";
import TailwindCSS from "/public/tailwindcss.svg";
import Turborepo from "/public/turborepo.png";
import Postgre from "/public/postgreSQL.png";
import Tanstack from "/public/tanstack.svg";

const defaultBrands = [
  { alt: "Next.js", src: Nextjs, heightClass: "h-6 sm:h-10" },
  { alt: "Tailwind CSS", src: TailwindCSS, heightClass: "h-6 sm:h-10" },
  { alt: "PostgreSQL", src: Postgre, heightClass: "h-8 sm:h-12" },
  { alt: "Turborepo", src: Turborepo, heightClass: "h-7 sm:h-14" },
  { alt: "Tanstack", src: Tanstack, heightClass: "h-8 sm:h-12" },
];

type DynamicBrandItem = {
  name: string;
  image: string;
};

type BrandProps = {
  items?: DynamicBrandItem[];
};

export default function Brand({ items }: BrandProps) {
  const useDynamic = Boolean(items && items.length > 0);
  const dynamicTrack = useDynamic ? [...(items ?? []), ...(items ?? [])] : [];
  const defaultTrack = [...defaultBrands, ...defaultBrands];

  return (
    <div className="group relative my-10 flex w-full overflow-hidden mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-2 opacity-35 grayscale transition-opacity duration-300 select-none hover:opacity-60 dark:opacity-45 dark:invert dark:hover:opacity-70">
      {[0, 1].map((trackIndex) => (
        <div
          key={trackIndex}
          aria-hidden={trackIndex === 1 || undefined}
          className="animate-marquee group-hover:paused flex min-w-max shrink-0 items-center gap-16 pr-16"
        >
          {useDynamic
            ? dynamicTrack.map((brand, idx) => {
                const imgSrc = normalizeImageSrc(brand.image);
                if (!imgSrc) return null;
                return (
                  <div
                    key={`${trackIndex}-${brand.name}-${idx}`}
                    className="flex shrink-0 items-center gap-3"
                  >
                    <Image
                      alt={brand.name}
                      src={imgSrc}
                      width={40}
                      height={40}
                      unoptimized={imgSrc.endsWith(".svg")}
                      className="h-7 w-auto object-contain sm:h-10"
                    />
                    <span className="font-firacode text-sm font-medium text-slate-900 sm:text-base">
                      {brand.name}
                    </span>
                  </div>
                );
              })
            : defaultTrack.map((brand, idx) => (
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
