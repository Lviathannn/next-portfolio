import { SkillCardProps } from "@/@types/type";
import Image from "next/image";

export default function SkillsCard({ title, logo }: SkillCardProps) {
  return (
    <div className="group flex h-full flex-col items-center justify-center gap-4 rounded-xl border border-slate-200/80 bg-white/70 p-6 backdrop-blur-sm transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/10 dark:bg-primary/70 dark:hover:border-white/25 sm:py-8">
      <div className="relative h-12 w-12 sm:h-14 sm:w-14">
        <Image
          src={logo}
          fill
          sizes="56px"
          alt={title}
          className="object-contain"
        />
      </div>
      <p className="text-center text-sm font-medium text-slate-800 dark:text-slate-100">
        {title}
      </p>
    </div>
  );
}
