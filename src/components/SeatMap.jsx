import Icon from "./Icon.jsx";

function chunk(list, size) {
  const rows = [];
  for (let index = 0; index < list.length; index += size) rows.push(list.slice(index, index + size));
  return rows;
}

export default function SeatMap({ seats, selectedId, onSelect, disabled = false }) {
  const sorted = [...seats].sort((a, b) => a.number - b.number);
  const rows = chunk(sorted, 4);

  return (
    <div className={`seat-map ${disabled ? "is-disabled" : ""}`.trim()}>
      <div className="seat-map__front">
        <span className="seat-map__driver" aria-hidden="true">
          <Icon name="bus" size={18} /> Водитель
        </span>
        <span className="seat-map__door">Вход</span>
      </div>

      <div className="seat-map__cabin" role="group" aria-label="Схема мест в автобусе">
        {rows.map((row, rowIndex) => {
          const left = row.slice(0, 2);
          const right = row.slice(2);
          return (
            <div className="seat-map__row" key={rowIndex}>
              <div className="seat-map__side">
                {left.map((seat) => (
                  <button
                    key={seat.id}
                    type="button"
                    className={`seat ${selectedId === seat.id ? "is-selected" : ""} ${!seat.available ? "is-taken" : ""}`.trim()}
                    onClick={() => seat.available && onSelect?.(seat)}
                    disabled={disabled || !seat.available}
                    aria-pressed={selectedId === seat.id}
                    aria-label={`Место ${seat.number}, ${seat.available ? "свободно" : "занято"}`}
                  >
                    <Icon name="seat" size={16} />
                    <span>{seat.number}</span>
                  </button>
                ))}
              </div>
              <div className="seat-map__aisle" aria-hidden="true" />
              <div className="seat-map__side">
                {right.map((seat) => (
                  <button
                    key={seat.id}
                    type="button"
                    className={`seat ${selectedId === seat.id ? "is-selected" : ""} ${!seat.available ? "is-taken" : ""}`.trim()}
                    onClick={() => seat.available && onSelect?.(seat)}
                    disabled={disabled || !seat.available}
                    aria-pressed={selectedId === seat.id}
                    aria-label={`Место ${seat.number}, ${seat.available ? "свободно" : "занято"}`}
                  >
                    <Icon name="seat" size={16} />
                    <span>{seat.number}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="seat-map__legend" aria-hidden="true">
        <span><i className="legend-dot legend-dot--free" /> свободно</span>
        <span><i className="legend-dot legend-dot--selected" /> выбрано</span>
        <span><i className="legend-dot legend-dot--taken" /> занято</span>
      </div>
    </div>
  );
}
