USE educonnect;
SHOW TABLES;
SELECT COUNT(*) as total_users FROM users;
SELECT email, role FROM users LIMIT 5;
