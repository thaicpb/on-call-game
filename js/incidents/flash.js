'use strict';
// Kịch bản Quá tải. Ý nghĩa các trường: xem đầu file js/overload.js.
defineIncident({
  id:'flash', topic:'spike', level:1, kind:'sim', host:'batch-01', label:'flash-sale', sev:'SEV-1',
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
