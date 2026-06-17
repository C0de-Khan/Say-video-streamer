"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Upload,
  Film,
  ShieldCheck,
  Flame,
  Clock,
  ThumbsUp,
  ListVideo,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const mainItems: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/reels", label: "Reels", icon: Film },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
];

const libraryItems: NavItem[] = [
  { href: "/", label: "Trending", icon: Flame },
  { href: "/", label: "History", icon: Clock },
  { href: "/", label: "Liked", icon: ThumbsUp },
  { href: "/", label: "Playlists", icon: ListVideo },
];

interface Props {
  /** rail = narrow icons-only, full = expanded with labels */
  collapsed: boolean;
}

function SidebarLink({
  item,
  active,
  collapsed,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
}) {
  const Icon = item.icon;

  if (collapsed) {
    return (
      <Link
        href={item.href}
        className={`flex flex-col items-center gap-1 rounded-lg px-1 py-3 text-[10px] font-medium transition hover:bg-surface-hover ${
          active ? "bg-surface-hover text-foreground" : "text-foreground"
        }`}
      >
        <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
        <span className="leading-none">{item.label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={item.href}
      className={`flex items-center gap-5 rounded-lg px-3 py-2.5 text-sm transition hover:bg-surface-hover ${
        active ? "bg-surface-hover font-medium text-foreground" : "text-foreground"
      }`}
    >
      <Icon className="h-5 w-5 shrink-0" strokeWidth={active ? 2.4 : 1.8} />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

export default function Sidebar({ collapsed }: Props) {
  const pathname = usePathname();

  // Home needs exact match; everything else uses prefix matching
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      className={`flex flex-col gap-1 py-2 ${
        collapsed ? "items-stretch px-1" : "px-2"
      }`}
    >
      {mainItems.map((item) => (
        <SidebarLink
          key={item.label}
          item={item}
          active={isActive(item.href)}
          collapsed={collapsed}
        />
      ))}

      {!collapsed && (
        <>
          <div className="my-2 border-t border-border" />
          <p className="px-3 pb-1 text-sm font-medium text-foreground">
            Library
          </p>
          {libraryItems.map((item) => (
            <SidebarLink
              key={item.label}
              item={item}
              active={false}
              collapsed={collapsed}
            />
          ))}
        </>
      )}
    </nav>
  );
}

