'use strict';
// Chế độ Hiệu năng. Sự cố trên máy batch-01: nạp cả bảng vào bộ nhớ khi xuất CSV.
defineIncident({
  flow:{src:'cron', dst:'file'},
  id:'memory', topic:'worker', level:1, host:'batch-01', sev:'SEV-3', title:'Job xuất CSV chết vì hết bộ nhớ',
  brief:'Job export.php chạy lúc 01:00 để xuất toàn bộ đơn hàng ra CSV. Đêm nay file kết quả rỗng. Log của batch-01:',
  logAsk:'Bấm vào dòng log nêu rõ vì sao job dừng.',
  logs:[
    '01:00:00 cron: start export.php',
    '01:00:41 export: memory_get_usage = 118 MB',
    '01:01:12 PHP Fatal error:  Allowed memory size of 134217728 bytes exhausted (tried to allocate 20480 bytes) in /app/batch/export.php on line 3',
    '01:01:12 cron: export.php exited with code 255',
    '01:01:12 export: 0 rows written to orders.csv'],
  logAnswer:[2],
  logHint:{1:'Bộ nhớ tăng dần là dấu hiệu báo trước. Dòng nêu rõ nguyên nhân nằm ngay bên dưới.',3:'Exit code 255 là hậu quả. Nguyên nhân nằm ở dòng phía trên.',4:'File rỗng là hậu quả cuối cùng.'},
  logOk:'Đúng. Job vượt giới hạn 128 MB (134.217.728 byte) ở dòng 3 của export.php, trước khi ghi được dòng CSV nào.',
  codeAsk:'Bấm vào dòng kéo toàn bộ kết quả về bộ nhớ cùng một lúc.',
  code:`<?php
$stmt = $pdo->query('SELECT * FROM orders');
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
$out = fopen('/var/export/orders.csv', 'w');
foreach ($rows as $row) {
    fputcsv($out, $row);
}
fclose($out);`,
  codeAnswer:[3],
  near:{2:'Hãy tìm dòng biến toàn bộ kết quả thành một mảng PHP.',5:'Vòng lặp chỉ duyệt mảng đã nằm sẵn trong bộ nhớ.'},
  codeOk:'Đúng. fetchAll() tạo một mảng chứa mọi dòng của bảng. Bộ nhớ cần dùng tăng theo số đơn hàng.',
  patches:[
    {name:'Đọc từng dòng bằng fetch()',
     code:`$stmt = $pdo->query('SELECT * FROM orders');
$out = fopen('/var/export/orders.csv', 'w');
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    fputcsv($out, $row);
    unset($row);
}
fclose($out);`,
     out:[['Fatal error: Allowed memory size exhausted',0],['Vượt 128 MB ngay ở query(), trước khi vào vòng lặp',0],['Fatal error',0],['0 dòng',0]],
     verdict:'Mặc định driver MySQL của PDO tải toàn bộ kết quả về PHP ngay khi query() chạy. fetch() từng dòng lúc đó chỉ là đọc từ bộ nhớ đã đầy.'},
    {name:'Đọc theo lô 10.000 dòng',
     code:`$out = fopen('/var/export/orders.csv', 'w');
for ($o = 0; ; $o += 10000) {
    $rows = $pdo->query("SELECT * FROM orders LIMIT 10000 OFFSET $o")
                ->fetchAll(PDO::FETCH_ASSOC);
    if (!$rows) break;
    foreach ($rows as $row) fputcsv($out, $row);
}
fclose($out);`,
     out:[['Chạy xong',1],['14 MB',1],['Chạy xong nhưng lâu gấp 4 lần, OFFSET càng lớn càng chậm',0],['Có đơn bị lặp, có đơn bị thiếu',0]],
     verdict:'Bộ nhớ ổn, nhưng không có ORDER BY thì DB không đảm bảo thứ tự giữa các lô, nên file có thể lặp hoặc thiếu đơn. OFFSET lớn còn làm job chậm dần.'},
    {name:'Tắt buffer rồi đọc từng dòng', good:true,
     code:`$pdo->setAttribute(PDO::MYSQL_ATTR_USE_BUFFERED_QUERY, false);
$stmt = $pdo->query('SELECT * FROM orders');
$out = fopen('/var/export/orders.csv', 'w');
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    fputcsv($out, $row);
}
fclose($out);`,
     out:[['Chạy xong',1],['9 MB, không đổi theo số dòng',1],['Chạy xong, vẫn 9 MB',1],['Đủ 2.000.000 dòng',1]],
     verdict:'Kết quả nằm lại ở phía DB và chảy về từng dòng, nên mỗi lúc chỉ có một dòng trong bộ nhớ của PHP.'}],
  replay:[['check','Chạy export với 2 triệu đơn, memory_limit 128M'],['load','Đỉnh bộ nhớ của tiến trình'],['check','Chạy lại khi bảng tăng lên 4 triệu đơn'],['legit','File CSV kết quả']],
  lesson:{title:'Nạp cả bảng vào bộ nhớ',points:[
    'fetchAll() trên bảng lớn làm bộ nhớ tăng theo số dòng.',
    'Xử lý theo luồng: đọc một dòng, ghi một dòng.',
    'Với MySQL cần tắt buffered query, nếu không driver vẫn tải hết kết quả về.',
    'Tăng memory_limit chỉ dời thời điểm job chết.']}
});
