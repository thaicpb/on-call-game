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

## Cấp độ

**Cấp độ Nâng cao đang tạm tắt.** Game hiện chỉ chạy cấp độ Cơ bản. Mã của cấp độ Nâng cao vẫn nằm trong `index.html`; đặt `HARD_ENABLED = true` để bật lại.

Khi bật, cấp độ được chọn lúc bắt đầu và đổi được bằng nút Cấp độ trên thanh trên cùng.

- **Cơ bản**: ở bước Vá, chọn 1 trong 3 bản vá có sẵn.
- **Nâng cao**: ở bước Vá, tự gõ code PHP để sửa file lỗi. XP gấp đôi. Có gợi ý (mỗi gợi ý trừ 10 XP) và lời giải mẫu sau 2 lần triển khai hỏng (chỉ nhận 40 XP).

Ở cấp độ Nâng cao, mã được chấm bằng phân tích mẫu (regex) trong trình duyệt, không chạy PHP thật. Bộ chấm cũng báo lỗi khi ngoặc không cân hoặc khi dùng cú pháp chỉ có từ PHP 8.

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
| tools-01 | Command injection |
| proxy-01 | SSRF |
| api-02 | Mass assignment |
| shop-01 | Race condition |
| auth-02 | Type juggling (so sánh lỏng) |

Code mẫu trong game viết cho PHP 7.4.

## Thêm sự cố mới

Mọi sự cố nằm trong mảng `INCIDENTS` ở đầu phần script của `index.html`. Mỗi phần tử gồm:

- `host`: tên máy. Phải khớp với một máy trong cảnh 3D (bảng `names` hoặc bàn `batch-01`). Hiện cả 12 rack và bàn trực đều đã có sự cố, nên sự cố tiếp theo cần thêm máy mới vào cảnh.
- `logs`, `logAnswer`: các dòng log và chỉ số (từ 0) của dòng đúng.
- `code`, `codeAnswer`: đoạn code và số dòng (từ 1) của dòng lỗi.
- `patches`: ba bản vá, đúng một bản có `good: true`. Mảng `out` của mỗi bản vá phải dài bằng `replay`.
- `replay`: các request phát lại, mỗi request có loại (`attack`, `legit`, `bad`, `check`) và nội dung.
- `lesson`: thẻ kiến thức hiện ra khi vá đúng.

Năm sự cố thêm sau (tools-01, proxy-01, api-02, shop-01, auth-02) chưa có mục trong `HARD`; khi bật cấp độ Nâng cao, các sự cố này vẫn dùng cách chọn bản vá.

Để một sự cố dùng được cấp độ Nâng cao, thêm một mục cùng `id` trong đối tượng `HARD` cho cấp độ Nâng cao: `task` (đề bài), `hints`, `rows` (cặp kết quả đạt và hỏng cho từng request trong `replay`), `grade(c)` (trả về `rows`, `why`, `notes`) và `sol` (lời giải mẫu, phải qua được `grade`).

## Giới hạn hiện tại

- Không thực thi PHP. Cấp độ Cơ bản dùng kết quả soạn sẵn; cấp độ Nâng cao chấm theo mẫu code nên có thể chấm sai với cách viết khác thường.
- Credit chưa có chỗ tiêu.
