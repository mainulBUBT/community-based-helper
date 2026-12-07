import { sampleSearches, sampleStoreClicks } from "@/data/sample";
import { supabase } from "@/lib/supabase";

export interface SearchHit {
  visitor: string;
  query: string;
  at: string;
}

export interface StoreHit {
  path: string;
  visitor: string;
  at: string;
}

// ট্র্যাকিংয়ে যা দেখানো হয় তার চেয়ে পুরনো সারি রাখা হয় না
export const TRACK_DAYS = 30;

const QUERY = /^(?:\/en)?\/search\/\?(?:.*&)?q=([^&]+)/;

const decode = (value: string) => {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
};

const since = () => new Date(Date.now() - TRACK_DAYS * 86_400_000).toISOString();

export async function loadSearches(limit = 500): Promise<SearchHit[]> {
  if (!supabase) return sampleSearches.slice(0, limit);
  const { data, error } = await supabase
    .from("page_views")
    .select("visitor, path, created_at")
    .like("path", "%/search/%q=%")
    .gte("created_at", since())
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).flatMap((row) => {
    const match = QUERY.exec(row.path);
    return match ? [{ visitor: row.visitor, query: decode(match[1]).slice(0, 80), at: row.created_at }] : [];
  });
}

export async function loadStoreClicks(limit = 1000): Promise<StoreHit[]> {
  if (!supabase) return sampleStoreClicks.slice(0, limit);
  const { data, error } = await supabase
    .from("page_views")
    .select("visitor, path, created_at")
    .eq("source", "store-click")
    .gte("created_at", since())
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((row) => ({ path: row.path, visitor: row.visitor, at: row.created_at }));
}
