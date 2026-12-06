-- Удаляем старые таблицы, если они были
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS companies;

-- Создаем таблицу компаний
CREATE TABLE companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    industry TEXT NOT NULL,
    city TEXT
);

-- Создаем таблицу пользователей (связана с компаниями)
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    age INTEGER,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Индекс для быстрого поиска по городу (для компаний)
CREATE INDEX idx_companies_city ON companies(city);