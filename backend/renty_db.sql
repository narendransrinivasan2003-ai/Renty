-- Database setup for the Renty application
-- Import this file in phpMyAdmin or run:
-- mysql -u root -p < renty_db.sql

CREATE DATABASE IF NOT EXISTS renty_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE renty_db;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL,
  phone_number VARCHAR(50) NOT NULL,
  gender VARCHAR(30) NOT NULL,
  chatid VARCHAR(191) NOT NULL DEFAULT '',
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(191) NOT NULL,
  location VARCHAR(191) NOT NULL,
  price VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  brandname VARCHAR(191) NOT NULL,
  type VARCHAR(100) NOT NULL,
  image VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'available',
  useremail VARCHAR(191) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_product_useremail (useremail),
  KEY idx_product_type (type),
  KEY idx_product_status (status),
  CONSTRAINT fk_product_user
    FOREIGN KEY (useremail) REFERENCES users (email)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chat (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  chatid VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_chat_email (email),
  KEY idx_chat_chatid (chatid),
  CONSTRAINT fk_chat_user
    FOREIGN KEY (email) REFERENCES users (email)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reviews (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  email VARCHAR(191) NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  feedback TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reviews_user_id (user_id),
  KEY idx_reviews_email (email),
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_reviews_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Basic database checks
SHOW TABLES;

SELECT
  TABLE_NAME,
  TABLE_ROWS
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'renty_db'
ORDER BY TABLE_NAME;
