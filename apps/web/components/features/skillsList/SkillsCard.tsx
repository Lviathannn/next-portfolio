import { SkillCardProps } from "@/@types/type";
import Image from "next/image";
import { normalizeImageSrc } from "@/components/ui/ServeImage";

export default function SkillsCard({ title, logo }: SkillCardProps) {
  const src = normalizeImageSrc(logo);

  return (
    <div className="group dark:bg-primary/70 flex h-full flex-col items-center justify-center gap-4 rounded-xl border border-slate-200/80 bg-white/70 p-6 backdrop-blur-sm transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-slate-300 sm:py-8 dark:border-white/10 dark:hover:border-white/25">
      <div className="relative h-12 w-12 sm:h-14 sm:w-14">
        {src && (
          <Image
            src={src}
            fill
            sizes="56px"
            alt={title}
            unoptimized={src.endsWith(".svg")}
            className="object-contain"
          />
        )}
      </div>
      <p className="text-center text-sm font-medium text-slate-800 dark:text-slate-100">
        {title}
      </p>
    </div>
  );
}
