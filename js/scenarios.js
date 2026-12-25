'use strict';
/* Kịch bản của chế độ Quá tải (mode:'load', kind:'sim'). Bộ mô phỏng nằm trong js/overload.js.
   - nodes, dbCap, budget, ticks, target: cấu hình ban đầu và mục tiêu (% request phục vụ được).
   - traffic(t): số request/giây tới ở nhịp t.
   - events: mốc thời gian. key trỏ tới câu trong eventText; set bật trạng thái sự cố
     (deployBad, extSlow, slowQuery) mà bộ mô phỏng hiểu.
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
