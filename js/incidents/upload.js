'use strict';
// Sự cố trên máy cdn-01: Có lệnh hệ thống chạy từ thư mục uploads.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Tham số 2: bộ chấm cho cấp độ Nâng cao (đề bài, gợi ý, grade, lời giải mẫu).
defineIncident({
  flow:{src:'user', dst:'file'},
  id:'upload', topic:'files', level:2, host:'cdn-01', sev:'SEV-1', title:'Có lệnh hệ thống chạy từ thư mục uploads',
  brief:'Hệ thống giám sát phát hiện tiến trình web chạy lệnh shell. Log của cdn-01:',
  logAsk:'Bấm vào một dòng log cho thấy dấu hiệu tấn công.',
  logs:[
    '20:31:05 POST /upload.php  name=avatar.png  type=image/png  size=48211   200',
    '20:33:17 POST /upload.php  name=shell.php   type=image/png  size=74      200',
    '20:33:25 GET  /uploads/shell.php?cmd=id                                  200  "uid=33(www-data)"',
    '20:33:31 GET  /uploads/shell.php?cmd=cat+/var/app/.env                   200',
    '20:35:10 POST /upload.php  name=my.php.notes.png  type=image/png  size=20114   200'],
  logAnswer:[1,2,3],
  logHint:{4:'Tên có chữ php nhưng đuôi cuối là .png nên máy chủ không chạy nó như PHP.'},
  logOk:'Đúng. Một file .php được tải lên dưới danh nghĩa ảnh PNG, sau đó được gọi qua URL để chạy lệnh trên máy chủ.',
  codeAsk:'Bấm vào một dòng code tin vào dữ liệu do client gửi lên.',
  code:`<?php
$f = $_FILES['avatar'] ?? null;
if ($f === null || $f['error'] !== UPLOAD_ERR_OK) { http_response_code(400); exit; }
if ($f['type'] !== 'image/png') { http_response_code(415); exit; }
$dest = __DIR__ . '/uploads/' . $f['name'];
move_uploaded_file($f['tmp_name'], $dest);
echo '/uploads/' . $f['name'];`,
  codeAnswer:[4,5],
  near:{3:'Kiểm tra mã lỗi upload là đúng. Hãy xem các trường khác của $_FILES.',6:'move_uploaded_file() chỉ ghi vào đường dẫn đã được ghép ở dòng trên.'},
  codeOk:'Đúng. Có hai chỗ tin vào client: $f[\'type\'] là header do trình duyệt tự khai, và $f[\'name\'] được dùng nguyên làm tên file nên giữ luôn đuôi .php.',
  patches:[
    {name:'Kiểm tra nội dung bằng getimagesize()',
     code:`$info = getimagesize($f['tmp_name']);
if ($info === false || $info['mime'] !== 'image/png') { http_response_code(415); exit; }
$dest = __DIR__ . '/uploads/' . $f['name'];
move_uploaded_file($f['tmp_name'], $dest);`,
     out:[['200, lưu thành công',1],['415, nội dung không phải PNG',1],['200, là ảnh thật nhưng lưu với đuôi .php và chạy được',0],['415, nội dung không phải PNG',1],['200, lưu thành công',1]],
     verdict:'Nội dung đúng là PNG nhưng tên file vẫn do người gửi quyết định. Máy chủ chạy file theo đuôi, nên ảnh có nhúng mã PHP vẫn chạy được.'},
    {name:'Từ chối các đuôi file chạy PHP',
     code:`$ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
if (in_array($ext, ['php', 'php5', 'php7', 'phar'], true)) { http_response_code(415); exit; }
$dest = __DIR__ . '/uploads/' . $f['name'];
move_uploaded_file($f['tmp_name'], $dest);`,
     out:[['200, lưu thành công',1],['415, bị từ chối',1],['415, bị từ chối',1],['200, shell.phtml được lưu và chạy được',0],['200, lưu thành công',1]],
     verdict:'Máy chủ này cũng chạy .phtml như PHP. Danh sách chặn luôn thiếu một trường hợp nào đó.'},
    {name:'Đọc loại file, server tự đặt tên', good:true,
     code:`$mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
if ($mime !== 'image/png') { http_response_code(415); exit; }
$dest = __DIR__ . '/uploads/' . bin2hex(random_bytes(16)) . '.png';
move_uploaded_file($f['tmp_name'], $dest);`,
     out:[['200, lưu với tên ngẫu nhiên .png',1],['415, nội dung không phải PNG',1],['200, lưu với đuôi .png nên không chạy được',1],['415, nội dung không phải PNG',1],['200, lưu với tên ngẫu nhiên .png',1]],
     verdict:'Loại file lấy từ nội dung, còn tên và đuôi do server đặt. Kể cả ảnh có nhúng mã PHP cũng chỉ được lưu dưới dạng .png.'}],
  replay:[['legit','Upload avatar.png (ảnh PNG thật)'],['attack','Upload shell.php, khai type=image/png'],['attack','Upload shell.png.php: ảnh PNG thật có nhúng mã PHP'],['attack','Upload shell.phtml, khai type=image/png'],['legit','Upload photo.PNG (ảnh PNG thật)']],
  lesson:{title:'Upload file không kiểm soát',points:[
    'Mọi trường trong $_FILES trừ tmp_name đều do client khai, không dùng để quyết định.',
    'Xác định loại file từ nội dung (finfo) và đối chiếu với danh sách cho phép.',
    'Server tự đặt tên và đuôi file, không dùng tên gốc.',
    'Lớp bổ sung: tắt thực thi PHP trong thư mục uploads hoặc lưu ngoài web root.']}
}, {
  task:'Sửa upload.php để file tải lên không thể chạy như PHP. Ảnh PNG thật, kể cả tên viết hoa như photo.PNG, vẫn phải lưu được.',
  hints:['Trong $_FILES chỉ tmp_name là do server tạo. Loại file thật lấy bằng (new finfo(FILEINFO_MIME_TYPE))->file($f[\'tmp_name\']).',
         'Đừng dùng $f[\'name\'] làm tên lưu. Tự đặt tên: bin2hex(random_bytes(16)) . \'.png\'.'],
  rows:[['200, lưu thành công','Lỗi, ảnh hợp lệ không lưu được'],['Không chạy được như PHP','200, shell.php được lưu và chạy được'],['Không chạy được như PHP','200, shell.png.php được lưu và chạy được'],['Không chạy được như PHP','200, shell.phtml được lưu và chạy được'],['200, lưu thành công','Ảnh hợp lệ bị từ chối']],
  grade(c){
    const why = [], notes = [];
    const content = t(c, /finfo|mime_content_type\s*\(|getimagesize\s*\(|exif_imagetype\s*\(/);
    const origName = t(c, /\$dest\s*=[^;]*\$f\[['"]name['"]\]/);
    const nameOk = !origName && t(c, /\.png['"]/);
    const extW = t(c, /pathinfo\s*\(/) && t(c, /PATHINFO_EXTENSION/) && t(c, /['"]png['"]/);
    const lower = t(c, /strtolower\s*\(/);
    const hasPng = t(c, /strpos\s*\(\s*\$f\[['"]name['"]\]\s*,\s*['"]\.png['"]/);
    const black = t(c, /['"]\.?php['"]/) && !extW;
    const base = content || nameOk || extW, keep = t(c, /move_uploaded_file\s*\(/);
    if (!base) why.push(black ? 'Danh sách chặn luôn thiếu trường hợp: máy chủ này cũng chạy file .phtml như PHP.' :
      'Loại file vẫn được quyết định từ dữ liệu do client khai (type hoặc tên file).');
    if (hasPng) why.push('strpos(..., \'.png\') coi "shell.png.php" là ảnh và từ chối "photo.PNG" viết hoa.');
    if (extW && !lower) why.push('So sánh đuôi file cần strtolower(), nếu không "photo.PNG" bị từ chối.');
    if (!keep) why.push('Ảnh hợp lệ phải vẫn được lưu bằng move_uploaded_file().');
    if (base && origName) notes.push('Bản vá vẫn dùng tên file gốc từ client. Nên để server tự đặt tên và đuôi file.');
    if (nameOk && !content) notes.push('Nên kiểm tra thêm nội dung bằng finfo để không lưu file rác dưới đuôi .png.');
    return {rows:[keep, base || hasPng || black, base || black, base || hasPng, keep && !hasPng && (!extW || lower)], why, notes};
  },
  sol:`<?php
$f = $_FILES['avatar'] ?? null;
if ($f === null || $f['error'] !== UPLOAD_ERR_OK) { http_response_code(400); exit; }
$mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
if ($mime !== 'image/png') { http_response_code(415); exit; }
$name = bin2hex(random_bytes(16)) . '.png';
$dest = __DIR__ . '/uploads/' . $name;
move_uploaded_file($f['tmp_name'], $dest);
echo '/uploads/' . $name;`
});
