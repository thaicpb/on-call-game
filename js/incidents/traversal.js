'use strict';
// Sự cố trên máy file-01: File cấu hình bị tải ra ngoài.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Tham số 2: bộ chấm cho cấp độ Nâng cao (đề bài, gợi ý, grade, lời giải mẫu).
defineIncident({
  id:'traversal', topic:'files', level:1, host:'file-01', sev:'SEV-1', title:'File cấu hình bị tải ra ngoài',
  brief:'Hệ thống giám sát báo có request tải file nằm ngoài thư mục uploads. Log của file-01:',
  logAsk:'Bấm vào dòng log cho thấy dấu hiệu tấn công.',
  logs:[
    '09:15:02 GET /download.php?file=report-2026-11.pdf          200  48211 bytes',
    '09:15:40 GET /download.php?file=../../../../etc/passwd      200   2310 bytes',
    '09:15:44 GET /download.php?file=../config/database.php      200    612 bytes',
    '09:16:10 GET /download.php?file=invoice-881.pdf             200  30544 bytes'],
  logAnswer:[1,2],
  logOk:'Đúng. Chuỗi ../ trong tham số file đưa đường dẫn ra khỏi thư mục uploads. Đây là path traversal.',
  codeAsk:'Bấm vào dòng code tạo ra lỗ hổng.',
  code:`<?php
$file = $_GET['file'] ?? '';
$path = '/var/app/uploads/' . $file;
if (!is_file($path)) { http_response_code(404); exit; }
header('Content-Type: application/octet-stream');
readfile($path);`,
  codeAnswer:[3],
  near:{2:'Đọc input chưa phải là lỗi. Hãy xem input đó được ghép vào đâu.',4:'is_file() chỉ kiểm tra file có tồn tại. /etc/passwd cũng tồn tại.',6:'readfile() chỉ đọc đường dẫn đã được ghép sẵn ở phía trên.'},
  codeOk:'Đúng. Tên file từ người dùng được nối thẳng vào đường dẫn, không kiểm tra kết quả cuối cùng có còn nằm trong thư mục uploads hay không.',
  patches:[
    {name:'Xoá chuỗi ../ khỏi tên file',
     code:`$file = str_replace('../', '', $_GET['file'] ?? '');
$path = '/var/app/uploads/' . $file;`,
     out:[['200, tải được file',1],['404 Not Found',1],['200, lộ /etc/passwd',0],['404 Not Found',1],['200, tải được file',1]],
     verdict:'str_replace() chỉ chạy một lượt. Chuỗi "....//" sau khi bị xoá "../" ở giữa lại thành "../", nên payload vẫn đi qua.'},
    {name:'Chuẩn hoá bằng realpath() rồi kiểm tra thư mục gốc', good:true,
     code:`$base = realpath('/var/app/uploads');
$path = realpath($base . '/' . ($_GET['file'] ?? ''));
if ($path === false
    || strpos($path, $base . DIRECTORY_SEPARATOR) !== 0
    || !is_file($path)) {
    http_response_code(404);
    exit;
}`,
     out:[['200, tải được file',1],['404 Not Found',1],['404 Not Found',1],['404 Not Found',1],['200, tải được file',1]],
     verdict:'realpath() giải hết mọi ../ thành đường dẫn tuyệt đối. Kiểm tra tiền tố trên kết quả đó thì không còn cách viết nào thoát ra ngoài thư mục uploads.'},
    {name:'Chỉ cho phép đuôi .pdf',
     code:`$file = $_GET['file'] ?? '';
if (substr($file, -4) !== '.pdf') {
    http_response_code(403);
    exit;
}
$path = '/var/app/uploads/' . $file;`,
     out:[['200, tải được file',1],['403 Forbidden',1],['403 Forbidden',1],['200, lộ bảng lương trong thư mục private',0],['200, tải được file',1]],
     verdict:'Kiểm tra đuôi file không ngăn được việc đi ra thư mục khác. Mọi file .pdf trên máy chủ vẫn tải được.'}],
  replay:[['legit','GET /download.php?file=report-2026-11.pdf'],['attack','GET /download.php?file=../../../../etc/passwd'],['attack','GET /download.php?file=....//....//....//....//etc/passwd'],['attack','GET /download.php?file=../private/salary-2026.pdf'],['legit','GET /download.php?file=invoice-881.pdf']],
  lesson:{title:'Path traversal',points:[
    'Nguyên nhân: ghép input vào đường dẫn file mà không kiểm tra đường dẫn cuối cùng.',
    'Chuẩn hoá bằng realpath() rồi so tiền tố với thư mục gốc được phép.',
    'Lọc chuỗi "../" dễ bị vượt qua bằng cách viết lồng hoặc mã hoá.',
    'Tốt hơn nữa: tra file theo id trong DB, không nhận tên file từ người dùng.']}
}, {
  task:'Sửa download.php để chỉ tải được file nằm trong /var/app/uploads. File hợp lệ vẫn phải tải được.',
  hints:['realpath() trả về đường dẫn tuyệt đối sau khi đã giải hết ../, hoặc false nếu file không tồn tại.',
         'So tiền tố: strpos($path, $base . DIRECTORY_SEPARATOR) !== 0 nghĩa là file nằm ngoài thư mục gốc, khi đó trả 404.'],
  rows:[['200, tải được file','Lỗi, file hợp lệ không tải được'],['Bị từ chối','200, lộ /etc/passwd'],['Bị từ chối','200, lộ /etc/passwd'],['Bị từ chối','200, lộ bảng lương trong thư mục private'],['200, tải được file','Lỗi, file hợp lệ không tải được']],
  grade(c){
    const why = [], notes = [];
    const rp = t(c, /realpath\s*\(/) && t(c, /strpos\s*\(\s*\$\w+\s*,[^)]*\)\s*(!==|===)\s*0|strncmp\s*\(|substr\s*\(\s*\$\w+\s*,\s*0\s*,/);
    const bn = t(c, /basename\s*\(/), safe = rp || bn;
    const strip = t(c, /str_replace\s*\(\s*['"]\.\.\/?['"]/), ext = t(c, /['"]\.?pdf['"]/);
    const keep = t(c, /readfile\s*\(/);
    if (!safe && strip) why.push('str_replace() chỉ chạy một lượt: "....//" sau khi bị xoá "../" ở giữa lại thành "../".');
    if (!safe && ext) why.push('Kiểm tra đuôi .pdf không ngăn được việc đi sang thư mục khác.');
    if (!safe && !strip && !ext) why.push('Đường dẫn cuối cùng chưa được kiểm tra có còn nằm trong thư mục uploads hay không.');
    if (!keep) why.push('File hợp lệ phải vẫn được trả về bằng readfile().');
    if (bn && !rp) notes.push('basename() đủ dùng khi uploads không có thư mục con. Nếu có, hãy dùng realpath() và so tiền tố.');
    return {rows:[keep, safe || strip || ext, safe || ext, safe || (strip && !ext), keep], why, notes};
  },
  sol:`<?php
$base = realpath('/var/app/uploads');
$path = realpath($base . '/' . ($_GET['file'] ?? ''));
if ($path === false
    || strpos($path, $base . DIRECTORY_SEPARATOR) !== 0
    || !is_file($path)) {
    http_response_code(404);
    exit;
}
header('Content-Type: application/octet-stream');
readfile($path);`
});
