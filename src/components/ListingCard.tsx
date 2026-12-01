import { Link } from 'react-router-dom';
import type { Listing } from '../types';
import { timeAgo } from '../utils/date';
import { money } from '../utils/format';
import { useFavorites } from '../context/FavoriteContext';
import { useChat } from '../context/ChatContext';
import { Icon, Placeholder, Rating } from './Icon';

function Actions({ l }: { l: Listing }) {
  const chat = useChat();

  if (l.status === 'reserved')
    return <button className="btn btn--outline btn--wide" disabled><Icon name="bell" size={16} />Забронировано</button>;
  return <button className="btn btn--green btn--wide" onClick={() => chat.openForListing(l)}><Icon name="message" size={16} />Написать продавцу</button>;
}

export function ListingCard({ l }: { l: Listing }) {
  const favorites = useFavorites();
  const inFav = favorites.has(l.id);

  return (
    <article className="card">
      <div className="card__img">
        <Link to={`/listing/${l.id}`} className="card__imglink" aria-label={l.title}>
          {l.image ? <img src={l.image} alt="" loading="lazy" /> : <Placeholder />}
        </Link>
        <span className="chip" title={l.address}>{l.address}</span>
        <button
          className={`heart ${inFav ? 'is-active' : ''}`}
          aria-label={inFav ? 'Убрать из избранного' : 'В избранное'}
          aria-pressed={inFav}
          onClick={() => favorites.toggle(l)}
        >
          <Icon name="heart" size={16} filled={inFav} />
        </button>
      </div>
      <div className="card__body">
        <div className="card__row">
          <strong className="price">{l.price === 0 ? '0 ₽' : money(l.price)}</strong>
          {l.offerType === 'free' && <span className="tag tag--free">Бесплатно</span>}
          <time>{timeAgo(l.createdAt)}</time>
        </div>
        <h3 className="card__title"><Link to={`/listing/${l.id}`} className="plain">{l.title}</Link></h3>
        <p className="card__desc">{l.description}</p>
        <div className="card__row">
          <span className="seller">
            <i className="avatar">{l.seller.name[0]}</i>
            {l.seller.name} <Rating value={l.seller.rating} suffix={<small>({l.seller.reviews})</small>} />
          </span>
        </div>
        <div className="card__actions"><Actions l={l} /></div>
      </div>
    </article>
  );
}
