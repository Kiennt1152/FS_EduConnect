USE educonnect;

-- =============================================
-- USERS (password: Admin@123 for all)
-- BCrypt hash of "Admin@123"
-- =============================================
INSERT INTO users (email, password_hash, full_name, phone, role, status, email_verified) VALUES
('admin@educonnect.vn',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Platform Admin',      '0900000000', 'ADMIN',    'ACTIVE', TRUE),
('tutor1@test.com',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Nguyễn Văn An',       '0912345678', 'TUTOR',    'ACTIVE', TRUE),
('tutor2@test.com',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Trần Thị Bình',       '0923456789', 'TUTOR',    'ACTIVE', TRUE),
('client1@test.com',     '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Lê Văn Cường',        '0987654321', 'CLIENT',   'ACTIVE', TRUE),
('client2@test.com',     '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Phạm Thị Dung',       '0976543210', 'CLIENT',   'ACTIVE', TRUE),
('provider1@test.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhu', 'Trung Tâm Gia Sư ABC','0911222333', 'PROVIDER', 'ACTIVE', TRUE);

-- =============================================
-- TUTOR PROFILES
-- =============================================
INSERT INTO tutor_profiles (user_id, bio, education_level, university, major, years_experience, hourly_rate, verification_status, rating_avg, total_reviews) VALUES
(2, 'Gia sư Toán - Lý có 3 năm kinh nghiệm, tốt nghiệp loại giỏi ĐH Bách Khoa Hà Nội. Phương pháp dạy trực quan, dễ hiểu.', 'BACHELOR', 'Đại học Bách Khoa Hà Nội', 'Toán Ứng Dụng', 3, 150000, 'VERIFIED', 4.50, 12),
(3, 'Giáo viên Tiếng Anh 5 năm kinh nghiệm, chứng chỉ IELTS 8.0. Chuyên luyện thi IELTS, TOEIC và giao tiếp.', 'MASTER', 'Đại học Ngoại Ngữ Hà Nội', 'Ngôn Ngữ Anh', 5, 200000, 'VERIFIED', 4.80, 25);

INSERT INTO tutor_subjects (tutor_id, subject_name, grade_level) VALUES
(1, 'Toán', 'THPT'), (1, 'Vật Lý', 'THPT'), (1, 'Toán', 'THCS'),
(2, 'Tiếng Anh', 'THPT'), (2, 'Tiếng Anh', 'THCS'), (2, 'IELTS', 'ĐH');

INSERT INTO tutor_certificates (tutor_id, certificate_name, issuer, issued_date, verified) VALUES
(1, 'Bằng Cử nhân Toán Ứng Dụng', 'Đại học Bách Khoa Hà Nội', '2021-06-15', TRUE),
(2, 'IELTS 8.0', 'British Council', '2022-03-20', TRUE),
(2, 'Thạc sĩ Ngôn Ngữ Anh', 'Đại học Ngoại Ngữ Hà Nội', '2023-06-10', TRUE);

-- =============================================
-- PROVIDER PROFILES
-- =============================================
INSERT INTO provider_profiles (user_id, center_name, description, address, district, city, verification_status) VALUES
(6, 'Trung Tâm Gia Sư ABC', 'Trung tâm gia sư uy tín tại Hà Nội với hơn 10 năm kinh nghiệm. Đội ngũ gia sư được tuyển chọn kỹ lưỡng.', '123 Đường Láng', 'Đống Đa', 'Hà Nội', 'VERIFIED');

-- =============================================
-- WALLETS
-- =============================================
INSERT INTO wallets (user_id, balance) VALUES
(1, 0), (2, 500000), (3, 750000), (4, 2000000), (5, 1500000), (6, 5000000);

-- =============================================
-- CLASS LISTINGS
-- =============================================
INSERT INTO class_listings (posted_by, title, description, subject, grade_level, teaching_mode, district, city, sessions_per_week, session_duration_minutes, tuition_fee, fee_type, status) VALUES
(4, 'Cần gia sư Toán lớp 12 tại Đống Đa', 'Học sinh lớp 12 cần gia sư Toán ôn thi THPT Quốc Gia. Yêu cầu gia sư có kinh nghiệm, kiên nhẫn.', 'Toán', 'THPT', 'OFFLINE', 'Đống Đa', 'Hà Nội', 3, 90, 1500000, 'PER_MONTH', 'OPEN'),
(4, 'Tìm gia sư Tiếng Anh giao tiếp online', 'Cần gia sư dạy Tiếng Anh giao tiếp cho người đi làm. Lịch học linh hoạt buổi tối.', 'Tiếng Anh', 'ĐH', 'ONLINE', NULL, 'Hà Nội', 2, 60, 200000, 'PER_SESSION', 'OPEN'),
(5, 'Cần gia sư Vật Lý lớp 11 tại Cầu Giấy', 'Học sinh lớp 11 cần gia sư Vật Lý. Ưu tiên gia sư sinh viên ĐH Bách Khoa.', 'Vật Lý', 'THPT', 'OFFLINE', 'Cầu Giấy', 'Hà Nội', 2, 90, 1200000, 'PER_MONTH', 'OPEN'),
(6, 'Trung tâm ABC tuyển gia sư Toán THCS', 'Trung tâm ABC cần tuyển gia sư Toán dạy lớp THCS. Lương hấp dẫn, môi trường chuyên nghiệp.', 'Toán', 'THCS', 'OFFLINE', 'Đống Đa', 'Hà Nội', 5, 90, 2000000, 'PER_MONTH', 'OPEN');

-- =============================================
-- FAQ CHATBOT DATA (WBS 6.1)
-- =============================================
INSERT INTO faq_items (question, answer, category, keywords) VALUES
('Làm thế nào để đăng ký tài khoản gia sư?', 'Để đăng ký tài khoản gia sư, bạn vào trang Đăng ký, chọn vai trò "Gia sư", điền đầy đủ thông tin cá nhân và tải lên bằng cấp để được xác minh.', 'Tài khoản', 'đăng ký,gia sư,tài khoản'),
('Hệ thống Escrow hoạt động như thế nào?', 'Escrow là hệ thống giữ tiền an toàn. Khi phụ huynh thanh toán, tiền được giữ trong hệ thống. Sau khi lớp học diễn ra thành công và được xác nhận, tiền mới được giải ngân cho gia sư.', 'Thanh toán', 'escrow,thanh toán,an toàn,tiền'),
('Làm thế nào để tìm gia sư phù hợp?', 'Bạn có thể tìm gia sư qua trang Tìm gia sư, lọc theo môn học, khu vực, học phí và xem đánh giá từ học viên trước để chọn gia sư phù hợp nhất.', 'Tìm kiếm', 'tìm gia sư,lọc,môn học'),
('Tôi có thể yêu cầu hoàn tiền không?', 'Có, bạn có thể yêu cầu hoàn tiền nếu lớp học bị hủy do lỗi của gia sư hoặc trung tâm. Vào mục Giao dịch và chọn Yêu cầu hoàn tiền để được hỗ trợ.', 'Thanh toán', 'hoàn tiền,hủy lớp,refund'),
('Gia sư được xác minh như thế nào?', 'Gia sư cần tải lên bằng cấp, chứng chỉ và CMND/CCCD. Đội ngũ EduConnect sẽ xem xét và xác minh trong vòng 1-3 ngày làm việc.', 'Xác minh', 'xác minh,bằng cấp,chứng chỉ'),
('Học phí được tính như thế nào?', 'Học phí do gia sư hoặc trung tâm đặt ra. Bạn có thể thương lượng trực tiếp qua hệ thống chat. EduConnect thu phí dịch vụ 10% trên mỗi giao dịch thành công.', 'Thanh toán', 'học phí,phí dịch vụ,giá'),
('Làm thế nào để liên hệ với gia sư?', 'Sau khi tìm được gia sư phù hợp, bạn có thể nhắn tin trực tiếp qua hệ thống Chat nội bộ của EduConnect để trao đổi chi tiết.', 'Liên hệ', 'chat,nhắn tin,liên hệ,gia sư');

-- =============================================
-- AUDIT LOG SAMPLES
-- =============================================
INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address) VALUES
(1, 'USER_LOGIN', 'USER', 1, '127.0.0.1'),
(2, 'PROFILE_UPDATE', 'TUTOR_PROFILE', 1, '192.168.1.1'),
(4, 'CLASS_CREATED', 'CLASS_LISTING', 1, '192.168.1.2');
