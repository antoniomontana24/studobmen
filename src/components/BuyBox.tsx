import { useFavorites } from '../context/FavoriteContext';
import { money } from '../utils/format';
import type { ListingDetails } from '../api/listingDetails';
import { useChat } from '../context/ChatContext';
import { Icon } from './Icon';

export function BuyBox({ l }: { l: ListingDetails }) {
  const chat = useChat();
  const favorites = useFavorites();
  const reserved = l.status === 'reserved';
  const inFav = favorites.has(l.id);

  return (
    <section className="buybox">
      <div className="card__row">
        <span className={`tag ${reserved ? '' : 'tag--free'}`}>{reserved ? 'Забронировано' : 'Доступно'}</span>
        <small>Арт: {l.sku}</small>
      </div>
      <h1>{l.title}</h1>
      <div className="buybox__price"><strong>{money(l.price)}</strong></div>
      <div className="buybox__row">
        <button
          className={`btn btn--outline ${inFav ? 'is-active' : ''}`}
          aria-pressed={inFav}
          onClick={() => favorites.toggle(l)}
        >
          <Icon name="heart" size={16} filled={inFav} />{inFav ? 'В избранном' : 'В избранное'}
        </button>
      </div>
      {reserved
        ? <button className="btn btn--outline btn--wide" disabled><Icon name="bell" size={16} />Забронировано</button>
        : <button className="btn btn--dark btn--wide" onClick={() => chat.openForListing(l)}><Icon name="message" size={16} />Написать продавцу в чат ТПУ</button>}
    </section>
  );
}
