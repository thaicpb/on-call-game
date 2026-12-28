'use strict';
// Kịch bản Quá tải. Ý nghĩa các trường: xem đầu file js/overload.js.
defineIncident({
  id:'zoneloss', topic:'infra', level:3, kind:'sim', host:'batch-01', label:'zone-loss', sev:'SEV-1',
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
