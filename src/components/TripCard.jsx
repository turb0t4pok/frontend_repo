import Icon from "./Icon.jsx";
import { formatDateShort, formatDuration, formatPrice, formatTime, plural, isPast } from "../utils/format.js";

export default function TripCard({ trip, seatsLeft = null, href, compact = false, onSelect }) {
  const past = isPast(trip.departure);
  const soldOut = seatsLeft === 0;
  const target = href ?? `#/trips/${trip.id}`;
  const label = `${trip.from} — ${trip.to}, ${formatDateShort(trip.departure)} в ${formatTime(trip.departure)}, ${formatPrice(trip.price)}`;

  const content = (
    <>
      <div className="trip-card__main">
        <div className="trip-card__badges">
          <span className="trip-card__date">{formatDateShort(trip.departure)}</span>
          {trip.demo && <span className="badge badge--warning">демо</span>}
          {past && <span className="badge badge--muted">отправлен</span>}
          {soldOut && <span className="badge badge--danger">мест нет</span>}
        </div>

        <div className="trip-card__timeline">
          <div className="trip-card__point">
            <strong>{formatTime(trip.departure)}</strong>
            <span>{trip.from}</span>
          </div>
          <div className="trip-card__track" aria-hidden="true">
            <span className="trip-card__duration">{formatDuration(trip.departure, trip.arrival)}</span>
            <span className="trip-card__line"><i /></span>
            <span className="trip-card__bus"><Icon name="bus" size={14} /> {trip.busModel}</span>
          </div>
          <div className="trip-card__point trip-card__point--right">
            <strong>{formatTime(trip.arrival)}</strong>
            <span>{trip.to}</span>
          </div>
        </div>
      </div>

      <div className="trip-card__aside">
        <span className="trip-card__price">{formatPrice(trip.price)}</span>
        {seatsLeft !== null && !soldOut && (
          <span className={`trip-card__seats ${seatsLeft <= 4 ? "trip-card__seats--low" : ""}`.trim()}>
            {seatsLeft} {plural(seatsLeft, "место", "места", "мест")}
          </span>
        )}
        <span className={`trip-card__cta ${soldOut || past ? "is-disabled" : ""}`.trim()}>
          {soldOut || past ? "Недоступен" : "Выбрать место"} <Icon name="arrowRight" size={16} />
        </span>
      </div>
    </>
  );

  if (compact) {
    return (
      <div className={`trip-card trip-card--compact ${past || soldOut ? "is-disabled" : ""}`.trim()}>
        {content}
      </div>
    );
  }

  if (onSelect) {
    return (
      <button type="button" className={`trip-card ${past || soldOut ? "is-disabled" : ""}`.trim()} onClick={() => onSelect(trip)} aria-label={label} disabled={past || soldOut}>
        {content}
      </button>
    );
  }

  return (
    <a
      className={`trip-card ${past || soldOut ? "is-disabled" : ""}`.trim()}
      href={past || soldOut ? undefined : target}
      aria-disabled={past || soldOut || undefined}
      onClick={(event) => { if (past || soldOut) event.preventDefault(); }}
    >
      {content}
    </a>
  );
}
