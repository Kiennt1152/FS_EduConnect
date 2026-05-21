USE educonnect;

-- Update password for admin@gmail.com to Admin@123
UPDATE users SET password_hash='$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu' WHERE email='admin@gmail.com';

-- If not exists, insert new admin
INSERT IGNORE INTO users (email, password_hash, full_name, phone, role, status, email_verified)
VALUES ('admin@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Admin', '0900000001', 'ADMIN', 'ACTIVE', TRUE);

INSERT IGNORE INTO wallets (user_id, balance)
SELECT id, 0 FROM users WHERE email='admin@gmail.com';
