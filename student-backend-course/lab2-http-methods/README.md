# Лабораторная работа №2: HTTP-методы: обработка GET, POST,
PUT, DELETE

**Студент:** [Агафонова Софья Сергеевна]  
**Группа:** [ПИЖ-б-о-25-1]  
**Вариант:** 2 (Пользователи, продвинутый уровень)  
**Технология:** Node.js + Express

---

## Содержание
1. [Цель работы](#цель-работы)
2. [Теоретическое обоснование](#теоретическое-обоснование)
3. [Выполнение практического примера](#выполнение-практического-примера)
4. [Выполнение индивидуального задания](#выполнение-индивидуального-задания)
5. [Контрольные вопросы](#контрольные-вопросы)
6. [Вывод](#вывод)
7. [Список использованных источников](#список-использованных-источников)


## Цель работы
Освоить обработку различных HTTP-методов (GET,
POST, PUT, DELETE) в Express/Flask. Научиться реализовывать CRUDоперации над коллекцией объектов, хранящейся в памяти сервера, а также возвращать корректные HTTP-коды ответов (200, 201, 404).

## Теоретическое обоснование

**CRUD** — акроним, обозначающий четыре базовые операции над данными:
- **Create** → POST
- **Read** → GET
- **Update** → PUT / PATCH
- **Delete** → DELETE

**HTTP-методы:**
- **GET** — получение данных, идемпотентный, безопасный. Коды: 200, 404.
- **POST** — создание ресурса, не идемпотентный. Коды: 201, 400.
- **PUT** — полное обновление ресурса, идемпотентный. Коды: 200, 404.
- **PATCH** — частичное обновление. Коды: 200, 404.
- **DELETE** — удаление ресурса, идемпотентный. Коды: 200, 204, 404.

**Коды состояния:**
| Код | Название | Когда используется |
|-----|----------|-------------------|
| 200 | OK | Успешный GET, PUT, DELETE |
| 201 | Created | Успешный POST |
| 204 | No Content | Успешный DELETE без тела |
| 400 | Bad Request | Ошибка в данных запроса |
| 404 | Not Found | Ресурс не найден |
| 500 | Internal Server Error | Ошибка на сервере |

**Хранение данных** — в массиве в оперативной памяти. Данные теряются при перезапуске сервера.

---

## Выполнение практического примера(lab2-crud)

### Код сервера (app_example.js)

```javascript
// const express = require('express');
const app = express();
const port = 3000;

// ОБЯЗАТЕЛЬНО: чтобы читать JSON из тела запроса
app.use(express.json());

// Начальные данные
let items = [
  { id: 1, name: 'Товар 1', price: 100, quantity: 5 },
  { id: 2, name: 'Товар 2', price: 200, quantity: 3 },
  { id: 3, name: 'Товар 3', price: 300, quantity: 10 }
];

let nextId = 4;

// GET /items — все товары
app.get('/items', (req, res) => {
  res.json({ count: items.length, items });
});

// GET /items/:id — товар по ID
app.get('/items/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const item = items.find(i => i.id === id);
  if (!item) {
    return res.status(404).json({ error: 'Элемент не найден' });
  }
  res.json(item);
});

// POST /items — создание товара С ПРОВЕРКОЙ
app.post('/items', (req, res) => {
  // ПРОВЕРКА обязательных полей
  if (!req.body || !req.body.name || !req.body.price) {
    return res.status(400).json({
      error: 'Неверные данные: нужны поля name и price'
    });
  }

  const newItem = {
    id: nextId++,
    name: req.body.name,
    price: req.body.price,
    quantity: req.body.quantity || 0
  };
  items.push(newItem);
  res.status(201).json(newItem);
});

// PUT /items/:id — обновление
app.put('/items/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const item = items.find(i => i.id === id);
  if (!item) {
    return res.status(404).json({ error: 'Элемент не найден' });
  }
  Object.assign(item, req.body);
  res.json(item);
});

// DELETE /items/:id — удаление
app.delete('/items/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = items.findIndex(i => i.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Элемент не найден' });
  }
  const deleted = items.splice(index, 1)[0];
  res.json({ message: 'Элемент удалён', deleted });
});

// Запуск
app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});
```

### Команды для запуска

```bash
npm install express
npm install --save-dev nodemon
npm run dev-example
```

### Скриншоты практического примера

1. Скриншоты всех запросов из Postman с ответами

**GET All Items**  
![GET All Items](screenshots/postman1.PNG)

**GET Item by ID**  
![GET Item by ID](screenshots/postman2.PNG)

**POST Create Item**  
![POST Create Item](screenshots/postman3.PNG)

**PUT Update Item**  
![PUT Update Item](screenshots/postman4.PNG)

**DELETE Delete Item**  
![DELETE Delete Item](screenshots/postman5.PNG)

**GET Nonexistent Item (404)**  
![404](screenshots/postman6.jpg)

**POST Invalid Data (400)**  
![400](screenshots/postman7.jpg)

### 2. Testы Results (все тесты PASS)

#### GET All Items
![Test Results – GET All Items](screenshots/test1.PNG)

#### GET Item by ID
![Test Results – GET Item by ID](screenshots/тест2.PNG)

#### POST Create Item
![Test Results – POST Create Item](screenshots/test3.PNG)

#### PUT Update Item
![Test Results – PUT Update Item](screenshots/тест4.PNG)

#### DELETE Delete Item
![Test Results – DELETE Delete Item](screenshots/тест5.PNG)

#### GET Nonexistent Item (404)
![Test Results – GET Nonexistent Item (404)](screenshots/тест6.PNG)

#### POST Invalid Data (400)
![Test Results – POST Invalid Data (400)](screenshots/тест7.PNG)

### 3. Collection Runner с результатами всех тестов

![Collection Runner – все тесты PASS](screenshots/res8.PNG)

---

## Выполнение индивидуального задания

**Вариант 2** — Пользователи (users).  
**Поля:** id, name, age, city 
**Дополнительные функции:** частичное обновление (PATCH /users/:id — обновление только переданных полей); массовые операции (DELETE /users — удалить все элементы, POST /users/bulk — создать несколько элементов за раз); дополнительные эндпоинты (GET /users/stats — статистика (количество пользователей, средний возраст), GET /users/:id/related — пользователи из того же города); логирование в файл (запись всех запросов в файл access.log); обработка ошибок 500 (глобальный обработчик ошибок сервера).

### Код сервера (app.js)

**Вариант 2** — Пользователи (users), средний уровень.
**Поля сущности:** id, name, age, city
**Дополнительные функции (средний уровень):**
- Валидация входных данных (обязательные поля name, age, city; проверка типа и диапазона возраста) с возвратом 400 Bad Request.
- Поиск по `name` (query-параметр `search`)
- Сортировка по любому полю (`sort`, `order`)
- Пагинация (`page`, `limit`)
- Корректные коды ответов: 200, 201, 204, 400, 404

---

### Код сервера (`app.js`)

```javascript
const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const port = 3001;

// Middleware для парсинга JSON
app.use(express.json());

// Логирование всех запросов в файл access.log
app.use((req, res, next) => {
  const logEntry = `[${new Date().toISOString()}] ${req.method} ${req.url}\n`;
  fs.appendFile(path.join(__dirname, "access.log"), logEntry, (err) => {
    if (err) console.error("Ошибка записи лога:", err);
  });
  next();
});

// ХРАНИЛИЩЕ ДАННЫХ В ПАМЯТИ
let users = [
  { id: 1, name: "Иван Иванов", age: 25, city: "Москва" },
  { id: 2, name: "Петр Петров", age: 30, city: "СПб" },
  { id: 3, name: "Анна Сидорова", age: 22, city: "Казань" },
  { id: 4, name: "Мария Кузнецова", age: 35, city: "Москва" },
];
let nextId = 5;

// Вспомогательная функция поиска пользователя по ID
const findUserIndex = (id) => users.findIndex((u) => u.id === id);

// GET /users — список с поиском, сортировкой и пагинацией
app.get("/users", (req, res) => {
  let result = [...users];

  // Поиск по имени
  if (req.query.search) {
    const search = req.query.search.toLowerCase();
    result = result.filter((u) => u.name.toLowerCase().includes(search));
  }

  // Сортировка
  if (req.query.sort) {
    const field = req.query.sort;
    const order = req.query.order === "desc" ? -1 : 1;
    result.sort((a, b) => {
      if (a[field] < b[field]) return -1 * order;
      if (a[field] > b[field]) return 1 * order;
      return 0;
    });
  }

  // Пагинация
  if (req.query.page && req.query.limit) {
    const page = parseInt(req.query.page);
    const limit = parseInt(req.query.limit);
    const start = (page - 1) * limit;
    result = result.slice(start, start + limit);
  }

  res.json({ count: result.length, users: result });
});

// GET /users/:id — один пользователь
app.get("/users/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const user = users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: "Пользователь не найден" });
  }
  res.json(user);
});

// POST /users — создание с валидацией
app.post("/users", (req, res) => {
  const { name, age, city } = req.body;

  if (!name || typeof age !== "number" || !city) {
    return res
      .status(400)
      .json({ error: "Поля name, age (число) и city обязательны" });
  }
  if (age < 0) {
    return res
      .status(400)
      .json({ error: "Возраст не может быть отрицательным" });
  }

  const newUser = { id: nextId++, name, age, city };
  users.push(newUser);
  res.status(201).json(newUser);
});

// PUT /users/:id — полное обновление
app.put("/users/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = findUserIndex(id);
  if (index === -1)
    return res.status(404).json({ error: "Пользователь не найден" });

  const { name, age, city } = req.body;
  if (!name || typeof age !== "number" || !city) {
    return res.status(400).json({ error: "Поля name, age и city обязательны" });
  }
  if (age < 0)
    return res
      .status(400)
      .json({ error: "Возраст не может быть отрицательным" });

  users[index] = { id, name, age, city };
  res.json(users[index]);
});

// PATCH /users/:id — частичное обновление
app.patch("/users/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = findUserIndex(id);
  if (index === -1)
    return res.status(404).json({ error: "Пользователь не найден" });

  const updates = req.body;
  if ("age" in updates) {
    if (typeof updates.age !== "number" || updates.age < 0) {
      return res
        .status(400)
        .json({ error: "Поле age должно быть положительным числом" });
    }
  }

  users[index] = { ...users[index], ...updates };
  res.json(users[index]);
});

// DELETE /users/:id — удаление одного
app.delete("/users/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = findUserIndex(id);
  if (index === -1)
    return res.status(404).json({ error: "Пользователь не найден" });
  users.splice(index, 1);
  res.status(204).send();
});

// DELETE /users — удалить все элементы
app.delete("/users", (req, res) => {
  users = [];
  res.status(204).send();
});

// POST /users/bulk — создать несколько элементов за раз
app.post("/users/bulk", (req, res) => {
  const bulkUsers = req.body;
  if (!Array.isArray(bulkUsers)) {
    return res.status(400).json({ error: "Ожидается массив пользователей" });
  }
  const created = [];
  for (const u of bulkUsers) {
    if (!u.name || typeof u.age !== "number" || !u.city) continue; // пропускаем некорректные
    if (u.age < 0) continue;
    const newUser = { id: nextId++, name: u.name, age: u.age, city: u.city };
    users.push(newUser);
    created.push(newUser);
  }
  res.status(201).json(created);
});

// GET /users/stats — статистика (количество, средний возраст)
app.get("/users/stat", (req, res) => {
  const count = users.length;
  const avgAge =
    count > 0 ? users.reduce((sum, u) => sum + u.age, 0) / count : 0;
  res.json({ count, average_age: Math.round(avgAge * 100) / 100 });
});

// GET /users/:id/related — пользователи из того же города
app.get("/users/:id/related", (req, res) => {
  const id = parseInt(req.params.id);
  const user = users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });

  const related = users.filter((u) => u.id !== id && u.city === user.city);
  res.json({ user_id: id, city: user.city, related_users: related });
});

// Глобальный обработчик ошибок 500
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

// Обработчик 404
app.use((req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});

```
---

### Команды для запуска

```bash
npm install express
npm install --save-dev nodemon
npm run dev
```

### Скриншоты всех запросов из Postman с ответами

#### 1.1. GET All Users  
![GET All Users](screenshots/1.png)

#### 1.2. GET Name
![GET Name](screenshots/2.png)

#### 1.3. GET Age
![GET Age](screenshots/3.png)

#### 1.4. POST Create User
![POST Create User](screenshots/4.png)

#### 1.5. PATCH Update
![PATCH Update](screenshots/5.png)

#### 1.6. POST All Users
![POST All Users](screenshots/6.png)

#### 1.7. GET Related Users  
![GET Related Users](screenshots/7.png)

#### 1.8. DELETE Delete User 
![DELETE Delete User](screenshots/8.png)

#### 1.9. GET Nonexistent User (404)
![404 Not Found](screenshots/9.png)

#### 1.10. POST Invalid Data (400)
![400 Bad Request](screenshots/10.png)

---

### 2. Test Results (все тесты PASS)

#### 2.1. Test Results — GET All Restaurants
![Test Results GET All](screenshots/vartest1.PNG)

#### 2.2. Test Results — POST Create Restaurant
![Test Results POST](screenshots/varpost2.PNG)

#### 2.3. Test Results — GET Nonexistent (404)
![Test Results 404](screenshots/varerpost2.jpg)

#### 2.4. Test Results — POST Invalid Data (400)
![Test Results 400](screenshots/varerror2.jpg)


## Контрольные вопросы (продвинутый уровень)

**1. Как реализовать частичное обновление (PATCH)?**  
PATCH принимает только те поля, которые нужно обновить. Через `Object.keys(req.body)` перебираем поля и присваиваем их существующему объекту:
```javascript
app.patch('/restaurants/:id', (req, res) => {
  const r = restaurants.find(x => x.id === parseInt(req.params.id));
  if (!r) return res.status(404).json({ error: 'Не найдено' });
  Object.keys(req.body).forEach(key => r[key] = req.body[key]);
  res.json(r);
});
```

**2. Как реализовать массовое удаление элементов?**  
```javascript
app.delete('/restaurants', (req, res) => {
  const count = restaurants.length;
  restaurants = [];
  res.json({ message: 'Все удалены', count });
});
```

**3. Как реализовать массовое создание элементов?**  
Через `POST /restaurants/bulk` принимаем массив и в цикле создаём элементы:
```javascript
app.post('/restaurants/bulk', (req, res) => {
  const created = req.body.map(item => ({ id: nextId++, ...item }));
  restaurants.push(...created);
  res.status(201).json({ created: created.length, restaurants: created });
});
```

**4. Как реализовать глобальный обработчик ошибок?**  
Middleware с 4 аргументами в конце:
```javascript
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});
```

**5. Как логировать запросы в файл?**  
Через `fs.appendFile`:
```javascript
const fs = require('fs');
app.use((req, res, next) => {
  fs.appendFile('access.log', `[${new Date().toISOString()}] ${req.method} ${req.url}\n`, () => {});
  next();
});
```

**6. Что такое REST API и какие принципы лежат в его основе?**  
REST (Representational State Transfer) — архитектурный стиль для API. Принципы: клиент-сервер, отсутствие состояния (stateless), кэширование, единый интерфейс, слоистая структура. Ресурсы идентифицируются URL, действия — HTTP-методами.

**7. Как организовать структуру проекта для масштабируемого CRUD API?**  
Разделять на слои: `routes/` (маршруты), `controllers/` (логика), `models/` (данные), `middleware/` (логирование, валидация), `config/`. Каждый ресурс — свой файл.

**8. Какие существуют стратегии генерации уникальных ID?**  
- Счётчик (`nextId++`) — простой, но сбрасывается при перезапуске.
- UUID (`crypto.randomUUID()`) — глобально уникальный.
- Timestamp + случайное число.
- База данных (AUTO_INCREMENT, ObjectId в MongoDB).

**9. Как защитить API от слишком больших запросов?**  
Установить лимит на размер тела:
```javascript
app.use(express.json({ limit: '10kb' }));
```
Плюс пагинация и лимиты на количество создаваемых элементов.

**10. Как реализовать связь между сущностями (например, задачи и пользователи)?**  
Хранить `userId` в объекте задачи, а для получения связанных — фильтровать:
```javascript
app.get('/restaurants/:id/related', (req, res) => {
  const r = restaurants.find(x => x.id === parseInt(req.params.id));
  const related = restaurants.filter(x => x.cuisine === r.cuisine && x.id !== r.id);
  res.json({ cuisine: r.cuisine, related });
});
```

---

## Вывод
В ходе работы освоила обработку различных HTTP-методов (GET, POST, PUT, DELETE) в Express/Flask. Научилась реализовывать CRUD-операции над коллекцией объектов, хранящейся в памяти сервера, а также возвращать корректные HTTP-коды ответов (200, 201, 404).Освоил работу с Postman: создание коллекций, тесты, Collection Runner, экспорт.
---

## Список использованных источников
1. [Express Routing](https://expressjs.com/en/guide/routing.html)
2. [Express Request и Response](https://expressjs.com/en/4x/api.html)
3. [HTTP-методы (MDN)](https://developer.mozilla.org/ru/docs/Web/HTTP/Methods)
4. [Коды состояния HTTP (MDN)](https://developer.mozilla.org/ru/docs/Web/HTTP/Status)
5. [REST API Tutorial](https://restfulapi.net/)
6. [Postman Learning Center](https://learning.postman.com/)
