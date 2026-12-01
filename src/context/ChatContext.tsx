import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { INIT_THREADS } from '../data/mock';
import { usePersistentState } from '../hooks/usePersistentState';
import { userKey } from '../utils/storage';
import { uid } from '../utils/id';
import { useAuth } from './AuthContext';
import { useListingsData } from './ListingsContext';
import { useNotifications } from './NotificationsContext';
import type { ChatMessage, ChatThread, Listing } from '../types';

const REPLIES = [
  'Привет! Да, ещё свободно. Могу спуститься к вахте после пар 🙂',
  'Состояние отличное, включим в розетку на посту дежурного, как по регламенту.',
  'Готов уступить 100 ₽, если заберёшь сегодня до 20:00.',
  'Напиши, когда будешь в корпусе — выйду через 5 минут.',
  'Оплата при встрече, предоплата не нужна. Договорились?',
];
const pick = () => REPLIES[Math.floor(Math.random() * REPLIES.length)];

interface ChatCtx {
  threads: ChatThread[];
  activeId: string | null;
  typingId: string | null;
  unread: number;
  openForListing: (l: Listing) => void;
  openByListingId: (id: number) => void;
  open: (threadId: string) => void;
  close: () => void;
  send: (threadId: string, text: string) => void;
  remove: (threadId: string) => void;
}

const Ctx = createContext<ChatCtx | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { all } = useListingsData();
  const { push, markByThread } = useNotifications();
  const [threads, setThreads] = usePersistentState<ChatThread[]>(
    userKey(user?.id, 'chats'),
    () => INIT_THREADS,
    (r) => (Array.isArray(r) ? (r as ChatThread[]) : null),
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [typingId, setTypingId] = useState<string | null>(null);

  // ref всегда хранит самый свежий список: отложенные «ответы продавца» и быстрые двойные клики не работают со старым значением
  const ref = useRef(threads);
  ref.current = threads;
  const activeRef = useRef(activeId);
  activeRef.current = activeId;
  const commit = useCallback((fn: (p: ChatThread[]) => ChatThread[]) => {
    const next = fn(ref.current);
    ref.current = next;
    setThreads(next);
  }, [setThreads]);

  const timers = useRef(new Set<number>());
  useEffect(() => {
    const pending = timers.current;
    return () => { pending.forEach((t) => window.clearTimeout(t)); pending.clear(); };
  }, []);

  const ensureThread = useCallback((l: Listing): string => {
    const existing = ref.current.find((t) => t.listingId === l.id);
    if (existing) return existing.id;
    const id = uid('t');
    const t: ChatThread = {
      id, listingId: l.id, listingTitle: l.title, listingPrice: l.price, listingImage: l.image,
      sellerName: l.seller.name, sellerAvatar: l.seller.name[0] ?? '?', messages: [], updatedAt: Date.now(), unread: 0,
    };
    commit((p) => [t, ...p]);
    return id;
  }, [commit]);

  const open = useCallback((id: string) => {
    setActiveId(id);
    commit((p) => p.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
    markByThread(id);
  }, [commit, markByThread]);

  const openThread = useCallback((l: Listing) => open(ensureThread(l)), [open, ensureThread]);

  // С карточки товара нельзя начать новый чат по забронированному объявлению…
  const openForListing = useCallback((l: Listing) => { if (l.status !== 'reserved') openThread(l); }, [openThread]);
  // …но из «Заказов» чат по своей брони (объявление как раз «забронировано») должен открываться
  const openByListingId = useCallback((lid: number) => {
    const existing = ref.current.find((t) => t.listingId === lid);
    if (existing) { open(existing.id); return; }
    const l = all.find((x) => x.id === lid);
    if (l) openThread(l);
  }, [all, open, openThread]);
  const close = useCallback(() => setActiveId(null), []);

  const send = useCallback((threadId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const mine: ChatMessage = { id: uid('m'), author: 'me', text: clean, createdAt: Date.now() };
    commit((p) => p.map((t) => (t.id === threadId ? { ...t, messages: [...t.messages, mine], updatedAt: mine.createdAt } : t)));
    setTypingId(threadId);
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      const t = ref.current.find((x) => x.id === threadId);
      if (!t) return; // диалог удалён — «ответ продавца» не приходит
      const reply: ChatMessage = { id: uid('m'), author: 'seller', text: pick(), createdAt: Date.now() };
      const isActive = activeRef.current === threadId;
      commit((p) => p.map((x) => (x.id === threadId
        ? { ...x, messages: [...x.messages, reply], updatedAt: reply.createdAt, unread: isActive ? 0 : x.unread + 1 }
        : x)));
      setTypingId((c) => (c === threadId ? null : c));
      if (!isActive) push({ type: 'message', title: `${t.sellerName} ответил вам`, body: reply.text, threadId, listingId: t.listingId, link: '/chats' });
    }, 1100);
    timers.current.add(timer);
  }, [commit, push]);

  // Удаление диалога: список, счётчики (unread считается из threads) и localStorage обновляются сами
  const remove = useCallback((id: string) => {
    commit((p) => p.filter((t) => t.id !== id));
    setActiveId((a) => (a === id ? null : a));
    setTypingId((t) => (t === id ? null : t));
    markByThread(id); // уведомления об этом диалоге больше не считаются непрочитанными
  }, [commit, markByThread]);

  const value = useMemo<ChatCtx>(() => ({
    threads, activeId, typingId, unread: threads.reduce((s, t) => s + t.unread, 0),
    openForListing, openByListingId, open, close, send, remove,
  }), [threads, activeId, typingId, openForListing, openByListingId, open, close, send, remove]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useChat(): ChatCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useChat must be used inside <ChatProvider>');
  return c;
}
