import Icon from "./Icon.jsx";

const ICONS = { info: "info", warning: "alert", danger: "alert", success: "check" };

export default function StatusBanner({ tone = "info", title, children, action, icon }) {
  return (
    <div className={`status-banner status-banner--${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <span className="status-banner__icon" aria-hidden="true">
        <Icon name={icon ?? ICONS[tone] ?? "info"} size={20} />
      </span>
      <div className="status-banner__body">
        {title && <strong>{title}</strong>}
        {children && <div>{children}</div>}
      </div>
      {action && <div className="status-banner__action">{action}</div>}
    </div>
  );
}
