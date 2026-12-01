import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from 'react';
import { MOCK } from '../data/mock';
import { usePersistentState } from '../hooks/usePersistentState';
import { userKey } from '../utils/storage';
import { migrateBooking } from '../utils/migrate';
import { useAuth } from './AuthContext';
import { useListingsData } from './ListingsContext';
import { useNotifications } from './NotificationsContext';
import type { Booking, CancelledBooking, CompletedDeal } from '../types';

const HOUR = 3600_000;
const hhmm = () => new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

const START_BOOKING: Booking = (() => {
  const l = MOCK[0];
  return { id: 'TPU-8492', listingId: l.id, sku: `ТПУ-13-${8940 + l.id}`, title: l.title, price: l.price,
    address: l.address, seller: l.seller.name, interval: 'Сегодня, 18:30–19:30', expiresAt: Date.now() + 3.7 * HOUR, createdAt: Date.now() };
})();
const START_COMPLETED: CompletedDeal[] = [
  { id: 'TPU-7910', when: 'Вчера 16:40', title: 'Задачник по ТОЭ (Демирчян) + методичка', counterparty: 'Продавец: Екатерина В. (Общ. №19)', price: 350, kind: 'buy', review: 5 },
  { id: 'TPU-7305', when: '12 мая', title: 'Wi-Fi роутер Keenetic City Dual-band', counterparty: 'Продавец: Михаил П. (Общ. №16)', price: 1400, kind: 'buy' },
  { id: 'TPU-6840', when: '5 мая', title: 'Настольная лампа LED с USB', counterparty: 'Отдал: Александр С. (Общ. №13)', price: 0, kind: 'gift', review: 5 },
  { id: 'TPU-6120', when: '28 апр', title: 'Электрочайник Tefal 1.7L', counterparty: 'Вы продали: Максим В.', price: 850, kind: 'sell' },
];

interface BookingsCtx {
  bookings: Booking[]; completed: CompletedDeal[]; cancelled: CancelledBooking[];
  confirm: (id: string) => void;
  cancel: (id: string) => void;
  reschedule: (id: string, patch: { interval?: string; extendHours?: number }) => void;
}

const Ctx = createContext<BookingsCtx | null>(null);

interface Persist { bookings: Booking[]; completed: CompletedDeal[]; cancelled: CancelledBooking[] }
function parse(raw: unknown): Persist | null {
  const r = raw as Partial<Persist> | null;
  if (!r || !Array.isArray(r.bookings)) return null;
  return {
    bookings: r.bookings.map(migrateBooking),
    completed: Array.isArray(r.completed) ? r.completed : [],
    cancelled: Array.isArray(r.cancelled) ? r.cancelled : [],
  };
}

export function BookingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { updateStatus } = useListingsData();
  const { push } = useNotifications();
  const [state, setState] = usePersistentState<Persist>(
    userKey(user?.id, 'bookings'),
    () => ({ bookings: [START_BOOKING], completed: START_COMPLETED, cancelled: [] }),
    parse,
  );

  // Колбэки читают актуальное состояние из ref и применяют побочные эффекты один раз, вне setState-апдейтера.
  // commit обновляет ref сразу, поэтому двойной клик не обработает одну и ту же бронь дважды.
  const ref = useRef(state);
  ref.current = state;
  const commit = useCallback((next: Persist) => { ref.current = next; setState(next); }, [setState]);

  const confirm = useCallback((id: string) => {
    const s = ref.current;
    const b = s.bookings.find((x) => x.id === id);
    if (!b) return;
    const done: CompletedDeal = { id: b.id, when: `Сегодня ${hhmm()}`, title: b.title,
      counterparty: `Продавец: ${b.seller} (${b.address})`, price: b.price, kind: 'buy', listingId: b.listingId };
    commit({ ...s, bookings: s.bookings.filter((x) => x.id !== id), completed: [done, ...s.completed] });
    updateStatus(b.listingId, 'sold');
    push({ type: 'purchase', title: 'Сделка завершена', body: `«${b.title}» получено. Оставьте отзыв соседу — 5 секунд`, listingId: b.listingId, link: '/my-listings?tab=orders' });
  }, [commit, updateStatus, push]);

  const cancel = useCallback((id: string) => {
    const s = ref.current;
    const b = s.bookings.find((x) => x.id === id);
    if (!b) return;
    commit({ ...s,
      bookings: s.bookings.filter((x) => x.id !== id),
      cancelled: [{ id: b.id, when: `Сегодня ${hhmm()}`, title: b.title, reason: 'Отменено вами' }, ...s.cancelled] });
    push({ type: 'booking', title: 'Бронь отменена', body: `«${b.title}» снова доступно другим студентам`, listingId: b.listingId, link: '/' });
  }, [commit, push]);

  const reschedule = useCallback((id: string, patch: { interval?: string; extendHours?: number }) => {
    const s = ref.current;
    const b = s.bookings.find((x) => x.id === id);
    if (!b) return;
    const interval = patch.interval?.trim() || b.interval;
    const extend = patch.extendHours ?? 0;
    // «Продлить» — прибавить к текущему сроку, а не выставить «сейчас + N» (иначе бронь можно случайно сократить)
    const expiresAt = extend ? Math.max(b.expiresAt, Date.now()) + extend * HOUR : b.expiresAt;
    commit({ ...s, bookings: s.bookings.map((x) => (x.id === id ? { ...x, interval, expiresAt } : x)) });
    if (extend) push({ type: 'booking', title: 'Бронь продлена', body: `Держим «${b.title}» ещё ${extend} ч`, listingId: b.listingId, link: '/my-listings?tab=orders' });
    else if (interval !== b.interval) push({ type: 'booking', title: 'Время встречи изменено', body: `Новый слот по «${b.title}»: ${interval}`, listingId: b.listingId, link: '/my-listings?tab=orders' });
  }, [commit, push]);

  const value = useMemo<BookingsCtx>(() => ({
    bookings: state.bookings, completed: state.completed, cancelled: state.cancelled, confirm, cancel, reschedule,
  }), [state, confirm, cancel, reschedule]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBookings(): BookingsCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useBookings must be used inside <BookingsProvider>');
  return c;
}
