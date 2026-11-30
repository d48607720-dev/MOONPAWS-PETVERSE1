# Развёртывание MOONPAWS на GitHub + Railway

## 1. GitHub
1. Создай пустой репозиторий `moonpaws-petverse`.
2. Загрузи **содержимое** папки MOONPAWS (не архив) в корень репозитория.
3. Не загружай `.env`, токены и пароли. `.gitignore` уже исключает секреты.

## 2. Railway
1. Создай проект Railway → Deploy from GitHub Repo → выбери `moonpaws-petverse`.
2. Добавь PostgreSQL через Add Service → Database → PostgreSQL.
3. В Variables приложения добавь `DATABASE_URL` со ссылкой на переменную Railway PostgreSQL (обычно `${{Postgres.DATABASE_URL}}`, имя сервиса может отличаться).
4. Добавь `BOT_TOKEN` (токен BotFather), `TELEGRAM_BOT_USERNAME`, `ADMIN_TELEGRAM_ID`, `NODE_ENV=production`.
5. После первого деплоя сгенерируй домен в Settings → Networking → Generate Domain и установи `WEBAPP_URL=https://ТВОЙ-ДОМЕН`.
6. Выполни миграции из Railway Shell: `npm run db:generate -w server && npm run db:push -w server`. Для постоянной схемы перед публичным запуском создай миграцию Prisma и используй `prisma migrate deploy`.
7. Проверь `https://ТВОЙ-ДОМЕН/health` — должен вернуться JSON с `ok: true`.

## 3. Telegram
1. В BotFather настрой Mini App / Main App URL на Railway HTTPS-домен.
2. Запусти бота и открой Mini App из Telegram.
3. Сервер проверяет `Telegram.WebApp.initData` подписью HMAC-SHA256. Никогда не передавай BOT_TOKEN во фронтенд.

## 4. Важно
- `ALLOW_DEV_AUTH=true` допустим только локально. В Railway удали эту переменную или поставь `false`.
- Это стартовый вертикальный срез: сцена Лунолесья, профиль, спутник Люми, кормление и серверное сохранение. Полная игра из ТЗ (все регионы, бои, 12 существ, квестовый движок, инвентарь, NPC, админка и MoonClips) требует следующих итераций и тестов.
- Перед публичным запуском включи Prisma migrations, резервные копии БД, мониторинг и тесты.
