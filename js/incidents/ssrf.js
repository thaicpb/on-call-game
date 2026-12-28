'use strict';
// Sự cố trên máy proxy-01: Tính năng xem trước link gọi vào mạng nội bộ.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Chưa có bộ chấm cho cấp độ Nâng cao.
defineIncident({
  flow:{src:'user', dst:'net'},
  id:'ssrf', topic:'files', level:3, host:'proxy-01', sev:'SEV-1', title:'Tính năng xem trước link gọi vào mạng nội bộ',
  brief:'Tính năng xem trước link tải nội dung của một URL do người dùng nhập. Firewall ghi nhận proxy-01 gọi tới các địa chỉ nội bộ. Log của proxy-01:',
  logAsk:'Bấm vào một dòng log cho thấy dấu hiệu tấn công.',
  logs:[
    '15:30:02 POST /preview.php url=https://news.example/article-12                                      200  fetched 48 KB',
    '15:31:15 POST /preview.php url=http://169.254.169.254/latest/meta-data/iam/security-credentials/   200  fetched 1 KB',
    '15:31:20 POST /preview.php url=http://localhost:6379/                                               200  fetched 0 KB',
    '15:31:26 POST /preview.php url=file:///etc/passwd                                                   200  fetched 2 KB',
    '15:32:10 POST /preview.php url=http://blog.example:8080/post/7                                      200  fetched 12 KB',
    '15:32:44 POST /preview.php url=https://news.example/localhost-guide                                 200  fetched 33 KB'],
  logAnswer:[1,2,3],
  logHint:{5:'Chữ localhost chỉ nằm trong đường dẫn bài viết, máy chủ được gọi vẫn là news.example.'},
  logOk:'Đúng. Máy chủ bị sai đi lấy dữ liệu ở nơi chỉ nó mới tới được: dịch vụ metadata của cloud, Redis trên localhost và file cục bộ. Đây là SSRF.',
  codeAsk:'Bấm vào dòng code tạo ra lỗ hổng.',
  code:`<?php
$url = $_POST['url'] ?? '';
if (!filter_var($url, FILTER_VALIDATE_URL)) { http_response_code(400); exit; }
$html = file_get_contents($url);
echo json_encode(['title' => extractTitle($html)]);`,
  codeAnswer:[4],
  near:{3:'FILTER_VALIDATE_URL chỉ kiểm tra cú pháp. http://169.254.169.254/ là một URL đúng cú pháp.',2:'Đọc input chưa phải là lỗi. Hãy xem máy chủ làm gì với URL đó.'},
  codeOk:'Đúng. Máy chủ tải bất kỳ URL nào người dùng đưa, với mọi giao thức và mọi đích đến, kể cả mạng nội bộ.',
  patches:[
    {name:'Chặn host thuộc dải mạng nội bộ',
     code:`$host = parse_url($url, PHP_URL_HOST) ?: '';
$private = '/^(localhost$|127\\.|10\\.|192\\.168\\.|169\\.254\\.'
         . '|172\\.(1[6-9]|2\\d|3[01])\\.)/i';
if (preg_match($private, $host)) { http_response_code(403); exit; }
$html = file_get_contents($url);`,
     out:[['200, lấy được tiêu đề',1],['403 Forbidden',1],['403 Forbidden',1],['200, lộ /etc/passwd',0],['200, gọi được trang admin nội bộ',0]],
     verdict:'Biểu thức này đọc chuỗi trong URL, không đọc địa chỉ thật. Tên miền trỏ về 10.0.0.5 không khớp mẫu nào, và file:// không có host để kiểm tra.'},
    {name:'Kiểm tra giao thức và IP sau phân giải', good:true,
     code:`$p = parse_url($url);
$ip = gethostbyname($p['host'] ?? '');
$public = FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE;
if (!in_array($p['scheme'] ?? '', ['http', 'https'], true)
    || !filter_var($ip, FILTER_VALIDATE_IP, $public)) { http_response_code(403); exit; }
$html = file_get_contents($url);`,
     out:[['200, lấy được tiêu đề',1],['403 Forbidden',1],['403 Forbidden',1],['403 Forbidden',1],['403 Forbidden',1]],
     verdict:'Quyết định dựa trên địa chỉ IP thật sau khi phân giải. Khi triển khai thật cần thêm: tắt tự động chuyển hướng và kết nối tới đúng IP đã kiểm tra.'},
    {name:'Chỉ nhận URL https ở cổng 443',
     code:`$p = parse_url($url);
$scheme = strtolower($p['scheme'] ?? '');
$port = $p['port'] ?? 443;
if ($scheme !== 'https' || $port !== 443 || empty($p['host'])) { http_response_code(400); exit; }
$html = file_get_contents($url);`,
     out:[['200, lấy được tiêu đề',1],['400 Bad Request',1],['400 Bad Request',1],['400 Bad Request',1],['200, gọi được trang admin nội bộ',0]],
     verdict:'Giao thức và cổng không nói lên đích đến. Tên miền của kẻ tấn công vẫn trỏ được về một máy https trong mạng nội bộ.'}],
  replay:[['legit','url=https://news.example/article-12'],['attack','url=http://169.254.169.254/latest/meta-data/'],['attack','url=http://127.0.0.1:6379/'],['attack','url=file:///etc/passwd'],['attack','url=https://internal.attacker.example/admin (DNS trỏ về 10.0.0.5)']],
  lesson:{title:'SSRF (Server-side request forgery)',points:[
    'Máy chủ nằm trong mạng nội bộ nên tới được những nơi người dùng không tới được.',
    'Chỉ cho phép giao thức http và https.',
    'Phân giải tên miền rồi chặn dải IP nội bộ, loopback và link-local.',
    'Tắt tự động chuyển hướng, vì trang bên ngoài có thể chuyển hướng về địa chỉ nội bộ.']}
});
