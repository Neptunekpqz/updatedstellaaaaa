import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Bitcoin, Check, Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, useRealtimeTable, type Wallet, type Product, type Duration } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";

type S = { p?: string; d?: string };

export const Route = createFileRoute("/checkout")({
  validateSearch: (s: Record<string, unknown>): S => ({
    p: typeof s.p === "string" ? s.p : undefined,
    d: typeof s.d === "string" ? s.d : undefined,
  }),
  head: () => ({ meta: [{ title: "Checkout — StellaWare" }, { name: "description", content: "Complete your order with crypto." }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { p, d } = useSearch({ from: "/checkout" });
  const [product, setProduct] = useState<Product | null>(null);
  const { data: allDur } = useRealtimeTable<Duration[]>("product_durations", api.allDurations);
  const { data: wallets } = useRealtimeTable<Wallet[]>("crypto_wallets", api.wallets);

  const [selectedCoin, setSelectedCoin] = useState<string | null>(null);
  const [contact, setContact] = useState("");
  const [txHash, setTxHash] = useState("");
  const [order, setOrder] = useState<{ id: string; order_code: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (p) api.productBySlug(p).then(setProduct);
  }, [p]);

  const duration = useMemo(() => (allDur ?? []).find((x) => x.id === d) ?? null, [allDur, d]);
  const enabledWallets = useMemo(() => (wallets ?? []).filter((w) => w.enabled), [wallets]);
  const wallet = useMemo(
    () => enabledWallets.find((w) => w.coin === selectedCoin) ?? null,
    [enabledWallets, selectedCoin],
  );

  useEffect(() => {
    if (!selectedCoin && enabledWallets.length) setSelectedCoin(enabledWallets[0].coin);
  }, [enabledWallets, selectedCoin]);

  if (!p || !d) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">No product selected</h1>
        <Link to="/products" className="btn-hero hover:btn-hero-hover mt-6 inline-flex">Browse products</Link>
      </div>
    );
  }

  if (!product || !duration) {
    return <div className="mx-auto max-w-7xl px-4 py-24 text-center text-muted-foreground">Loading…</div>;
  }

  const price = duration.discount_pct > 0 ? duration.price * (1 - duration.discount_pct / 100) : duration.price;

  async function submit() {
    if (!wallet || !contact.trim() || !product || !duration) return;
    setSubmitting(true);
    const { data, error } = await supabase
      .from("orders")
      .insert({
        product_id: product.id,
        duration_id: duration.id,
        product_name: product.name,
        duration_label: duration.label,
        amount: Number(price.toFixed(2)),
        coin: wallet.coin,
        wallet_address: wallet.address,
        contact: contact.trim(),
        tx_hash: txHash.trim() || null,
        status: "pending",
      })
      .select("id, order_code")
      .single();
    setSubmitting(false);
    if (error) {
      toast.error("Could not create order");
      return;
    }
    setOrder(data as any);
    toast.success("Order placed — awaiting confirmation");
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Copied");
  }

  if (order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="glass-strong rounded-3xl p-8 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success/20 text-success">
            <Check className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold">Order received</h1>
          <p className="mt-2 text-muted-foreground">
            Your order is awaiting on-chain confirmation. Save your order code — staff will deliver to your contact once verified.
          </p>
          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 font-mono text-lg">
            {order.order_code}
            <button onClick={() => copy(order.order_code)} className="text-muted-foreground hover:text-foreground">
              <Copy className="h-4 w-4" />
            </button>
          </div>
          <Link to="/products" className="btn-hero hover:btn-hero-hover mt-8 inline-flex">Back to store</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-display text-4xl font-bold md:text-5xl">Checkout</h1>
      <p className="mt-2 text-muted-foreground">Pay with crypto. Order delivers once the transaction is confirmed.</p>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="glass rounded-2xl p-5">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Select payment method</div>
            <div className="mt-3 grid grid-cols-3 gap-2 md:grid-cols-6">
              {enabledWallets.map((w) => (
                <button
                  key={w.coin}
                  onClick={() => setSelectedCoin(w.coin)}
                  className={`rounded-xl border p-3 text-center text-sm font-semibold transition-all ${
                    selectedCoin === w.coin
                      ? "border-primary bg-primary/10 shadow-glow"
                      : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  {w.coin}
                </button>
              ))}
            </div>
          </div>

          {wallet && (
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2">
                <Bitcoin className="h-4 w-4 text-primary-glow" />
                <div className="text-sm font-semibold">Send exactly ${price.toFixed(2)} worth of {wallet.coin}{wallet.network ? ` (${wallet.network})` : ""}</div>
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-border bg-background/60 p-3">
                <code className="flex-1 break-all font-mono text-xs text-foreground">{wallet.address}</code>
                <button onClick={() => copy(wallet.address)} className="rounded-lg border border-border p-2 hover:bg-secondary">
                  <Copy className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                After sending, paste the transaction hash below so staff can confirm faster.
              </p>
            </div>
          )}

          <div className="glass rounded-2xl p-5">
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Your contact (Discord / Email)</label>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="username#1234 or you@mail.com"
              className="mt-2 w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <label className="mt-4 block text-xs uppercase tracking-widest text-muted-foreground">Transaction hash (optional)</label>
            <input
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              placeholder="0x… or chain-specific tx id"
              className="mt-2 w-full rounded-xl border border-border bg-background/60 px-4 py-3 font-mono text-xs outline-none focus:border-primary"
            />
          </div>
        </div>

        <aside className="glass-strong h-fit rounded-2xl p-5">
          <div className="text-xs uppercase tracking-widest text-muted-foreground">Order summary</div>
          <div className="mt-3 flex items-center gap-3">
            {product.image_url && <img src={product.image_url} alt="" className="h-14 w-14 rounded-xl object-cover" />}
            <div>
              <div className="font-display text-base font-semibold">{product.name}</div>
              <div className="text-sm text-muted-foreground">{duration.label}</div>
            </div>
          </div>
          <div className="my-5 border-t border-border" />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span>${duration.price.toFixed(2)}</span>
          </div>
          {duration.discount_pct > 0 && (
            <div className="flex items-center justify-between text-sm text-success">
              <span>Discount</span>
              <span>-{duration.discount_pct}%</span>
            </div>
          )}
          <div className="mt-3 flex items-end justify-between">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="text-gradient-primary font-display text-3xl font-bold">${price.toFixed(2)}</span>
          </div>
          <button
            disabled={!contact.trim() || !wallet || submitting}
            onClick={submit}
            className="btn-hero hover:btn-hero-hover mt-6 w-full justify-center text-base disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Place Order"}
          </button>
        </aside>
      </div>
    </div>
  );
}
