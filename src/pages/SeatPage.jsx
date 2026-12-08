import { useState } from "react";
import SeatMap from "../components/SeatMap.jsx";
import StatusBanner from "../components/StatusBanner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import { PageSkeleton } from "../components/Skeleton.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { findTrip, loadSeats, loadTripCatalog } from "../api/loaders.js";
import { useBooking } from "../context/BookingContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { navigate, useDocumentTitle } from "../hooks/useHashRoute.js";
import { formatDate, formatDuration, formatPrice, formatTime, plural } from "../utils/format.js";

export default function SeatPage({ route }) {
  const tripId = Number(route.path.split("/")[2]);
  const { setBooking } = useBooking();
  const { isAuthenticated, user } = useAuth();
  const [selected, setSelected] = useState(null);

  const { data, loading, error, reload } = useAsync(async ({ signal }) => {
    const [catalog, seatResult] = await Promise.all([
      loadTripCatalog({ signal }),
      loadSeats(tripId, { signal })
    ]);
    return {
      trip: findTrip(catalog.items, tripId),
      seats: seatResult.items,
      offline: catalog.offline || seatResult.offline
    };
  }, [tripId]);

  useDocumentTitle(data?.trip ? `${data.trip.from} — ${data.trip.to}` : "Выбор места");

  if (loading) return <PageSkeleton />;

  if (!data?.trip) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState icon="bus" title="Рейс не найден" action={<a href="#/trips" className="btn btn--primary">К поиску рейсов</a>}>
            Возможно, рейс уже отправился или расписание обновилось. Вернитесь к списку и выберите другой рейс.
          </EmptyState>
          {error && <StatusBanner tone="danger">{error.message}</StatusBanner>}
        </div>
      </div>
    );
  }

  const { trip, seats, offline } = data;
  const freeSeats = seats.filter((seat) => seat.available);
  const total = trip.price;

  const continueBooking = () => {
    if (!selected) return;
    setBooking({
      tripId: trip.id,
      trip: {
        id: trip.id,
        from: trip.from,
        to: trip.to,
        departure: trip.departure,
        arrival: trip.arrival,
        busModel: trip.busModel,
        busNumber: trip.busNumber,
        price: trip.price
      },
      seat: selected,
      createdAt: new Date().toISOString()
    });
    if (!isAuthenticated) {
      navigate(`/login?next=${encodeURIComponent("/checkout")}`);
      return;
    }
    navigate("/checkout");
  };

  return (
    <div className="page page--seat">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <a href="#/">Главная</a>
          <Icon name="chevronDown" size={14} className="breadcrumbs__sep" />
          <a href={`#/trips?from=${encodeURIComponent(trip.from)}&to=${encodeURIComponent(trip.to)}`}>Рейсы</a>
          <Icon name="chevronDown" size={14} className="breadcrumbs__sep" />
          <span aria-current="page">Выбор места</span>
        </nav>

        <div className="page-head page-head--seat">
          <div>
            <span className="eyebrow">Шаг 2 из 3</span>
            <h1>{trip.from} — {trip.to}</h1>
            <p>{formatDate(trip.departure)} · {formatTime(trip.departure)} → {formatTime(trip.arrival)} · {trip.busModel}</p>
          </div>
          <a href={`#/trips?from=${encodeURIComponent(trip.from)}&to=${encodeURIComponent(trip.to)}`} className="btn btn--ghost btn--sm">
            <Icon name="arrowLeft" size={16} /> Другие рейсы
          </a>
        </div>

        {offline && (
          <StatusBanner tone="warning" title="Демо-схема мест" icon="wifiOff" action={<button type="button" className="btn btn--sm btn--ghost" onClick={reload}>Повторить</button>}>
            Сервер недоступен, показана локальная схема. Проверьте места после восстановления связи.
          </StatusBanner>
        )}

        <div className="seat-layout">
          <section className="seat-panel card" aria-labelledby="seat-title">
            <div className="seat-panel__head">
              <div>
                <h2 id="seat-title">Выберите место</h2>
                <p className="muted">{freeSeats.length} {plural(freeSeats.length, "свободное место", "свободных места", "свободных мест")} из {seats.length}</p>
              </div>
              <span className="bus-chip"><Icon name="bus" size={16} /> {trip.busNumber || trip.busModel}</span>
            </div>

            <SeatMap seats={seats} selectedId={selected?.id} onSelect={setSelected} disabled={!freeSeats.length} />

            <div className="seat-panel__foot">
              <span><Icon name="info" size={16} /> Место закрепляется на 15 минут после начала оформления.</span>
              <span>Схема: 2 + 2, 16 мест</span>
            </div>
          </section>

          <aside className="booking-summary card" aria-labelledby="summary-title">
            <h2 id="summary-title">Ваш заказ</h2>
            <div className="booking-summary__route">
              <div>
                <span>{formatTime(trip.departure)}</span>
                <strong>{trip.from}</strong>
              </div>
              <span className="booking-summary__line"><Icon name="bus" size={16} /></span>
              <div className="booking-summary__right">
                <span>{formatTime(trip.arrival)}</span>
                <strong>{trip.to}</strong>
              </div>
            </div>

            <dl className="summary-list">
              <div><dt>Дата</dt><dd>{formatDate(trip.departure)}</dd></div>
              <div><dt>В пути</dt><dd>{formatDuration(trip.departure, trip.arrival)}</dd></div>
              <div><dt>Автобус</dt><dd>{trip.busModel}</dd></div>
              <div><dt>Место</dt><dd>{selected ? `№ ${selected.number}` : "не выбрано"}</dd></div>
              <div><dt>Пассажир</dt><dd>{user?.name ?? "гость"}</dd></div>
            </dl>

            <div className="summary-total">
              <span>Итого</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button
              type="button"
              className="btn btn--primary btn--lg btn--block"
              onClick={continueBooking}
              disabled={!selected}
            >
              {isAuthenticated ? "Перейти к оплате" : "Войти и продолжить"}
              <Icon name="arrowRight" size={18} />
            </button>
            {!selected && <p className="booking-summary__hint">Сначала выберите свободное место на схеме.</p>}
            {!isAuthenticated && <p className="booking-summary__hint">Вход нужен, чтобы привязать билет к аккаунту.</p>}
          </aside>
        </div>
      </div>
    </div>
  );
}
