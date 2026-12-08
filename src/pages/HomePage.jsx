import SearchForm from "../components/SearchForm.jsx";
import TripCard from "../components/TripCard.jsx";
import Icon from "../components/Icon.jsx";
import StatusBanner from "../components/StatusBanner.jsx";
import { TripListSkeleton } from "../components/Skeleton.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { loadTrips } from "../api/loaders.js";
import { buildUrl, navigate, useDocumentTitle } from "../hooks/useHashRoute.js";
import { addDaysKey, isPast, formatPrice } from "../utils/format.js";

const POPULAR = [
  { from: "Мінск", to: "Віцебск", price: 31 },
  { from: "Мінск", to: "Брэст", price: 25 },
  { from: "Мінск", to: "Гродна", price: 22.8 },
  { from: "Мінск", to: "Гомель", price: 28.5 }
];

const FEATURES = [
  {
    icon: "shield",
    title: "Безопасная оплата",
    text: "Оплата картой или ЕРИП. В демо-режиме деньги не списываются — можно пройти весь сценарий."
  },
  {
    icon: "seat",
    title: "Выбор места",
    text: "Интерактивная схема салона: видно свободные места, цену и тип автобуса до оплаты."
  },
  {
    icon: "qr",
    title: "QR-билет в телефоне",
    text: "Билет сохраняется на устройстве и открывается без интернета. QR работает на входе."
  },
  {
    icon: "refund",
    title: "Возврат по правилам",
    text: "Показываем процент и сумму до подтверждения: 100% за 24 часа, 50% за 3–24 часа."
  }
];

export default function HomePage() {
  useDocumentTitle("Автобусные билеты онлайн");
  const { data, loading, error } = useAsync(({ signal }) => loadTrips({}, { signal }), []);

  const trips = (data?.items ?? [])
    .filter((trip) => trip.status !== "cancelled" && !isPast(trip.departure))
    .sort((a, b) => new Date(a.departure) - new Date(b.departure))
    .slice(0, 3);

  const submit = (values) => navigate(buildUrl("/trips", values));

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="eyebrow"><Icon name="sparkles" size={15} /> Билеты без очередей</span>
            <h1 id="hero-title">Автобусные билеты <span>по всей Беларуси</span></h1>
            <p className="hero__lead">
              Найдите рейс, выберите место и получите QR-билет на телефон. Всё — за пару минут, без кассы и бумажных очередей.
            </p>
            <ul className="hero__points">
              <li><Icon name="check" size={17} /> Онлайн-оплата и возврат</li>
              <li><Icon name="check" size={17} /> Билет работает офлайн</li>
              <li><Icon name="check" size={17} /> Поддержка и AI-помощник</li>
            </ul>
          </div>

          <div className="hero__visual">
            <picture>
              <source type="image/avif" srcSet="./images/hero-640.avif 640w, ./images/hero-1280.avif 1280w" sizes="(max-width: 900px) 90vw, 560px" />
              <source type="image/webp" srcSet="./images/hero-640.webp 640w, ./images/hero-1280.webp 1280w" sizes="(max-width: 900px) 90vw, 560px" />
              <img
                src="./images/hero-1280.png"
                srcSet="./images/hero-640.png 640w, ./images/hero-1280.png 1280w"
                sizes="(max-width: 900px) 90vw, 560px"
                width="640"
                height="400"
                alt="Электронный билет KVITOK на маршрут Мінск — Віцебск и схема маршрута"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
            <div className="hero__float hero__float--price">
              <span>от</span>
              <strong>22,80 BYN</strong>
              <span>по Беларуси</span>
            </div>
          </div>
        </div>

        <div className="container">
          <SearchForm onSubmit={submit} initial={{ date: addDaysKey(0) }} />
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="popular-title">
        <div className="container">
          <div className="section__head">
            <div>
              <span className="eyebrow">Популярные направления</span>
              <h2 id="popular-title">Куда едем?</h2>
            </div>
            <a href="#/trips" className="link-more">Все рейсы <Icon name="arrowRight" size={16} /></a>
          </div>
          <div className="popular-grid">
            {POPULAR.map((route) => (
              <a
                key={`${route.from}-${route.to}`}
                className="popular-card"
                href={buildUrl("/trips", { from: route.from, to: route.to, date: addDaysKey(0) })}
              >
                <span className="popular-card__route">{route.from} <Icon name="arrowRight" size={16} /> {route.to}</span>
                <span className="popular-card__price">от {formatPrice(route.price)}</span>
                <span className="popular-card__arrow"><Icon name="arrowRight" size={18} /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="nearest-title">
        <div className="container">
          <div className="section__head">
            <div>
              <span className="eyebrow">Ближайшие отправления</span>
              <h2 id="nearest-title">Ближайшие рейсы</h2>
            </div>
            <a href={buildUrl("/trips", { date: addDaysKey(0) })} className="link-more">Смотреть все <Icon name="arrowRight" size={16} /></a>
          </div>

          {data?.offline && (
            <StatusBanner tone="warning" title="Сервер недоступен" icon="wifiOff">
              Показаны демонстрационные рейсы из кэша. Как только связь восстановится, данные обновятся автоматически.
            </StatusBanner>
          )}
          {error && !data?.offline && (
            <StatusBanner tone="danger" title="Не удалось загрузить рейсы">
              {error.message}. Попробуйте обновить страницу.
            </StatusBanner>
          )}

          {loading ? (
            <TripListSkeleton count={2} />
          ) : (
            <div className="trip-list">
              {trips.map((trip) => <TripCard key={trip.id} trip={trip} />)}
              {!trips.length && !loading && (
                <p className="muted">Ближайших рейсов пока нет. Попробуйте выбрать другую дату.</p>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="section section--surface" aria-labelledby="features-title">
        <div className="container">
          <div className="section__head section__head--center">
            <span className="eyebrow">Почему KVITOK</span>
            <h2 id="features-title">Покупка билета, к которой не нужно привыкать</h2>
          </div>
          <div className="feature-grid">
            {FEATURES.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <span className="feature-card__icon"><Icon name={feature.icon} size={24} /></span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="steps-title">
        <div className="container">
          <div className="steps-layout">
            <div>
              <span className="eyebrow">Как это работает</span>
              <h2 id="steps-title">Три шага до поездки</h2>
              <ol className="steps">
                <li>
                  <span className="steps__num">01</span>
                  <div><strong>Найдите рейс</strong><p>Укажите города и дату — покажем время, автобус и цену.</p></div>
                </li>
                <li>
                  <span className="steps__num">02</span>
                  <div><strong>Выберите место</strong><p>Схема салона показывает свободные и занятые места.</p></div>
                </li>
                <li>
                  <span className="steps__num">03</span>
                  <div><strong>Оплатите и покажите QR</strong><p>Билет придёт на устройство и будет доступен офлайн.</p></div>
                </li>
              </ol>
            </div>
            <aside className="assistant-teaser">
              <span className="assistant-teaser__icon"><Icon name="sparkles" size={26} /></span>
              <h3>Не знаете, с чего начать?</h3>
              <p>Спросите AI-помощника: «Найди рейс Мінск — Брэст до 30 BYN». Он использует те же API и MCP-инструменты, что и приложение.</p>
              <a href="#/assistant" className="btn btn--dark">Открыть помощника <Icon name="arrowRight" size={17} /></a>
              <small>Работает на правилах и реальных данных API · без передачи персональных данных</small>
            </aside>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>Готовы к поездке?</h2>
              <p>Ближайшие рейсы уже в продаже. Выберите место и оформите билет за пару минут.</p>
            </div>
            <a href={buildUrl("/trips", { from: "Мінск", to: "Віцебск", date: addDaysKey(0) })} className="btn btn--primary btn--lg">
              Найти билет <Icon name="arrowRight" size={19} />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
