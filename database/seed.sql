SET NAMES utf8mb4;
SET character_set_client = utf8mb4;
SET character_set_connection = utf8mb4;
SET character_set_results = utf8mb4;

USE educonnect;

-- =============================================
-- USERS (password: Admin@123 cho tất cả)
-- Hash: $2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm
-- =============================================
INSERT INTO users (id, email, password_hash, full_name, phone, role, status, email_verified) VALUES
(1, 'admin@educonnect.vn',  '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Platform Admin',      '0900000000', 'ADMIN',    'ACTIVE', TRUE),
(2, 'tutor1@test.com',      '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Nguyễn Văn An',       '0912345678', 'TUTOR',    'ACTIVE', TRUE),
(3, 'client1@test.com',     '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Lê Văn Cường',        '0987654321', 'CLIENT',   'ACTIVE', TRUE),
(4, 'provider1@test.com',   '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Trung Tâm Gia Sư ABC','0911222333', 'PROVIDER', 'ACTIVE', TRUE),
(5, 'tutor2@test.com',      '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Trần Thị Bình',       '0923456789', 'TUTOR',    'ACTIVE', TRUE),
(6, 'client2@test.com',     '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Phạm Thị Dung',       '0976543210', 'CLIENT',   'ACTIVE', TRUE),
(7, 'client3@test.com',     '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Hoàng Minh Tuấn',     '0965432109', 'CLIENT',   'ACTIVE', TRUE);

-- =============================================
-- WALLETS
-- =============================================
INSERT INTO wallets (user_id, balance) VALUES
(1, 0), (2, 500000), (3, 2000000), (4, 5000000), (5, 750000), (6, 1500000), (7, 1000000);

-- =============================================
-- TUTOR PROFILES
-- =============================================
INSERT INTO tutor_profiles (user_id, bio, education_level, university, major, years_experience, hourly_rate, verification_status, rating_avg, total_reviews) VALUES
(2, 'Gia sư Toán - Lý có 3 năm kinh nghiệm, tốt nghiệp loại giỏi ĐH Bách Khoa Hà Nội. Phương pháp dạy trực quan, dễ hiểu.', 'BACHELOR', 'Đại học Bách Khoa Hà Nội', 'Toán Ứng Dụng', 3, 150000, 'VERIFIED', 4.50, 2),
(5, 'Giáo viên Tiếng Anh 5 năm kinh nghiệm, chứng chỉ IELTS 8.0. Chuyên luyện thi IELTS, TOEIC và giao tiếp.', 'MASTER', 'Đại học Ngoại Ngữ Hà Nội', 'Ngôn Ngữ Anh', 5, 200000, 'VERIFIED', 4.80, 1);

-- =============================================
-- TUTOR SUBJECTS
-- =============================================
INSERT INTO tutor_subjects (tutor_id, subject_name, grade_level) VALUES
(1, 'Toán', 'THPT'), (1, 'Vật Lý', 'THPT'), (1, 'Toán', 'THCS'),
(2, 'Tiếng Anh', 'THPT'), (2, 'Tiếng Anh', 'THCS'), (2, 'IELTS', 'ĐH');

-- =============================================
-- TUTOR CERTIFICATES
-- =============================================
INSERT INTO tutor_certificates (tutor_id, certificate_name, issuer, issued_date, verified) VALUES
(1, 'Bằng Cử nhân Toán Ứng Dụng', 'Đại học Bách Khoa Hà Nội', '2021-06-15', TRUE),
(2, 'IELTS 8.0', 'British Council', '2022-03-20', TRUE),
(2, 'Thạc sĩ Ngôn Ngữ Anh', 'Đại học Ngoại Ngữ Hà Nội', '2023-06-10', TRUE);

-- =============================================
-- PROVIDER PROFILES
-- =============================================
INSERT INTO provider_profiles (user_id, center_name, description, address, district, city, verification_status) VALUES
(4, 'Trung Tâm Gia Sư ABC', 'Trung tâm gia sư uy tín tại Hà Nội với hơn 10 năm kinh nghiệm.', '123 Đường Láng', 'Đống Đa', 'Hà Nội', 'VERIFIED');

-- =============================================
-- CLASS LISTINGS
-- =============================================
INSERT INTO class_listings (posted_by, title, description, subject, grade_level, teaching_mode, district, city, sessions_per_week, session_duration_minutes, tuition_fee, fee_type, status) VALUES
(3, 'Cần gia sư Toán lớp 12 tại Đống Đa', 'Học sinh lớp 12 cần gia sư Toán ôn thi THPT Quốc Gia. Yêu cầu gia sư có kinh nghiệm, kiên nhẫn.', 'Toán', 'THPT', 'OFFLINE', 'Đống Đa', 'Hà Nội', 3, 90, 1500000, 'PER_MONTH', 'OPEN'),
(3, 'Tìm gia sư Tiếng Anh giao tiếp online', 'Cần gia sư dạy Tiếng Anh giao tiếp cho người đi làm. Lịch học linh hoạt buổi tối.', 'Tiếng Anh', 'ĐH', 'ONLINE', NULL, 'Hà Nội', 2, 60, 200000, 'PER_SESSION', 'OPEN'),
(6, 'Cần gia sư Vật Lý lớp 11 tại Cầu Giấy', 'Học sinh lớp 11 cần gia sư Vật Lý. Ưu tiên gia sư sinh viên ĐH Bách Khoa.', 'Vật Lý', 'THPT', 'OFFLINE', 'Cầu Giấy', 'Hà Nội', 2, 90, 1200000, 'PER_MONTH', 'OPEN'),
(4, 'Trung tâm ABC tuyển gia sư Toán THCS', 'Trung tâm ABC cần tuyển gia sư Toán dạy lớp THCS. Lương hấp dẫn, môi trường chuyên nghiệp.', 'Toán', 'THCS', 'OFFLINE', 'Đống Đa', 'Hà Nội', 5, 90, 2000000, 'PER_MONTH', 'OPEN'),
(6, 'Cần gia sư Hóa Học lớp 10', 'Học sinh lớp 10 cần gia sư Hóa Học. Học 2 buổi/tuần tại nhà.', 'Hóa Học', 'THPT', 'OFFLINE', 'Hai Bà Trưng', 'Hà Nội', 2, 90, 1000000, 'PER_MONTH', 'OPEN'),
(7, 'Tìm gia sư Ngữ Văn lớp 9 online', 'Cần gia sư Ngữ Văn lớp 9 dạy online. Ôn thi vào lớp 10.', 'Ngữ Văn', 'THCS', 'ONLINE', NULL, 'Hà Nội', 3, 60, 150000, 'PER_SESSION', 'OPEN'),
(6, 'Cần gia sư Toán lớp 8 tại TP.HCM', 'Học sinh lớp 8 cần gia sư Toán. Khu vực Quận 1.', 'Toán', 'THCS', 'OFFLINE', 'Quận 1', 'TP.HCM', 2, 90, 1200000, 'PER_MONTH', 'OPEN'),
(7, 'Tìm gia sư Tiếng Anh cho bé lớp 3', 'Cần gia sư Tiếng Anh cho bé lớp 3. Dạy tại nhà hoặc online đều được.', 'Tiếng Anh', 'Tiểu học', 'BOTH', 'Bình Thạnh', 'TP.HCM', 3, 60, 800000, 'PER_MONTH', 'OPEN');

-- =============================================
-- REVIEWS
-- =============================================
INSERT INTO reviews (class_id, reviewer_id, reviewee_id, rating, comment) VALUES
(1, 3, 2, 5, 'Gia sư dạy rất tốt, con tôi tiến bộ rõ rệt sau 2 tháng học. Rất nhiệt tình và kiên nhẫn.'),
(2, 3, 5, 5, 'Cô giáo dạy Tiếng Anh rất hay, phát âm chuẩn, phương pháp dạy hiệu quả.'),
(3, 6, 2, 4, 'Gia sư dạy Vật Lý khá tốt, giải thích dễ hiểu.'),
(4, 6, 4, 5, 'Trung tâm rất chuyên nghiệp, gia sư nhiệt tình.');

-- =============================================
-- FAQ CHATBOT
-- =============================================
INSERT INTO faq_items (question, answer, category, keywords) VALUES
('Làm thế nào để đăng ký tài khoản gia sư?', 'Vào trang Đăng ký, chọn vai trò Gia sư, điền thông tin và tải lên bằng cấp để được xác minh bởi đội ngũ EduConnect.', 'Tài khoản', 'đăng ký,gia sư,tài khoản'),
('Hệ thống Escrow hoạt động như thế nào?', 'Escrow giữ tiền an toàn. Khi phụ huynh thanh toán, tiền được giữ trong hệ thống. Sau khi lớp học thành công và được xác nhận, tiền mới giải ngân cho gia sư. Điều này bảo vệ cả hai bên.', 'Thanh toán', 'escrow,thanh toán,an toàn,tiền,giữ tiền'),
('Làm thế nào để tìm gia sư phù hợp?', 'Vào trang Tìm gia sư, lọc theo môn học, khu vực, học phí và xem đánh giá từ học viên trước để chọn gia sư phù hợp nhất.', 'Tìm kiếm', 'tìm gia sư,lọc,môn học,tìm kiếm'),
('Tôi có thể yêu cầu hoàn tiền không?', 'Có, bạn có thể yêu cầu hoàn tiền nếu lớp học bị hủy do lỗi của gia sư hoặc trung tâm. Vào mục Giao dịch và chọn Yêu cầu hoàn tiền để được hỗ trợ.', 'Thanh toán', 'hoàn tiền,hủy lớp,refund,trả tiền'),
('Gia sư được xác minh như thế nào?', 'Gia sư cần tải lên bằng cấp, chứng chỉ và CMND/CCCD. Đội ngũ EduConnect xem xét và xác minh trong 1-3 ngày làm việc.', 'Xác minh', 'xác minh,bằng cấp,chứng chỉ,kiểm tra'),
('Học phí được tính như thế nào?', 'Học phí do gia sư hoặc trung tâm đặt ra. EduConnect thu phí dịch vụ 10% trên mỗi giao dịch thành công. Bạn có thể thương lượng qua hệ thống chat.', 'Thanh toán', 'học phí,phí dịch vụ,giá,chi phí'),
('Làm thế nào để liên hệ với gia sư?', 'Sau khi tìm được gia sư phù hợp, bạn có thể nhắn tin trực tiếp qua hệ thống Chat nội bộ của EduConnect để trao đổi chi tiết về lịch học và yêu cầu.', 'Liên hệ', 'chat,nhắn tin,liên hệ,trao đổi'),
('Làm thế nào để đăng lớp học?', 'Đăng nhập vào tài khoản Phụ huynh hoặc Trung tâm, vào mục Đăng lớp, điền đầy đủ thông tin môn học, địa điểm, học phí và yêu cầu gia sư.', 'Lớp học', 'đăng lớp,tạo lớp,lớp học mới');

-- =============================================
-- AUDIT LOGS
-- =============================================
INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address) VALUES
(1, 'SYSTEM_INIT', 'SYSTEM', NULL, '127.0.0.1'),
(2, 'PROFILE_CREATED', 'TUTOR_PROFILE', 1, '127.0.0.1'),
(5, 'PROFILE_CREATED', 'TUTOR_PROFILE', 2, '127.0.0.1');
