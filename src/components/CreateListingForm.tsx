import { useEffect, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../data/mock';
import { CONDITIONS } from '../utils/condition';
import { fileToDataUrl } from '../utils/image';
import { Icon } from './Icon';
import { useListingsData } from '../context/ListingsContext';
import type { Condition, Listing, NewListingInput, OfferType, Status } from '../types';

const OFFERS: [OfferType, string][] = [['sale', 'Продажа'], ['rent', 'Аренда'], ['free', 'Даром']];

const MAX_PHOTOS = 8;
const MAX_MB = 5;

interface Props { initial?: Listing }

export function CreateListingForm({ initial }: Props) {
  const ctx = useListingsData();
  const nav = useNavigate();
  const editing = !!initial;

  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [offerType, setOfferType] = useState<OfferType>(initial?.offerType ?? 'sale');
  const [price, setPrice] = useState(initial?.price ?? 0);
  const [condition, setCondition] = useState<Condition>(initial?.condition ?? 'used');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [addressTouched, setAddressTouched] = useState(false);
  const [images, setImages] = useState<string[]>(initial?.images ?? (initial?.image ? [initial.image] : []));
  const [photoMsg, setPhotoMsg] = useState<string | null>(null);
  const [busyPhotos, setBusyPhotos] = useState(false);
  const [titleTouched, setTitleTouched] = useState(false);
  const [saved, setSaved] = useState<Status | null>(null); // после сохранения показываем баннер и уходим на «Мои объявления»
  // Редактирование уже опубликованного/забронированного объявления не должно менять его статус
  const keepStatus = editing && !!initial && initial.status !== 'draft';

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => nav('/my-listings'), 1200); // даём увидеть баннер
    return () => clearTimeout(t);
  }, [saved, nav]);

  // Несколько файлов за раз. Каждый проверяем и превращаем в сжатый data-URL (см. utils/image.ts):
  // blob-ссылки не переживают перезагрузку страницы, из-за чего фото «пропадали» из каталога.
  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files: File[] = Array.from(e.target.files ?? []);
    e.target.value = ''; // чтобы один и тот же файл можно было выбрать повторно
    const notes: string[] = [];
    let valid = files.filter((f) => {
      if (!f.type.startsWith('image/')) { notes.push(`«${f.name}» — не изображение`); return false; }
      if (f.size > MAX_MB * 1024 * 1024) { notes.push(`«${f.name}» больше ${MAX_MB} МБ`); return false; }
      return true;
    });
    const room = MAX_PHOTOS - images.length;
    if (valid.length > room) notes.push(`Можно загрузить не более ${MAX_PHOTOS} фото`);
    valid = valid.slice(0, Math.max(room, 0));
    setBusyPhotos(true);
    const urls: string[] = [];
    for (const f of valid) {
      try { urls.push(await fileToDataUrl(f)); }
      catch { notes.push(`не удалось обработать «${f.name}»`); }
    }
    setBusyPhotos(false);
    setImages((cur) => [...cur, ...urls].slice(0, MAX_PHOTOS));
    setPhotoMsg(notes.length ? notes.join('. ') + '.' : null);
  };

  const removePhoto = (idx: number) => {
    setImages((cur) => cur.filter((_, i) => i !== idx));
    setPhotoMsg(null);
  };

  const addressErr = address.trim() ? null : 'Укажите адрес передачи';
  const titleErr = title.trim().length >= 3 ? null : 'Название — минимум 3 символа';

  const submit = (status: Status) => {
    if (addressErr) setAddressTouched(true);
    if (titleErr && status !== 'draft') setTitleTouched(true); // черновик можно сохранить и без названия
    if (addressErr || (titleErr && status !== 'draft')) return;  // адрес обязателен и для черновика
    const input: NewListingInput = {
      title: title.trim() || 'Без названия',
      description: description.trim(),
      price: offerType === 'free' ? 0 : price,
      offerType, condition, category, address: address.trim(), status,
      image: images[0], images,
    };
    if (editing && initial) ctx.update(initial.id, input);
    else ctx.add(input);
    setSaved(status);
  };

  return (
    <section className="panel form">
      <div className="card__row"><h2>{editing ? 'Редактирование объявления' : 'Новое объявление'}</h2>
        <span className="tag">Шаг 1 из 1</span></div>

      <label className="field">Название товара или услуги*
        <input value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} onBlur={() => setTitleTouched(true)}
          placeholder="Учебник по физике (Иродов) + методичка ТПУ" aria-invalid={titleTouched && !!titleErr && !!title}
          aria-describedby={titleTouched && titleErr ? 'title-err' : undefined} />
        <small className="muted">{title.length}/80</small>
        {titleTouched && titleErr && title.trim() !== '' && <small id="title-err" className="field__err" role="alert">{titleErr}</small>}
      </label>

      <label className="field">Описание
        <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Состояние, комплектация, почему отдаёте…" />
      </label>

      <div className="form__grid">
        <label className="field">Категория*
          <select value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="field">Адрес передачи*
          <input value={address} maxLength={120} required onChange={(e) => setAddress(e.target.value)} onBlur={() => setAddressTouched(true)}
            placeholder="Например: ул. Вершинина, 33" aria-invalid={addressTouched && !!addressErr}
            aria-describedby={addressTouched && addressErr ? 'address-err' : undefined} />
          {addressTouched && addressErr && <small id="address-err" className="field__err" role="alert">{addressErr}</small>}
        </label>
      </div>

      <fieldset className="field"><legend>Тип предложения</legend>
        <div className="chips">{OFFERS.map(([v, l]) => (
          <label key={v} className={offerType === v ? 'chip-btn is-active' : 'chip-btn'}>
            <input type="radio" name="offer" checked={offerType === v} onChange={() => setOfferType(v)} /> {l}
          </label>))}
        </div>
      </fieldset>

      <div className="form__grid">
        <label className="field">Стоимость (₽)*
          <input type="number" min={0} disabled={offerType === 'free'} value={offerType === 'free' ? 0 : price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
          {offerType === 'free' && <small className="muted">Для «Даром» цена 0 ₽</small>}
        </label>
        <fieldset className="field"><legend>Состояние вещи</legend>
          <div className="chips">{CONDITIONS.map(([v, l]) => (
            <label key={v} className={condition === v ? 'chip-btn is-active' : 'chip-btn'}>
              <input type="radio" name="cond" checked={condition === v} onChange={() => setCondition(v)} /> {l}
            </label>))}
          </div>
        </fieldset>
      </div>

      <div className="field">Фотографии товара
        <div className="photos">
          {images.map((src, n) => (
            <figure className="photos__item" key={n}>
              <img src={src} alt={`Фото ${n + 1}`} />
              {n === 0 && <span className="photos__cover">Обложка</span>}
              <button type="button" className="photos__rm" onClick={() => removePhoto(n)} aria-label={`Удалить фото ${n + 1}`}><Icon name="x" size={14} /></button>
            </figure>
          ))}
          {images.length < MAX_PHOTOS && (
            <label className="photos__add">
              <input type="file" accept="image/*" multiple className="sr-only" onChange={onFiles} disabled={busyPhotos} />
              <Icon name="plus" size={22} />
              <span>{busyPhotos ? 'Обработка…' : 'Добавить фото'}</span>
            </label>
          )}
        </div>
        <small className="muted">{images.length}/{MAX_PHOTOS} · можно выбрать сразу несколько файлов, первое фото станет обложкой</small>
        {photoMsg && <small className="field__err" role="alert">{photoMsg}</small>}
      </div>

      {saved && (
        <div className="ai-ok" role="status">
          <b>{saved === 'draft' ? 'Черновик сохранён' : saved === 'moderation' ? 'Объявление отправлено на модерацию' : 'Изменения сохранены'}</b>
          {saved === 'moderation' && <small>После проверки студсоветом оно появится в каталоге.</small>}
        </div>
      )}

      <div className="form__actions">
        <button className="btn btn--outline" onClick={() => nav(-1)}>Отмена</button>
        {keepStatus && initial ? (
          <button className="btn btn--green" disabled={!!saved} onClick={() => submit(initial.status)}>Сохранить изменения</button>
        ) : (<>
          <button className="btn btn--outline" disabled={!!saved} onClick={() => submit('draft')}>Сохранить черновик</button>
          <button className="btn btn--green" disabled={!!saved} onClick={() => submit('moderation')}>Опубликовать в кампусе</button>
        </>)}
      </div>
    </section>
  );
}
