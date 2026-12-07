import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const FALLBACK_TRIPS = [
  {
    id: 1,
    origin_point: "Мінск",
    destination_point: "Віцебск",
    bus_number: "AK 1111-1",
    bus_model: "Mercedes-Benz Sprinter",
    departure_time: "2026-12-08T09:00:00Z",
    price: "31.00"
  },
  {
    id: 2,
    origin_point: "Мінск",
    destination_point: "Брэст",
    bus_number: "AK 2222-7",
    bus_model: "MAZ 251",
    departure_time: "2026-12-08T12:30:00Z",
    price: "25.00"
  }
];

export default function App() {
  const [fromCity, setFromCity] = useState("Мінск");
  const [toCity, setToCity] = useState("Віцебск");
  const [maxPrice, setMaxPrice] = useState("");
  const [trips, setTrips] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSwap = () => {
    setFromCity(toCity);
    setToCity(fromCity);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage("");

    try {
      const params = new URLSearchParams();
      if (fromCity.trim()) params.set("from", fromCity.trim());
      if (toCity.trim()) params.set("to", toCity.trim());
      if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());

      const res = await fetch(`${API_BASE}/trips?${params.toString()}`);
      if (!res.ok) throw new Error("API вернул ошибку");
      const data = await res.json();
      setTrips(data);
      if (data.length === 0) {
        setStatusMessage("Рейсы по заданным параметрам не найдены.");
      }
    } catch {
      const filtered = FALLBACK_TRIPS.filter((t) => {
        const matchFrom = !fromCity.trim() || t.origin_point.toLowerCase().includes(fromCity.toLowerCase());
        const matchTo = !toCity.trim() || t.destination_point.toLowerCase().includes(toCity.toLowerCase());
        const matchPrice = !maxPrice.trim() || Number(t.price) <= Number(maxPrice);
        return matchFrom && matchTo && matchPrice;
      });
      setTrips(filtered);
      setStatusMessage("Бэкенд недоступен — показаны локальные демонстрационные рейсы.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 720, margin: "40px auto", padding: "0 16px", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ margin: 0 }}>KVITOK — Поиск рейса</h1>
        <span style={{ background: "#f5c518", padding: "4px 10px", borderRadius: 8, fontWeight: 700 }}>
          WEB MVP
        </span>
      </header>

      <form
        onSubmit={handleSearch}
        style={{
          display: "grid",
          gap: 12,
          padding: 20,
          border: "1px solid #e2e8f0",
          borderRadius: 12,
          background: "#f8fafc"
        }}
      >
        <label style={{ display: "grid", gap: 4 }}>
          <span>Откуда</span>
          <input
            type="text"
            value={fromCity}
            onChange={(e) => setFromCity(e.target.value)}
            placeholder="Например, Мінск"
            style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
          />
        </label>

        <button
          type="button"
          onClick={handleSwap}
          style={{ justifySelf: "start", padding: "6px 12px", borderRadius: 8, border: "1px solid #cbd5e1", cursor: "pointer" }}
        >
          Поменять города местами
        </button>

        <label style={{ display: "grid", gap: 4 }}>
          <span>Куда</span>
          <input
            type="text"
            value={toCity}
            onChange={(e) => setToCity(e.target.value)}
            placeholder="Например, Віцебск"
            style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
          />
        </label>

        <label style={{ display: "grid", gap: 4 }}>
          <span>Максимальная цена (BYN)</span>
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Не ограничена"
            style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: 12,
            borderRadius: 8,
            border: "none",
            background: "#0f172a",
            color: "#ffffff",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          {loading ? "Поиск..." : "Найти рейсы"}
        </button>
      </form>

      {statusMessage && (
        <p style={{ marginTop: 16, padding: 12, borderRadius: 8, background: "#fef9c3", color: "#713f12" }}>
          {statusMessage}
        </p>
      )}

      <section style={{ marginTop: 24, display: "grid", gap: 12 }}>
        {trips.map((trip) => (
          <article
            key={trip.id}
            style={{
              padding: 16,
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <div>
              <strong>
                {trip.origin_point} → {trip.destination_point}
              </strong>
              <div style={{ fontSize: 14, color: "#475569", marginTop: 4 }}>
                Автобус: {trip.bus_model} ({trip.bus_number})
              </div>
            </div>
            <div style={{ fontWeight: 700, fontSize: 18 }}>{trip.price} BYN</div>
          </article>
        ))}
      </section>
    </main>
  );
}