import type { Spec } from '../api/listingDetails';

export function Specs({ specs }: { specs: Spec[] }) {
  return (
    <section className="panel">
      <div className="card__row"><h2>Характеристики</h2></div>
      <div className="specs">
        {specs.map((s) => (
          <div key={s.label} className="specs__item">
            <small>{s.label.toUpperCase()}</small>
            <strong>{s.value}</strong>
            {s.note && <small>{s.note}</small>}
          </div>
        ))}
      </div>
    </section>
  );
}
