-- Static Islamic Quotes
CREATE TABLE IF NOT EXISTS quotes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  text TEXT NOT NULL,
  source VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO quotes (text, source) VALUES
('Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lain.', 'HR. Ahmad'),
('Sesungguhnya bersama kesulitan ada kemudahan.', 'QS. Al-Insyirah: 6'),
('Allah tidak membebani seseorang melainkan sesuai kesanggupannya.', 'QS. Al-Baqarah: 286');
('janganlah kamu bersedih hati sesungguhnya Allah bersama kita', 'QS. At-Taubah ayat 40');
('Dan orang-orang yang berjihad untuk (mencari keridaan) Kami, benar-benar akan Kami tunjukkan kepada mereka jalan-jalan Kami', 'QS. Al-Ankabut: 69');