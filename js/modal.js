'use strict';
/* ============================================================
   6. CỬA SỔ SỰ CỐ
   ============================================================ */
// Thứ tự hiện các bản vá, xáo lại mỗi lần làm bài. p.patch vẫn là chỉ số gốc trong dữ liệu.
function shuffled(n){
  const a = Array.from({length:n}, (x, i) => i);
  for (let i = n-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function openModal(st){
  // Một máy có thể có nhiều sự cố trong cùng chế độ (các kịch bản Quá tải): ưu tiên sự cố đang báo động.
  const cur = INCIDENTS[active];
  const i = st.office ? active : cur && cur.host === st.name && cur.mode === S.mode ? active : INCIDENTS.findIndex(x => x.host === st.name && x.mode === S.mode);
  if (i < 0) return;
  openInc = i; target = null; pending = null;
  for (const k in keys) keys[k] = false;
  if (!prog[i]) prog[i] = {step:0, ok:false, fb:null, pick:-1, patch:-1, wrong:0, hints:0, fails:0, code:null, res:null, usedSol:false, order:shuffled((INCIDENTS[i].patches || []).length)};
  if (INCIDENTS[i].kind === 'sim') sim = null;
  $('modal').classList.add('on'); render();
}
function closeModal(){
  $('modal').classList.remove('on'); openInc = -1; clearTimeout(replayT);
  stopSim(); sim = null;
  if (allDone() && active < 0) setTimeout(showOutro, 900);
}
function codeBlock(lines, act, p, answers){
  return '<div class="code">'+lines.map((l, i) => {
    const idx = act === 'code' ? i+1 : i;
    const cls = p.pick === idx ? (p.ok ? ' hit' : ' miss') : (p.ok && answers.includes(idx) ? ' hit' : '');
    return '<button type="button" class="ln'+cls+'" data-act="'+act+'" data-i="'+idx+'"'+(p.ok ? ' disabled' : '')+'><span class="no">'+(i+1)+'</span><code>'+(act === 'code' ? hl(l) : esc(l))+'</code></button>';
  }).join('')+'</div>';
}
function staticCode(src){
  return '<div class="code">'+src.split('\n').map(l => '<div class="ln"><code>'+hl(l)+'</code></div>').join('')+'</div>';
}
let replayT;
function render(){
  if (INCIDENTS[openInc].kind === 'sim') return renderSim();
  const inc = locInc(INCIDENTS[openInc]), p = prog[openInc];
  const KIND = tx('kind');
  let h = '<div class="win"><header><span class="sev">'+inc.sev+'</span><h2 id="mTitle">'+esc(inc.title)+'<small>'+incMeta(inc)+'</small></h2><button type="button" class="x" data-act="close" aria-label="'+tx('close')+'">✕</button></header>';
  h += '<div class="steps">'+tx('steps').map((s, i) => '<span class="'+(i < p.step ? 'done' : i === p.step ? 'cur' : '')+'">'+s+'</span>').join('')+'</div><div class="body">';
  const fb = p.fb ? '<div class="fb '+(p.fb.ok ? 'ok' : 'no')+'">'+esc(p.fb.text)+'</div>' : '';
  const next = p.ok ? '<div class="row"><button type="button" class="primary" data-act="next">'+tx('next')+'</button></div>' : '';
  if (p.step === 0) {
    h += '<p class="brief">'+esc(inc.brief)+'</p><p class="ask">'+esc(inc.logAsk)+'</p>'+codeBlock(inc.logs, 'log', p, inc.logAnswer)+fb+next;
  } else if (p.step === 1) {
    h += '<p class="ask">'+esc(inc.codeAsk)+'</p>'+codeBlock(inc.code.split('\n'), 'code', p, inc.codeAnswer)+fb+next;
  } else if (p.step === 2 && S.level === 'hard' && HARD[inc.id]) {
    const H = HARD[inc.id];
    if (p.code == null) p.code = inc.code;
    h += '<p class="ask">'+esc(H.task)+'</p>'+
      '<textarea class="editor" id="ed-'+inc.id+'" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="'+tx('edAria')+'">'+esc(p.code)+'</textarea>'+
      H.hints.slice(0, p.hints).map((x, i) => '<div class="fb tip">'+tx('hintN', i+1)+esc(x)+'</div>').join('')+
      '<div class="row"><button type="button" class="primary" data-act="deployHard">'+tx('deploy')+'</button>'+
      '<button type="button" class="ghost" data-act="hint"'+(p.hints >= H.hints.length ? ' disabled' : '')+'>'+tx('hintBtn')+'</button>'+
      '<button type="button" class="ghost" data-act="resetCode">'+tx('resetCode')+'</button>'+
      (p.fails >= 2 ? '<button type="button" class="ghost" data-act="solution">'+tx('solution')+'</button>' : '')+'</div>'+
      '<p class="note">'+tx('hardNote')+(p.fails >= 2 ? tx('hardNoteSol') : '')+'</p>';
  } else if (p.step === 2) {
    h += '<p class="ask">'+tx('choosePatch', inc.host)+'</p><div class="patches">'+p.order.map((i, pos) => { const pt = inc.patches[i]; return (
      '<button type="button" class="patch'+(p.patch === i ? ' sel' : '')+'" data-act="patch" data-i="'+i+'"><b>'+String.fromCharCode(65+pos)+'. '+esc(pt.name)+'</b>'+staticCode(pt.code)+'</button>'); }).join('')+'</div>'+
      '<div class="row"><button type="button" class="primary" data-act="deploy"'+(p.patch < 0 ? ' disabled' : '')+'>'+tx('deploy')+'</button></div>';
  } else if (p.res) {
    const H = HARD[inc.id], r = p.res;
    h += '<p class="brief">'+tx('deployedOwn')+'</p><div class="replay">'+inc.replay.map((q, i) =>
      '<div class="rq"><span class="tag '+q[0]+'">'+KIND[q[0]]+'</span><code>'+esc(q[1])+'</code><span class="out '+(r.rows[i] ? 'ok' : 'ng')+'">'+(r.rows[i] ? '✓ ' : '✗ ')+esc(r.rows[i] ? H.rows[i][0] : r.lint ? tx('lint500') : H.rows[i][1])+'</span></div>').join('')+'</div>';
    h += '<div class="result">';
    if (r.pass) {
      h += '<div class="fb ok">'+tx('passAll')+'</div>'+r.notes.map(x => '<div class="fb tip">'+tx('noteLbl')+esc(x)+'</div>').join('')+
        '<div class="lesson"><h3>'+esc(inc.lesson.title)+'</h3><ul>'+inc.lesson.points.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul></div>'+
        '<div class="row"><span class="reward">'+rewardText(rewardXp(p))+'</span><button type="button" class="primary" data-act="finish">'+tx('finish')+'</button></div>';
    } else h += '<div class="fb no"><ul>'+r.why.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul></div><div class="row"><button type="button" class="primary" data-act="retryHard">'+tx('retryHard')+'</button></div>';
    h += '</div>';
  } else {
    const pt = inc.patches[p.patch], good = !!pt.good;
    h += '<p class="brief">'+tx('deployed', String.fromCharCode(65+p.order.indexOf(p.patch)))+'</p><div class="replay">'+inc.replay.map((r, i) =>
      '<div class="rq"><span class="tag '+r[0]+'">'+KIND[r[0]]+'</span><code>'+esc(r[1])+'</code><span class="out '+(pt.out[i][1] ? 'ok' : 'ng')+'">'+(pt.out[i][1] ? '✓ ' : '✗ ')+esc(pt.out[i][0])+'</span></div>').join('')+'</div>';
    h += '<div class="result"><div class="fb '+(good ? 'ok' : 'no')+'">'+esc(pt.verdict)+'</div>';
    if (good) {
      h += '<div class="lesson"><h3>'+esc(inc.lesson.title)+'</h3><ul>'+inc.lesson.points.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul></div>'+
        '<div class="row"><span class="reward">'+rewardText(rewardXp(p))+'</span><button type="button" class="primary" data-act="finish">'+tx('finish')+'</button></div>';
    } else h += '<div class="row"><button type="button" class="primary" data-act="retry">'+tx('retry')+'</button></div>';
    h += '</div>';
  }
  $('modal').innerHTML = h+'</div></div>';
  callDecorate();
  if (p.step === 3) {
    const rows = $('modal').querySelectorAll('.rq'), res = $('modal').querySelector('.result');
    const gap = REDUCED ? 0 : 650;
    let i = 0;
    (function show(){
      if (i < rows.length) { rows[i++].classList.add('on'); replayT = setTimeout(show, gap); }
      else { res.classList.add('on'); res.scrollIntoView({block:'nearest'}); }
    })();
  } else {
    const f = $('modal').querySelector('[data-act="next"]'); if (f) f.focus();
  }
}
const incMeta = inc => esc([inc.host, topicName(topicOf(inc)), tx('levels')[inc.level]].join(' · '));
// Bài đã nhận thưởng thì làm lại chỉ để luyện.
const rewardText = xp => S.solved.includes(INCIDENTS[openInc].id) ? tx('replayed') : tx('reward', xp);
const rewardXp = p => p.usedSol ? 40 : Math.max(40, (p.res ? 200 : 100)-p.wrong*15-p.hints*10);

$('modal').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (INCIDENTS[openInc] && INCIDENTS[openInc].kind === 'sim') return simClick(b);
  const inc = locInc(INCIDENTS[openInc]), p = prog[openInc], i = +b.dataset.i, act = b.dataset.act;
  if (act === 'close') return closeModal();
  const ta = $('modal').querySelector('textarea.editor');
  if (ta) p.code = ta.value;
  if (act === 'hint') p.hints++;
  if (act === 'resetCode') p.code = inc.code;
  if (act === 'solution') { p.code = HARD[inc.id].sol; p.usedSol = true; }
  if (act === 'deployHard') {
    p.res = gradeHard(inc, p.code); p.step = 3;
    if (!p.res.pass) { p.fails++; p.wrong++; penalty(6); }
  }
  if (act === 'retryHard') { p.step = 2; p.res = null; clearTimeout(replayT); }
  if (act === 'log' || act === 'code') {
    const ans = act === 'log' ? inc.logAnswer : inc.codeAnswer;
    p.pick = i;
    if (ans.includes(i)) { p.ok = true; p.fb = {ok:true, text:act === 'log' ? inc.logOk : inc.codeOk}; }
    else {
      p.wrong++; penalty(4);
      const hint = act === 'log' ? (inc.logHint || {})[i] : (inc.near || {})[i];
      p.fb = {ok:false, text:hint || tx(act === 'log' ? 'wrongLog' : 'wrongCode')};
    }
  }
  if (act === 'next') { p.step++; p.ok = false; p.fb = null; p.pick = -1; }
  if (act === 'patch') p.patch = i;
  if (act === 'deploy' && p.patch >= 0) {
    p.step = 3;
    if (!inc.patches[p.patch].good) { p.wrong++; penalty(10); }
  }
  if (act === 'retry') { p.step = 2; p.patch = -1; clearTimeout(replayT); }
  if (act === 'finish') return solve(openInc);
  render();
});

$('modal').addEventListener('input', e => {
  if (openInc >= 0 && e.target.matches('textarea.editor')) prog[openInc].code = e.target.value;
});
$('modal').addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !e.target.matches('textarea.editor')) return;
  e.preventDefault();
  const a = e.target, s = a.selectionStart;
  a.setRangeText('    ', s, a.selectionEnd, 'end');
  prog[openInc].code = a.value;
});

function solve(i, xp){
  const inc = INCIDENTS[i], st = stationOf(inc);
  if (!S.solved.includes(inc.id)) {
    S.solved.push(inc.id); S.xp += xp != null ? xp : rewardXp(prog[i]); S.coin += 50;
    burst(new T.Vector3(st.group.position.x, st.top-.6, st.group.position.z+.6), 0x56d68b);
    burst(player.position.clone().setY(2), 0xf2a541);
  }
  setState(st, 'fixed');
  toast(tx('fixedToast', inc.host), tx('fixedSub', locInc(inc).lesson.title), true);
  active = -1; pressureStop(true); hud(); closeModal();
  if (!allDone()) setTimeout(raise, 2600);
}
function raise(){
  if (active >= 0 || !S.started || $('intro').classList.contains('on')) return;
  const i = nextInc();
  if (i < 0) return;
  S.next = null; S.topic = INCIDENTS[i].topic;
  active = i; setState(stationOf(INCIDENTS[i]), 'alert'); pressureStart(INCIDENTS[i]); hud();
  toast(tx('alertToast', INCIDENTS[i].sev, INCIDENTS[i].host), locInc(INCIDENTS[i]).title);
}
function showOutro(){
  if (modalOpen() || !allDone()) return;
  $('rank').textContent = tx(S.stab >= 90 ? 'rank1' : S.stab >= 70 ? 'rank2' : 'rank3');
  $('outroMsg').textContent = tx('outroMsg', modeList().length, modeList().map(x => locInc(x).lesson.title).join(tx('sep')));
  $('oXp').textContent = S.xp; $('oCoin').textContent = S.coin; $('oStab').textContent = S.stab+'%';
  $('outro').classList.add('on'); $('againBtn').focus();
}
