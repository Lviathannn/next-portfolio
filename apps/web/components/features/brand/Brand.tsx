import Image from "next/image";
import { normalizeImageSrc } from "@/components/ui/ServeImage";

type DynamicBrandItem = {
  name: string;
  image: string;
};

type BrandProps = {
  items?: DynamicBrandItem[];
};

export default function Brand({ items }: BrandProps) {
  const validItems = (items ?? []).filter((item) =>
    Boolean(normalizeImageSrc(item.image)),
  );

  if (validItems.length === 0) return null;

  const repeatCount = Math.max(2, Math.ceil(8 / validItems.length));
  const track = Array.from({ length: repeatCount }, () => validItems).flat();

  return (
    <div className="group relative my-10 flex w-full overflow-hidden mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-2 opacity-35 grayscale transition-opacity duration-300 select-none hover:opacity-60 dark:opacity-45 dark:invert dark:hover:opacity-70">
      {[0, 1].map((trackIndex) => (
        <div
          key={trackIndex}
          aria-hidden={trackIndex === 1 || undefined}
          className="animate-marquee group-hover:paused flex min-w-max shrink-0 items-center gap-16 pr-16"
        >
          {track.map((brand, idx) => {
            const imgSrc = normalizeImageSrc(brand.image);
            if (!imgSrc) return null;
            return (
              <div
                key={`${trackIndex}-${brand.name}-${idx}`}
                className="flex shrink-0 items-center"
              >
                <Image
                  alt={brand.name || "Brand logo"}
                  src={imgSrc}
                  width={180}
                  height={48}
                  unoptimized
                  className="h-7 w-auto max-w-[180px] object-contain sm:h-10 sm:max-w-[220px]"
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
