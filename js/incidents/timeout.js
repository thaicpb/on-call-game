'use strict';
// Chế độ Hiệu năng. Sự cố trên máy api-01: gọi dịch vụ ngoài không có timeout làm cạn worker.
defineIncident({
  id:'timeout', topic:'worker', level:2, host:'api-01', sev:'SEV-1', title:'Toàn bộ API treo khi đối tác vận chuyển chậm',
  brief:'Mọi API trên api-01 đều trả 504, kể cả những API không liên quan tới vận chuyển. Log của api-01:',
  logAsk:'Bấm vào một dòng cho thấy nguyên nhân gốc.',
  logs:[
    '14:00:02 GET /api/checkout.php  200    180ms  upstream=shipfast.example 95ms',
    '14:05:10 GET /api/checkout.php  ...           upstream=shipfast.example (no response)',
    '14:05:40 php-fpm: WARNING: [pool www] server reached pm.max_children setting (20)',
    '14:05:41 GET /api/health.php    504  60000ms',
    '14:06:10 GET /api/checkout.php  504  60000ms  upstream=shipfast.example (no response)'],
  logAnswer:[1,4],
  logHint:{2:'Hết worker là hậu quả. Các worker đó đang bận làm gì?',3:'health.php không gọi đối tác nhưng vẫn 504 vì không còn worker nào rảnh. Hãy tìm thứ đang giữ các worker.'},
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
    {name:'Đặt set_time_limit(5) ở đầu script',
     code:`set_time_limit(5);
$body = curl_exec($ch);`,
     out:[['200 OK',1],['Vẫn treo 60 giây',0],['20/20, hết worker',0],['504 Gateway Timeout',0]],
     verdict:'Trên Linux, max_execution_time chỉ tính thời gian chạy của chính script. Thời gian chờ mạng không được tính, nên giới hạn này không cắt được lời gọi đang treo.'},
    {name:'Đặt timeout cho cURL và có phương án khi đối tác lỗi', good:true,
     code:`curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 1);
curl_setopt($ch, CURLOPT_TIMEOUT, 2);
$body = curl_exec($ch);
if ($body === false) {
    error_log('shipfast quote failed: ' . curl_error($ch));
    echo json_encode(['shipping' => null, 'note' => 'quote_unavailable']);
    exit;
}`,
     out:[['200 OK',1],['200 sau 2 giây, phí vận chuyển báo tạm chưa có',1],['10/20',1],['200 OK',1]],
     verdict:'Mỗi request chỉ giữ worker tối đa 2 giây. Khi đối tác lỗi, checkout vẫn trả lời được và các API khác không bị ảnh hưởng.'},
    {name:'Tự động thử lại 3 lần khi lỗi',
     code:`for ($i = 0; $i < 3; $i++) {
    $body = curl_exec($ch);
    if ($body !== false) {
        break;
    }
}`,
     out:[['200 OK',1],['Treo lâu gấp 3 lần',0],['20/20, hết worker',0],['504 Gateway Timeout',0]],
     verdict:'Thử lại mà không có timeout chỉ kéo dài thời gian giữ worker, đồng thời dồn thêm tải lên một đối tác đang quá tải.'}],
  replay:[['legit','Đối tác phản hồi bình thường (95 ms)'],['load','Đối tác không phản hồi, 5 request checkout/giây'],['check','Số worker PHP-FPM đang bận'],['legit','GET /api/health.php trong lúc đối tác chậm']],
  lesson:{title:'Gọi dịch vụ ngoài không có timeout',points:[
    'Mọi lời gọi mạng cần timeout kết nối và timeout tổng.',
    'max_execution_time không tính thời gian chờ mạng trên Linux.',
    'Chuẩn bị phương án khi dịch vụ ngoài lỗi để tính năng chính vẫn chạy.',
    'Chỉ thử lại khi đã có timeout, và nên giãn cách giữa các lần thử.']}
});
