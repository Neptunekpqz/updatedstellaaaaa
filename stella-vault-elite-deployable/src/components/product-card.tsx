import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import type { Product, Duration } from "@/lib/data";

export function ProductCard({ product, durations }: { product: Product; durations: Duration[] }) {
  const enabled = durations.filter((d) => d.enabled);
  const minPrice = enabled.length ? Math.min(...enabled.map((d) => d.price)) : 0;
  const inactive = product.status !== "active";
  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      className="group relative block overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-glow-lg"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-muted-foreground">No image</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
        <div className="absolute left-3 top-3 flex gap-2">
          {product.featured && (
            <span className="chip border-accent/40 bg-accent/20 text-accent-foreground">
              <Sparkles className="h-3 w-3" /> Featured
            </span>
          )}
          <span className={`chip ${inactive ? "border-destructive/40 bg-destructive/20 text-destructive" : "border-success/40 bg-success/20 text-foreground"}`}>
            {inactive ? "Inactive" : "Active"}
          </span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-display text-lg font-semibold text-foreground">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Starting at</div>
            <div className="text-gradient-primary font-display text-2xl font-bold">${minPrice.toFixed(2)}</div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-colors group-hover:border-primary group-hover:text-primary-glow">
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}
