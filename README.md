# MOONPAWS · PETVERSE

Telegram Mini App — мобильная 2D pixel-art creature-collector RPG. Репозиторий: React + TypeScript + Phaser 3, Express API, Prisma и PostgreSQL.

## Реализовано в вертикальном срезе
- Phaser-поляна Лунолесья: движение клавишами WASD/стрелками и тапом.
- Профиль игрока, Люми, кормление, ресурсы и сохранение состояния через API.
- Три региона с ограничением по уровню, случайные встречи, серверный расчёт простого PvE-боя и попытка поимки.
- Бестиарий, лавка с пятью кормами, использование предметов и три одноразовые награды за задания.
- Telegram `initData` HMAC-SHA256 validation.
- PostgreSQL-модели игрока, питомца, коллекции, инвентаря, заданий и игровых событий.
- Railway config, GitHub Actions, переменные окружения и инструкции.

Это расширенный вертикальный срез, не законченная игра. Полный перечень реализованного и отсутствующего — `docs/IMPLEMENTED_SCOPE.md`.

## Требования
- Node.js 20+
- PostgreSQL 14+
- Telegram Bot Token для реального запуска в Telegram

## Локальный запуск
```bash
npm install
cp .env.example server/.env
# Заполни DATABASE_URL и BOT_TOKEN в server/.env
npm run db:generate -w server
npm run db:migrate -w server
npm run dev
```
Открой `http://localhost:5173`. Обычный браузер открывает локальный демонстрационный режим без серверного сохранения. Для реального сохранения нужен запуск Mini App из Telegram с валидным токеном и PostgreSQL.

## Проверки и production build
```bash
npm run verify
npm run check
npm run build
npm start
```
`npm start` применяет Prisma migrations и запускает API. Не используй `prisma db push` на production.

## Деплой
Смотри `docs/DEPLOY_RAILWAY.md`. Перед публичным запуском обязательно пройти реальную установку зависимостей, TypeScript check, Prisma migration, Telegram auth и тесты на мобильном устройстве. Текущий отчёт — `BUILD_CHECK_REPORT.md`.

## Browser demo

Open the client with `npm run dev -w client` after installing dependencies. Outside Telegram, the demo runs locally and stores the current player, caught species, inventory, claimed starter quests and simple progression flags in the browser's `localStorage`. This is device-local demo data, not a cloud account. Inside Telegram, the client requests the server state and uses the API for supported actions.

The full design reference is in [`docs/GAME_DESIGN.md`](docs/GAME_DESIGN.md). The implementation boundary and unverified release gates are in [`docs/BUILD_STATUS.md`](docs/BUILD_STATUS.md) and [`docs/IMPLEMENTED_SCOPE.md`](docs/IMPLEMENTED_SCOPE.md).
