import { useMemo } from 'react';
import { useListingsData } from '../context/ListingsContext';
import type { Filters } from '../types';
import { conditionMatches } from '../utils/condition';

export const PAGE_SIZE = 9;
const PUBLISHED = new Set(['available', 'reserved']);

/** Единственное место, где применяются фильтры, сортировка и пагинация каталога. */
export function useListings(filters: Filters) {
  const { all } = useListingsData();

  return useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const rows = all.filter((l) =>
      PUBLISHED.has(l.status) &&
      (!filters.categories.length || filters.categories.includes(l.category)) &&
      l.price >= filters.priceMin && (filters.priceMax === null || l.price <= filters.priceMax) &&
      (!filters.offerTypes.length || filters.offerTypes.includes(l.offerType)) &&
      conditionMatches(filters.conditions, l.condition) &&
      (!filters.onlyAvailable || l.status !== 'reserved') &&
      l.title.toLowerCase().includes(q),
    ).sort((a, b) =>
      filters.sort === 'cheap' ? a.price - b.price
      : filters.sort === 'expensive' ? b.price - a.price
      : b.createdAt - a.createdAt,
    );
    const start = (filters.page - 1) * PAGE_SIZE;
    return { items: rows.slice(start, start + PAGE_SIZE), total: rows.length };
  }, [all, filters]);
}
