'use strict';
// Kịch bản Quá tải. Ý nghĩa các trường: xem đầu file js/overload.js.
defineIncident({
  id:'botflood', topic:'spike', level:2, kind:'sim', host:'batch-01', label:'bot-flood', sev:'SEV-1',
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
