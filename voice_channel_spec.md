# Voice Channel Specification

## 1. Tổng quan

Voice Channel là khu vực cho phép người dùng tham gia cuộc gọi thoại hoặc gọi có hình trong phạm vi một server. Khi người dùng truy cập vào một Voice Channel, họ sẽ tham gia vào cuộc gọi của kênh đó và có thể tương tác với những người dùng khác đang ở trong cùng Voice Channel.

Voice Channel được thiết kế để hỗ trợ giao tiếp theo thời gian thực giữa nhiều người dùng trong cùng một kênh.

---

# 2. Flow hoạt động

Khi người dùng **truy cập vào một Voice Channel**, hệ thống sẽ:

1. Thêm người dùng vào danh sách người tham gia của Voice Channel đó
2. Hiển thị giao diện cuộc gọi ở cột thứ 3
3. Đồng bộ trạng thái người dùng theo thời gian thực cho tất cả những người đang ở trong Voice Channel

Trong Voice Channel, người dùng có thể thực hiện các hành động sau:

- Bật/Tắt Micro
- Bật/Tắt Camera
- Chia sẻ màn hình
- Rời khỏi cuộc gọi

Người dùng có thể **rời khỏi Voice Channel** bằng các cách sau:

- Nhấn nút **Rời cuộc gọi**
- Chuyển sang **Text Channel**
- Chuyển sang **Voice Channel khác**

Khi người dùng chuyển sang Text Channel hoặc Voice Channel khác, hệ thống phải tự động xử lý việc **rời khỏi Voice Channel hiện tại**.

---

# 3. Quy tắc hệ thống

Các quy tắc của Voice Channel:

- Mỗi Voice Channel chỉ cho phép tối đa **6 người dùng** tham gia cùng lúc
- Nếu đã có 6 người trong channel thì người dùng khác **không thể tham gia thêm**
- Tất cả người dùng trong Voice Channel **đều có quyền chia sẻ màn hình**
- Trạng thái của người dùng (mic, camera, screen share) phải được **đồng bộ realtime** cho tất cả thành viên trong Voice Channel

---

# 4. UI - Cột thứ 2 (Danh sách Channel)

Cột thứ 2 hiển thị danh sách channel của server.

Đối với mỗi Voice Channel:

- Hiển thị **icon âm thanh** đại diện cho Voice Channel
- Nếu Voice Channel có **ít nhất 1 người đang tham gia**, icon âm thanh phải được **tô màu xanh lá cây**
- Nếu không có ai tham gia, icon giữ **màu mặc định**

Mục đích:
- Giúp người dùng dễ dàng nhận biết Voice Channel nào đang có người tham gia.

---

# 5. UI - Cột thứ 3 (Giao diện Voice Channel)

Khi người dùng tham gia Voice Channel, cột thứ 3 sẽ hiển thị giao diện cuộc gọi.

## 5.1 Layout hiển thị

Danh sách người tham gia sẽ được hiển thị dưới dạng **grid**.

Mỗi người dùng được đại diện bởi **một hình chữ nhật**.

Grid phải được sắp xếp sao cho:
- Tận dụng toàn bộ **width và height của cột thứ 3**
- Các ô hiển thị cân đối
- Bố cục tự động thay đổi theo số lượng người tham gia

Ví dụ cách sắp xếp:

| Số người | Layout |
|--------|--------|
| 2 | 1 ô trên, 1 ô dưới |
| 4 | 2 ô trên, 2 ô dưới |
| 5 | 3 ô trên, 2 ô dưới |

Nguyên tắc chung:
- Layout phải **responsive**
- Các ô phải **tự co giãn để lấp đầy không gian**

---

# 5.2 Nội dung mỗi ô người dùng

Mỗi ô người dùng (hình chữ nhật) bao gồm:

- Một **avatar hình tròn**
- Avatar được **căn giữa theo chiều ngang và chiều dọc**
- Mỗi ô chỉ đại diện cho **1 người dùng**

---

# 5.3 Trạng thái Micro

Nếu người dùng **tắt micro**:

- Hiển thị **icon mic bị tắt**
- Icon nằm ở **góc dưới bên phải** của hình chữ nhật người dùng

Nếu micro đang bật thì **không hiển thị icon mic tắt**.

---

# 6. Trạng thái realtime

Các trạng thái sau phải được cập nhật realtime cho tất cả người dùng trong Voice Channel:

- Người dùng tham gia
- Người dùng rời channel
- Bật/tắt micro
- Bật/tắt camera
- Bắt đầu/dừng chia sẻ màn hình

---

# 7. Trải nghiệm người dùng

Hệ thống cần đảm bảo:

- Người dùng dễ nhận biết Voice Channel nào đang hoạt động
- Giao diện grid rõ ràng và dễ nhìn
- Layout tự động thay đổi khi số lượng người thay đổi
- Trạng thái mic/camera cập nhật realtime
- Chuyển kênh phải mượt mà và cập nhật đúng trạng thái tham gia