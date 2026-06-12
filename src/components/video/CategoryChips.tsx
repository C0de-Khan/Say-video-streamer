"use client";

import { useState } from "react";

const chips = [
  "All",
  "Tutorials",
  "React",
  "MongoDB",
  "Next.js",
  "Music",
  "Gaming",
  "Live",
  "Podcasts",
  "Recently uploaded",
  "Watched",
  "New to you",
];

export default function CategoryChips() {
  const [active, setActive] = useState("All");

  return (
    <div className="no-scrollbar sticky top-14 z-30 flex gap-3 overflow-x-auto bg-background px-4 py-3">
      {chips.map((chip) => (
        <button
          key={chip}
          type="button"
          onClick={() => setActive(chip)}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            active === chip
              ? "bg-chip-active text-chip-active-foreground"
              : "bg-chip text-chip-foreground hover:opacity-80"
          }`}
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
