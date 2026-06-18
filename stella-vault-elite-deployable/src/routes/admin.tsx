import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  LogOut, Package, Tag, Settings, Bitcoin, ShoppingBag, Megaphone, Plus, Trash2, Save, Pencil, X, Check, ShieldCheck,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { api, useRealtimeTable, type Category, type Product, type Duration, type Wallet, type Order, type Announcement } from "@/lib/data";
import { login, logout, useIsAdmin } from "@/lib/admin-auth";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — StellaWare" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

type Tab = "dashboard" | "products" | "categories" | "durations" | "wallets" | "orders" | "site" | "announcements";

function AdminPage() {
  const [authed] = useIsAdmin();
  const [tab, setTab] = useState<Tab>("dashboard");
  if (!authed) return <Login />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-glow">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Manage StellaWare — changes go live instantly.</p>
          </div>
        </div>
        <button
          onClick={() => { logout(); window.location.reload(); }}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-secondary px-3 py-2 text-sm hover:bg-card"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-1.5">
        {([
          ["dashboard","Dashboard",ShoppingBag],
          ["products","Products",Package],
          ["categories","Categories",Tag],
          ["durations","Durations",Settings],
          ["wallets","Wallets",Bitcoin],
          ["orders","Orders",ShoppingBag],
          ["announcements","Announcements",Megaphone],
          ["site","Site & Hero",Settings],
        ] as const).map(([k, label, Icon]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${
              tab === k
                ? "border-primary bg-primary/15 text-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      <div className="glass-strong rounded-2xl p-5 md:p-6">
        {tab === "dashboard" && <DashboardTab />}
        {tab === "products" && <ProductsTab />}
        {tab === "categories" && <CategoriesTab />}
        {tab === "durations" && <DurationsTab />}
        {tab === "wallets" && <WalletsTab />}
        {tab === "orders" && <OrdersTab />}
        {tab === "announcements" && <AnnouncementsTab />}
        {tab === "site" && <SiteTab />}
      </div>
    </div>
  );
}

function Login() {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  return (
    <div className="mx-auto max-w-md px-4 py-24">
      <div className="glass-strong rounded-3xl p-8">
        <h1 className="font-display text-3xl font-bold">Admin Login</h1>
        <p className="mt-2 text-sm text-muted-foreground">Sign in to manage StellaWare.</p>
        <form
          className="mt-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (login(u, p)) window.location.reload();
            else toast.error("Invalid credentials");
          }}
        >
          <input
            value={u} onChange={(e) => setU(e.target.value)}
            placeholder="Username"
            className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 outline-none focus:border-primary"
          />
          <input
            value={p} onChange={(e) => setP(e.target.value)}
            type="password" placeholder="Password"
            className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 outline-none focus:border-primary"
          />
          <button className="btn-hero hover:btn-hero-hover w-full justify-center">Sign in</button>
        </form>
      </div>
    </div>
  );
}

/* ------------- Dashboard ------------- */
function DashboardTab() {
  const { data: orders } = useRealtimeTable<Order[]>("orders", api.orders);
  const { data: products } = useRealtimeTable<Product[]>("products", api.products);

  const revenue = (orders ?? []).filter((o) => o.status === "completed").reduce((s, o) => s + Number(o.amount), 0);
  const today = new Date(); today.setHours(0,0,0,0);
  const todays = (orders ?? []).filter((o) => new Date(o.created_at) >= today).length;
  const pending = (orders ?? []).filter((o) => o.status === "pending").length;
  const active = (products ?? []).filter((p) => p.status === "active").length;

  const stats = [
    { label: "Revenue", value: `$${revenue.toFixed(2)}` },
    { label: "Total Orders", value: orders?.length ?? 0 },
    { label: "Pending", value: pending },
    { label: "Orders Today", value: todays },
    { label: "Active Products", value: active },
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-4">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">{s.label}</div>
            <div className="mt-2 font-display text-2xl font-bold text-gradient-primary">{s.value}</div>
          </div>
        ))}
      </div>
      <h3 className="mt-8 font-display text-lg font-semibold">Recent Orders</h3>
      <div className="mt-3 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary/50 text-left text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Code</th><th className="px-3 py-2">Product</th><th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Coin</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).slice(0, 10).map((o) => (
              <tr key={o.id} className="border-t border-border">
                <td className="px-3 py-2 font-mono">{o.order_code}</td>
                <td className="px-3 py-2">{o.product_name} <span className="text-muted-foreground">({o.duration_label})</span></td>
                <td className="px-3 py-2">${Number(o.amount).toFixed(2)}</td>
                <td className="px-3 py-2">{o.coin}</td>
                <td className="px-3 py-2"><StatusPill s={o.status} /></td>
                <td className="px-3 py-2 text-muted-foreground">{new Date(o.created_at).toLocaleString()}</td>
              </tr>
            ))}
            {!orders?.length && (
              <tr><td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">No orders yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusPill({ s }: { s: string }) {
  const colors: Record<string, string> = {
    pending: "border-warning/40 bg-warning/15 text-warning",
    completed: "border-success/40 bg-success/15 text-success",
    cancelled: "border-destructive/40 bg-destructive/15 text-destructive",
  };
  return <span className={`chip ${colors[s] ?? ""}`}>{s}</span>;
}

/* ------------- Products ------------- */
function ProductsTab() {
  const { data: products } = useRealtimeTable<Product[]>("products", api.products);
  const { data: cats } = useRealtimeTable<Category[]>("categories", api.categories);
  const [editing, setEditing] = useState<Product | null>(null);

  if (editing) return <ProductEditor product={editing} cats={cats ?? []} onDone={() => setEditing(null)} />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">Products</h2>
        <button
          onClick={async () => {
            const slug = "new-product-" + Math.random().toString(36).slice(2, 6);
            const { data } = await supabase.from("products").insert({ name: "New Product", slug, description: "" }).select("*").single();
            if (data) setEditing(data as Product);
          }}
          className="btn-hero hover:btn-hero-hover text-sm"
        >
          <Plus className="h-4 w-4" /> New Product
        </button>
      </div>
      <div className="grid gap-3">
        {(products ?? []).map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
            {p.image_url ? <img src={p.image_url} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <div className="h-14 w-14 rounded-lg bg-secondary" />}
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{p.name}</div>
              <div className="truncate text-xs text-muted-foreground">/{p.slug} • {p.status}</div>
            </div>
            <button onClick={() => setEditing(p)} className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-secondary">
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={async () => { if (confirm(`Delete ${p.name}?`)) { await supabase.from("products").delete().eq("id", p.id); toast.success("Deleted"); } }}
              className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-sm text-destructive hover:bg-destructive/20"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductEditor({ product, cats, onDone }: { product: Product; cats: Category[]; onDone: () => void }) {
  const [p, setP] = useState<Product>(product);
  const [galleryText, setGalleryText] = useState((product.gallery ?? []).join("\n"));
  const [featuresText, setFeaturesText] = useState((product.features ?? []).join("\n"));
  return (
    <div>
      <button onClick={onDone} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" /> Close
      </button>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Name"><input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} className={inp} /></Field>
        <Field label="Slug"><input value={p.slug} onChange={(e) => setP({ ...p, slug: e.target.value })} className={inp} /></Field>
        <Field label="Category">
          <select value={p.category_id ?? ""} onChange={(e) => setP({ ...p, category_id: e.target.value || null })} className={inp}>
            <option value="">— None —</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select value={p.status} onChange={(e) => setP({ ...p, status: e.target.value })} className={inp}>
            <option value="active">active</option><option value="inactive">inactive</option>
          </select>
        </Field>
        <Field label="Image URL" full><input value={p.image_url ?? ""} onChange={(e) => setP({ ...p, image_url: e.target.value })} className={inp} /></Field>
        <Field label="Description" full><textarea value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} rows={4} className={inp} /></Field>
        <Field label="Gallery URLs (one per line)" full><textarea value={galleryText} onChange={(e) => setGalleryText(e.target.value)} rows={3} className={inp} /></Field>
        <Field label="Features (one per line)" full><textarea value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} rows={4} className={inp} /></Field>
        <Field label="Featured">
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={p.featured} onChange={(e) => setP({ ...p, featured: e.target.checked })} /> Show on homepage</label>
        </Field>
        <Field label="Sort order"><input type="number" value={p.sort_order} onChange={(e) => setP({ ...p, sort_order: Number(e.target.value) })} className={inp} /></Field>
      </div>
      <div className="mt-6 flex gap-2">
        <button
          onClick={async () => {
            const gallery = galleryText.split("\n").map((s) => s.trim()).filter(Boolean);
            const features = featuresText.split("\n").map((s) => s.trim()).filter(Boolean);
            const { error } = await supabase.from("products").update({
              name: p.name, slug: p.slug, category_id: p.category_id, status: p.status,
              image_url: p.image_url, description: p.description, gallery, features,
              featured: p.featured, sort_order: p.sort_order,
            }).eq("id", p.id);
            if (error) return toast.error(error.message);
            toast.success("Saved");
            onDone();
          }}
          className="btn-hero hover:btn-hero-hover"
        ><Save className="h-4 w-4" /> Save</button>
      </div>

      <DurationsEditor productId={p.id} />
    </div>
  );
}

function DurationsEditor({ productId }: { productId: string }) {
  const { data: all } = useRealtimeTable<Duration[]>("product_durations", api.allDurations);
  const list = (all ?? []).filter((d) => d.product_id === productId);
  return (
    <div className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold">Durations</h3>
        <button
          onClick={async () => { await supabase.from("product_durations").insert({ product_id: productId, label: "New", price: 0 }); }}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-sm hover:border-primary"
        >
          <Plus className="h-4 w-4" /> Add duration
        </button>
      </div>
      <div className="space-y-2">
        {list.map((d) => <DurationRow key={d.id} d={d} />)}
        {list.length === 0 && <div className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">No durations yet</div>}
      </div>
    </div>
  );
}

function DurationRow({ d }: { d: Duration }) {
  const [row, setRow] = useState(d);
  useEffect(() => setRow(d), [d]);
  return (
    <div className="grid grid-cols-2 items-center gap-2 rounded-xl border border-border bg-card p-3 md:grid-cols-6">
      <input value={row.label} onChange={(e) => setRow({ ...row, label: e.target.value })} placeholder="Label" className={inp} />
      <input type="number" step="0.01" value={row.price} onChange={(e) => setRow({ ...row, price: Number(e.target.value) })} placeholder="Price" className={inp} />
      <input type="number" value={row.discount_pct} onChange={(e) => setRow({ ...row, discount_pct: Number(e.target.value) })} placeholder="Discount %" className={inp} />
      <input type="number" value={row.sort_order} onChange={(e) => setRow({ ...row, sort_order: Number(e.target.value) })} placeholder="Order" className={inp} />
      <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={row.enabled} onChange={(e) => setRow({ ...row, enabled: e.target.checked })} /> Enabled</label>
      <div className="flex justify-end gap-1">
        <button
          onClick={async () => { await supabase.from("product_durations").update(row).eq("id", d.id); toast.success("Saved"); }}
          className="rounded-lg border border-border px-2 py-1.5 text-sm hover:bg-secondary"
        ><Save className="h-4 w-4" /></button>
        <button
          onClick={async () => { if (confirm("Delete duration?")) await supabase.from("product_durations").delete().eq("id", d.id); }}
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-2 py-1.5 text-sm text-destructive hover:bg-destructive/20"
        ><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

/* ------------- Categories ------------- */
function CategoriesTab() {
  const { data: cats } = useRealtimeTable<Category[]>("categories", api.categories);
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">Categories</h2>
        <button
          onClick={async () => { await supabase.from("categories").insert({ name: "New Category", slug: "cat-" + Math.random().toString(36).slice(2, 6) }); }}
          className="btn-hero hover:btn-hero-hover text-sm"
        ><Plus className="h-4 w-4" /> New</button>
      </div>
      <div className="space-y-2">
        {(cats ?? []).map((c) => <CategoryRow key={c.id} c={c} />)}
      </div>
    </div>
  );
}
function CategoryRow({ c }: { c: Category }) {
  const [row, setRow] = useState(c);
  useEffect(() => setRow(c), [c]);
  return (
    <div className="grid grid-cols-2 items-center gap-2 rounded-xl border border-border bg-card p-3 md:grid-cols-7">
      <input value={row.name} onChange={(e) => setRow({ ...row, name: e.target.value })} placeholder="Name" className={inp} />
      <input value={row.slug} onChange={(e) => setRow({ ...row, slug: e.target.value })} placeholder="Slug" className={inp} />
      <input value={row.image_url ?? ""} onChange={(e) => setRow({ ...row, image_url: e.target.value })} placeholder="Image URL" className={`${inp} md:col-span-2`} />
      <input value={row.icon_url ?? ""} onChange={(e) => setRow({ ...row, icon_url: e.target.value })} placeholder="Icon URL" className={inp} />
      <input type="number" value={row.sort_order} onChange={(e) => setRow({ ...row, sort_order: Number(e.target.value) })} placeholder="Order" className={inp} />
      <div className="flex items-center justify-end gap-2">
        <label className="inline-flex items-center gap-1 text-xs"><input type="checkbox" checked={row.enabled} onChange={(e) => setRow({ ...row, enabled: e.target.checked })} /> on</label>
        <button onClick={async () => { await supabase.from("categories").update(row).eq("id", c.id); toast.success("Saved"); }} className="rounded-lg border border-border px-2 py-1.5 hover:bg-secondary"><Save className="h-4 w-4" /></button>
        <button onClick={async () => { if (confirm("Delete category?")) await supabase.from("categories").delete().eq("id", c.id); }} className="rounded-lg border border-destructive/40 bg-destructive/10 px-2 py-1.5 text-destructive hover:bg-destructive/20"><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

/* ------------- Durations standalone (all) ------------- */
function DurationsTab() {
  const { data: all } = useRealtimeTable<Duration[]>("product_durations", api.allDurations);
  const { data: products } = useRealtimeTable<Product[]>("products", api.products);
  const grouped = useMemo(() => {
    const map: Record<string, Duration[]> = {};
    (all ?? []).forEach((d) => { (map[d.product_id] ||= []).push(d); });
    return map;
  }, [all]);
  return (
    <div className="space-y-6">
      {(products ?? []).map((p) => (
        <div key={p.id}>
          <h3 className="mb-2 font-display text-base font-semibold">{p.name}</h3>
          <div className="space-y-2">
            {(grouped[p.id] ?? []).map((d) => <DurationRow key={d.id} d={d} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------- Wallets ------------- */
function WalletsTab() {
  const { data: wallets } = useRealtimeTable<Wallet[]>("crypto_wallets", api.wallets);
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">Crypto Wallets</h2>
        <button onClick={async () => { await supabase.from("crypto_wallets").insert({ coin: "NEW", name: "New Coin", address: "" }); }} className="btn-hero hover:btn-hero-hover text-sm">
          <Plus className="h-4 w-4" /> New Coin
        </button>
      </div>
      <div className="space-y-2">{(wallets ?? []).map((w) => <WalletRow key={w.id} w={w} />)}</div>
    </div>
  );
}
function WalletRow({ w }: { w: Wallet }) {
  const [row, setRow] = useState(w);
  useEffect(() => setRow(w), [w]);
  return (
    <div className="grid grid-cols-2 items-center gap-2 rounded-xl border border-border bg-card p-3 md:grid-cols-7">
      <input value={row.coin} onChange={(e) => setRow({ ...row, coin: e.target.value })} placeholder="BTC" className={inp} />
      <input value={row.name} onChange={(e) => setRow({ ...row, name: e.target.value })} placeholder="Bitcoin" className={inp} />
      <input value={row.address} onChange={(e) => setRow({ ...row, address: e.target.value })} placeholder="Address" className={`${inp} md:col-span-3 font-mono text-xs`} />
      <input value={row.network ?? ""} onChange={(e) => setRow({ ...row, network: e.target.value })} placeholder="Network" className={inp} />
      <div className="flex items-center justify-end gap-2">
        <label className="inline-flex items-center gap-1 text-xs"><input type="checkbox" checked={row.enabled} onChange={(e) => setRow({ ...row, enabled: e.target.checked })} /> on</label>
        <button onClick={async () => { await supabase.from("crypto_wallets").update(row).eq("id", w.id); toast.success("Saved"); }} className="rounded-lg border border-border px-2 py-1.5 hover:bg-secondary"><Save className="h-4 w-4" /></button>
        <button onClick={async () => { if (confirm("Delete coin?")) await supabase.from("crypto_wallets").delete().eq("id", w.id); }} className="rounded-lg border border-destructive/40 bg-destructive/10 px-2 py-1.5 text-destructive hover:bg-destructive/20"><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

/* ------------- Orders ------------- */
function OrdersTab() {
  const { data: orders } = useRealtimeTable<Order[]>("orders", api.orders);
  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-semibold">Orders</h2>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary/50 text-left text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Code</th><th className="px-3 py-2">Product</th><th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Coin</th><th className="px-3 py-2">Contact</th><th className="px-3 py-2">TX</th>
              <th className="px-3 py-2">Status</th><th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((o) => (
              <tr key={o.id} className="border-t border-border">
                <td className="px-3 py-2 font-mono">{o.order_code}</td>
                <td className="px-3 py-2">{o.product_name} <span className="text-muted-foreground">({o.duration_label})</span></td>
                <td className="px-3 py-2">${Number(o.amount).toFixed(2)}</td>
                <td className="px-3 py-2">{o.coin}</td>
                <td className="px-3 py-2">{o.contact}</td>
                <td className="px-3 py-2 max-w-[160px] truncate font-mono text-xs">{o.tx_hash ?? "—"}</td>
                <td className="px-3 py-2"><StatusPill s={o.status} /></td>
                <td className="px-3 py-2">
                  <div className="flex gap-1">
                    {o.status !== "completed" && (
                      <button onClick={async () => { await supabase.from("orders").update({ status: "completed" }).eq("id", o.id); toast.success("Marked paid"); }} className="rounded-lg border border-success/40 bg-success/10 px-2 py-1 text-xs text-success"><Check className="h-3 w-3" /></button>
                    )}
                    {o.status !== "cancelled" && (
                      <button onClick={async () => { await supabase.from("orders").update({ status: "cancelled" }).eq("id", o.id); }} className="rounded-lg border border-destructive/40 bg-destructive/10 px-2 py-1 text-xs text-destructive"><X className="h-3 w-3" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!orders?.length && <tr><td colSpan={8} className="px-3 py-6 text-center text-muted-foreground">No orders</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------- Announcements ------------- */
function AnnouncementsTab() {
  const { data: list } = useRealtimeTable<Announcement[]>("announcements", api.announcements);
  const [text, setText] = useState("");
  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-semibold">Announcements</h2>
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="New announcement" className={`${inp} flex-1`} />
        <button onClick={async () => { if (!text.trim()) return; await supabase.from("announcements").insert({ text: text.trim() }); setText(""); }} className="btn-hero hover:btn-hero-hover">Add</button>
      </div>
      <div className="mt-4 space-y-2">
        {(list ?? []).map((a) => (
          <div key={a.id} className="flex items-center gap-2 rounded-xl border border-border bg-card p-3">
            <span className="flex-1">{a.text}</span>
            <label className="inline-flex items-center gap-1 text-xs"><input type="checkbox" checked={a.enabled} onChange={async (e) => { await supabase.from("announcements").update({ enabled: e.target.checked }).eq("id", a.id); }} /> on</label>
            <button onClick={async () => { await supabase.from("announcements").delete().eq("id", a.id); }} className="rounded-lg border border-destructive/40 bg-destructive/10 px-2 py-1.5 text-destructive"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------- Site & Hero settings ------------- */
function SiteTab() {
  const [hero, setHero] = useState<any>({});
  const [header, setHeader] = useState<any>({});
  const [footer, setFooter] = useState<any>({});
  const [stats, setStats] = useState<any>({});
  const [navText, setNavText] = useState("");

  useEffect(() => {
    (async () => {
      const [h, hd, ft, st] = await Promise.all([
        api.setting("hero"), api.setting("header"), api.setting("footer"), api.setting("stats"),
      ]);
      setHero(h ?? {}); setHeader(hd ?? {}); setFooter(ft ?? {}); setStats(st ?? {});
      setNavText(((hd as any)?.nav ?? []).map((n: any) => `${n.label}|${n.href}`).join("\n"));
    })();
  }, []);

  async function saveAll() {
    const nav = navText.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
      const [label, href] = l.split("|").map((s) => s.trim());
      return { label, href: href || "/" };
    });
    await Promise.all([
      api.setSetting("hero", hero),
      api.setSetting("header", { ...header, nav }),
      api.setSetting("footer", footer),
      api.setSetting("stats", stats),
    ]);
    toast.success("Saved — live for everyone");
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-display text-xl font-semibold">Hero</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Field label="Title line 1"><input value={hero.title_line1 ?? ""} onChange={(e) => setHero({ ...hero, title_line1: e.target.value })} className={inp} /></Field>
          <Field label="Title line 2"><input value={hero.title_line2 ?? ""} onChange={(e) => setHero({ ...hero, title_line2: e.target.value })} className={inp} /></Field>
          <Field label="Subtitle"><input value={hero.subtitle ?? ""} onChange={(e) => setHero({ ...hero, subtitle: e.target.value })} className={inp} /></Field>
          <Field label="Tagline"><input value={hero.tagline ?? ""} onChange={(e) => setHero({ ...hero, tagline: e.target.value })} className={inp} /></Field>
          <Field label="Button text"><input value={hero.cta_text ?? ""} onChange={(e) => setHero({ ...hero, cta_text: e.target.value })} className={inp} /></Field>
          <Field label="Button link"><input value={hero.cta_href ?? ""} onChange={(e) => setHero({ ...hero, cta_href: e.target.value })} className={inp} /></Field>
          <Field label="Background image URL" full><input value={hero.bg_url ?? ""} onChange={(e) => setHero({ ...hero, bg_url: e.target.value })} className={inp} /></Field>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Header / Brand</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Field label="Brand"><input value={header.brand ?? ""} onChange={(e) => setHeader({ ...header, brand: e.target.value })} className={inp} /></Field>
          <Field label="Logo URL"><input value={header.logo_url ?? ""} onChange={(e) => setHeader({ ...header, logo_url: e.target.value })} className={inp} /></Field>
          <Field label="Nav (one per line: Label|/href)" full><textarea rows={5} value={navText} onChange={(e) => setNavText(e.target.value)} className={inp} /></Field>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Footer</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Field label="Tagline" full><input value={footer.tagline ?? ""} onChange={(e) => setFooter({ ...footer, tagline: e.target.value })} className={inp} /></Field>
          <Field label="Discord URL"><input value={footer.discord_url ?? ""} onChange={(e) => setFooter({ ...footer, discord_url: e.target.value })} className={inp} /></Field>
          <Field label="Copyright"><input value={footer.copyright ?? ""} onChange={(e) => setFooter({ ...footer, copyright: e.target.value })} className={inp} /></Field>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Stats</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-4">
          {["customers","orders","uptime","support"].map((k) => (
            <Field key={k} label={k}><input value={stats[k] ?? ""} onChange={(e) => setStats({ ...stats, [k]: e.target.value })} className={inp} /></Field>
          ))}
        </div>
      </section>

      <button onClick={saveAll} className="btn-hero hover:btn-hero-hover"><Save className="h-4 w-4" /> Save all</button>
    </div>
  );
}

/* helpers */
const inp = "w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary";
function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block ${full ? "md:col-span-2" : ""}`}>
      <div className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      {children}
    </label>
  );
}
