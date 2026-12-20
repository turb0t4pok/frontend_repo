# KVITOK — E2E/API тесты (Playwright + TypeScript)

## Установка
    cd e2e && npm ci && npx playwright install
    cp .env.example .env

## Запуск
    npx playwright test                       # всё
    npx playwright test --project=chromium    # браузер
    npx playwright test tests/ui/auth.spec.ts # файл
    npx playwright test -g "AUTH-02"          # один тест
    npx playwright test --headed | --ui       # headed / UI mode
    npx playwright test --project=api         # API
    npx playwright show-report

## Архитектура
- pages/ — Page Object (действия и чтение состояния, без assert)
- tests/ui, tests/api — сценарии
- fixtures/data.ts — тестовые данные и границы
- auth.setup.ts — вход и сохранение storageState

## Переменные окружения
BASE_URL, API_URL, TEST_EMAIL, TIMEOUT, CI, WEB_DIR (по умолчанию `..`), NO_WEBSERVER

## CI
GitHub Actions: .github/workflows/e2e.yml (lint, unit, Playwright, k6). Отчёт Playwright публикуется артефактом `playwright-report`.
