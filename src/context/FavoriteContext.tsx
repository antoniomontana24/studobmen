import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import type { Listing } from '../types';
import { usePersistentState } from '../hooks/usePersistentState';
import { userKey } from '../utils/storage';
import { useAuth } from './AuthContext';
import { useListingsData } from './ListingsContext';

interface FavoritesCtx {
  items: Listing[];
  has: (id: number) => boolean;
  add: (l: Listing) => void;
  remove: (id: number) => void;
  toggle: (l: Listing) => void;
}

const Ctx = createContext<FavoritesCtx | null>(null);

/** Хранятся только id; допускаем и старый формат (массив объявлений целиком). */
function parseIds(raw: unknown): number[] | null {
  if (!Array.isArray(raw)) return null;
  return raw
    .map((x) => (typeof x === 'number' ? x : (x as { id?: unknown } | null)?.id))
    .filter((x): x is number => typeof x === 'number');
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { all } = useListingsData();
  const [ids, setIds] = usePersistentState<number[]>(userKey(user?.id, 'favorites'), () => [], parseIds);

  // Актуальные данные берём из каталога: цена/статус не «застывают», удалённые объявления пропадают
  const items = useMemo(
    () => ids.map((id) => all.find((l) => l.id === id)).filter((l): l is Listing => !!l),
    [ids, all],
  );

  const has = useCallback((id: number) => ids.includes(id), [ids]);
  const add = useCallback((l: Listing) => setIds((p) => (p.includes(l.id) ? p : [...p, l.id])), [setIds]);
  const remove = useCallback((id: number) => setIds((p) => p.filter((x) => x !== id)), [setIds]);
  const toggle = useCallback((l: Listing) => setIds((p) => (p.includes(l.id) ? p.filter((x) => x !== l.id) : [...p, l.id])), [setIds]);

  const value = useMemo<FavoritesCtx>(() => ({ items, has, add, remove, toggle }), [items, has, add, remove, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFavorites(): FavoritesCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useFavorites must be used inside <FavoritesProvider>');
  return c;
}
