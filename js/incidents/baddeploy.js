'use strict';
// Kịch bản Quá tải. Ý nghĩa các trường: xem đầu file js/overload.js.
defineIncident({
  id:'baddeploy', topic:'release', level:1, kind:'sim', host:'batch-01', label:'deploy-v2.4', sev:'SEV-1',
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
