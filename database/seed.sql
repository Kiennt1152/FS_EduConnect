USE educonnect;

-- Admin user (password: Admin@123)
INSERT INTO users (email, password_hash, full_name, phone, role, status, email_verified) VALUES
('admin@educonnect.vn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Platform Admin', '0900000000', 'ADMIN', 'ACTIVE', TRUE),
('tutor1@test.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Nguyen Van A', '0912345678', 'TUTOR', 'ACTIVE', TRUE),
('client1@test.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Tran Thi B', '0987654321', 'CLIENT', 'ACTIVE', TRUE),
('provider1@test.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Trung Tam Gia Su ABC', '0911222333', 'PROVIDER', 'ACTIVE', TRUE);

INSERT INTO tutor_profiles (user_id, bio, education_level, university, major, years_experience, hourly_rate, verification_status, rating_avg) VALUES
(2, 'Gia sư Toán - Lý có 3 năm kinh nghiệm, tốt nghiệp loại giỏi ĐH Bách Khoa', 'BACHELOR', 'Đại học Bách Khoa Hà Nội', 'Toán Ứng Dụng', 3, 150000, 'VERIFIED', 4.50);

INSERT INTO tutor_subjects (tutor_id, subject_name, grade_level) VALUES
(1, 'Toán', 'THPT'), (1, 'Vật Lý', 'THPT');

INSERT INTO provider_profiles (user_id, center_name, description, address, district, city, verification_status) VALUES
(4, 'Trung Tâm Gia Sư ABC', 'Trung tâm gia sư uy tín tại Hà Nội', '123 Đường Láng', 'Đống Đa', 'Hà Nội', 'VERIFIED');

INSERT INTO wallets (user_id, balance) VALUES (1,0),(2,500000),(3,2000000),(4,1000000);
