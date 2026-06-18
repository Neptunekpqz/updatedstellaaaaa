import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, ShieldCheck } from "lucide-react";
import { api, useRealtimeTable, type Announcement } from "@/lib/data";

type HeaderSettings = {
  logo_url?: string;
  brand?: string;
  nav?: { label: string; href: string }[];
};

export function SiteHeader() {
  const [header, setHeader] = useState<HeaderSettings | null>(null);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    api.setting<HeaderSettings>("header").then(setHeader);
  }, []);

  const { data: anns } = useRealtimeTable<Announcement[]>("announcements", api.announcements);
  const announcement = anns?.find((a) => a.enabled);

  const nav = header?.nav ?? [];

  return (
    <>
      {announcement && (
        <div className="relative z-30 border-b border-border/60 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 text-center text-xs font-medium tracking-wide text-foreground/90 backdrop-blur">
          <div className="mx-auto max-w-7xl px-4 py-2">{announcement.text}</div>
        </div>
      )}
      <header className="sticky top-0 z-30">
        <div className="glass border-b border-border/60">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3">
            <Link to="/" className="group flex items-center gap-2.5">
              {header?.logo_url ? (
                <img src={header.logo_url} alt="logo" className="h-8 w-8 rounded-lg object-cover" />
              ) : (
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-glow">
                  <ShieldCheck className="h-5 w-5 text-white" />
                </div>
              )}
              <div className="leading-tight">
                <div className="font-display text-lg font-bold tracking-tight text-foreground">
                  {header?.brand ?? "StellaWare"}
                </div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">R6 Marketplace</div>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {nav.map((n) => {
                const active = n.href === pathname || (n.href !== "/" && pathname.startsWith(n.href));
                return (
                  <Link
                    key={n.href}
                    to={n.href}
                    className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                      active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {n.label}
                    {active && (
                      <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-primary to-accent" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden items-center gap-2 md:flex">
              <Link to="/products" className="btn-hero hover:btn-hero-hover text-sm">
                Browse Store
              </Link>
            </div>

            <button
              className="grid h-10 w-10 place-items-center rounded-lg border border-border md:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {open && (
            <div className="border-t border-border/60 md:hidden">
              <div className="mx-auto flex max-w-7xl flex-col px-4 py-3">
                {nav.map((n) => (
                  <Link
                    key={n.href}
                    to={n.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/80 hover:bg-secondary"
                  >
                    {n.label}
                  </Link>
                ))}
                <Link to="/products" onClick={() => setOpen(false)} className="btn-hero mt-2 justify-center text-sm">
                  Browse Store
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  const [footer, setFooter] = useState<{ tagline?: string; discord_url?: string; copyright?: string } | null>(null);
  useEffect(() => {
    api.setting<any>("footer").then(setFooter);
  }, []);
  return (
    <footer className="relative z-10 mt-24 border-t border-border/60 bg-surface/30 backdrop-blur">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-glow">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-bold">StellaWare</span>
          </div>
          <p className="mt-3 max-w-md text-sm text-muted-foreground">
            {footer?.tagline ?? "StellaWare — premium Rainbow Six Siege marketplace."}
          </p>
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground">Shop</div>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/products" className="hover:text-foreground">All Products</Link></li>
            <li><Link to="/" className="hover:text-foreground">Home</Link></li>
            <li><Link to="/admin" className="hover:text-foreground">Admin</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground">Community</div>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <a href={footer?.discord_url ?? "#"} className="hover:text-foreground" target="_blank" rel="noreferrer">
                Discord
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-muted-foreground">
          {footer?.copyright ?? "© 2026 StellaWare. All rights reserved."}
        </div>
      </div>
    </footer>
  );
}
