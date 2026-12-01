import { Fragment, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/styles.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookingsProvider } from './context/BookingsContext';
import { ChatProvider } from './context/ChatContext';
import { FavoritesProvider } from './context/FavoriteContext';
import { ListingsProvider } from './context/ListingsContext';
import { NotificationsProvider } from './context/NotificationsContext';

/** Пересоздаёт все провайдеры данных при смене пользователя: чаты, избранное и брони не «перетекают» между аккаунтами. */
function UserScope({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return <Fragment key={user?.id ?? 'anon'}>{children}</Fragment>;
}

// Порядок важен: каждый провайдер использует те, что выше (Favorites/Bookings/Chat → Listings → Notifications)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* base берём из vite.config.ts, чтобы путь не дублировался в двух местах */}
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <AuthProvider>
        <UserScope>
          <NotificationsProvider>
            <ListingsProvider>
              <FavoritesProvider>
                <BookingsProvider>
                  <ChatProvider>
                    <App />
                  </ChatProvider>
                </BookingsProvider>
              </FavoritesProvider>
            </ListingsProvider>
          </NotificationsProvider>
        </UserScope>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
