'use strict';
/* Minh hoạ luồng request bằng SVG. Mô hình Quá tải lấy số liệu từ simCompute;
   bài code lấy kết quả của chính dòng replay đang chạy. Không sinh request mạng thật. */
Object.assign(UI.vi, {flowTitle:'Luồng request', flowNote:'Minh hoạ • các chấm là mẫu request', flowAgain:'Chạy lại luồng', flowBefore:'Trước khi khắc phục', flowIdle:'Chọn một cách xử lý rồi theo dõi request đi qua hệ thống.', flowUser:'Khách hàng', flowCron:'Job định kỳ', flowLb:'Cân bằng tải', flowServer:'Máy ứng dụng', flowDb:'Cơ sở dữ liệu', flowFile:'Kho file', flowShell:'Lệnh hệ thống', flowBrowser:'Trình duyệt khác', flowNet:'Mạng nội bộ', flowPartner:'Dịch vụ ngoài', flowMail:'Email / PDF', flowSession:'Session', flowCache:'Cache / DB', flowWait:'Đang chờ', flowBlock:'Bị chặn / từ chối', flowFail:'Lỗi / chậm', flowOk:'Hoàn tất', flowRequest:'Request', flowGone:'Không phản hồi', flowPending:'Đang khởi tạo', flowStable:'Hệ thống đang phục vụ ổn định.', flowDrop:'Request lỗi hoặc bị rớt: {0}%.', flowDead:'{0} máy không phản hồi.', flowBot:'Bot', flowLimited:'Rate limit', flowBypass:'Bypass', flowCircuit:'Ngắt kết nối', flowReplica:'Replica', flowRps:'{0} req/s', flowCheck:'Kiểm tra số liệu', flowQueue:'Hàng đợi', flowDone:'Đã phát lại {0} lượt kiểm tra.', flowReply:'Phản hồi', flowSample:'Sơ đồ là minh hoạ; kết quả chi tiết nằm ở từng lượt kiểm tra.'});
Object.assign(UI.en, {flowTitle:'Request flow', flowNote:'Illustration • dots sample requests', flowAgain:'Replay flow', flowBefore:'Before the fix', flowIdle:'Choose a response and watch requests travel through the system.', flowUser:'Clients', flowCron:'Scheduled job', flowLb:'Load balancer', flowServer:'Application', flowDb:'Database', flowFile:'File storage', flowShell:'System command', flowBrowser:'Other browser', flowNet:'Internal network', flowPartner:'External service', flowMail:'Email / PDF', flowSession:'Session', flowCache:'Cache / DB', flowWait:'Waiting', flowBlock:'Blocked / rejected', flowFail:'Failed / slow', flowOk:'Completed', flowRequest:'Request', flowGone:'Not responding', flowPending:'Starting', flowStable:'The system is serving steadily.', flowDrop:'Failed or dropped requests: {0}%.', flowDead:'{0} nodes are not responding.', flowBot:'Bots', flowLimited:'Rate limit', flowBypass:'Bypass', flowCircuit:'Circuit open', flowReplica:'Replica', flowRps:'{0} req/s', flowCheck:'Check metrics', flowQueue:'Queue', flowDone:'Replayed {0} checks.', flowReply:'Response', flowSample:'The diagram is illustrative; each check lists its detailed outcome.'});
Object.assign(UI.ja, {flowTitle:'リクエストの流れ', flowNote:'概念図・点はリクエストの一部', flowAgain:'流れを再生', flowBefore:'修正前', flowIdle:'対応を選び、システム内のリクエストの流れを確認します。', flowUser:'ユーザー', flowCron:'定期ジョブ', flowLb:'負荷分散', flowServer:'アプリ', flowDb:'データベース', flowFile:'ファイル保存', flowShell:'システムコマンド', flowBrowser:'別のブラウザ', flowNet:'内部ネットワーク', flowPartner:'外部サービス', flowMail:'メール / PDF', flowSession:'セッション', flowCache:'キャッシュ / DB', flowWait:'待機中', flowBlock:'遮断 / 拒否', flowFail:'失敗 / 遅延', flowOk:'完了', flowRequest:'リクエスト', flowGone:'応答なし', flowPending:'起動中', flowStable:'システムは安定して処理しています。', flowDrop:'失敗または破棄されたリクエスト: {0}%。', flowDead:'{0}台が応答していません。', flowBot:'ボット', flowLimited:'レート制限', flowBypass:'迂回', flowCircuit:'接続を遮断', flowReplica:'レプリカ', flowRps:'{0} req/s', flowCheck:'メトリクス確認', flowQueue:'キュー', flowDone:'{0}件のチェックを再生しました。', flowReply:'レスポンス', flowSample:'図は概念図です。詳細な結果は各チェックに表示されます。'});
const FLOW_DST = {db:'flowDb', file:'flowFile', shell:'flowShell', browser:'flowBrowser', net:'flowNet', partner:'flowPartner', mail:'flowMail', session:'flowSession', cache:'flowCache'};
const FLOW_ROW_MS = 1800;
let flowToken = 0;
let flowReplay = null;
const flowEsc = x => esc(String(x));
function flowMarkup(replay){
  return '<section class="flow" aria-label="'+tx('flowTitle')+'"><div class="flowhead"><b>'+tx('flowTitle')+'</b><small>'+tx('flowNote')+'</small>'+(replay ? '<button type="button" class="ghost" data-act="flowAgain">'+tx('flowAgain')+'</button>' : '')+'</div><div class="flowview"></div><p class="flowcap" role="status"></p><div class="flowlegend"><span class="f-cyan">● '+tx('flowRequest')+'</span><span class="f-green">● '+tx('flowOk')+'</span><span class="f-amber">● '+tx('flowBlock')+'</span><span class="f-red">● '+tx('flowFail')+'</span></div></section>';
}
// Pure models are also used by tools/check-flow.js to validate every replay outcome.
function flowCodeModel(inc, index, passed, preview){
  const cfg = inc.flow || {src:'user', dst:'db'}, row = (inc.replay || [])[index] || ['check',''];
  const type = row[0], blocked = type === 'load' || type === 'check' ? false : type === 'attack' || type === 'bad' ? passed : (cfg.stop || []).includes(index) ? passed : !passed;
  return {kind:preview ? 'preview' : type, cfg, passed, blocked, burst:type === 'load' || cfg.pattern === 'fanout' && !passed || cfg.pattern === 'race',
    slow:inc.mode === 'perf' && !passed, targetBad:!passed && !blocked, caption:preview ? tx('flowBefore') : row[1]};
}
function flowLoadModel(s){
  const m=s.cur || simCompute(), f=s.flags, e=s.env;
  const dead=s.lost+(s.gone || 0), pending=s.pending.filter(p=>p.id==='scale').length;
  return {m, f, e, live:s.nodes, dead, pending, count:s.nodes+dead+pending,
    webBad:!!e.deployBad || m.workers>=95, dbBad:m.dbCpu>=95,
    extBad:!!e.extSlow && !f.breaker,
    caption:(dead ? tx('flowDead',dead)+' ' : '')+tx(m.err>5 ? 'flowDrop' : 'flowStable',Math.round(m.err))};
}
function flowSvg(nodes, edges, opts){
  const reduced=REDUCED, h=opts.h || 230;
  const line=(e,i)=>{
    const a=e.a, b=e.b, bend=(a.x+b.x)/2, d=e.reply ? 'M '+a.x+' '+(a.y+30)+' Q '+bend+' '+(a.y+100)+' '+b.x+' '+(b.y+30) : 'M '+(a.x+48)+' '+a.y+' C '+bend+' '+a.y+' '+bend+' '+b.y+' '+(b.x-48)+' '+b.y;
    const col=e.color || 'cyan', dots=e.dots==null ? 2 : e.dots;
    let z='<path class="flowwire '+col+'" d="'+d+'"'+(e.dashed?' stroke-dasharray="5 5"':'')+'/>';
    if(!reduced && !opts.still) for(let k=0;k<dots;k++) z+='<circle class="flowdot '+col+'" r="3"><animateMotion dur="'+(e.slow?3.2:1.25)+'s" begin="-'+(k*1.25/Math.max(1,dots)).toFixed(2)+'s" repeatCount="indefinite" path="'+d+'"/></circle>';
    if(e.stop) z+='<text class="flowcross '+(e.stopColor || col)+'" x="'+(b.x-51)+'" y="'+(b.y+5)+'">×</text>';
    return z;
  };
  const node=n=>{
    const color=n.state || 'cyan';
    // Icons are purpose-built simple strokes. Labels remain in SVG for sharp scaling.
    let icon=n.icon==='db' ? '<ellipse cx="0" cy="-12" rx="16" ry="6"/><path d="M-16-12V10C-16 19 16 19 16 10V-12 M-16-1C-16 8 16 8 16-1"/>' : n.icon==='user' ? '<circle cx="0" cy="-10" r="7"/><path d="M-15 15V8Q0-4 15 8V15"/>' : n.icon==='lb' ? '<path d="M-17 0H-4M-4-15V15M-4-15H16M-4 0H16M-4 15H16 M11-19L16-15 11-11 M11-4L16 0 11 4 M11 11L16 15 11 19"/>' : '<rect x="-18" y="-17" width="36" height="12" rx="3"/><rect x="-18" y="3" width="36" height="12" rx="3"/><path d="M-12-11H-8M-12 9H-8"/>';
    return '<g class="flownode '+color+(n.dead?' dead':'')+'" transform="translate('+n.x+' '+n.y+')"><rect class="flowbox" x="-48" y="-29" width="96" height="58" rx="9"'+(n.pending?' stroke-dasharray="5 4"':'')+'/><g class="flowicon">'+icon+'</g><text class="flowlabel" y="45">'+flowEsc(n.label)+'</text><text class="flowsub" y="62">'+flowEsc(n.detail || '')+'</text>'+(n.dead?'<text class="flowcross" x="31" y="-15">×</text>':'')+'</g>';
  };
  return '<svg viewBox="0 0 840 '+h+'" aria-hidden="true" focusable="false">'+edges.map(line).join('')+nodes.map(node).join('')+'</svg>';
}
function flowPut(html, caption){
  const root=document.querySelector('#modal .flow'); if(!root) return;
  root.querySelector('.flowview').innerHTML=html;
  root.querySelector('.flowcap').textContent=caption;
}
function flowDrawCode(inc, index, passed, preview){
  const x=flowCodeModel(inc,index,passed,preview), cfg=x.cfg;
  const a={x:85,y:90,icon:'user',label:tx(cfg.src==='cron'?'flowCron':'flowUser')};
  const b={x:400,y:90,label:inc.host,detail:preview?'':tx(x.blocked?'flowBlock':x.slow?'flowWait':'flowServer'),state:preview?'cyan':x.blocked?'amber':x.slow?'red':'cyan'};
  const c={x:735,y:90,icon:cfg.dst==='db'||cfg.dst==='cache'?'db':'server',label:tx(FLOW_DST[cfg.dst]),state:preview||x.blocked?'cyan':passed?'green':x.targetBad||x.slow?'red':'cyan'};
  let edges=[{a,b,color:preview?'cyan':x.kind==='attack'?'red':'cyan',dots:x.burst?7:2,slow:x.slow}];
  if(!x.blocked || preview) edges.push({a:b,b:c,color:preview?'cyan':passed?'green':'red',dots:x.burst?7:2,slow:x.slow});
  else { edges[0].stop=true; edges[0].stopColor=passed?'amber':'red'; }
  if(x.slow) for(let k=0;k<4;k++) edges[0].dots++;
  if(x.kind==='check') edges=edges.map(e=>Object.assign({},e,{dots:0,color:passed?'green':'red'}));
  if(passed && !x.blocked && !preview && x.kind!=='check') edges.push({a:c,b:a,color:'green',dots:1,reply:true});
  let caption=preview ? tx('flowBefore')+' · '+tx('flowSample') : tx('kind')[x.kind]+': '+inc.replay[index][1];
  if(!preview){ const p=prog[openInc]; const detail=p.res ? (passed?HARD[inc.id].rows[index][0]:HARD[inc.id].rows[index][1]) : inc.patches[p.patch].out[index][0]; caption+=' → '+detail; }
  flowPut(flowSvg([a,b,c],edges,{h:195}), caption);
}
function flowDrawLoad(){
  if(!sim) return;
  const x=flowLoadModel(sim), m=x.m, f=x.f, e=x.e;
  const user={x:65,y:125,icon:'user',label:tx('flowUser'),detail:tx('flowRps',Math.round(m.legit))};
  const lb={x:220,y:125,icon:'lb',label:tx('flowLb'),detail:f.limit?tx('flowLimited'):f.waf?'WAF':''};
  const nodes=[user,lb], edges=[{a:user,b:lb,dots:Math.min(9,Math.max(2,Math.ceil(m.legit/120)))}];
  const shown=Math.min(6,x.count), rows=Math.ceil(shown/2), h=Math.max(340,rows*104+40), center=h/2-10;
  user.y=lb.y=center;
  // First five nodes are individual; the sixth groups the remainder without inventing node identities.
  const bus={x:595,y:center};
  for(let i=0;i<shown;i++){
    const group=i===5&&x.count>6, nLive=group?Math.max(0,x.live-i):(i<x.live?1:0);
    const nDead=group?Math.max(0,x.live+x.dead-Math.max(i,x.live)):(i>=x.live&&i<x.live+x.dead?1:0);
    const nPending=group?x.pending:(i>=x.live+x.dead?1:0);
    const dead=!nLive&&nDead>0, pending=!nLive&&nPending>0;
    const n={x:360+(i%2)*140,y:44+Math.floor(i/2)*104,label:group?'Web '+(i+1)+'–'+x.count:'Web '+(i+1),
      detail:group ? nLive+' ON / '+nDead+' OFF / '+nPending+'…' : dead?tx('flowGone'):pending?tx('flowPending'):tx('flowRps',Math.round((m.webThrough || 0)*nLive/Math.max(1,x.live))),
      state:pending?'amber':dead?'red':x.webBad?'red':'cyan',dead,pending};
    nodes.push(n); edges.push({a:lb,b:n,color:dead?'red':pending?'amber':'cyan',dots:dead||pending?0:Math.min(4,Math.ceil(m.traffic/Math.max(1,x.live)/80)),dashed:dead||pending,slow:x.extBad,stop:dead});
    if(nLive) edges.push({a:n,b:bus,color:x.webBad?'red':'cyan',dots:1,slow:x.extBad});
  }
  const cache={x:760,y:45,label:'Cache',detail:e.cacheDown?tx('flowGone'):f.cache?tx('flowRps',Math.round((m.webThrough||0)*.6)):tx('flowBypass'),state:e.cacheDown?'red':f.cache?'green':'amber'};
  const db={x:760,y:165,icon:'db',label:tx('flowDb'),detail:Math.round(m.dbCpu)+'%'+(f.replica?' + '+tx('flowReplica'):''),state:x.dbBad?'red':'green'};
  const web=bus; nodes.push(cache,db);
  edges.push({a:web,b:cache,color:e.cacheDown?'red':f.cache?'green':'amber',dots:f.cache&&!e.cacheDown?3:0,dashed:!f.cache||e.cacheDown,stop:e.cacheDown});
  edges.push({a:web,b:db,color:x.dbBad?'red':'green',dots:Math.min(6,Math.max(1,Math.ceil((m.dbRequests||0)/100))),slow:x.dbBad});
  if(e.extSlow || f.breaker){const ext={x:760,y:285,label:tx('flowPartner'),detail:f.breaker?tx('flowCircuit'):tx('flowWait'),state:x.extBad?'red':'amber'};nodes.push(ext);edges.push({a:web,b:ext,color:x.extBad?'red':'amber',slow:x.extBad,dots:f.breaker?0:2,stop:!!f.breaker});}
  if(e.botRps){const bot={x:65,y:Math.max(40,center-100),icon:'user',label:tx('flowBot'),detail:tx('flowRps',e.botRps),state:'red'};nodes.push(bot);edges.push({a:bot,b:lb,color:f.waf?'amber':'red',dots:5,stop:!!f.waf});}
  const caption=x.caption+' '+tx('mNodes')+': '+x.live+(x.pending?' + '+x.pending+' '+tx('flowPending'):'')+'.';
  flowPut(flowSvg(nodes,edges,{h,still:sim.paused||sim.over}),caption);
}
function flowStop(){ flowToken++; flowReplay=null; }
function flowBeginCode(inc, preview){
  flowStop(); if(preview){ flowDrawCode(inc,0,false,true); return; }
  const p=prog[openInc], outcomes=p.res?p.res.rows:inc.patches[p.patch].out.map(o=>!!o[1]);
  flowReplay={inc,outcomes}; flowPlayCode();
}
function flowPlayCode(){
  if(!flowReplay) return;
  const {inc,outcomes}=flowReplay, token=++flowToken;
  clearTimeout(replayT);
  const rows=[...document.querySelectorAll('#modal .rq')], result=document.querySelector('#modal .result');
  rows.forEach(r=>r.classList.remove('on','flow-current')); result.classList.remove('on');
  let i=0;
  function next(){
    if(token!==flowToken || !document.querySelector('#modal .flow')) return;
    rows.forEach(r=>r.classList.remove('flow-current'));
    if(i>=rows.length){ const svg=document.querySelector('#modal .flow svg'); if(svg&&svg.pauseAnimations) svg.pauseAnimations(); result.classList.add('on'); document.querySelector('#modal .flowcap').textContent=tx('flowDone',rows.length)+' '+tx('flowSample'); return; }
    rows[i].classList.add('on','flow-current'); flowDrawCode(inc,i,outcomes[i],false); i++;
    replayT=setTimeout(next,REDUCED?0:FLOW_ROW_MS);
  }
  next();
}
