import { Route, Routes, useNavigate } from 'react-router-dom';
import { CartPage } from './pages/CartPage';
import FavoritesPage from './pages/FavoritePage';
import { Layout } from './components/Layout';
import CatalogPage from './pages/CatalogPage';
import ListingPage from './pages/ListingPage';
import CreateListingPage from './pages/CreateListingPage';
import MyListingsPage from './pages/MyListingsPage';
import ChatsPage from './pages/ChatsPage'; 
import NotificationsPage from './pages/NotificationsPage';
import LoginPage from './pages/LoginPage';
import { RequireAuth } from './context/AuthContext';

function CartRoute() {
  const nav = useNavigate();
  return <CartPage onBack={() => nav('/')} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="cart" element={<CartRoute />} />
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