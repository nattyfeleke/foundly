"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Reports" },
  { href: "/matches", label: "Potential matches" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#f8f7f2]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-17 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-stone-950">
          <span className="grid size-9 place-items-center rounded-xl bg-teal-950 text-white shadow-sm"><Search className="size-4.5" /></span>
          <span>Foundly</span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={cn("rounded-lg px-3 py-2 text-sm font-medium text-stone-500 transition hover:text-stone-950", pathname === link.href && "bg-white text-stone-950 shadow-sm")}>{link.label}</Link>
          ))}
          <Button asChild size="sm" className="ml-1 hidden sm:inline-flex"><Link href="/report">Report an item <ArrowUpRight /></Link></Button>
          <Button asChild size="icon" className="ml-1 sm:hidden" aria-label="Report an item"><Link href="/report"><ArrowUpRight /></Link></Button>
        </nav>
      </div>
    </header>
  );
}
