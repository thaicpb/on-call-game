'use strict';
// Chế độ Hiệu năng. Sự cố trên máy api-01: gọi dịch vụ ngoài không có timeout làm cạn worker.
defineIncident({
  flow:{src:'user', dst:'partner'},
  id:'timeout', topic:'worker', level:2, host:'api-01', sev:'SEV-1', title:'Toàn bộ API treo khi đối tác vận chuyển chậm',
  brief:'Mọi API trên api-01 đều trả 504, kể cả những API không liên quan tới vận chuyển. Log của api-01:',
  logAsk:'Bấm vào một dòng cho thấy nguyên nhân gốc.',
  logs:[
    '14:00:02 GET /api/checkout.php  200    180ms  upstream=shipfast.example 95ms',
    '14:05:10 GET /api/checkout.php  ...           upstream=shipfast.example (no response)',
    '14:05:40 php-fpm: WARNING: [pool www] server reached pm.max_children setting (20)',
    '14:05:41 GET /api/health.php    504  60000ms',
    '14:06:10 GET /api/checkout.php  504  60000ms  upstream=shipfast.example (no response)',
    '14:06:12 GET /api/orders.php    504  60000ms'],
  logAnswer:[1,4],
  logHint:{5:'orders.php không gọi đối tác. Nó cũng là nạn nhân vì không còn worker rảnh.',2:'Hết worker là hậu quả. Các worker đó đang bận làm gì?',3:'health.php không gọi đối tác nhưng vẫn 504 vì không còn worker nào rảnh. Hãy tìm thứ đang giữ các worker.'},
  logOk:'Đúng. Đối tác vận chuyển không phản hồi, mỗi request checkout giữ một worker suốt 60 giây. Khi cả 20 worker đều bị giữ thì mọi API khác cũng treo theo.',
  codeAsk:'Bấm vào một dòng thiết lập hoặc thực hiện lời gọi ra ngoài mà không giới hạn thời gian chờ.',
  code:`<?php
$ch = curl_init('https://shipfast.example/quote?zip=' . urlencode($zip));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$body = curl_exec($ch);
$quote = json_decode($body, true);
echo json_encode(['shipping' => $quote['fee']]);`,
  codeAnswer:[3,4],
  near:{5:'Dòng này cũng có vấn đề khi $body là false, nhưng nó chưa kịp chạy: request đã treo ở dòng phía trên.',2:'Tạo handle chưa gửi gì đi. Hãy xem các tuỳ chọn được đặt và lúc lời gọi thật sự diễn ra.'},
  codeOk:'Đúng. Không có tuỳ chọn timeout nào được đặt, nên curl_exec() chờ vô thời hạn khi đối tác không trả lời.',
  patches:[
    {name:'Đặt CURLOPT_CONNECTTIMEOUT là 2 giây',
     code:`curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 2);
$body = curl_exec($ch);
if ($body === false) {
    error_log('shipfast: ' . curl_error($ch));
    echo json_encode(['shipping' => null]);
    exit;
}`,
     out:[['200 OK',1],['Vẫn treo 60 giây',0],['20/20, hết worker',0],['504 Gateway Timeout',0]],
     verdict:'Tuỳ chọn này chỉ giới hạn bước mở kết nối. Đối tác đã nhận kết nối rồi im lặng, nên phần chờ dữ liệu vẫn không có giới hạn.'},
    {name:'Đặt CURLOPT_TIMEOUT là 2 giây', good:true,
     code:`curl_setopt($ch, CURLOPT_TIMEOUT, 2);
$body = curl_exec($ch);
if ($body === false) {
    error_log('shipfast: ' . curl_error($ch));
    echo json_encode(['shipping' => null]);
    exit;
}`,
     out:[['200 OK',1],['200 sau 2 giây, phí vận chuyển báo tạm chưa có',1],['10/20',1],['200 OK',1]],
     verdict:'CURLOPT_TIMEOUT tính cho toàn bộ lời gọi, từ lúc kết nối tới khi nhận xong. Mỗi request chỉ giữ worker tối đa 2 giây và checkout vẫn trả lời được.'},
    {name:'Giới hạn script bằng set_time_limit(2)',
     code:`set_time_limit(2);   // seconds
$body = curl_exec($ch);
if ($body === false) {
    error_log('shipfast: ' . curl_error($ch));
    echo json_encode(['shipping' => null]);
    exit;
}`,
     out:[['200 OK',1],['Vẫn treo 60 giây',0],['20/20, hết worker',0],['504 Gateway Timeout',0]],
     verdict:'Trên Linux, giới hạn này chỉ tính thời gian chạy của chính script. Thời gian chờ mạng không được tính nên lời gọi đang treo không bị cắt.'}],
  replay:[['legit','Đối tác phản hồi bình thường (95 ms)'],['load','Đối tác nhận kết nối nhưng không trả lời, 5 request checkout/giây'],['check','Số worker PHP-FPM đang bận'],['legit','GET /api/health.php trong lúc đối tác chậm']],
  lesson:{title:'Gọi dịch vụ ngoài không có timeout',points:[
    'Mọi lời gọi mạng cần timeout kết nối và timeout tổng.',
    'max_execution_time không tính thời gian chờ mạng trên Linux.',
    'Chuẩn bị phương án khi dịch vụ ngoài lỗi để tính năng chính vẫn chạy.',
    'Chỉ thử lại khi đã có timeout, và nên giãn cách giữa các lần thử.']}
});
