import { useEffect, useMemo, useState } from "react";
import SearchForm from "../components/SearchForm.jsx";
import TripCard from "../components/TripCard.jsx";
import StatusBanner from "../components/StatusBanner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import { TripListSkeleton } from "../components/Skeleton.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { loadSeats, loadTrips } from "../api/loaders.js";
import { buildUrl, navigate, useDocumentTitle } from "../hooks/useHashRoute.js";
import { dateKey, formatDate, formatDateShort, formatPrice, isPast } from "../utils/format.js";

const SORTS = [
  { value: "departure", label: "По времени" },
  { value: "price", label: "По цене" },
  { value: "duration", label: "По длительности" }
];

function durationMinutes(trip) {
  return (new Date(trip.arrival) - new Date(trip.departure)) / 60000;
}

export default function TripsPage({ route }) {
  const params = route.params;
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const date = params.get("date") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";
  const passengers = params.get("passengers") ?? "1";

  const [sort, setSort] = useState("departure");
  const [dateFilter, setDateFilter] = useState(date);
  const [priceFilter, setPriceFilter] = useState(maxPrice);
  const [seatInfo, setSeatInfo] = useState({});

  useDocumentTitle(from && to ? `${from} — ${to}` : "Поиск рейсов");

  const { data, loading, error, reload } = useAsync(
    ({ signal }) => loadTrips({ from, to, maxPrice }, { signal }),
    [from, to, maxPrice]
  );

  const baseTrips = useMemo(() => {
    return (data?.items ?? [])
      .filter((trip) => trip.status !== "cancelled" && !isPast(trip.departure));
  }, [data]);

  const dateMatched = useMemo(() => {
    if (!dateFilter) return baseTrips;
    return baseTrips.filter((trip) => dateKey(trip.departure) === dateFilter);
  }, [baseTrips, dateFilter]);

  const trips = useMemo(() => {
    const list = dateMatched.filter((trip) => !priceFilter || trip.price <= Number(priceFilter));
    return [...list].sort((a, b) => {
      if (sort === "price") return a.price - b.price;
      if (sort === "duration") return durationMinutes(a) - durationMinutes(b);
      return new Date(a.departure) - new Date(b.departure);
    });
  }, [dateMatched, priceFilter, sort]);

  useEffect(() => {
    if (!trips.length || data?.offline) return undefined;
    let active = true;
    Promise.all(trips.map((trip) => loadSeats(trip.id).then((result) => [trip.id, result.items])))
      .then((pairs) => {
        if (!active) return;
        const next = {};
        pairs.forEach(([id, seats]) => {
          next[id] = seats.filter((seat) => seat.available).length;
        });
        setSeatInfo(next);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [trips, data?.offline]);

  const submit = (values) => navigate(buildUrl("/trips", values));

  const resetFilters = () => {
    setPriceFilter("");
    setDateFilter("");
    navigate(buildUrl("/trips", { from, to }));
  };

  const dateOptions = useMemo(() => {
    const keys = [...new Set(baseTrips.map((trip) => dateKey(trip.departure)))].slice(0, 4);
    return keys;
  }, [baseTrips]);

  return (
    <div className="page page--results">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <a href="#/">Главная</a>
          <Icon name="chevronDown" size={14} className="breadcrumbs__sep" />
          <span aria-current="page">Поиск рейсов</span>
        </nav>

        <div className="page-head">
          <div>
            <span className="eyebrow">Расписание и цены</span>
            <h1>{from && to ? `${from} — ${to}` : "Все рейсы"}</h1>
            <p>
              {dateFilter ? `${formatDate(dateFilter)} · ` : "Ближайшие даты · "}
              {passengers} пасс. · цены за одного пассажира
            </p>
          </div>
          <a href="#/" className="btn btn--ghost btn--sm"><Icon name="arrowLeft" size={16} /> Изменить поиск</a>
        </div>

        <details className="mobile-search" open={!from || !to}>
          <summary><Icon name="search" size={18} /> Параметры поиска</summary>
          <SearchForm compact initial={{ from, to, date, passengers, maxPrice }} onSubmit={submit} submitLabel="Обновить" />
        </details>

        <div className="results-layout">
          <aside className="filters" aria-label="Фильтры">
            <div className="filters__block">
              <h2 className="filters__title"><Icon name="calendar" size={17} /> Дата</h2>
              <div className="chip-row" role="group" aria-label="Фильтр по дате">
                <button type="button" className={`chip ${!dateFilter ? "is-active" : ""}`.trim()} onClick={() => setDateFilter("")}>Все даты</button>
                {dateOptions.map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={`chip ${dateFilter === key ? "is-active" : ""}`.trim()}
                    onClick={() => setDateFilter(key)}
                  >
                    {formatDateShort(`${key}T12:00:00`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="filters__block">
              <label className="filters__title" htmlFor="price-filter"><Icon name="filter" size={17} /> Цена до, BYN</label>
              <input
                id="price-filter"
                className="input"
                type="number"
                min="1"
                step="0.5"
                placeholder="Любая"
                value={priceFilter}
                onChange={(event) => setPriceFilter(event.target.value)}
              />
              {priceFilter && <p className="filters__hint">Показываем рейсы до {formatPrice(priceFilter)}</p>}
            </div>

            <div className="filters__block">
              <label className="filters__title" htmlFor="sort-filter"><Icon name="filter" size={17} /> Сортировка</label>
              <select id="sort-filter" className="input" value={sort} onChange={(event) => setSort(event.target.value)}>
                {SORTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>

            <button type="button" className="btn btn--ghost btn--sm filters__reset" onClick={resetFilters}>
              <Icon name="refresh" size={16} /> Сбросить фильтры
            </button>

            <div className="filters__note">
              <Icon name="info" size={16} />
              <span>Данные о свободных местах обновляются при открытии рейса.</span>
            </div>
          </aside>

          <section className="results" aria-labelledby="results-title">
            <div className="results__bar">
              <h2 id="results-title">
                {loading ? "Ищем рейсы…" : `${trips.length} ${trips.length === 1 ? "рейс" : trips.length < 5 ? "рейса" : "рейсов"}`}
              </h2>
              <span className="muted">{dateFilter ? formatDate(dateFilter) : "все даты"}</span>
            </div>

            {data?.offline && (
              <StatusBanner tone="warning" title="Офлайн-режим" icon="wifiOff" action={<button type="button" className="btn btn--sm btn--ghost" onClick={reload}>Обновить</button>}>
                Показаны сохранённые демонстрационные рейсы. Проверьте подключение к сети.
              </StatusBanner>
            )}
            {error && !data?.offline && (
              <StatusBanner tone="danger" title="Ошибка загрузки" action={<button type="button" className="btn btn--sm btn--ghost" onClick={reload}>Повторить</button>}>
                {error.message}
              </StatusBanner>
            )}

            {loading ? (
              <TripListSkeleton count={3} />
            ) : trips.length ? (
              <div className="trip-list">
                {trips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} seatsLeft={data?.offline ? null : seatInfo[trip.id] ?? null} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon="bus"
                title={dateFilter ? "На эту дату рейсов нет" : "Рейсы не найдены"}
                action={(
                  <div className="empty-state__actions">
                    {dateFilter && <button type="button" className="btn btn--primary" onClick={() => setDateFilter("")}>Показать все даты</button>}
                    <button type="button" className="btn btn--ghost" onClick={resetFilters}>Сбросить фильтры</button>
                  </div>
                )}
              >
                Попробуйте изменить дату, цену или направление. Если рейс только появился в расписании, обновите страницу.
              </EmptyState>
            )}

            {!loading && trips.length > 0 && (
              <div className="results__help">
                <Icon name="sparkles" size={18} />
                <p>Не получается выбрать? <a href="#/assistant">Спросите AI-помощника</a> — он подберёт рейс по цене и времени.</p>
              </div>
            )}

            {!loading && trips.length < 3 && (
              <div className="results__suggest">
                <div className="results__suggest-head">
                  <h3>Другие направления</h3>
                  <a href="#/" className="link-more">Все рейсы <Icon name="arrowRight" size={15} /></a>
                </div>
                <div className="popular-grid">
                  {[["Мінск", "Брэст", 25], ["Мінск", "Гродна", 22.8], ["Мінск", "Гомель", 28.5]].map(([cityFrom, cityTo, price]) => (
                    <a key={`${cityFrom}-${cityTo}`} className="popular-card" href={buildUrl("/trips", { from: cityFrom, to: cityTo, date: dateFilter || date })}>
                      <span className="popular-card__route">{cityFrom} <Icon name="arrowRight" size={15} /> {cityTo}</span>
                      <span className="popular-card__price">от {formatPrice(price)}</span>
                      <span className="popular-card__arrow"><Icon name="arrowRight" size={17} /></span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
