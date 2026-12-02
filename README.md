# Film!

Афиша кинотеатра: фронтенд на React, бэкенд на NestJS, база данных PostgreSQL.

Сайт: https://film-haaayla.nomorepartiessite.ru

API: https://api.film-haaayla.nomorepartiessite.ru/api/afisha/films

## Запуск через Docker

Скопируйте файл с настройками:

`cp .env.example .env`

Запустите проект:

`docker compose up -d --build`

Загрузите данные в базу:

`docker compose exec -T database psql -U prac -d prac < backend/test/prac.init.sql`

`docker compose exec -T database psql -U prac -d prac < backend/test/prac.films.sql`

`docker compose exec -T database psql -U prac -d prac < backend/test/prac.shedules.sql`

Первый файл покажет ожидаемую ошибку: база `prac` уже существует.

Сайт откроется на http://localhost, pgAdmin на http://localhost:8080. Логин и пароль для pgAdmin лежат в `.env`. Чтобы подключиться к базе в pgAdmin, укажите хост `database`, порт `5432`, а имя базы, пользователя и пароль возьмите из `.env`.

Остановить проект: `docker compose down`.

## Настройки

Все настройки в файле `.env`, пример в `.env.example`.

* `PORT` - порт бэкенда
* `LOGGER` - формат логов: `dev`, `json` или `tskv`
* `DATABASE_DRIVER`, `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` - подключение к базе (в Docker хост называется `database`)
* `PGADMIN_DEFAULT_EMAIL`, `PGADMIN_DEFAULT_PASSWORD` - вход в pgAdmin

## Логи

* `dev` - обычные цветные логи Nest
* `json` - каждая запись в виде JSON
* `tskv` - записи вида `ключ=значение`, разделённые табуляцией

## Запуск без Docker

Установите PostgreSQL (на macOS: `brew install postgresql@18`) и создайте базу:

`psql postgres -c "CREATE ROLE prac WITH LOGIN PASSWORD 'prac'" -c "CREATE DATABASE prac OWNER prac"`

Загрузите данные из корня проекта:

`psql -d prac -f backend/test/prac.init.sql`

`psql -d prac -f backend/test/prac.films.sql`

`psql -d prac -f backend/test/prac.shedules.sql`

Бэкенд:

`cd backend`

`npm ci`

Создайте `.env` из `.env.example` (для `DATABASE_HOST` укажите `localhost`) и запустите:

`npm run start:debug`

Фронтенд:

`cd frontend`

`npm ci`

Создайте `.env` из `.env.example` и укажите в нём адреса бэкенда:

`VITE_API_URL=http://localhost:3000/api/afisha`

`VITE_CDN_URL=http://localhost:3000/content/afisha`

Запустите:

`npm run dev`

## Тесты

В папке `backend`:

`npm test` - тесты

`npm run lint` - проверка кода

## Деплой

Образы собирает GitHub Actions и кладёт в GitHub Container Registry (`ghcr.io`). Сборка запускается при коммитах в `main`.

На сервере лежат `docker-compose.yml`, `docker-compose.prod.yml`, `nginx/nginx.prod.conf` и `.env`. Обновить проект там можно так:

`docker compose -f docker-compose.yml -f docker-compose.prod.yml pull`

`docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d`

Файл `docker-compose.prod.yml` включает HTTPS (сертификат Let's Encrypt, продлевается сам) и перенаправляет `http` на `https`. Бэкенд работает на поддомене `api`.

pgAdmin на сервере снаружи закрыт. Чтобы открыть его, пробросьте порт через SSH:

`ssh -L 8080:localhost:8080 <пользователь>@<адрес-сервера>`

После этого он будет на http://localhost:8080.
