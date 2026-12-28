'use strict';
// Chế độ Hiệu năng. Sự cố trên máy shop-01: query lọc theo cột không có index.
defineIncident({
  flow:{src:'user', dst:'db'},
  id:'noindex', topic:'db', level:1, host:'shop-01', sev:'SEV-1', title:'Tra cứu đơn theo email làm DB quá tải',
  brief:'Trang tra cứu đơn hàng theo email chạy rất chậm và kéo CPU của DB lên gần 100%. Slow query log của shop-01:',
  logAsk:'Bấm vào một dòng cho thấy DB phải quét toàn bảng.',
  logs:[
    '# Query_time: 3.812  Rows_sent: 3  Rows_examined: 2104551',
    'SELECT * FROM orders WHERE customer_email = \'an@shop.example\' ORDER BY created_at DESC;',
    'EXPLAIN: type=ALL  possible_keys=NULL  key=NULL  rows=2104551  Extra=Using where; Using filesort',
    '# Query_time: 0.002  Rows_sent: 1  Rows_examined: 1',
    'SELECT * FROM orders WHERE id = 5512;',
    '# Query_time: 0.950  Rows_sent: 50000  Rows_examined: 50000',
    'SELECT id, total FROM orders WHERE created_at >= \'2026-12-01\';'],
  logAnswer:[0,2],
  logHint:{5:'Query này đọc 50.000 dòng và trả về cả 50.000 dòng, không đọc thừa dòng nào.',6:'Query này dùng được index idx_created có sẵn. Hãy tìm dòng cho thấy DB đọc nhiều hơn hẳn số dòng trả về.',1:'Câu SQL này đúng cú pháp. Hãy xem DB đã phải đọc bao nhiêu dòng để trả về 3 dòng.',3:'Query này chỉ đọc 1 dòng để trả về 1 dòng. Đó là mức lý tưởng.',4:'Query này tìm theo khoá chính nên chỉ đọc 1 dòng.'},
  logOk:'Đúng. DB đọc hơn 2,1 triệu dòng để trả về 3 dòng. EXPLAIN cho thấy type=ALL và key=NULL, tức là không dùng được index nào.',
  codeAsk:'Bấm vào dòng định nghĩa cột đang bị lọc mà không có index.',
  code:`CREATE TABLE orders (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  customer_email VARCHAR(190) NOT NULL,
  total INT NOT NULL,
  created_at DATETIME NOT NULL,
  KEY idx_created (created_at)
);
-- orders.php
$stmt = $pdo->prepare('SELECT * FROM orders WHERE customer_email = :e ORDER BY created_at DESC');`,
  codeAnswer:[3],
  near:{6:'Index này chỉ giúp khi lọc hoặc sắp xếp toàn bảng theo created_at. Query đang lọc theo một cột khác.',9:'Câu query viết đúng. Thứ còn thiếu nằm ở cấu trúc bảng.'},
  codeOk:'Đúng. Query lọc theo customer_email nhưng bảng không có index nào bắt đầu bằng cột này, nên DB phải đọc từng dòng rồi mới sắp xếp.',
  patches:[
    {name:'Thêm index (created_at, customer_email)',
     code:`ALTER TABLE orders
  ADD INDEX idx_created_email (created_at, customer_email);`,
     out:[['type=index, rows=2.104.551, vẫn duyệt toàn bộ',0],['p95 1.450 ms',0],['CPU 93%',0],['Đúng 3 đơn, mới nhất trước',1]],
     verdict:'Index sắp theo created_at trước, nên các dòng của một email nằm rải khắp index và DB phải duyệt hết. Cột so sánh bằng phải đứng đầu.'},
    {name:'Thêm index (customer_email, created_at)', good:true,
     code:`ALTER TABLE orders
  ADD INDEX idx_email_created (customer_email, created_at);`,
     out:[['type=ref, key=idx_email_created, rows=3',1],['p95 6 ms (trước: 3.812 ms)',1],['CPU 9%',1],['Đúng 3 đơn, mới nhất trước',1]],
     verdict:'Cột lọc đứng đầu nên DB nhảy thẳng tới các dòng của email đó. Cột thứ hai giữ sẵn thứ tự theo created_at nên không cần sắp xếp lại.'},
    {name:'Buộc DB dùng index idx_created có sẵn',
     code:`SELECT * FROM orders FORCE INDEX (idx_created)
WHERE customer_email = :e ORDER BY created_at DESC;`,
     out:[['type=index, rows=2.104.551, vẫn duyệt toàn bộ',0],['p95 6.400 ms, chậm hơn trước',0],['CPU 98%',0],['Đúng 3 đơn, mới nhất trước',1]],
     verdict:'idx_created chỉ giúp bỏ bước sắp xếp. DB vẫn đi qua từng dòng để so email, lại phải nhảy từ index về bảng cho mỗi dòng nên còn chậm hơn.'}],
  replay:[['check','EXPLAIN của query tìm theo email'],['load','p95 của trang tra cứu ở 50 request/giây'],['check','CPU của DB'],['legit','Kết quả trả về']],
  lesson:{title:'Thiếu index',points:[
    'So sánh Rows_examined với Rows_sent: chênh lệch lớn là dấu hiệu thiếu index.',
    'EXPLAIN có type=ALL và key=NULL nghĩa là quét toàn bảng.',
    'Index kết hợp: cột so sánh bằng đặt trước, cột sắp xếp đặt sau.',
    'Mỗi index làm thao tác ghi chậm hơn một chút, nên chỉ thêm index cho query thật sự cần.']}
});
