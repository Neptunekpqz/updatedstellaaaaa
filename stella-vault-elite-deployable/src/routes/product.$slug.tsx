import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { api, useRealtimeTable, type Product, type Duration } from "@/lib/data";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replace(/-/g, " ")} — StellaWare` },
      { name: "description", content: "Premium R6 Siege product on StellaWare." },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [activeImg, setActiveImg] = useState<string>("");

  useEffect(() => {
    api.productBySlug(slug).then((p) => {
      setProduct(p);
      if (p?.image_url) setActiveImg(p.image_url);
    });
  }, [slug]);

  const { data: allDur } = useRealtimeTable<Duration[]>("product_durations", api.allDurations);
  const durations = useMemo(
    () => (allDur ?? []).filter((d) => d.product_id === product?.id && d.enabled),
    [allDur, product],
  );
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => {
    if (!selected && durations.length) setSelected(durations[0].id);
  }, [durations, selected]);

  if (!product) {
    return <div className="mx-auto max-w-7xl px-4 py-24 text-center text-muted-foreground">Loading…</div>;
  }

  const gallery = [product.image_url, ...(product.gallery ?? [])].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-card shadow-glow">
            {activeImg ? <img src={activeImg} alt={product.name} className="h-full w-full object-cover" /> : null}
          </div>
          {gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-2">
              {gallery.map((g, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(g)}
                  className={`relative aspect-square overflow-hidden rounded-xl border ${
                    activeImg === g ? "border-primary shadow-glow" : "border-border"
                  }`}
                >
                  <img src={g} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">← Back to products</Link>
          <h1 className="mt-3 font-display text-4xl font-bold md:text-5xl">{product.name}</h1>
          <p className="mt-4 text-base text-muted-foreground">{product.description}</p>

          {product.features?.length > 0 && (
            <div className="mt-6 grid gap-2">
              {product.features.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-primary/20 text-primary-glow">
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="text-foreground/90">{f}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Select duration</div>
            <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
              {durations.map((d) => {
                const finalPrice = d.discount_pct > 0 ? d.price * (1 - d.discount_pct / 100) : d.price;
                const isActive = selected === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setSelected(d.id)}
                    className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all ${
                      isActive
                        ? "border-primary bg-primary/10 shadow-glow"
                        : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    {d.discount_pct > 0 && (
                      <span className="absolute right-2 top-2 chip border-success/40 bg-success/20">-{d.discount_pct}%</span>
                    )}
                    <div className="text-sm font-medium text-foreground">{d.label}</div>
                    <div className="mt-1 font-display text-xl font-bold text-gradient-primary">
                      ${finalPrice.toFixed(2)}
                    </div>
                    {d.discount_pct > 0 && (
                      <div className="text-xs text-muted-foreground line-through">${d.price.toFixed(2)}</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            disabled={!selected}
            onClick={() => selected && navigate({ to: "/checkout", search: { p: product.slug, d: selected } })}
            className="btn-hero hover:btn-hero-hover mt-8 w-full justify-center text-base disabled:opacity-50"
          >
            <ShoppingCart className="h-5 w-5" /> Continue to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
