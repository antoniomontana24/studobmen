import { Suspense } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useChat } from '../context/ChatContext';
import { useFavorites } from '../context/FavoriteContext';
import { ChatWidget } from './ChatWidget';
import { Icon } from './Icon';
import { NotificationBell } from './NotificationsBell';
import { UserMenu } from './UserMenu';

function Count({ n }: { n: number }) {
  return n > 0 ? <span className="count">{n > 99 ? '99+' : n}</span> : null;
}

export function Layout() {
  const chat = useChat();
  const favorites = useFavorites();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();

  const onSearch = (v: string) =>
    pathname === '/' ? setParams(v ? { q: v } : {}, { replace: true }) : nav(`/?q=${encodeURIComponent(v)}`);

  return (
    <div className="app">
      <header className="header">
        <div className="wrap header__in">
          <Link className="logo" to="/">
            <span className="logo__mark"><Icon name="swap" size={20} /></span>
            <span className="logo__text"><b>СТУДОБМЕН</b><small>Маркетплейс общежитий ТПУ</small></span>
          </Link>

          <label className="search">
            <Icon name="search" size={18} />
            <input type="search" placeholder="Поиск вещей, книг, техники по кампусу…" aria-label="Поиск"
              value={params.get('q') ?? ''} onChange={(e) => onSearch(e.target.value)} />
          </label>

          <Link className="btn btn--green header__add header__add--header" to="/my-listings/new"><Icon name="plus" size={18} /><span>Подать объявление</span></Link>

          <nav className="header__nav" aria-label="Основное меню">
            <NavLink className="iconbtn" to="/my-listings" aria-label="Мои объявления" title="Мои объявления"><Icon name="list" /></NavLink>
            <NavLink className="iconbtn" to="/favorites" aria-label="Избранное" title="Избранное"><Icon name="heart" /><Count n={favorites.items.length} /></NavLink>
            <NavLink className="iconbtn" to="/chats" aria-label="Сообщения" title="Сообщения"><Icon name="message" /><Count n={chat.unread} /></NavLink>
            <Link className="btn btn--green header__add header__add--mobile" to="/my-listings/new" aria-label="Подать объявление" title="Подать объявление"><Icon name="plus" size={18} /></Link>
          </nav>

          <NotificationBell />
          <UserMenu />
        </div>
      </header>

      <main className="wrap"><Suspense fallback={<p className="state">Загрузка…</p>}><Outlet /></Suspense></main>
      <ChatWidget />
      <footer className="footer">
        <div className="wrap">© 2026 ТПУ Маркет. Создано студентами Томского политехнического университета.</div>
      </footer>
    </div>
  );
}
