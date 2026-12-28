'use strict';
// Chế độ Hiệu năng. Sự cố trên máy web-03: việc nặng chạy đồng bộ trong request đặt hàng.
defineIncident({
  id:'syncjob', topic:'async', level:2, host:'web-03', sev:'SEV-2', title:'Bấm Đặt hàng phải chờ 8 giây',
  brief:'Khách phàn nàn sau khi bấm Đặt hàng phải chờ rất lâu, nhiều người bấm lại và tạo đơn trùng. Trace của một request trên web-03:',
  logAsk:'Bấm vào một bước chiếm phần lớn thời gian của request.',
  logs:[
    '11:20:00 POST /order.php                              200  8240ms',
    '11:20:00   db: INSERT INTO orders ...                         14ms',
    '11:20:00   pdf: render invoice                              3100ms',
    '11:20:03   smtp: send mail to an@shop.example               4900ms',
    '11:20:08   db: UPDATE stock ...                               11ms'],
  logAnswer:[2,3],
  logHint:{0:'Đây là tổng thời gian. Hãy tìm bước chiếm phần lớn thời gian đó.',1:'Bước này chỉ mất 14 ms.',4:'Bước này chỉ mất 11 ms.'},
  logOk:'Đúng. Tạo PDF và gửi mail chiếm 8 trong hơn 8 giây. Hai việc này không cần xong trước khi trả lời khách.',
  codeAsk:'Bấm vào một dòng làm việc nặng mà khách không cần chờ kết quả.',
  code:`<?php
$orderId = createOrder($pdo, $userId, $cart);
$pdf = renderInvoicePdf($orderId);
sendMail($userEmail, 'Your invoice', $pdf);
updateStock($pdo, $cart);
header('Location: /thanks?order=' . $orderId);`,
  codeAnswer:[3,4],
  near:{2:'Tạo đơn là việc bắt buộc phải xong trước khi trả lời khách.',5:'Cập nhật tồn kho nhanh và cần làm ngay để không bán quá số lượng.'},
  codeOk:'Đúng. Request chỉ cần tạo đơn và trừ tồn kho. Hoá đơn PDF và email có thể làm sau, ngoài request.',
  patches:[
    {name:'Bỏ hẳn việc gửi hoá đơn',
     code:`$orderId = createOrder($pdo, $userId, $cart);
updateStock($pdo, $cart);
header('Location: /thanks?order=' . $orderId);`,
     out:[['40 ms',1],['1/20',1],['Không ai nhận được hoá đơn',0],['Không có hoá đơn nào để gửi lại',0]],
     verdict:'Request nhanh vì một chức năng đã bị xoá. Khách vẫn cần nhận hoá đơn.'},
    {name:'Đưa việc gửi hoá đơn vào hàng đợi cho worker xử lý', good:true,
     code:`$orderId = createOrder($pdo, $userId, $cart);
updateStock($pdo, $cart);
$stmt = $pdo->prepare(
    'INSERT INTO jobs (type, payload) VALUES (:t, :p)'
);
$stmt->execute([
    ':t' => 'send_invoice',
    ':p' => json_encode(['order_id' => $orderId]),
]);
header('Location: /thanks?order=' . $orderId);`,
     out:[['45 ms (trước: 8.240 ms)',1],['1/20',1],['Nhận được sau vài giây',1],['Job được thử lại, không mất hoá đơn',1]],
     verdict:'Request chỉ ghi một dòng vào bảng jobs. Một tiến trình worker riêng tạo PDF và gửi mail, lỗi thì thử lại được.'},
    {name:'Trả response trước bằng fastcgi_finish_request() rồi mới gửi',
     code:`header('Location: /thanks?order=' . $orderId);
fastcgi_finish_request();
$pdf = renderInvoicePdf($orderId);
sendMail($userEmail, 'Your invoice', $pdf);`,
     out:[['45 ms',1],['20/20, mỗi worker vẫn bận 8 giây sau khi đã trả lời',0],['Nhận được',1],['Mail lỗi là mất, không có cơ chế thử lại',0]],
     verdict:'Khách không còn phải chờ, nhưng worker PHP-FPM vẫn bị giữ 8 giây cho mỗi đơn. Ở 10 đơn/giây thì hết worker, và mail lỗi không được gửi lại.'}],
  replay:[['load','Thời gian khách chờ sau khi bấm Đặt hàng'],['load','Số worker PHP-FPM bận ở 10 đơn/giây'],['legit','Khách nhận được email hoá đơn'],['check','Máy chủ mail lỗi tạm thời trong 1 phút']],
  lesson:{title:'Việc nặng chạy trong request',points:[
    'Request chỉ nên làm những việc mà người dùng cần kết quả ngay.',
    'Gửi mail, tạo PDF, gọi dịch vụ chậm: đưa vào hàng đợi cho worker riêng.',
    'Hàng đợi cho phép thử lại khi lỗi, request thì không.',
    'fastcgi_finish_request() giấu được độ trễ với người dùng nhưng vẫn giữ worker.']}
});
