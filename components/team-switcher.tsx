"use client";

import * as React from "react";
import {
  Check,
  ChevronsUpDown,
  Plus,
  Building2,
  Settings2,
} from "lucide-react";
import { useClerk, useOrganization, useOrganizationList } from "@clerk/nextjs";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

/** Stable hue (0-359) from a string, so each org keeps its own colour. */
function hueFrom(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

function OrgAvatar({
  name,
  imageUrl,
  className,
}: {
  name: string;
  imageUrl?: string;
  className?: string;
}) {
  return (
    <Avatar
      className={cn("rounded-lg", className)}
      style={{ "--h": hueFrom(name) } as React.CSSProperties}
    >
      {imageUrl && <AvatarImage src={imageUrl} alt={name} />}
      <AvatarFallback
        className={cn(
          "rounded-[inherit] text-xs font-semibold",
          "bg-[oklch(0.93_0.05_var(--h))] text-[oklch(0.38_0.1_var(--h))]",
          "dark:bg-[oklch(0.33_0.07_var(--h))] dark:text-[oklch(0.9_0.07_var(--h))]",
        )}
      >
        {name.charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}

function Shortcut({ n }: { n: number }) {
  return (
    <kbd
      className={cn(
        "text-white ml-auto inline-flex items-center gap-0.5 text-[11px]",
      )}
    >
      <span>⇧</span>
      {n}
    </kbd>
  );
}

export function TeamSwitcher() {
  const { isMobile } = useSidebar();
  const { openCreateOrganization, openOrganizationProfile } = useClerk();
  const { organization, isLoaded: orgLoaded } = useOrganization();
  const { isLoaded, setActive, userMemberships } = useOrganizationList({
    userMemberships: { infinite: true },
  });

  const memberships = userMemberships.data ?? [];

  // Shift + 1…9 jumps to that organization.
  React.useEffect(() => {
    if (!isLoaded || !setActive) return;

    function onKeyDown(e: KeyboardEvent) {
      if (!e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      ) {
        return;
      }

      // e.code, because e.key is "!" / "@" / … while Shift is held
      const match = /^Digit([0-9])$/.exec(e.code);
      if (!match) return;

      const n = Number(match[1]);
      if (n === 0) return;

      const membership = memberships[n - 1];
      if (membership) {
        e.preventDefault();
        setActive({ organization: membership.organization.id });
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLoaded, setActive, memberships]);

  if (!orgLoaded || !isLoaded) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuSkeleton showIcon />
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  const activeName = organization?.name ?? "Select organization";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className={cn(
                "bg-transparent hover:bg-transparent active:bg-transparent",
                "data-[state=open]:bg-transparent data-[state=open]:hover:bg-transparent",
                "hover:opacity-75 data-[state=open]:opacity-100 transition-opacity",
              )}
            >
              {organization ? (
                <OrgAvatar
                  name={organization.name}
                  imageUrl={organization.imageUrl}
                  className="size-8"
                />
              ) : (
                <div className="bg-muted text-muted-foreground flex size-8 items-center justify-center rounded-lg">
                  <Building2 className="size-4" />
                </div>
              )}
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{activeName}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {organization ? "Organization" : "No organization active"}
                </span>
              </div>
              <ChevronsUpDown className="text-muted-foreground ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="bg-background ring-foreground/5 w-72 rounded-xl border-0 p-1.5 shadow-2xl shadow-black/10 ring-1 dark:shadow-black/50"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={8}
          >
            <div className="flex items-center justify-between px-2 pt-1 pb-2">
              <span className="text-muted-foreground text-xs font-medium">
                Organizations
              </span>
              <span className="text-white text-[11px]">⇧ + number</span>
            </div>

            <div className="max-h-64 overflow-y-auto">
              {memberships.map(({ organization: org }, index) => {
                const isActive = org.id === organization?.id;
                return (
                  <DropdownMenuItem
                    key={org.id}
                    onClick={() => setActive?.({ organization: org.id })}
                    className="focus:bg-foreground/[0.04] data-[highlighted]:bg-foreground/[0.04] gap-2.5 rounded-lg p-2"
                  >
                    <OrgAvatar
                      name={org.name}
                      imageUrl={org.imageUrl}
                      className="size-7 rounded-md"
                    />
                    <span className="flex-1 truncate text-sm">{org.name}</span>
                    <span className="!text-white">
                      {isActive ? (
                        <Check className="size-4 text-white" />
                      ) : (
                        index < 9 && <Shortcut n={index + 1} />
                      )}
                    </span>
                  </DropdownMenuItem>
                );
              })}

              {userMemberships.hasNextPage && (
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    userMemberships.fetchNext?.();
                  }}
                  className="text-muted-foreground focus:bg-foreground/[0.04] justify-center rounded-lg p-2 text-xs"
                >
                  Load more
                </DropdownMenuItem>
              )}
            </div>

            <DropdownMenuSeparator className="bg-foreground/5 my-1.5" />

            {organization && (
              <DropdownMenuItem
                className="focus:bg-foreground/[0.04] data-[highlighted]:bg-foreground/[0.04] gap-2.5 rounded-lg p-2"
                onClick={() => openOrganizationProfile()}
              >
                <div className="text-muted-foreground flex size-7 items-center justify-center">
                  <Settings2 className="size-4" />
                </div>
                <span className="text-sm">Manage {organization.name}</span>
              </DropdownMenuItem>
            )}

            <DropdownMenuItem
              className="focus:bg-foreground/[0.04] data-[highlighted]:bg-foreground/[0.04] gap-2.5 rounded-lg p-2"
              onClick={() => openCreateOrganization()}
            >
              <div className="text-muted-foreground flex size-7 items-center justify-center">
                <Plus className="size-4" />
              </div>
              <span className="text-sm">Create organization</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
