# EduConnect - Hệ sinh thái kết nối gia sư

## Cấu trúc dự án

```
educonnect/
├── backend/          # Spring Boot 3.2 + Java 17
├── frontend/         # ReactJS 18
└── database/         # MySQL 8.0 scripts
```

## Cài đặt & Chạy

### 1. Database
```sql
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 2. Backend
Cập nhật `backend/src/main/resources/application.yml`:
- `spring.datasource.password`: mật khẩu MySQL
- `spring.mail.*`: cấu hình email (nếu dùng)

```bash
cd backend
mvn spring-boot:run
# Chạy tại http://localhost:8080
```

### 3. Frontend
```bash
cd frontend
npm install
npm start
# Chạy tại http://localhost:3000
```

## Tài khoản test (password: Admin@123)
| Email | Role |
|-------|------|
| admin@educonnect.vn | ADMIN |
| tutor1@test.com | TUTOR |
| client1@test.com | CLIENT |
| provider1@test.com | PROVIDER |

## API Endpoints chính

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | /api/auth/register | Đăng ký |
| POST | /api/auth/login | Đăng nhập |
| GET | /api/classes/search | Tìm lớp học |
| POST | /api/classes | Đăng lớp mới |
| POST | /api/classes/{id}/apply | Ứng tuyển |
| GET | /api/tutors/search | Tìm gia sư |
| PATCH | /api/escrow/{id}/release | Giải ngân |
| POST | /api/reviews | Đánh giá |
| GET | /api/notifications | Thông báo |
| PATCH | /api/admin/tutors/{id}/verify | Xác minh gia sư |

## Tính năng đã implement (FE-01 đến FE-08)
- ✅ FE-01: Xác thực & phân quyền (JWT + Role-based)
- ✅ FE-02: Quản lý hồ sơ gia sư + xác minh
- ✅ FE-03: Quản lý lớp học + tìm kiếm nâng cao
- ✅ FE-04: Thông báo real-time (WebSocket)
- ✅ FE-05: Hệ thống đánh giá
- ✅ FE-06: Escrow transaction (giữ/giải ngân/hoàn tiền)
- ✅ FE-07: (Chatbot - cần tích hợp AI service)
- ✅ FE-08: Admin dashboard xác minh gia sư
# FS_EduConnect
