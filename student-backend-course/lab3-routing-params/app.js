const express = require("express");
const app = express();
const port = 3008;

app.use(express.json());

// КОНСОЛЬНОЕ ЛОГИРОВАНИЕ
app.use((req, res, next) => {
  const time = new Date().toISOString();
  const ip = req.ip || req.connection.remoteAddress;
  console.log(`[${time}] ${req.method} ${req.originalUrl} | IP: ${ip}`);
  next();
});

// ХРАНИЛИЩЕ ДАННЫХ
const companies = [
  { id: 1, name: "Яндекс", industry: "IT", city: "Москва", rating: 4.8 },
  { id: 2, name: "VK", industry: "IT", city: "Санкт-Петербург", rating: 4.5 },
  { id: 3, name: "Сбер", industry: "Финансы", city: "Москва", rating: 4.2 },
  { id: 4, name: "Тинькофф", industry: "Финансы", city: "Москва", rating: 4.9 },
];

// Пользователи привязаны к компании через companyId
const users = [
  { id: 1, name: "Иван", age: 25, companyId: 1 },
  { id: 2, name: "Мария", age: 30, companyId: 1 },
  { id: 3, name: "Петр", age: 22, companyId: 2 },
  { id: 4, name: "Анна", age: 28, companyId: 3 },
  { id: 5, name: "Олег", age: 35, companyId: 3 },
];

// СТАТИСТИКА
// GET /users/stats - количество, среднее, min/max (по возрасту)
app.get("/users/stats", (req, res) => {
  if (users.length === 0) {
    return res.json({ count: 0, average: 0, min: 0, max: 0 });
  }

  const ages = users.map((u) => u.age);
  const sum = ages.reduce((acc, age) => acc + age, 0);

  res.json({
    count: users.length,
    average: parseFloat((sum / users.length).toFixed(2)),
    min: Math.min(...ages),
    max: Math.max(...ages),
  });
});

// МНОЖЕСТВЕННЫЕ ПАРАМЕТРЫ ПУТИ
// GET /companies/:companyId/users/:userId
app.get("/companies/:companyId/users/:userId", (req, res) => {
  const companyId = parseInt(req.params.companyId);
  const userId = parseInt(req.params.userId);

  // 4. ВАЛИДАЦИЯ
  if (isNaN(companyId) || isNaN(userId)) {
    return res.status(400).json({ error: "Параметры ID должны быть числами" });
  }

  const company = companies.find((c) => c.id === companyId);
  if (!company) {
    return res.status(404).json({ error: "Компания не найдена" });
  }

  const user = users.find((u) => u.id === userId && u.companyId === companyId);
  if (!user) {
    return res
      .status(404)
      .json({ error: "Пользователь не найден в этой компании" });
  }

  res.json({ company: company.name, city: company.city, user });
});

// ВЛОЖЕННЫЕ МАРШРУТЫ (Вложенный ресурс)
// GET /companies/:id/users - все сотрудники компании
app.get("/companies/:id/users", (req, res) => {
  const companyId = parseInt(req.params.id);

  if (isNaN(companyId)) {
    return res.status(400).json({ error: "ID компании должен быть числом" });
  }

  const company = companies.find((c) => c.id === companyId);
  if (!company) {
    return res.status(404).json({ error: "Компания не найдена" });
  }

  const companyUsers = users.filter((u) => u.companyId === companyId);

  res.json({
    companyId: company.id,
    companyName: company.name,
    industry: company.industry,
    city: company.city,
    rating: company.rating,
    count: companyUsers.length,
    users: companyUsers,
  });
});

// МАРШРУТЫ КАТЕГОРИЙ
// GET /cities/:city/companies - компании по городу
app.get("/cities/:city/companies", (req, res) => {
  const cityParam = req.params.city.toLowerCase();

  const filteredCompanies = companies.filter(
    (c) => c.city.toLowerCase() === cityParam,
  );

  if (filteredCompanies.length === 0) {
    return res
      .status(404)
      .json({ error: `В городе "${req.params.city}" компании не найдены` });
  }

  res.json({
    city: req.params.city,
    count: filteredCompanies.length,
    companies: filteredCompanies,
  });
});

app.get("/companies", (req, res) => {
  let result = [...companies];

  // ПОИСК (search)
  const search = req.query.search;
  if (search) {
    result = result.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase()),
    );
  }

  // ФИЛЬТРАЦИЯ (filter=field:value)
  const filter = req.query.filter;
  if (filter) {
    const [field, value] = filter.split(":");
    const allowedFilterFields = ["industry", "city", "rating"];

    if (!allowedFilterFields.includes(field)) {
      return res.status(400).json({
        error: `Фильтрация возможна только по полям: ${allowedFilterFields.join(", ")}`,
      });
    }

    result = result.filter((c) => {
      if (field === "rating") {
        return parseFloat(c[field]) === parseFloat(value);
      }
      return String(c[field]).toLowerCase() === value.toLowerCase();
    });
  }

  // СОРТИРОВКА (sort=field&order=asc|desc)
  const sort = req.query.sort;
  const order = req.query.order || "asc";
  const allowedSortFields = ["id", "name", "rating"];

  if (sort) {
    if (!allowedSortFields.includes(sort)) {
      return res.status(400).json({
        error: `Поле сортировки должно быть одним из: ${allowedSortFields.join(", ")}`,
      });
    }
    if (!["asc", "desc"].includes(order)) {
      return res
        .status(400)
        .json({ error: "Параметр order должен быть asc или desc" });
    }
    result.sort((a, b) => {
      if (order === "desc") return a[sort] < b[sort] ? 1 : -1;
      return a[sort] > b[sort] ? 1 : -1;
    });
  }

  // ПАГИНАЦИЯ (page=1&limit=10)
  let page = 1;
  let limit = 10;

  if (req.query.page !== undefined) {
    page = parseInt(req.query.page);
    if (isNaN(page) || page < 1) {
      return res.status(400).json({ error: "page должен быть >= 1" });
    }
  }

  if (req.query.limit !== undefined) {
    limit = parseInt(req.query.limit);
    if (isNaN(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({ error: "limit должен быть от 1 до 100" });
    }
  }

  const totalCount = result.length;
  const totalPages = Math.ceil(totalCount / limit);
  const start = (page - 1) * limit;
  const paginated = result.slice(start, start + limit);

  res.json({
    count: totalCount,
    page: page,
    limit: limit,
    totalPages: totalPages,
    items: paginated,
  });
});

// 3. WILDCARD-МАРШРУТ ДЛЯ 404=
app.use((req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
});

// ГЛОБАЛЬНЫЙ ОБРАБОТЧИК ОШИБОК (500)
app.use((err, req, res, next) => {
  console.error("Ошибка сервера:", err.stack);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});
