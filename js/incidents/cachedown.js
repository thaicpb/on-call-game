'use strict';
// Kịch bản Quá tải. Ý nghĩa các trường: xem đầu file js/overload.js.
defineIncident({
  id:'cachedown', topic:'infra', level:2, kind:'sim', host:'batch-01', label:'cache-down', sev:'SEV-1',
  title:'Cụm cache sập giữa giờ cao điểm',
  brief:'Traffic ổn định quanh 800 request/giây. Hệ thống có 9 máy web, DB chịu được 600 query/giây và đang được cache che phần lớn tải. Hãy theo dõi bảng giám sát và phản ứng khi có bất thường.',
  nodes:9, dbCap:600, budget:100, ticks:60, target:80, initFlags:{cache:true},
  traffic:() => 800,
  events:[{t:0, key:'start'}, {t:6, key:'down', set:{cacheDown:true}}],
  eventText:{start:'Ca trực bắt đầu. Cache đang phục vụ khoảng 60% lượt đọc.', down:'Cache: mất kết nối tới toàn bộ node của cụm cache. Mọi lượt đọc đang đi thẳng xuống DB.'},
  useful:['recache', 'shed', 'limit', 'replica'],
  hint:'Tầng web vẫn ổn, chỉ có CPU của DB vọt lên trong khi traffic không đổi. Nhật ký cho biết thứ gì vừa biến mất.',
  verdict:'Cache sập nên toàn bộ 800 request/giây dồn xuống một DB chỉ chịu được 600. Khởi động lại cụm cache là cách xử lý tận gốc nhưng mất vài nhịp; trong lúc chờ, tắt tính năng phụ hoặc rate limit giữ cho DB không nghẽn. Thêm máy web không giúp gì vì nút thắt nằm ở DB.',
  lesson:{title:'Khi lớp cache biến mất',points:[
    'Hệ thống dựa vào cache thường không chịu nổi tải thật khi cache sập.',
    'Trong lúc khôi phục cache, giảm tải xuống DB bằng cách tắt tính năng phụ hoặc rate limit.',
    'Sức chứa của DB nên được tính cho cả trường hợp không có cache.',
    'Cache vừa khởi động lại còn trống, nên làm nóng dần thay vì mở toàn bộ traffic ngay.']}
});
translateIncident('en', 'cachedown', {
  title:'The cache cluster goes down at peak time',
  brief:'Traffic is steady at about 800 requests per second. The system has 9 web nodes, a DB that can take 600 queries per second, and a cache that absorbs most of the load. Watch the dashboard and react when something looks wrong.',
  eventText:{start:'The shift begins. The cache is serving about 60% of reads.', down:'Cache: lost connection to every node in the cache cluster. All reads are going straight to the DB.'},
  hint:'The web tier is fine. Only DB CPU shot up while traffic is unchanged. The event log tells you what just disappeared.',
  verdict:'With the cache down, all 800 requests per second land on a DB that can only take 600. Restarting the cache cluster fixes the root cause but takes a few ticks. While you wait, turning off secondary features or rate limiting keeps the DB from congesting. Adding web nodes does not help because the bottleneck is the DB.',
  lesson:{title:'When the cache layer disappears',points:[
    'A system that leans on its cache often cannot take the real load when the cache fails.',
    'While the cache recovers, cut load on the DB by turning off secondary features or rate limiting.',
    'DB capacity should be planned for the no-cache case too.',
    'A freshly restarted cache is empty, so warm it up gradually instead of opening all traffic at once.']}
});
translateIncident('ja', 'cachedown', {
  title:'ピーク時間帯にキャッシュクラスターが停止',
  brief:'トラフィックは約800 リクエスト/秒で安定しています。Webサーバーは9台、DBは600 クエリ/秒まで処理でき、負荷の大半はキャッシュが吸収しています。ダッシュボードを監視し、異常があれば対応してください。',
  eventText:{start:'当番開始。キャッシュが読み取りの約60%を処理しています。', down:'キャッシュ: クラスターの全ノードとの接続が切れました。すべての読み取りがDBに直接向かっています。'},
  hint:'Web層は問題ありません。トラフィックが変わらないのに、DBのCPUだけが跳ね上がっています。何が消えたのかはイベントログに出ています。',
  verdict:'キャッシュが停止したため、800 リクエスト/秒のすべてが、600までしか処理できないDBに集中しました。キャッシュクラスターの再起動が根本対応ですが、数ティックかかります。その間は、付加機能の停止やレート制限でDBの詰まりを防ぎます。ボトルネックはDBなので、Webサーバーを追加しても効果はありません。',
  lesson:{title:'キャッシュ層が消えたとき',points:[
    'キャッシュに頼ったシステムは、キャッシュが落ちると実際の負荷に耐えられないことがよくあります。',
    'キャッシュの復旧中は、付加機能の停止やレート制限でDBへの負荷を減らします。',
    'DBの処理能力は、キャッシュがない場合も想定して見積もります。',
    '再起動直後のキャッシュは空なので、一気にトラフィックを流さず徐々に温めます。']}
});
