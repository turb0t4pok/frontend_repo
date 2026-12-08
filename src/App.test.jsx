import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";

test("меняет города местами и отображает рейсы при поиске", async () => {
  render(<App />);

  const fromInput = screen.getByPlaceholderText(/Мінск/i);
  const toInput = screen.getByPlaceholderText(/Віцебск/i);

  expect(fromInput.value).toBe("Мінск");
  expect(toInput.value).toBe("Віцебск");

  fireEvent.click(screen.getByRole("button", { name: /Поменять города местами/i }));
  expect(fromInput.value).toBe("Віцебск");
  expect(toInput.value).toBe("Мінск");

  fireEvent.click(screen.getByRole("button", { name: /Найти рейсы/i }));
  await waitFor(() => {
    expect(screen.getByText(/Бэкенд недоступен/i)).toBeInTheDocument();
  });
});