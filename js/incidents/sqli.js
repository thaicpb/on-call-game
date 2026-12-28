'use strict';
// Sự cố trên máy web-01: Truy vấn bài viết chậm bất thường.
// Tham số 1: dữ liệu sự cố (log, code, 3 bản vá, replay, bài học).
// Tham số 2: bộ chấm cho cấp độ Nâng cao (đề bài, gợi ý, grade, lời giải mẫu).
defineIncident({
  flow:{src:'user', dst:'db'},
  id:'sqli', topic:'inject', level:1, host:'web-01', sev:'SEV-1', title:'Truy vấn bài viết chậm bất thường',
  brief:'Trang /articles.php vừa trả về hơn 18 nghìn dòng trong một request và DB đang quá tải. Access log của web-01:',
  logAsk:'Bấm vào dòng log cho thấy dấu hiệu tấn công.',
  logs:[
    '10:02:11 GET /articles.php?id=42                         200   12ms rows=1',
    '10:02:13 GET /articles.php?id=17                         200   11ms rows=1',
    '10:02:14 GET /articles.php?id=42%20OR%201=1              200  840ms rows=18234',
    '10:02:15 GET /articles.php?id=42%20UNION%20SELECT%20email,password%20FROM%20users--  200  95ms rows=5120',
    '10:02:16 GET /articles.php?id=8                          200   10ms rows=1',
    '10:02:18 GET /articles.php?id=999999                     200    9ms rows=0',
    '10:02:20 GET /articles.php?id=42&utm_source=union-news   200   13ms rows=1'],
  logAnswer:[2,3],
  logHint:{5:'Bài viết không tồn tại nên trả 0 dòng. Request này vô hại.',6:'Chữ "union" nằm trong tham số theo dõi quảng cáo, không đi vào câu SQL. Kết quả vẫn là 1 dòng.'},
  logOk:'Đúng. Tham số id chứa cú pháp SQL (OR 1=1, UNION SELECT). Đây là SQL injection.',
  codeAsk:'Bấm vào dòng code tạo ra lỗ hổng.',
  code:`<?php
$id = $_GET['id'];
$sql = "SELECT title, body FROM articles WHERE id = " . $id;
$rows = $pdo->query($sql)->fetchAll();
render($rows);`,
  codeAnswer:[3],
  near:{2:'Đọc input chưa phải là lỗi. Lỗi nằm ở cách input được đưa vào câu SQL.',4:'Dòng này chỉ chạy chuỗi SQL đã bị ghép sẵn. Hãy tìm nơi chuỗi đó được tạo ra.'},
  codeOk:'Đúng. Input của người dùng được nối thẳng vào chuỗi SQL nên kẻ tấn công thay đổi được cấu trúc câu truy vấn.',
  patches:[
    {name:'Escape id bằng addslashes()',
     code:`$id = addslashes(trim($_GET['id'] ?? ''));
if ($id === '') { http_response_code(400); exit; }
$sql = "SELECT title, body FROM articles WHERE id = " . $id;
$rows = $pdo->query($sql)->fetchAll();`,
     out:[['200, 1 dòng',1],['200, trả về 18.234 dòng',0],['200, lộ email và password của users',0],['200, 1 dòng',1]],
     verdict:'addslashes() chỉ thêm dấu \\ trước dấu nháy. Ở đây id nằm trong ngữ cảnh số, không có nháy bao quanh, nên "42 OR 1=1" đi qua nguyên vẹn.'},
    {name:'Truyền id qua tham số :id', good:true,
     code:`$stmt = $pdo->prepare('SELECT title, body FROM articles WHERE id = :id');
$stmt->execute([':id' => (int)($_GET['id'] ?? 0)]);
$rows = $stmt->fetchAll();`,
     out:[['200, 1 dòng',1],['200, chỉ trả về bài 42',1],['200, chỉ trả về bài 42',1],['200, 1 dòng',1]],
     verdict:'Câu SQL được gửi đi với chỗ trống :id, giá trị gửi riêng. Input không còn cách nào thay đổi cấu trúc truy vấn.'},
    {name:'Chuyển sang prepare() và execute()',
     code:`$id = $_GET['id'] ?? '';
$stmt = $pdo->prepare("SELECT title, body FROM articles WHERE id = " . $id);
$stmt->execute();
$rows = $stmt->fetchAll();`,
     out:[['200, 1 dòng',1],['200, trả về 18.234 dòng',0],['200, lộ email và password của users',0],['200, 1 dòng',1]],
     verdict:'Có gọi prepare() nhưng id vẫn được nối vào chuỗi SQL trước đó. prepare() chỉ có tác dụng khi giá trị đi qua tham số ràng buộc.'}],
  replay:[['legit','GET /articles.php?id=42'],['attack','GET /articles.php?id=42 OR 1=1'],['attack','GET /articles.php?id=42 UNION SELECT email,password FROM users--'],['legit','GET /articles.php?id=8']],
  lesson:{title:'SQL injection',points:[
    'Nguyên nhân: nối input vào chuỗi SQL, khiến dữ liệu được hiểu như mã lệnh.',
    'Cách sửa chuẩn: prepared statement với tham số ràng buộc.',
    'Validate kiểu dữ liệu ở biên (FILTER_VALIDATE_INT) để trả 400 sớm.',
    'addslashes() và blacklist từ khoá không phải là biện pháp phòng thủ.']}
}, {
  task:'Sửa articles.php để input không còn thay đổi được câu truy vấn. Trang vẫn phải trả về bài viết theo id.',
  hints:['PDO có prepare() và execute(): câu SQL dùng tham số như :id, còn giá trị được truyền riêng.',
         'id luôn là số nguyên. filter_input(INPUT_GET, \'id\', FILTER_VALIDATE_INT) trả false khi không hợp lệ; lúc đó trả 400 rồi exit.'],
  rows:[['200, 1 dòng','Lỗi, trang không còn trả về bài viết'],['Không thay đổi được truy vấn','200, trả về 18.234 dòng'],['Không thay đổi được truy vấn','200, lộ email và password của users'],['200, 1 dòng','Lỗi, trang không còn trả về bài viết']],
  grade(c){
    const why = [], notes = [];
    const prep = t(c, /->\s*prepare\s*\(/) && t(c, /->\s*execute\s*\(/) && t(c, /=\s*(:\w+|\?)/);
    const concat = t(c, /(SELECT|WHERE)[^;]*['"]\s*\.\s*\$/i) || t(c, /WHERE[^'";]*\$\w/i);
    const intSafe = t(c, /\(int\)|intval\s*\(|FILTER_VALIDATE_INT|ctype_digit\s*\(|is_numeric\s*\(/);
    const safe = intSafe || (prep && !concat);
    const keep = t(c, /SELECT\s+title/i) && t(c, /render\s*\(/) && (!t(c, /->\s*prepare\s*\(/) || t(c, /->\s*execute\s*\(/));
    if (!safe) why.push(t(c, /addslashes|str_replace|stripos|strpos|preg_replace/) ?
      'Escape hoặc lọc từ khoá không bảo vệ được ngữ cảnh số: "42 OR 1=1" không chứa ký tự nào bị lọc.' :
      'Input vẫn được đưa vào chuỗi SQL. Hãy dùng prepare() với tham số, hoặc kiểm tra id là số nguyên.');
    if (!keep) why.push('Trang phải vẫn truy vấn bài viết (SELECT title...) và gọi render(). Nếu dùng prepare() thì phải gọi execute().');
    if (safe && !prep) notes.push('Kiểm tra kiểu số đã chặn được lỗi này. Prepared statement vẫn nên là mặc định vì nó an toàn với mọi kiểu dữ liệu.');
    return {rows:[keep, safe, safe, keep], why, notes};
  },
  sol:`<?php
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if ($id === false || $id === null) {
    http_response_code(400);
    exit;
}
$stmt = $pdo->prepare('SELECT title, body FROM articles WHERE id = :id');
$stmt->execute([':id' => $id]);
$rows = $stmt->fetchAll();
render($rows);`
});
