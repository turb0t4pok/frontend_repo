const API_BASE = (import.meta.env.VITE_API_URL || "https://hci-10-backend-api-group-2.onrender.com").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function errorMessage(payload, status) {
  if (payload && typeof payload === "object") {
    if (typeof payload.detail === "string") return payload.detail;
    if (Array.isArray(payload.detail) && payload.detail.length) {
      return payload.detail
        .map((item) => item.msg || item.message || "Некорректное значение")
        .join("; ");
    }
    if (typeof payload.message === "string") return payload.message;
  }
  if (status === 401) return "Требуется вход в аккаунт";
  if (status === 403) return "Недостаточно прав";
  if (status === 404) return "Данные не найдены";
  if (status === 409) return "Данные уже изменились. Обновите страницу";
  if (status >= 500) return "Сервер временно недоступен";
  return `Ошибка запроса (${status})`;
}

export async function request(path, { method = "GET", body, token, signal, timeout = 15000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const onAbort = () => controller.abort();
  if (signal) signal.addEventListener("abort", onAbort, { once: true });

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal
    });

    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json().catch(() => null)
      : await response.text().catch(() => "");

    if (!response.ok) {
      throw new ApiError(errorMessage(payload, response.status), response.status, payload);
    }
    return payload;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === "AbortError") {
      throw new ApiError("Превышено время ожидания ответа сервера", 0, null);
    }
    throw new ApiError("Нет связи с сервером. Проверьте подключение к интернету", 0, error);
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onAbort);
  }
}

export { API_BASE };
