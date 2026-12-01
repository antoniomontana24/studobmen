import { CATEGORIES } from '../data/mock';
import { useState } from 'react';
import type { Filters, OfferType } from '../types';
import { CONDITIONS } from '../utils/condition';
import { Icon } from './Icon';

interface Props { filters: Filters; onChange: (patch: Partial<Filters>) => void; onReset: () => void }

const OFFERS: [OfferType, string][] = [['sale', 'Продажа'], ['rent', 'Аренда на семестр / сессию'], ['free', 'Отдам даром']];

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function FilterSidebar({ filters: f, onChange, onReset }: Props) {
  const [open, setOpen] = useState(false); // на телефоне панель свёрнута, на десктопе игнорируется
  return (
    <aside className={`filters ${open ? 'is-open' : ''}`}>
      <div className="filters__head">
        <h2>Фильтры</h2>
        <button className="link filters__reset" onClick={onReset}>Сбросить все</button>
        <button className="link filters__toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? 'Свернуть' : 'Показать'}<Icon name={open ? 'x' : 'chevronRight'} size={15} /></button>
      </div>
      <div className="filters__body">

      <fieldset>
        <legend>Категория</legend>
        {CATEGORIES.map((c) => (
          <label key={c}><input type="checkbox" checked={f.categories.includes(c)} onChange={() => onChange({ categories: toggle(f.categories, c) })} /> {c}</label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Цена, ₽</legend>
        <div className="range">
          <input type="number" min={0} value={f.priceMin} onChange={(e) => onChange({ priceMin: Math.max(0, Number(e.target.value) || 0) })} aria-label="Цена от" />
          <span>—</span>
          <input type="number" min={0} value={f.priceMax ?? ''} onChange={(e) => onChange({ priceMax: e.target.value === '' ? null : Math.max(0, Number(e.target.value) || 0) })} placeholder="без лимита" aria-label="Цена до" />
        </div>
        <div className="quick">
          <button onClick={() => onChange({ priceMin: 0, priceMax: 500 })}>до 500 ₽</button>
          <button onClick={() => onChange({ priceMin: 0, priceMax: 2000 })}>до 2 000 ₽</button>
          <button onClick={() => onChange({ offerTypes: ['free'] })}>Бесплатно</button>
        </div>
      </fieldset>

      <fieldset>
        <legend>Тип предложения</legend>
        {OFFERS.map(([v, label]) => (
          <label key={v}><input type="checkbox" checked={f.offerTypes.includes(v)} onChange={() => onChange({ offerTypes: toggle(f.offerTypes, v) })} /> {label}</label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Состояние</legend>
        {CONDITIONS.map(([v, label]) => (
          <label key={v}><input type="checkbox" checked={f.conditions.includes(v)} onChange={() => onChange({ conditions: toggle(f.conditions, v) })} /> {label}</label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Статус сделки</legend>
        <label><input type="checkbox" checked={f.onlyAvailable} onChange={(e) => onChange({ onlyAvailable: e.target.checked })} /> Без забронированных</label>
      </fieldset>
      </div>
    </aside>
  );
}
