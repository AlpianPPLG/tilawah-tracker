-- Buat Database
CREATE DATABASE tilawah_tracker_db;
USE tilawah_tracker_db;

-- Tabel Pengguna (Users)
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Amalan/Kebiasaan (Habits)
-- Tempat menyimpan daftar amalan yang bisa dilacak oleh pengguna
CREATE TABLE habits (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    -- 'QURAN' adalah tipe khusus untuk pelacakan detail, 'GENERAL' untuk yang lain
    type ENUM('QURAN', 'GENERAL') DEFAULT 'GENERAL',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel Log Harian (Daily Logs)
-- Mencatat status penyelesaian sebuah amalan pada tanggal tertentu
CREATE TABLE daily_logs (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36) NOT NULL,
    habit_id VARCHAR(36) NOT NULL,
    log_date DATE NOT NULL,
    status ENUM('COMPLETED', 'SKIPPED') NOT NULL DEFAULT 'COMPLETED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, habit_id, log_date), -- Memastikan hanya ada satu entri per amalan per hari
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
);

-- Tabel Log Bacaan Quran (Quran Reading Logs)
-- Menyimpan detail bacaan Quran, terhubung dengan daily_logs
CREATE TABLE quran_reading_logs (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    daily_log_id VARCHAR(36) NOT NULL,
    start_surah_number INT NOT NULL,
    start_ayah_number INT NOT NULL,
    end_surah_number INT NOT NULL,
    end_ayah_number INT NOT NULL,
    pages_read INT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (daily_log_id) REFERENCES daily_logs(id) ON DELETE CASCADE
);

-- Contoh Sample Data untuk memulai
-- Password untuk semua user adalah "password123"
INSERT INTO users (id, name, email, password) VALUES
('user-1-uuid', 'Ahmad Faris', 'ahmad@example.com', '$2a$10$3P8Fz6T9cR1wY.E3f.D2n.pL5jA1rF.l7iZ.hJ6s.K8y.U9wI3uC.'),
('user-2-uuid', 'Fatimah Az-Zahra', 'fatimah@example.com', '$2a$10$3P8Fz6T9cR1wY.E3f.D2n.pL5jA1rF.l7iZ.hJ6s.K8y.U9wI3uC.');

-- Buat amalan default untuk user 'Ahmad Faris'
INSERT INTO habits (id, user_id, name, type) VALUES
('habit-quran-uuid', 'user-1-uuid', 'Baca Al-Quran', 'QURAN'),
('habit-dhuha-uuid', 'user-1-uuid', 'Shalat Dhuha', 'GENERAL'),
('habit-dzikir-uuid', 'user-1-uuid', 'Dzikir Pagi & Petang', 'GENERAL');

-- Catat bahwa Ahmad sudah membaca Al-Quran kemarin
-- Asumsikan tanggal hari ini adalah 2023-10-27, maka log kemarin adalah 2023-10-26
INSERT INTO daily_logs (id, user_id, habit_id, log_date, status) VALUES
('log-1-uuid', 'user-1-uuid', 'habit-quran-uuid', CURDATE() - INTERVAL 1 DAY, 'COMPLETED');

-- Tambahkan detail bacaan Quran untuk log di atas
INSERT INTO quran_reading_logs (daily_log_id, start_surah_number, start_ayah_number, end_surah_number, end_ayah_number, pages_read) VALUES
('log-1-uuid', 2, 1, 2, 25, 5); -- Membaca Al-Baqarah ayat 1-25

-- Catat bahwa Ahmad sudah Shalat Dhuha kemarin
INSERT INTO daily_logs (id, user_id, habit_id, log_date, status) VALUES
('log-2-uuid', 'user-1-uuid', 'habit-dhuha-uuid', CURDATE() - INTERVAL 1 DAY, 'COMPLETED');

-- Catat bahwa Ahmad sudah membaca Al-Quran hari ini
INSERT INTO daily_logs (id, user_id, habit_id, log_date, status) VALUES
('log-3-uuid', 'user-1-uuid', 'habit-quran-uuid', CURDATE(), 'COMPLETED');

-- Tambahkan detail bacaan Quran untuk hari ini
INSERT INTO quran_reading_logs (daily_log_id, start_surah_number, start_ayah_number, end_surah_number, end_ayah_number, pages_read) VALUES
('log-3-uuid', 2, 26, 2, 50, 5); -- Melanjutkan Al-Baqarah ayat 26-50
