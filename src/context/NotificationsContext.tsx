import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { INIT_NOTIFICATIONS } from '../data/mock';
import { usePersistentState } from '../hooks/usePersistentState';
import { userKey } from '../utils/storage';
import { uid } from '../utils/id';
import type { AppNotification, NotificationType } from '../types';
import { useAuth } from './AuthContext';

interface NewNotif { type: NotificationType; title: string; body: string; link?: string; threadId?: string; listingId?: number }
interface NotifCtx {
  items: AppNotification[];
  unread: number;
  push: (n: NewNotif) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  markByThread: (threadId: string) => void;
  clear: () => void;
}

const Ctx = createContext<NotifCtx | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = usePersistentState<AppNotification[]>(
    userKey(user?.id, 'notifications'),
    () => INIT_NOTIFICATIONS,
    (r) => (Array.isArray(r) ? (r as AppNotification[]) : null),
  );

  const push = useCallback((n: NewNotif) =>
    setItems((p) => [{ id: uid('n'), createdAt: Date.now(), read: false, ...n }, ...p].slice(0, 60)), [setItems]);
  const markRead = useCallback((id: string) => setItems((p) => p.map((x) => (x.id === id ? { ...x, read: true } : x))), [setItems]);
  const markAllRead = useCallback(() => setItems((p) => p.map((x) => ({ ...x, read: true }))), [setItems]);
  const markByThread = useCallback((threadId: string) =>
    setItems((p) => p.map((x) => (x.threadId === threadId ? { ...x, read: true } : x))), [setItems]);
  const clear = useCallback(() => setItems([]), [setItems]);

  const value = useMemo<NotifCtx>(() => ({
    items, unread: items.filter((i) => !i.read).length, push, markRead, markAllRead, markByThread, clear,
  }), [items, push, markRead, markAllRead, markByThread, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNotifications(): NotifCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useNotifications must be used inside <NotificationsProvider>');
  return c;
}
