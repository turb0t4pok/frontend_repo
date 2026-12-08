import EmptyState from "../components/EmptyState.jsx";
import { useDocumentTitle } from "../hooks/useHashRoute.js";

export default function NotFoundPage() {
  useDocumentTitle("Страница не найдена");
  return (
    <div className="page">
      <div className="container container--narrow">
        <EmptyState
          icon="search"
          title="Страница не найдена"
          action={<><a href="#/" className="btn btn--primary">На главную</a> <a href="#/tickets" className="btn btn--ghost">Мои билеты</a></>}
        >
          Похоже, ссылка устарела. Начните с поиска рейса — это займёт пару секунд.
        </EmptyState>
      </div>
    </div>
  );
}
