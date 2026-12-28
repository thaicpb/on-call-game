'use strict';
// Sự cố trên máy web-03: Email tài khoản bị đổi hàng loạt.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Tham số 2: bộ chấm cho cấp độ Nâng cao (đề bài, gợi ý, grade, lời giải mẫu).
defineIncident({
  id:'csrf', topic:'auth', level:2, host:'web-03', sev:'SEV-2', title:'Email tài khoản bị đổi hàng loạt',
  brief:'Nhiều khách hàng báo email tài khoản bị đổi dù họ không thao tác gì, chỉ bấm vào một link quà tặng. Log của web-03:',
  logAsk:'Bấm vào dòng log cho thấy request đổi email không đến từ trang của mình.',
  logs:[
    '16:05:11 POST /account/email.php  user=2001 referer=https://shop.example/account     email=an@shop.example        302',
    '16:07:42 POST /account/email.php  user=3050 referer=https://free-gift.evil.example/  email=attacker@evil.example  302',
    '16:07:43 POST /account/email.php  user=3051 referer=https://free-gift.evil.example/  email=attacker@evil.example  302',
    '16:08:20 POST /account/password-reset.php  email=attacker@evil.example               200'],
  logAnswer:[1,2],
  logHint:{3:'Đây là bước tiếp theo của kẻ tấn công sau khi đã đổi được email. Hãy tìm request đã đổi email.'},
  logOk:'Đúng. Request được gửi từ một trang bên ngoài nhưng vẫn mang phiên đăng nhập của nạn nhân, vì trình duyệt tự gửi cookie kèm theo. Đây là CSRF.',
  codeAsk:'Bấm vào dòng thực hiện thay đổi mà chưa xác minh request đến từ form của chính trang.',
  code:`<?php
session_start();
if (!isset($_SESSION['user_id'])) { http_response_code(401); exit; }
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
    if ($email === false || $email === null) { http_response_code(400); exit; }
    updateEmail($_SESSION['user_id'], $email);
    header('Location: /account');
}`,
  codeAnswer:[7],
  near:{3:'Phiên đăng nhập ở đây là hợp lệ, vì trình duyệt tự gửi cookie kèm request từ trang khác. Vậy còn thiếu kiểm tra gì trước khi ghi dữ liệu?',4:'Trang bên ngoài cũng tự submit được form POST, nên kiểm tra method không đủ.',5:'Validate định dạng email là đúng, nhưng email của kẻ tấn công cũng hợp lệ.'},
  codeOk:'Đúng. Dữ liệu được ghi chỉ dựa vào cookie phiên. Không có gì chứng minh người dùng đã chủ động gửi form này từ trang của mình.',
  patches:[
    {name:'Kiểm tra header Referer có chứa tên miền',
     code:`$ref = $_SERVER['HTTP_REFERER'] ?? '';
if (strpos($ref, 'shop.example') === false) {
    http_response_code(403);
    exit;
}`,
     out:[['302, đổi email thành công',1],['403 Forbidden',1],['302, email bị đổi',0],['403, người dùng hợp lệ bị chặn',0]],
     verdict:'Tên miền shop.example.evil.example cũng chứa chuỗi "shop.example". Ngoài ra, người dùng có trình duyệt không gửi Referer bị chặn oan.'},
    {name:'CSRF token gắn với phiên, so sánh bằng hash_equals()', good:true,
     code:`// Khi hiển thị form: tạo token một lần cho mỗi phiên
// $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
$expected = $_SESSION['csrf_token'] ?? '';
$token = $_POST['csrf_token'] ?? '';
if ($expected === '' || !is_string($token)
    || !hash_equals($expected, $token)) {
    http_response_code(403);
    exit;
}`,
     out:[['302, đổi email thành công',1],['403 Forbidden',1],['403 Forbidden',1],['302, đổi email thành công',1]],
     verdict:'Trang bên ngoài không đọc được token nằm trong form của trang mình, nên không tạo được request hợp lệ. Cách này không phụ thuộc vào Referer.'},
    {name:'Thêm trường ẩn confirm=yes vào form',
     code:`if (($_POST['confirm'] ?? '') !== 'yes') {
    http_response_code(403);
    exit;
}`,
     out:[['302, đổi email thành công',1],['302, email bị đổi',0],['302, email bị đổi',0],['302, đổi email thành công',1]],
     verdict:'Giá trị cố định thì ai xem mã nguồn form cũng chép lại được. Token phải ngẫu nhiên và gắn với từng phiên.'}],
  replay:[['legit','Người dùng gửi form trên https://shop.example/account'],['attack','Form tự submit từ https://free-gift.evil.example/'],['attack','Form tự submit từ https://shop.example.evil.example/'],['legit','Người dùng gửi form, trình duyệt không gửi header Referer']],
  lesson:{title:'CSRF (Cross-site request forgery)',points:[
    'Trình duyệt tự gửi cookie kèm mọi request tới site, kể cả request do trang khác tạo ra.',
    'Mọi request thay đổi dữ liệu cần token ngẫu nhiên gắn với phiên, so sánh bằng hash_equals().',
    'Kiểm tra Referer dễ sai và dễ chặn nhầm người dùng thật.',
    'Lớp bổ sung: đặt cookie phiên với SameSite=Lax hoặc Strict.']}
}, {
  task:'Sửa email.php để chỉ nhận request gửi từ form của chính trang. Form đã gửi kèm trường csrf_token, và $_SESSION[\'csrf_token\'] được tạo khi hiển thị form.',
  hints:['So sánh $_POST[\'csrf_token\'] với $_SESSION[\'csrf_token\']. Không khớp thì trả 403 và exit trước khi gọi updateEmail().',
         'Dùng hash_equals($expected, $token). Nhớ từ chối khi phiên chưa có token, vì hash_equals(\'\', \'\') trả true.'],
  rows:[['302, đổi email thành công','Lỗi, người dùng hợp lệ không đổi được email'],['403 Forbidden','302, email bị đổi'],['403 Forbidden','302, email bị đổi'],['302, đổi email thành công','403, người dùng hợp lệ bị chặn']],
  grade(c){
    const why = [], notes = [];
    const sTok = t(c, /\$_SESSION\[['"][\w-]*(csrf|token)[\w-]*['"]\]/i), pTok = t(c, /\$_POST\[['"][\w-]*(csrf|token)[\w-]*['"]\]/i);
    const he = t(c, /hash_equals\s*\(/), strict = t(c, /(!==|===)/);
    const tok = sTok && pTok && (he || strict);
    const ref = t(c, /HTTP_REFERER|HTTP_ORIGIN/);
    const refStrict = t(c, /parse_url\s*\(/) && t(c, /(===|!==)\s*['"]shop\.example['"]|['"]shop\.example['"]\s*(===|!==)/);
    const keep = t(c, /updateEmail\s*\(/) && t(c, /FILTER_VALIDATE_EMAIL/);
    if (!tok) why.push(ref ? 'Kiểm tra Referer hoặc Origin dễ bị vượt qua bằng tên miền chứa chuỗi tương tự.' :
      'Request chưa mang giá trị bí mật nào mà trang bên ngoài không biết. Hãy so sánh token trong form với token trong session.');
    if (ref) why.push('Một số trình duyệt không gửi Referer, nên người dùng hợp lệ bị chặn oan.');
    if (!keep) why.push('Endpoint phải vẫn validate email và gọi updateEmail().');
    if (tok && !he) notes.push('Nên so sánh token bằng hash_equals() để không lộ thông tin qua thời gian so sánh.');
    if (tok && he && !t(c, /===\s*''|''\s*===|empty\s*\(|isset\s*\(\s*\$_SESSION\[['"][\w-]*(csrf|token)/i)) notes.push('Hãy từ chối khi phiên chưa có token: hash_equals(\'\', \'\') trả true.');
    return {rows:[keep, tok || ref, tok || (ref && refStrict), keep && !ref], why, notes};
  },
  sol:`<?php
session_start();
if (!isset($_SESSION['user_id'])) { http_response_code(401); exit; }
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $expected = $_SESSION['csrf_token'] ?? '';
    $token = $_POST['csrf_token'] ?? '';
    if ($expected === '' || !is_string($token) || !hash_equals($expected, $token)) {
        http_response_code(403);
        exit;
    }
    $email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
    if ($email === false || $email === null) { http_response_code(400); exit; }
    updateEmail($_SESSION['user_id'], $email);
    header('Location: /account');
}`
});
