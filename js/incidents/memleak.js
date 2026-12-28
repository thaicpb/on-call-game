'use strict';
// Kịch bản Quá tải. Ý nghĩa các trường: xem đầu file js/overload.js.
defineIncident({
  id:'memleak', topic:'release', level:2, kind:'sim', host:'batch-01', label:'mem-leak', sev:'SEV-1',
  title:'Các máy web lần lượt biến mất',
  brief:'Traffic ổn định quanh 350 request/giây, hệ thống có 5 máy web và chạy bình thường. Hãy theo dõi bảng giám sát, đặc biệt là số máy web, và phản ứng khi có bất thường.',
  nodes:5, dbCap:600, budget:100, ticks:60, target:75,
  traffic:() => 350,
  events:[{t:0, key:'start'}, {t:5, key:'deploy', set:{leak:true}}],
  eventText:{start:'Ca trực bắt đầu. Mọi số liệu trong ngưỡng bình thường.', deploy:'CI/CD: bản v3.1 vừa được triển khai lên production.', oom:'Kernel: một máy web bị OOM killer dừng vì hết bộ nhớ.'},
  useful:['rollback'],
  hint:'Hãy nhìn ô Máy web: con số đang giảm dần. Nhật ký cho biết vì sao các máy chết và điều gì đã thay đổi ngay trước đó.',
  verdict:'Bản v3.1 bị rò rỉ bộ nhớ, nên cứ vài nhịp lại có một máy web bị dừng vì hết bộ nhớ. Thêm máy chỉ mua thêm thời gian vì máy mới cũng chạy bản lỗi và sẽ chết theo. Rollback dừng được việc rò rỉ, và các máy đã chết khởi động lại với bản cũ.',
  lesson:{title:'Rò rỉ bộ nhớ sau một bản deploy',points:[
    'Sức chứa giảm dần theo thời gian là dấu hiệu khác với một cú tăng tải.',
    'Máy lần lượt chết vì hết bộ nhớ ngay sau một bản deploy: nghi bản đó trước.',
    'Thêm máy cho một bản bị rò rỉ chỉ làm chậm ngày sập.',
    'Theo dõi bộ nhớ theo thời gian sau mỗi lần deploy, không chỉ CPU và tỉ lệ lỗi.']}
});
translateIncident('en', 'memleak', {
  title:'Web nodes disappear one by one',
  brief:'Traffic is steady at about 350 requests per second. The system has 5 web nodes and is running normally. Watch the dashboard, especially the number of web nodes, and react when something looks wrong.',
  eventText:{start:'The shift begins. All metrics are within normal range.', deploy:'CI/CD: version v3.1 was just deployed to production.', oom:'Kernel: a web node was stopped by the OOM killer after running out of memory.'},
  hint:'Look at the Web nodes tile: the number keeps going down. The event log tells you why nodes are dying and what changed right before.',
  verdict:'Version v3.1 leaks memory, so every few ticks another web node is killed for running out of memory. Adding nodes only buys time, because new nodes run the same broken version and die too. Rolling back stops the leak, and the dead nodes come back up on the old version.',
  lesson:{title:'A memory leak after a deploy',points:[
    'Capacity that shrinks over time is a different signal from a spike in load.',
    'Nodes dying of memory exhaustion right after a deploy: suspect that deploy first.',
    'Adding nodes to a leaking version only postpones the outage.',
    'Track memory over time after each deploy, not just CPU and error rate.']}
});
translateIncident('ja', 'memleak', {
  title:'Webサーバーが1台ずつ消えていく',
  brief:'トラフィックは約350 リクエスト/秒で安定しており、Webサーバーは5台で正常に動作しています。ダッシュボード、特にWebサーバーの台数を監視し、異常があれば対応してください。',
  eventText:{start:'当番開始。すべてのメトリクスは正常範囲です。', deploy:'CI/CD: バージョン v3.1 が本番にデプロイされました。', oom:'カーネル: Webサーバー1台がメモリ不足でOOM killerに停止されました。'},
  hint:'「Webサーバー」のタイルを見てください。台数が減り続けています。なぜサーバーが落ちているのか、直前に何が変わったのかはイベントログに出ています。',
  verdict:'v3.1 にはメモリリークがあり、数ティックごとにWebサーバーがメモリ不足で停止されます。サーバーを追加しても、同じ不具合のあるバージョンが動くため、やがて同じように落ち、時間稼ぎにしかなりません。ロールバックすればリークが止まり、落ちたサーバーも旧バージョンで起動し直します。',
  lesson:{title:'デプロイ後のメモリリーク',points:[
    '時間とともに処理能力が減っていくのは、負荷の急増とは別の兆候です。',
    'デプロイ直後にメモリ不足でサーバーが次々と落ちたら、まずそのデプロイを疑います。',
    'リークのあるバージョンにサーバーを足しても、障害を先送りするだけです。',
    'デプロイ後はCPUやエラー率だけでなく、メモリの推移も監視します。']}
});
