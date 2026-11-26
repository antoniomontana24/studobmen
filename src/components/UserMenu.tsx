import { useCallback, useRef, useState } from 'react';
import { useAuth, useUser } from '../context/AuthContext';
import { useListingsData } from '../context/ListingsContext';
import { USER_STATS } from '../data/mock';
import { useDismiss } from '../hooks/useDismiss';
import { Icon } from './Icon';

/** Аватар в шапке + компактное меню профиля. Закрывается: повторный клик по аватару, клик вне меню, Esc. */
export function UserMenu() {
  const user = useUser();
  const { logout } = useAuth();
  const { mine } = useListingsData();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => { setOpen(false); triggerRef.current?.focus(); }, []);
  useDismiss(ref, open, close);

  const [first, second] = user.name.split(' ');
  const shortName = second ? `${first} ${second[0]}.` : first;
  const active = mine.filter((m) => m.status === 'available' || m.status === 'bookable').length;
  const reservations = mine.filter((m) => m.status === 'reserved').length;

  return (
    <div className="usermenu" ref={ref}>
      <button ref={triggerRef} className="user" aria-haspopup="dialog" aria-expanded={open} aria-label="Профиль" onClick={() => setOpen((o) => !o)}>
        <span className="avatar">{first?.[0]}</span>
        <span className="user__name">{shortName}</span>
      </button>

      {open && (
        <div className="usermenu__panel" role="dialog" aria-label="Профиль">
          <div className="usermenu__me">
            <i className="avatar avatar--lg">{first?.[0]}</i>
            <div><strong>{user.name}</strong><br /></div>
          </div>
          <div className="usermenu__stats">
            <span><b>{USER_STATS.rating}</b><small>рейтинг</small></span>
            <span><b>{USER_STATS.deals}</b><small>сделок</small></span>
            <span><b>{active}</b><small>активных</small></span>
            <span><b>{reservations}</b><small>броней</small></span>
          </div>
          <button className="btn btn--outline" onClick={() => { setOpen(false); logout(); }}>
            <Icon name="logOut" size={16} />Выйти из аккаунта
          </button>
        </div>
      )}
    </div>
  );
}
