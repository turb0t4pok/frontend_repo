import { describe, expect, test } from "vitest";
import { validateCheckout, validateEmail, validateLogin, validateRegister, validateSearch } from "./validation.js";

describe("form validation", () => {
  test("validates search", () => {
    expect(validateSearch({ from: "", to: "", date: "2000-01-01", passengers: 0 })).toMatchObject({
      from: expect.any(String),
      to: expect.any(String),
      date: expect.any(String),
      passengers: expect.any(String)
    });
    expect(validateSearch({ from: "Мінск", to: "Віцебск", date: "2999-01-01", passengers: 1 })).toEqual({});
    expect(validateSearch({ from: "Мінск", to: "мінск", date: "2999-01-01", passengers: 1 }).to).toBeTruthy();
  });

  test("validates email and registration", () => {
    expect(validateEmail("user@example.com")).toBe(true);
    expect(validateEmail("bad@")).toBe(false);
    expect(validateRegister({ name: "Я", email: "bad", phone: "abc" })).toMatchObject({
      name: expect.any(String),
      email: expect.any(String),
      phone: expect.any(String)
    });
    expect(validateLogin({ email: "user@example.com" })).toEqual({});
  });

  test("validates checkout consent", () => {
    expect(validateCheckout({ name: "Иван", phone: "+375291112233", agreement: false })).toMatchObject({
      agreement: expect.any(String)
    });
    expect(validateCheckout({ name: "Иван", phone: "+375291112233", agreement: true })).toEqual({});
  });
});
