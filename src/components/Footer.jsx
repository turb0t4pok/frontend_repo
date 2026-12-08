import Logo from "./Logo.jsx";
import Icon from "./Icon.jsx";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Logo />
          <p>Электронные билеты на автобусы по всей Беларуси. Поиск, выбор места, оплата и QR-билет в одном приложении.</p>
          <span className="badge badge--muted">Учебный проект · БГУ ФПМИ</span>
        </div>

        <div>
          <h3>Сервис</h3>
          <a href="#/">Поиск рейсов</a>
          <a href="#/tickets">Мои билеты</a>
          <a href="#/assistant">AI-помощник</a>
          <a href="#/help">Помощь и возврат</a>
        </div>

        <div>
          <h3>Разработчикам</h3>
          <a href="https://hci-10-backend-api-group-2.onrender.com/docs" target="_blank" rel="noreferrer">
            Swagger API <Icon name="external" size={14} />
          </a>
          <a href="https://github.com/fpmi-hci-2026/hci-10-project-group-2" target="_blank" rel="noreferrer">
            Backend и MCP <Icon name="external" size={14} />
          </a>
          <a href="https://www.figma.com/design/yMolrYqoi307B60FnS3Yfe/Kvitok" target="_blank" rel="noreferrer">
            Макеты Figma <Icon name="external" size={14} />
          </a>
        </div>

        <div>
          <h3>Правила</h3>
          <a href="#/help#refund">Возврат билета</a>
          <a href="#/help#faq">Частые вопросы</a>
          <p className="site-footer__note">Оплата в демо-режиме: реальные деньги не списываются.</p>
        </div>
      </div>
      <div className="container site-footer__bottom">
        <span>© {new Date().getFullYear()} KVITOK</span>
        <span>Лабораторная работа № 8 · ПЧМИ</span>
      </div>
    </footer>
  );
}
