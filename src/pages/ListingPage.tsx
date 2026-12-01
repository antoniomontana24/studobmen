import { useEffect, useState } from 'react';
import { useListingsData } from '../context/ListingsContext';
import { Link, useParams } from 'react-router-dom';
import { fetchListingDetails, type ListingDetails } from '../api/listingDetails';
import { BuyBox } from '../components/BuyBox';
import { Gallery } from '../components/Gallery';
import { Reviews } from '../components/Reviews';
import { SellerCard } from '../components/SellerCard';
import { Specs } from '../components/Specs';
import '../styles/listing.css';

export default function ListingPage() {
  const { id } = useParams();
  const { all } = useListingsData();
  const [l, setL] = useState<ListingDetails | null | undefined>(undefined); 

  useEffect(() => {
    let cancelled = false;
    // «Загрузка…» только при переходе на другое объявление; обновление списка (статус, фото) не мигает
    setL((prev) => (prev && prev.id === Number(id) ? prev : undefined));
    fetchListingDetails(Number(id), all)
      .then((d) => !cancelled && setL(d))
      .catch(() => !cancelled && setL(null));
    return () => { cancelled = true; };
  }, [id, all]);

  if (l === undefined) return <p className="state">Загрузка…</p>;
  if (l === null) return <p className="state">Объявление не найдено. <Link to="/">В каталог</Link></p>;

  return (
    <>
      <nav className="crumbs"><Link to="/">Каталог</Link> / {l.category} / <b>{l.title}</b></nav>
      <div className="detail">
        <div className="detail__main">
          <Gallery images={l.images} address={l.address} />
          <Specs specs={l.specs} />
          <section className="panel">
            <h2>Описание от продавца</h2>
            <p>{l.longDescription}</p>
          </section>
          <Reviews listingId={l.id} listingTitle={l.title} seller={l.seller.name} rating={l.seller.rating} reviews={l.reviews} />
        </div>
        <aside className="detail__side">
          <BuyBox l={l} />
          <SellerCard l={l} />
        </aside>
      </div>
    </>
  );
}
