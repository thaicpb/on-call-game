'use strict';
/* Các trường của một kịch bản (kind:'sim'), khai báo trong js/incidents/<id>.js:
   - nodes, dbCap, budget, ticks, target: cấu hình ban đầu và mục tiêu (% request phục vụ được).
   - traffic(t): số request/giây tới ở nhịp t.
   - events: mốc thời gian. key trỏ tới câu trong eventText; set bật trạng thái sự cố mà bộ mô phỏng hiểu
     (deployBad, extSlow, slowQuery, cacheDown, leak, botRps); nodes cộng trừ số máy web.
   - initFlags: các hành động đã bật sẵn từ đầu, ví dụ {cache:true}.
   - useful: các hành động đúng hướng, dùng để nhận xét ở màn kết quả. */
/* ============================================================
   CHẾ ĐỘ QUÁ TẢI: mô phỏng tải theo thời gian thực.
   Mỗi kịch bản là một sự cố có kind:'sim'. Người chơi
   xem bảng giám sát và chọn hành động; điểm là tỉ lệ request phục vụ được.
   Đây là mô hình đơn giản hoá, không đo hệ thống thật.
   ============================================================ */

// Chuỗi giao diện của chế độ này, gộp vào từ điển chung để dùng tx().
Object.assign(UI.vi, {
  gmLoad:'Quá tải', gmLoadDesc:'Hệ thống đang quá tải theo thời gian thực. Đọc số liệu, chọn đúng hành động trước khi sập.',
  simHow:'Mô phỏng chạy {0} nhịp. Để qua, hệ thống phải hoạt động ổn định khi kết thúc. Phục vụ được từ {1}% request trở lên thì nhận đủ XP. Ngân sách: {2} điểm. Bạn có thể tạm dừng để suy nghĩ, hành động vẫn bấm được khi đang dừng.',
  simStart:'Bắt đầu mô phỏng', simPause:'Tạm dừng', simResume:'Chạy tiếp', simRetry:'Chạy lại kịch bản',
  simTime:'Nhịp {0}/{1}', simAvail:'Phục vụ được {0}% (mốc đủ XP {1}%)', simBudget:'Ngân sách còn {0} điểm',
  lgTraffic:'Traffic đến', lgServed:'Phục vụ được',
  mTraffic:'Traffic đến', mServed:'Phục vụ được', mNodes:'Máy web', mWebCpu:'CPU web', mWorkers:'Worker bận', mDbCpu:'CPU DB', mErr:'Lỗi và rớt', mP95:'p95',
  unitRps:'{0} req/s', simActions:'Hành động', simLog:'Nhật ký',
  costPts:'{0} điểm', costFree:'Miễn phí', stOn:'Đang bật', stOff:'Đang tắt', stDone:'Đã có hiệu lực', stPending:'Có hiệu lực sau {0} nhịp', stDelay:'mất {0} nhịp',
  act_scale:'Thêm 1 máy web', actd_scale:'Tăng sức chứa của tầng web thêm 100 req/s.',
  act_cache:'Bật cache trang', actd_cache:'Giảm 60% số query xuống DB.',
  act_limit:'Rate limit', actd_limit:'Từ chối sớm phần request vượt sức chứa để hệ thống không nghẽn.',
  act_shed:'Tắt tính năng phụ', actd_shed:'Tắt gợi ý sản phẩm và thống kê. Mỗi request nhẹ hơn, nhưng 5% request bị từ chối.',
  act_breaker:'Circuit breaker cho đối tác', actd_breaker:'Ngắt lời gọi tới dịch vụ ngoài đang chậm và trả kết quả dự phòng.',
  act_rollback:'Rollback bản deploy', actd_rollback:'Quay về phiên bản trước.',
  act_kill:'Kill query chậm', actd_kill:'Huỷ query đang chiếm tài nguyên DB.',
  act_replica:'Thêm DB replica', actd_replica:'Tăng 80% sức chứa của DB.',
  act_waf:'Chặn bot bằng WAF', actd_waf:'Chặn các request tự động từ những địa chỉ bất thường.',
  act_recache:'Khởi động lại cache', actd_recache:'Dựng lại cụm cache đã sập.',
  logNoRecache:'Cụm cache đang chạy bình thường, không có gì để khởi động lại.',
  logPending:'{0}: đang triển khai.', logDone:'{0}: đã có hiệu lực.', logOn:'{0}: đã bật.', logOff:'{0}: đã tắt.',
  logNoBudget:'Không đủ ngân sách cho hành động "{0}".',
  logNoRollback:'Rollback xong nhưng số liệu không đổi: bản đang chạy không phải nguyên nhân.',
  logNoKill:'Không có query chậm nào để kill.',
  resPass:'Hệ thống trụ vững.', resFail:'Hệ thống chưa hồi phục.', resSlow:'Đã khắc phục, nhưng hơi chậm.',
  resSlowWhy:'Hệ thống đã ổn định trở lại nên kịch bản được tính là qua. Phần request bị mất trước khi bạn khắc phục kéo tỉ lệ xuống dưới mục tiêu, nên XP thấp hơn.',
  resAvail:'Bạn phục vụ được {0}% request. Mốc nhận đủ XP là {1}%.', resSpent:'Đã dùng {0}/{1} điểm ngân sách.',
  resActions:'Hành động của bạn', resNone:'Bạn không thực hiện hành động nào.', tagGood:'Đúng hướng', tagWaste:'Không cần thiết'
});
Object.assign(UI.en, {
  gmLoad:'Overload', gmLoadDesc:'The system is overloading in real time. Read the metrics and pick the right action before it goes down.',
  simHow:'The simulation runs for {0} ticks. To pass, the system must be stable when it ends. Serve at least {1}% of requests to earn full XP. Budget: {2} points. You can pause to think, and actions still work while paused.',
  simStart:'Start simulation', simPause:'Pause', simResume:'Resume', simRetry:'Run the scenario again',
  simTime:'Tick {0}/{1}', simAvail:'Served {0}% (full XP at {1}%)', simBudget:'Budget left: {0} points',
  lgTraffic:'Incoming traffic', lgServed:'Served',
  mTraffic:'Incoming traffic', mServed:'Served', mNodes:'Web nodes', mWebCpu:'Web CPU', mWorkers:'Busy workers', mDbCpu:'DB CPU', mErr:'Errors and drops', mP95:'p95',
  unitRps:'{0} req/s', simActions:'Actions', simLog:'Event log',
  costPts:'{0} points', costFree:'Free', stOn:'On', stOff:'Off', stDone:'In effect', stPending:'In effect in {0} ticks', stDelay:'takes {0} ticks',
  act_scale:'Add 1 web node', actd_scale:'Raises web tier capacity by 100 req/s.',
  act_cache:'Enable page cache', actd_cache:'Cuts queries to the DB by 60%.',
  act_limit:'Rate limit', actd_limit:'Rejects requests above capacity early so the system does not congest.',
  act_shed:'Turn off secondary features', actd_shed:'Disables recommendations and analytics. Each request gets lighter, but 5% of requests are rejected.',
  act_breaker:'Circuit breaker for the partner', actd_breaker:'Stops calling the slow external service and returns a fallback.',
  act_rollback:'Roll back the deploy', actd_rollback:'Returns to the previous version.',
  act_kill:'Kill the slow query', actd_kill:'Cancels the query that is hogging the DB.',
  act_replica:'Add a DB replica', actd_replica:'Raises DB capacity by 80%.',
  act_waf:'Block bots with the WAF', actd_waf:'Blocks automated requests from abnormal addresses.',
  act_recache:'Restart the cache', actd_recache:'Brings the failed cache cluster back up.',
  logNoRecache:'The cache cluster is running normally. There is nothing to restart.',
  logPending:'{0}: rolling out.', logDone:'{0}: now in effect.', logOn:'{0}: turned on.', logOff:'{0}: turned off.',
  logNoBudget:'Not enough budget for "{0}".',
  logNoRollback:'Rollback finished but the metrics did not change: the running version is not the cause.',
  logNoKill:'There is no slow query to kill.',
  resPass:'The system held.', resFail:'The system has not recovered.', resSlow:'Fixed, but a bit slow.',
  resSlowWhy:'The system is stable again, so the scenario counts as passed. The requests lost before your fix pulled the share below the mark, so you earn less XP.',
  resAvail:'You served {0}% of requests. The mark for full XP is {1}%.', resSpent:'Used {0}/{1} budget points.',
  resActions:'Your actions', resNone:'You took no action.', tagGood:'On target', tagWaste:'Not needed'
});
Object.assign(UI.ja, {
  gmLoad:'過負荷', gmLoadDesc:'システムがリアルタイムで過負荷になっていきます。メトリクスを読み、落ちる前に正しい対応を選びます。',
  simHow:'シミュレーションは{0}ティック続きます。クリア条件は、終了時にシステムが安定していることです。リクエストの{1}%以上を処理できればXPを満額獲得できます。予算: {2}ポイント。一時停止して考えることができ、停止中も操作できます。',
  simStart:'シミュレーション開始', simPause:'一時停止', simResume:'再開', simRetry:'シナリオをやり直す',
  simTime:'ティック {0}/{1}', simAvail:'処理率 {0}%（XP満額 {1}%）', simBudget:'残り予算 {0}ポイント',
  lgTraffic:'流入トラフィック', lgServed:'処理できた分',
  mTraffic:'流入トラフィック', mServed:'処理できた分', mNodes:'Webサーバー', mWebCpu:'Web CPU', mWorkers:'稼働中ワーカー', mDbCpu:'DB CPU', mErr:'エラーと破棄', mP95:'p95',
  unitRps:'{0} req/s', simActions:'対応', simLog:'イベントログ',
  costPts:'{0}ポイント', costFree:'無料', stOn:'オン', stOff:'オフ', stDone:'反映済み', stPending:'{0}ティック後に反映', stDelay:'{0}ティックかかる',
  act_scale:'Webサーバーを1台追加', actd_scale:'Web層の処理能力を100 req/s増やします。',
  act_cache:'ページキャッシュを有効化', actd_cache:'DBへのクエリを60%減らします。',
  act_limit:'レート制限', actd_limit:'処理能力を超えたリクエストを早めに拒否し、詰まりを防ぎます。',
  act_shed:'付加機能を停止', actd_shed:'レコメンドと統計を止めます。1リクエストが軽くなりますが、5%のリクエストは拒否されます。',
  act_breaker:'外部サービスにサーキットブレーカー', actd_breaker:'遅い外部サービスの呼び出しを止め、代替結果を返します。',
  act_rollback:'デプロイをロールバック', actd_rollback:'前のバージョンに戻します。',
  act_kill:'スロークエリをkill', actd_kill:'DBのリソースを占有しているクエリを中断します。',
  act_replica:'DBレプリカを追加', actd_replica:'DBの処理能力を80%増やします。',
  act_waf:'WAFでボットを遮断', actd_waf:'異常なアドレスからの自動リクエストを遮断します。',
  act_recache:'キャッシュを再起動', actd_recache:'停止したキャッシュクラスターを復旧します。',
  logNoRecache:'キャッシュクラスターは正常に動作しています。再起動するものはありません。',
  logPending:'{0}: 反映中です。', logDone:'{0}: 反映されました。', logOn:'{0}: オンにしました。', logOff:'{0}: オフにしました。',
  logNoBudget:'「{0}」に必要な予算が足りません。',
  logNoRollback:'ロールバックは完了しましたが、メトリクスは変わりません。稼働中のバージョンは原因ではありません。',
  logNoKill:'killできるスロークエリはありません。',
  resPass:'システムは持ちこたえました。', resFail:'システムは復旧していません。', resSlow:'復旧しましたが、少し時間がかかりました。',
  resSlowWhy:'システムは安定を取り戻したため、このシナリオはクリアです。復旧までに失われたリクエストの分だけ処理率が基準を下回ったため、獲得XPは少なくなります。',
  resAvail:'リクエストの{0}%を処理しました。XP満額の基準は{1}%です。', resSpent:'予算 {0}/{1}ポイントを使用しました。',
  resActions:'あなたの対応', resNone:'何も対応しませんでした。', tagGood:'的確', tagWaste:'不要'
});

// Hành động ứng cứu. delay: số nhịp tới khi có hiệu lực. repeat: bấm được nhiều lần. toggle: bật tắt.
const SIM_ACTIONS = [
  {id:'scale',    cost:10, delay:4, repeat:true},
  {id:'cache',    cost:20, delay:1},
  {id:'limit',    cost:0,  delay:0, toggle:true},
  {id:'shed',     cost:0,  delay:0, toggle:true},
  {id:'breaker',  cost:10, delay:1},
  {id:'rollback', cost:0,  delay:3, repeat:true},
  {id:'kill',     cost:0,  delay:0, repeat:true},
  {id:'replica',  cost:60, delay:8},
  {id:'waf',      cost:10, delay:1},
  {id:'recache',  cost:10, delay:5, repeat:true}
];
const SIM_TICK_MS = 800;
let sim = null, simTimer = null;

function simNew(inc){
  return {inc, t:0, paused:false, over:false, budget:inc.budget, nodes:inc.nodes, lost:0, gone:0, pending:[], flags:Object.assign({}, inc.initFlags), env:{},
    hist:[], sumT:0, sumS:0, log:[], used:[], cur:null, pass:false, xp:0};
}
// Mô hình tải của một nhịp. Nút thắt là tầng có sức chứa nhỏ nhất; vượt sức chứa thì bị phạt thêm do nghẽn.
function simCompute(){
  const s = sim, inc = s.inc, f = s.flags, e = s.env;
  const legit = inc.traffic(s.t);                           // request của người dùng thật
  const traffic = legit+(f.waf ? 0 : e.botRps || 0);        // cộng thêm request của bot nếu chưa bị chặn
  const stuck = e.extSlow && !f.breaker;                    // worker treo vì chờ dịch vụ ngoài
  const webCap = s.nodes*100*(stuck ? .1 : 1);
  const webCost = (e.deployBad ? 2.5 : 1)*(f.shed ? .8 : 1);
  const dbCap = inc.dbCap*(f.replica ? 1.8 : 1)*(e.slowQuery ? .35 : 1);
  const dbCost = (f.cache && !e.cacheDown ? .4 : 1)*(f.shed ? .7 : 1);
  const cap = Math.min(webCap/webCost, dbCap/dbCost);       // req/s tối đa hệ thống chịu được
  const admitted = f.limit ? Math.min(traffic, cap) : traffic;
  const r = admitted/cap;
  let served = r <= 1 ? admitted : cap*(1-Math.min(.6, (r-1)*.5));
  if (e.deployBad) served *= .65;                           // bản lỗi trả 5xx cho 35% request
  if (f.shed) served *= .95;
  served *= legit/traffic;                                  // chỉ tính phần phục vụ cho người dùng thật
  const through = Math.min(admitted, webCap/webCost);       // phần đi qua được tầng web
  return {traffic, served, legit, admitted, webThrough:through, dbRequests:through*dbCost,
    webCpu:Math.min(100, admitted*webCost/(s.nodes*100)*100*(stuck ? .15 : 1)),
    workers:Math.min(100, admitted*webCost/webCap*100),
    dbCpu:Math.min(100, through*dbCost/dbCap*100),
    err:Math.max(0, (1-served/legit)*100),
    p95:r > 1 ? Math.min(9999, 3000+(r-1)*4000) : r > .7 ? 80+(r-.7)*1500 : 80};
}
function simLog(fn, kind){ sim.log.unshift({fn, kind:kind || '', t:sim.t}); if (sim.log.length > 30) sim.log.pop(); }
function simApply(id){
  const s = sim, name = () => tx('act_'+id);
  if (id === 'scale') s.nodes++;
  else if (id === 'rollback') {
    if (!s.env.deployBad && !s.env.leak) return simLog(() => tx('logNoRollback'));
    s.env.deployBad = false; s.env.leak = false; s.nodes += s.lost; s.lost = 0;      // bản cũ chạy lại, các máy đã chết khởi động lại được
  }
  else if (id === 'recache') { if (!s.env.cacheDown) return simLog(() => tx('logNoRecache')); s.env.cacheDown = false; }
  else if (id === 'kill') { if (!s.env.slowQuery) return simLog(() => tx('logNoKill')); s.env.slowQuery = false; }
  else s.flags[id] = true;
  simLog(() => tx('logDone', name()), 'good');
}
function simAct(id){
  const s = sim, a = SIM_ACTIONS.find(x => x.id === id);
  if (!a || s.over) return;
  if (a.toggle) {
    s.flags[id] = !s.flags[id];
    simLog(() => tx(s.flags[id] ? 'logOn' : 'logOff', tx('act_'+id)));
  } else {
    if (!a.repeat && (s.flags[id] || s.pending.some(p => p.id === id))) return;
    if (s.budget < a.cost) return simLog(() => tx('logNoBudget', tx('act_'+id)), 'bad'), updateSim();
    s.budget -= a.cost;
    if (a.delay === 0) simApply(id);
    else { s.pending.push({id, at:s.t+a.delay}); simLog(() => tx('logPending', tx('act_'+id))); }
  }
  if (!s.used.includes(id)) s.used.push(id);
  updateSim();
}
function simStep(){
  const s = sim, inc = s.inc, idx = INCIDENTS.indexOf(inc);
  inc.events.forEach(ev => {
    if (ev.t !== s.t) return;
    Object.assign(s.env, ev.set || {});
    if (ev.nodes) { s.nodes = Math.max(1, s.nodes+ev.nodes); s.gone += Math.max(0, -ev.nodes); }       // sự kiện làm mất (hoặc thêm) máy web
    simLog(() => locInc(INCIDENTS[idx]).eventText[ev.key], ev.set || ev.nodes ? 'bad' : '');
  });
  // Rò rỉ bộ nhớ: cứ 3 nhịp lại có một máy web bị hết bộ nhớ và chết
  if (s.env.leak && s.t%3 === 0 && s.nodes > 1) { s.nodes--; s.lost++; simLog(() => locInc(INCIDENTS[idx]).eventText.oom, 'bad'); }
  s.pending = s.pending.filter(p => { if (p.at > s.t) return true; simApply(p.id); return false; });
  const m = simCompute();
  s.cur = m; s.hist.push([m.traffic, m.served, m.legit]); s.sumT += m.legit; s.sumS += m.served;
  s.t++;
  if (s.t >= inc.ticks) {
    s.over = true; stopSim();
    const avail = s.sumS/s.sumT*100;
    // Qua hay trượt xét theo trạng thái lúc kết thúc: 5 nhịp cuối phục vụ được từ 90% request trở lên
    // nghĩa là hệ thống đã ổn định. Tỉ lệ tích luỹ cả phiên chỉ quyết định mức XP.
    const tail = s.hist.slice(-5), tT = tail.reduce((a, p) => a+p[2], 0), tS = tail.reduce((a, p) => a+p[1], 0);
    s.recovered = tS/tT >= .9;
    s.pass = s.recovered;
    s.onTarget = Math.round(avail) >= inc.target;           // cùng cách làm tròn với số hiển thị
    s.xp = s.onTarget ? Math.round(100+(avail-inc.target)*2+s.budget/2) : Math.max(40, Math.round(80-(inc.target-avail)*2));
    if (!s.pass) penalty(8);
    renderSim();
    pressureSimEnd(s.pass, s.recovered);
  } else updateSim();
}
function stopSim(){ clearInterval(simTimer); simTimer = null; }

/* ---------- Giao diện ---------- */
const SIM_TILES = ['mTraffic', 'mServed', 'mNodes', 'mWebCpu', 'mWorkers', 'mDbCpu', 'mErr', 'mP95'];
function renderSim(){
  const inc = locInc(INCIDENTS[openInc]);
  let h = '<div class="win wide"><header><span class="sev">'+inc.sev+'</span><h2 id="mTitle">'+esc(inc.title)+'<small>'+incMeta(inc)+'</small></h2><button type="button" class="x" data-act="close" aria-label="'+tx('close')+'">✕</button></header><div class="body">';
  if (!sim) {
    h += '<p class="brief">'+esc(inc.brief)+'</p><p class="note">'+tx('simHow', inc.ticks, inc.target, inc.budget)+'</p>'+
      '<div class="row"><button type="button" class="primary" data-act="simStart">'+tx('simStart')+'</button></div>';
  } else if (sim.over) {
    const avail = Math.round(sim.sumS/sim.sumT*100);
    h += '<canvas id="sim-chart" class="chart"></canvas>'+
      '<div class="fb '+(sim.pass ? 'ok' : 'no')+'"><b>'+tx(!sim.pass ? 'resFail' : sim.onTarget ? 'resPass' : 'resSlow')+'</b> '+tx('resAvail', avail, inc.target)+' '+tx('resSpent', inc.budget-sim.budget, inc.budget)+(sim.pass && !sim.onTarget ? ' '+tx('resSlowWhy') : '')+'</div>'+
      '<p class="ask">'+tx('resActions')+'</p>'+
      (sim.used.length ? '<div class="used">'+sim.used.map(id => '<span class="chipx '+(inc.useful.includes(id) ? 'good' : 'waste')+'">'+esc(tx('act_'+id))+' · '+tx(inc.useful.includes(id) ? 'tagGood' : 'tagWaste')+'</span>').join('')+'</div>' : '<p class="note">'+tx('resNone')+'</p>')+
      '<div class="fb tip">'+esc(sim.pass ? inc.verdict : inc.hint)+'</div>';
    if (sim.pass) {
      h += '<div class="lesson"><h3>'+esc(inc.lesson.title)+'</h3><ul>'+inc.lesson.points.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul></div>'+
        '<div class="row"><span class="reward">'+rewardText(sim.xp)+'</span><button type="button" class="primary" data-act="simFinish">'+tx('finish')+'</button><button type="button" class="ghost" data-act="simRetry">'+tx('simRetry')+'</button></div>';
    } else h += '<div class="row"><button type="button" class="primary" data-act="simRetry">'+tx('simRetry')+'</button></div>';
  } else {
    h += '<div class="simbar"><span id="sim-time"></span><span id="sim-avail"></span><span id="sim-budget"></span><button type="button" class="ghost" data-act="simPause" id="sim-pause"></button></div>'+
      '<div class="sim"><div class="simL"><canvas id="sim-chart" class="chart"></canvas>'+
      '<div class="legend"><i class="lg t"></i>'+tx('lgTraffic')+'<i class="lg s"></i>'+tx('lgServed')+'</div>'+
      '<div class="tiles">'+SIM_TILES.map(k => '<div class="tile" id="t-'+k+'"><span>'+tx(k)+'</span><b></b></div>').join('')+'</div>'+
      '<p class="ask">'+tx('simLog')+'</p><div class="simlog" id="sim-log" aria-live="polite"></div></div>'+
      '<div class="simR"><p class="ask">'+tx('simActions')+'</p><div class="acts">'+SIM_ACTIONS.map(a =>
        '<button type="button" class="act" data-act="simDo" data-id="'+a.id+'"><b>'+esc(tx('act_'+a.id))+'</b><span class="d">'+esc(tx('actd_'+a.id))+'</span><span class="c"></span></button>').join('')+'</div></div></div>';
  }
  if (sim) h = h.replace('<canvas id="sim-chart"', flowMarkup(false)+'<canvas id="sim-chart"');
  $('modal').innerHTML = h+'</div></div>';
  callDecorate();
  if (sim) { if (sim.over) { drawSimChart(); flowDrawLoad(); } else updateSim(); }
}
// Cập nhật số liệu tại chỗ, không dựng lại cửa sổ, để nút đang được focus không bị mất.
function updateSim(){
  const s = sim, inc = s.inc, m = s.cur || simCompute();
  if (!$('sim-time')) return;
  $('sim-time').textContent = tx('simTime', s.t, inc.ticks);
  $('sim-avail').textContent = tx('simAvail', s.sumT ? Math.round(s.sumS/s.sumT*100) : 100, inc.target);
  $('sim-budget').textContent = tx('simBudget', s.budget);
  $('sim-pause').textContent = tx(s.paused ? 'simResume' : 'simPause');
  const pct = v => Math.round(v)+'%';
  const vals = {mTraffic:tx('unitRps', Math.round(m.traffic)), mServed:tx('unitRps', Math.round(m.served)), mNodes:String(s.nodes),
    mWebCpu:pct(m.webCpu), mWorkers:pct(m.workers), mDbCpu:pct(m.dbCpu), mErr:pct(m.err), mP95:Math.round(m.p95)+' ms'};
  const hot = {mWebCpu:m.webCpu >= 95, mWorkers:m.workers >= 95, mDbCpu:m.dbCpu >= 95, mErr:m.err > 5, mP95:m.p95 > 1000};
  SIM_TILES.forEach(k => { const el = $('t-'+k); el.lastElementChild.textContent = vals[k]; el.classList.toggle('hot', !!hot[k]); });
  document.querySelectorAll('#modal .act').forEach(b => {
    const a = SIM_ACTIONS.find(x => x.id === b.dataset.id), pend = s.pending.filter(p => p.id === a.id);
    const cost = a.cost ? tx('costPts', a.cost) : tx('costFree');
    let st = a.delay ? tx('stDelay', a.delay) : '';
    if (a.toggle) st = tx(s.flags[a.id] ? 'stOn' : 'stOff');
    else if (pend.length) st = tx('stPending', Math.max(1, Math.min.apply(null, pend.map(p => p.at))-s.t));
    else if (s.flags[a.id]) st = tx('stDone');
    b.lastElementChild.textContent = cost+(st ? ' · '+st : '');
    b.classList.toggle('on', !!s.flags[a.id]);
    b.disabled = !a.repeat && !a.toggle && (!!s.flags[a.id] || pend.length > 0);
  });
  $('sim-log').innerHTML = s.log.slice(0, 8).map(l => '<div class="'+l.kind+'"><span>'+String(l.t).padStart(2, '0')+'</span>'+esc(l.fn())+'</div>').join('');
  drawSimChart(); flowDrawLoad();
}
function drawSimChart(){
  const c = $('sim-chart'); if (!c) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = 150;
  c.width = w*dpr; c.height = h*dpr; c.style.height = h+'px';
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  const inc = sim.inc, n = inc.ticks, hist = sim.hist;
  let max = 100; for (let t = 0; t < n; t++) max = Math.max(max, inc.traffic(t));
  (inc.events || []).forEach(ev => { if (ev.set && ev.set.botRps) max = Math.max(max, inc.traffic(ev.t)+ev.set.botRps); });   // tính cả đỉnh do bot
  max *= 1.15;
  const x = i => 4+i*(w-8)/(n-1), y = v => h-6-v*(h-14)/max;
  g.strokeStyle = '#2a4257'; g.lineWidth = 1;
  for (let k = 1; k <= 3; k++) { g.beginPath(); g.moveTo(0, y(max*k/4)); g.lineTo(w, y(max*k/4)); g.stroke(); }
  const line = (j, color, fill) => {
    if (!hist.length) return;
    g.beginPath(); hist.forEach((p, i) => i ? g.lineTo(x(i), y(p[j])) : g.moveTo(x(i), y(p[j])));
    g.strokeStyle = color; g.lineWidth = 2; g.stroke();
    if (fill) { g.lineTo(x(hist.length-1), h); g.lineTo(x(0), h); g.closePath(); g.fillStyle = fill; g.fill(); }
  };
  line(1, '#56d68b', 'rgba(86,214,139,.18)');
  line(0, '#5cd6e0');
  if (hist.length) { const p = hist[hist.length-1]; g.fillStyle = '#56d68b'; g.beginPath(); g.arc(x(hist.length-1), y(p[1]), 3.5, 0, 7); g.fill(); }
}
function simClick(b){
  const act = b.dataset.act;
  if (act === 'close') return closeModal();
  if (act === 'simStart' || act === 'simRetry') {
    stopSim(); sim = simNew(INCIDENTS[openInc]); renderSim();
    simStep();
    simTimer = setInterval(() => { if (sim && !sim.paused && !sim.over) simStep(); }, SIM_TICK_MS);
  }
  if (act === 'simPause' && sim) { sim.paused = !sim.paused; updateSim(); }
  if (act === 'simDo' && sim) simAct(b.dataset.id);
  if (act === 'simFinish' && sim && sim.pass) { const xp = sim.xp; stopSim(); solve(openInc, xp); }
}
