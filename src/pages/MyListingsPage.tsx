import { Link, useSearchParams } from 'react-router-dom';
import { MyListingsTab } from '../components/MyListingsTab';
import { OrdersTab } from '../components/OrdersTab';

export default function MyListingsPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'orders' ? 'orders' : 'listings';

  return (
    <>
      <nav className="crumbs"><Link to="/">Каталог</Link> / Мои объявления</nav>
      <h1 className="page-title">Мои объявления</h1>

      <div className="pager-tabs" role="tablist" aria-label="Разделы">
        <button role="tab" aria-selected={tab === 'listings'} className={tab === 'listings' ? 'is-active' : ''} onClick={() => setParams({})}>Объявления</button>
        <button role="tab" aria-selected={tab === 'orders'} className={tab === 'orders' ? 'is-active' : ''} onClick={() => setParams({ tab: 'orders' })}>Заказы и бронирования</button>
      </div>

      <div className="mylistings">{tab === 'listings' ? <MyListingsTab /> : <OrdersTab />}</div>
    </>
  );
}
