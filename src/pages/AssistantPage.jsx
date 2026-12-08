import { useEffect, useRef, useState } from "react";
import Icon from "../components/Icon.jsx";
import TripCard from "../components/TripCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { loadSeats, loadTickets, loadTripCatalog, loadTrips, findTrip } from "../api/loaders.js";
import { parseAssistantMessage, QUICK_PROMPTS } from "../utils/assistant.js";
import { dateKey, formatDate, formatPrice, formatTime, isPast, plural, statusLabel } from "../utils/format.js";
import { useDocumentTitle } from "../hooks/useHashRoute.js";
import { getRefundQuote } from "../api/kvitok.js";

let messageId = 0;
const nextId = () => (messageId += 1);

const WELCOME = {
  id: nextId(),
  role: "bot",
  text: "Привет! Я AI-помощник KVITOK. Могу найти рейс, показать свободные места, подсказать правила возврата и открыть ваши билеты. С чего начнём?"
};

export default function AssistantPage() {
  useDocumentTitle("AI-помощник");
  const { token, isAuthenticated, user } = useAuth();
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const { data: catalog } = useAsync(({ signal }) => loadTripCatalog({ signal }), []);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, busy]);

  const append = (message) => setMessages((current) => [...current, { id: nextId(), ...message }]);

  const reply = (text, extra = {}) => append({ role: "bot", text, ...extra });

  const handleSearch = async (parsed) => {
    if (!parsed.from || !parsed.to) {
      reply("Уточните, пожалуйста, откуда и куда едем. Например: «Найди рейс Мінск — Брэст на завтра до 30 BYN».");
      return;
    }
    const { items, offline } = await loadTrips({ from: parsed.from, to: parsed.to, maxPrice: parsed.maxPrice });
    let found = items.filter((trip) => !isPast(trip.departure) && trip.status !== "cancelled");
    if (parsed.date) found = found.filter((trip) => dateKey(trip.departure) === parsed.date);
    found = found
      .sort((a, b) => new Date(a.departure) - new Date(b.departure))
      .slice(0, 3);
    if (!found.length) {
      reply(`По маршруту ${parsed.from} — ${parsed.to}${parsed.date ? ` на ${formatDate(parsed.date)}` : ""} ничего не нашлось. Попробуйте другую дату или снимите ограничение по цене.`);
      return;
    }
    reply(
      `Нашёл ${found.length} ${plural(found.length, "рейс", "рейса", "рейсов")} ${parsed.from} — ${parsed.to}${parsed.date ? ` на ${formatDate(parsed.date)}` : ""}. Выберите подходящий:`,
      { trips: found, offline }
    );
  };

  const handleSeats = async (tripId) => {
    try {
      const [seatResult, tripCatalog] = await Promise.all([loadSeats(tripId), Promise.resolve({ items: catalog?.items ?? [] })]);
      const trip = findTrip(tripCatalog.items, tripId);
      if (!trip) {
        reply(`Рейс №${tripId} не найден в актуальном расписании. Попросите меня найти рейс по направлению.`);
        return;
      }
      const free = seatResult.items.filter((seat) => seat.available);
      reply(
        `На рейсе №${trip.id} (${trip.from} — ${trip.to}, ${formatDate(trip.departure)} в ${formatTime(trip.departure)}) свободно ${free.length} ${plural(free.length, "место", "места", "мест")}: ${free.map((seat) => `№${seat.number}`).join(", ")}.`,
        { link: { href: `#/trips/${trip.id}`, label: "Открыть схему мест" } }
      );
    } catch (error) {
      reply(`Не удалось получить схему мест: ${error.message}`);
    }
  };

  const handleTickets = async () => {
    if (!isAuthenticated) {
      reply("Билеты привязаны к аккаунту. Войдите по e-mail — и я покажу ваши поездки.", { link: { href: "#/login?next=%2Ftickets", label: "Войти" } });
      return;
    }
    try {
      const { items } = await loadTickets(token);
      if (!items.length) {
        reply("У вас пока нет билетов. Могу помочь найти рейс — просто напишите направление и дату.");
        return;
      }
      reply(`У вас ${items.length} ${plural(items.length, "билет", "билета", "билетов")}. Статусы: ${items.map((ticket) => `#${ticket.id} — ${statusLabel(ticket.status)}`).join(", ")}.`, {
        link: { href: "#/tickets", label: "Открыть мои билеты" }
      });
    } catch (error) {
      reply(`Не удалось загрузить билеты: ${error.message}`);
    }
  };

  const handleRefundQuote = async (ticketId) => {
    if (!isAuthenticated) {
      reply("Для расчёта возврата войдите в аккаунт: сумма зависит от вашего билета.", { link: { href: "#/login?next=%2Ftickets", label: "Войти" } });
      return;
    }
    try {
      const quote = await getRefundQuote(ticketId, token);
      reply(
        `По билету #${ticketId} возврат составит ${quote.refund_percent}%: ${formatPrice(quote.refund_amount)}, удержание — ${formatPrice(quote.commission)}. Оформить возврат можно на странице билета после подтверждения.`,
        { link: { href: `#/tickets/${ticketId}`, label: "Открыть билет" } }
      );
    } catch (error) {
      reply(`Не удалось рассчитать возврат: ${error.message}`);
    }
  };

  const send = async (raw) => {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    setInput("");
    append({ role: "user", text });
    setBusy(true);
    const parsed = parseAssistantMessage(text);
    try {
      if (parsed.intent === "greeting") {
        reply(`Здравствуйте${user?.name ? `, ${user.name.split(" ")[0]}` : ""}! Напишите направление и дату — например, «Мінск — Віцебск завтра». Или выберите подсказку ниже.`);
      } else if (parsed.intent === "help" || parsed.intent === "empty") {
        reply("Я умею: искать рейсы по направлению и цене, показывать свободные места, открывать ваши билеты и считать возврат. Попробуйте: «Найди рейс Мінск — Брэст до 30 BYN».");
      } else if (parsed.intent === "refund-policy") {
        reply("Правила возврата KVITOK: за 24 часа и более до отправления — 100% стоимости; от 3 до 24 часов — 50%; менее чем за 3 часа и после отправления — возврат недоступен. Сумма и удержание показываются до подтверждения.");
      } else if (parsed.intent === "tickets") {
        await handleTickets();
      } else if (parsed.intent === "seats") {
        await handleSeats(parsed.tripId);
      } else if (parsed.intent === "refund-quote") {
        await handleRefundQuote(parsed.ticketId);
      } else if (parsed.intent === "search") {
        await handleSearch(parsed);
      } else {
        reply("Пока не понял запрос. Уточните направление и дату, например: «Мінск — Віцебск на завтра». Или спросите про возврат и свободные места.");
      }
    } catch (error) {
      reply(`Что-то пошло не так: ${error.message}. Попробуйте ещё раз.`);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="page page--assistant">
      <div className="container assistant-layout">
        <aside className="assistant-info">
          <span className="eyebrow"><Icon name="sparkles" size={15} /> MCP-инструменты</span>
          <h1>AI-помощник KVITOK</h1>
          <p>Помощник работает на реальных данных API: ищет рейсы, проверяет места, считает возврат. Те же операции доступны AI-агентам через MCP-сервер проекта.</p>
          <div className="assistant-tools">
            <div><Icon name="search" size={18} /><span><strong>search_trips</strong> — поиск рейсов</span></div>
            <div><Icon name="seat" size={18} /><span><strong>get_seat_map</strong> — схема мест</span></div>
            <div><Icon name="ticket" size={18} /><span><strong>get_tickets</strong> — билеты пользователя</span></div>
            <div><Icon name="refund" size={18} /><span><strong>get_refund_quote</strong> — расчёт возврата</span></div>
          </div>
          <p className="assistant-info__note"><Icon name="shield" size={15} /> Не передавайте пароли и платёжные данные. Демо-оплата не списывает деньги.</p>
        </aside>

        <section className="chat card" aria-label="Чат с AI-помощником">
          <header className="chat__head">
            <span className="chat__avatar"><Icon name="sparkles" size={20} /></span>
            <div>
              <strong>KVITOK Assistant</strong>
              <span><i className="online-dot" /> онлайн · отвечает по данным API</span>
            </div>
            <span className="badge badge--muted">MCP</span>
          </header>

          <div className="chat__messages" ref={scrollRef} role="log" aria-live="polite" aria-label="Сообщения помощника">
            {messages.map((message) => (
              <div key={message.id} className={`chat-message chat-message--${message.role}`}>
                {message.role === "bot" && <span className="chat-message__avatar"><Icon name="sparkles" size={15} /></span>}
                <div className="chat-bubble">
                  <p>{message.text}</p>
                  {message.trips && (
                    <div className="chat-trips">
                      {message.trips.map((trip) => <TripCard key={trip.id} trip={trip} compact href={`#/trips/${trip.id}`} />)}
                    </div>
                  )}
                  {message.offline && <small className="chat-bubble__note">Часть данных из офлайн-кэша.</small>}
                  {message.link && <a className="btn btn--sm btn--dark" href={message.link.href}>{message.link.label} <Icon name="arrowRight" size={15} /></a>}
                </div>
              </div>
            ))}
            {busy && (
              <div className="chat-message chat-message--bot">
                <span className="chat-message__avatar"><Icon name="sparkles" size={15} /></span>
                <div className="chat-bubble chat-bubble--typing" aria-label="Помощник печатает">
                  <span /><span /><span />
                </div>
              </div>
            )}
          </div>

          <div className="chat__quick" aria-label="Быстрые запросы">
            {QUICK_PROMPTS.map((prompt) => (
              <button key={prompt} type="button" className="chip" onClick={() => send(prompt)} disabled={busy}>{prompt}</button>
            ))}
          </div>

          <form className="chat__form" onSubmit={(event) => { event.preventDefault(); send(); }}>
            <label htmlFor="chat-input" className="sr-only">Сообщение помощнику</label>
            <input
              id="chat-input"
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Например: Мінск — Віцебск на завтра"
              autoComplete="off"
            />
            <button type="submit" className="btn btn--primary" disabled={!input.trim() || busy} aria-label="Отправить сообщение">
              <Icon name="arrowRight" size={19} />
            </button>
          </form>
          <p className="chat__disclaimer">Помощник использует правила и API проекта, а не внешнюю языковую модель. Ответы можно проверить в исходном коде MCP-сервера.</p>
        </section>
      </div>
    </div>
  );
}
