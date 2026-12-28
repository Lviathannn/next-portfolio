export type ArticleHeading = {
  id: string;
  text: string;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/&[a-z0-9#]+;/gi, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function sanitizeCmsHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(
      /\s(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi,
      ' $1="#"',
    );
}

/**
 * Prepares WYSIWYG HTML coming from a CMS (Hygraph RichText, TipTap, CKEditor,
 * Contentful, Strapi, etc.) by sanitizing unsafe scripts/handlers, ensuring
 * every <h2> has a deterministic anchor id, and extracting table-of-contents headings.
 */
export function prepareArticleHtml(rawHtml: string): {
  html: string;
  headings: ArticleHeading[];
} {
  const safeHtml = sanitizeCmsHtml(rawHtml);
  const headings: ArticleHeading[] = [];
  const usedIds = new Map<string, number>();

  const html = safeHtml.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (match, attrs: string, innerHtml: string) => {
      const plainText = decodeBasicEntities(
        innerHtml.replace(/<[^>]*>/g, ""),
      ).trim();

      if (!plainText) return match;

      const existingIdMatch = attrs.match(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
      const baseId =
        existingIdMatch?.[1] ||
        existingIdMatch?.[2] ||
        slugify(plainText) ||
        `section-${headings.length + 1}`;

      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      const uniqueId = count === 0 ? baseId : `${baseId}-${count + 1}`;

      headings.push({ id: uniqueId, text: plainText });

      if (existingIdMatch) {
        return `<h2${attrs}>${innerHtml}</h2>`;
      }

      return `<h2${attrs} id="${uniqueId}">${innerHtml}</h2>`;
    },
  );

  return { html, headings };
}
