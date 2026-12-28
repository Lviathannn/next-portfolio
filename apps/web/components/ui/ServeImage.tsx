import Image from "next/image";
import fs from "node:fs/promises";
import { getPlaiceholder } from "plaiceholder";

type Props = {
  src: string;
  alt: string;
};

export default async function ServeImage({ src, alt }: Props) {
  const buffer = await fs.readFile(`./public/${src}`);
  const { base64 } = await getPlaiceholder(buffer);
  return (
    <Image
      src={`/${src}`}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      alt={alt}
      className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
      placeholder="blur"
      blurDataURL={base64}
    />
  );
}
