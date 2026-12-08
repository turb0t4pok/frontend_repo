import { describe, expect, test } from "vitest";
import { extractCities, extractDate, extractMaxPrice, findCity, parseAssistantMessage } from "./assistant.js";

const TODAY = new Date("2026-12-09T10:00:00+03:00");

describe("assistant parser", () => {
  test("resolves Belarusian city aliases", () => {
    expect(findCity("Минск")).toBe("Мінск");
    expect(findCity("Брест")).toBe("Брэст");
    expect(findCity("Витебск")).toBe("Віцебск");
  });

  test("extracts a route and filters", () => {
    expect(extractCities("Найди рейс Мінск — Брэст на завтра")).toEqual(["Мінск", "Брэст"]);
    expect(extractMaxPrice("дешевле 30 BYN")).toBe("30");
    expect(extractMaxPrice("до 25,5 руб")).toBe("25.5");
  });

  test("parses relative dates", () => {
    expect(extractDate("на завтра", TODAY)).toBe("2026-12-10");
    expect(extractDate("послезавтра", TODAY)).toBe("2026-12-11");
    expect(extractDate("2026-09-01", TODAY)).toBe("2026-09-01");
  });

  test("detects search intent", () => {
    const parsed = parseAssistantMessage("Найди рейс Мінск — Віцебск на завтра до 40 BYN", { today: TODAY });
    expect(parsed).toMatchObject({
      intent: "search",
      from: "Мінск",
      to: "Віцебск",
      date: "2026-12-10",
      maxPrice: "40"
    });
  });

  test("detects seats, tickets, refund policy and refund quote", () => {
    expect(parseAssistantMessage("Свободные места на рейсе 12")).toMatchObject({ intent: "seats", tripId: 12 });
    expect(parseAssistantMessage("Покажи мои билеты")).toMatchObject({ intent: "tickets" });
    expect(parseAssistantMessage("Какие правила возврата билета?")).toMatchObject({ intent: "refund-policy" });
    expect(parseAssistantMessage("Сколько вернут за билет 7?")).toMatchObject({ intent: "refund-quote", ticketId: 7 });
  });

  test("falls back to unknown", () => {
    expect(parseAssistantMessage("расскажи анекдот")).toMatchObject({ intent: "unknown" });
  });
});
