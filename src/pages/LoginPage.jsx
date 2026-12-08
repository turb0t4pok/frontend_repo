import { useEffect, useState } from "react";
import Icon from "../components/Icon.jsx";
import StatusBanner from "../components/StatusBanner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { navigate, useDocumentTitle } from "../hooks/useHashRoute.js";
import { validateLogin, validateRegister } from "../utils/validation.js";
import { initials } from "../utils/format.js";

export default function LoginPage({ route }) {
  useDocumentTitle("Вход в аккаунт");
  const next = route.params.get("next") || "/tickets";
  const { isAuthenticated, user, signIn, signUp, signOut } = useAuth();
  const { push } = useToast();
  const [mode, setMode] = useState(route.params.get("mode") === "register" ? "register" : "login");
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate(next);
    // redirect after the stored session is restored
  }, [isAuthenticated]);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (serverError) setServerError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = mode === "login" ? validateLogin(form) : validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    setServerError("");
    try {
      if (mode === "login") {
        await signIn(form.email.trim());
        push("Добро пожаловать в KVITOK!", "success");
      } else {
        await signUp({
          name: form.name.trim(),
          phone: form.phone.trim() || null,
          email: form.email.trim(),
          role: "passenger"
        });
        push("Аккаунт создан. Вы вошли автоматически", "success");
      }
      navigate(next);
    } catch (error) {
      if (error.status === 404 && mode === "login") {
        setServerError("Аккаунт с таким e-mail не найден. Зарегистрируйтесь — это займёт минуту.");
      } else if (error.status === 409 || error.status === 400) {
        setServerError("Такой e-mail уже зарегистрирован. Попробуйте войти.");
      } else {
        setServerError(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return (
      <div className="page">
        <div className="container container--narrow">
          <div className="card auth-card auth-card--done">
            <span className="avatar avatar--lg">{initials(user?.name) || "K"}</span>
            <h1>Вы уже вошли</h1>
            <p>{user?.name} · {user?.email}</p>
            <div className="auth-card__actions">
              <a href="#/tickets" className="btn btn--primary">Мои билеты</a>
              <button type="button" className="btn btn--ghost" onClick={() => { signOut(); push("Вы вышли из аккаунта", "info"); }}>Выйти</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page--auth">
      <div className="container auth-layout">
        <div className="auth-aside">
          <span className="eyebrow"><Icon name="shield" size={15} /> Безопасный вход</span>
          <h1>Билеты всегда под рукой</h1>
          <p>Войдите по e-mail, чтобы покупать билеты, хранить их на устройстве и оформлять возврат онлайн.</p>
          <ul className="auth-points">
            <li><Icon name="check" size={17} /> Без пароля — демо-вход по e-mail</li>
            <li><Icon name="check" size={17} /> QR-билет доступен офлайн</li>
            <li><Icon name="check" size={17} /> История поездок и возвраты</li>
          </ul>
          <div className="auth-demo">
            <strong>Демо-аккаунт</strong>
            <code>test.user@example.com</code>
            <span>или создайте свой — данные сохранятся в API</span>
          </div>
        </div>

        <div className="card auth-card">
          <div className="segmented" role="tablist" aria-label="Вход или регистрация">
            <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "is-active" : ""} onClick={() => { setMode("login"); setErrors({}); setServerError(""); }}>Вход</button>
            <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "is-active" : ""} onClick={() => { setMode("register"); setErrors({}); setServerError(""); }}>Регистрация</button>
          </div>

          <h2>{mode === "login" ? "Вход в аккаунт" : "Создать аккаунт"}</h2>
          <p className="muted">{mode === "login" ? "Введите e-mail, указанный при регистрации" : "Заполните данные пассажира"}</p>

          {serverError && (
            <StatusBanner tone="danger" title="Не удалось выполнить вход">
              {serverError} {mode === "login" && serverError.includes("не найден") && (
                <button type="button" className="link-button" onClick={() => setMode("register")}>Зарегистрироваться</button>
              )}
            </StatusBanner>
          )}

          <form onSubmit={submit} noValidate>
            {mode === "register" && (
              <>
                <div className={`field ${errors.name ? "field--error" : ""}`.trim()}>
                  <label htmlFor="auth-name">Имя и фамилия</label>
                  <input id="auth-name" className="input" value={form.name} onChange={update("name")} autoComplete="name" aria-invalid={Boolean(errors.name)} placeholder="Иван Иванов" />
                  {errors.name && <span className="field__error">{errors.name}</span>}
                </div>
                <div className={`field ${errors.phone ? "field--error" : ""}`.trim()}>
                  <label htmlFor="auth-phone">Телефон <span>необязательно</span></label>
                  <input id="auth-phone" className="input" type="tel" value={form.phone} onChange={update("phone")} autoComplete="tel" placeholder="+375 (29) 000-00-00" aria-invalid={Boolean(errors.phone)} />
                  {errors.phone && <span className="field__error">{errors.phone}</span>}
                </div>
              </>
            )}
            <div className={`field ${errors.email ? "field--error" : ""}`.trim()}>
              <label htmlFor="auth-email">E-mail</label>
              <input id="auth-email" className="input" type="email" value={form.email} onChange={update("email")} autoComplete="email" aria-invalid={Boolean(errors.email)} placeholder="you@example.com" required />
              {errors.email && <span className="field__error">{errors.email}</span>}
            </div>

            {mode === "login" && (
              <p className="auth-note"><Icon name="info" size={15} /> Пароль не нужен: учебный API идентифицирует пользователя по e-mail.</p>
            )}

            <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={loading}>
              {loading ? "Подождите…" : mode === "login" ? "Войти" : "Зарегистрироваться"}
              {!loading && <Icon name="arrowRight" size={18} />}
            </button>
          </form>

          <p className="auth-terms">Продолжая, вы соглашаетесь с <a href="#/help">правилами сервиса</a> и обработкой персональных данных.</p>
        </div>
      </div>
    </div>
  );
}
