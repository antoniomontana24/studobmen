import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoriteContext';
import { ListingCard } from '../components/ListingCard';

export default function FavoritesPage() {
  const favorites = useFavorites();

  if (!favorites.items.length)
    return (
      <section className="state">
        <h1>В избранном пока пусто</h1>
        <Link to="/" className="btn btn--green">Перейти в каталог</Link>
      </section>
    );

  return (
    <>
      <nav className="crumbs"><Link to="/">Главная</Link> / Избранное</nav>
      <h1 className="page-title">Избранное</h1>
      <div className="grid">
        {favorites.items.map((l) => <ListingCard key={l.id} l={l} />)}
      </div>
    </>
  );
}
