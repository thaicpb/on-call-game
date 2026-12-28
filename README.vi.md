# On-Call

[English](README.md) | **Tiếng Việt** | [日本語](README.ja.md)

**Chơi ngay trên trình duyệt: https://thaicpb.github.io/on-call-game/**

Game 3D chạy trên trình duyệt để vừa chơi vừa học bảo mật web, tối ưu hiệu năng và ứng cứu sự cố.

Bạn là kỹ sư trực sự cố. Khi có báo động, bạn điều tra, tìm nguyên nhân, áp dụng cách sửa rồi theo dõi kết quả. Xử lý xong nhận XP và credit; lựa chọn sai làm giảm độ ổn định của hệ thống.


Mỗi bài có sơ đồ request chuyển động. Ở Bảo mật và Hiệu năng, sơ đồ đi theo từng lượt kiểm tra trước/sau bản vá; ở Quá tải, nó cập nhật theo traffic, số máy, cache, DB và dịch vụ ngoài. Có nút phát lại luồng kiểm tra. Các chấm là mẫu minh hoạ, không phải số request thực.

## Bối cảnh

Chọn ở màn mở đầu. Nội dung sự cố giống nhau ở cả hai.

- **Phòng server (ban đêm):** bạn đi giữa các rack tới tận máy đang báo động và xử lý tại chỗ.
- **Văn phòng (ban ngày):** bạn ngồi tại bàn, xung quanh là đồng đội. Khi bàn của bạn báo động, bạn vào cuộc họp sự cố, chia sẻ màn hình, và đồng đội góp ý theo từng bước. Nét mặt của họ đổi theo diễn biến.

## Chế độ chơi

Mỗi chế độ chia thành các chủ đề, trong mỗi chủ đề các bài xếp từ dễ đến khó. Ở màn mở đầu bạn chọn thẳng một bài, lọc theo độ khó, hoặc để game đưa tới bài tiếp theo.

- **Bảo mật** (13 sự cố): đọc log, chỉ ra dòng code PHP có lỗ hổng, chọn bản vá, rồi xem traffic phát lại để biết tấn công có bị chặn và request hợp lệ có còn chạy. Gồm SQL injection, XSS, IDOR, CSRF, path traversal, upload file độc hại, command injection, SSRF, mass assignment, race condition, type juggling và vài bug đặc thù của PHP 7.4.
- **Hiệu năng** (8 sự cố): vẫn bốn bước đó, với bằng chứng là slow query log và trace, kết quả là số đo trước và sau. Gồm N+1 query, thiếu index, hết bộ nhớ, khoá session, gọi dịch vụ ngoài không có timeout, việc nặng chạy trong request, cache stampede và phân trang bằng OFFSET lớn.
- **Quá tải** (8 kịch bản): mô phỏng tải theo thời gian thực. Bạn theo dõi bảng giám sát (traffic, CPU, worker bận, tỉ lệ lỗi) và chọn hành động như thêm máy web, bật cache, rate limit, circuit breaker, rollback bản deploy hoặc kill query chậm. Mỗi hành động có chi phí và độ trễ. Hệ thống ổn định lúc kết thúc là qua; tỉ lệ request phục vụ được quyết định mức XP.

## Tuỳ chọn

- **Áp lực thời gian:** mỗi sự cố có đồng hồ đếm ngược. Tin nhắn phàn nàn dồn về khung chat chăm sóc khách hàng, điện thoại reo ở các bàn hỗ trợ, còi báo động to dần khi gần hết giờ. Hết giờ mà hệ thống vẫn hỏng thì hệ thống sập và bạn làm lại sự cố đó. Âm thanh tắt được.
- **Khung phụ:** khung chat khách hàng, khung cuộc họp và khung chiếu đội chăm sóc khách hàng bật tắt được riêng từng cái, ở màn mở đầu, bằng nút Khung phụ trên thanh trên cùng, hoặc nút × trên từng khung. Tắt để tập trung giải quyết vấn đề, bật để có cảm giác bị đốc thúc.
- **Ngôn ngữ:** giao diện và toàn bộ nội dung sự cố có tiếng Việt, tiếng Nhật và tiếng Anh. Đổi ở màn mở đầu hoặc bằng nút Ngôn ngữ trên thanh trên cùng.

## Hình ảnh

Phòng server, một máy đang báo động:

![Phòng server ban đêm với máy web-01 đang báo động](docs/phong-server.jpg)

Phát lại traffic sau khi triển khai một bản vá chưa đủ:

![Kết quả phát lại traffic với một request tấn công còn lọt](docs/phat-lai-traffic.jpg)

Văn phòng, bàn trực sự cố đang báo động:

![Văn phòng ban ngày với các cụm bàn, đội chăm sóc khách hàng và bàn trực đang báo động](docs/van-phong.jpg)

Chế độ Quá tải ở văn phòng có bật áp lực thời gian: bảng giám sát ở giữa, khung chat chăm sóc khách hàng bên trái, cuộc họp sự cố và đội chăm sóc khách hàng bên phải:

![Bảng giám sát quá tải cùng khung chat, khung cuộc họp và khung chiếu đội chăm sóc khách hàng](docs/hop-su-co.jpg)

## Cách chạy

Game được đưa lên GitHub Pages tại https://thaicpb.github.io/on-call-game/. Để chạy trên máy:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Mở http://127.0.0.1:8765/ trong trình duyệt. Cần có mạng để tải Three.js và font.

## Điều khiển

- Di chuyển bằng `W` `A` `S` `D`, phím mũi tên, hoặc bấm vào sàn.
- Nhấn `E` khi đứng cạnh máy đang báo động (phòng server) hoặc bàn của bạn (văn phòng) để bắt đầu xử lý. Ở văn phòng, nút "Vào họp sự cố" đưa nhân vật về bàn.
- `Esc` đóng cửa sổ sự cố.

## Thêm bài tập

Mỗi bài là một file trong `js/incidents/`. Danh sách chủ đề nằm ở `js/topics.js`; độ khó là 1 (dễ), 2 (vừa) hoặc 3 (khó). Cần có Node.js.

```bash
node tools/exercises.js new logleak auth 2
```

Lệnh này tạo `js/incidents/logleak.js` từ mẫu và nối vào `index.html`. Điền hết các chỗ `TODO` (bản gốc tiếng Việt, rồi tiếng Anh và tiếng Nhật), sau đó kiểm tra:

```bash
node tools/exercises.js
```

Lệnh kiểm tra báo trường còn thiếu, chỉ số đáp án sai, thiếu bản dịch, chỗ `TODO` còn sót và bản vá đúng bị lộ vì dài hơn hẳn, đồng thời in số bài của từng chủ đề theo độ khó. Bài mới tự hiện ở màn mở đầu. Muốn có chủ đề mới thì thêm một dòng vào `js/topics.js`.

Cấu hình sơ đồ trong bài bằng `flow:{src:'user', dst:'db'}`. `src` là `user` hoặc `cron`; `dst` là `db`, `file`, `shell`, `browser`, `net`, `partner`, `mail`, `session`, `cache`. Dùng `stop:[i]` khi request mang nhãn `legit` ở dòng `i` cần bị từ chối; `pattern:'fanout'` hoặc `'race'` cho luồng nhiều request. Chạy `node tools/check-flow.js` để kiểm tra mô hình luồng và các kịch bản quá tải.

## Lưu ý

- Không có gì được chạy thật. Kết quả của từng bản vá và các số đo được soạn sẵn cho mỗi lựa chọn, còn chế độ Quá tải dùng một mô hình tải đơn giản hoá.
- Code mẫu viết cho PHP 7.4.
- Tiến độ không được lưu giữa các lần mở trang; game chỉ nhớ ngôn ngữ đã chọn.
