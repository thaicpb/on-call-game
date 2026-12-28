'use strict';
// Sự cố trên máy api-02: Tài khoản thường tự nâng quyền admin.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Chưa có bộ chấm cho cấp độ Nâng cao.
defineIncident({
  flow:{src:'user', dst:'db'},
  id:'mass', topic:'auth', level:2, host:'api-02', sev:'SEV-1', title:'Tài khoản thường tự nâng quyền admin',
  brief:'Một tài khoản thường vừa truy cập được trang quản trị. Log của api-02:',
  logAsk:'Bấm vào dòng log cho thấy request bất thường.',
  logs:[
    '10:11:05 user=2001 POST /api/profile.php  {"name":"An","phone":"0901234567"}   200',
    '10:14:22 user=1337 POST /api/profile.php  {"name":"x","role":"admin"}           200',
    '10:14:30 user=1337 GET  /admin/users.php                                        200',
    '10:15:02 user=1337 POST /api/profile.php  {"name":"x","credit":999999}          200',
    '10:16:11 user=2044 POST /api/profile.php  {"name":"Admin","phone":"0900000001"}  200'],
  logAnswer:[1,3],
  logHint:{4:'"Admin" ở đây chỉ là tên hiển thị. Hãy nhìn tên trường được gửi, không phải giá trị.',2:'Đây là hậu quả: user 1337 đã vào được trang quản trị. Hãy tìm request khiến họ có quyền đó.'},
  logOk:'Đúng. API cập nhật hồ sơ nhận cả những trường mà người dùng không được phép tự sửa, như role và credit. Đây là mass assignment.',
  codeAsk:'Bấm vào một dòng trong đoạn code quyết định cột nào được cập nhật.',
  code:`<?php
$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) { http_response_code(400); exit; }
$sets = [];
foreach ($data as $col => $val) {
    $sets[] = "$col = :$col";
}
$sql = 'UPDATE users SET ' . implode(', ', $sets) . ' WHERE id = :id';
$stmt = $pdo->prepare($sql);
$stmt->execute($data + ['id' => $userId]);`,
  codeAnswer:[5,6],
  near:{3:'Kiểm tra body là mảng thì đúng, nhưng chưa nói gì về những key nào được phép.',8:'Câu UPDATE chỉ ghép lại những gì vòng lặp phía trên đã chọn.'},
  codeOk:'Đúng. Vòng lặp lấy mọi key trong body làm tên cột. Client quyết định cột nào được ghi, và tên cột còn được nối thẳng vào câu SQL.',
  patches:[
    {name:'Loại các cột nhạy cảm khỏi dữ liệu',
     code:`foreach (['id', 'role', 'is_admin', 'password'] as $col) {
    unset($data[$col]);
}
if ($data === []) { http_response_code(400); exit; }`,
     out:[['200, đã cập nhật',1],['role bị bỏ qua',1],['200, credit thành 999.999',0],['200, đã cập nhật',1]],
     verdict:'Danh sách chặn phải biết trước mọi cột nhạy cảm, kể cả cột sẽ thêm sau này. Ở đây nó thiếu cột credit.'},
    {name:'Chỉ nhận cột có thật trong bảng users',
     code:`$cols = $pdo->query('SHOW COLUMNS FROM users')->fetchAll(PDO::FETCH_COLUMN);
$data = array_intersect_key($data, array_flip($cols));
if ($data === []) { http_response_code(400); exit; }`,
     out:[['200, đã cập nhật',1],['200, role thành admin',0],['200, credit thành 999.999',0],['200, đã cập nhật',1]],
     verdict:'role và credit đều là cột có thật. Cách này chặn được tên cột bịa, nhưng không trả lời câu "người dùng có được tự sửa cột này không".'},
    {name:'Chỉ nhận hai cột name và phone', good:true,
     code:`$data = array_intersect_key($data, array_flip(['name', 'phone']));
if ($data === []) { http_response_code(400); exit; }`,
     out:[['200, đã cập nhật',1],['Chỉ name được cập nhật',1],['Chỉ name được cập nhật',1],['200, đã cập nhật',1]],
     verdict:'Server quyết định cột nào được sửa. Cột thêm vào bảng sau này mặc định không ghi được qua API này.'}],
  replay:[['legit','user=2001 {"name":"An","phone":"0901234567"}'],['attack','user=1337 {"name":"x","role":"admin"}'],['attack','user=1337 {"name":"x","credit":999999}'],['legit','user=2001 {"phone":"0907654321"}']],
  lesson:{title:'Mass assignment',points:[
    'Nguyên nhân: đưa nguyên dữ liệu client gửi vào câu lệnh ghi DB.',
    'Dùng danh sách cho phép: liệt kê rõ các trường người dùng được tự sửa.',
    'Danh sách chặn sẽ thiếu ngay khi bảng có thêm cột mới.',
    'Tên cột trong SQL không bao giờ lấy từ input.']}
});
