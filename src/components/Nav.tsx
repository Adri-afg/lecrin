"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Gift, BookOpen, LayoutDashboard, Settings } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSync } from "@/contexts/SyncContext";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/wishlist", label: "Boîte à Fantasmes", icon: Gift },
  { href: "/journal", label: "Journal de Session", icon: BookOpen },
  { href: "/envies", label: "Envies", icon: Heart },
  { href: "/parametres", label: "Paramètres", icon: Settings },
];

export function Nav() {
  const pathname = usePathname();
  const { currentUser, isReady } = useAuth();
  const sync = useSync();

  if (!isReady || pathname === "/") return null;

  const getHasNew = (href: string) => {
    if (href === "/wishlist") return sync.hasNewWishlist;
    if (href === "/envies") return sync.hasNewEnvies;
    if (href === "/journal") return sync.hasNewJournal;
    return false;
  };

  return (
    <nav className="border-b border-ecrin-purple-800/50 bg-ecrin-purple-950/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          href="/dashboard"
          className="font-serif text-xl font-semibold tracking-wide text-ecrin-gold-400"
        >
          L&apos;Écrin
        </Link>
        <div className="flex items-center gap-6">
          {links.map(({ href, label, icon: Icon }) => {
            const hasNew = getHasNew(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                  pathname === href
                    ? "bg-ecrin-purple-700/50 text-ecrin-gold-400"
                    : "text-ecrin-purple-500 hover:bg-ecrin-purple-900/50 hover:text-ecrin-gold-400/90"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
                {hasNew && (
                  <span
                    className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-ecrin-purple-400 shadow-[0_0_8px_rgba(157,109,232,0.8)]"
                    title="Nouvelle activité"
                  />
                )}
              </Link>
            );
          })}
          {currentUser && (
            <span className="rounded-full bg-ecrin-purple-800 px-3 py-1 text-xs text-ecrin-gold-400">
              {currentUser.displayName || currentUser.name}
            </span>
          )}
        </div>
      </div>
    </nav>
  );
}
