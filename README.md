# doclab

Библиотека: книги, читатели, выдача. API на порту **3000**.  
База: PostgreSQL.

## Запуск

1. Создайте `.env` по примеру из `env.example`.
2. `docker compose up --build`

## Примеры API

Базовый адрес: `http://localhost:3000`.

1. Книга: `POST /books`, тело JSON: `{"title":" ","author":" ","genre":" "}`.
2. Поиск книг: `GET /books?author= &title= &genre=`
3. Читатель: `POST /readers`, тело: `{"name":""}`
4. Выдача: `POST /loans`, тело: `{"book_id":1,"reader_id":1}`