'use strict';
// Sự cố trên máy api-01: Hoá đơn của khách bị người khác tải về.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Tham số 2: bộ chấm cho cấp độ Nâng cao (đề bài, gợi ý, grade, lời giải mẫu).
defineIncident({
  flow:{src:'user', dst:'db'},
  id:'idor', topic:'auth', level:1, host:'api-01', sev:'SEV-1', title:'Hoá đơn của khách bị người khác tải về',
  brief:'Một khách hàng báo hoá đơn của họ xuất hiện trên diễn đàn. Log của api-01:',
  logAsk:'Bấm vào một dòng log cho thấy hành vi bất thường.',
  logs:[
    '14:20:01 user=2001 GET /api/invoice.php?id=5002  200',
    '14:21:10 user=1337 GET /api/invoice.php?id=5001  200',
    '14:21:11 user=1337 GET /api/invoice.php?id=5002  200',
    '14:21:11 user=1337 GET /api/invoice.php?id=5003  200',
    '14:21:12 user=1337 GET /api/invoice.php?id=5004  200',
    '14:22:05 user=2050 GET /api/invoice.php?id=5031  200',
    '14:22:31 user=2050 GET /api/invoice.php?id=5031  200'],
  logAnswer:[2,3,4],
  logOk:'Đúng. user 1337 dò tuần tự các id hoá đơn và đều nhận 200, kể cả hoá đơn 5002 của user 2001.',
  codeAsk:'Bấm vào dòng code cho phép đọc hoá đơn của người khác.',
  code:`<?php
session_start();
$userId = $_SESSION['user_id'] ?? null;
if ($userId === null) { http_response_code(401); exit; }
$invoiceId = (int)($_GET['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM invoices WHERE id = :id');
$stmt->execute([':id' => $invoiceId]);
echo json_encode($stmt->fetch());`,
  codeAnswer:[6],
  near:{4:'Dòng này kiểm tra đã đăng nhập hay chưa (authentication) và nó làm đúng. Thứ còn thiếu là kiểm tra quyền sở hữu.',5:'Ép kiểu int ở đây là đúng. Vấn đề là hoá đơn đó thuộc về ai.',7:'Dòng này chỉ thực thi câu truy vấn. Hãy xem điều kiện WHERE của nó.'},
  codeOk:'Đúng. Câu truy vấn chỉ lọc theo id hoá đơn, không kiểm tra hoá đơn có thuộc về người đang đăng nhập hay không.',
  patches:[
    {name:'Thêm user_id của phiên vào truy vấn', good:true,
     code:`$stmt = $pdo->prepare('SELECT * FROM invoices WHERE id = :id AND user_id = :uid');
$stmt->execute([':id' => $invoiceId, ':uid' => $userId]);
$invoice = $stmt->fetch();
if ($invoice === false) { http_response_code(404); exit; }
echo json_encode($invoice);`,
     out:[['200, hoá đơn của chính mình',1],['404 Not Found',1],['404 Not Found',1],['200, hoá đơn của chính mình',1]],
     verdict:'Quyền sở hữu được kiểm tra ở server, theo user_id lấy từ phiên. Trả 404 để không tiết lộ id nào đang tồn tại.'},
    {name:'Đối chiếu user_id gửi kèm với phiên',
     code:`$claimed = (int)($_GET['user_id'] ?? 0);
if ($claimed !== (int)$userId) { http_response_code(403); exit; }
$stmt = $pdo->prepare('SELECT * FROM invoices WHERE id = :id');
$stmt->execute([':id' => $invoiceId]);
echo json_encode($stmt->fetch());`,
     out:[['403, client hiện tại không gửi user_id',0],['200, kẻ tấn công gửi user_id=1337 của chính họ',0],['200, lộ hoá đơn của người khác',0],['403, client hiện tại không gửi user_id',0]],
     verdict:'Đoạn này chỉ chứng minh người gọi biết user_id của chính họ, không chứng minh hoá đơn thuộc về họ. Client đang chạy cũng bị hỏng.'},
    {name:'Kiểm tra tài khoản còn hoạt động',
     code:`$user = findUser($pdo, $userId);
if ($user === null || $user['status'] !== 'active') { http_response_code(403); exit; }
$stmt = $pdo->prepare('SELECT * FROM invoices WHERE id = :id');
$stmt->execute([':id' => $invoiceId]);
echo json_encode($stmt->fetch());`,
     out:[['200, hoá đơn của chính mình',1],['200, lộ hoá đơn của user 2001',0],['200, lộ hoá đơn của người khác',0],['200, hoá đơn của chính mình',1]],
     verdict:'Tài khoản 1337 là tài khoản thật và đang hoạt động. Xác thực trả lời "bạn là ai", còn ở đây thiếu câu "hoá đơn này có phải của bạn không".'}],
  replay:[['legit','user=2001 GET /api/invoice.php?id=5002 (hoá đơn của 2001)'],['attack','user=1337 GET /api/invoice.php?id=5002 (hoá đơn của 2001)'],['attack','user=1337 GET /api/invoice.php?id=5003'],['legit','user=1337 GET /api/invoice.php?id=5001 (hoá đơn của 1337)']],
  lesson:{title:'IDOR (Insecure Direct Object Reference)',points:[
    'Đăng nhập rồi (authentication) chưa có nghĩa là được phép (authorization).',
    'Mỗi truy vấn theo id phải kèm điều kiện sở hữu, lấy từ session ở server.',
    'Không tin tham số do client gửi để quyết định quyền.',
    'id khó đoán (UUID) chỉ là lớp phụ, không phải biện pháp kiểm soát truy cập.']}
}, {
  task:'Sửa invoice.php để mỗi người chỉ đọc được hoá đơn của chính mình. Bảng invoices có cột user_id.',
  hints:['Người đang đăng nhập là $userId, lấy từ session. Đó là nguồn duy nhất đáng tin để xác định chủ sở hữu.',
         'Thêm điều kiện AND user_id = :uid vào câu SELECT và truyền $userId trong execute(). Không có dòng nào thì trả 404.'],
  rows:[['200, hoá đơn của chính mình','Lỗi, chủ hoá đơn không xem được'],['Bị từ chối','200, lộ hoá đơn của user 2001'],['Bị từ chối','200, lộ hoá đơn của người khác'],['200, hoá đơn của chính mình','Lỗi, chủ hoá đơn không xem được']],
  grade(c){
    const why = [], notes = [];
    const fromClient = t(c, /\$_(GET|POST|REQUEST)\[['"]user_id/);
    const c2 = c.replace(/\$_(GET|POST|REQUEST)\[['"]user_id['"]\]/g, 'X');
    const sqlOwn = t(c2, /user_id\s*=\s*(:\w+|\?)/i) && t(c2, /execute\s*\(\s*\[[^\]]*\$userId/);
    const postOwn = t(c2, /\[['"]user_id['"]\]\s*(!==?|===?)\s*\$userId|\$userId\s*(!==?|===?)\s*(\(int\)\s*)?\$\w+\[['"]user_id['"]\]/);
    const safe = sqlOwn || postOwn;
    const keep = t(c, /json_encode\s*\(/) && t(c, /SELECT/i) && t(c, /\$_SESSION\[['"]user_id['"]\]/) && !fromClient;
    if (fromClient) why.push('user_id do client gửi lên không chứng minh được quyền sở hữu, và client hiện tại cũng không gửi tham số này.');
    if (!safe) why.push('Chưa có chỗ nào đối chiếu chủ hoá đơn với $userId lấy từ session.');
    if (!keep && !fromClient) why.push('Endpoint phải vẫn kiểm tra session, truy vấn hoá đơn và trả JSON.');
    if (safe && !t(c, /40[34]/)) notes.push('Khi không tìm thấy hoá đơn, nên trả 404 thay vì in ra "false".');
    return {rows:[keep, safe, safe, keep], why, notes};
  },
  sol:`<?php
session_start();
$userId = $_SESSION['user_id'] ?? null;
if ($userId === null) { http_response_code(401); exit; }
$invoiceId = (int)($_GET['id'] ?? 0);
$stmt = $pdo->prepare('SELECT * FROM invoices WHERE id = :id AND user_id = :uid');
$stmt->execute([':id' => $invoiceId, ':uid' => $userId]);
$invoice = $stmt->fetch();
if ($invoice === false) {
    http_response_code(404);
    exit;
}
echo json_encode($invoice);`
});
