# On-Call ca trực đêm

[English](README.md) | **Tiếng Việt** | [日本語](README.ja.md)

**Chơi ngay trên trình duyệt: https://thaicpb.github.io/on-call-game/**

Game 3D chạy trên trình duyệt để vừa chơi vừa học bảo mật và sửa bug PHP.

Bạn là kỹ sư trực đêm trong phòng server. Khi một máy nháy đỏ, bạn tới kiểm tra, đọc log để tìm dấu hiệu bất thường, chỉ ra dòng code lỗi, chọn bản vá rồi xem traffic phát lại để biết bản vá có chặn được tấn công mà không làm hỏng chức năng. Xử lý xong nhận XP và credit.

Game có ba chế độ:

- **Bảo mật** (13 sự cố): SQL injection, XSS, IDOR, CSRF, path traversal, upload file độc hại, command injection, SSRF, mass assignment, race condition, type juggling và vài bug đặc thù của PHP 7.4.
- **Hiệu năng** (8 sự cố): N+1 query, thiếu index, hết bộ nhớ, khoá session, gọi dịch vụ ngoài không có timeout, việc nặng chạy trong request, cache stampede và phân trang bằng OFFSET lớn.
- **Quá tải** (4 kịch bản): mô phỏng tải theo thời gian thực. Bạn theo dõi bảng giám sát (traffic, CPU, worker bận, tỉ lệ lỗi) và chọn hành động như thêm máy web, bật cache, rate limit, circuit breaker, rollback bản deploy hoặc kill query chậm. Mỗi hành động có chi phí và độ trễ, điểm tính theo tỉ lệ request phục vụ được.

Game có hai bối cảnh, chọn ở màn mở đầu: **phòng server** ban đêm, nơi bạn đi tới tận máy đang báo động, và **văn phòng** ban ngày, nơi bạn ngồi tại bàn, vào cuộc họp sự cố với đồng đội và chia sẻ màn hình trong khi họ góp ý từng bước.

**Áp lực thời gian** là tuỳ chọn bật được cho mọi chế độ. Mỗi sự cố có đồng hồ đếm ngược, tin nhắn phàn nàn và cuộc gọi dồn về khu chăm sóc khách hàng, còi báo động to dần khi gần hết giờ. Hết giờ thì hệ thống sập và bạn phải khởi động lại sự cố đó. Âm thanh tắt được.

Giao diện và nội dung sự cố có 3 ngôn ngữ: tiếng Việt, tiếng Nhật và tiếng Anh. Chọn ở màn mở đầu hoặc bằng nút Ngôn ngữ trên thanh trên cùng.

## Hình ảnh

Phòng server, một máy đang báo động:

![Phòng server với máy web-01 đang báo động](docs/phong-server.jpg)

Điều tra log để tìm request tấn công:

![Cửa sổ sự cố ở bước điều tra log](docs/dieu-tra-log.jpg)

Phát lại traffic sau khi triển khai một bản vá chưa đủ:

![Kết quả phát lại traffic với một request tấn công còn lọt](docs/phat-lai-traffic.jpg)

## Cách chạy

Game được đưa lên GitHub Pages tại https://thaicpb.github.io/on-call-game/. Để chạy trên máy:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Mở http://127.0.0.1:8765/ trong trình duyệt. Cần có mạng để tải Three.js và font.

Di chuyển bằng `W` `A` `S` `D` hoặc bấm vào sàn, nhấn `E` để kiểm tra máy đang báo động.
