# Как перевести сайт на backend + SQLite + Docker

Этот проект уже переделан под схему `React frontend + Flask backend + SQLite`.

Важно:
`Dockerfile` сам по себе не запускает два контейнера. Для запуска двух контейнеров нужен оркестратор, поэтому в проекте используется один файл [docker-compose.yml](/C:/dev/projects/web/prac4/bikes_shop/docker-compose.yml), а для сборки образов есть два Dockerfile: [frontend.Dockerfile](/C:/dev/projects/web/prac4/bikes_shop/frontend.Dockerfile) и [backend.Dockerfile](/C:/dev/projects/web/prac4/bikes_shop/backend.Dockerfile).

Текущая структура проекта:
- [frontend](/C:/dev/projects/web/prac4/bikes_shop/frontend) содержит весь React-клиент
- [backend](/C:/dev/projects/web/prac4/bikes_shop/backend) содержит Flask, SQLite и seed-скрипт

## Что нужно было сделать

1. Найти все захардкоженные данные во фронте.
   В этом проекте это были карточки велосипедов, табличный список велосипедов и вопросы для тестирования.

2. Решить, что реально хранится в базе.
   В SQLite теперь лежат:
   - карточки главной страницы
   - список велосипедов для таблицы
   - тесты и варианты ответов

3. Не хранить дублирующие агрегаты как отдельный массив.
   Данные для диаграмм теперь вычисляются SQL-группировкой на бэкенде по `brand`, `year` и `category`.

4. Поднять backend на Flask.
   Бэкенд собран в папке [backend](/C:/dev/projects/web/prac4/bikes_shop/backend) и отдаёт API:
   - `/api/featured-bikes`
   - `/api/featured-bikes/<id>`
   - `/api/catalog-bikes`
   - `/api/aggregates/<brand|year|category>`
   - `/api/quizzes`

5. Вынести наполнение БД в отдельный Python-скрипт.
   Для этого создан [seed_db.py](/C:/dev/projects/web/prac4/bikes_shop/backend/seed_db.py).
   Он:
   - создаёт таблицы
   - очищает старые данные
   - заполняет БД значениями, которые раньше были захардкожены на фронте

6. Подготовить источник данных для seed-скрипта.
   Значения были перенесены в JSON-файлы:
   - [catalog_bikes.json](/C:/dev/projects/web/prac4/bikes_shop/backend/seed_data/catalog_bikes.json)
   - [featured_bikes.json](/C:/dev/projects/web/prac4/bikes_shop/backend/seed_data/featured_bikes.json)
   - [quizzes.json](/C:/dev/projects/web/prac4/bikes_shop/backend/seed_data/quizzes.json)

7. Переключить фронт с локальных массивов на HTTP-запросы.
   Для этого добавлен клиент [api.ts](/C:/dev/projects/web/prac4/bikes_shop/frontend/src/api.ts), а старые массивы удалены из `src`.

8. Вынести картинки из импортов в публичные статические ресурсы.
   Изображения теперь лежат в [public/images](/C:/dev/projects/web/prac4/bikes_shop/frontend/public/images), а в БД хранится путь к ним.

9. Упаковать проект в Docker.
   - frontend собирается отдельно
   - backend собирается отдельно
   - оба сервиса стартуют через `docker compose`

## Как повторить такую миграцию на похожем проекте

1. Сначала выписать все массивы и константы, которые используются как псевдо-база.
2. Разделить данные на:
   - сущности, которые надо хранить
   - вычисляемые выборки, которые лучше считать SQL-запросом
3. Спроектировать таблицы SQLite под эти сущности.
4. Написать seed-скрипт, который создаёт таблицы и вставляет все значения.
5. Только после этого убирать массивы из фронта.
6. Создать API-эндпоинты под каждую страницу.
7. Перевести компоненты фронта на `fetch`.
8. После успешной локальной проверки завернуть frontend и backend в Docker.

## Полезные команды

Локально заполнить базу:

```powershell
cd C:\dev\projects\web\prac4\bikes_shop\frontend
npm install
npm start
```

Локально собрать frontend:

```powershell
cd C:\dev\projects\web\prac4\bikes_shop\frontend
npm run build
```

Локально заполнить базу:

```powershell
cd C:\dev\projects\web\prac4\bikes_shop\backend
python seed_db.py
```

Локально запустить Flask без Docker:

```powershell
cd C:\dev\projects\web\prac4\bikes_shop\backend
pip install -r requirements.txt
python run.py
```

Поднять весь проект в Docker:

```powershell
cd C:\dev\projects\web\prac4\bikes_shop
docker compose up --build
```
