# Пятая итерация (кумулятивный архив — содержит все прошлые изменения)

Скопируйте поверх проекта с заменой файлов и УДАЛИТЕ устаревшие файлы:
  src/pages/ProfilePage.tsx
  src/api/sellerContacts.ts
  src/components/MapBlock.tsx   (если ещё не удалён)
Затем `npm run build`.

## Предварительно: VK / Max и плашки верификации (из сообщения)
- Удалены ссылки VK/Max: `components/SellerCard.tsx` (переписан), `api/sellerContacts.ts` (удалён), иконка `external` и стили `.skeleton`, `.btn.is-disabled`.
- Удалены плашки «Проверено AI-модератором ТПУ» и «Корпоративная почта подтверждена»: `pages/ListingPage.tsx`, `components/SellerCard.tsx`, `api/listingDetails.ts` (поля moderation, emailMasked), `styles/listing.css`.

## 1. Страница товара
Изменены: `pages/ListingPage.tsx`, `components/BuyBox.tsx`, `api/listingDetails.ts`, `styles/listing.css`.
Убраны: «Условия передачи и самовывоз» (и поле pickupNote), «Тип сделки», «Условия сделки и безопасность» (DealTerms и стили .terms), кнопка «Забронировать на 24 часа», плашка «Без комиссии». Логика броней (`BookingsContext`, раздел «Заказы и бронирования») не тронута.

## 2. Адрес передачи
Изменены: `types.ts` (dorm → address в Listing / NewListingInput / Booking), `components/CreateListingForm.tsx` (обязательное поле «Адрес передачи», placeholder «Например: ул. Вершинина, 33», сообщение об ошибке), `components/ListingCard.tsx`, `components/Gallery.tsx`, `components/SellerCard.tsx` (адрес на странице товара), `pages/CartPage.tsx`, `components/MyListingsTab.tsx`, `components/OrdersTab.tsx`, `context/BookingsContext.tsx`, `data/mock.ts`.
Новый `utils/migrate.ts` переносит старые данные из localStorage (объявления, корзина, избранное, брони) из dorm в address.

## 3. Состояние: «Новое» / «Б/у»
Новые: `utils/condition.ts` (список, подписи, `normalizeCondition` — любое значение кроме new → used, `conditionMatches` — пусто или оба = любое состояние).
Изменены: `types.ts`, `data/mock.ts` (моки проходят через миграцию), `components/FilterSidebar.tsx` (две опции без пояснений), `components/CreateListingForm.tsx`, `api/listingDetails.ts`, `hooks/useListings.ts`, `api/listings.ts`.

## 4. Фильтр «Общежитие» удалён
Изменены: `types.ts` (Filters.dorms), `components/FilterSidebar.tsx`, `hooks/useListings.ts`, `api/listings.ts`, `pages/CatalogPage.tsx` (параметры ?dorm / ?dorms из адреса убираются), `styles.css`. Фильтры нигде не сохранялись — в localStorage чистить нечего. Адрес в карточке и на странице товара сохранён.

## 5. Удаление чата
Новые: `components/ConfirmDialog.tsx`, `hooks/useDismiss.ts`, `utils/plural.ts`.
Изменены: `context/ChatContext.tsx` (remove: убирает диалог, закрывает открытый чат, помечает связанные уведомления прочитанными, отложенный ответ продавца для удалённого чата не приходит), `pages/ChatsPage.tsx` (меню «⋯» → «Удалить чат» → окно «Удалить / Отмена»), `styles.css`. Счётчики (число диалогов, непрочитанные) считаются из списка, сохранение — в `studobmen.chats`.

## 6. Шапка
Новая страница `pages/MyListingsPage.tsx` (`/my-listings`: «Подать объявление», вкладки «Объявления» и «Заказы и бронирования»; редактирование, снятие с публикации и удаление — как раньше). Изменены: `components/Layout.tsx` (кнопка «Мои объявления» с иконкой-списком, кнопка выхода убрана), `App.tsx` (маршруты /my-listings и /my-listings/new), `components/Icon.tsx` (иконки list, more), ссылки на /profile заменены в `ChatsPage`, `NotificationsPage`, `CreateListingPage`, `CreateListingForm`, `MyListingsTab`, `ListingsContext`, `BookingsContext`, `data/mock.ts`.

## 7. Профиль — всплывающее меню
Новый `components/UserMenu.tsx`: аватар, имя, институт, общежитие; рейтинг, сделки, активные, брони; «Выйти из аккаунта». Закрывается повторным кликом по аватару, кликом вне и Esc. Удалены: `pages/ProfilePage.tsx` (боковое меню, «Обзор», маршрут /profile), стили `.profile*`. `data/mock.ts`: USER_STATS.

## 8. Плашка «TPU ID»
`components/ListingCard.tsx`: тег института удалён, строка продавца занимает всю ширину (`styles.css`).
