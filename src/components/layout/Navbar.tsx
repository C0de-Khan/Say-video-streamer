"use client";

import Link from "next/link";
import { Menu, Search, Upload, Video, Bell, Mic, User, LogOut, Settings, LayoutDashboard, ChevronDown } from "lucide-react";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { useState, useRef, useEffect } from "react";
import { IUser } from "@/models/User";

interface Props {
  onMenuClick: () => void;
  user?: Pick<IUser, "name" | "email" | "avatarUrl" | "role"> | null;
  onLogout?: () => void;
}

function UserDropdown({
  user,
  onLogout,
}: {
  user: Pick<IUser, "name" | "email" | "avatarUrl" | "role"> | null | undefined;
  onLogout?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  return (
    <div className="relative" ref={ref}>
      {/* Trigger */}
      <button
        type="button"
        aria-label="User menu"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-1.5 rounded-full pl-0.5 pr-2 text-foreground transition hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {/* Avatar */}
        {user?.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="h-8 w-8 rounded-full object-cover ring-2 ring-border"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-2 ring-border">
            {user ? initials : <User className="h-4 w-4" />}
          </span>
        )}
        <ChevronDown
          className={`hidden h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 origin-top-right rounded-xl border border-border bg-background shadow-lg ring-1 ring-black/5 animate-in fade-in-0 zoom-in-95"
        >
          {/* User info */}
          {user ? (
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {initials}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
                {user.role !== "user" && (
                  <span className="mt-0.5 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium capitalize text-primary">
                    {user.role}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="border-b border-border px-4 py-3">
              <p className="text-sm text-muted-foreground">Chưa đăng nhập</p>
            </div>
          )}

          {/* Menu items */}
          <div className="py-1.5">
            {user ? (
              <>
                <Link
                  href="/profile"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground transition hover:bg-surface-hover"
                >
                  <User className="h-4 w-4 text-muted-foreground" />
                  Trang cá nhân
                </Link>

                {user.role === "admin" && (
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground transition hover:bg-surface-hover"
                  >
                    <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                    Quản trị
                  </Link>
                )}

                <Link
                  href="/settings"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground transition hover:bg-surface-hover"
                >
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  Cài đặt
                </Link>

                <div className="my-1.5 border-t border-border" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onLogout?.();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <LogOut className="h-4 w-4" />
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground transition hover:bg-surface-hover"
                >
                  <User className="h-4 w-4 text-muted-foreground" />
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground transition hover:bg-surface-hover"
                >
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar({ onMenuClick, user, onLogout }: Props) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="flex h-14 items-center justify-between gap-2 px-2 sm:px-4">
        {/* Left: menu + logo */}
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={onMenuClick}
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-hover"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="flex items-center gap-1.5">
            <span className="flex h-6 w-8 items-center justify-center rounded-md bg-primary">
              <Video className="h-4 w-4 text-primary-foreground" />
            </span>
            <span className="text-lg font-bold tracking-tight text-foreground">
              Say Stream
            </span>
          </Link>
        </div>

        {/* Center: search */}
        <div className="flex flex-1 items-center justify-end gap-2 sm:justify-center">
          <form className="hidden flex-1 items-center sm:flex sm:max-w-[560px]">
            <div className="flex h-10 flex-1 items-center rounded-l-full border border-border bg-input pl-4">
              <input
                placeholder="Search"
                className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
            <button
              type="submit"
              aria-label="Search"
              className="flex h-10 w-16 items-center justify-center rounded-r-full border border-l-0 border-border bg-surface-hover text-foreground"
            >
              <Search className="h-5 w-5" />
            </button>
          </form>

          <button
            type="button"
            aria-label="Voice search"
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-surface-hover text-foreground transition hover:opacity-90 sm:flex"
          >
            <Mic className="h-5 w-5" />
          </button>

          <Link
            href="/search"
            aria-label="Search"
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-hover sm:hidden"
          >
            <Search className="h-5 w-5" />
          </Link>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-1">
          <Link
            href="/upload"
            className="flex h-10 items-center gap-2 rounded-full bg-surface-hover px-3 text-sm font-medium text-foreground transition hover:opacity-90"
          >
            <Upload className="h-5 w-5" />
            <span className="hidden md:inline">Upload</span>
          </Link>

          <button
            type="button"
            aria-label="Notifications"
            className="hidden h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-hover sm:flex"
          >
            <Bell className="h-5 w-5" />
          </button>

          <ThemeToggle />

          {/* User avatar + dropdown — ngoài cùng bên phải */}
          <UserDropdown user={user} onLogout={onLogout} />
        </div>
      </div>
    </header>
  );
}