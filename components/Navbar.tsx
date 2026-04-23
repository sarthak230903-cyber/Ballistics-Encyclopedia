"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/image-search", label: "🔍 Image Search" },
  { href: "/compare", label: "Compare" },
  { href: "/about", label: "About" }
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
        <Link href="/" className="font-bold text-accent">⊕ BallisticLens</Link>
        <div className="hidden items-center gap-5 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-zinc-300 hover:text-white">
              {link.label}
            </Link>
          ))}
          <span className="rounded-full border border-warning/50 bg-warning/10 px-2 py-1 text-xs text-warning">
            ⚠️ Educational Only
          </span>
        </div>
        <Button variant="outline" className="md:hidden" onClick={() => setOpen((v) => !v)}>
          ☰
        </Button>
      </nav>
      {open && (
        <div className="border-t border-border bg-card px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="py-1 text-sm" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
