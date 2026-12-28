'use strict';
// Sự cố trên máy batch-01: Batch import đêm dừng giữa chừng.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Tham số 2: bộ chấm cho cấp độ Nâng cao (đề bài, gợi ý, grade, lời giải mẫu).
defineIncident({
  flow:{src:'cron', dst:'db'},
  id:'batch', topic:'logic', level:1, host:'batch-01', sev:'SEV-3', title:'Batch import đêm dừng giữa chừng',
  brief:'Job import.php chạy lúc 02:00 chỉ nhập được 1 trên 3 dòng rồi dừng. Log của batch-01:',
  logAsk:'Bấm vào dòng log là nguyên nhân gốc (không phải triệu chứng).',
  logs:[
    '02:00:01 cron: start import.php (3 rows)',
    '02:00:01 import: row 0 saved',
    '02:00:01 PHP Notice:  Undefined index: enterprise in /app/batch/import.php on line 4',
    '02:00:01 PHP Fatal error:  Uncaught Error: Call to a member function getPrice() on null in /app/batch/import.php:5',
    '02:00:01 cron: import.php exited with code 255',
    '02:05:00 cron: start cleanup.php',
    '02:05:01 PHP Deprecated:  Array and string offset access syntax with curly braces is deprecated in /app/batch/cleanup.php on line 12'],
  logAnswer:[2],
  logHint:{6:'Cảnh báo này thuộc job cleanup.php, chạy sau và không liên quan tới import.php.',3:'Fatal error là triệu chứng. Hãy xem dòng ngay trước nó: vì sao biến lại là null?',4:'Exit code 255 là hậu quả cuối cùng. Nguyên nhân nằm ở phía trên.'},
  logOk:'Đúng. Ở PHP 7.4, đọc một key không tồn tại chỉ sinh Notice và trả về null. Null đó gây ra Fatal error ở dòng kế tiếp.',
  codeAsk:'Bấm vào dòng code cần sửa.',
  code:`<?php
foreach ($rows as $i => $row) {
    $email = trim($row['email']);
    $plan  = $plans[$row['plan']];
    $price = $plan->getPrice();
    save($email, $price);
}
exit(0);`,
  codeAnswer:[4],
  near:{5:'Dòng này là nơi chương trình chết, nhưng giá trị null đến từ dòng phía trên.',8:'exit(0) cũng cần xem lại, nhưng trước hết hãy tìm nơi sinh ra giá trị null.'},
  codeOk:'Đúng. Giá trị plan trong dữ liệu đầu vào không được kiểm tra trước khi dùng làm key của mảng.',
  patches:[
    {name:'Bỏ qua dòng có plan lạ và đếm lỗi', good:true,
     code:`// before the loop: $failed = 0;
if (!isset($plans[$row['plan']])) {
    error_log("import: row {$i} unknown plan '{$row['plan']}'");
    $failed++;
    continue;
}
$plan = $plans[$row['plan']];
// end of file: exit($failed > 0 ? 1 : 0);`,
     out:[['Đã lưu',1],['Bỏ qua, log ghi rõ số dòng và giá trị plan',1],['Đã lưu',1],['Exit 1, cron báo có dòng lỗi cần xem',1]],
     verdict:'Dòng xấu được ghi log đủ để chẩn đoán, các dòng còn lại vẫn nhập, và exit code phản ánh đúng kết quả.'},
    {name:'Dùng gói basic khi không tìm thấy plan',
     code:`$plan = $plans[$row['plan']] ?? null;
if ($plan === null) {
    error_log("import: row {$i} has no plan, using basic");
    $plan = $plans['basic'];
}
$price = $plan->getPrice();
save($email, $price);`,
     out:[['Đã lưu',1],['Lưu với giá gói basic, khách enterprise bị tính sai tiền',0],['Đã lưu',1],['Exit 0, không ai biết có dòng sai',0]],
     verdict:'Job chạy hết nhưng ghi dữ liệu sai vào DB và vẫn báo thành công. Giá trị mặc định cho dữ liệu tiền bạc nguy hiểm hơn việc dừng lại.'},
    {name:'Bọc vòng lặp bằng try/catch và ghi log',
     code:`try {
    foreach ($rows as $i => $row) {
        $price = $plans[$row['plan']]->getPrice();
        save(trim($row['email']), $price);
    }
} catch (Throwable $e) {
    error_log('import failed: ' . $e->getMessage());
    exit(1);
}`,
     out:[['Đã lưu',1],['Log chỉ có "getPrice() on null", không rõ dòng nào',0],['Không được nhập vì vòng lặp đã thoát',0],['Exit 1',1]],
     verdict:'try/catch nằm ngoài vòng lặp nên một dòng xấu vẫn làm dừng cả lô. Kết quả gần như y hệt lúc sự cố, chỉ khác câu chữ trong log.'}],
  replay:[['legit','Dòng 0: plan=basic'],['bad','Dòng 1: plan=enterprise (không có trong $plans)'],['legit','Dòng 2: plan=pro'],['check','Exit code trả về cho cron']],
  lesson:{title:'Undefined index và exit code của batch',points:[
    'PHP 7.4: key không tồn tại chỉ sinh Notice và trả null, lỗi thật nổ ra ở chỗ khác.',
    'Kiểm tra bằng isset() hoặc ?? trước khi dùng dữ liệu bên ngoài làm key.',
    'Log phải đủ để chẩn đoán: dòng nào, giá trị gì.',
    'Batch phải trả exit code khác 0 khi có lỗi. Không dùng @ hay catch rỗng để che lỗi.']}
}, {
  task:'Sửa import.php: dòng có plan không hợp lệ phải được ghi log và bỏ qua, các dòng còn lại vẫn được nhập, và exit code phải khác 0 khi có dòng lỗi.',
  hints:['Kiểm tra key trước khi dùng: isset($plans[$key]). Không hợp lệ thì error_log() kèm số dòng và giá trị, rồi continue.',
         'Đếm số dòng lỗi vào một biến, cuối file gọi exit($failed > 0 ? 1 : 0).'],
  rows:[['Đã lưu','Không được lưu'],['Bỏ qua, log ghi rõ dòng lỗi','Job dừng, hoặc dòng lỗi bị bỏ qua mà không có log'],['Đã lưu','Không được nhập'],['Exit code khác 0, cron báo có lỗi','Exit code không phản ánh đúng kết quả']],
  grade(c){
    const why = [], notes = [];
    const sup = t(c, /@\s*\$plans/), emptyCatch = t(c, /catch\s*\([^)]*\)\s*\{\s*\}/);
    const guard = (t(c, /isset\s*\(\s*\$plans\s*\[/) || t(c, /array_key_exists\s*\(/) || t(c, /\$plans\s*\[[^\]]*\]\s*\?\?/)) && t(c, /\bcontinue\s*;/) && !sup;
    const logged = t(c, /error_log\s*\(|STDERR|syslog\s*\(/);
    const exitOk = t(c, /exit\s*\(\s*[^)0\s]/), keep = t(c, /save\s*\(/);
    if (sup) why.push('Toán tử @ chỉ ẩn Notice. $plan vẫn là null và job vẫn chết ở dòng kế tiếp.');
    if (emptyCatch) why.push('catch rỗng nuốt mất lỗi: không có log và các dòng sau không được nhập.');
    if (!guard && !sup) why.push('Chưa kiểm tra plan có tồn tại trong $plans trước khi dùng (isset hoặc ??), hoặc chưa continue sang dòng kế tiếp.');
    if (guard && !logged) why.push('Dòng lỗi bị bỏ qua nhưng không có log. Người trực không biết dòng nào hỏng và vì sao.');
    if (!exitOk) why.push('exit(0) báo thành công cả khi có dòng lỗi. Exit code phải khác 0 trong trường hợp đó.');
    if (!keep) why.push('Các dòng hợp lệ phải vẫn được gọi save().');
    return {rows:[keep, guard && logged, guard && keep && !emptyCatch, exitOk], why, notes};
  },
  sol:`<?php
$failed = 0;
foreach ($rows as $i => $row) {
    $email = trim($row['email'] ?? '');
    $planKey = $row['plan'] ?? '';
    if (!isset($plans[$planKey])) {
        error_log("import: row {$i} unknown plan '{$planKey}', skipped");
        $failed++;
        continue;
    }
    $price = $plans[$planKey]->getPrice();
    save($email, $price);
}
exit($failed > 0 ? 1 : 0);`
});
