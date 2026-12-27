import { cn } from "@/utils/utils";

type Props = {
  title: string;
  className?: string;
  tagStyle?: string;
  as?: "h1" | "h2";
};

export default function SectionTitle({
  title,
  className,
  tagStyle,
  as: Heading = "h1",
}: Props) {
  return (
    <Heading className={cn(className)}>
      <span className={cn(tagStyle)}>{"[..."}</span> {title}{" "}
      <span className={cn(tagStyle)}>{"]"}</span>
    </Heading>
  );
}
