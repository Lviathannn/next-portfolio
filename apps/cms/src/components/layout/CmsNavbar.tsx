import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Link,
  useNavigate,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { ExternalLink, Loader2, LogOut, PanelLeft } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { authClient } from "@/lib/auth-client";
import type { AuthSessionData } from "@/lib/session-query";
import { getProjectBySlugSync } from "@/features/projects/projects-store";
import { getTerminalCommandByIdSync } from "@/features/terminal/terminal-store";
import { getNavItemByPathname } from "./nav-items";

type CmsNavbarProps = {
  user: AuthSessionData["user"];
  onOpenMobileSidebar: () => void;
};

function getInitials(name?: string | null, email?: string | null): string {
  const source = name?.trim();
  if (source) {
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }
  return (email?.trim().slice(0, 2) || "AD").toUpperCase();
}

export function CmsNavbar({ user, onOpenMobileSidebar }: CmsNavbarProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const router = useRouter();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const activeItem = getNavItemByPathname(pathname);
  const projectSegments = pathname.startsWith("/projects/")
    ? pathname.slice("/projects/".length).split("/").filter(Boolean)
    : [];
  const projectSlug =
    projectSegments[0] && projectSegments[0] !== "new"
      ? projectSegments[0]
      : null;
  const isProjectEdit = projectSegments[1] === "edit";
  const activeProjectDetail = projectSlug
    ? getProjectBySlugSync(projectSlug)
    : null;
  const terminalSegments = pathname.startsWith("/terminal/")
    ? pathname.slice("/terminal/".length).split("/").filter(Boolean)
    : [];
  const terminalEditId =
    terminalSegments[0] && terminalSegments[0] !== "new"
      ? terminalSegments[0]
      : null;
  const activeTerminalCommand = terminalEditId
    ? getTerminalCommandByIdSync(terminalEditId)
    : null;
  const initials = getInitials(user.name, user.email);

  const signOutMutation = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signOut();
      if (error) {
        throw new Error(error.message || "Failed to sign out");
      }
    },
    onMutate: () => {
      const toastId = toast.loading("Signing out", {
        description: "Ending your active session...",
      });
      return { toastId };
    },
    onSuccess: async (_data, _vars, context) => {
      setOpen(false);
      queryClient.clear();
      router.clearCache();
      toast.success("Signed out", {
        id: context?.toastId,
        description: "You have been logged out safely.",
      });
      await navigate({ to: "/login", replace: true });
    },
    onError: (error, _vars, context) => {
      toast.error("Sign out failed", {
        id: context?.toastId,
        description:
          error instanceof Error ? error.message : "Please try again",
      });
    },
  });

  return (
    <header className="sticky top-0 z-30 h-14 w-full shrink-0 border-b border-white/[0.07] bg-[#11131a]/90 backdrop-blur-md lg:rounded-t-2xl">
      <div className="flex h-full w-full items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: mobile menu toggle + logo on <lg; quiet active section + route path on lg+ */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation menu"
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex size-8 cursor-pointer items-center justify-center rounded-lg transition-[background-color,color] duration-150 hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:outline-none lg:hidden"
          >
            <PanelLeft size={18} strokeWidth={1.5} />
          </button>

          <Link to="/" className="lg:hidden">
            <BrandLogo name="Asrul CMS" />
          </Link>

          <Breadcrumb className="hidden lg:block">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/">Workspace</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              {projectSegments.length > 0 ? (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/projects">Projects</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  {projectSegments[0] === "new" ? (
                    <BreadcrumbItem>
                      <BreadcrumbPage>Create Project</BreadcrumbPage>
                    </BreadcrumbItem>
                  ) : isProjectEdit && projectSlug ? (
                    <>
                      <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                          <Link
                            to="/projects/$slug"
                            params={{ slug: projectSlug }}
                          >
                            {activeProjectDetail?.title ?? "Project Detail"}
                          </Link>
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbPage>Edit</BreadcrumbPage>
                      </BreadcrumbItem>
                    </>
                  ) : (
                    <BreadcrumbItem>
                      <BreadcrumbPage>
                        {activeProjectDetail?.title ?? "Project Detail"}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  )}
                </>
              ) : terminalSegments.length > 0 ? (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/terminal">Terminal</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      {terminalSegments[0] === "new"
                        ? "Add Command"
                        : activeTerminalCommand
                          ? `Edit $ ${activeTerminalCommand.command}`
                          : "Edit Command"}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              ) : (
                <BreadcrumbItem>
                  <BreadcrumbPage>{activeItem.label}</BreadcrumbPage>
                </BreadcrumbItem>
              )}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Right: Visit Site link + account avatar popover */}
        <div className="flex items-center gap-3">
          <a
            href="https://www.asrul-portfolio.web.id"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground focus-visible:ring-ring inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.025] px-3 text-xs font-medium text-slate-300 transition-[background-color,border-color,color] duration-150 hover:border-white/20 hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:outline-none"
          >
            <ExternalLink size={14} strokeWidth={1.5} className="shrink-0" />
            <span>Visit Site</span>
          </a>

          <span className="h-4 w-px bg-white/[0.09]" aria-hidden="true" />

          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Account menu"
                className="focus-visible:ring-primary cursor-pointer rounded-full ring-2 ring-transparent transition-[box-shadow,transform] duration-150 hover:ring-white/15 focus-visible:outline-none active:scale-[0.97]"
              >
                <Avatar className="size-8">
                  {user.image && (
                    <AvatarImage
                      src={user.image}
                      alt={user.name || user.email}
                    />
                  )}
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </button>
            </PopoverTrigger>

            <PopoverContent align="end" sideOffset={10} className="w-60 p-1.5">
              <div className="flex items-center gap-3 px-2.5 py-2">
                <Avatar className="size-9">
                  {user.image && (
                    <AvatarImage
                      src={user.image}
                      alt={user.name || user.email}
                    />
                  )}
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate text-sm font-medium">
                    {user.name}
                  </p>
                  <p className="text-muted-foreground truncate font-mono text-xs">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="bg-border my-1.5 h-px" />

              <button
                type="button"
                disabled={signOutMutation.isPending}
                onClick={() => signOutMutation.mutate()}
                className="hover:bg-destructive/15 hover:text-destructive focus-visible:bg-destructive/15 focus-visible:text-destructive flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-300 transition-[background-color,color] duration-150 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
              >
                {signOutMutation.isPending ? (
                  <Loader2
                    size={16}
                    strokeWidth={1.5}
                    className="animate-spin"
                  />
                ) : (
                  <LogOut size={16} strokeWidth={1.5} />
                )}
                <span>
                  {signOutMutation.isPending ? "Signing out..." : "Sign out"}
                </span>
              </button>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}
