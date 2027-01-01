import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Figtree, Fira_Code } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layouts/Navbar";
import Footer from "@/components/layouts/Footer";
import NavigationProgress from "@/components/ui/NavigationProgress";
import { getPublicLandingPage } from "@/services/cms";
import Theme from "@/services/providers/ThemeProvider";
import { cn } from "@/utils/utils";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const figtree = Figtree({
  weight: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

const firaCode = Fira_Code({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--firaCode",
});

export const metadata: Metadata = {
  title: {
    template: "%s / Asrul",
    default: "Asrul",
  },
  description:
    "Frontend Engineer specializing in Next.js and TypeScript, focused on building fast, maintainable web applications with refined user experiences.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "https://www.asrul-portfolio.web.id",
  ),
  creator: "Muhammad Asrul Rifa Anwar",
  publisher: "Muhammad Asrul Rifa Anwar",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Asrul",
    images: [
      {
        url: "/opengraph.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Asrul.() — Frontend Engineer",
      },
    ],
    title: {
      template: "%s / Asrul",
      default: "Asrul",
    },
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph.png"],
    title: {
      template: "%s / Asrul",
      default: "Asrul",
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c0d11",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const landingPage = await getPublicLandingPage();

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={cn(
          "dark:bg-primary overflow-x-clip bg-slate-100",
          figtree.className,
          firaCode.variable,
        )}
      >
        <Theme>
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <Navbar />
          {children}
          <Analytics />
          <SpeedInsights />
          <div className="fixed top-0 right-0 bottom-0 left-0 -z-10 bg-[url('/grid.svg')] opacity-15 invert dark:invert-0" />
          <Footer footer={landingPage?.footer} />
        </Theme>
      </body>
    </html>
  );
}
