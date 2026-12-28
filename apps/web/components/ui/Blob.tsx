import { cn } from "@/utils/utils";

type Props = {
  className: string;
};

export default function Blob({ className }: Props) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute -z-30 rounded-full md:animate-scale",
        className,
      )}
    />
  );
}
