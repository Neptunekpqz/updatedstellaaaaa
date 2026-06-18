import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

export type Category = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  icon_url: string | null;
  sort_order: number;
  enabled: boolean;
};

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  gallery: string[];
  features: string[];
  status: string;
  featured: boolean;
  sort_order: number;
};

export type Duration = {
  id: string;
  product_id: string;
  label: string;
  price: number;
  discount_pct: number;
  enabled: boolean;
  sort_order: number;
};

export type Wallet = {
  id: string;
  coin: string;
  name: string;
  address: string;
  network: string | null;
  enabled: boolean;
  sort_order: number;
};

export type Order = {
  id: string;
  order_code: string;
  product_name: string;
  duration_label: string;
  amount: number;
  coin: string;
  wallet_address: string;
  tx_hash: string | null;
  contact: string;
  status: string;
  created_at: string;
};

export type Announcement = { id: string; text: string; enabled: boolean };

/** Subscribe to any table and re-fetch on change. */
export function useRealtimeTable<T>(
  table: string,
  fetcher: () => Promise<T>,
  deps: unknown[] = [],
): { data: T | null; refresh: () => void } {
  const [data, setData] = useState<T | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    fetcher().then((d) => alive && setData(d));
    const channel = supabase
      .channel(`rt:${table}:${Math.random()}`)
      .on("postgres_changes", { event: "*", schema: "public", table }, () => {
        fetcher().then((d) => alive && setData(d));
      })
      .subscribe();
    return () => {
      alive = false;
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps]);

  return { data, refresh: () => setTick((t) => t + 1) };
}

export const api = {
  categories: async (): Promise<Category[]> => {
    const r = await supabase.from("categories").select("*").order("sort_order");
    return (r.data ?? []) as Category[];
  },
  products: async (): Promise<Product[]> => {
    const r = await supabase.from("products").select("*").order("sort_order");
    return (r.data ?? []) as Product[];
  },
  productBySlug: async (slug: string): Promise<Product | null> => {
    const r = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
    return (r.data as Product | null) ?? null;
  },
  durations: async (productId: string): Promise<Duration[]> => {
    const r = await supabase
      .from("product_durations")
      .select("*")
      .eq("product_id", productId)
      .order("sort_order");
    return (r.data ?? []) as Duration[];
  },
  allDurations: async (): Promise<Duration[]> => {
    const r = await supabase.from("product_durations").select("*").order("sort_order");
    return (r.data ?? []) as Duration[];
  },
  wallets: async (): Promise<Wallet[]> => {
    const r = await supabase.from("crypto_wallets").select("*").order("sort_order");
    return (r.data ?? []) as Wallet[];
  },
  orders: async (): Promise<Order[]> => {
    const r = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    return (r.data ?? []) as Order[];
  },
  announcements: async (): Promise<Announcement[]> => {
    const r = await supabase.from("announcements").select("*").order("created_at", { ascending: false });
    return (r.data ?? []) as Announcement[];
  },
  setting: async <T = any>(key: string): Promise<T | null> => {
    const r = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle();
    return (r.data?.value as T) ?? null;
  },
  setSetting: async (key: string, value: any) => {
    await supabase.from("site_settings").upsert({ key, value, updated_at: new Date().toISOString() });
  },
};
