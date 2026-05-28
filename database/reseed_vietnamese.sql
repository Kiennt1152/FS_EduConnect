-- Fix Vietnamese encoding triệt để cho cả Client và Server
SET NAMES utf8mb4;
SET character_set_client = utf8mb4;
SET character_set_connection = utf8mb4;
SET character_set_results = utf8mb4;

USE educonnect;

-- Tạm thời tắt check khóa ngoại để xóa dữ liệu cũ không bị lỗi ràng buộc vòng
SET FOREIGN_KEY_CHECKS = 0;

-- Xóa data cũ bị lỗi encoding
DELETE FROM reviews;
DELETE FROM class_applications;
DELETE FROM class_listings;
DELETE FROM tutor_certificates;
DELETE FROM tutor_subjects;
DELETE FROM tutor_profiles;
DELETE FROM provider_profiles;
DELETE FROM faq_items;
DELETE FROM audit_logs;
DELETE FROM users WHERE id > 1;
DELETE FROM wallets WHERE user_id > 1;

-- Reset bộ đếm auto increment về ban đầu
ALTER TABLE class_listings AUTO_INCREMENT = 1;
ALTER TABLE tutor_profiles AUTO_INCREMENT = 1;
ALTER TABLE tutor_subjects AUTO_INCREMENT = 1;
ALTER TABLE tutor_certificates AUTO_INCREMENT = 1;
ALTER TABLE users AUTO_INCREMENT = 2;
ALTER TABLE wallets AUTO_INCREMENT = 2;

-- Bật lại check khóa ngoại sau khi đã dọn dẹp sạch sẽ
SET FOREIGN_KEY_CHECKS = 1;

-- Users (password: Admin@123)
INSERT INTO users (id, email, password_hash, full_name, phone, role, status, email_verified) VALUES
                                                                                                 (2, 'tutor1@test.com',    '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Nguyễn Văn An',       '0912345678', 'TUTOR',    'ACTIVE', TRUE),
                                                                                                 (3, 'tutor2@test.com',    '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Trần Thị Bình',       '0923456789', 'TUTOR',    'ACTIVE', TRUE),
                                                                                                 (4, 'client1@test.com',   '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Lê Văn Cường',        '0987654321', 'CLIENT',   'ACTIVE', TRUE),
                                                                                                 (5, 'client2@test.com',   '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Phạm Thị Dung',       '0976543210', 'CLIENT',   'ACTIVE', TRUE),
                                                                                                 (6, 'provider1@test.com', '$2a$10$Kg6jlIPZuKRpb/FQ13tfPuEcclwZTgB7VyVfrdZI33FznGyxPzZBm', 'Trung Tâm Gia Sư ABC','0911222333', 'PROVIDER', 'ACTIVE', TRUE);

-- Wallets
INSERT INTO wallets (user_id, balance) VALUES
                                           (2, 500000), (3, 750000), (4, 2000000), (5, 1500000), (6, 5000000);

-- Tutor profiles (Đã bổ sung cột id tường minh trùng với user_id để tránh lệch khóa ngoại)
INSERT INTO tutor_profiles (id, user_id, bio, education_level, university, major, years_experience, hourly_rate, verification_status, rating_avg, total_reviews) VALUES
                                                                                                                                                                     (2, 2, 'Gia sư Toán - Lý có 3 năm kinh nghiệm, tốt nghiệp loại giỏi ĐH Bách Khoa Hà Nội. Phương pháp dạy trực quan, dễ hiểu.', 'BACHELOR', 'Đại học Bách Khoa Hà Nội', 'Toán Ứng Dụng', 3, 150000, 'VERIFIED', 4.50, 12),
                                                                                                                                                                     (3, 3, 'Giáo viên Tiếng Anh 5 năm kinh nghiệm, chứng chỉ IELTS 8.0. Chuyên luyện thi IELTS, TOEIC và giao tiếp.', 'MASTER', 'Đại học Ngoại Ngữ Hà Nội', 'Ngôn Ngữ Anh', 5, 200000, 'VERIFIED', 4.80, 25);

-- Tutor subjects (Sửa tutor_id từ 1, 2 thành 2, 3 cho khớp chính xác với id của bảng tutor_profiles)
INSERT INTO tutor_subjects (tutor_id, subject_name, grade_level) VALUES
                                                                     (2, 'Toán', 'THPT'), (2, 'Vật Lý', 'THPT'), (2, 'Toán', 'THCS'),
                                                                     (3, 'Tiếng Anh', 'THPT'), (3, 'Tiếng Anh', 'THCS'), (3, 'IELTS', 'Đại học');

-- Tutor certificates (Sửa tutor_id từ 1, 2 thành 2, 3 cho khớp chính xác)
INSERT INTO tutor_certificates (tutor_id, certificate_name, issuer, issued_date, verified) VALUES
                                                                                               (2, 'Bằng Cử nhân Toán Ứng Dụng', 'Đại học Bách Khoa Hà Nội', '2021-06-15', TRUE),
                                                                                               (3, 'IELTS 8.0', 'British Council', '2022-03-20', TRUE),
                                                                                               (3, 'Thạc sĩ Ngôn Ngữ Anh', 'Đại học Ngoại Ngữ Hà Nội', '2023-06-10', TRUE);

-- Provider profile
INSERT INTO provider_profiles (user_id, center_name, description, address, district, city, verification_status) VALUES
    (6, 'Trung Tâm Gia Sư ABC', 'Trung tâm gia sư uy tín tại Hà Nội với hơn 10 năm kinh nghiệm.', '123 Đường Láng', 'Đống Đa', 'Hà Nội', 'VERIFIED');

-- Class listings
INSERT INTO class_listings (posted_by, title, description, subject, grade_level, teaching_mode, district, city, sessions_per_week, session_duration_minutes, tuition_fee, fee_type, status) VALUES
                                                                                                                                                                                                (4, 'Cần gia sư Toán lớp 12 tại Đống Đa', 'Học sinh lớp 12 cần gia sư Toán ôn thi THPT Quốc Gia. Yêu cầu gia sư có kinh nghiệm, kiên nhẫn.', 'Toán', 'THPT', 'OFFLINE', 'Đống Đa', 'Hà Nội', 3, 90, 1500000, 'PER_MONTH', 'OPEN'),
                                                                                                                                                                                                (4, 'Tìm gia sư Tiếng Anh giao tiếp online', 'Cần gia sư dạy Tiếng Anh giao tiếp cho người đi làm. Lịch học linh hoạt buổi tối.', 'Tiếng Anh', 'Đại học', 'ONLINE', NULL, 'Hà Nội', 2, 60, 200000, 'PER_SESSION', 'OPEN'),
                                                                                                                                                                                                (5, 'Cần gia sư Vật Lý lớp 11 tại Cầu Giấy', 'Học sinh lớp 11 cần gia sư Vật Lý. Ưu tiên gia sư sinh viên ĐH Bách Khoa.', 'Vật Lý', 'THPT', 'OFFLINE', 'Cầu Giấy', 'Hà Nội', 2, 90, 1200000, 'PER_MONTH', 'OPEN'),
                                                                                                                                                                                                (6, 'Trung tâm ABC tuyển gia sư Toán THCS', 'Trung tâm ABC cần tuyển gia sư Toán dạy lớp THCS. Lương hấp dẫn, môi trường chuyên nghiệp.', 'Toán', 'THCS', 'OFFLINE', 'Đống Đa', 'Hà Nội', 5, 90, 2000000, 'PER_MONTH', 'OPEN'),
                                                                                                                                                                                                (4, 'Cần gia sư Hóa Học lớp 10', 'Học sinh lớp 10 cần gia sư Hóa Học. Học 2 buổi/tuần tại nhà.', 'Hóa Học', 'THPT', 'OFFLINE', 'Hai Bà Trưng', 'Hà Nội', 2, 90, 1000000, 'PER_MONTH', 'OPEN'),
                                                                                                                                                                                                (5, 'Tìm gia sư Ngữ Văn lớp 9 online', 'Cần gia sư Ngữ Văn lớp 9 dạy online. Ôn thi vào lớp 10.', 'Ngữ Văn', 'THCS', 'ONLINE', NULL, 'Hà Nội', 3, 60, 150000, 'PER_SESSION', 'OPEN'),
                                                                                                                                                                                                (4, 'Cần gia sư Toán lớp 8 tại TP.HCM', 'Học sinh lớp 8 cần gia sư Toán. Khu vực Quận 1, TP.HCM.', 'Toán', 'THCS', 'OFFLINE', 'Quận 1', 'TP.HCM', 2, 90, 1200000, 'PER_MONTH', 'OPEN'),
                                                                                                                                                                                                (5, 'Tìm gia sư Tiếng Anh cho bé lớp 3', 'Cần gia sư Tiếng Anh cho bé lớp 3. Dạy tại nhà hoặc online đều được.', 'Tiếng Anh', 'Tiểu học', 'BOTH', 'Bình Thạnh', 'TP.HCM', 3, 60, 800000, 'PER_MONTH', 'OPEN');

-- Reviews (Cập nhật reviewee_id khớp chính xác với ID của tutor_profiles là 2 và 3)
INSERT INTO reviews (class_id, reviewer_id, reviewee_id, rating, comment) VALUES
                                                                              (1, 4, 2, 5, 'Gia sư dạy rất tốt, con tôi tiến bộ rõ rệt sau 2 tháng học. Rất nhiệt tình và kiên nhẫn.'),
                                                                              (2, 4, 3, 5, 'Cô giáo dạy Tiếng Anh rất hay, phát âm chuẩn, phương pháp dạy hiệu quả.'),
                                                                              (3, 5, 2, 4, 'Gia sư dạy Vật Lý khá tốt, giải thích dễ hiểu. Con tôi đã hiểu bài hơn nhiều.');

-- FAQ items
INSERT INTO faq_items (question, answer, category, keywords) VALUES
                                                                 ('Làm thế nào để đăng ký tài khoản gia sư?', 'Vào trang Đăng ký, chọn vai trò Gia sư, điền thông tin cá nhân và tải lên bằng cấp để được xác minh bởi đội ngũ EduConnect.', 'Tài khoản', 'đăng ký,gia sư,tài khoản'),
                                                                 ('Hệ thống Escrow hoạt động như thế nào?', 'Escrow là hệ thống giữ tiền an toàn. Khi phụ huynh thanh toán, tiền được giữ trong hệ thống. Sau khi lớp học diễn ra thành công và được xác nhận, tiền mới được giải ngân cho gia sư.', 'Thanh toán', 'escrow,thanh toán,an toàn,tiền'),
                                                                 ('Làm thế nào để tìm gia sư phù hợp?', 'Vào trang Tìm gia sư, lọc theo môn học, khu vực, học phí và xem đánh giá từ học viên trước để chọn gia sư phù hợp nhất.', 'Tìm kiếm', 'tìm gia sư,lọc,môn học'),
                                                                 ('Tôi có thể yêu cầu hoàn tiền không?', 'Có, bạn có thể yêu cầu hoàn tiền nếu lớp học bị hủy do lỗi của gia sư hoặc trung tâm. Vào mục Giao dịch và chọn Yêu cầu hoàn tiền để được hỗ trợ.', 'Thanh toán', 'hoàn tiền,hủy lớp,refund'),
                                                                 ('Gia sư được xác minh như thế nào?', 'Gia sư cần tải lên bằng cấp, chứng chỉ và CMND/CCCD. Đội ngũ EduConnect sẽ xem xét và xác minh trong vòng 1-3 ngày làm việc.', 'Xác minh', 'xác minh,bằng cấp,chứng chỉ'),
                                                                 ('Học phí được tính như thế nào?', 'Học phí do gia sư hoặc trung tâm đặt ra. EduConnect thu phí dịch vụ 10% trên mỗi giao dịch thành công.', 'Thanh toán', 'học phí,phí dịch vụ,giá'),
                                                                 ('Làm thế nào để liên hệ với gia sư?', 'Sau khi tìm được gia sư phù hợp, bạn có thể nhắn tin trực tiếp qua hệ thống Chat nội bộ của EduConnect để trao đổi chi tiết.', 'Liên hệ', 'chat,nhắn tin,liên hệ,gia sư');

-- Audit logs
INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address) VALUES
                                                                                 (1, 'USER_LOGIN', 'USER', 1, '127.0.0.1'),
                                                                                 (2, 'PROFILE_UPDATE', 'TUTOR_PROFILE', 2, '192.168.1.1'),
                                                                                 (4, 'CLASS_CREATED', 'CLASS_LISTING', 1, '192.168.1.2');