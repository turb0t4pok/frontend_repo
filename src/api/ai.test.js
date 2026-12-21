import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  AI_PRESETS,
  buildSystemPrompt,
  clearAiConfig,
  completionsEndpoint,
  getAiConfig,
  isAiEnabled,
  runAiAssistant,
  saveAiConfig,
  suggestAiModel,
  testAiConnection
} from "./ai.js";

function jsonResponse(data, status = 200) {
  const text = JSON.stringify(data);
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => (String(name).toLowerCase() === "content-type" ? "application/json" : null) },
    json: async () => JSON.parse(text),
    text: async () => text
  };
}

describe("AI assistant module", () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete import.meta.env.VITE_AI_API_URL;
    delete import.meta.env.VITE_AI_API_KEY;
    delete import.meta.env.VITE_AI_MODEL;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("saves, reads and clears OpenAI-compatible config", () => {
    expect(isAiEnabled(getAiConfig())).toBe(false);
    const saved = saveAiConfig({ apiUrl: "https://openrouter.ai/api/v1/", apiKey: "secret", model: "gpt-4o-mini" });
    expect(isAiEnabled(saved)).toBe(true);
    expect(saved.apiUrl).toBe("https://openrouter.ai/api/v1/");
    expect(completionsEndpoint(saved.apiUrl)).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect(completionsEndpoint("https://api.openai.com/v1/chat/completions")).toBe("https://api.openai.com/v1/chat/completions");
    expect(isAiEnabled(clearAiConfig())).toBe(false);
  });

  test("derives OpenAI endpoint when only an API key is set", () => {
    const config = saveAiConfig({ apiKey: "sk-test", model: "" });
    expect(config.apiUrl).toBe("https://api.openai.com/v1");
    expect(config.model).toBe("gpt-4o-mini");
  });

  test("normalizes DeepSeek provider settings and heals old stored config", () => {
    expect(AI_PRESETS.find((preset) => preset.id === "deepseek")).toMatchObject({
      apiUrl: "https://api.deepseek.com",
      model: "deepseek-chat"
    });
    expect(suggestAiModel("api.deepseek.com", "gpt-4o-mini")).toBe("deepseek-chat");
    expect(suggestAiModel("https://api.deepseek.com/v1", "deepseek-reasoner")).toBe("deepseek-chat");
    expect(suggestAiModel("https://api.deepseek.com", "deepseek-chat")).toBe("deepseek-chat");

    window.localStorage.setItem("kvitok.aiConfig", JSON.stringify({
      apiUrl: "https://api.deepseek.com",
      apiKey: "sk-old",
      model: "gpt-4o-mini"
    }));
    expect(getAiConfig()).toEqual({
      apiUrl: "https://api.deepseek.com",
      apiKey: "sk-old",
      model: "deepseek-chat"
    });

    const saved = saveAiConfig({ apiUrl: "api.deepseek.com", apiKey: " Bearer sk-new ", model: "gpt-4o-mini" });
    expect(saved).toEqual({
      apiUrl: "https://api.deepseek.com",
      apiKey: "sk-new",
      model: "deepseek-chat"
    });
    expect(completionsEndpoint(saved.apiUrl)).toBe("https://api.deepseek.com/chat/completions");
  });

  test("tests the connection and reports readable provider errors", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({
      model: "deepseek-chat",
      choices: [{ message: { role: "assistant", content: "OK" } }]
    }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await testAiConnection({ apiUrl: "api.deepseek.com", apiKey: "Bearer sk-test", model: "gpt-4o-mini" });
    expect(result).toMatchObject({
      ok: true,
      model: "deepseek-chat",
      reply: "OK",
      config: { apiUrl: "https://api.deepseek.com", apiKey: "sk-test", model: "deepseek-chat" }
    });
    const [endpoint, options] = fetchMock.mock.calls[0];
    expect(endpoint).toBe("https://api.deepseek.com/chat/completions");
    expect(options.headers.Authorization).toBe("Bearer sk-test");
    expect(JSON.parse(options.body).model).toBe("deepseek-chat");

    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({
      error: { message: "Authentication Fails" }
    }, 401)));
    await expect(testAiConnection({
      apiUrl: "https://api.deepseek.com",
      apiKey: "sk-bad",
      model: "deepseek-chat"
    })).rejects.toThrow(/Неверный API-ключ или нет доступа \(401\).*Authentication Fails/);

    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({
      error: { message: "Model Not Exist" }
    }, 400)));
    await expect(testAiConnection({
      apiUrl: "https://api.deepseek.com",
      apiKey: "sk-test",
      model: "custom-model"
    })).rejects.toThrow(/проверьте модель «custom-model»/);
  });

  test("system prompt contains user context, policy and today's date", () => {
    const prompt = buildSystemPrompt({ user: { name: "Анна" }, isAuthenticated: true, today: new Date("2026-12-21T10:00:00+03:00") });
    expect(prompt).toContain("2026-12-21");
    expect(prompt).toContain("Анна");
    expect(prompt).toContain("100%");
    expect(prompt).toContain("KVITOK");
  });

  test("runs tool calls through the real loaders and returns final answer", async () => {
    const departure = new Date(Date.now() + 48 * 3600000).toISOString();
    const arrival = new Date(Date.now() + 52 * 3600000).toISOString();
    const aiResponses = [
      {
        choices: [{
          message: {
            role: "assistant",
            content: null,
            tool_calls: [{
              id: "call_1",
              type: "function",
              function: { name: "search_trips", arguments: JSON.stringify({ from: "Мінск", to: "Віцебск" }) }
            }]
          }
        }]
      },
      { choices: [{ message: { role: "assistant", content: "Нашёл рейс №5." } }] }
    ];
    const fetchMock = vi.fn(async (url) => {
      if (String(url).includes("/chat/completions")) return jsonResponse(aiResponses.shift());
      if (String(url).includes("/trips")) {
        return jsonResponse([{
          id: 5,
          origin_point: "Мінск",
          destination_point: "Віцебск",
          departure_time: departure,
          arrival_time: arrival,
          price: "31.00",
          bus_model: "Test Bus",
          bus_number: "AA 0001-1",
          status: "scheduled"
        }]);
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await runAiAssistant({
      text: "Найди рейс Мінск — Віцебск",
      config: { apiUrl: "https://ai.example/v1", apiKey: "test-key", model: "test-model" },
      isAuthenticated: false
    });

    expect(result.text).toBe("Нашёл рейс №5.");
    expect(result.trips).toHaveLength(1);
    expect(result.trips[0].id).toBe(5);
    expect(result.toolCalls).toContain("search_trips");
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const [endpoint, options] = fetchMock.mock.calls[0];
    expect(endpoint).toBe("https://ai.example/v1/chat/completions");
    expect(options.headers.Authorization).toBe("Bearer test-key");
    const requestBody = JSON.parse(options.body);
    expect(requestBody.model).toBe("test-model");
    expect(requestBody.tools.some((tool) => tool.function.name === "get_seat_map")).toBe(true);
  });

  test("throws a clear error when the model is not configured", async () => {
    await expect(runAiAssistant({ text: "Привет" })).rejects.toMatchObject({ code: "AI_NOT_CONFIGURED" });
  });
});
