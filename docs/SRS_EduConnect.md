# Software Requirements Specification (SRS)

## 1. Thông tin tài liệu
- **Tên hệ thống:** EduConnect - He thong ket noi gia su
- **Phien ban:** 1.0
- **Ngay tao:** 2026-05-27
- **Pham vi:** Duoc tong hop tu source code hien tai (`backend` Spring Boot, `frontend` React).

## 2. Muc tieu he thong
EduConnect la nen tang ket noi giua phu huynh/hoc sinh, gia su va trung tam. He thong ho tro:
- Tao lop moi va tuyen gia su.
- Tim lop/tim gia su theo bo loc.
- Ung tuyen, chat, thong bao.
- Xac minh tai khoan, ho so va chung chi boi admin.
- Thanh toan nap tien VietQR, quan ly vi, rut tien.
- Ho tro hoi dap bang chatbot FAQ.

## 3. Tac nhan (Actors)
- **Admin**
- **Trung tam (PROVIDER)**
- **Gia su (TUTOR)**
- **Phu huynh/Hoc sinh (CLIENT)**
- **Cong thanh toan PayOS/VietQR** (he thong ngoai)
- **Dich vu WebSocket/STOMP** (thong bao real-time)

## 4. Context Diagram
```mermaid
flowchart LR
    Admin[Admin]
    Provider[Trung tam]
    Tutor[Gia su]
    Client[Phu huynh/Hoc sinh]
    PayOS[PayOS/VietQR]
    WS[WebSocket/STOMP]

    System((EduConnect))

    Admin <-->|Duyet tai khoan/ho so/chung chi\nDuyet yeu cau rut tien\nDashboard/Audit| System
    Provider <-->|Dang ky/Cap nhat profile\nDang lop/Tuyen gia su\nThanh toan/Thong bao/Chat| System
    Tutor <-->|Dang ky/Cap nhat profile\nUpload chung chi\nTim lop/Ung tuyen\nChat/Thong bao| System
    Client <-->|Dang ky/Cap nhat profile\nDang lop/Tuyen gia su\nThanh toan/Thong bao/Chat| System
    System <-->|Tao lenh nap tien\nWebhook trang thai thanh toan| PayOS
    System -->|Push thong bao real-time| WS
```

## 5. Use Case Diagram (Tong quan)
```mermaid
flowchart TB
    Admin((Admin))
    Provider((Trung tam))
    Tutor((Gia su))
    Client((Phu huynh/Hoc sinh))

    UC1([Dang ky/Dang nhap])
    UC2([Cap nhat profile co ban])
    UC3([Tao ho so chuyen mon])
    UC4([Upload/Xem chung chi])
    UC5([Dang lop moi])
    UC6([Tim lop])
    UC7([Ung tuyen vao lop])
    UC8([Xem ung vien & Chon gia su])
    UC9([Chat 1-1])
    UC10([Nhan thong bao])
    UC11([Nap tien VietQR])
    UC12([Gui yeu cau rut tien])
    UC13([Chatbot FAQ])
    UC14([Duyet tai khoan])
    UC15([Duyet ho so/chung chi])
    UC16([Duyet yeu cau rut tien])

    Admin --- UC14
    Admin --- UC15
    Admin --- UC16
    Admin --- UC10

    Provider --- UC1
    Provider --- UC2
    Provider --- UC3
    Provider --- UC5
    Provider --- UC8
    Provider --- UC9
    Provider --- UC10
    Provider --- UC11
    Provider --- UC12
    Provider --- UC13

    Tutor --- UC1
    Tutor --- UC2
    Tutor --- UC3
    Tutor --- UC4
    Tutor --- UC6
    Tutor --- UC7
    Tutor --- UC9
    Tutor --- UC10
    Tutor --- UC11
    Tutor --- UC12
    Tutor --- UC13

    Client --- UC1
    Client --- UC2
    Client --- UC5
    Client --- UC8
    Client --- UC9
    Client --- UC10
    Client --- UC11
    Client --- UC12
    Client --- UC13
```

## 6. Mo ta yeu cau chuc nang

### FR-01 Xac thuc va phan quyen
- Dang ky, dang nhap bang email/password.
- Role: `ADMIN`, `PROVIDER`, `TUTOR`, `CLIENT`.
- Tai khoan moi vao trang thai `PENDING_VERIFY`, cho admin phe duyet.
- API tham chieu: `/api/auth/register`, `/api/auth/login`.

### FR-02 Quan ly profile theo role
- Moi nguoi dung cap nhat profile co ban: ho ten, so dien thoai, avatar.
- Gia su cap nhat them bio, hoc van, kinh nghiem, hoc phi, mon day.
- Trung tam cap nhat ten trung tam, dia chi, giay phep.
- Client co trang cap nhat profile rieng (`/profile/basic`).
- API: `/api/profile/me`, `/api/profile/me/basic`, `/api/profile/me/tutor`, `/api/profile/me/provider`.

### FR-03 Xac minh thong tin boi Admin
- Duyet tai khoan cho tat ca role nguoi dung.
- Duyet ho so gia su/trung tam.
- Duyet chung chi gia su theo tung file.
- Duyet yeu cau rut tien.
- API: `/api/admin/users/pending`, `/api/admin/tutors/pending`, `/api/admin/providers/pending`, `/api/admin/certificates/pending`, `/api/payment/withdraw/{id}/approve|reject`.

### FR-04 Tao lop moi va tuyen gia su
- Client/Provider tao lop hoc moi (mon, cap, hinh thuc, hoc phi, lich hoc).
- Chu lop xem danh sach ung tuyen, xem profile ung vien, chap nhan gia su phu hop.
- API: `/api/classes`, `/api/classes/my`, `/api/classes/{id}/applications`, `/api/classes/applications/{applicationId}/accept`.

### FR-05 Tim lop va ung tuyen
- Gia su tim lop theo bo loc.
- Gia su gui don ung tuyen kem cover letter/proposed fee.
- Theo doi lich su don ung tuyen cua toi.
- API: `/api/classes/search`, `/api/classes/{classId}/apply`, `/api/classes/my-applications`.

### FR-06 Tim gia su
- Tim gia su theo mon hoc va muc hoc phi.
- Chi hien gia su co tai khoan `ACTIVE` va ho so `VERIFIED`.
- API: `/api/tutors/search`, `/api/tutors/{id}`.

### FR-07 Thanh toan va vi
- Nap tien qua PayOS/VietQR.
- Luu lich su giao dich nap tien.
- Gui yeu cau rut tien ve ngan hang.
- Xem lich su rut tien.
- API: `/api/wallet/me`, `/api/payment/top-up`, `/api/payment/history`, `/api/payment/withdraw`, `/api/payment/withdraw/history`, `/api/payment/webhook/payos`.

### FR-08 Thong bao
- Thong bao he thong khi co su kien (ung tuyen moi, duyet/tu choi, rut tien, thanh toan...).
- Co unread count va danh dau da doc.
- Ho tro push real-time qua WebSocket.
- API: `/api/notifications`, `/api/notifications/unread-count`, `/api/notifications/read-all`.

### FR-09 Chat noi bo
- Tao/lay conversation 1-1.
- Gui/nhan tin nhan trong conversation.
- API: `/api/chat/conversations`, `/api/chat/conversations/{id}/messages`.

### FR-10 Chatbot
- Nhan cau hoi nguoi dung.
- Tra loi tu kho FAQ va danh dau fromFaq.
- API: `/api/chatbot/ask`.

## 7. Yeu cau phi chuc nang
- **NFR-01 Bao mat:** JWT auth, endpoint admin co `@PreAuthorize("hasRole('ADMIN')")`.
- **NFR-02 Hieu nang:** Phan trang cho danh sach lon (classes, notifications, payment history).
- **NFR-03 Mo rong:** Kien truc REST + layer service/repository de mo rong feature.
- **NFR-04 Kha dung:** UI responsive (bo loc, card, dashboard).
- **NFR-05 Tin cay du lieu:** Trang thai nghiep vu ro rang (`PENDING`, `VERIFIED`, `REJECTED`, `PAID`, `COMPLETED`...).
- **NFR-06 Quan sat:** Dashboard admin + audit logs.

## 8. Luong nghiep vu chinh

### 8.1 Tuyen gia su cho lop moi
1. Client/Provider tao lop.
2. Gia su tim thay lop va ung tuyen.
3. Chu lop xem danh sach ung vien + profile preview.
4. Chu lop chap nhan 1 gia su.
5. He thong tu dong reject cac don con lai va gui thong bao.

### 8.2 Xac minh profile/chung chi
1. Nguoi dung cap nhat profile/upload chung chi.
2. Ho so/chung chi ve trang thai cho duyet.
3. Admin duyet hoac tu choi.
4. He thong cap nhat trang thai va gui thong bao.

### 8.3 Thanh toan
1. Nguoi dung tao lenh nap tien VietQR.
2. Thanh toan ben ngoai qua PayOS.
3. Webhook cap nhat trang thai don.
4. So du vi va lich su giao dich duoc cap nhat.

## 9. UI/UX Specification (Theo source hien tai)

### 9.1 Danh sach man hinh chinh
- Trang chu (`HomePage`)
- Dang nhap / Dang ky (`LoginPage`, `RegisterPage`)
- Dashboard theo role (`DashboardPage`)
- Tim lop / Chi tiet lop / Dang lop (`ClassSearchPage`, `ClassDetailPage`, `PostClassPage`)
- Tim gia su / Chi tiet gia su (`TutorSearchPage`, `TutorDetailPage`)
- Ho so (`ProfileSetupPage`, `ClientProfilePage`)
- Thanh toan (`PaymentPage`)
- Thong bao (`NotificationsPage`)
- Chat (`ChatPage`)
- Quan tri (`AdminDashboardPage`)

### 9.2 Nguyen tac UX
- Dieu huong role-based: menu va route hien theo role.
- Uu tien thao tac nhanh: bo loc, quick actions, button ro rang.
- Trang thai nghiep vu hien thi bang badge/banner (cho duyet, da duyet, tu choi).
- Phan hoi tuc thi qua toast va real-time notification.

### 9.3 Luong UI quan trong
- **Dang ky -> Hoan thien profile -> Cho duyet admin**
- **Dang lop -> Nhan ung tuyen -> Xem profile ung vien -> Chap nhan**
- **Nap tien VietQR -> Theo doi history**
- **Gui yeu cau rut tien -> Theo doi trang thai**

## 10. Du lieu nghiep vu cot loi
- **User:** role, status, fullName, phone, avatar.
- **TutorProfile / ProviderProfile:** thong tin chuyen mon + verification status.
- **TutorCertificate:** fileUrl, issuer, verified.
- **ClassListing:** thong tin lop, status, hoc phi.
- **ClassApplication:** trang thai don ung tuyen.
- **PaymentOrder / WithdrawRequest / Wallet:** giao dich va so du.
- **Notification / Conversation / Message / AuditLog.**

## 11. Rang buoc va gia dinh
- Cong thanh toan ben ngoai su dung PayOS/VietQR.
- He thong file upload cho chung chi thong qua `/api/files/...`.
- Chatbot hien la FAQ-driven, chua la LLM full conversational.
- Cac mo ta trong tai lieu phan anh dung source code tai thoi diem tao.

## 12. De xuat mo rong tiep theo
- SLA/timeout cho webhook va retry.
- Ly do tu choi co cau truc (enum + note bat buoc).
- Rule phan quyen theo `user.status` de khoa mot so chuc nang truoc khi duyet.
- Bo test case UAT theo tung use case.

