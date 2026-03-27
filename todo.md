# KẾ HOẠCH PHÂN CHIA CÔNG VIỆC - PROJECT REALTIME CHAT

Đội ngũ: 4 Thành viên (A, B, C, D)
Mô hình Git: Mỗi thành viên làm việc trên 1 nhánh `feature/` riêng biệt.

---

## 1. Thành viên A: Foundation & Identity (Cấu trúc & Định danh)
**Nhánh:** `feature/auth-profile`
*   **Chức năng chính:** Hệ thống xác thực và quản lý cá nhân.
*   **Danh sách chức năng cụ thể:**
    1.  Đăng ký tài khoản & Xác thực mã OTP qua Email.
    2.  Đăng nhập (JWT) & Tự động gia hạn Token (Refresh Token).
    3.  Quên mật khẩu & Reset mật khẩu.
    4.  Cập nhật Profile (Tên hiển thị, thông tin cơ bản).
    5.  Đổi mật khẩu & Xóa tài khoản (yêu cầu OTP).
    6.  Quản lý Avatar (Upload ảnh và Serve ảnh từ Backend).

---

## 2. Thành viên B: Server Architecture & Governance (Kiến trúc Server)
**Nhánh:** `feature/server-structure`
*   **Chức năng chính:** Quản lý không gian làm việc và phân quyền.
*   **Danh sách chức năng cụ thể:**
    1.  Tạo Server mới & Cập nhật/Xóa Server (Chủ sở hữu).
    2.  Hệ thống Lời mời (Tạo mã Invite & Tham gia bằng mã, Rời Server).
    3.  Quản lý Danh mục (Category) & Kênh (Text/Voice Channel).
    4.  Quản lý thành viên (Xem danh sách, Kick thành viên).
    5.  Hệ thống Vai trò (Roles) & Phân quyền (Permissions cho từng vai trò).
    6.  UI Sidebar & Navigation cho Server/Channel.

---

## 3. Thành viên C: Messaging & Social (Giao diện Chat & Xã hội)
**Nhánh:** `feature/messaging-social`
*   **Chức năng chính:** Luồng dữ liệu tin nhắn và quan hệ bạn bè.
*   **Danh sách chức năng cụ thể:**
    1.  Nhắn tin Realtime trong Channel (STOMP WebSocket).
    2.  Nhắn tin riêng 1-1 (Direct Messages).
    3.  Tương tác tin nhắn (Thả Emoji, Ghim tin nhắn, Xóa tin nhắn).
    4.  Hệ thống Bạn bè (Gửi yêu cầu, Chấp nhận/Từ chối, Tìm kiếm User).
    5.  Quản lý riêng tư (Chặn/Bỏ chặn người dùng).
    6.  Tải lịch sử tin nhắn (Phân trang - Pagination).

---

## 4. Thành viên D: Real-time Presence & Media (Đàm thoại & Trạng thái)
**Nhánh:** `feature/voice-presence`
*   **Chức năng chính:** Xử lý media phức tạp và trạng thái người dùng.
*   **Danh sách chức năng cụ thể:**
    1.  Tín hiệu WebRTC (Signaling): Offer, Answer, ICE Candidates.
    2.  Đàm thoại giọng nói (Voice Call) trong Channel.
    3.  Gọi Video cá nhân/nhóm.
    4.  Chia sẻ màn hình (Screen Sharing).
    5.  Hệ thống Presence (Theo dõi Online/Offline/Idle/DND).
    6.  Thông điệp hoạt động (Custom Activity Message).

---

## Ghi chú cho 4 thành viên:
- **Member A & B** nên làm việc chặt chẽ ở giai đoạn đầu để ổn định Database Schema.
- **Member C & D** tập trung nhiều vào WebSocket và các luồng dữ liệu thời gian thực.
- Sau khi xong nhánh của mình, hãy tạo pull request vào nhánh `develop` để tích hợp.
