'use strict';
// Chế độ Hiệu năng. Sự cố trên máy web-02: khoá file session làm các request song song phải xếp hàng.
defineIncident({
  flow:{src:'user', dst:'session', stop:[2]},
  id:'sesslock', topic:'worker', level:3, host:'web-02', sev:'SEV-3', title:'Dashboard hiện lần lượt từng ô',
  brief:'Dashboard gọi 3 API song song cho 3 ô số liệu, nhưng người dùng thấy các ô hiện lần lượt, mất 6 giây mới đủ. Log của web-02:',
  logAsk:'Bấm vào một dòng cho thấy request phải chờ trước khi được chạy.',
  logs:[
    '10:15:00.000 user=2001 GET /api/widget.php?name=sales    start',
    '10:15:00.002 user=2001 GET /api/widget.php?name=orders   start (waiting for session lock)',
    '10:15:00.003 user=2001 GET /api/widget.php?name=visits   start (waiting for session lock)',
    '10:15:02.010 user=2001 GET /api/widget.php?name=sales    200  2010ms',
    '10:15:04.021 user=2001 GET /api/widget.php?name=orders   200  4019ms',
    '10:15:06.030 user=2001 GET /api/widget.php?name=visits   200  6027ms'],
  logAnswer:[1,2],
  logHint:{0:'Request đầu tiên được chạy ngay. Hãy tìm request bắt đầu cùng lúc nhưng phải chờ.',3:'2 giây của request đầu là thời gian tính toán thật.',4:'4 giây này gồm 2 giây chờ. Dòng nào cho biết nó chờ cái gì?',5:'6 giây này gồm 4 giây chờ. Dòng nào cho biết nó chờ cái gì?'},
  logOk:'Đúng. Ba request tới gần như cùng lúc nhưng chạy nối đuôi nhau, vì mỗi request phải chờ khoá session của cùng một người dùng.',
  codeAsk:'Bấm vào dòng giữ khoá session suốt thời gian làm việc nặng.',
  code:`<?php
session_start();
if (!isset($_SESSION['user_id'])) { http_response_code(401); exit; }
$userId = $_SESSION['user_id'];
$data = buildWidget($pdo, $userId, $_GET['name'] ?? '');   // takes about 2 seconds
echo json_encode($data);`,
  codeAnswer:[2],
  near:{5:'Hàm này chậm thật, nhưng 3 request song song lẽ ra vẫn xong sau 2 giây. Thứ gì khiến chúng phải xếp hàng?',3:'Kiểm tra đăng nhập là cần thiết. Hãy xem session được mở như thế nào.'},
  codeOk:'Đúng. Với session lưu bằng file, session_start() khoá file session cho tới khi script kết thúc. Request khác của cùng người dùng phải chờ khoá đó.',
  patches:[
    {name:'Mở session với read_and_close', good:true,
     code:`session_start(['read_and_close' => true]);
if (!isset($_SESSION['user_id'])) { http_response_code(401); exit; }
$userId = $_SESSION['user_id'];
$data = buildWidget($pdo, $userId, $_GET['name'] ?? '');`,
     out:[['Chạy song song, mỗi request 2 giây',1],['2,0 giây (trước: 6,0 giây)',1],['401 Unauthorized',1],['Chỉ xem được số liệu của chính mình',1]],
     verdict:'API này chỉ đọc session, không ghi. Đọc xong nhả khoá ngay thì các request của cùng một người chạy song song được.'},
    {name:'Mở session với lazy_write',
     code:`session_start(['lazy_write' => true]);
if (!isset($_SESSION['user_id'])) { http_response_code(401); exit; }
$userId = $_SESSION['user_id'];
$data = buildWidget($pdo, $userId, $_GET['name'] ?? '');`,
     out:[['Vẫn chạy lần lượt, chờ khoá session',0],['6,0 giây',0],['401 Unauthorized',1],['Chỉ xem được số liệu của chính mình',1]],
     verdict:'lazy_write chỉ bỏ bước ghi khi dữ liệu không đổi, và vốn đã bật mặc định. Khoá vẫn được giữ từ session_start() tới cuối script.'},
    {name:'Đóng session bằng session_write_close()',
     code:`session_start();
if (!isset($_SESSION['user_id'])) { http_response_code(401); exit; }
$data = buildWidget($pdo, $_SESSION['user_id'], $_GET['name'] ?? '');
session_write_close();
echo json_encode($data);`,
     out:[['Vẫn chạy lần lượt, chờ khoá session',0],['6,0 giây',0],['401 Unauthorized',1],['Chỉ xem được số liệu của chính mình',1]],
     verdict:'Đúng hàm nhưng sai chỗ: khoá chỉ được nhả sau khi buildWidget() đã chạy xong 2 giây. Lệnh này phải đứng trước phần việc nặng.'}],
  replay:[['load','3 ô số liệu của cùng một người dùng, gọi song song'],['load','Thời gian tới khi dashboard hiện đủ'],['legit','Người chưa đăng nhập gọi API'],['legit','Phạm vi dữ liệu người dùng xem được']],
  lesson:{title:'Khoá session trong PHP',points:[
    'Session lưu bằng file bị khoá từ session_start() tới khi script kết thúc hoặc gọi session_write_close().',
    'Các request song song của cùng một người dùng vì thế chạy nối đuôi nhau.',
    'Request chỉ đọc session: dùng session_start([\'read_and_close\' => true]).',
    'Request có ghi session: ghi xong thì gọi session_write_close() trước khi làm việc nặng.']}
});
