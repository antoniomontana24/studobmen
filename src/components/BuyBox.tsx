import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoriteContext';
import { money } from '../utils/format';
import type { ListingDetails } from '../api/listingDetails';
import { useChat } from '../context/ChatContext';
import { Icon } from './Icon';

export function BuyBox({ l }: { l: ListingDetails }) {
  const chat = useChat();
  const cart = useCart();
  const favorites = useFavorites();
  const nav = useNavigate();
  const reserved = l.status === 'reserved';
  const inCart = cart.has(l.id);
  const inFav = favorites.has(l.id);
  const checkout = () => { cart.add(l); nav('/cart'); };

  return (
    <section className="buybox">
      <div className="card__row">
        <span className={`tag ${reserved ? '' : 'tag--free'}`}>{reserved ? 'Забронировано' : 'Доступно к бронированию'}</span>
        <small>Арт: {l.sku}</small>
      </div>
      <h1>{l.title}</h1>
      <div className="buybox__price"><strong>{money(l.price)}</strong></div>
      <p className="muted"><small>Оплата переводом через СБП или наличными при получении</small></p>
      <button className="btn btn--green btn--wide" disabled={reserved} onClick={checkout}>Оформить заказ</button>
      <div className="buybox__row">
        {inCart
          ? <button className="btn btn--remove" onClick={() => cart.remove(l.id)}><Icon name="x" size={16} />Убрать из корзины</button>
          : <button className="btn btn--outline" disabled={reserved} onClick={() => cart.add(l)}><Icon name="cart" size={16} />В корзину</button>}
        <button
          className={`btn btn--outline ${inFav ? 'is-active' : ''}`}
          aria-pressed={inFav}
          onClick={() => favorites.toggle(l)}
        >
          <Icon name="heart" size={16} filled={inFav} />{inFav ? 'В избранном' : 'В избранное'}
        </button>
      </div>
      <button className="btn btn--dark btn--wide" onClick={() => chat.openForListing(l)}><Icon name="message" size={16} />Написать продавцу в чат ТПУ</button>
      <div className="buybox__row"><small className="iconline"><Icon name="clock" size={14} />Ответ за 5 минут</small><small className="iconline"><Icon name="shield" size={14} />Гарантия возврата 3 дня</small></div>
    </section>
  );
}
