import { useState } from "react";
import Icon from "./Icon.jsx";
import { addDaysKey } from "../utils/format.js";
import { validateSearch } from "../utils/validation.js";
import { CITY_CATALOG } from "../utils/assistant.js";

const DEFAULTS = {
  from: "Мінск",
  to: "Віцебск",
  date: addDaysKey(0),
  passengers: "1",
  maxPrice: ""
};

export default function SearchForm({ initial, onSubmit, compact = false, submitLabel = "Найти билеты" }) {
  const [values, setValues] = useState(() => ({ ...DEFAULTS, ...initial }));
  const [errors, setErrors] = useState({});

  const update = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSwap = () => {
    setValues((current) => ({ ...current, from: current.to, to: current.from }));
    setErrors({});
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateSearch(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = document.querySelector("[aria-invalid='true']");
      first?.focus();
      return;
    }
    onSubmit?.({
      from: values.from.trim(),
      to: values.to.trim(),
      date: values.date,
      passengers: Number(values.passengers),
      maxPrice: values.maxPrice
    });
  };

  return (
    <form className={`search-form ${compact ? "search-form--compact" : ""}`.trim()} onSubmit={handleSubmit} noValidate data-testid="search-form">
      <div className="search-form__route">
        <div className={`field search-form__field ${errors.from ? "field--error" : ""}`.trim()}>
          <label htmlFor="search-from">Откуда</label>
          <div className="field__control">
            <Icon name="pin" size={18} />
            <input
              id="search-from"
              name="from"
              type="text"
              list="city-list"
              autoComplete="off"
              value={values.from}
              onChange={update("from")}
              aria-invalid={Boolean(errors.from)}
              aria-describedby={errors.from ? "search-from-error" : undefined}
              placeholder="Например, Мінск"
            />
          </div>
          {errors.from && <span className="field__error" id="search-from-error">{errors.from}</span>}
        </div>

        <button type="button" className="swap-button" onClick={handleSwap} aria-label="Поменять города местами" title="Поменять города местами">
          <Icon name="swap" size={18} />
        </button>

        <div className={`field search-form__field ${errors.to ? "field--error" : ""}`.trim()}>
          <label htmlFor="search-to">Куда</label>
          <div className="field__control">
            <Icon name="pin" size={18} />
            <input
              id="search-to"
              name="to"
              type="text"
              list="city-list"
              autoComplete="off"
              value={values.to}
              onChange={update("to")}
              aria-invalid={Boolean(errors.to)}
              aria-describedby={errors.to ? "search-to-error" : undefined}
              placeholder="Например, Віцебск"
            />
          </div>
          {errors.to && <span className="field__error" id="search-to-error">{errors.to}</span>}
        </div>
      </div>

      <div className="search-form__meta">
        <div className={`field ${errors.date ? "field--error" : ""}`.trim()}>
          <label htmlFor="search-date">Дата</label>
          <div className="field__control">
            <Icon name="calendar" size={18} />
            <input
              id="search-date"
              name="date"
              type="date"
              value={values.date}
              min={addDaysKey(0)}
              onChange={update("date")}
              aria-invalid={Boolean(errors.date)}
            />
          </div>
          {errors.date && <span className="field__error">{errors.date}</span>}
        </div>

        <div className={`field ${errors.passengers ? "field--error" : ""}`.trim()}>
          <label htmlFor="search-passengers">Пассажиры</label>
          <div className="field__control">
            <Icon name="user" size={18} />
            <select id="search-passengers" name="passengers" value={values.passengers} onChange={update("passengers")}>
              <option value="1">1 пассажир</option>
              <option value="2">2 пассажира</option>
              <option value="3">3 пассажира</option>
              <option value="4">4 пассажира</option>
            </select>
          </div>
        </div>

        <div className={`field search-form__price ${errors.maxPrice ? "field--error" : ""}`.trim()}>
          <label htmlFor="search-price">Цена до, BYN <span>необязательно</span></label>
          <div className="field__control">
            <Icon name="filter" size={18} />
            <input
              id="search-price"
              name="maxPrice"
              type="number"
              inputMode="decimal"
              min="1"
              step="0.5"
              placeholder="Любая"
              value={values.maxPrice}
              onChange={update("maxPrice")}
              aria-invalid={Boolean(errors.maxPrice)}
            />
          </div>
          {errors.maxPrice && <span className="field__error">{errors.maxPrice}</span>}
        </div>

        <button type="submit" className="btn btn--primary search-form__submit" data-testid="search-submit">
          <Icon name="search" size={19} />
          <span>{submitLabel}</span>
        </button>
      </div>

      <datalist id="city-list">
        {CITY_CATALOG.map((city) => <option key={city.name} value={city.name} />)}
      </datalist>
    </form>
  );
}
