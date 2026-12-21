import { useEffect, useState } from "react";
import { useAsync } from "../hooks/useAsync.js";
import { loadTickets, loadTripCatalog, findTrip } from "../api/loaders.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import * as api from "../api/kvitok.js";
import { isLocalTicket, localRefundQuote, refundLocalTicket } from "../api/local.js";
import { cacheSet } from "../utils/storage.js";
import StatusBanner from "../components/StatusBanner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import TicketQr from "../components/TicketQr.jsx";
import Modal from "../components/Modal.jsx";
import Icon from "../components/Icon.jsx";
import { PageSkeleton } from "../components/Skeleton.jsx";
import { navigate, useDocumentTitle } from "../hooks/useHashRoute.js";
import { formatDate, formatDuration, formatPrice, formatTime, statusLabel, statusTone } from "../utils/format.js";

export default function TicketPage({ route }) {
  const ticketId = route.path.split("/")[2];
  const isNew = route.params.get("new") === "1";
  const { token, isAuthenticated, checking } = useAuth();
  const { push } = useToast();
  const [refundOpen, setRefundOpen] = useState(false);
  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState("");
  const [refunding, setRefunding] = useState(false);

  const { data, loading, error, setData } = useAsync(async ({ signal }) => {
    const [ticketResult, catalog] = await Promise.all([
      loadTickets(token, { signal }),
      loadTripCatalog({ signal })
    ]);
    return {
      tickets: ticketResult.items,
      trips: catalog.items,
      cached: Boolean(ticketResult.cached),
      savedAt: ticketResult.savedAt,
      offline: catalog.offline
    };
  }, [token], { enabled: Boolean(token) });

  const ticket = data?.tickets?.find((item) => String(item.id) === String(ticketId)) ??
    (ticketId === "latest" ? data?.tickets?.[0] : null);
  const trip = ticket && data ? (findTrip(data.trips, ticket.tripId) ?? ticket.trip ?? null) : null;

  useDocumentTitle(ticket ? `Билет ${ticket.qr}` : "Билет");

  useEffect(() => {
    if (!checking && !isAuthenticated) {
      navigate(`/login?next=${encodeURIComponent(route.raw)}`);
    }
  }, [checking, isAuthenticated, route.raw]);

  const openRefund = async () => {
    setRefundOpen(true);
    setQuote(null);
    setQuoteError("");
    try {
      const result = isLocalTicket(ticket)
        ? localRefundQuote(ticket)
        : await api.getRefundQuote(ticket.id, token);
      setQuote(result);
    } catch (requestError) {
      setQuoteError(requestError.message);
    }
  };

  const confirmRefund = async () => {
    setRefunding(true);
    try {
      if (isLocalTicket(ticket)) {
        refundLocalTicket(ticket.id);
      } else {
        await api.refundTicket(ticket.id, token);
      }
      const updated = data.tickets.map((item) => item.id === ticket.id ? { ...item, status: "refunded" } : item);
      setData((current) => ({ ...current, tickets: updated }));
      cacheSet("tickets", updated);
      push("Возврат оформлен. Деньги вернутся по правилам перевозчика", "success");
      setRefundOpen(false);
    } catch (requestError) {
      setQuoteError(requestError.message);
    } finally {
      setRefunding(false);
    }
  };

  if (checking || loading) return <PageSkeleton />;

  if (!isAuthenticated) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState icon="lock" title="Войдите, чтобы открыть билет" action={<a href={`#/login?next=${encodeURIComponent(route.raw)}`} className="btn btn--primary">Войти</a>}>
            Билеты привязаны к аккаунту. Войдите по e-mail, который указывали при покупке.
          </EmptyState>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState icon="ticket" title="Билет не найден" action={<a href="#/tickets" className="btn btn--primary">Все билеты</a>}>
            {error?.message ?? "Возможно, билет был возвращён или ссылка устарела."}
          </EmptyState>
        </div>
      </div>
    );
  }

  const tone = statusTone(ticket.status);
  const active = ["active", "valid"].includes(String(ticket.status).toLowerCase());

  return (
    <div className="page page--ticket">
      <div className="container container--narrow">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <a href="#/">Главная</a>
          <Icon name="chevronDown" size={14} className="breadcrumbs__sep" />
          <a href="#/tickets">Мои билеты</a>
          <Icon name="chevronDown" size={14} className="breadcrumbs__sep" />
          <span aria-current="page">Билет</span>
        </nav>

        {isNew && active && (
          <StatusBanner tone="success" title="Билет оформлен и сохранён">
            Покажите QR-код при посадке. Билет доступен в разделе «Мои билеты» и открывается без интернета.
          </StatusBanner>
        )}
        {data?.cached && (
          <StatusBanner tone="warning" title="Данные из кэша" icon="wifiOff">
            Нет связи с сервером. Показана последняя сохранённая версия билета{data.savedAt ? ` от ${formatDate(data.savedAt)} ${formatTime(data.savedAt)}` : ""}.
          </StatusBanner>
        )}
        {!active && (
          <StatusBanner tone={tone === "muted" ? "info" : "warning"} title={`Статус билета: ${statusLabel(ticket.status)}`}>
            QR-код недействителен. Если это ошибка, обратитесь в поддержку.
          </StatusBanner>
        )}

        <article className={`ticket ${active ? "" : "ticket--inactive"}`.trim()} aria-labelledby="ticket-title">
          <div className="ticket__visual">
            <div className="ticket__brand">
              <span className="ticket__logo">KVITOK</span>
              <span className={`badge badge--${tone}`}>{statusLabel(ticket.status)}</span>
            </div>
            {active ? (
              <TicketQr value={ticket.qr} size={180} />
            ) : (
              <div className="ticket__qr-disabled"><Icon name="qr" size={64} /><span>QR недоступен</span></div>
            )}
            <code className="ticket__code">{ticket.qr}</code>
            <span className="ticket__hint">Покажите код контролёру при посадке</span>
          </div>

          <div className="ticket__divider" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /></div>

          <div className="ticket__body">
            <div className="ticket__head">
              <div>
                <span className="eyebrow">Электронный билет</span>
                <h1 id="ticket-title">{trip?.from ?? "Маршрут"} — {trip?.to ?? "рейс"}</h1>
              </div>
              <strong className="ticket__price">{formatPrice(trip?.price)}</strong>
            </div>

            <div className="ticket__route">
              <div><span>{trip ? formatTime(trip.departure) : "—"}</span><strong>{trip?.from ?? "—"}</strong><small>{trip ? formatDate(trip.departure) : ""}</small></div>
              <div className="ticket__route-line"><Icon name="bus" size={18} /><small>{trip ? formatDuration(trip.departure, trip.arrival) : ""}</small></div>
              <div className="ticket__route-end"><span>{trip ? formatTime(trip.arrival) : "—"}</span><strong>{trip?.to ?? "—"}</strong><small>{trip ? formatDate(trip.arrival) : ""}</small></div>
            </div>

            <dl className="ticket__meta">
              <div><dt>Место</dt><dd>№ {ticket.seatNumber ?? "—"}</dd></div>
              <div><dt>Автобус</dt><dd>{trip?.busModel ?? "—"}</dd></div>
              <div><dt>Номер</dt><dd>{trip?.busNumber ?? "—"}</dd></div>
              <div><dt>Билет</dt><dd>#{ticket.id}</dd></div>
              <div><dt>Заказ</dt><dd>#{ticket.orderId ?? "—"}</dd></div>
              <div><dt>Пассажир</dt><dd>{data.tickets.length ? "Вы" : "—"}</dd></div>
            </dl>

            <div className="ticket__actions">
              <button type="button" className="btn btn--dark" onClick={() => window.print()}>
                <Icon name="print" size={17} /> Печать / PDF
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(ticket.qr);
                    push("Номер билета скопирован", "success");
                  } catch {
                    push("Не удалось скопировать номер", "danger");
                  }
                }}
              >
                <Icon name="copy" size={17} /> Копировать код
              </button>
              {active && (
                <button type="button" className="btn btn--ghost btn--danger-text" onClick={openRefund}>
                  <Icon name="refund" size={17} /> Вернуть билет
                </button>
              )}
            </div>

            <p className="ticket__note">
              <Icon name="shield" size={16} /> Билет действителен только на указанные рейс, дату и место. При посадке возможна проверка документа.
            </p>
          </div>
        </article>

        <div className="ticket-help">
          <Icon name="info" size={18} />
          <p>Нужно изменить поездку? <a href="#/help">Правила возврата</a> или <a href="#/assistant">спросите AI-помощника</a>.</p>
          <a href="#/tickets" className="link-more">Все билеты <Icon name="arrowRight" size={16} /></a>
        </div>
      </div>

      <Modal
        open={refundOpen}
        title={`Возврат билета #${ticket.id}`}
        onClose={() => setRefundOpen(false)}
        footer={(
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setRefundOpen(false)}>Отмена</button>
            <button type="button" className="btn btn--danger" disabled={!quote || refunding} onClick={confirmRefund}>
              {refunding ? "Оформляем…" : "Подтвердить возврат"}
            </button>
          </>
        )}
      >
        {quoteError && <StatusBanner tone="danger">{quoteError}</StatusBanner>}
        {!quote && !quoteError && <p className="muted">Считаем сумму возврата…</p>}
        {quote && (
          <>
            <p>
              {quote.refund_percent === 100
                ? "До отправления более 24 часов, поэтому возврат составит 100% стоимости билета."
                : quote.refund_percent === 50
                  ? "До отправления от 3 до 24 часов, поэтому возврат составит 50% стоимости билета."
                  : "До отправления менее 3 часов — возврат по правилам перевозчика недоступен."}
            </p>
            <dl className="summary-list">
              <div><dt>Стоимость билета</dt><dd>{formatPrice(trip?.price)}</dd></div>
              <div><dt>Процент возврата</dt><dd>{quote.refund_percent}%</dd></div>
              <div><dt>Удержание</dt><dd>{formatPrice(quote.commission)}</dd></div>
              <div><dt>К возврату</dt><dd><strong>{formatPrice(quote.refund_amount)}</strong></dd></div>
            </dl>
            <p className="modal__note">После подтверждения билет аннулируется. Деньги возвращаются на исходный способ оплаты в срок до 5 рабочих дней.</p>
          </>
        )}
      </Modal>
    </div>
  );
}
