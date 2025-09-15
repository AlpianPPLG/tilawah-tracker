-- Extend habits.type ENUM to support additional preset types
ALTER TABLE habits
  MODIFY COLUMN type ENUM('QURAN','GENERAL','DZIKIR','DUHA','TAHAJJUD') DEFAULT 'GENERAL';
