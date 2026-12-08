import { useState } from "react";
import Icon from "../components/Icon.jsx";
import StatusBanner from "../components/StatusBanner.jsx";
import { useDocumentTitle } from "../hooks/useHashRoute.js";
import { health } from "../api/kvitok.js";

const FAQ = [
  {
    q: "Нужен ли пароль для входа?",
    a: "В учебном API вход выполняется по e-mail: сервер возвращает демонстрационный токен. В продуктивной версии здесь был бы одноразовый код или пароль."
  },
  {
    q: "Как оплатить билет?",
    a: "На шаге оформления выберите карту, ЕРИП или Apple/Google Pay и подтвердите заказ. В демо-режиме платёж всегда успешен, реальные деньги не списываются."
  },
  {
    q: "Что будет, если место уже заняли?",
    a: "Сервер проверит доступность места при создании заказа. Если место занято, вы увидите сообщение и сможете выбрать другое, не оплачивая заказ повторно."
  },
  {
    q: "Работает ли билет без интернета?",
    a: "Да. После загрузки билет сохраняется в локальном кэше и в service worker: QR-код, маршрут, место и время открываются офлайн. На странице будет отметка о последней синхронизации."
  },
  {
    q: "Как вернуть билет?",
    a: "Откройте билет и нажмите «Вернуть билет». Сначала покажем процент и сумму возврата, затем попросим подтверждение. До 24 часов — 100%, от 3 до 24 часов — 50%, менее чем за 3 часа — возврат недоступен."
  },
  {
    q: "Какие технологии использованы?",
    a: "Веб — React 18 + Vite, PWA с service worker; мобильное приложение — PWA на HTML/CSS/JS с офлайн-режимом; сервер — FastAPI + PostgreSQL (REST API на Render); MCP-сервер на Python FastMCP."
  }
];

export default function HelpPage() {
  useDocumentTitle("Помощь и возврат");
  const [status, setStatus] = useState(null);
  const [checking, setChecking] = useState(false);

  const checkApi = async () => {
    setChecking(true);
    setStatus(null);
    try {
      const result = await health();
      setStatus({ tone: "success", text: `API доступен: ${JSON.stringify(result)}` });
    } catch (error) {
      setStatus({ tone: "danger", text: error.message });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="page page--help">
      <div className="container">
        <div className="page-head">
          <div>
            <span className="eyebrow">Поддержка</span>
            <h1>Помощь и возврат</h1>
            <p>Правила возврата, ответы на частые вопросы и состояние сервиса.</p>
          </div>
          <a href="#/assistant" className="btn btn--dark btn--sm"><Icon name="sparkles" size={16} /> Спросить AI-помощника</a>
        </div>

        <div className="help-layout">
          <div className="help-main">
            <section className="card help-card" id="refund" aria-labelledby="refund-title">
              <h2 id="refund-title"><Icon name="refund" size={22} /> Правила возврата</h2>
              <p>Процент возврата зависит от времени до отправления рейса. Итоговая сумма и удержание показываются до подтверждения возврата.</p>
              <div className="refund-table" role="table" aria-label="Правила возврата">
                <div className="refund-table__row refund-table__head" role="row">
                  <span role="columnheader">Когда</span>
                  <span role="columnheader">Возврат</span>
                  <span role="columnheader">Пример для 31,00 BYN</span>
                </div>
                <div className="refund-table__row" role="row">
                  <span role="cell">24 часа и более</span>
                  <span role="cell"><strong>100%</strong></span>
                  <span role="cell">31,00 BYN</span>
                </div>
                <div className="refund-table__row" role="row">
                  <span role="cell">от 3 до 24 часов</span>
                  <span role="cell"><strong>50%</strong></span>
                  <span role="cell">15,50 BYN</span>
                </div>
                <div className="refund-table__row" role="row">
                  <span role="cell">менее 3 часов / после отправления</span>
                  <span role="cell"><strong>0%</strong></span>
                  <span role="cell">возврат недоступен</span>
                </div>
              </div>
              <p className="help-note"><Icon name="info" size={16} /> Возврат оформляется на исходный способ оплаты. Деньги могут зачисляться до 5 рабочих дней.</p>
            </section>

            <section className="card help-card" id="faq" aria-labelledby="faq-title">
              <h2 id="faq-title"><Icon name="chat" size={22} /> Частые вопросы</h2>
              <div className="faq">
                {FAQ.map((item) => (
                  <details key={item.q}>
                    <summary>{item.q}<Icon name="chevronDown" size={17} /></summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <section className="card help-card" aria-labelledby="a11y-title">
              <h2 id="a11y-title"><Icon name="shield" size={22} /> Доступность и качество</h2>
              <ul className="check-list">
                <li><Icon name="check" size={17} /> Контраст текста не ниже 4.5:1, крупный текст — 3:1.</li>
                <li><Icon name="check" size={17} /> Навигация с клавиатуры, видимый <code>:focus-visible</code>, ссылка «к содержимому».</li>
                <li><Icon name="check" size={17} /> Связанные label/input, alt у изображений, заголовки h1–h3.</li>
                <li><Icon name="check" size={17} /> Тач-цели не менее 44×44 px, safe-area-inset, поддержка prefers-reduced-motion.</li>
                <li><Icon name="check" size={17} /> Тёмная тема, PWA, офлайн-билет, адаптив от 320 до 1920 px.</li>
              </ul>
            </section>
          </div>

          <aside className="help-aside">
            <div className="card help-card">
              <h2>Сервис</h2>
              <div className="status-check">
                <div>
                  <strong>KVITOK REST API</strong>
                  <span>FastAPI · Render</span>
                </div>
                <button type="button" className="btn btn--sm btn--ghost" onClick={checkApi} disabled={checking}>
                  <Icon name="refresh" size={15} /> {checking ? "Проверяем…" : "Проверить"}
                </button>
              </div>
              {status && <StatusBanner tone={status.tone}>{status.text}</StatusBanner>}
              <a className="help-link" href="https://hci-10-backend-api-group-2.onrender.com/docs" target="_blank" rel="noreferrer">
                Swagger UI <Icon name="external" size={15} />
              </a>
              <a className="help-link" href="https://github.com/fpmi-hci-2026/hci-10-project-group-2" target="_blank" rel="noreferrer">
                Исходный код backend и MCP <Icon name="external" size={15} />
              </a>
            </div>

            <div className="card help-card">
              <h2>Контакты</h2>
              <p>Учебный проект кафедры технологий программирования БГУ.</p>
              <a className="help-link" href="mailto:support@kvitok.example">support@kvitok.example</a>
              <span className="muted">Ответ в течение рабочего дня</span>
            </div>

            <div className="card help-card help-card--accent">
              <Icon name="sparkles" size={24} />
              <h2>Нужна подсказка?</h2>
              <p>AI-помощник найдёт рейс, покажет места и рассчитает возврат по вашим билетам.</p>
              <a href="#/assistant" className="btn btn--dark btn--block">Открыть чат</a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
