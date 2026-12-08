import Logo from "./Logo.jsx";
import Icon from "./Icon.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useOnline } from "../hooks/useHashRoute.js";
import { initials } from "../utils/format.js";
import { useToast } from "../context/ToastContext.jsx";

const NAV = [
  { href: "#/", label: "Купить билет", match: "/" },
  { href: "#/tickets", label: "Мои билеты", match: "/tickets" },
  { href: "#/assistant", label: "AI-помощник", match: "/assistant" },
  { href: "#/help", label: "Помощь", match: "/help" }
];

export default function Header({ path }) {
  const { user, isAuthenticated, signOut } = useAuth();
  const online = useOnline();
  const { push } = useToast();

  const isActive = (match) => (match === "/" ? path === "/" : path.startsWith(match));

  const handleLogout = () => {
    signOut();
    push("Вы вышли из аккаунта", "info");
    window.location.hash = "#/";
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a href="#/" className="brand-link" aria-label="KVITOK — на главную">
          <Logo />
        </a>

        <nav className="main-nav" aria-label="Основная навигация">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`main-nav__link ${isActive(item.match) ? "is-active" : ""}`.trim()}
              aria-current={isActive(item.match) ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="site-header__actions">
          {!online && (
            <span className="offline-pill" title="Нет сети: показаны сохранённые данные">
              <Icon name="wifiOff" size={16} />
              <span>Офлайн</span>
            </span>
          )}
          <ThemeToggle />
          {isAuthenticated ? (
            <details className="user-menu">
              <summary className="user-menu__trigger" aria-label={`Аккаунт ${user?.name ?? ""}`}>
                <span className="avatar" aria-hidden="true">{initials(user?.name) || "K"}</span>
                <span className="user-menu__name">{user?.name?.split(" ")[0] ?? "Профиль"}</span>
                <Icon name="chevronDown" size={15} />
              </summary>
              <div className="user-menu__popover">
                <div className="user-menu__head">
                  <strong>{user?.name}</strong>
                  <span>{user?.email}</span>
                  <span className="badge badge--muted">{user?.role === "passenger" ? "Пассажир" : user?.role}</span>
                </div>
                <a href="#/tickets" className="user-menu__item"><Icon name="ticket" size={17} /> Мои билеты</a>
                <a href="#/profile" className="user-menu__item"><Icon name="user" size={17} /> Профиль</a>
                <button type="button" className="user-menu__item" onClick={handleLogout}>
                  <Icon name="logout" size={17} /> Выйти
                </button>
              </div>
            </details>
          ) : (
            <a href="#/login" className="btn btn--sm btn--dark header-login" aria-label="Войти в аккаунт" title="Войти">
              <Icon name="login" size={17} /> <span>Войти</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
