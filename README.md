# KVITOK Web

Веб-клиент KVITOK: React 18, Vite, CSS custom properties, hash-роутинг, PWA.

## Запуск

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # dist/
npm run preview   # http://localhost:4173
```

API задаётся через `VITE_API_URL` (`.env.example`). По умолчанию —
`https://hci-10-backend-api-group-2.onrender.com`.

## Страницы

| Маршрут | Экран |
|---|---|
| `#/` | Главная, поиск, популярные направления |
| `#/trips?from&to&date&maxPrice` | Результаты, фильтры, сортировка, свободные места |
| `#/trips/:id` | Схема салона 2+2, выбор места |
| `#/checkout` | Данные пассажира, способ оплаты, подтверждение |
| `#/tickets` | Предстоящие и архив |
| `#/tickets/:id` | QR-билет, печать, возврат |
| `#/login` | Вход/регистрация по e-mail |
| `#/assistant` | AI-помощник (API + MCP tools) |
| `#/help` | Возврат, FAQ, доступность, статус API |
| `#/profile` | Аккаунт, тема, установка PWA, офлайн-кэш |

## Архитектура

```
src/
  api/            клиент REST API, нормализация, fallback/кэш
  components/     UI-компоненты (SearchForm, TripCard, SeatMap, Modal, …)
  context/        Auth, Theme, Toast, Booking
  hooks/          hash-роутер, useAsync, online
  pages/          экраны приложения
  styles/         tokens.css, base.css, app.css (BEM-подобные блоки)
  utils/          форматирование (Europe/Minsk), валидация, ассистент, storage
```

- Токен хранится в `localStorage` (`kvitok.auth`), передаётся как `Bearer`.
- Билеты кэшируются в `localStorage` (`kvitok.cache.tickets`) и в service worker.
- Service worker: network-first для API, cache-first для статики, offline.html.
- PWA: `public/manifest.webmanifest`, иконки 192/512/maskable, shortcuts.

## Качество

```bash
npm run lint      # ESLint 9 (flat config)
npm test          # Vitest + Testing Library, 17 тестов
npm run build
```

Lighthouse (mobile preset): 100 / 100 / 100 / 100 (Performance, Accessibility,
Best Practices, SEO). Отчёт: `../docs/screenshots/lighthouse-web.html`.

## Доступность

- Семантические ориентиры, skip-link, `aria-live` для заказа и загрузки.
- Видимый `:focus-visible`, клавиатурная навигация, focus-trap в модальных окнах.
- Связанные `label`/`input`, `alt` у изображений, заголовки h1–h3.
- Контраст ≥ 4.5:1, тач-цели ≥ 44×44, safe-area-inset, `prefers-reduced-motion`.
- Тёмная тема и `prefers-color-scheme`, адаптив 320–1920 px без горизонтального скролла.

## Скриншоты

`../docs/screenshots/web-*.png` — desktop, tablet, mobile, 320 px, тёмная тема,
Chrome/Edge/Firefox/Safari, Swagger, Lighthouse.
