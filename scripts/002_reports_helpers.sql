-- Weekly completion: total vs completed per day for a given week range
-- Params: @user_id, @start_date, @end_date
SELECT 
  DATE(dl.log_date) AS date,
  COUNT(*) AS total,
  SUM(CASE WHEN dl.status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed
FROM daily_logs dl
WHERE dl.user_id = @user_id
  AND dl.log_date BETWEEN @start_date AND @end_date
GROUP BY DATE(dl.log_date)
ORDER BY DATE(dl.log_date);

-- By habit completion within a range (e.g., weekly/monthly)
-- Params: @user_id, @start_date, @end_date
SELECT 
  h.name,
  h.type,
  SUM(CASE WHEN dl.status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_count,
  COUNT(*) AS total_count
FROM habits h
LEFT JOIN daily_logs dl ON dl.habit_id = h.id AND dl.user_id = h.user_id
  AND dl.log_date BETWEEN @start_date AND @end_date
WHERE h.user_id = @user_id
GROUP BY h.id
ORDER BY completed_count DESC;
