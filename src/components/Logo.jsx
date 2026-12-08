export default function Logo({ className = "" }) {
  return (
    <span className={`logo ${className}`.trim()}>
      <svg className="logo__mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <rect width="48" height="48" rx="12" fill="var(--logo-bg, #0b1020)" />
        <path
          d="M9 16.5A3.5 3.5 0 0 1 12.5 13h23a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 0 0 7v4a3.5 3.5 0 0 1-3.5 3.5h-23A3.5 3.5 0 0 1 9 31.5v-4a3.5 3.5 0 0 0 0-7z"
          fill="#ffcf3f"
        />
        <path d="M18 17.5v13M18 24l7.5-6.5M18 24l7.5 6.5" stroke="#0b1020" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="32" cy="24" r="2" fill="#0b1020" />
      </svg>
      <span className="logo__text">
        <strong>KVITOK</strong>
        <small>билеты на автобус</small>
      </span>
    </span>
  );
}
