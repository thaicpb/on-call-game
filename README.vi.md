# On-Call ca trực đêm

[English](README.md) | **Tiếng Việt** | [日本語](README.ja.md)

Game 3D chạy trên trình duyệt để vừa chơi vừa học bảo mật và sửa bug PHP.

Bạn là kỹ sư trực đêm trong phòng server. Khi một máy nháy đỏ, bạn tới kiểm tra, đọc log để tìm dấu hiệu bất thường, chỉ ra dòng code lỗi, chọn bản vá rồi xem traffic phát lại để biết bản vá có chặn được tấn công mà không làm hỏng chức năng. Xử lý xong nhận XP và credit.

Game có 13 sự cố, gồm SQL injection, XSS, IDOR, CSRF, path traversal, upload file độc hại, command injection, SSRF, mass assignment, race condition, type juggling và vài bug đặc thù của PHP 7.4.

Giao diện và nội dung sự cố có 3 ngôn ngữ: tiếng Việt, tiếng Nhật và tiếng Anh. Chọn ở màn mở đầu hoặc bằng nút Ngôn ngữ trên thanh trên cùng.

## Hình ảnh

Phòng server, một máy đang báo động:

![Phòng server với máy web-01 đang báo động](docs/phong-server.jpg)

Điều tra log để tìm request tấn công:

![Cửa sổ sự cố ở bước điều tra log](docs/dieu-tra-log.jpg)

Phát lại traffic sau khi triển khai một bản vá chưa đủ:

![Kết quả phát lại traffic với một request tấn công còn lọt](docs/phat-lai-traffic.jpg)

## Cách chạy

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Mở http://127.0.0.1:8765/ trong trình duyệt. Cần có mạng để tải Three.js và font.

Di chuyển bằng `W` `A` `S` `D` hoặc bấm vào sàn, nhấn `E` để kiểm tra máy đang báo động.
