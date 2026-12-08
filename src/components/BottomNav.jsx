import Icon from "./Icon.jsx";

const ITEMS = [
  { href: "#/", label: "Поиск", icon: "search", match: "/" },
  { href: "#/tickets", label: "Билеты", icon: "ticket", match: "/tickets" },
  { href: "#/assistant", label: "Помощник", icon: "sparkles", match: "/assistant" },
  { href: "#/profile", label: "Профиль", icon: "user", match: "/profile" }
];

export default function BottomNav({ path }) {
  return (
    <nav className="bottom-nav" aria-label="Мобильная навигация">
      {ITEMS.map((item) => {
        const active = item.match === "/" ? path === "/" : path.startsWith(item.match);
        return (
          <a key={item.href} href={item.href} className={`bottom-nav__item ${active ? "is-active" : ""}`.trim()} aria-current={active ? "page" : undefined}>
            <Icon name={item.icon} size={22} />
            <span>{item.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
