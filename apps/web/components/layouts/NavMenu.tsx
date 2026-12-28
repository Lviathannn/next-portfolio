"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoonIcon } from "lucide-react";
import { menuItems } from "@/constants/dummy";
import { Button } from "../ui/button";
import { useThemeStore } from "@/utils/store/ThemeStore";
import { cn } from "@/utils/utils";

export function NavMenu() {
  const pathname = usePathname();
  const toogle = useThemeStore((state) => state.toogleDarkMode);

  return (
    <nav aria-label="Primary navigation" className="flex items-center gap-2">
      <ul className="flex items-center gap-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.name}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex items-center rounded-md px-4 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-slate-200/70 text-slate-900 dark:bg-dark dark:text-accent_primary"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-white dark:hover:bg-dark dark:hover:text-slate-50",
                )}
              >
                {item.name}
              </Link>
            </li>
          );
        })}
      </ul>
      <Button
        size="icon"
        className="dark:hover:bg-accent_hover ml-1 h-7 w-7 bg-slate-500 hover:bg-slate-500/70 dark:bg-accent_primary dark:text-white"
        onClick={toogle}
        aria-label="Toggle Dark Mode"
      >
        <MoonIcon size={18} />
      </Button>
    </nav>
  );
}
