import Image from "next/image";
import { normalizeImageSrc } from "./ServeImage";

type Props = {
  imgUrl: string;
  alt?: string;
};

export default function SkillCard({ imgUrl, alt = "Skill Logo" }: Props) {
  const src = normalizeImageSrc(imgUrl);
  if (!src) return null;

  return (
    <div className="bg-primary/20 flex aspect-square h-full w-full items-center justify-center rounded-xl p-5 xl:p-7">
      <Image
        alt={alt}
        src={src}
        width={70}
        height={70}
        unoptimized={src.endsWith(".svg")}
        className="aspect-square object-contain"
      />
    </div>
  );
}
