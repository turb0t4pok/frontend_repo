import { useEffect, useState } from "react";
import StatusBanner from "../components/StatusBanner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Icon from "../components/Icon.jsx";
import { useBooking } from "../context/BookingContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import * as api from "../api/kvitok.js";
import { loadTickets } from "../api/loaders.js";
import { createLocalTicket, isFallbackError, isLocalToken } from "../api/local.js";
import { cacheSet, writeSession } from "../utils/storage.js";
import { navigate, useDocumentTitle } from "../hooks/useHashRoute.js";
import { formatDate, formatDuration, formatPrice, formatTime } from "../utils/format.js";
import { validateCheckout } from "../utils/validation.js";

const PAYMENTS = [
  { value: "card", label: "Банковская карта", note: "Visa · Mastercard · БЕЛКАРТ", icon: "card" },
  { value: "erip", label: "ЕРИП", note: "Оплата по номеру заказа", icon: "ticket" },
  { value: "applepay", label: "Apple Pay / Google Pay", note: "Быстрая оплата на устройстве", icon: "lock" }
];

export default function CheckoutPage() {
  useDocumentTitle("Оформление заказа");
  const { booking, clearBooking } = useBooking();
  const { token, user, isAuthenticated, checking } = useAuth();
  const { push } = useToast();
  const [form, setForm] = useState({ name: user?.name ?? "", phone: user?.phone ?? "", agreement: false });
  const [method, setMethod] = useState("card");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (!checking && !isAuthenticated) {
      navigate(`/login?next=${encodeURIComponent("/checkout")}`);
    }
  }, [checking, isAuthenticated]);

  useEffect(() => {
    if (user) setForm((current) => ({ ...current, name: current.name || user.name, phone: current.phone || user.phone || "" }));
  }, [user]);

  if (!booking) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState icon="seat" title="Заказ не выбран" action={<a href="#/trips" className="btn btn--primary">Выбрать рейс</a>}>
            Сначала найдите рейс и выберите свободное место — после этого можно перейти к оплате.
          </EmptyState>
        </div>
      </div>
    );
  }

  const { trip, seat } = booking;
  const total = Number(trip.price);

  const update = (field) => (event) => {
    const value = field === "agreement" ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const finish = async (ticketId) => {
    try {
      const { items } = await loadTickets(token);
      cacheSet("tickets", items);
    } catch {
      /* ticket page will load from API again */
    }
    clearBooking();
    navigate(`/tickets/${ticketId}?new=1`);
  };

  const payLocally = () => createLocalTicket({
    trip,
    seat,
    method,
    user,
    passenger: { name: form.name, phone: form.phone }
  });

  const completeLocalPayment = async () => {
    setStatus("paying");
    setMessage("Проводим демонстрационную оплату…");
    const ticket = payLocally();
    setStatus("done");
    setMessage("Готово! Билет оформлен и сохранён на устройстве.");
    push("Оплата прошла успешно. Билет сохранён", "success");
    await finish(ticket.id);
  };

  const pay = async (existingOrder = null) => {
    let current = existingOrder;
    try {
      if (isLocalToken(token)) {
        await completeLocalPayment();
        return;
      }
      if (!current) {
        setStatus("creating");
        setMessage("Создаём заказ и закрепляем место…");
        current = await api.createOrder({ userId: user.id, tripId: trip.id, seatId: seat.id }, token);
        setOrder(current);
      }
      setStatus("paying");
      setMessage("Проводим демонстрационную оплату…");
      await api.payOrder(current.id, method, token);
      const ticketId = current.ticket_id ?? null;
      setStatus("done");
      setMessage("Готово! Билет оформлен.");
      push("Оплата прошла успешно. Билет сохранён", "success");
      if (ticketId) {
        await finish(ticketId);
      } else {
        const { items: tickets } = await loadTickets(token);
        const found = tickets.find((item) => item.orderId === current.id);
        await finish(found?.id ?? "latest");
      }
    } catch (error) {
      if (isFallbackError(error)) {
        try {
          writeSession("kvitok.lastOrder", null);
          await completeLocalPayment();
          return;
        } catch (localError) {
          setStatus("error");
          setMessage(localError.message || "Не удалось сохранить билет. Попробуйте ещё раз.");
          return;
        }
      }
      setStatus("error");
      if (error.status === 409) {
        setMessage("Это место только что заняли. Вернитесь и выберите другое.");
      } else if (error.status === 401) {
        setMessage("Сессия истекла. Войдите снова, чтобы завершить оплату.");
      } else if (error.status === 0) {
        setMessage(`Связь прервалась. ${current ? "Заказ создан — проверьте статус и повторите оплату, не создавая новый заказ." : "Проверьте интернет и попробуйте снова."}`);
      } else {
        setMessage(error.message);
      }
      writeSession("kvitok.lastOrder", current ?? null);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = validateCheckout(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    pay(order);
  };

  const busy = status === "creating" || status === "paying";

  return (
    <div className="page page--checkout">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <a href="#/">Главная</a>
          <Icon name="chevronDown" size={14} className="breadcrumbs__sep" />
          <a href={`#/trips/${trip.id}`}>Выбор места</a>
          <Icon name="chevronDown" size={14} className="breadcrumbs__sep" />
          <span aria-current="page">Оплата</span>
        </nav>

        <div className="page-head">
          <div>
            <span className="eyebrow">Шаг 3 из 3</span>
            <h1>Оформление билета</h1>
            <p>Проверьте данные и оплатите заказ. Оплата демонстрационная — деньги не списываются.</p>
          </div>
        </div>

        {status === "error" && (
          <StatusBanner tone="danger" title="Оплата не завершена" action={order ? <button type="button" className="btn btn--sm btn--ghost" onClick={() => pay(order)}>Повторить оплату</button> : null}>
            {message}
          </StatusBanner>
        )}
        {busy && (
          <StatusBanner tone="info" title="Обрабатываем заказ" icon="refresh">
            {message} Не закрывайте страницу.
          </StatusBanner>
        )}

        <form className="checkout-layout" onSubmit={submit} noValidate>
          <div className="checkout-main">
            <section className="card checkout-card" aria-labelledby="passenger-title">
              <div className="checkout-card__head">
                <h2 id="passenger-title"><span className="step-badge">1</span> Данные пассажира</h2>
                <span className="muted">Билет будет привязан к аккаунту</span>
              </div>
              <div className="form-grid">
                <div className={`field ${errors.name ? "field--error" : ""}`.trim()}>
                  <label htmlFor="passenger-name">Имя и фамилия</label>
                  <input id="passenger-name" className="input" value={form.name} onChange={update("name")} autoComplete="name" aria-invalid={Boolean(errors.name)} />
                  {errors.name && <span className="field__error">{errors.name}</span>}
                </div>
                <div className={`field ${errors.phone ? "field--error" : ""}`.trim()}>
                  <label htmlFor="passenger-phone">Телефон</label>
                  <input id="passenger-phone" className="input" type="tel" value={form.phone} onChange={update("phone")} autoComplete="tel" placeholder="+375 (29) 000-00-00" aria-invalid={Boolean(errors.phone)} />
                  {errors.phone && <span className="field__error">{errors.phone}</span>}
                </div>
                <div className="field">
                  <label htmlFor="passenger-email">E-mail</label>
                  <input id="passenger-email" className="input" type="email" value={user?.email ?? ""} readOnly aria-readonly="true" />
                  <span className="field__hint">Используется для входа и восстановления билета</span>
                </div>
              </div>
            </section>

            <section className="card checkout-card" aria-labelledby="payment-title">
              <div className="checkout-card__head">
                <h2 id="payment-title"><span className="step-badge">2</span> Способ оплаты</h2>
                <span className="badge badge--warning">демо</span>
              </div>
              <div className="payment-options" role="radiogroup" aria-labelledby="payment-title">
                {PAYMENTS.map((item) => (
                  <label key={item.value} className={`payment-option ${method === item.value ? "is-selected" : ""}`.trim()}>
                    <input
                      type="radio"
                      name="payment"
                      value={item.value}
                      checked={method === item.value}
                      onChange={() => setMethod(item.value)}
                    />
                    <span className="payment-option__icon"><Icon name={item.icon} size={21} /></span>
                    <span className="payment-option__text"><strong>{item.label}</strong><small>{item.note}</small></span>
                    <span className="payment-option__radio" aria-hidden="true" />
                  </label>
                ))}
              </div>
              <p className="checkout-note"><Icon name="lock" size={16} /> Платёжные данные не передаются и не сохраняются. В учебном стенде оплата всегда успешна.</p>
            </section>

            <section className="card checkout-card" aria-labelledby="confirm-title">
              <div className="checkout-card__head">
                <h2 id="confirm-title"><span className="step-badge">3</span> Подтверждение</h2>
              </div>
              <label className={`checkbox ${errors.agreement ? "checkbox--error" : ""}`.trim()}>
                <input type="checkbox" checked={form.agreement} onChange={update("agreement")} aria-invalid={Boolean(errors.agreement)} />
                <span>Я согласен с <a href="#/help" target="_blank" rel="noreferrer">правилами перевозки и возврата</a>, а также с обработкой персональных данных.</span>
              </label>
              {errors.agreement && <span className="field__error">{errors.agreement}</span>}
            </section>
          </div>

          <aside className="checkout-aside">
            <div className="card booking-summary booking-summary--checkout">
              <h2>Ваш билет</h2>
              <div className="booking-summary__route">
                <div><span>{formatTime(trip.departure)}</span><strong>{trip.from}</strong></div>
                <span className="booking-summary__line"><Icon name="bus" size={16} /></span>
                <div className="booking-summary__right"><span>{formatTime(trip.arrival)}</span><strong>{trip.to}</strong></div>
              </div>
              <dl className="summary-list">
                <div><dt>Дата</dt><dd>{formatDate(trip.departure)}</dd></div>
                <div><dt>В пути</dt><dd>{formatDuration(trip.departure, trip.arrival)}</dd></div>
                <div><dt>Автобус</dt><dd>{trip.busModel}</dd></div>
                <div><dt>Место</dt><dd>№ {seat.number}</dd></div>
                <div><dt>Пассажир</dt><dd>{form.name || user?.name}</dd></div>
              </dl>
              <div className="summary-total">
                <span>К оплате</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={busy}>
                {busy ? "Обрабатываем…" : <>Оплатить {formatPrice(total)} <Icon name="arrowRight" size={18} /></>}
              </button>
              <p className="booking-summary__hint"><Icon name="shield" size={15} /> Безопасная демонстрационная оплата</p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
