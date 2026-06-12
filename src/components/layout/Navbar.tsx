"use client";

import Link from "next/link";
import { Menu, Search, Upload, Video, Bell, Mic } from "lucide-react";
import ThemeToggle from "@/components/theme/ThemeToggle";

interface Props {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: Props) {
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
        </div>
      </div>
    </header>
  );
}
