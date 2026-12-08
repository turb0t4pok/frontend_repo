const TZ = "Europe/Minsk";

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  timeZone: TZ,
  day: "numeric",
  month: "long"
});

const weekdayFormatter = new Intl.DateTimeFormat("ru-RU", {
  timeZone: TZ,
  weekday: "short",
  day: "numeric",
  month: "short"
});

const timeFormatter = new Intl.DateTimeFormat("ru-RU", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit"
});

const fullFormatter = new Intl.DateTimeFormat("ru-RU", {
  timeZone: TZ,
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit"
});

const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatPrice(value, withCurrency = true) {
  if (value === null || value === undefined || value === "") return withCurrency ? "— BYN" : "—";
  const number = Number(value);
  if (!Number.isFinite(number)) return withCurrency ? "— BYN" : "—";
  return `${moneyFormatter.format(number)}${withCurrency ? " BYN" : ""}`;
}

export function formatDate(value) {
  const date = toDate(value);
  return date ? dateFormatter.format(date) : "—";
}

export function formatDateShort(value) {
  const date = toDate(value);
  return date ? weekdayFormatter.format(date).replace(".", "") : "—";
}

export function formatTime(value) {
  const date = toDate(value);
  return date ? timeFormatter.format(date) : "—";
}

export function formatDateTime(value) {
  const date = toDate(value);
  return date ? fullFormatter.format(date) : "—";
}

export function formatDuration(from, to) {
  const start = toDate(from);
  const end = toDate(to);
  if (!start || !end) return "—";
  const minutes = Math.max(0, Math.round((end - start) / 60000));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} мин`;
  return `${hours} ч ${rest ? `${rest} мин` : ""}`.trim();
}

export function dateKey(value) {
  const date = toDate(value);
  if (!date) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function todayKey() {
  return dateKey(new Date());
}

export function addDaysKey(days, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export function isPast(value) {
  const date = toDate(value);
  return date ? date.getTime() < Date.now() - 60 * 1000 : false;
}

export function plural(count, one, few, many) {
  const value = Math.abs(Number(count));
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

export function statusLabel(status) {
  const map = {
    active: "Действителен",
    valid: "Действителен",
    used: "Использован",
    refunded: "Возвращён",
    cancelled: "Отменён",
    canceled: "Отменён",
    scheduled: "По расписанию",
    delayed: "Задержан",
    departed: "Отправлен",
    pending: "Ожидает оплаты",
    paid: "Оплачен",
    succeeded: "Оплачен"
  };
  return map[String(status).toLowerCase()] ?? status ?? "Неизвестно";
}

export function statusTone(status) {
  const key = String(status).toLowerCase();
  if (["active", "valid", "paid", "succeeded", "scheduled"].includes(key)) return "success";
  if (["used", "refunded", "cancelled", "canceled"].includes(key)) return "muted";
  if (["delayed", "pending"].includes(key)) return "warning";
  return "info";
}

export function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function normalizeCity(value = "") {
  return value
    .trim()
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/і/g, "и")
    .replace(/ў/g, "у");
}

export function pickCity(input, cities) {
  const normalized = normalizeCity(input);
  if (!normalized) return "";
  return cities.find((city) => normalizeCity(city).startsWith(normalized) || normalized.includes(normalizeCity(city))) || input.trim();
}
