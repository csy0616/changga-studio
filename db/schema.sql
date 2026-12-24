-- mysql -u root -p < db/schema.sql
CREATE DATABASE IF NOT EXISTS changga CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE changga;

CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,                       -- 로그인 없이 쓰는 손님 ID (httpOnly 쿠키)
  settings JSON NULL,                            -- 장소, 시간, 날씨, 믹서 값
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS todos (
  id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL,
  text VARCHAR(120) NOT NULL, done TINYINT(1) NOT NULL DEFAULT 0, day DATE NOT NULL,
  created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3),
  INDEX idx_todos_user_day (user_id, day), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS dumps (
  id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL,
  text VARCHAR(1000) NOT NULL, at BIGINT NOT NULL,
  INDEX idx_dumps_user (user_id, at), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS events (
  id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL,
  text VARCHAR(80) NOT NULL, day DATE NOT NULL, time CHAR(5) NOT NULL,
  INDEX idx_events_user_day (user_id, day), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS sessions (
  id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL,
  day DATE NOT NULL, minutes SMALLINT NOT NULL, at BIGINT NOT NULL,
  INDEX idx_sessions_user_day (user_id, day), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
