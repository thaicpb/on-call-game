'use strict';
// Sự cố trên máy api-02: Tài khoản thường tự nâng quyền admin.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Chưa có bộ chấm cho cấp độ Nâng cao.
defineIncident({
  id:'mass', topic:'auth', level:2, host:'api-02', sev:'SEV-1', title:'Tài khoản thường tự nâng quyền admin',
  brief:'Một tài khoản thường vừa truy cập được trang quản trị. Log của api-02:',
  logAsk:'Bấm vào dòng log cho thấy request bất thường.',
  logs:[
    '10:11:05 user=2001 POST /api/profile.php  {"name":"An","phone":"0901234567"}   200',
    '10:14:22 user=1337 POST /api/profile.php  {"name":"x","role":"admin"}           200',
    '10:14:30 user=1337 GET  /admin/users.php                                        200',
    '10:15:02 user=1337 POST /api/profile.php  {"name":"x","credit":999999}          200'],
  logAnswer:[1,3],
  logHint:{2:'Đây là hậu quả: user 1337 đã vào được trang quản trị. Hãy tìm request khiến họ có quyền đó.'},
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
    {name:'Xoá key role trước khi cập nhật',
     code:`unset($data['role']);`,
     out:[['200, đã cập nhật',1],['role bị bỏ qua',1],['200, credit thành 999.999',0],['200, đã cập nhật',1]],
     verdict:'Danh sách chặn phải biết trước mọi cột nhạy cảm, kể cả cột sẽ thêm sau này. Ở đây cột credit vẫn ghi được.'},
    {name:'Chỉ nhận các cột trong danh sách cho phép', good:true,
     code:`$allowed = ['name', 'phone'];
$data = array_intersect_key($data, array_flip($allowed));
if ($data === []) {
    http_response_code(400);
    exit;
}`,
     out:[['200, đã cập nhật',1],['Chỉ name được cập nhật, role bị bỏ qua',1],['Chỉ name được cập nhật, credit bị bỏ qua',1],['200, đã cập nhật',1]],
     verdict:'Server quyết định cột nào được sửa. Cột mới thêm vào bảng sau này mặc định không ghi được qua API này, và tên cột trong SQL chỉ còn các giá trị cố định.'},
    {name:'Chỉ nhận giá trị kiểu chuỗi',
     code:`foreach ($data as $val) {
    if (!is_string($val)) {
        http_response_code(400);
        exit;
    }
}`,
     out:[['200, đã cập nhật',1],['200, role thành admin',0],['400 Bad Request',1],['200, đã cập nhật',1]],
     verdict:'Kiểm tra kiểu dữ liệu không trả lời câu hỏi "người này có được sửa cột này không". "admin" vẫn là một chuỗi hợp lệ.'}],
  replay:[['legit','user=2001 {"name":"An","phone":"0901234567"}'],['attack','user=1337 {"name":"x","role":"admin"}'],['attack','user=1337 {"name":"x","credit":999999}'],['legit','user=2001 {"phone":"0907654321"}']],
  lesson:{title:'Mass assignment',points:[
    'Nguyên nhân: đưa nguyên dữ liệu client gửi vào câu lệnh ghi DB.',
    'Dùng danh sách cho phép: liệt kê rõ các trường người dùng được tự sửa.',
    'Danh sách chặn sẽ thiếu ngay khi bảng có thêm cột mới.',
    'Tên cột trong SQL không bao giờ lấy từ input.']}
});
