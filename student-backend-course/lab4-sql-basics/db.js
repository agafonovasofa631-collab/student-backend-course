const fs = require("fs");
const Database = require("better-sqlite3");
const db = new Database("lab4.db");

// Включаем поддержку внешних ключей (FOREIGN KEY) в SQLite
db.pragma("foreign_keys = ON");

// ============ 1. ВЫПОЛНЕНИЕ SQL-СКРИПТА ============
const sqlScript = fs.readFileSync("init_db.sql", "utf8");
db.exec(sqlScript);

// ============ 2. INSERT (ВСТАВКА) ============
// Сначала добавляем компании
const insertCompany = db.prepare(
  "INSERT INTO companies (name, industry, city) VALUES (?, ?, ?)",
);
insertCompany.run("Яндекс", "IT", "Москва");
insertCompany.run("VK", "IT", "Санкт-Петербург");
insertCompany.run("Сбер", "Финансы", "Москва");
insertCompany.run("Тинькофф", "Финансы", "Москва");
insertCompany.run("Газпром", "Нефтегаз", "Санкт-Петербург");
insertCompany.run("Лукойл", "Нефтегаз", "Москва");

// Затем добавляем пользователей (company_id ссылается на ID компании)
const insertUser = db.prepare(
  "INSERT INTO users (company_id, name, age) VALUES (?, ?, ?)",
);
insertUser.run(1, "Иван", 25); // Работает в Яндексе
insertUser.run(1, "Мария", 30); // Работает в Яндексе
insertUser.run(2, "Петр", 22); // Работает в VK
insertUser.run(3, "Анна", 28); // Работает в Сбере
insertUser.run(4, "Олег", 35); // Работает в Тинькофф
console.log("Данные вставлены");

// ============ 3. SELECT + ORDER BY + LIMIT (Сортировка и Пагинация) ============
console.log("\n--- Пагинация: страница 1 (LIMIT 2 OFFSET 0) ---");
console.log(
  db
    .prepare("SELECT name, age FROM users ORDER BY age DESC LIMIT 2 OFFSET 0")
    .all(),
);

console.log("\n--- Пагинация: страница 2 (LIMIT 2 OFFSET 2) ---");
console.log(
  db
    .prepare("SELECT name, age FROM users ORDER BY age DESC LIMIT 2 OFFSET 2")
    .all(),
);

// ============ 4. WHERE + LIKE (Поиск) ============
console.log("\n--- Пользователи старше 25 лет (WHERE) ---");
console.log(db.prepare("SELECT name, age FROM users WHERE age > ?").all(25));

console.log("\n--- Поиск по имени (LIKE) ---");
console.log(
  db.prepare("SELECT name FROM users WHERE name LIKE ?").all("%Мария%"),
);

// 4.1. BETWEEN (Средний уровень)
console.log("\n--- Диапазон возраста (BETWEEN 22 AND 28) ---");
console.log(
  db
    .prepare("SELECT name, age FROM users WHERE age BETWEEN ? AND ?")
    .all(22, 28),
);

// 4.2. IN (Средний уровень)
console.log('\n--- Список отраслей (IN "IT", "Финансы") ---');
console.log(
  db
    .prepare("SELECT name, industry FROM companies WHERE industry IN (?, ?)")
    .all("IT", "Финансы"),
);

// ============ 5. АГРЕГАЦИЯ и GROUP BY ============
console.log("\n--- Статистика возрастов (COUNT, AVG, MAX, MIN, SUM) ---");
console.log(
  db
    .prepare(
      "SELECT COUNT(*) as total_users, AVG(age) as avg_age, MAX(age) as max_age, MIN(age) as min_age, SUM(age) as sum_age FROM users",
    )
    .get(),
);

console.log("\n--- Группировка по городам (сколько компаний в каждом) ---");
console.log(
  db
    .prepare(
      "SELECT city, COUNT(*) as company_count FROM companies GROUP BY city",
    )
    .all(),
);

// ============ 6. UPDATE и DELETE ============
db.prepare("UPDATE users SET age = ? WHERE id = ?").run(26, 1);
console.log("\n--- Возраст пользователя id=1 обновлён на 26 ---");

db.prepare("DELETE FROM users WHERE id = ?").run(5);
console.log("--- Пользователь id=5 (Олег) удалён ---");

// ============ 7. INNER JOIN (Объединение) ============
console.log("\n--- INNER JOIN: Пользователи и их компании ---");
const innerJoin = db
  .prepare(
    `
  SELECT u.name AS user_name, u.age, c.name AS company_name, c.industry
  FROM users u
  INNER JOIN companies c ON u.company_id = c.id
`,
  )
  .all();
console.log(innerJoin);

// ============ 8. LEFT JOIN ============
console.log(
  "\n--- LEFT JOIN: Все компании (даже если в них нет пользователей) ---",
);
const leftJoin = db
  .prepare(
    `
  SELECT c.name AS company_name, u.name AS user_name
  FROM companies c
  LEFT JOIN users u ON c.id = u.company_id
`,
  )
  .all();
console.log(leftJoin);

// ============ 9. GROUP BY + HAVING ============
console.log("\n--- GROUP BY + HAVING: Компании, где больше 1 сотрудника ---");
const having = db
  .prepare(
    `
  SELECT c.name AS company_name, COUNT(u.id) as user_count
  FROM companies c
  JOIN users u ON c.id = u.company_id
  GROUP BY c.id
  HAVING user_count > 1
`,
  )
  .all();
console.log(having);

// ============ 10. ПОДЗАПРОС (SELECT внутри SELECT) ============
console.log("\n--- Подзапрос: Пользователи, чей возраст выше среднего ---");
const subquery = db
  .prepare(
    `
  SELECT name, age FROM users
  WHERE age > (SELECT AVG(age) FROM users)
`,
  )
  .all();
console.log(subquery);

// ============ 11. ТРАНЗАКЦИЯ (BEGIN, ROLLBACK) ============
console.log("\n--- Транзакция (с откатом) ---");
try {
  const transaction = db.transaction(() => {
    // Пытаемся добавить компанию
    insertCompany.run("Тестовая Компания", "Тест", "Тест");
    // Если тут выбросить ошибку, изменения откатятся (ROLLBACK)
    throw new Error("Отмена тестовой транзакции");
  });
  transaction();
} catch (e) {
  console.log(
    "Транзакция отменена (ROLLBACK). Тестовая компания не добавлена.",
  );
}

db.close();
