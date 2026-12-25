'use strict';
/* ============================================================
   6. CỬA SỔ SỰ CỐ
   ============================================================ */
function openModal(st){
  const i = INCIDENTS.findIndex(x => x.host === st.name);
  if (i < 0) return;
  openInc = i; target = null; pending = null;
  for (const k in keys) keys[k] = false;
  if (!prog[i]) prog[i] = {step:0, ok:false, fb:null, pick:-1, patch:-1, wrong:0, hints:0, fails:0, code:null, res:null, usedSol:false};
  $('modal').classList.add('on'); render();
}
function closeModal(){
  $('modal').classList.remove('on'); openInc = -1; clearTimeout(replayT);
  if (S.solved.length === INCIDENTS.length) setTimeout(showOutro, 900);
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
  const inc = INCIDENTS[openInc], p = prog[openInc];
  let h = '<div class="win"><header><span class="sev">'+inc.sev+'</span><h2 id="mTitle">'+esc(inc.title)+'<small>'+inc.host+'</small></h2><button type="button" class="x" data-act="close" aria-label="Đóng">✕</button></header>';
  h += '<div class="steps">'+STEPS.map((s, i) => '<span class="'+(i < p.step ? 'done' : i === p.step ? 'cur' : '')+'">'+s+'</span>').join('')+'</div><div class="body">';
  const fb = p.fb ? '<div class="fb '+(p.fb.ok ? 'ok' : 'no')+'">'+esc(p.fb.text)+'</div>' : '';
  const next = p.ok ? '<div class="row"><button type="button" class="primary" data-act="next">Tiếp tục</button></div>' : '';
  if (p.step === 0) {
    h += '<p class="brief">'+esc(inc.brief)+'</p><p class="ask">'+esc(inc.logAsk)+'</p>'+codeBlock(inc.logs, 'log', p, inc.logAnswer)+fb+next;
  } else if (p.step === 1) {
    h += '<p class="ask">'+esc(inc.codeAsk)+'</p>'+codeBlock(inc.code.split('\n'), 'code', p, inc.codeAnswer)+fb+next;
  } else if (p.step === 2 && S.level === 'hard' && HARD[inc.id]) {
    const H = HARD[inc.id];
    if (p.code == null) p.code = inc.code;
    h += '<p class="ask">'+esc(H.task)+'</p>'+
      '<textarea class="editor" id="ed-'+inc.id+'" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Mã nguồn cần sửa">'+esc(p.code)+'</textarea>'+
      H.hints.slice(0, p.hints).map((x, i) => '<div class="fb tip">Gợi ý '+(i+1)+': '+esc(x)+'</div>').join('')+
      '<div class="row"><button type="button" class="primary" data-act="deployHard">Triển khai bản vá</button>'+
      '<button type="button" class="ghost" data-act="hint"'+(p.hints >= H.hints.length ? ' disabled' : '')+'>Gợi ý (−10 XP)</button>'+
      '<button type="button" class="ghost" data-act="resetCode">Khôi phục code gốc</button>'+
      (p.fails >= 2 ? '<button type="button" class="ghost" data-act="solution">Xem lời giải mẫu</button>' : '')+'</div>'+
      '<p class="note">Bản vá được chấm bằng cách phân tích mã bạn viết, không chạy PHP thật. Máy chủ dùng PHP 7.4.'+(p.fails >= 2 ? ' Dùng lời giải mẫu thì chỉ nhận 40 XP.' : '')+'</p>';
  } else if (p.step === 2) {
    h += '<p class="ask">Chọn bản vá để triển khai lên '+inc.host+'.</p><div class="patches">'+inc.patches.map((pt, i) =>
      '<button type="button" class="patch'+(p.patch === i ? ' sel' : '')+'" data-act="patch" data-i="'+i+'"><b>'+String.fromCharCode(65+i)+'. '+esc(pt.name)+'</b>'+staticCode(pt.code)+'</button>').join('')+'</div>'+
      '<div class="row"><button type="button" class="primary" data-act="deploy"'+(p.patch < 0 ? ' disabled' : '')+'>Triển khai bản vá</button></div>';
  } else if (p.res) {
    const H = HARD[inc.id], r = p.res;
    h += '<p class="brief">Đã triển khai bản vá của bạn. Hệ thống đang phát lại traffic để kiểm tra:</p><div class="replay">'+inc.replay.map((q, i) =>
      '<div class="rq"><span class="tag '+q[0]+'">'+KIND[q[0]]+'</span><code>'+esc(q[1])+'</code><span class="out '+(r.rows[i] ? 'ok' : 'ng')+'">'+(r.rows[i] ? '✓ ' : '✗ ')+esc(r.rows[i] ? H.rows[i][0] : r.lint ? 'Lỗi 500, mã không chạy được' : H.rows[i][1])+'</span></div>').join('')+'</div>';
    h += '<div class="result">';
    if (r.pass) {
      h += '<div class="fb ok">Bản vá của bạn vượt qua mọi kiểm tra.</div>'+r.notes.map(x => '<div class="fb tip">Lưu ý: '+esc(x)+'</div>').join('')+
        '<div class="lesson"><h3>'+esc(inc.lesson.title)+'</h3><ul>'+inc.lesson.points.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul></div>'+
        '<div class="row"><span class="reward">+'+rewardXp(p)+' XP · +50 credit</span><button type="button" class="primary" data-act="finish">Đóng ticket</button></div>';
    } else h += '<div class="fb no"><ul>'+r.why.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul></div><div class="row"><button type="button" class="primary" data-act="retryHard">Rollback và sửa lại code</button></div>';
    h += '</div>';
  } else {
    const pt = inc.patches[p.patch], good = !!pt.good;
    h += '<p class="brief">Đã triển khai bản vá '+String.fromCharCode(65+p.patch)+'. Hệ thống đang phát lại traffic để kiểm tra:</p><div class="replay">'+inc.replay.map((r, i) =>
      '<div class="rq"><span class="tag '+r[0]+'">'+KIND[r[0]]+'</span><code>'+esc(r[1])+'</code><span class="out '+(pt.out[i][1] ? 'ok' : 'ng')+'">'+(pt.out[i][1] ? '✓ ' : '✗ ')+esc(pt.out[i][0])+'</span></div>').join('')+'</div>';
    h += '<div class="result"><div class="fb '+(good ? 'ok' : 'no')+'">'+esc(pt.verdict)+'</div>';
    if (good) {
      h += '<div class="lesson"><h3>'+esc(inc.lesson.title)+'</h3><ul>'+inc.lesson.points.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul></div>'+
        '<div class="row"><span class="reward">+'+rewardXp(p)+' XP · +50 credit</span><button type="button" class="primary" data-act="finish">Đóng ticket</button></div>';
    } else h += '<div class="row"><button type="button" class="primary" data-act="retry">Rollback và chọn lại</button></div>';
    h += '</div>';
  }
  $('modal').innerHTML = h+'</div></div>';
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
const rewardXp = p => p.usedSol ? 40 : Math.max(40, (p.res ? 200 : 100)-p.wrong*15-p.hints*10);

$('modal').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const inc = INCIDENTS[openInc], p = prog[openInc], i = +b.dataset.i, act = b.dataset.act;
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
      p.fb = {ok:false, text:hint || (act === 'log' ? 'Dòng này là hoạt động bình thường. Hãy tìm request có tham số hoặc kết quả khác hẳn các dòng còn lại.' : 'Chưa đúng. Hãy lần theo đường đi của dữ liệu từ bên ngoài vào tới nơi nó được sử dụng.')};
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

function solve(i){
  const inc = INCIDENTS[i], st = stationOf(inc);
  if (!S.solved.includes(inc.id)) {
    S.solved.push(inc.id); S.xp += rewardXp(prog[i]); S.coin += 50;
    setState(st, 'fixed');
    burst(new T.Vector3(st.group.position.x, st.top-.6, st.group.position.z+.6), 0x56d68b);
    burst(player.position.clone().setY(2), 0xf2a541);
    toast('Đã vá '+inc.host, inc.lesson.title+' đã được xử lý.', true);
  }
  active = -1; hud(); closeModal();
  if (S.solved.length < INCIDENTS.length) setTimeout(raise, 2600);
}
function raise(){
  const i = INCIDENTS.findIndex(x => !S.solved.includes(x.id));
  if (i < 0 || active >= 0) return;
  active = i; setState(stationOf(INCIDENTS[i]), 'alert'); hud();
  toast('Cảnh báo '+INCIDENTS[i].sev+' trên '+INCIDENTS[i].host, INCIDENTS[i].title);
}
function showOutro(){
  if (modalOpen()) return;
  $('rank').textContent = S.stab >= 90 ? 'Hệ thống vững như bàn thạch' : S.stab >= 70 ? 'Hệ thống qua đêm an toàn' : 'Hệ thống sống sót, hơi chật vật';
  $('outroMsg').textContent = 'Bạn đã xử lý '+INCIDENTS.length+' sự cố: '+INCIDENTS.map(x => x.lesson.title).join(', ')+'. Mỗi lựa chọn sai đã trừ vào độ ổn định.';
  $('oXp').textContent = S.xp; $('oCoin').textContent = S.coin; $('oStab').textContent = S.stab+'%';
  $('outro').classList.add('on'); $('againBtn').focus();
}
