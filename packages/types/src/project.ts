export type ProjectType = {
  title: string;
  image: string;
  gitHub: string;
  demo: string;
  tags: string[];
};

export type ProjectArticle = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  /**
   * Gallery images rendered as a multi-image carousel on the project detail article page.
   */
  images?: string[];
  tags: string[];
  gitHub: string;
  demo: string;
  domain: string;
  year: string;
  role: string;
  category: string;
  readTime: string;
  featured?: boolean;
  /**
   * Standard WYSIWYG HTML string compatible with CMS rich-text fields
   * (e.g. Hygraph `content.html`, Contentful, Strapi, TipTap, CKEditor).
   */
  contentHtml: string;
};

export type FeaturedProject = ProjectArticle;
