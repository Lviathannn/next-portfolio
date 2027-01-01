"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { normalizeImageSrc } from "@/components/ui/ServeImage";
import { cn } from "@/utils/utils";

type ProjectArticleCarouselProps = {
  title: string;
  images: string[];
};

export default function ProjectArticleCarousel({
  title,
  images,
}: ProjectArticleCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);

  const safeImages = images
    .map((img) => normalizeImageSrc(img))
    .filter((img): img is string => Boolean(img));
  const hasMultiple = safeImages.length > 1;

  useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      setActiveIndex(api.selectedScrollSnap());
    };

    let active = true;
    queueMicrotask(() => {
      if (active) handleSelect();
    });
    api.on("select", handleSelect);
    api.on("reInit", handleSelect);

    return () => {
      active = false;
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  return (
    <div className="space-y-4">
      <div className="bg-primary/85 overflow-hidden rounded-2xl border border-slate-200 shadow-xl dark:border-white/10">
        {/* macOS window top chrome */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#12141b] px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-red-500" />
            <span className="h-3 w-3 rounded-full bg-yellow-500" />
            <span className="h-3 w-3 rounded-full bg-green-500" />
          </div>

          {hasMultiple ? (
            <span className="font-firacode text-xs text-slate-400 tabular-nums">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(safeImages.length).padStart(2, "0")}
            </span>
          ) : (
            <span className="hidden w-12 sm:block" aria-hidden="true" />
          )}
        </div>

        {/* Multi-image shadcn Carousel */}
        <Carousel
          setApi={setApi}
          opts={{ loop: hasMultiple, align: "start" }}
          className="group w-full"
        >
          <CarouselContent className="ml-0">
            {safeImages.map((src, index) => (
              <CarouselItem key={`${src}-${index}`} className="pl-0">
                <div className="bg-dark relative aspect-video w-full overflow-hidden">
                  <Image
                    src={src}
                    alt={`${title} preview ${index + 1}`}
                    fill
                    priority={index === 0}
                    unoptimized={src.endsWith(".svg")}
                    sizes="(max-width: 1024px) 100vw, 85vw"
                    className="object-cover object-top"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {hasMultiple && (
            <>
              <CarouselPrevious
                variant="outline"
                className="left-3 size-9 cursor-pointer border-white/15 bg-[#0c0d11]/80 text-slate-100 backdrop-blur-md transition-[opacity,background-color,border-color,transform] duration-150 hover:border-white/30 hover:bg-[#0c0d11] hover:text-white active:scale-95 sm:left-4 sm:size-10 dark:border-white/15 dark:bg-[#0c0d11]/80 dark:hover:bg-[#0c0d11]"
              />
              <CarouselNext
                variant="outline"
                className="right-3 size-9 cursor-pointer border-white/15 bg-[#0c0d11]/80 text-slate-100 backdrop-blur-md transition-[opacity,background-color,border-color,transform] duration-150 hover:border-white/30 hover:bg-[#0c0d11] hover:text-white active:scale-95 sm:right-4 sm:size-10 dark:border-white/15 dark:bg-[#0c0d11]/80 dark:hover:bg-[#0c0d11]"
              />
            </>
          )}
        </Carousel>
      </div>

      {/* Thumbnail selector strip when multiple images exist */}
      {hasMultiple && (
        <div
          role="tablist"
          aria-label={`${title} screenshots`}
          className="flex items-center justify-center gap-2.5 overflow-x-auto py-1"
        >
          {safeImages.map((src, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={`thumb-${src}-${index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View screenshot ${index + 1} of ${safeImages.length}`}
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  "focus-visible:ring-accent_primary relative aspect-video w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-[#0c0d11] transition-[opacity,border-color,transform] duration-150 focus-visible:ring-2 focus-visible:outline-none sm:w-24",
                  isActive
                    ? "border-accent_primary ring-accent_primary/50 opacity-100 ring-1"
                    : "border-slate-300/60 opacity-55 hover:opacity-85 dark:border-white/12",
                )}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  unoptimized={src.endsWith(".svg")}
                  sizes="96px"
                  className="object-cover object-top"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
