'use strict';
// Sự cố trên máy shop-01: Mã giảm giá dùng một lần bị dùng hai lần.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Chưa có bộ chấm cho cấp độ Nâng cao.
defineIncident({
  flow:{src:'user', dst:'db', stop:[3], pattern:'race'},
  id:'race', topic:'logic', level:3, host:'shop-01', sev:'SEV-2', title:'Mã giảm giá dùng một lần bị dùng hai lần',
  brief:'Kế toán phát hiện một mã nạp credit dùng một lần đã cộng tiền hai lần cho cùng một tài khoản. Log của shop-01:',
  logAsk:'Bấm vào một dòng cho thấy mã đã được xử lý lần thứ hai.',
  logs:[
    '21:00:00.101 user=3050 POST /redeem.php code=TET50  check used=0 -> credit +500000 -> used=1',
    '21:00:07.312 user=4410 POST /redeem.php code=VIP1   check used=0',
    '21:00:07.313 user=4410 POST /redeem.php code=VIP1   check used=0',
    '21:00:07.330 user=4410 credit +500000 (VIP1)',
    '21:00:07.331 user=4410 credit +500000 (VIP1)',
    '21:00:09.870 user=5120 POST /redeem.php code=TET51  check used=0 -> credit +500000 -> used=1'],
  logAnswer:[2,4],
  logHint:{1:'Dòng này bình thường nếu đứng một mình. Hãy xem dòng ngay sau nó.',3:'Lần cộng tiền đầu tiên là hợp lệ. Hãy xem dòng ngay sau nó.'},
  logOk:'Đúng. Hai request tới cách nhau 1 mili giây. Cả hai đều kiểm tra khi mã còn used=0, nên cả hai đều được cộng tiền. Đây là race condition.',
  codeAsk:'Bấm vào một trong hai dòng tạo thành cặp "kiểm tra rồi mới ghi" không nguyên tử.',
  code:`<?php
$stmt = $pdo->prepare('SELECT used FROM coupons WHERE code = :c');
$stmt->execute([':c' => $code]);
$used = $stmt->fetchColumn();
if ($used === false || (int)$used === 1) { http_response_code(409); exit; }
addCredit($pdo, $userId, 500000);
$pdo->prepare('UPDATE coupons SET used = 1 WHERE code = :c')->execute([':c' => $code]);`,
  codeAnswer:[5,7],
  near:{6:'Cộng credit là hành động đúng. Vấn đề là nó chạy dựa trên một lần kiểm tra có thể đã cũ.',2:'Câu SELECT này không sai về cú pháp. Hãy nghĩ xem giữa lúc đọc và lúc ghi, request khác có chen vào được không.'},
  codeOk:'Đúng. Giữa lúc kiểm tra used và lúc ghi used = 1 có một khoảng trống. Request thứ hai chen vào khoảng đó sẽ thấy mã vẫn chưa dùng.',
  patches:[
    {name:'Đặt kiểm tra và ghi trong transaction',
     code:`$pdo->beginTransaction();
$stmt = $pdo->prepare('SELECT used FROM coupons WHERE code = :c');
$stmt->execute([':c' => $code]);
if ((int)$stmt->fetchColumn() === 1) { $pdo->rollBack(); http_response_code(409); exit; }
addCredit($pdo, $userId, 500000);
$pdo->prepare('UPDATE coupons SET used = 1 WHERE code = :c')->execute([':c' => $code]);
$pdo->commit();`,
     out:[['200, cộng 500.000',1],['Cả hai request đều được cộng tiền',0],['Cả hai request đều được cộng tiền',0],['409 Conflict',1]],
     verdict:'Transaction không tự khoá dòng khi SELECT. Hai transaction vẫn cùng đọc used=0 rồi cùng cộng tiền. Muốn đi hướng này phải dùng SELECT ... FOR UPDATE.'},
    {name:'Khoá đoạn xử lý bằng flock()',
     code:`$lock = fopen('/var/lock/coupon-' . md5($code), 'c');
flock($lock, LOCK_EX);
$stmt->execute([':c' => $code]);
if ((int)$stmt->fetchColumn() === 1) { http_response_code(409); exit; }
addCredit($pdo, $userId, 500000);
$pdo->prepare('UPDATE coupons SET used = 1 WHERE code = :c')->execute([':c' => $code]);
flock($lock, LOCK_UN);`,
     out:[['200, cộng 500.000',1],['Một request thành công, request kia nhận 409',1],['Cả hai request đều được cộng tiền',0],['409 Conflict',1]],
     verdict:'File khoá chỉ có tác dụng trong một máy. Hai request rơi vào hai web server khác nhau thì không khoá được nhau.'},
    {name:'Đưa điều kiện used = 0 vào UPDATE', good:true,
     code:`$pdo->beginTransaction();
$stmt = $pdo->prepare('UPDATE coupons SET used = 1 WHERE code = :c AND used = 0');
$stmt->execute([':c' => $code]);
if ($stmt->rowCount() !== 1) { $pdo->rollBack(); http_response_code(409); exit; }
addCredit($pdo, $userId, 500000);
$pdo->commit();`,
     out:[['200, cộng 500.000',1],['Một request thành công, request kia nhận 409',1],['Một request thành công, request kia nhận 409',1],['409 Conflict',1]],
     verdict:'Kiểm tra và ghi nằm trong cùng một câu UPDATE, nên DB đảm bảo chỉ một request đổi được used từ 0 sang 1.'}],
  replay:[['legit','Một request dùng mã TET50 lần đầu'],['attack','Hai request đồng thời cùng mã VIP1, tới cùng một web server'],['attack','Hai request đồng thời cùng mã VIP1, tới hai web server khác nhau'],['legit','Dùng lại mã TET50 đã dùng']],
  lesson:{title:'Race condition (kiểm tra rồi mới ghi)',points:[
    'Kiểm tra bằng SELECT rồi mới UPDATE là hai bước, request khác có thể chen vào giữa.',
    'Gộp điều kiện vào chính câu UPDATE và kiểm tra rowCount().',
    'Dùng transaction để các thay đổi liên quan cùng thành công hoặc cùng huỷ.',
    'Khoá ở tầng ứng dụng (file, biến trong bộ nhớ) không có tác dụng khi chạy nhiều máy.']}
});
