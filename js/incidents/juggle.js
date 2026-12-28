'use strict';
// Sự cố trên máy auth-02: Đặt lại mật khẩu không cần token đúng.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Chưa có bộ chấm cho cấp độ Nâng cao.
defineIncident({
  flow:{src:'user', dst:'db', stop:[4]},
  id:'juggle', topic:'auth', level:3, host:'auth-02', sev:'SEV-1', title:'Đặt lại mật khẩu không cần token đúng',
  brief:'Mật khẩu của tài khoản admin vừa bị đổi qua API đặt lại mật khẩu, dù không ai nhận được email chứa token. Log của auth-02:',
  logAsk:'Bấm vào dòng log cho thấy request bất thường.',
  logs:[
    '04:10:11 POST /api/reset.php {"email":"an@shop.example","token":"9f2c1e7a...","password":"***"}     200',
    '04:12:40 POST /api/reset.php {"email":"admin@shop.example","token":true,"password":"***"}           200',
    '04:12:55 login ok user=admin@shop.example ip=203.0.113.50',
    '04:13:20 POST /api/reset.php {"email":"binh@shop.example","token":0,"password":"***"}               200',
    '04:14:02 POST /api/reset.php {"email":"chi@shop.example","token":"1b77aa02...","password":"***"}     200'],
  logAnswer:[1,3],
  logHint:{2:'Đây là hậu quả: kẻ tấn công đăng nhập bằng mật khẩu vừa đặt. Hãy tìm request đã đổi mật khẩu.'},
  logOk:'Đúng. Token gửi lên là true và 0 chứ không phải chuỗi, vậy mà vẫn được chấp nhận. Đây là lỗi so sánh lỏng (type juggling) của PHP.',
  codeAsk:'Bấm vào dòng code so sánh token.',
  code:`<?php
$in = json_decode(file_get_contents('php://input'), true);
$row = findResetToken($pdo, $in['email'] ?? '');
if ($row === null) { http_response_code(404); exit; }
if ($in['token'] == $row['token']) {
    setPassword($pdo, $row['user_id'], $in['password']);
    echo 'ok';
}`,
  codeAnswer:[5],
  near:{2:'json_decode() giữ nguyên kiểu dữ liệu của JSON, nên token có thể là true, số hoặc mảng. Dòng nào dùng token mà không kiểm tra kiểu?',6:'Dòng này chỉ chạy khi phép so sánh phía trên trả true.'},
  codeOk:'Đúng. Toán tử == ép kiểu trước khi so sánh. Ở PHP 7.4, true == "chuỗi bất kỳ khác rỗng" là đúng, và 0 == "abc" cũng đúng.',
  patches:[
    {name:'Loại token rỗng rồi mới so sánh',
     code:`$token = $in['token'] ?? null;
if (!empty($token) && $token !== 'null' && $token == $row['token']) {
    setPassword($pdo, $row['user_id'], $in['password']);
    echo 'ok';
}`,
     out:[['200, đổi mật khẩu thành công',1],['200, mật khẩu bị đổi',0],['Bị từ chối',1],['Bị từ chối',1],['Bị từ chối',1]],
     verdict:'0 và mảng rỗng bị loại, nhưng true thì không rỗng, và true == "chuỗi token" vẫn đúng ở phép so sánh lỏng.'},
    {name:'So sánh token bằng strcmp()',
     code:`$token = $in['token'] ?? '';
if ($token !== '' && strcmp($token, $row['token']) == 0) {
    setPassword($pdo, $row['user_id'], $in['password']);
    echo 'ok';
}`,
     out:[['200, đổi mật khẩu thành công',1],['Bị từ chối',1],['Bị từ chối',1],['200, mật khẩu bị đổi',0],['Bị từ chối',1]],
     verdict:'Khi nhận một mảng, strcmp() ở PHP 7.4 phát Warning và trả null. null == 0 là đúng, nên token dạng mảng đi qua.'},
    {name:'So sánh token bằng hash_equals()', good:true,
     code:`$token = $in['token'] ?? '';
if (is_string($token) && hash_equals($row['token'], $token)) {
    setPassword($pdo, $row['user_id'], $in['password']);
    echo 'ok';
}`,
     out:[['200, đổi mật khẩu thành công',1],['Bị từ chối',1],['Bị từ chối',1],['Bị từ chối',1],['Bị từ chối',1]],
     verdict:'Chỉ chuỗi mới được đem so, và hash_equals() so từng byte, không ép kiểu, không lộ thông tin qua thời gian chạy.'}],
  replay:[['legit','{"token":"9f2c1e7a..."} (đúng token trong email)'],['attack','{"token":true}'],['attack','{"token":0}'],['attack','{"token":[]}'],['legit','{"token":"sai-token"}']],
  lesson:{title:'Type juggling (so sánh lỏng trong PHP)',points:[
    'Toán tử == ép kiểu trước khi so sánh. Ở PHP 7.4, 0 == "abc" và true == "abc" đều đúng.',
    'Dữ liệu từ JSON có thể là bool, số hoặc mảng. Kiểm tra kiểu trước khi dùng.',
    'So sánh giá trị bí mật bằng hash_equals(), các trường hợp khác dùng ===.',
    'strcmp() với mảng trả null, và null == 0 là đúng.']}
});
