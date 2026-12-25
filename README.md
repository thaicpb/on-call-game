# On-Call ca trực đêm

Game 3D chạy trên trình duyệt để học bảo mật và sửa bug. Bạn là kỹ sư trực đêm trong phòng server: khi một máy nháy đỏ, tới kiểm tra, đọc log, tìm dòng code PHP lỗi, chọn bản vá rồi xem traffic phát lại.

## Cách chạy

Game là một file `index.html` duy nhất, tải Three.js và font từ CDN nên cần có mạng.

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Sau đó mở http://127.0.0.1:8765/ trong trình duyệt.

## Cách chơi

- Di chuyển: `W` `A` `S` `D`, phím mũi tên, hoặc bấm vào sàn.
- `E`: kiểm tra máy đang báo động. `Esc`: đóng cửa sổ.
- Mỗi sự cố có 4 bước: điều tra log, tìm dòng code lỗi, chọn bản vá, theo dõi traffic phát lại.
- Trả lời sai trừ độ ổn định hệ thống. Vá đúng nhận XP và credit.

## Các sự cố

| Máy | Chủ đề |
|---|---|
| web-01 | SQL injection |
| web-02 | Stored XSS |
| api-01 | IDOR |
| batch-01 | Undefined index và exit code của batch |
| file-01 | Path traversal |
| web-03 | CSRF |
| cdn-01 | Upload file không kiểm soát |
| auth-01 | Lưu mật khẩu bằng MD5 |

Code mẫu trong game viết cho PHP 7.4.

## Thêm sự cố mới

Mọi sự cố nằm trong mảng `INCIDENTS` ở đầu phần script của `index.html`. Mỗi phần tử gồm:

- `host`: tên máy. Phải khớp với một máy trong cảnh 3D (bảng `names` hoặc bàn `batch-01`).
- `logs`, `logAnswer`: các dòng log và chỉ số (từ 0) của dòng đúng.
- `code`, `codeAnswer`: đoạn code và số dòng (từ 1) của dòng lỗi.
- `patches`: ba bản vá, đúng một bản có `good: true`. Mảng `out` của mỗi bản vá phải dài bằng `replay`.
- `replay`: các request phát lại, mỗi request có loại (`attack`, `legit`, `bad`, `check`) và nội dung.
- `lesson`: thẻ kiến thức hiện ra khi vá đúng.

## Giới hạn hiện tại

- Phần sửa code là chọn dòng và chọn bản vá, chưa gõ code thật.
- Kết quả phát lại là dữ liệu soạn sẵn, không thực thi PHP.
- Credit chưa có chỗ tiêu.
