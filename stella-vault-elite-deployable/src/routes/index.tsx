import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Bitcoin, ShieldCheck, Sparkles, Zap, Star, Users, Clock } from "lucide-react";
import { api, useRealtimeTable, type Product, type Duration, type Category } from "@/lib/data";
import { ProductCard } from "@/components/product-card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StellaWare — Play Smarter, Not Harder" },
      { name: "description", content: "Premium Rainbow Six Siege cheats, unlockers, spoofers and private suites. Crypto-only. Instant delivery." },
      { property: "og:title", content: "StellaWare — Play Smarter, Not Harder" },
      { property: "og:description", content: "Premium Rainbow Six Siege cheats, unlockers, spoofers and private suites." },
    ],
  }),
  component: HomePage,
});

type Hero = {
  title_line1?: string;
  title_line2?: string;
  subtitle?: string;
  tagline?: string;
  cta_text?: string;
  cta_href?: string;
  bg_url?: string;
};

function HomePage() {
  const [hero, setHero] = useState<Hero | null>(null);
  const [stats, setStats] = useState<any>(null);
  const { data: products } = useRealtimeTable<Product[]>("products", api.products);
  const { data: durations } = useRealtimeTable<Duration[]>("product_durations", api.allDurations);
  const { data: cats } = useRealtimeTable<Category[]>("categories", api.categories);

  useEffect(() => {
    api.setting<Hero>("hero").then(setHero);
    api.setting<any>("stats").then(setStats);
  }, []);

  const featured = (products ?? []).filter((p) => p.status === "active").slice(0, 6);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        {hero?.bg_url && (
          <img src={hero.bg_url} alt="" className="absolute inset-0 -z-0 h-full w-full object-cover opacity-25" />
        )}
        <div className="mx-auto max-w-7xl px-4 py-24 md:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <span className="chip animate-float-up">
              <Sparkles className="h-3 w-3" /> Trusted by {stats?.customers ?? "12,400+"} R6 players
            </span>
            <h1 className="animate-float-up mt-6 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-7xl">
              <span className="text-gradient">{hero?.title_line1 ?? "PLAY SMARTER"}</span>
              <br />
              <span className="text-gradient-primary">{hero?.title_line2 ?? "NOT HARDER"}</span>
            </h1>
            <p className="animate-float-up mt-6 font-display text-xl font-semibold uppercase tracking-[0.2em] text-primary-glow">
              {hero?.subtitle ?? "WATCH THEM RAGE QUIT"}
            </p>
            <p className="animate-float-up mx-auto mt-4 max-w-2xl text-base text-muted-foreground">
              {hero?.tagline ?? "Premium Rainbow Six Siege services. Built by players, trusted by champions."}
            </p>
            <div className="animate-float-up mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to={hero?.cta_href ?? "/products"} className="btn-hero hover:btn-hero-hover">
                {hero?.cta_text ?? "Browse Products"} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary/60 px-6 py-3 text-sm font-medium text-foreground backdrop-blur transition-colors hover:bg-secondary"
              >
                View Categories
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { icon: Users, label: "Players", value: stats?.customers ?? "12,400+" },
              { icon: ShieldCheck, label: "Orders", value: stats?.orders ?? "38,900+" },
              { icon: Zap, label: "Uptime", value: stats?.uptime ?? "99.9%" },
              { icon: Clock, label: "Support", value: stats?.support ?? "24/7" },
            ].map((s, i) => (
              <div key={i} className="glass rounded-2xl p-4 text-center">
                <s.icon className="mx-auto h-5 w-5 text-primary-glow" />
                <div className="mt-2 font-display text-2xl font-bold text-foreground">{s.value}</div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <div className="chip">Browse</div>
            <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">Categories</h2>
          </div>
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">All →</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {(cats ?? []).filter((c) => c.enabled).map((c) => (
            <Link
              key={c.id}
              to="/products"
              search={{ category: c.slug }}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow"
            >
              {c.image_url && (
                <img src={c.image_url} alt={c.name} className="absolute inset-0 h-full w-full object-cover opacity-50 transition-all duration-500 group-hover:scale-110 group-hover:opacity-80" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <div className="font-display text-lg font-semibold text-foreground">{c.name}</div>
                <div className="mt-1 text-xs text-primary-glow">Browse →</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <div className="chip"><Star className="h-3 w-3" /> Featured</div>
            <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">Premium Suites</h2>
          </div>
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">View all →</Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} durations={(durations ?? []).filter((d) => d.product_id === p.id)} />
          ))}
          {featured.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center text-muted-foreground">
              No products yet. Visit the admin panel to add some.
            </div>
          )}
        </div>
      </section>

      {/* CRYPTO BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="glass-strong relative overflow-hidden rounded-3xl p-8 md:p-12">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-2">
            <div>
              <div className="chip"><Bitcoin className="h-3 w-3" /> Crypto Only</div>
              <h3 className="mt-3 font-display text-3xl font-bold md:text-4xl">
                Anonymous. Instant. <span className="text-gradient-primary">Untouchable.</span>
              </h3>
              <p className="mt-3 text-muted-foreground">
                We accept BTC, ETH, LTC, SOL, USDT (TRC-20) and XMR. Every order is confirmed on-chain before delivery.
              </p>
              <Link to="/products" className="btn-hero hover:btn-hero-hover mt-6">Start shopping <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {["BTC","ETH","LTC","SOL","USDT","XMR"].map((c) => (
                <div key={c} className="glass rounded-xl p-4 text-center font-display text-lg font-bold">
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
