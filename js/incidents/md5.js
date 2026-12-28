'use strict';
// Sự cố trên máy auth-01: Nhiều tài khoản bị đăng nhập trái phép.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Tham số 2: bộ chấm cho cấp độ Nâng cao (đề bài, gợi ý, grade, lời giải mẫu).
defineIncident({
  id:'md5', topic:'auth', level:2, host:'auth-01', sev:'SEV-1', title:'Nhiều tài khoản bị đăng nhập trái phép',
  brief:'Bản sao bảng users đã lộ ra ngoài từ một sự cố trước. Giờ nhiều tài khoản bị đăng nhập từ cùng một địa chỉ. Log của auth-01:',
  logAsk:'Bấm vào một dòng log bất thường.',
  logs:[
    '03:40:01 login ok  user=an@shop.example    ip=198.51.100.7',
    '03:41:10 login ok  user=binh@shop.example  ip=203.0.113.50  attempt=1',
    '03:41:11 login ok  user=chi@shop.example   ip=203.0.113.50  attempt=1',
    '03:41:12 login ok  user=dung@shop.example  ip=203.0.113.50  attempt=1',
    '03:41:30 audit: users.password sample = 5f4dcc3b5aa765d61d8327deb882cf99'],
  logAnswer:[1,2,3,4],
  logOk:'Đúng. Một địa chỉ IP đăng nhập đúng ngay lần đầu vào nhiều tài khoản, tức là kẻ tấn công đã biết mật khẩu. Hash mẫu dài 32 ký tự hex là MD5 không có salt (đây là MD5 của chữ "password"), tra bảng có sẵn là ra.',
  codeAsk:'Bấm vào một dòng code khiến mật khẩu dễ bị khôi phục từ DB.',
  code:`<?php
function register(PDO $pdo, string $email, string $password): void {
    $hash = md5($password);
    $stmt = $pdo->prepare('INSERT INTO users (email, password) VALUES (:e, :p)');
    $stmt->execute([':e' => $email, ':p' => $hash]);
}
function login(PDO $pdo, string $email, string $password): bool {
    $stmt = $pdo->prepare('SELECT password FROM users WHERE email = :e');
    $stmt->execute([':e' => $email]);
    $hash = $stmt->fetchColumn();
    return $hash !== false && $hash === md5($password);
}`,
  codeAnswer:[3,11],
  near:{4:'Câu INSERT dùng prepared statement, không có vấn đề. Hãy xem giá trị được lưu vào cột password.',8:'Câu SELECT này an toàn. Vấn đề nằm ở thuật toán hash.'},
  codeOk:'Đúng. MD5 tính rất nhanh và không có salt, nên hash bị lộ có thể tra ngược hoặc dò hàng loạt.',
  patches:[
    {name:'Đổi sang SHA-1 kèm salt cố định',
     code:`$hash = sha1('s3cr3t-salt' . $password);
// login:
return $hash !== false && $hash === sha1('s3cr3t-salt' . $password);`,
     out:[['Không đăng nhập được, hash cũ không còn khớp',0],['Đăng nhập được',1],['Dò ra hàng loạt, SHA-1 cũng tính rất nhanh',0],['Giống nhau, vì salt dùng chung',0]],
     verdict:'SHA-1 vẫn là hàm hash nhanh, salt cố định không ngăn được dò hàng loạt. Bản vá còn khoá toàn bộ người dùng cũ vì không có bước chuyển đổi.'},
    {name:'password_hash() và tự nâng cấp hash cũ khi đăng nhập', good:true,
     code:`// register:
$hash = password_hash($password, PASSWORD_DEFAULT);
// login:
if ($hash === false) {
    return false;
}
if (strlen($hash) === 32 && hash_equals($hash, md5($password))) {
    saveHash($pdo, $email, password_hash($password, PASSWORD_DEFAULT));
    return true;
}
return password_verify($password, $hash);`,
     out:[['Đăng nhập được, hash được nâng lên bcrypt',1],['Đăng nhập được',1],['Không khả thi ở quy mô lớn, bcrypt chậm có chủ đích',1],['Khác nhau, mỗi hash có salt ngẫu nhiên',1]],
     verdict:'password_hash() dùng thuật toán chậm có chủ đích và salt ngẫu nhiên cho từng mật khẩu. Người dùng cũ vẫn đăng nhập được và hash MD5 được thay dần.'},
    {name:'Giữ MD5, bắt mật khẩu mới dài từ 12 ký tự',
     code:`if (strlen($password) < 12) {
    throw new InvalidArgumentException('Mật khẩu quá ngắn');
}
$hash = md5($password);`,
     out:[['Đăng nhập được',1],['Đăng nhập được',1],['Hash MD5 cũ vẫn bị dò ra hàng loạt',0],['Giống nhau, vì không có salt',0]],
     verdict:'Quy định độ dài chỉ áp dụng cho mật khẩu mới. Toàn bộ hash MD5 đang nằm trong DB vẫn yếu như trước.'}],
  replay:[['legit','Người dùng cũ (hash MD5 trong DB) đăng nhập đúng mật khẩu'],['legit','Người dùng mới đăng ký rồi đăng nhập'],['attack','Kẻ tấn công dò mật khẩu từ bản sao DB bằng GPU'],['check','Hai người dùng đặt cùng mật khẩu có hash khác nhau không?']],
  lesson:{title:'Lưu mật khẩu',points:[
    'MD5 và SHA-1 được thiết kế để tính nhanh, nên không phù hợp cho mật khẩu.',
    'Dùng password_hash() và password_verify(): thuật toán chậm, salt ngẫu nhiên từng hash.',
    'Khi đổi thuật toán phải có đường chuyển đổi cho hash cũ, ví dụ nâng cấp lúc đăng nhập.',
    'Sau sự cố lộ DB: buộc đổi mật khẩu và huỷ các phiên đang mở.']}
}, {
  task:'Sửa register() và login() để mật khẩu được lưu an toàn. Người dùng cũ (hash MD5 trong DB) vẫn phải đăng nhập được. Có sẵn hàm saveHash($pdo, $email, $hash) để cập nhật hash.',
  hints:['Đăng ký: password_hash($password, PASSWORD_DEFAULT). Đăng nhập: password_verify($password, $hash).',
         'Hash MD5 dài đúng 32 ký tự. Nếu gặp hash cũ và MD5 khớp thì cho đăng nhập, đồng thời saveHash() với hash mới.'],
  rows:[['Đăng nhập được','Không đăng nhập được, hash cũ không còn khớp'],['Đăng nhập được','Không đăng nhập được'],['Không khả thi ở quy mô lớn','Dò ra hàng loạt, hash tính quá nhanh'],['Khác nhau, mỗi hash có salt riêng','Giống nhau']],
  grade(c){
    const why = [], notes = [];
    const ph = t(c, /password_hash\s*\(/), pv = t(c, /password_verify\s*\(/), md = t(c, /md5\s*\(/);
    const regMd5 = t(c, /\$hash\s*=\s*(md5|sha1|hash)\s*\(/);
    if (!ph) why.push('MD5, SHA-1 hay SHA-256 đều tính rất nhanh. Hãy dùng password_hash() cho mật khẩu mới.');
    if (ph && !pv) why.push('Hash từ password_hash() phải kiểm tra bằng password_verify(), không so sánh chuỗi được vì mỗi lần hash ra một giá trị khác.');
    if (ph && regMd5) why.push('register() vẫn lưu hash nhanh vào DB.');
    if (!md) why.push('Người dùng cũ còn hash MD5 trong DB. Cần giữ một nhánh kiểm tra MD5 cho họ trong login().');
    if (ph && pv && md && !(c.split('password_hash').length > 2 || t(c, /saveHash\s*\(|UPDATE/i))) notes.push('Hash MD5 cũ vẫn nằm lại trong DB. Nên gọi saveHash() với hash mới ngay khi người dùng cũ đăng nhập thành công.');
    return {rows:[md, (ph && pv) || (!ph && !pv), ph && pv && !regMd5, ph && !regMd5], why, notes};
  },
  sol:`<?php
function register(PDO $pdo, string $email, string $password): void {
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO users (email, password) VALUES (:e, :p)');
    $stmt->execute([':e' => $email, ':p' => $hash]);
}
function login(PDO $pdo, string $email, string $password): bool {
    $stmt = $pdo->prepare('SELECT password FROM users WHERE email = :e');
    $stmt->execute([':e' => $email]);
    $hash = $stmt->fetchColumn();
    if ($hash === false) {
        return false;
    }
    if (strlen($hash) === 32 && hash_equals($hash, md5($password))) {
        saveHash($pdo, $email, password_hash($password, PASSWORD_DEFAULT));
        return true;
    }
    return password_verify($password, $hash);
}`
});
