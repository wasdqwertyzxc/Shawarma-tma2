# Шаверма в Telegram

Telegram Mini App для заказа уличной шавермы в Приднестровье (ПМР): меню по категориям, корзина, оформление заказа (доставка или самовывоз, оплата при получении) и статусы заказа, которые обновляются сами. Оператор ведёт меню и ленту заказов, а бот пишет клиенту, когда статус меняется.

**Открыть:** https://t.me/ВАШ_БОТ/app  <!-- замените на свою ссылку после /newapp в @BotFather -->

## Региональные настройки (ПМР)

- Цены и суммы — в приднестровских рублях, целыми числами (`45 руб.`).
- Телефон — номер ПМР: `+373` и 8 цифр (`+373 777 12345`); местный формат `0777 12345` сервер приводит к `+37377712345`.
- Адрес доставки — свободным текстом, например `г. Тирасполь, ул. 25 Октября, 101, кв. 5`.
- Время заказов показывается по часовому поясу ПМР (`Europe/Chisinau`).
- Поля ввода: в телефоне только цифры, пробел, скобки, дефис и `+` в начале; в названиях и адресе — буквы, цифры, пробел и `. , - ( ) « » " ' № % /`; в комментарии и описании ещё `! ? : +` и переводы строк. Символы вроде `_ = ; < > { } [ ] \ | $ @ &` и обратная кавычка не вводятся, а сервер отклоняет их с кодом 400.
- Фото блюд в тестовом меню — живые фотографии с Unsplash (бесплатная лицензия Unsplash), ссылки на images.unsplash.com.

## Стек

- Vite + React + TypeScript, react-router
- Официальный скрипт `telegram-web-app.js` + типы `@types/telegram-web-app`
- Vercel (хостинг и Vercel Functions в папке `api/`)
- Postgres от Neon, драйвер `@neondatabase/serverless`
- Проверка initData: `@tma.js/init-data-node@2`
- Обновление статуса: опрос сервера раз в 5 секунд + сообщение от бота

## Как запустить локально

```bash
npm i
npx vercel login
npx vercel link
npx vercel env pull .env
```

Допишите в `.env` свои `BOT_TOKEN`, `ADMIN_IDS` (локально — `999999` и ваш ID через запятую) и `ALLOW_MOCK_AUTH=1` (список — в `.env.example`). Затем:

```bash
npm run db:migrate   # или npm run db:seed — миграции + тестовое меню
npx vercel dev       # http://localhost:3000
```

Мок-режим (только локально, в dev-сборке):

- http://localhost:3000/?mock=client — клиент (ID 111111)
- http://localhost:3000/?mock=admin — оператор (ID 999999)
- `?mock=off` — выключить, `&theme=dark` — тёмная тема, `?eruda` — консоль на экране

Проверка типов: `npm run typecheck`. Сборка: `npm run build`.

## Переменные окружения

| Переменная | Что это | Где нужна | Секрет |
|---|---|---|---|
| `BOT_TOKEN` | Токен бота от @BotFather | сервер (Vercel: Production, Preview, Sensitive) | да |
| `ADMIN_IDS` | Telegram ID операторов через запятую | сервер | нет |
| `DATABASE_URL` | Строка подключения к Neon (создаётся интеграцией) | сервер | да |
| `DATABASE_URL_UNPOOLED` | Прямое подключение к Neon, для миграций | скрипт миграций | да |
| `ALLOW_MOCK_AUTH` | Мок-авторизация, `1` — только в локальном `.env` | локально | на Vercel не задавать |

## API

Все адреса требуют заголовок `Authorization: tma <initData>`.

| Метод и путь | Кто | Принимает | Возвращает |
|---|---|---|---|
| `GET /api/me` | все | — | `{user: {id, firstName, isAdmin}}` |
| `GET /api/menu` | все | `?all=1` — со скрытыми (только оператор) | `{categories, items}` |
| `GET /api/orders` | клиент — свои; оператор с `?scope=all` — все | `?scope=all&status=active\|new\|…` | `{orders}` |
| `POST /api/orders` | все | `{items: [{itemId, qty}], deliveryType, address?, phone, comment?}` | `201 {order}` |
| `GET /api/orders/:id` | владелец или оператор | — | `{order}`; чужой — 404 |
| `PATCH /api/orders/:id` | оператор — любой статус; клиент — только отмена своего «Новый» | `{status}` | `{order}` |
| `POST /api/admin/categories` | оператор | `{name, sort?}` | `201 {category}` |
| `PATCH /api/admin/categories/:id` | оператор | `{name?, sort?, isHidden?}` | `{category}` |
| `POST /api/admin/items` | оператор | `{categoryId, name, price, description?, photoUrl?, isAvailable?, isHidden?, sort?}` | `201 {item}` |
| `PATCH /api/admin/items/:id` | оператор | те же поля, все необязательные | `{item}` |

Ошибки — `{"error": "текст"}` с кодами 400, 401, 403, 404, 409, 500.

## Бонусы

- Виброотклик (HapticFeedback): «+» в меню, оформление заказа, смена статуса у оператора.
