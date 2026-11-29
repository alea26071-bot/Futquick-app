import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export const DISCOVERY_PAGE_SIZE = 100;

export type DiscoveredPelada = Database["public"]["Tables"]["peladas"]["Row"];

export interface DiscoveryFilters {
  before?: string;
  free?: boolean;
  sports?: string[];
  fiveKm?: boolean;
}

export function discoveryRpcArgs(filters: DiscoveryFilters, offset: number) {
  return {
    _offset: offset,
    _limit: DISCOVERY_PAGE_SIZE,
    ...(filters.before ? { _before: filters.before } : {}),
    _free: filters.free ?? false,
    _sports: filters.sports ?? [],
    _five_km: filters.fiveKm ?? false,
  };
}

export async function fetchDiscoveryPage(filters: DiscoveryFilters, offset: number): Promise<DiscoveredPelada[]> {
  const { data, error } = await supabase.rpc("discover_peladas", discoveryRpcArgs(filters, offset));
  if (error) throw error;
  return data ?? [];
}

/** Loads every page; a short page, rather than an arbitrary item cap, ends discovery. */
export async function fetchAllDiscoveryPages<T>(
  fetchPage: (offset: number, limit: number) => Promise<T[]>,
): Promise<T[]> {
  const items: T[] = [];
  let offset = 0;
  while (true) {
    const page = await fetchPage(offset, DISCOVERY_PAGE_SIZE);
    items.push(...page);
    if (page.length < DISCOVERY_PAGE_SIZE) return items;
    offset += page.length;
  }
}

export function fetchAllDiscoveredPeladas(filters: DiscoveryFilters = {}): Promise<DiscoveredPelada[]> {
  return fetchAllDiscoveryPages((offset) => fetchDiscoveryPage(filters, offset));
}
