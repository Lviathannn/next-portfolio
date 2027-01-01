import Link from "next/link";
import { CmsIcon } from "@/components/ui/CmsIcon";
import { menuItems, socials as defaultSocials } from "@/constants/dummy";
import type { CmsLandingPageData } from "@/services/cms";

type Props = {
  footer?: CmsLandingPageData["footer"];
};

export default function Footer({ footer }: Props) {
  const title = footer?.title || "Muhammad Asrul Rifa Anwar";
  const subtitle = footer?.subtitle || "Frontend Engineer";
  const information =
    footer?.information && footer.information.length > 0
      ? footer.information
      : [
          "Banjaranyar - Ciamis",
          "Jawa Barat - Indonesia",
          "+6281952801343",
          "work.asrul@gmail.com",
        ];

  return (
    <footer className="px-container dark:bg-primary/70 relative z-20 flex flex-col gap-10 bg-slate-100/50 py-10 text-white lg:py-14">
      <div className="flex flex-col justify-between gap-10 lg:flex-row">
        <div className="flex flex-col">
          <h2 className="text-primary-text text-accent_primary text-xl font-semibold">
            {title}
          </h2>
          <h3 className="text-primary-text text-medium text-slate-500 dark:text-white">
            {subtitle}
          </h3>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-primary-text text-xl text-slate-500 dark:text-white">
            Navigations
          </h2>
          <div className="text-primary-text flex flex-col gap-3 text-slate-500 dark:text-white">
            {footer?.navigations && footer.navigations.length > 0
              ? footer.navigations.map((item, index) => (
                  <Link
                    className="hover:text-accent_primary flex cursor-pointer items-center gap-2 font-normal"
                    href={item.href}
                    key={`${item.href}-${index}`}
                  >
                    <CmsIcon name={item.icon} size={16} strokeWidth={1.5} />
                    {item.text}
                  </Link>
                ))
              : menuItems.map((item, index) => (
                  <Link
                    className="hover:text-accent_primary flex cursor-pointer items-center gap-2 font-normal"
                    href={`${item.href}`}
                    key={index}
                  >
                    <item.Icon size={16} />
                    {item.name}
                  </Link>
                ))}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-primary-text text-xl text-slate-500 dark:text-white">
            Social Media
          </h2>
          <div className="text-primary-text flex flex-col gap-3 text-slate-500 dark:text-white">
            {footer?.socials && footer.socials.length > 0
              ? footer.socials.map((item, index) => (
                  <Link
                    className="hover:text-accent_primary flex cursor-pointer items-center gap-2 font-normal"
                    href={item.url}
                    key={`${item.url}-${index}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <CmsIcon name={item.icon} size={16} strokeWidth={1.5} />
                    {item.title}
                  </Link>
                ))
              : defaultSocials.map((item, index) => (
                  <Link
                    className="hover:text-accent_primary flex cursor-pointer items-center gap-2 font-normal"
                    href={`${item.href}`}
                    key={index}
                    target="_blank"
                  >
                    <item.Icon size={16} />
                    {item.name}
                  </Link>
                ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 text-slate-500 dark:text-white">
          <h2 className="text-primary-text text-xl">Information</h2>
          <div className="text-primary-text flex flex-col gap-1 font-light">
            {information.map((line, index) => (
              <span key={`${line}-${index}`}>{line}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
