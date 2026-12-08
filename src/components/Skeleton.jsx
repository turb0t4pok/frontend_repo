export function TripCardSkeleton() {
  return (
    <div className="skeleton-trip" aria-hidden="true">
      <div className="skeleton skeleton--line skeleton--sm" />
      <div className="skeleton-trip__row">
        <div className="skeleton skeleton--time" />
        <div className="skeleton skeleton--track" />
        <div className="skeleton skeleton--time" />
      </div>
      <div className="skeleton skeleton--line" />
    </div>
  );
}

export function TripListSkeleton({ count = 3 }) {
  return (
    <div className="trip-list" aria-busy="true" aria-label="Загрузка рейсов">
      {Array.from({ length: count }, (_, index) => <TripCardSkeleton key={index} />)}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container page" aria-busy="true" aria-label="Загрузка страницы">
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--subtitle" />
      <div className="skeleton skeleton--panel" />
      <TripListSkeleton count={2} />
    </div>
  );
}

export function InlineSpinner({ label = "Загрузка" }) {
  return (
    <span className="spinner-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
