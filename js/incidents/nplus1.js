'use strict';
// Chế độ Hiệu năng. Sự cố trên máy web-01: N+1 query ở trang danh sách đơn hàng.
defineIncident({
  id:'nplus1', topic:'db', level:1, host:'web-01', sev:'SEV-2', title:'Trang danh sách đơn hàng tải mất 4 giây',
  brief:'Trang /orders.php tải rất chậm và DB luôn ở mức CPU cao. Trace của một request trên web-01:',
  logAsk:'Bấm vào một dòng cho thấy vì sao request này chậm.',
  logs:[
    '09:00:01 GET /orders.php                                        200  4120ms  queries=501',
    '09:00:01   SELECT * FROM orders ORDER BY id DESC LIMIT 500             12ms',
    '09:00:01   SELECT name FROM customers WHERE id = 8812                   7ms',
    '09:00:01   SELECT name FROM customers WHERE id = 8813                   8ms',
    '09:00:01   ... 498 more queries: SELECT name FROM customers WHERE id = ?'],
  logAnswer:[0,2,3,4],
  logHint:{1:'Query này chỉ mất 12 ms và chạy đúng một lần. Hãy nhìn số lượng query của cả request.'},
  logOk:'Đúng. Một request chạy 501 query: 1 query lấy danh sách và 500 query lấy tên khách cho từng đơn. Đây là N+1 query.',
  codeAsk:'Bấm vào một dòng gọi tới DB bên trong vòng lặp.',
  code:`<?php
$orders = $pdo->query('SELECT * FROM orders ORDER BY id DESC LIMIT 500')->fetchAll();
foreach ($orders as &$o) {
    $stmt = $pdo->prepare('SELECT name FROM customers WHERE id = :id');
    $stmt->execute([':id' => $o['customer_id']]);
    $o['customer'] = $stmt->fetchColumn();
}
unset($o);
render($orders);`,
  codeAnswer:[4,5],
  near:{2:'Query này chạy đúng một lần. Vấn đề nằm ở thứ chạy lặp lại.',3:'Vòng lặp tự nó không chậm. Hãy xem trong vòng lặp có gì gọi tới DB.'},
  codeOk:'Đúng. Mỗi vòng lặp chạy thêm một query, nên số query tăng theo số đơn hàng. Mỗi query đều tốn một lượt đi về tới DB.',
  patches:[
    {name:'Giảm LIMIT xuống 50',
     code:`$orders = $pdo->query('SELECT * FROM orders ORDER BY id DESC LIMIT 50')->fetchAll();`,
     out:[['51 query, vẫn là N+1',0],['p95 430 ms (trước: 4.120 ms)',1],['Chỉ còn 50 đơn, thiếu 450 đơn',0],['CPU 35%',1]],
     verdict:'Trang nhanh hơn vì hiển thị ít dữ liệu hơn, không phải vì hết lỗi. Mẫu N+1 vẫn còn và chức năng đã bị cắt bớt.'},
    {name:'JOIN để lấy tên khách trong cùng một query', good:true,
     code:`$sql = 'SELECT o.*, c.name AS customer
        FROM orders o
        JOIN customers c ON c.id = o.customer_id
        ORDER BY o.id DESC LIMIT 500';
$orders = $pdo->query($sql)->fetchAll();
render($orders);`,
     out:[['1 query',1],['p95 45 ms (trước: 4.120 ms)',1],['Đủ 500 đơn kèm tên khách',1],['CPU 12% (trước: 88%)',1]],
     verdict:'DB ghép hai bảng trong một lượt, số query không còn phụ thuộc vào số đơn hàng.'},
    {name:'Nhớ tên khách đã tra vào một mảng theo id',
     code:`static $names = [];
$id = $o['customer_id'];
if (!isset($names[$id])) {
    $stmt->execute([':id' => $id]);
    $names[$id] = $stmt->fetchColumn();
}
$o['customer'] = $names[$id];`,
     out:[['483 query, vì hầu hết đơn thuộc về khách khác nhau',0],['p95 3.950 ms',0],['Đủ 500 đơn kèm tên khách',1],['CPU 85%',0]],
     verdict:'Cách này chỉ bớt được query khi cùng một khách xuất hiện nhiều lần. Với 500 đơn của 483 khách thì gần như không đổi.'}],
  replay:[['load','Số query cho một lần tải /orders.php'],['load','p95 thời gian phản hồi ở 200 request/giây'],['legit','Trang hiển thị đủ 500 đơn kèm tên khách'],['check','CPU của DB']],
  lesson:{title:'N+1 query',points:[
    'Dấu hiệu: số query của một request tăng theo số dòng hiển thị.',
    'Lấy dữ liệu liên quan bằng JOIN, hoặc gom id rồi query một lần với WHERE id IN (...).',
    'Đo bằng số query mỗi request, không chỉ bằng thời gian của từng query.',
    'Giảm lượng dữ liệu hiển thị không sửa được mẫu N+1.']}
});
