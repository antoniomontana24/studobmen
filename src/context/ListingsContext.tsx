import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MOCK } from '../data/mock';
import { useAuth } from './AuthContext';
import type { Listing, NewListingInput, Status } from '../types';
import { useNotifications } from './NotificationsContext';
import { isListing, migrateListing } from '../utils/migrate';

interface Delta { created: Listing[]; removedIds: number[] }
interface ListingsCtx {
  all: Listing[];
  mine: Listing[];
  add: (input: NewListingInput) => number;
  update: (id: number, patch: Partial<Listing>) => void;
  updateStatus: (id: number, status: Status) => void;
  remove: (id: number) => void;
  get: (id: number) => Listing | undefined;
}

const Ctx = createContext<ListingsCtx | null>(null);
const KEY = 'studobmen.listingsDelta';
/** Имитация модерации студсоветом: через это время объявление из «На модерации» становится «Активно». С backend — убрать. */
const MODERATION_MS = 5000;

function load(): Delta {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    const created = (Array.isArray(d?.created) ? d.created : [])
      .map(migrateListing) // dorm → address, состояние → Новое / Б/у
      .filter(isListing)   // битые записи отбрасываем
      .map((l: Listing) => {
        // blob:-ссылки из старых версий после перезагрузки мертвы — убираем, чтобы показывалась заглушка, а не пустой квадрат
        const images = (l.images ?? (l.image ? [l.image] : [])).filter((u) => !u.startsWith('blob:'));
        return { ...l, images, image: images[0] };
      });
    const removedIds = (Array.isArray(d?.removedIds) ? d.removedIds : []).filter((n: unknown) => typeof n === 'number');
    return { created, removedIds };
  } catch { return { created: [], removedIds: [] }; }
}

/** localStorage ограничен (~5 МБ). Если фото не помещаются — сохраняем фото только у самых свежих объявлений. */
function persist(d: Delta) {
  for (const keep of [d.created.length, 3, 1, 0]) {
    const slim = { ...d, created: d.created.map((l, i) => (i < keep ? l : { ...l, image: undefined, images: [] })) };
    try { localStorage.setItem(KEY, JSON.stringify(slim)); return; } catch { /* пробуем меньше фото */ }
  }
}

export function ListingsProvider({ children }: { children: ReactNode }) {
  const { push } = useNotifications();
  const { user } = useAuth();
  const [delta, setDelta] = useState<Delta>(load);
  const deltaRef = useRef(delta);
  deltaRef.current = delta;
  const timers = useRef(new Set<number>());

  useEffect(() => { persist(delta); }, [delta]);

  const all = useMemo<Listing[]>(() => {
    const removed = new Set(delta.removedIds);
    const createdIds = new Set(delta.created.map((c) => c.id));
    const base = MOCK.filter((l) => !removed.has(l.id) && !createdIds.has(l.id));
    return [...base, ...delta.created];
  }, [delta]);

  const mine = useMemo(() => (user ? all.filter((l) => l.seller.name === user.name) : []), [all, user]);

  /** Через MODERATION_MS переводит объявление «На модерации» → «Активно» (если оно всё ещё на модерации). */
  const approve = useCallback((id: number) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      const l = deltaRef.current.created.find((c) => c.id === id);
      if (!l || l.status !== 'moderation') return;
      setDelta((d) => ({ ...d, created: d.created.map((c) => (c.id === id && c.status === 'moderation' ? { ...c, status: 'available' } : c)) }));
      push({ type: 'moderation', title: 'Объявление активно', body: `«${l.title}» прошло модерацию и видно в каталоге`, link: '/my-listings', listingId: id });
    }, MODERATION_MS);
    timers.current.add(t);
  }, [push]);

  // Объявления, оставшиеся «на модерации» с прошлой сессии, тоже дорабатываем до конца
  useEffect(() => {
    const pending = timers.current;
    deltaRef.current.created.filter((l) => l.status === 'moderation').forEach((l) => approve(l.id));
    return () => { pending.forEach((t) => window.clearTimeout(t)); pending.clear(); };
  }, [approve]);

  const update = useCallback((id: number, patch: Partial<Listing>) => {
    setDelta((d) => {
      if (d.created.some((c) => c.id === id))
        return { ...d, created: d.created.map((c) => (c.id === id ? { ...c, ...patch } : c)) };
      const original = MOCK.find((l) => l.id === id);
      if (!original) return d;
      return { ...d, created: [{ ...original, ...patch, id }, ...d.created] };
    });
    if (patch.status === 'moderation') approve(id);
  }, [approve]);

  const add = useCallback((input: NewListingInput): number => {
    if (!user) return -1; // доступно только после входа
    const id = Date.now();
    const listing: Listing = { ...input, id, createdAt: Date.now(), seller: { name: user.name, rating: 4.85, reviews: 14 } };
    setDelta((d) => ({ ...d, created: [listing, ...d.created] }));
    const draft = input.status === 'draft';
    push({ type: 'moderation',
      title: draft ? 'Черновик сохранён' : 'Отправлено на модерацию',
      body: draft ? 'Закончить оформление можно в разделе «Мои объявления»' : 'Студсовет проверит объявление, обычно это занимает ~5 минут',
      link: '/my-listings', listingId: id });
    if (input.status === 'moderation') approve(id);
    return id;
  }, [user, push, approve]);

  const updateStatus = useCallback((id: number, status: Status) => {
    update(id, { status });
    const map: Partial<Record<Status, [string, string]>> = {
      available:  ['Объявление активно', 'Прошло модерацию и видно покупателям в каталоге'],
      reserved:   ['Объявление забронировано', 'Покупатели не смогут начать новый чат по этому объявлению'],
      draft:      ['Снято с публикации', 'Возвращено в черновики'],
      moderation: ['Отправлено на модерацию', 'Проверка студсоветом, ~5 минут'],
    };
    const m = map[status];
    if (m) push({ type: 'moderation', title: m[0], body: m[1], link: '/my-listings', listingId: id });
  }, [update, push]);

  const remove = useCallback((id: number) => {
    // Всегда убираем из created И помечаем удалённым: иначе отредактированная копия исчезала бы, а исходная из MOCK «воскресала»
    setDelta((d) => ({
      created: d.created.filter((c) => c.id !== id),
      removedIds: d.removedIds.includes(id) ? d.removedIds : [...d.removedIds, id],
    }));
    push({ type: 'system', title: 'Объявление удалено', body: 'Карточка больше не видна покупателям', link: '/my-listings' });
  }, [push]);

  const get = useCallback((id: number) => all.find((l) => l.id === id), [all]);

  const value = useMemo<ListingsCtx>(() => ({ all, mine, add, update, updateStatus, remove, get }),
    [all, mine, add, update, updateStatus, remove, get]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useListingsData(): ListingsCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useListingsData must be used inside <ListingsProvider>');
  return c;
}
