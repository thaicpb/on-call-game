'use strict';
// Kịch bản Quá tải. Ý nghĩa các trường: xem đầu file js/overload.js.
defineIncident({
  id:'extslow', topic:'infra', level:2, kind:'sim', host:'batch-01', label:'pay-gw', sev:'SEV-1',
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
