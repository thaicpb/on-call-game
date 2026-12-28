'use strict';
// Kịch bản Quá tải. Ý nghĩa các trường: xem đầu file js/overload.js.
defineIncident({
  id:'dbhog', topic:'infra', level:1, kind:'sim', host:'batch-01', label:'report-db', sev:'SEV-2',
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
