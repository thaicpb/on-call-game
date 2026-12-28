'use strict';
// Sự cố trên máy tools-01: Trang chẩn đoán mạng chạy lệnh lạ.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Chưa có bộ chấm cho cấp độ Nâng cao.
defineIncident({
  flow:{src:'user', dst:'shell'},
  id:'cmdi', topic:'inject', level:2, host:'tools-01', sev:'SEV-1', title:'Trang chẩn đoán mạng chạy lệnh lạ',
  brief:'Trang nội bộ /admin/ping.php dùng để kiểm tra kết nối tới một máy. Hệ thống giám sát thấy nó chạy cả những lệnh không phải ping. Log của tools-01:',
  logAsk:'Bấm vào dòng log cho thấy dấu hiệu tấn công.',
  logs:[
    '13:02:10 GET /admin/ping.php?host=db-01.internal               200  "3 packets transmitted, 3 received"',
    '13:05:44 GET /admin/ping.php?host=8.8.8.8;id                    200  "... uid=33(www-data) gid=33(www-data)"',
    '13:05:51 GET /admin/ping.php?host=8.8.8.8;cat+/var/app/.env     200  "... DB_PASSWORD=..."',
    '13:06:30 GET /admin/ping.php?host=web-02.internal              200  "3 packets transmitted, 3 received"',
    '13:07:02 GET /admin/ping.php?host=no-such-host.internal         200  "ping: unknown host"'],
  logAnswer:[1,2],
  logOk:'Đúng. Dấu ; kết thúc lệnh ping và cho shell chạy thêm một lệnh khác do người gửi chọn. Đây là command injection.',
  codeAsk:'Bấm vào dòng code tạo ra lỗ hổng.',
  code:`<?php
$host = $_GET['host'] ?? '';
$out = shell_exec('ping -c 3 ' . $host);
echo '<pre>' . htmlspecialchars((string)$out, ENT_QUOTES, 'UTF-8') . '</pre>';`,
  codeAnswer:[3],
  near:{2:'Đọc input chưa phải là lỗi. Hãy xem input đó được đưa vào đâu.',4:'Dòng này escape output đúng cách. Vấn đề nằm ở lệnh được chạy trước đó.'},
  codeOk:'Đúng. Input được nối thẳng vào một chuỗi lệnh rồi đưa cho shell, nên các ký tự như ; && | $( ) đều có tác dụng.',
  patches:[
    {name:'Escape cả câu lệnh trước khi chạy',
     code:`$host = trim($_GET['host'] ?? '');
if ($host === '') { http_response_code(400); exit; }
$cmd = escapeshellcmd('ping -c 3 ' . $host);
$out = shell_exec($cmd);`,
     out:[['Ping chạy bình thường',1],['Dấu ; bị vô hiệu',1],['Dấu && bị vô hiệu',1],['ping nhận thêm tham số, chạy 100.000 gói và chiếm worker',0],['Ping chạy bình thường',1]],
     verdict:'escapeshellcmd() chặn việc nối lệnh nhưng không ngăn được chèn thêm tham số cho chính lệnh ping. Mỗi giá trị cần escapeshellarg() riêng.'},
    {name:'Bỏ các ký tự nối lệnh của shell',
     code:`$host = str_replace([';', '|', '\`', '$('], '', $_GET['host'] ?? '');
if ($host === '') { http_response_code(400); exit; }
$out = shell_exec('ping -c 3 ' . $host);`,
     out:[['Ping chạy bình thường',1],['Lệnh id không chạy',1],['Lệnh cat vẫn chạy, lộ file .env',0],['ping nhận thêm tham số, chạy 100.000 gói và chiếm worker',0],['Ping chạy bình thường',1]],
     verdict:'Danh sách này thiếu dấu &, và shell còn nhiều cách nối lệnh khác như xuống dòng. Lọc từng ký tự thì luôn sót.'},
    {name:'Kiểm tra tên máy rồi mới ghép lệnh', good:true,
     code:`$host = $_GET['host'] ?? '';
if (!preg_match('/^[a-z0-9][a-z0-9.-]*$/iD', $host)) { http_response_code(400); exit; }
$out = shell_exec('ping -c 3 ' . escapeshellarg($host));`,
     out:[['Ping chạy bình thường',1],['400 Bad Request',1],['400 Bad Request',1],['400 Bad Request',1],['Ping chạy bình thường',1]],
     verdict:'Chỉ nhận ký tự có trong tên máy và không cho bắt đầu bằng dấu -. escapeshellarg() bọc giá trị thành đúng một tham số.'}],
  replay:[['legit','GET /admin/ping.php?host=db-01.internal'],['attack','GET /admin/ping.php?host=8.8.8.8;id'],['attack','GET /admin/ping.php?host=8.8.8.8 && cat /var/app/.env'],['attack','GET /admin/ping.php?host=-c 100000 8.8.8.8'],['legit','GET /admin/ping.php?host=web-02.internal']],
  lesson:{title:'Command injection',points:[
    'Nguyên nhân: nối input vào chuỗi lệnh rồi đưa cho shell.',
    'Ưu tiên hàm PHP có sẵn thay cho lệnh shell khi có thể.',
    'Nếu buộc phải gọi shell: kiểm tra input theo danh sách cho phép và dùng escapeshellarg() cho từng tham số.',
    'escapeshellcmd() không chặn được việc chèn thêm tham số.']}
});
