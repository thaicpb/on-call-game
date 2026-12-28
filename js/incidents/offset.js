'use strict';
// Chế độ Hiệu năng. Sự cố trên máy file-01: phân trang bằng OFFSET lớn.
defineIncident({
  id:'offset', topic:'db', level:2, host:'file-01', sev:'SEV-3', title:'Càng về trang cuối danh sách càng chậm',
  brief:'Trang danh sách file tải nhanh ở các trang đầu nhưng rất chậm ở các trang cuối. Log của file-01:',
  logAsk:'Bấm vào một dòng cho thấy DB đọc nhiều dòng hơn hẳn số dòng trả về.',
  logs:[
    'GET /files.php?page=1      200     8ms  LIMIT 50 OFFSET 0         rows_examined=50',
    'GET /files.php?page=200    200    95ms  LIMIT 50 OFFSET 9950      rows_examined=10000',
    'GET /files.php?page=20000  200  2840ms  LIMIT 50 OFFSET 999950    rows_examined=1000000',
    'GET /files.php?page=40000  200  5710ms  LIMIT 50 OFFSET 1999950   rows_examined=2000000'],
  logAnswer:[1,2,3],
  logHint:{0:'Trang đầu đọc đúng 50 dòng để trả về 50 dòng. Hãy xem các trang phía sau.'},
  logOk:'Đúng. Mỗi trang chỉ trả về 50 dòng, nhưng DB phải đọc và bỏ qua toàn bộ các dòng đứng trước OFFSET.',
  codeAsk:'Bấm vào dòng chứa câu query khiến DB phải đọc rồi bỏ các dòng đứng trước.',
  code:`<?php
$page = max(1, (int)($_GET['page'] ?? 1));
$offset = ($page - 1) * 50;
$stmt = $pdo->prepare('SELECT id, name, size FROM files ORDER BY id LIMIT 50 OFFSET :o');
$stmt->bindValue(':o', $offset, PDO::PARAM_INT);
$stmt->execute();
render($stmt->fetchAll());`,
  codeAnswer:[4],
  near:{3:'Phép tính offset đúng. Vấn đề là DB phải làm gì khi OFFSET lớn.',2:'Ép kiểu và chặn dưới cho số trang là đúng.'},
  codeOk:'Đúng. Với OFFSET, DB không nhảy được tới vị trí cần lấy. Nó duyệt từ đầu và bỏ đi từng dòng cho tới khi đủ số dòng cần bỏ qua.',
  patches:[
    {name:'Chặn không cho xem quá trang 100',
     code:`$page = min(100, max(1, (int)($_GET['page'] ?? 1)));`,
     out:[['8 ms',1],['Không tới được, bị chặn ở trang 100',0],['5.000 dòng ở trang 100',1],['Chỉ xem được 5.000 file đầu tiên',0]],
     verdict:'Trang chậm biến mất vì người dùng không còn tới được đó. Gần 2 triệu file phía sau không xem được nữa.'},
    {name:'Phân trang theo khoá: lấy các dòng đứng sau id cuối của trang trước', good:true,
     code:`$after = max(0, (int)($_GET['after'] ?? 0));
$stmt = $pdo->prepare(
    'SELECT id, name, size FROM files WHERE id > :a ORDER BY id LIMIT 50'
);
$stmt->bindValue(':a', $after, PDO::PARAM_INT);
$stmt->execute();
$rows = $stmt->fetchAll();
$next = $rows ? end($rows)['id'] : null;   // last id, used by the Next link
render($rows, $next);`,
     out:[['8 ms',1],['9 ms (trước: 5.710 ms)',1],['50 dòng',1],['Duyệt được hết bằng link Trang sau',1]],
     verdict:'Điều kiện id > :a dùng khoá chính để nhảy thẳng tới vị trí cần lấy, nên trang nào cũng chỉ đọc 50 dòng.'},
    {name:'Thêm index cho cột name',
     code:`ALTER TABLE files ADD INDEX idx_name (name);`,
     out:[['8 ms',1],['5.700 ms',0],['2.000.000 dòng',0],['Duyệt được hết, nhưng rất chậm',1]],
     verdict:'Query sắp xếp theo id và đã dùng khoá chính. Index trên name không liên quan, và index nào cũng không giúp DB bỏ qua các dòng của OFFSET.'}],
  replay:[['load','Thời gian tải trang đầu tiên'],['load','Thời gian tải khi đi tới bản ghi thứ 2.000.000'],['check','Số dòng DB phải đọc cho một trang ở cuối danh sách'],['legit','Người dùng duyệt được toàn bộ 2 triệu file']],
  lesson:{title:'Phân trang bằng OFFSET lớn',points:[
    'OFFSET n buộc DB đọc rồi bỏ n dòng, nên trang càng sâu càng chậm.',
    'Phân trang theo khoá: WHERE id > id_cuối ORDER BY id LIMIT 50.',
    'Cần một cột sắp xếp duy nhất và ổn định, thường là khoá chính.',
    'Đánh đổi: không nhảy thẳng tới một số trang bất kỳ được, chỉ đi Trang sau và Trang trước.']}
});
