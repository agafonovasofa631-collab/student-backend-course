const express = require("express");
const app = express();
const port = 3002;

// Логирование
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// 1. Текстовый эндпоинт
app.get("/", (req, res) => {
  res.send("Добро пожаловать в API!");
});

// 2. Простой JSON (Пользователи)
app.get("/api/users", (req, res) => {
  res.json({
    users: [
      { id: 1, name: "Иван", email: "ivan@mail.com", role: "admin" },
      { id: 2, name: "Мария", email: "maria@mail.com", role: "user" },
      { id: 3, name: "Петр", email: "petr@mail.com", role: "user" },
    ],
  });
});

// 3. Простой JSON (Компании)
app.get("/api/companies", (req, res) => {
  res.json({
    companies: [
      { id: 10, name: "TechCorp", industry: "IT" },
      { id: 11, name: "Foodies", industry: "Food" },
    ],
  });
});

// 4. Параметризированный эндпоинт (Пользователь по ID)
app.get("/api/users/:id", (req, res) => {
  const userId = parseInt(req.params.id);
  res.json({
    requestedId: userId,
    status: "success",
    message: `Информация о пользователе с ID ${userId}`,
    user: {
      id: userId,
      name: `Пользователь_${userId}`,
      email: `user${userId}@example.com`,
    },
  });
});

// 5. Обработка ошибки 404
app.use((req, res) => {
  res.status(404).json({ error: "Not Found" });
});

app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});
