import { useMemo, useState } from "react";
import { useAsync } from "../hooks/useAsync.js";
import { findTrip, loadTickets, loadTripCatalog } from "../api/loaders.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useDocumentTitle } from "../hooks/useHashRoute.js";
import StatusBanner from "../components/StatusBanner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import { TripListSkeleton } from "../components/Skeleton.jsx";
import { formatDate, formatDuration, formatPrice, formatTime, statusLabel, statusTone } from "../utils/format.js";

export default function TicketsPage() {
  useDocumentTitle("Мои билеты");
  const { token, isAuthenticated, checking } = useAuth();
  const [tab, setTab] = useState("active");

  const { data, loading, error, reload } = useAsync(async ({ signal }) => {
    const [ticketResult, catalog] = await Promise.all([
      loadTickets(token, { signal }),
      loadTripCatalog({ signal })
    ]);
    return {
      tickets: ticketResult.items.map((ticket) => ({ ...ticket, trip: findTrip(catalog.items, ticket.tripId) })),
      cached: Boolean(ticketResult.cached),
      savedAt: ticketResult.savedAt,
      offline: catalog.offline,
      error: ticketResult.error
    };
  }, [token], { enabled: Boolean(token) });

  const tickets = data?.tickets ?? [];
  const active = useMemo(() => tickets.filter((ticket) => ["active", "valid"].includes(String(ticket.status).toLowerCase())), [tickets]);
  const archive = useMemo(() => tickets.filter((ticket) => !["active", "valid"].includes(String(ticket.status).toLowerCase())), [tickets]);
  const shown = [...(tab === "active" ? active : archive)].sort((a, b) => new Date(b.trip?.departure ?? 0) - new Date(a.trip?.departure ?? 0));

  if (checking) {
    return (
      <div className="page">
        <div className="container">
          <div className="skeleton skeleton--title" />
          <TripListSkeleton count={2} />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <EmptyState
            icon="ticket"
            title="Билеты в одном месте"
            action={<a href={`#/login?next=${encodeURIComponent("/tickets")}`} className="btn btn--primary btn--lg">Войти по e-mail</a>}
          >
            Войдите в аккаунт, чтобы увидеть купленные билеты, открыть QR-код и оформить возврат.
          </EmptyState>
          <div className="guest-benefits">
            <div><Icon name="wifiOff" size={20} /><strong>Офлайн-доступ</strong><span>Билет и QR сохраняются на устройстве</span></div>
            <div><Icon name="shield" size={20} /><strong>Привязка к аккаунту</strong><span>Не потеряется при смене телефона</span></div>
            <div><Icon name="refund" size={20} /><strong>Возврат онлайн</strong><span>Сумма и удержание — до подтверждения</span></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page--tickets">
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">Личный кабинет</span>
            <h1>Мои билеты</h1>
            <p>{active.length ? `${active.length} ${active.length === 1 ? "предстоящая поездка" : "предстоящие поездки"}` : "Предстоящих поездок пока нет"}</p>
          </div>
          <a href="#/" className="btn btn--primary btn--sm"><Icon name="search" size={16} /> Купить билет</a>
        </div>

        {data?.offline && (
          <StatusBanner tone="warning" title="Офлайн-режим" icon="wifiOff" action={<button type="button" className="btn btn--sm btn--ghost" onClick={reload}>Обновить</button>}>
            Показаны сохранённые билеты. Оплата и возврат временно недоступны.
          </StatusBanner>
        )}
        {error && (
          <StatusBanner tone="danger" title="Не удалось обновить билеты" action={<button type="button" className="btn btn--sm btn--ghost" onClick={reload}>Повторить</button>}>
            {error.message}
          </StatusBanner>
        )}

        <div className="tabs" role="tablist" aria-label="Билеты">
          <button type="button" role="tab" aria-selected={tab === "active"} className={`tabs__item ${tab === "active" ? "is-active" : ""}`.trim()} onClick={() => setTab("active")}>
            Предстоящие <span>{active.length}</span>
          </button>
          <button type="button" role="tab" aria-selected={tab === "archive"} className={`tabs__item ${tab === "archive" ? "is-active" : ""}`.trim()} onClick={() => setTab("archive")}>
            Архив <span>{archive.length}</span>
          </button>
        </div>

        {loading ? (
          <TripListSkeleton count={2} />
        ) : shown.length ? (
          <div className="ticket-list">
            {shown.map((ticket) => {
              const trip = ticket.trip;
              const tone = statusTone(ticket.status);
              return (
                <a className="ticket-row" key={ticket.id} href={`#/tickets/${ticket.id}`} aria-label={`Билет ${ticket.qr} на ${trip?.from ?? ""} — ${trip?.to ?? ""}`}>
                  <div className="ticket-row__date">
                    <strong>{trip ? formatDate(trip.departure).split(" ")[0] : "—"}</strong>
                    <span>{trip ? formatDate(trip.departure).split(" ").slice(1).join(" ") : ""}</span>
                  </div>
                  <div className="ticket-row__main">
                    <div className="ticket-row__top">
                      <h2>{trip?.from ?? "Маршрут"} <Icon name="arrowRight" size={16} /> {trip?.to ?? "—"}</h2>
                      <span className={`badge badge--${tone}`}>{statusLabel(ticket.status)}</span>
                    </div>
                    <p>{trip ? `${formatTime(trip.departure)} → ${formatTime(trip.arrival)} · ${formatDuration(trip.departure, trip.arrival)}` : "Детали рейса недоступны"}</p>
                    <div className="ticket-row__meta">
                      <span><Icon name="seat" size={15} /> Место {ticket.seatNumber ?? "—"}</span>
                      <span><Icon name="bus" size={15} /> {trip?.busModel ?? "Автобус"}</span>
                      <span><Icon name="qr" size={15} /> {ticket.qr}</span>
                    </div>
                  </div>
                  <div className="ticket-row__aside">
                    <strong>{formatPrice(trip?.price)}</strong>
                    <span className="ticket-row__open"><Icon name="arrowRight" size={17} /></span>
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon="ticket"
            title={tab === "active" ? "Пока нет предстоящих поездок" : "Архив пуст"}
            action={<a href="#/" className="btn btn--primary">Найти рейс</a>}
          >
            {tab === "active"
              ? "Выберите направление и дату — билет появится здесь сразу после оплаты."
              : "Возвращённые и использованные билеты будут храниться в архиве."}
          </EmptyState>
        )}

        <div className="tickets-sync">
          <Icon name="refresh" size={17} />
          <span>
            {data?.savedAt
              ? `Последняя синхронизация: ${formatDate(data.savedAt)} в ${formatTime(data.savedAt)}`
              : "Данные синхронизируются с сервером KVITOK"}
          </span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={reload} disabled={loading}>
            <Icon name="refresh" size={15} /> Обновить
          </button>
        </div>
      </div>
    </div>
  );
}
