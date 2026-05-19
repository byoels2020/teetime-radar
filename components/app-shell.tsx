"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, CircleUserRound, Home, PlusCircle, Radar, Repeat2, Search } from "lucide-react";
import { useState } from "react";
import { useMarketplace } from "@/components/marketplace-provider";

const navItems = [
  { href: "/", label: "Feed", icon: Home },
  { href: "/post", label: "Post", icon: PlusCircle },
  { href: "/swaps", label: "Swaps", icon: Repeat2 },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/profile", label: "Profile", icon: CircleUserRound }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { filters, setFilter } = useMarketplace();
  const [globalSearch, setGlobalSearch] = useState(filters.query);

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFilter("query", globalSearch);
    router.push("/");
  };

  return (
    <div className="min-h-screen pb-24 lg:pb-0">
      <header className="sticky top-0 z-40 border-b border-black/5 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 lg:px-6">
          <Link href="/" className="flex items-center gap-2" aria-label="TeeTime Radar home">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-fairway-900 text-white shadow-premium">
              <Radar size={21} />
            </span>
            <span>
              <span className="block text-base font-black tracking-tight">TeeTime Radar</span>
              <span className="block text-xs font-bold text-ink/50">Claim, post, swap</span>
            </span>
          </Link>
          <form
            onSubmit={submitSearch}
            className="hidden min-h-11 w-full max-w-xs items-center gap-2 rounded-full border border-black/10 bg-[#f8fbf8] px-4 text-sm font-bold text-ink/60 xl:flex"
          >
            <Search size={16} />
            <input
              value={globalSearch}
              onChange={(event) => setGlobalSearch(event.target.value)}
              placeholder="Search nearby tee times"
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink/35"
            />
          </form>
          <nav className="hidden items-center gap-1 rounded-full border border-black/10 bg-white p-1 shadow-sm lg:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    active ? "bg-fairway-900 text-white shadow-sm" : "text-ink/65 hover:bg-fairway-50"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-5 lg:px-6 lg:py-8">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-white/95 px-2 pb-3 pt-2 shadow-[0_-12px_30px_rgba(23,33,27,0.1)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-black transition ${
                  active ? "bg-fairway-900 text-white shadow-sm" : "text-ink/55 hover:bg-fairway-50"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
