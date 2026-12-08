import { describe, expect, test } from "vitest";
import { dateKey, formatDuration, formatPrice, formatTime, plural, statusLabel } from "./format.js";

describe("format helpers", () => {
  test("formats prices with ru locale and currency", () => {
    expect(formatPrice(31)).toBe("31,00 BYN");
    expect(formatPrice("22.8")).toBe("22,80 BYN");
    expect(formatPrice(null)).toBe("— BYN");
  });

  test("calculates trip duration", () => {
    expect(formatDuration("2026-12-09T09:00:00Z", "2026-12-09T12:30:00Z")).toBe("3 ч 30 мин");
    expect(formatDuration("2026-12-09T09:00:00Z", "2026-12-09T09:45:00Z")).toBe("45 мин");
  });

  test("builds Minsk date keys", () => {
    expect(dateKey("2026-12-09T22:30:00Z")).toBe("2026-12-10");
  });

  test("formats time in Europe/Minsk", () => {
    expect(formatTime("2026-12-09T09:00:00Z")).toBe("12:00");
  });

  test("pluralises Russian nouns", () => {
    expect(plural(1, "рейс", "рейса", "рейсов")).toBe("рейс");
    expect(plural(3, "рейс", "рейса", "рейсов")).toBe("рейса");
    expect(plural(11, "рейс", "рейса", "рейсов")).toBe("рейсов");
  });

  test("translates statuses", () => {
    expect(statusLabel("active")).toBe("Действителен");
    expect(statusLabel("refunded")).toBe("Возвращён");
    expect(statusLabel("custom")).toBe("custom");
  });
});
