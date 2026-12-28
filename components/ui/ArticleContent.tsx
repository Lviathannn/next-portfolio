import { cn } from "@/utils/utils";

type Props = {
  html: string;
  className?: string;
};

export default function ArticleContent({ html, className }: Props) {
  return (
    <div
      className={cn("article-prose", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
