import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PAGE_SIZE, useListings } from '../hooks/useListings';
import { DEFAULT_FILTERS, type Filters, type SortKey } from '../types';
import { FilterSidebar } from '../components/FilterSidebar';
import { ListingCard } from '../components/ListingCard';
import { Pagination } from '../components/Pagination';
import { Hero } from '../components/Hero';

export default function CatalogPage() {
  const [params] = useSearchParams();
  const [state, setState] = useState<Filters>(DEFAULT_FILTERS);
  const q = params.get('q') ?? '';
  const filters = useMemo(() => ({ ...state, search: q }), [state, q]);
  const { items, total } = useListings(filters);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Новый поисковый запрос — снова на первую страницу
  useEffect(() => { setState((f) => (f.page === 1 ? f : { ...f, page: 1 })); }, [q]);
  // Результатов стало меньше (фильтр, удаление, бронь) — не оставаться на несуществующей странице
  useEffect(() => { setState((f) => (f.page > pages ? { ...f, page: pages } : f)); }, [pages]);

  const update = (patch: Partial<Filters>) => setState((f) => ({ ...f, page: 1, ...patch }));

  return (
    <>
      {!q && <Hero />}
      <div className="layout" id="catalog">
        <FilterSidebar filters={filters} onChange={update} onReset={() => setState(DEFAULT_FILTERS)} />
        <section>
          <div className="bar">
            <h2>Товары в кампусе <small>найдено {total}</small></h2>
            <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })} aria-label="Сортировка">
              <option value="new">Сначала свежие</option>
              <option value="cheap">Сначала дешевые</option>
              <option value="expensive">Сначала дорогие</option>
            </select>
          </div>
          {total === 0 && <p className="state">Ничего не найдено. Измените фильтры или поиск.</p>}
          <div className="grid">
            {items.map((l) => <ListingCard key={l.id} l={l} />)}
          </div>
          <Pagination page={filters.page} total={total} pageSize={PAGE_SIZE} onPage={(page) => setState((f) => ({ ...f, page }))} />
        </section>
      </div>
    </>
  );
}
