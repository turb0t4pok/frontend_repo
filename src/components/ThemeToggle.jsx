import Icon from "./Icon.jsx";
import { useTheme } from "../context/ThemeContext.jsx";

export default function ThemeToggle({ compact = false }) {
  const { theme, toggleTheme } = useTheme();
  const next = theme === "dark" ? "светлую" : "тёмную";
  return (
    <button
      type="button"
      className={`icon-button theme-toggle ${compact ? "theme-toggle--compact" : ""}`.trim()}
      onClick={toggleTheme}
      aria-label={`Включить ${next} тему`}
      title={`Включить ${next} тему`}
      data-testid="theme-toggle"
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} size={19} />
    </button>
  );
}
