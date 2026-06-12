"use client";

import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  // Desktop: toggle between full sidebar and narrow rail
  const [expanded, setExpanded] = useState(false);
  // Mobile: drawer open/closed
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar
        onMenuClick={() => {
          setExpanded((v) => !v);
          setDrawerOpen((v) => !v);
        }}
      />

      <div className="flex">
        {/* Desktop sidebar */}
        <aside
          className={`sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 overflow-y-auto border-r border-border bg-background lg:block ${
            expanded ? "w-60" : "w-[72px]"
          }`}
        >
          <Sidebar collapsed={!expanded} />
        </aside>

        {/* Mobile drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/60"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute left-0 top-0 h-full w-60 overflow-y-auto border-r border-border bg-background pt-2">
              <div onClick={() => setDrawerOpen(false)}>
                <Sidebar collapsed={false} />
              </div>
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
