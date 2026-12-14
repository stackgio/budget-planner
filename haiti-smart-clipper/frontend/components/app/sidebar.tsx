"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Film, History, LayoutDashboard, Library, Settings, Scissors } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", ht: "Tablo", icon: LayoutDashboard },
  { href: "/library", label: "Video Library", ht: "Bibliyotèk", icon: Library },
  { href: "/history", label: "Project History", ht: "Istorik", icon: History },
  { href: "/settings", label: "Settings", ht: "Paramèt", icon: Settings },
];

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r bg-card/60">
      <Link href="/" className="flex items-center gap-2.5 px-5 py-5">
        <div className="relative flex size-9 items-center justify-center overflow-hidden rounded-lg">
          <div className="absolute inset-x-0 top-0 h-1/2 bg-haiti-blue" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-haiti-red" />
          <Scissors className="relative size-4.5 text-white" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold">Haiti Smart Clipper</div>
          <div className="text-[11px] text-muted-foreground">Editè nouvèl entelijan</div>
        </div>
      </Link>
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {NAV.map(({ href, label, ht, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href) || (href === "/library" && path.startsWith("/videos"));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <Icon className={cn("size-4", active && "text-primary")} />
              <span className="flex-1">{label}</span>
              <span className="text-[10px] text-muted-foreground/70">{ht}</span>
            </Link>
          );
        })}
      </nav>
      <div className="m-3 rounded-lg border border-warning/30 bg-warning/5 p-3 text-[11px] leading-relaxed text-muted-foreground">
        <Film className="mb-1 size-3.5 text-warning" />
        Extracting footage does not automatically grant permission to republish it. Nothing is ever published automatically.
      </div>
    </aside>
  );
}
