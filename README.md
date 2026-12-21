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

## AI-помощник и демо-оплата

- `#/assistant` подключается к OpenAI-совместимой LLM (Chat Completions + function
  calling: `search_trips`, `get_trip_info`, `get_seat_map`, `get_my_tickets`,
  `get_refund_quote`, `get_refund_rules`). URL, модель и ключ задаются в настройках
  чата или через `VITE_AI_API_URL`, `VITE_AI_API_KEY`, `VITE_AI_MODEL`.
- В настройках есть пресеты провайдеров (DeepSeek, OpenAI, OpenRouter, Ollama) и
  кнопка «Проверить подключение». Для DeepSeek: URL `https://api.deepseek.com`,
  модель `deepseek-chat` (сохранённые старые настройки с `gpt-4o-mini` и
  `deepseek-reasoner` автоматически исправляются на `deepseek-chat`).
- Без настроенной модели (или при ошибке/таймауте LLM) помощник отвечает встроенным
  движком на правилах и данных API; текст ошибки показывается в чате. Ключ хранится
  только в `localStorage` браузера; для продакшена используйте серверный прокси.
- Если API недоступен или демо-рейс отсутствует на сервере (404/422/5xx/сеть),
  демо-оплата создаёт билет локально (`kvitok.localTickets`). Локальные билеты
  подмешиваются к серверным, открываются офлайн и поддерживают возврат по правилам.
  При недоступном API вход также создаёт локальную демо-сессию (`local-…`).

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
| `#/assistant` | AI-помощник (LLM + function calling / правила + API) |
| `#/help` | Возврат, FAQ, доступность, статус API |
| `#/profile` | Аккаунт, тема, установка PWA, офлайн-кэш |

## Архитектура

```
src/
  api/            клиент REST API, AI-помощник, локальные демо-билеты, fallback/кэш
  components/     UI-компоненты (SearchForm, TripCard, SeatMap, Modal, …)
  context/        Auth, Theme, Toast, Booking
  hooks/          hash-роутер, useAsync, online
  pages/          экраны приложения
  styles/         tokens.css, base.css, app.css (BEM-подобные блоки)
  utils/          форматирование (Europe/Minsk), валидация, ассистент, storage
```

- Токен хранится в `localStorage` (`kvitok.auth`), передаётся как `Bearer`.
- Билеты кэшируются в `localStorage` (`kvitok.cache.tickets`) и в service worker;
  локальные демо-билеты — в `kvitok.localTickets`.
- Настройки LLM хранятся в `localStorage` (`kvitok.aiConfig`).
- Service worker: network-first для API, cache-first для статики, offline.html.
- PWA: `public/manifest.webmanifest`, иконки 192/512/maskable, shortcuts.

## Качество

```bash
npm run lint      # ESLint 9 (flat config)
npm test          # Vitest + Testing Library, 28 тестов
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
Chrome/Edge/Firefox/Safari, Swagger, Lighthouse
