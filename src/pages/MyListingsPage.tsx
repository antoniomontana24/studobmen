import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { MyListingsTab } from '../components/MyListingsTab';
import { OrdersTab } from '../components/OrdersTab';
import { useListingsData } from '../context/ListingsContext';

export default function MyListingsPage() {
  const [params, setParams] = useSearchParams();
  const { mine } = useListingsData();
  const tab = params.get('tab') === 'orders' ? 'orders' : 'listings';

  return (
    <>
      <nav className="crumbs"><Link to="/">Каталог</Link> / Мои объявления</nav>
      <div className="cart-head">
        <h1 className="cart-title">Мои объявления <span className="tag">{mine.length}</span></h1>
        <Link className="btn btn--green" to="/my-listings/new"><Icon name="plus" size={18} />Подать объявление</Link>
      </div>

      <div className="pager-tabs" role="tablist" aria-label="Разделы">
        <button role="tab" aria-selected={tab === 'listings'} className={tab === 'listings' ? 'is-active' : ''} onClick={() => setParams({})}>Объявления</button>
        <button role="tab" aria-selected={tab === 'orders'} className={tab === 'orders' ? 'is-active' : ''} onClick={() => setParams({ tab: 'orders' })}>Заказы и бронирования</button>
      </div>

      <div className="mylistings">{tab === 'listings' ? <MyListingsTab /> : <OrdersTab />}</div>
    </>
  );
}
