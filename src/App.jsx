import { Component } from "react";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { BookingProvider } from "./context/BookingContext.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import BottomNav from "./components/BottomNav.jsx";
import HomePage from "./pages/HomePage.jsx";
import TripsPage from "./pages/TripsPage.jsx";
import SeatPage from "./pages/SeatPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import TicketsPage from "./pages/TicketsPage.jsx";
import TicketPage from "./pages/TicketPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AssistantPage from "./pages/AssistantPage.jsx";
import HelpPage from "./pages/HelpPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import { useHashRoute, useScrollTop } from "./hooks/useHashRoute.js";
import StatusBanner from "./components/StatusBanner.jsx";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="page">
          <div className="container container--narrow">
            <StatusBanner tone="danger" title="Что-то пошло не так">
              {this.state.error.message}. Обновите страницу или вернитесь на главную.
            </StatusBanner>
            <a href="#/" className="btn btn--primary">На главную</a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function renderRoute(route) {
  const path = route.path.replace(/\/+$/, "") || "/";

  if (path === "/") return <HomePage />;
  if (path === "/trips") return <TripsPage route={route} />;
  if (/^\/trips\/[^/]+$/.test(path)) return <SeatPage route={route} />;
  if (path === "/checkout") return <CheckoutPage />;
  if (path === "/tickets") return <TicketsPage />;
  if (/^\/tickets\/[^/]+$/.test(path)) return <TicketPage route={route} />;
  if (path === "/login") return <LoginPage route={route} />;
  if (path === "/assistant") return <AssistantPage />;
  if (path === "/help") return <HelpPage />;
  if (path === "/profile") return <ProfilePage />;
  return <NotFoundPage />;
}

function Shell() {
  const route = useHashRoute();
  useScrollTop(route.path);

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Перейти к содержимому
      </a>
      <Header path={route.path} />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary>{renderRoute(route)}</ErrorBoundary>
      </main>
      <Footer />
      <BottomNav path={route.path} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BookingProvider>
            <Shell />
          </BookingProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
