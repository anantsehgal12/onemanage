"use client"

import * as React from "react"
import { Building2, LayoutDashboard } from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

type Props = React.ComponentProps<typeof Sidebar> & {
  orgs?: { id: string; name: string }[]
}

export default function AppSidebar({ orgs = [], ...props }: Props) {
  const navMain = [
    {
      title: "Dashboard",
      url: "#",
      icon: LayoutDashboard,
      isActive: true,
      items: [
        { title: "Overview", url: "/dashboard" },
        { title: "Add organisation", url: "/onboarding" },
      ],
    },
    {
      title: "Organisations",
      url: "#",
      icon: Building2,
      isActive: true,
      items: orgs.map((o) => ({ title: o.name, url: `/dashboard/${o.id}` })),
    },
  ]

  return (
    <Sidebar collapsible="icon" {...props} variant="inset">
      <SidebarHeader>
        <span className="truncate px-2 py-1 text-base font-extrabold group-data-[collapsible=icon]:hidden">
          OneManage
        </span>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}