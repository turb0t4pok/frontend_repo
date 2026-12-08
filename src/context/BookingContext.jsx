import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { getBooking, setBooking as persistBooking } from "../utils/storage.js";

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [booking, setBookingState] = useState(() => getBooking());

  const setBooking = useCallback((value) => {
    persistBooking(value);
    setBookingState(value);
  }, []);

  const clearBooking = useCallback(() => {
    persistBooking(null);
    setBookingState(null);
  }, []);

  const value = useMemo(() => ({ booking, setBooking, clearBooking }), [booking, setBooking, clearBooking]);
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking must be used inside BookingProvider");
  return context;
}
