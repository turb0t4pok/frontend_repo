import { useEffect, useState } from "react";
import Icon from "../components/Icon.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useDocumentTitle } from "../hooks/useHashRoute.js";
import { cacheGet } from "../utils/storage.js";
import { formatDate, formatTime, initials } from "../utils/format.js";
import { useTheme } from "../context/ThemeContext.jsx";

export default function ProfilePage() {
  useDocumentTitle("Профиль");
  const { user, isAuthenticated, signOut } = useAuth();
  const { theme } = useTheme();
  const { push } = useToast();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [cache, setCache] = useState(null);

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    setInstalled(window.matchMedia?.("(display-mode: standalone)")?.matches ?? false);
    setCache(cacheGet("tickets"));
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!installPrompt) {
      push("Установка недоступна: откройте меню браузера → «Установить приложение»", "info");
      return;
    }
    installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === "accepted") push("KVITOK установлен на устройство", "success");
    setInstallPrompt(null);
  };

  return (
    <div className="page page--profile">
      <div className="container container--narrow">
        <div className="page-head">
          <div>
            <span className="eyebrow">Личный кабинет</span>
            <h1>Профиль</h1>
            <p>Аккаунт, оформление и офлайн-доступ.</p>
          </div>
        </div>

        {isAuthenticated ? (
          <section className="card profile-card" aria-labelledby="profile-name">
            <span className="avatar avatar--xl">{initials(user?.name) || "K"}</span>
            <div className="profile-card__info">
              <h2 id="profile-name">{user?.name}</h2>
              <span>{user?.email}</span>
              <div className="profile-card__badges">
                <span className="badge badge--success">{user?.role === "passenger" ? "Пассажир" : user?.role}</span>
                {user?.phone && <span className="badge badge--muted">{user.phone}</span>}
              </div>
            </div>
            <div className="profile-card__actions">
              <a href="#/tickets" className="btn btn--primary btn--sm"><Icon name="ticket" size={16} /> Мои билеты</a>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => { signOut(); push("Вы вышли из аккаунта", "info"); window.location.hash = "#/"; }}>
                <Icon name="logout" size={16} /> Выйти
              </button>
            </div>
          </section>
        ) : (
          <section className="card profile-card profile-card--guest">
            <span className="avatar avatar--xl">K</span>
            <div className="profile-card__info">
              <h2>Вы не вошли</h2>
              <span>Войдите по e-mail, чтобы видеть билеты и возвраты.</span>
            </div>
            <div className="profile-card__actions">
              <a href="#/login" className="btn btn--primary btn--sm">Войти</a>
              <a href="#/login?mode=register" className="btn btn--ghost btn--sm">Регистрация</a>
            </div>
          </section>
        )}

        <section className="card settings-card" aria-labelledby="settings-title">
          <h2 id="settings-title"><Icon name="settings" size={20} /> Настройки</h2>
          <div className="settings-row">
            <div className="settings-row__text">
              <strong>Тема оформления</strong>
              <span>Сейчас: {theme === "dark" ? "тёмная" : "светлая"}. Учитывается системная настройка при первом запуске.</span>
            </div>
            <ThemeToggle />
          </div>
          <div className="settings-row">
            <div className="settings-row__text">
              <strong>Установить приложение</strong>
              <span>{installed ? "KVITOK уже установлен на устройство." : "Добавьте KVITOK на главный экран — билеты будут открываться как отдельное приложение."}</span>
            </div>
            <button type="button" className="btn btn--sm btn--ghost" onClick={install} disabled={installed}>
              <Icon name="download" size={16} /> {installed ? "Установлено" : "Установить"}
            </button>
          </div>
          <div className="settings-row">
            <div className="settings-row__text">
              <strong>Офлайн-кэш билетов</strong>
              <span>
                {cache?.data?.length
                  ? `${cache.data.length} билет(ов) сохранено · ${formatDate(cache.savedAt)} в ${formatTime(cache.savedAt)}`
                  : "Билеты сохраняются автоматически после открытия."}
              </span>
            </div>
            <span className="badge badge--muted">localStorage + SW</span>
          </div>
        </section>

        <section className="card settings-card" aria-labelledby="links-title">
          <h2 id="links-title"><Icon name="external" size={20} /> Полезные ссылки</h2>
          <a className="settings-link" href="#/help">Правила возврата и FAQ <Icon name="arrowRight" size={16} /></a>
          <a className="settings-link" href="#/assistant">AI-помощник <Icon name="arrowRight" size={16} /></a>
          <a className="settings-link" href="https://hci-10-backend-api-group-2.onrender.com/docs" target="_blank" rel="noreferrer">Документация API <Icon name="external" size={15} /></a>
          <a className="settings-link" href="https://www.figma.com/design/yMolrYqoi307B60FnS3Yfe/Kvitok" target="_blank" rel="noreferrer">Макеты Figma <Icon name="external" size={15} /></a>
          <p className="muted settings-version">KVITOK Web 0.2.0 · PWA · React + Vite</p>
        </section>
      </div>
    </div>
  );
}
