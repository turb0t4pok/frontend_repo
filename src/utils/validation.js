export const MIN_DATE = () => {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export function validateSearch(values) {
  const errors = {};
  if (!values.from || !values.from.trim()) errors.from = "Укажите город отправления";
  if (!values.to || !values.to.trim()) errors.to = "Укажите город назначения";
  if (values.from && values.to && values.from.trim().toLowerCase() === values.to.trim().toLowerCase()) {
    errors.to = "Города отправления и назначения должны отличаться";
  }
  if (values.date && values.date < MIN_DATE()) errors.date = "Дата не может быть в прошлом";
  const passengers = Number(values.passengers ?? 1);
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > 4) {
    errors.passengers = "От 1 до 4 пассажиров";
  }
  if (values.maxPrice !== "" && values.maxPrice !== undefined && values.maxPrice !== null) {
    const price = Number(values.maxPrice);
    if (!Number.isFinite(price) || price <= 0) errors.maxPrice = "Введите положительную сумму";
  }
  return errors;
}

export function validateEmail(value = "") {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function validatePhone(value = "") {
  if (!value.trim()) return true;
  return /^\+?[\d\s()-]{7,20}$/.test(value.trim());
}

export function validateLogin({ email }) {
  const errors = {};
  if (!validateEmail(email || "")) errors.email = "Введите корректный e-mail";
  return errors;
}

export function validateRegister({ name, email, phone }) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = "Укажите имя (минимум 2 символа)";
  if (!validateEmail(email || "")) errors.email = "Введите корректный e-mail";
  if (!validatePhone(phone || "")) errors.phone = "Проверьте формат телефона";
  return errors;
}

export function validateCheckout({ name, phone, agreement }) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = "Укажите имя пассажира";
  if (!validatePhone(phone || "")) errors.phone = "Укажите телефон для связи";
  if (!agreement) errors.agreement = "Подтвердите согласие с правилами перевозки";
  return errors;
}
