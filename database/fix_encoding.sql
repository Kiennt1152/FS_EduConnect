SET NAMES utf8mb4;
SET character_set_client = utf8mb4;
SET character_set_connection = utf8mb4;
SET character_set_results = utf8mb4;

USE educonnect;

SET FOREIGN_KEY_CHECKS = 0;

-- Xóa data cũ bị lỗi encoding
DELETE FROM reviews;
DELETE FROM class_applications;
DELETE FROM messages;
DELETE FROM conversations;
DELETE FROM class_listings;
DELETE FROM tutor_certificates;
DELETE FROM tutor_subjects;
DELETE FROM provider_profiles;
DELETE FROM tutor_profiles;
DELETE FROM wallets;
DELETE FROM audit_logs;
DELETE FROM faq_items;
DELETE FROM users;

-- Reset auto increment
ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE tutor_profiles AUTO_INCREMENT = 1;
ALTER TABLE class_listings AUTO_INCREMENT = 1;

-- Insert lại với encoding đúng
INSERT INTO users (id, email, password_hash, full_name, phone, role, status, email_verified) VALUES
(1, 'admin@educonnect.vn',  '$2a$10$XrJx.Kv5bvYc5SrenhY0oO2YcrP5PDyHaGtBJkvx3ErI6R8VhJ5JW', 'Platform Admin',       '0900000000', 'ADMIN',    'ACTIVE', TRUE),
(2, 'tutor1@test.com',      '$2a$10$XrJx.Kv5bvYc5SrenhY0oO2YcrP5PDyHaGtBJkvx3ErI6R8VhJ5JW', 'Nguyễn Văn An',        '0912345678', 'TUTOR',    'ACTIVE', TRUE),
(3, 'client1@test.com',     '$2a$10$XrJx.Kv5bvYc5SrenhY0oO2YcrP5PDyHaGtBJkvx3ErI6R8VhJ5JW', 'Lê Văn Cường',         '0987654321', 'CLIENT',   'ACTIVE', TRUE),
(4, 'provider1@test.com',   '$2a$10$XrJx.Kv5bvYc5SrenhY0oO2YcrP5PDyHaGtBJkvx3ErI6R8VhJ5JW', 'Trung Tâm Gia Sư ABC', '0911222333', 'PROVIDER', 'ACTIVE', TRUE),
(5, 'tutor2@test.com',      '$2a$10$XrJx.Kv5bvYc5SrenhY0oO2YcrP5PDyHaGtBJkvx3ErI6R8VhJ5JW', 'Trần Thị Bình',        '0923456789', 'TUTOR',    'ACTIVE', TRUE),
(6, 'client2@test.com',     '$2a$10$XrJx.Kv5bvYc5SrenhY0oO2YcrP5PDyHaGtBJkvx3ErI6R8VhJ5JW', 'Phạm Thị Dung',        '0976543210', 'CLIENT',   'ACTIVE', TRUE),
(7, 'client3@test.com',     '$2a$10$XrJx.Kv5bvYc5SrenhY0oO2YcrP5PDyHaGtBJkvx3ErI6R8VhJ5JW', 'Hoàng Minh Tuấn',      '0965432109', 'CLIENT',   'ACTIVE', TRUE);

INSERT INTO wallets (user_id, balance) VALUES
(1,0),(2,500000),(3,2000000),(4,5000000),(5,750000),(6,1500000),(7,1000000);

INSERT INTO tutor_profiles (user_id, bio, education_level, university, major, years_experience, hourly_rate, verification_status, rating_avg, total_reviews) VALUES
(2, 'Gia sư Toán - Lý có 3 năm kinh nghiệm, tốt nghiệp loại giỏi ĐH Bách Khoa Hà Nội.', 'BACHELOR', 'Đại học Bách Khoa Hà Nội', 'Toán Ứng Dụng', 3, 150000, 'VERIFIED', 4.50, 2),
(5, 'Giáo viên Tiếng Anh 5 năm kinh nghiệm, chứng chỉ IELTS 8.0.', 'MASTER', 'Đại học Ngoại Ngữ Hà Nội', 'Ngôn Ngữ Anh', 5, 200000, 'VERIFIED', 4.80, 1);

INSERT INTO tutor_subjects (tutor_id, subject_name, grade_level) VALUES
(1,'Toán','THPT'),(1,'Vật Lý','THPT'),(1,'Toán','THCS'),
(2,'Tiếng Anh','THPT'),(2,'Tiếng Anh','THCS'),(2,'IELTS','ĐH');

INSERT INTO tutor_certificates (tutor_id, certificate_name, issuer, issued_date, verified) VALUES
(1,'Bằng Cử nhân Toán Ứng Dụng','Đại học Bách Khoa Hà Nội','2021-06-15',TRUE),
(2,'IELTS 8.0','British Council','2022-03-20',TRUE),
(2,'Thạc sĩ Ngôn Ngữ Anh','Đại học Ngoại Ngữ Hà Nội','2023-06-10',TRUE);

INSERT INTO provider_profiles (user_id, center_name, description, address, district, city, verification_status) VALUES
(4,'Trung Tâm Gia Sư ABC','Trung tâm gia sư uy tín tại Hà Nội với hơn 10 năm kinh nghiệm.','123 Đường Láng','Đống Đa','Hà Nội','VERIFIED');

INSERT INTO class_listings (posted_by, title, description, subject, grade_level, teaching_mode, district, city, sessions_per_week, session_duration_minutes, tuition_fee, fee_type, status) VALUES
(3,'Cần gia sư Toán lớp 12 tại Đống Đa','Học sinh lớp 12 cần gia sư Toán ôn thi THPT Quốc Gia.','Toán','THPT','OFFLINE','Đống Đa','Hà Nội',3,90,1500000,'PER_MONTH','OPEN'),
(3,'Tìm gia sư Tiếng Anh giao tiếp online','Cần gia sư dạy Tiếng Anh giao tiếp cho người đi làm.','Tiếng Anh','ĐH','ONLINE',NULL,'Hà Nội',2,60,200000,'PER_SESSION','OPEN'),
(6,'Cần gia sư Vật Lý lớp 11 tại Cầu Giấy','Học sinh lớp 11 cần gia sư Vật Lý.','Vật Lý','THPT','OFFLINE','Cầu Giấy','Hà Nội',2,90,1200000,'PER_MONTH','OPEN'),
(4,'Trung tâm ABC tuyển gia sư Toán THCS','Trung tâm ABC cần tuyển gia sư Toán dạy lớp THCS.','Toán','THCS','OFFLINE','Đống Đa','Hà Nội',5,90,2000000,'PER_MONTH','OPEN'),
(6,'Cần gia sư Hóa Học lớp 10','Học sinh lớp 10 cần gia sư Hóa Học.','Hóa Học','THPT','OFFLINE','Hai Bà Trưng','Hà Nội',2,90,1000000,'PER_MONTH','OPEN'),
(7,'Tìm gia sư Ngữ Văn lớp 9 online','Cần gia sư Ngữ Văn lớp 9 dạy online.','Ngữ Văn','THCS','ONLINE',NULL,'Hà Nội',3,60,150000,'PER_SESSION','OPEN'),
(6,'Cần gia sư Toán lớp 8 tại TP.HCM','Học sinh lớp 8 cần gia sư Toán. Khu vực Quận 1.','Toán','THCS','OFFLINE','Quận 1','TP.HCM',2,90,1200000,'PER_MONTH','OPEN'),
(7,'Tìm gia sư Tiếng Anh cho bé lớp 3','Cần gia sư Tiếng Anh cho bé lớp 3.','Tiếng Anh','Tiểu học','BOTH','Bình Thạnh','TP.HCM',3,60,800000,'PER_MONTH','OPEN');

INSERT INTO reviews (class_id, reviewer_id, reviewee_id, rating, comment) VALUES
(1,3,2,5,'Gia sư dạy rất tốt, con tôi tiến bộ rõ rệt. Rất nhiệt tình và kiên nhẫn.'),
(2,3,5,5,'Cô giáo dạy Tiếng Anh rất hay, phát âm chuẩn.'),
(3,6,2,4,'Gia sư dạy Vật Lý khá tốt, giải thích dễ hiểu.'),
(4,6,4,5,'Trung tâm rất chuyên nghiệp, gia sư nhiệt tình.');

INSERT INTO faq_items (question, answer, category, keywords) VALUES
('Làm thế nào để đăng ký tài khoản gia sư?','Vào trang Đăng ký, chọn vai trò Gia sư, điền thông tin và tải lên bằng cấp để được xác minh.','Tài khoản','đăng ký,gia sư,tài khoản'),
('Hệ thống Escrow hoạt động như thế nào?','Escrow giữ tiền an toàn. Tiền chỉ giải ngân cho gia sư sau khi lớp học thành công được xác nhận.','Thanh toán','escrow,thanh toán,an toàn,tiền'),
('Làm thế nào để tìm gia sư phù hợp?','Vào trang Tìm gia sư, lọc theo môn học, khu vực, học phí và xem đánh giá từ học viên trước.','Tìm kiếm','tìm gia sư,lọc,môn học'),
('Tôi có thể yêu cầu hoàn tiền không?','Có, bạn có thể yêu cầu hoàn tiền nếu lớp học bị hủy do lỗi của gia sư.','Thanh toán','hoàn tiền,hủy lớp,refund'),
('Gia sư được xác minh như thế nào?','Gia sư cần tải lên bằng cấp và CMND/CCCD. Đội ngũ EduConnect xác minh trong 1-3 ngày.','Xác minh','xác minh,bằng cấp,chứng chỉ'),
('Học phí được tính như thế nào?','Học phí do gia sư đặt ra. EduConnect thu phí dịch vụ 10% trên mỗi giao dịch thành công.','Thanh toán','học phí,phí dịch vụ,giá'),
('Làm thế nào để liên hệ với gia sư?','Nhắn tin trực tiếp qua hệ thống Chat nội bộ của EduConnect.','Liên hệ','chat,nhắn tin,liên hệ'),
('Làm thế nào để đăng lớp học?','Đăng nhập, vào mục Đăng lớp, điền thông tin môn học, địa điểm, học phí và yêu cầu gia sư.','Lớp học','đăng lớp,tạo lớp');

INSERT INTO audit_logs (user_id, action, entity_type, ip_address) VALUES
(1,'SYSTEM_INIT','SYSTEM','127.0.0.1');

SET FOREIGN_KEY_CHECKS = 1;
