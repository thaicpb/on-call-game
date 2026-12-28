'use strict';
// Chế độ Hiệu năng. Sự cố trên máy file-01: phân trang bằng OFFSET lớn.
defineIncident({
  flow:{src:'user', dst:'db'},
  id:'offset', topic:'db', level:2, host:'file-01', sev:'SEV-3', title:'Càng về trang cuối danh sách càng chậm',
  brief:'Trang danh sách file tải nhanh ở các trang đầu nhưng rất chậm ở các trang cuối. Log của file-01:',
  logAsk:'Bấm vào một dòng cho thấy DB đọc nhiều dòng hơn hẳn số dòng trả về.',
  logs:[
    'GET /files.php?page=1      200     8ms  LIMIT 50 OFFSET 0         rows_examined=50',
    'GET /files.php?page=200    200    95ms  LIMIT 50 OFFSET 9950      rows_examined=10000',
    'GET /files.php?page=20000  200  2840ms  LIMIT 50 OFFSET 999950    rows_examined=1000000',
    'GET /files.php?page=40000  200  5710ms  LIMIT 50 OFFSET 1999950   rows_examined=2000000',
    'GET /files.php?page=3      200     9ms  LIMIT 50 OFFSET 100       rows_examined=150',
    'GET /download.php?id=88    200  1900ms  bytes=524288000           rows_examined=1'],
  logAnswer:[1,2,3],
  logHint:{4:'Request này chỉ đọc 150 dòng. Hãy tìm trang đọc hàng nghìn dòng trở lên.',5:'Request này chậm vì file nặng 500 MB, DB chỉ đọc 1 dòng.',0:'Trang đầu đọc đúng 50 dòng để trả về 50 dòng. Hãy xem các trang phía sau.'},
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
    {name:'Đổi OFFSET thành điều kiện id > :o',
     code:`$page = max(1, (int)($_GET['page'] ?? 1));
$offset = ($page - 1) * 50;
$stmt = $pdo->prepare('SELECT id, name, size FROM files WHERE id > :o ORDER BY id LIMIT 50');
$stmt->bindValue(':o', $offset, PDO::PARAM_INT);
$stmt->execute();
render($stmt->fetchAll());`,
     out:[['8 ms',1],['9 ms',1],['50 dòng',1],['File bị lặp giữa các trang, vì id có khoảng trống do file đã xoá',0]],
     verdict:'Nhanh thật, nhưng đoạn này coi số thứ tự dòng và id là một. File bị xoá để lại khoảng trống nên trang sau lặp lại file của trang trước.'},
    {name:'Lấy dòng sau id cuối của trang trước', good:true,
     code:`$after = max(0, (int)($_GET['after'] ?? 0));
$stmt = $pdo->prepare('SELECT id, name, size FROM files WHERE id > :a ORDER BY id LIMIT 50');
$stmt->bindValue(':a', $after, PDO::PARAM_INT);
$stmt->execute();
$rows = $stmt->fetchAll();
render($rows, $rows ? end($rows)['id'] : null);`,
     out:[['8 ms',1],['9 ms (trước: 5.710 ms)',1],['50 dòng',1],['Duyệt được hết bằng link Trang sau',1]],
     verdict:'Mốc là id thật của dòng cuối trang trước, nên không lặp cũng không sót. DB dùng khoá chính nhảy thẳng tới đó và chỉ đọc 50 dòng.'},
    {name:'Lấy id bằng subquery rồi JOIN lại',
     code:`$stmt = $pdo->prepare('SELECT f.id, f.name, f.size FROM files f
    JOIN (SELECT id FROM files ORDER BY id LIMIT 50 OFFSET :o) p ON p.id = f.id
    ORDER BY f.id');
$stmt->bindValue(':o', $offset, PDO::PARAM_INT);
$stmt->execute();
render($stmt->fetchAll());`,
     out:[['8 ms',1],['1.900 ms, đỡ hơn nhưng vẫn tăng theo số trang',0],['2.000.000 mục trong index',0],['Duyệt được hết, nhưng chậm dần',1]],
     verdict:'Subquery chỉ đọc index nên nhẹ hơn, nhưng DB vẫn phải đếm qua 2 triệu mục rồi bỏ. Độ chậm vẫn tăng theo số trang.'}],
  replay:[['load','Thời gian tải trang đầu tiên'],['load','Thời gian tải khi đi tới bản ghi thứ 2.000.000'],['check','Số dòng DB phải đọc cho một trang ở cuối danh sách'],['legit','Người dùng duyệt được toàn bộ 2 triệu file']],
  lesson:{title:'Phân trang bằng OFFSET lớn',points:[
    'OFFSET n buộc DB đọc rồi bỏ n dòng, nên trang càng sâu càng chậm.',
    'Phân trang theo khoá: WHERE id > id_cuối ORDER BY id LIMIT 50.',
    'Cần một cột sắp xếp duy nhất và ổn định, thường là khoá chính.',
    'Đánh đổi: không nhảy thẳng tới một số trang bất kỳ được, chỉ đi Trang sau và Trang trước.']}
});
