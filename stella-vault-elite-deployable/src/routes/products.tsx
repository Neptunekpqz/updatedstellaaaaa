import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { api, useRealtimeTable, type Product, type Duration, type Category } from "@/lib/data";
import { ProductCard } from "@/components/product-card";

type Search = { category?: string };

export const Route = createFileRoute("/products")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    category: typeof s.category === "string" ? s.category : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Products — StellaWare" },
      { name: "description", content: "Browse all Rainbow Six Siege products: cheats, unlockers, spoofers, and private suites." },
      { property: "og:title", content: "Products — StellaWare" },
      { property: "og:description", content: "Browse all R6 Siege products." },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const search = useSearch({ from: "/products" });
  const [activeCat, setActiveCat] = useState<string>(search.category ?? "all");
  const [query, setQuery] = useState("");

  const { data: products } = useRealtimeTable<Product[]>("products", api.products);
  const { data: durations } = useRealtimeTable<Duration[]>("product_durations", api.allDurations);
  const { data: cats } = useRealtimeTable<Category[]>("categories", api.categories);

  const enabledCats = useMemo(() => (cats ?? []).filter((c) => c.enabled), [cats]);
  const filtered = useMemo(() => {
    const cat = enabledCats.find((c) => c.slug === activeCat);
    return (products ?? []).filter((p) => {
      if (p.status !== "active") return false;
      if (activeCat !== "all" && cat && p.category_id !== cat.id) return false;
      if (query && !p.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [products, enabledCats, activeCat, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold md:text-5xl">All Products</h1>
        <p className="mt-2 text-muted-foreground">Premium R6 Siege services. Crypto-only checkout.</p>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveCat("all")}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
            activeCat === "all"
              ? "border-primary bg-primary/20 text-foreground"
              : "border-border bg-secondary/50 text-muted-foreground hover:text-foreground"
          }`}
        >
          All
        </button>
        {enabledCats.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCat(c.slug)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              activeCat === c.slug
                ? "border-primary bg-primary/20 text-foreground"
                : "border-border bg-secondary/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            {c.name}
          </button>
        ))}
        <div className="ml-auto flex w-full items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 md:w-72">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} durations={(durations ?? []).filter((d) => d.product_id === p.id)} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center text-muted-foreground">
            No products match your filters.
          </div>
        )}
      </div>
    </div>
  );
}
