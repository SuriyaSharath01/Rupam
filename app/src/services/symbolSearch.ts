import { getMulberryCatalog, searchLocalSymbols } from '../utils/symbolSearch';

export type SymbolSource = 'spark_core' | 'mulberry' | 'open_food_facts';

export interface SymbolResult {
  id: string;
  label: string;
  image_url: string;
  source: SymbolSource | string;
  license: string;
  category: string;
}

const API_BASE = import.meta.env.VITE_SYMBOL_API_URL || 'http://127.0.0.1:8000';

export async function searchSymbols(params: {
  q: string;
  source?: SymbolSource | 'all';
  limit?: number;
  signal?: AbortSignal;
  includeRemote?: boolean;
}): Promise<SymbolResult[]> {
  const query = params.q.trim();
  if (!query) return [];

  const localFallback = (): SymbolResult[] => {
    const catalog = getMulberryCatalog().filter((item) => {
      if (!params.source || params.source === 'all') return true;
      if (params.source === 'spark_core') return Boolean(item.imagePath?.includes('/spark-core/'));
      return item.source === params.source;
    });
    return searchLocalSymbols(query, catalog)
      .slice(0, params.limit ?? 30)
      .map((item) => ({
        id: item.id,
        label: item.label,
        image_url: item.imagePath,
        source: item.source,
        license: item.license,
        category: 'Spark Core',
      }));
  };

  const localResults = localFallback();
  if (!params.includeRemote || (import.meta.env.PROD && !import.meta.env.VITE_SYMBOL_API_URL)) {
    return localResults;
  }

  try {
    const url = new URL(`${API_BASE}/search`);
    url.searchParams.set('q', query);
    url.searchParams.set('limit', String(params.limit ?? 30));
    if (params.source && params.source !== 'all') {
      url.searchParams.set('source', params.source);
    }

    const res = await fetch(url.toString(), { signal: params.signal });
    if (!res.ok) {
      throw new Error(`Search failed (${res.status})`);
    }
    const remoteResults = (await res.json()) as SymbolResult[];
    const seen = new Set(localResults.map((item) => `${item.label.toLowerCase()}::${item.image_url}`));
    const merged = [...localResults];
    for (const item of remoteResults) {
      const key = `${item.label.toLowerCase()}::${item.image_url}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
    return merged.slice(0, params.limit ?? 30);
  } catch (err: unknown) {
    if ((err as { name?: string })?.name === 'AbortError') throw err;
    return localResults;
  }
}
