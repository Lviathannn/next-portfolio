import Image from "next/image";
import { Lock } from "lucide-react";

type Props = {
  src?: string | null;
  alt: string;
};

export function normalizeImageSrc(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  // Prevent protocol-relative URLs like "//projects/..." which next/image rejects
  if (trimmed.startsWith("//")) {
    return `/${trimmed.replace(/^\/+/, "")}`;
  }

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  return `/${trimmed}`;
}

export default function ServeImage({ src, alt }: Props) {
  const normalized = normalizeImageSrc(src);

  if (!normalized) {
    return (
      <div className="bg-primary/90 flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center text-slate-400">
        <Lock size={20} strokeWidth={1.5} />
        <span className="font-firacode text-xs">Private project</span>
      </div>
    );
  }

  return (
    <Image
      src={normalized}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      alt={alt}
      unoptimized={normalized.endsWith(".svg")}
      className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}
