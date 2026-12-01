import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RequireAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';

// Страницы подгружаются по требованию (отдельные чанки); Suspense стоит в Layout вокруг <Outlet />
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const ListingPage = lazy(() => import('./pages/ListingPage'));
const CreateListingPage = lazy(() => import('./pages/CreateListingPage'));
const MyListingsPage = lazy(() => import('./pages/MyListingsPage'));
const ChatsPage = lazy(() => import('./pages/ChatsPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritePage'));

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<CatalogPage />} />
          <Route path="chats" element={<ChatsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="listing/:id" element={<ListingPage />} />
          <Route path="my-listings" element={<MyListingsPage />} />
          <Route path="my-listings/new" element={<CreateListingPage />} />
          <Route path="*" element={<p className="state">Страница не найдена</p>} />
        </Route>
      </Route>
    </Routes>
  );
}
