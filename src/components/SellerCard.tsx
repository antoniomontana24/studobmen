import type { ListingDetails } from '../api/listingDetails';
import { plural } from '../utils/plural';
import { Rating } from './Icon';

export function SellerCard({ l }: { l: ListingDetails }) {
  const s = l.seller, i = l.sellerInfo;
  return (
    <section className="seller-card">
      <div className="seller-card__head">
        <i className="avatar avatar--lg">{s.name[0]}</i>
        <div>
          <strong>{s.name}</strong><br />
          <Rating value={s.rating} suffix={<small>({i.reviewsCount} {plural(i.reviewsCount, ['отзыв', 'отзыва', 'отзывов'])})</small>} />
        </div>
      </div>
      <div className="seller-card__info"><b>Адрес передачи:</b> {l.address}{i.since && <><br /><small>На ТПУ Маркете с {i.since}</small></>}</div>
    </section>
  );
}
