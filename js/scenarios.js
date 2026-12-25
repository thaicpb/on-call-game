'use strict';
/* Kịch bản của chế độ Quá tải (mode:'load', kind:'sim'). Bộ mô phỏng nằm trong js/overload.js.
   - nodes, dbCap, budget, ticks, target: cấu hình ban đầu và mục tiêu (% request phục vụ được).
   - traffic(t): số request/giây tới ở nhịp t.
   - events: mốc thời gian. key trỏ tới câu trong eventText; set bật trạng thái sự cố mà bộ mô phỏng hiểu
     (deployBad, extSlow, slowQuery, cacheDown, leak, botRps); nodes cộng trừ số máy web.
   - initFlags: các hành động đã bật sẵn từ đầu, ví dụ {cache:true}.
   - useful: các hành động đúng hướng, dùng để nhận xét ở màn kết quả.
   Bản tiếng Anh và tiếng Nhật nằm ngay bên dưới từng kịch bản. */

defineIncident({
  id:'flash', mode:'load', kind:'sim', host:'batch-01', label:'flash-sale', sev:'SEV-1',
  title:'Flash sale: traffic tăng gấp 4',
  brief:'Chiến dịch flash sale sắp mở. Marketing dự báo traffic tăng từ 200 lên khoảng 900 request/giây. Hệ thống hiện có 3 máy web (mỗi máy chịu 100 request/giây) và một DB chịu được 600 query/giây.',
  nodes:3, dbCap:600, budget:100, ticks:60, target:85,
  traffic:t => t < 8 ? 200 : t < 25 ? 200+(t-8)*700/17 : 900,
  events:[{t:0, key:'start'}, {t:8, key:'ramp'}, {t:25, key:'peak'}],
  eventText:{start:'Flash sale mở sau ít phút. Dự báo traffic gấp hơn 4 lần.', ramp:'Flash sale đã mở, traffic bắt đầu tăng nhanh.', peak:'Traffic đạt đỉnh, khoảng 900 request/giây.'},
  useful:['scale', 'cache', 'limit'],
  hint:'Có hai tầng sẽ lần lượt chạm trần. Thêm máy web giải quyết tầng thứ nhất, rồi hãy nhìn CPU của DB.',
  verdict:'Tầng web hết sức chứa trước, nhưng khi đã thêm máy web thì DB trở thành nút thắt: 900 request/giây vượt mức 600 của DB. Cần cả hai: thêm máy web và bật cache để giảm query. Rate limit giúp hệ thống không nghẽn trong lúc chờ máy mới lên.',
  lesson:{title:'Tìm đúng nút thắt khi tăng tải',points:[
    'Tăng sức chứa một tầng sẽ đẩy tải xuống tầng phía sau.',
    'Tầng web không giữ trạng thái nên dễ thêm máy, DB thì không.',
    'Cache giảm tải cho DB nhanh và rẻ hơn thêm replica.',
    'Sự kiện biết trước thì nên tăng sức chứa trước khi traffic tới.']}
});
translateIncident('en', 'flash', {
  title:'Flash sale: traffic grows fourfold',
  brief:'A flash sale is about to open. Marketing expects traffic to grow from 200 to about 900 requests per second. The system has 3 web nodes (100 requests per second each) and one DB that can take 600 queries per second.',
  eventText:{start:'The flash sale opens in a few minutes. Traffic is forecast to grow more than fourfold.', ramp:'The flash sale is open and traffic is climbing fast.', peak:'Traffic has peaked at about 900 requests per second.'},
  hint:'Two tiers will hit their ceiling one after the other. Adding web nodes solves the first one, then look at DB CPU.',
  verdict:'The web tier runs out of capacity first, but once you add web nodes the DB becomes the bottleneck: 900 requests per second exceeds the DB limit of 600. You need both: more web nodes and the cache to cut queries. Rate limiting keeps the system from congesting while new nodes come up.',
  lesson:{title:'Finding the real bottleneck under growing load',points:[
    'Raising the capacity of one tier pushes the load onto the tier behind it.',
    'The web tier is stateless and easy to scale out. The DB is not.',
    'A cache relieves the DB faster and cheaper than adding a replica.',
    'For a known event, add capacity before the traffic arrives.']}
});
translateIncident('ja', 'flash', {
  title:'フラッシュセール: トラフィックが4倍に',
  brief:'まもなくフラッシュセールが始まります。マーケティングの予測では、トラフィックは200から約900 リクエスト/秒に増えます。現在の構成はWebサーバー3台（1台あたり100 リクエスト/秒）と、600 クエリ/秒まで処理できるDBが1台です。',
  eventText:{start:'数分後にフラッシュセールが始まります。トラフィックは4倍以上になる見込みです。', ramp:'フラッシュセールが始まり、トラフィックが急増しています。', peak:'トラフィックがピークに達しました。約900 リクエスト/秒です。'},
  hint:'2つの層が順番に上限に達します。Webサーバーの追加で1つ目は解決します。その後、DBのCPUを見てください。',
  verdict:'先にWeb層の処理能力が尽きますが、Webサーバーを追加するとDBがボトルネックになります。900 リクエスト/秒はDBの上限600を超えるためです。Webサーバーの追加と、クエリを減らすキャッシュの両方が必要です。レート制限は、新しいサーバーが起動するまでの詰まりを防ぎます。',
  lesson:{title:'負荷増加時に本当のボトルネックを見つける',points:[
    'ある層の処理能力を上げると、負荷は後ろの層に押し出されます。',
    'Web層はステートレスなので増設しやすく、DBはそうではありません。',
    'キャッシュはレプリカ追加より速く安くDBの負荷を下げます。',
    '予定されたイベントでは、トラフィックが来る前に処理能力を増やします。']}
});

defineIncident({
  id:'baddeploy', mode:'load', kind:'sim', host:'batch-01', label:'deploy-v2.4', sev:'SEV-1',
  title:'Lỗi 5xx tăng vọt giữa giờ cao điểm',
  brief:'Traffic đang ổn định quanh 250 request/giây, hệ thống có 3 máy web và chạy bình thường. Hãy theo dõi bảng giám sát và phản ứng khi có bất thường.',
  nodes:3, dbCap:600, budget:100, ticks:60, target:70,
  traffic:() => 250,
  events:[{t:0, key:'start'}, {t:6, key:'deploy', set:{deployBad:true}}],
  eventText:{start:'Ca trực bắt đầu. Mọi số liệu trong ngưỡng bình thường.', deploy:'CI/CD: bản v2.4 vừa được triển khai lên production.'},
  useful:['rollback'],
  hint:'Traffic không đổi nhưng số liệu xấu đi đột ngột. Hãy đọc nhật ký xem điều gì vừa thay đổi ngay trước đó.',
  verdict:'Traffic không tăng, nhưng ngay sau khi bản v2.4 lên thì CPU web và tỉ lệ lỗi cùng vọt lên. Nguyên nhân là bản deploy. Rollback đưa hệ thống về trạng thái tốt trong vài nhịp. Thêm máy web chỉ che được phần CPU, còn lỗi 5xx vẫn nguyên.',
  lesson:{title:'Sự cố ngay sau một thay đổi',points:[
    'Khi số liệu xấu đi mà traffic không đổi, hãy hỏi: vừa có gì thay đổi?',
    'Rollback trước, tìm nguyên nhân sau.',
    'Thêm tài nguyên không sửa được lỗi logic của bản mới.',
    'Nhật ký deploy phải nằm cùng chỗ với bảng giám sát.']}
});
translateIncident('en', 'baddeploy', {
  title:'5xx errors spike during peak hours',
  brief:'Traffic is steady at about 250 requests per second. The system has 3 web nodes and is running normally. Watch the dashboard and react when something looks wrong.',
  eventText:{start:'The shift begins. All metrics are within normal range.', deploy:'CI/CD: version v2.4 was just deployed to production.'},
  hint:'Traffic did not change, yet the metrics got worse suddenly. Read the event log to see what changed right before that.',
  verdict:'Traffic did not grow, but right after v2.4 went live both web CPU and the error rate shot up. The deploy is the cause. Rolling back restores a healthy state within a few ticks. Adding web nodes only hides the CPU part, and the 5xx errors remain.',
  lesson:{title:'An incident right after a change',points:[
    'When metrics get worse while traffic is unchanged, ask: what just changed?',
    'Roll back first, find the cause later.',
    'More resources do not fix a logic bug in the new version.',
    'The deploy log belongs next to the monitoring dashboard.']}
});
translateIncident('ja', 'baddeploy', {
  title:'ピーク時間帯に5xxエラーが急増',
  brief:'トラフィックは約250 リクエスト/秒で安定しています。Webサーバーは3台で、正常に動作しています。ダッシュボードを監視し、異常があれば対応してください。',
  eventText:{start:'当番開始。すべてのメトリクスは正常範囲です。', deploy:'CI/CD: バージョン v2.4 が本番にデプロイされました。'},
  hint:'トラフィックは変わっていないのに、メトリクスが急に悪化しました。イベントログで、直前に何が変わったかを確認してください。',
  verdict:'トラフィックは増えていませんが、v2.4 のリリース直後にWebのCPUとエラー率が同時に跳ね上がりました。原因はデプロイです。ロールバックすれば数ティックで正常な状態に戻ります。Webサーバーを追加してもCPUの分が隠れるだけで、5xxエラーは残ります。',
  lesson:{title:'変更直後のインシデント',points:[
    'トラフィックが変わらないのにメトリクスが悪化したら、「直前に何が変わったか」を考えます。',
    'まずロールバックし、原因調査はその後に行います。',
    'リソースを増やしても、新バージョンのロジックのバグは直りません。',
    'デプロイの記録は監視ダッシュボードと同じ場所で見られるようにします。']}
});

defineIncident({
  id:'extslow', mode:'load', kind:'sim', host:'batch-01', label:'pay-gw', sev:'SEV-1',
  title:'Worker bận kín dù CPU vẫn thấp',
  brief:'Traffic ổn định quanh 300 request/giây, hệ thống có 4 máy web. Mỗi request thanh toán gọi sang cổng thanh toán của đối tác. Hãy theo dõi bảng giám sát và phản ứng khi có bất thường.',
  nodes:4, dbCap:600, budget:100, ticks:60, target:70,
  traffic:() => 300,
  events:[{t:0, key:'start'}, {t:6, key:'ext', set:{extSlow:true}}],
  eventText:{start:'Ca trực bắt đầu. Mọi số liệu trong ngưỡng bình thường.', ext:'PHP-FPM: nhiều worker đang đứng chờ phản hồi từ paygate.example.'},
  useful:['breaker'],
  hint:'So sánh hai ô CPU web và Worker bận. Worker đang bận mà CPU lại thấp nghĩa là chúng đang chờ, không phải đang tính toán.',
  verdict:'CPU web thấp nhưng worker bận 100%: các worker không làm việc mà đứng chờ cổng thanh toán. Thêm máy web chỉ tạo thêm worker để tiếp tục bị treo. Circuit breaker ngắt lời gọi đang chậm, giải phóng worker cho phần còn lại của hệ thống.',
  lesson:{title:'Dịch vụ ngoài chậm kéo sập cả hệ thống',points:[
    'Worker bận kín mà CPU thấp là dấu hiệu đang chờ I/O.',
    'Thêm máy không giúp gì khi worker bị treo vì chờ.',
    'Circuit breaker cô lập phần hỏng để phần còn lại vẫn chạy.',
    'Mọi lời gọi ra ngoài cần timeout và phương án dự phòng.']}
});
translateIncident('en', 'extslow', {
  title:'Workers are all busy while CPU stays low',
  brief:'Traffic is steady at about 300 requests per second and the system has 4 web nodes. Every payment request calls the payment gateway of a partner. Watch the dashboard and react when something looks wrong.',
  eventText:{start:'The shift begins. All metrics are within normal range.', ext:'PHP-FPM: many workers are waiting for a response from paygate.example.'},
  hint:'Compare the Web CPU and Busy workers tiles. Busy workers with low CPU means they are waiting, not computing.',
  verdict:'Web CPU is low but workers are 100% busy: they are not working, they are waiting for the payment gateway. Adding web nodes only creates more workers to get stuck. The circuit breaker cuts the slow call and frees the workers for the rest of the system.',
  lesson:{title:'A slow external service takes the whole system down',points:[
    'All workers busy with low CPU is a sign of waiting on I/O.',
    'Adding nodes does not help when workers are stuck waiting.',
    'A circuit breaker isolates the broken part so the rest keeps running.',
    'Every outbound call needs a timeout and a fallback.']}
});
translateIncident('ja', 'extslow', {
  title:'CPUは低いのにワーカーが埋まっている',
  brief:'トラフィックは約300 リクエスト/秒で安定しており、Webサーバーは4台です。決済リクエストのたびに、提携先の決済ゲートウェイを呼び出します。ダッシュボードを監視し、異常があれば対応してください。',
  eventText:{start:'当番開始。すべてのメトリクスは正常範囲です。', ext:'PHP-FPM: 多数のワーカーが paygate.example の応答を待っています。'},
  hint:'「Web CPU」と「稼働中ワーカー」を見比べてください。ワーカーが埋まっているのにCPUが低いのは、計算ではなく待機しているということです。',
  verdict:'WebのCPUは低いのにワーカーは100%埋まっています。ワーカーは処理をしているのではなく、決済ゲートウェイを待っているだけです。Webサーバーを追加しても、待たされるワーカーが増えるだけです。サーキットブレーカーで遅い呼び出しを遮断すれば、ワーカーが解放され、システムの他の部分が動き続けます。',
  lesson:{title:'遅い外部サービスがシステム全体を止める',points:[
    'ワーカーが埋まっているのにCPUが低いのは、I/O待ちの兆候です。',
    'ワーカーが待ちで止まっているときは、サーバーを増やしても効果がありません。',
    'サーキットブレーカーは壊れた部分を切り離し、残りを動かし続けます。',
    '外部への呼び出しには必ずタイムアウトと代替処理を用意します。']}
});

defineIncident({
  id:'dbhog', mode:'load', kind:'sim', host:'batch-01', label:'report-db', sev:'SEV-2',
  title:'CPU của DB chạm 100% dù traffic bình thường',
  brief:'Traffic ổn định quanh 350 request/giây, hệ thống có 4 máy web và một DB chịu được 600 query/giây. Hãy theo dõi bảng giám sát và phản ứng khi có bất thường.',
  nodes:4, dbCap:600, budget:100, ticks:60, target:75,
  traffic:() => 350,
  events:[{t:0, key:'start'}, {t:6, key:'slow', set:{slowQuery:true}}],
  eventText:{start:'Ca trực bắt đầu. Mọi số liệu trong ngưỡng bình thường.', slow:'DB: query report_monthly đã chạy 40 giây và vẫn chưa xong.'},
  useful:['kill', 'cache'],
  hint:'Tầng web vẫn thong thả, chỉ có DB chạm trần trong khi traffic không tăng. Nhật ký cho biết thứ gì đang chiếm DB.',
  verdict:'Traffic không đổi nhưng một query báo cáo nặng chiếm phần lớn tài nguyên DB, các query thường phải chờ. Kill query đó là cách nhanh và không tốn gì. Bật cache cũng cứu được vì giảm query xuống DB, nhưng tốn ngân sách và không xử lý nguyên nhân.',
  lesson:{title:'Một query nặng làm nghẽn cả DB',points:[
    'DB chạm trần mà traffic không tăng: hãy tìm query bất thường.',
    'Kill query đang chiếm tài nguyên là bước giảm thiểu nhanh nhất.',
    'Báo cáo nặng nên chạy trên replica hoặc ngoài giờ cao điểm.',
    'Đặt giới hạn thời gian chạy cho query để một query không chiếm DB vô thời hạn.']}
});
translateIncident('en', 'dbhog', {
  title:'DB CPU hits 100% under normal traffic',
  brief:'Traffic is steady at about 350 requests per second. The system has 4 web nodes and one DB that can take 600 queries per second. Watch the dashboard and react when something looks wrong.',
  eventText:{start:'The shift begins. All metrics are within normal range.', slow:'DB: query report_monthly has been running for 40 seconds and is still not done.'},
  hint:'The web tier is relaxed. Only the DB hits its ceiling while traffic has not grown. The event log tells you what is hogging the DB.',
  verdict:'Traffic is unchanged, but one heavy reporting query takes most of the DB resources and normal queries have to wait. Killing that query is fast and costs nothing. Enabling the cache also saves the day because it cuts queries to the DB, but it costs budget and does not address the cause.',
  lesson:{title:'One heavy query congests the whole DB',points:[
    'DB at its ceiling while traffic is flat: look for an abnormal query.',
    'Killing the query that hogs resources is the fastest mitigation.',
    'Heavy reports should run on a replica or outside peak hours.',
    'Set a maximum execution time for queries so one query cannot hold the DB forever.']}
});
translateIncident('ja', 'dbhog', {
  title:'トラフィックは通常なのにDBのCPUが100%に',
  brief:'トラフィックは約350 リクエスト/秒で安定しています。Webサーバーは4台、DBは600 クエリ/秒まで処理できます。ダッシュボードを監視し、異常があれば対応してください。',
  eventText:{start:'当番開始。すべてのメトリクスは正常範囲です。', slow:'DB: クエリ report_monthly が40秒間実行中で、まだ終わっていません。'},
  hint:'Web層には余裕があります。トラフィックが増えていないのに、DBだけが上限に達しています。何がDBを占有しているかはイベントログに出ています。',
  verdict:'トラフィックは変わっていませんが、重いレポート用クエリがDBのリソースの大半を占有し、通常のクエリが待たされています。そのクエリをkillするのが、速くてコストのかからない対応です。キャッシュを有効にしてもDBへのクエリが減るので乗り切れますが、予算を使ううえ、原因には対処していません。',
  lesson:{title:'1本の重いクエリがDB全体を詰まらせる',points:[
    'トラフィックが増えていないのにDBが上限に達したら、異常なクエリを探します。',
    'リソースを占有しているクエリのkillが、最も速い緩和策です。',
    '重いレポートはレプリカ上、またはピーク時間外に実行します。',
    'クエリに実行時間の上限を設定し、1本のクエリがDBを占有し続けないようにします。']}
});

defineIncident({
  id:'cachedown', mode:'load', kind:'sim', host:'batch-01', label:'cache-down', sev:'SEV-1',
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

defineIncident({
  id:'botflood', mode:'load', kind:'sim', host:'batch-01', label:'bot-flood', sev:'SEV-1',
  title:'Traffic tăng gấp 4 nhưng không có chiến dịch nào',
  brief:'Người dùng thật đang gửi khoảng 300 request/giây. Hệ thống có 4 máy web và một DB chịu được 600 query/giây. Hôm nay không có chiến dịch marketing nào. Hãy theo dõi bảng giám sát và phản ứng khi có bất thường.',
  nodes:4, dbCap:600, budget:100, ticks:60, target:80,
  traffic:() => 300,
  events:[{t:0, key:'start'}, {t:6, key:'bots', set:{botRps:900}}],
  eventText:{start:'Ca trực bắt đầu. Mọi số liệu trong ngưỡng bình thường.', bots:'WAF log: 75% request trong phút vừa qua đến từ 40 địa chỉ IP, cùng một user-agent, gọi liên tục vào trang tìm kiếm.'},
  useful:['waf'],
  hint:'Traffic tăng vọt mà không có lý do kinh doanh nào. Hãy đọc nhật ký xem request đến từ đâu trước khi quyết định thêm tài nguyên.',
  verdict:'Phần traffic tăng thêm là bot, không phải khách. Chặn bot bằng WAF đưa tải về mức bình thường với chi phí thấp. Rate limit chung không phân biệt bot với người thật nên khách vẫn bị rớt theo; thêm máy thì hệ thống gánh được nhưng bạn đang trả tiền để phục vụ bot.',
  lesson:{title:'Phân biệt tải thật và tải rác',points:[
    'Traffic tăng đột ngột không lý do: hãy xem nó đến từ đâu trước khi tăng tài nguyên.',
    'Chặn ở rìa hệ thống (WAF, CDN) rẻ hơn nhiều so với gánh ở tầng ứng dụng.',
    'Rate limit chung làm rớt cả người dùng thật; giới hạn theo IP hoặc theo hành vi thì không.',
    'Đo tỉ lệ phục vụ theo người dùng thật, không theo tổng số request.']}
});
translateIncident('en', 'botflood', {
  title:'Traffic quadruples with no campaign running',
  brief:'Real users are sending about 300 requests per second. The system has 4 web nodes and one DB that can take 600 queries per second. There is no marketing campaign today. Watch the dashboard and react when something looks wrong.',
  eventText:{start:'The shift begins. All metrics are within normal range.', bots:'WAF log: 75% of requests in the last minute came from 40 IP addresses with the same user-agent, hitting the search page nonstop.'},
  hint:'Traffic spiked with no business reason. Read the event log to see where the requests come from before you add resources.',
  verdict:'The extra traffic is bots, not customers. Blocking them at the WAF brings load back to normal at low cost. A global rate limit cannot tell bots from people, so real users are dropped too. Adding nodes lets the system carry the load, but you are paying to serve bots.',
  lesson:{title:'Telling real load from junk load',points:[
    'A sudden spike with no reason: check where it comes from before adding resources.',
    'Blocking at the edge (WAF, CDN) is far cheaper than absorbing it in the application tier.',
    'A global rate limit drops real users too. Limiting by IP or by behavior does not.',
    'Measure the share served for real users, not for total requests.']}
});
translateIncident('ja', 'botflood', {
  title:'キャンペーンもないのにトラフィックが4倍に',
  brief:'実際のユーザーからのリクエストは約300 リクエスト/秒です。Webサーバーは4台、DBは600 クエリ/秒まで処理できます。今日はマーケティング施策の予定はありません。ダッシュボードを監視し、異常があれば対応してください。',
  eventText:{start:'当番開始。すべてのメトリクスは正常範囲です。', bots:'WAFログ: 直近1分間のリクエストの75%が40個のIPアドレスから届いており、同じuser-agentで検索ページを連続して呼び出しています。'},
  hint:'ビジネス上の理由がないのにトラフィックが急増しました。リソースを増やす前に、リクエストがどこから来ているかをイベントログで確認してください。',
  verdict:'増えた分のトラフィックはお客様ではなくボットです。WAFで遮断すれば、低コストで負荷を通常に戻せます。全体へのレート制限はボットと人を区別できないため、実際のユーザーも巻き添えになります。サーバーを増やせば処理はできますが、ボットのためにコストを払うことになります。',
  lesson:{title:'本物の負荷と不要な負荷を見分ける',points:[
    '理由のない急増は、リソースを増やす前に発生元を確認します。',
    'エッジ（WAF、CDN）で遮断するほうが、アプリケーション層で受け止めるよりはるかに安く済みます。',
    '全体へのレート制限は実際のユーザーも落とします。IP単位や振る舞いに基づく制限なら落としません。',
    '処理率は総リクエスト数ではなく、実際のユーザーを基準に測ります。']}
});

defineIncident({
  id:'memleak', mode:'load', kind:'sim', host:'batch-01', label:'mem-leak', sev:'SEV-1',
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

defineIncident({
  id:'zoneloss', mode:'load', kind:'sim', host:'batch-01', label:'zone-loss', sev:'SEV-1',
  title:'Một nửa số máy web mất kết nối',
  brief:'Traffic ổn định quanh 450 request/giây. Hệ thống có 6 máy web chia đều ở hai khu vực của nhà cung cấp cloud. Hãy theo dõi bảng giám sát và phản ứng khi có bất thường.',
  nodes:6, dbCap:600, budget:100, ticks:60, target:80,
  traffic:() => 450,
  events:[{t:0, key:'start'}, {t:6, key:'zone', nodes:-3}],
  eventText:{start:'Ca trực bắt đầu. Mọi số liệu trong ngưỡng bình thường.', zone:'Nhà cung cấp cloud: khu vực B gặp sự cố mạng. 3 máy web ở khu vực này không còn phản hồi.'},
  useful:['scale', 'limit'],
  hint:'Số máy web vừa giảm một nửa trong khi traffic không đổi. Máy mới cần vài nhịp mới lên; trong lúc chờ có cách nào để hệ thống không nghẽn không?',
  verdict:'Mất một khu vực làm sức chứa tầng web còn 300 trong khi traffic là 450. Thêm máy ở khu vực còn lại là cách khôi phục, nhưng máy mới cần vài nhịp mới sẵn sàng. Bật rate limit trong lúc chờ giữ cho phần request được nhận vẫn chạy trơn, thay vì cả hệ thống cùng nghẽn.',
  lesson:{title:'Mất một khu vực hạ tầng',points:[
    'Chia máy ra nhiều khu vực chỉ có ích khi phần còn lại đủ sức gánh toàn bộ tải.',
    'Sức chứa dự phòng phải tính cho trường hợp mất hẳn một khu vực.',
    'Trong lúc chờ máy mới, từ chối sớm phần vượt sức chứa tốt hơn để mọi request cùng chậm.',
    'Thời gian để một máy mới sẵn sàng là một con số cần biết trước khi có sự cố.']}
});
translateIncident('en', 'zoneloss', {
  title:'Half of the web nodes lose connectivity',
  brief:'Traffic is steady at about 450 requests per second. The system has 6 web nodes split evenly across two zones of the cloud provider. Watch the dashboard and react when something looks wrong.',
  eventText:{start:'The shift begins. All metrics are within normal range.', zone:'Cloud provider: zone B has a network outage. The 3 web nodes in that zone no longer respond.'},
  hint:'The number of web nodes just halved while traffic is unchanged. New nodes take a few ticks to come up. Is there a way to keep the system from congesting while you wait?',
  verdict:'Losing a zone leaves the web tier with capacity for 300 while traffic is 450. Adding nodes in the remaining zone is how you recover, but new nodes take a few ticks to be ready. Turning on rate limiting while you wait keeps the accepted requests flowing instead of letting everything congest.',
  lesson:{title:'Losing an infrastructure zone',points:[
    'Spreading nodes across zones only helps when the remaining zone can carry the whole load.',
    'Spare capacity has to be sized for losing an entire zone.',
    'While new nodes come up, rejecting the excess early is better than letting every request slow down.',
    'How long a new node takes to become ready is a number to know before the incident.']}
});
translateIncident('ja', 'zoneloss', {
  title:'Webサーバーの半数が接続不能に',
  brief:'トラフィックは約450 リクエスト/秒で安定しています。Webサーバーは6台で、クラウド事業者の2つのゾーンに均等に配置されています。ダッシュボードを監視し、異常があれば対応してください。',
  eventText:{start:'当番開始。すべてのメトリクスは正常範囲です。', zone:'クラウド事業者: ゾーンBでネットワーク障害が発生しました。このゾーンのWebサーバー3台が応答しなくなりました。'},
  hint:'トラフィックは変わらないのに、Webサーバーの台数が半分になりました。新しいサーバーの起動には数ティックかかります。その間、システムを詰まらせない方法はありますか？',
  verdict:'ゾーンを1つ失ったことで、Web層の処理能力は300になりましたが、トラフィックは450です。残ったゾーンにサーバーを追加するのが復旧策ですが、新しいサーバーが使えるようになるまで数ティックかかります。その間レート制限を有効にすれば、全体が詰まる代わりに、受け付けた分のリクエストはスムーズに処理されます。',
  lesson:{title:'インフラのゾーンを1つ失う',points:[
    '複数ゾーンへの分散は、残ったゾーンで全負荷を処理できてこそ意味があります。',
    '予備の処理能力は、ゾーン1つを丸ごと失う場合を想定して見積もります。',
    '新しいサーバーを待つ間は、全リクエストが遅くなるより、超過分を早めに拒否するほうが良い結果になります。',
    '新しいサーバーが使えるようになるまでの時間は、障害が起きる前に把握しておくべき数字です。']}
});
