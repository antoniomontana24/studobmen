import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Icon } from '../components/Icon';
import { useChat } from '../context/ChatContext';
import { useDismiss } from '../hooks/useDismiss';
import { money } from '../utils/format';
import { timeAgo } from '../utils/date';
import { plural } from '../utils/plural';

/** Меню действий диалога («⋯»). Закрывается по клику вне меню и по Esc. */
function ChatMenu({ onDelete }: { onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));
  return (
    <div className="chat-menu" ref={ref}>
      <button className="iconbtn" aria-label="Действия с чатом" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="more" size={20} />
      </button>
      {open && (
        <div className="chat-menu__panel" role="menu">
          <button role="menuitem" className="chat-menu__item" onClick={() => { setOpen(false); onDelete(); }}>
            <Icon name="trash" size={16} />Удалить чат
          </button>
        </div>
      )}
    </div>
  );
}

export default function ChatsPage() {
  const { threads, open, remove } = useChat();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const pending = threads.find((t) => t.id === pendingId);

  return (
    <>
      <nav className="crumbs"><Link to="/">Каталог</Link> / Чаты</nav>
      <h1 className="page-title">Сообщения <span className="tag">{threads.length} {plural(threads.length, ['диалог', 'диалога', 'диалогов'])}</span></h1>
      {threads.length === 0 && <p className="state">Диалогов нет. Напишите продавцу с карточки товара.</p>}
      <div className="chat-list">
        {threads.map((t) => {
          const last = t.messages[t.messages.length - 1];
          return (
            <div key={t.id} className="chat-item">
              <button className="chat-row" onClick={() => open(t.id)}>
                <i className="avatar avatar--lg">{t.sellerAvatar}</i>
                <div className="chat-row__main">
                  <div className="card__row"><b>{t.sellerName}</b><time>{timeAgo(t.updatedAt)}</time></div>
                  <small className="muted">{t.listingTitle} · {money(t.listingPrice)}</small>
                  <p>{last ? `${last.author === 'me' ? 'Вы: ' : ''}${last.text}` : 'Нет сообщений'}</p>
                </div>
                {t.unread > 0 && <span className="chat-row__badge">{t.unread}</span>}
              </button>
              <ChatMenu onDelete={() => setPendingId(t.id)} />
            </div>
          );
        })}
      </div>

      {pending && (
        <ConfirmDialog
          title="Удалить чат?"
          text={`Диалог с «${pending.sellerName}» по объявлению «${pending.listingTitle}» будет удалён вместе со всей перепиской.`}
          onCancel={() => setPendingId(null)}
          onConfirm={() => { remove(pending.id); setPendingId(null); }}
        />
      )}
    </>
  );
}
