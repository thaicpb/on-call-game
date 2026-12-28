'use strict';
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
   2. TRẠNG THÁI GAME
   ============================================================ */
sortIncidents();
const S = {started:false, lang:'vi', mode:'sec', topic:null, diff:0, next:null, theme:'server', level:'easy', pressure:false, sound:true, show:{chat:true, meet:true, cs:true}, solved:[], xp:0, coin:0, stab:100};   // lưu qua claude.hot
const prog = {};            // tiến độ từng sự cố trong phiên: {step, ok, fb, pick, patch, wrong}
let active = -1;            // chỉ số sự cố đang báo động
let openInc = -1;           // sự cố đang mở trong cửa sổ
const $ = id => document.getElementById(id);
// Sự cố của chế độ đang chơi. Một máy có thể có một sự cố cho mỗi chế độ.
const modeList = m => INCIDENTS.filter(x => x.mode === (m || S.mode));
const modeDone = m => { const l = modeList(m); return [l.filter(x => S.solved.includes(x.id)).length, l.length]; };
// Bài tiếp theo: bài được chọn đích danh, rồi tới bài chưa xong theo độ khó đang lọc, cùng chủ đề, từ dễ đến khó.
function nextInc(){
  if (S.next) return INCIDENTS.findIndex(x => x.id === S.next);
  const score = x => (S.diff && x.level !== S.diff ? 100 : 0)+(x.topic !== S.topic ? 10 : 0)+x.level;
  const l = modeList().filter(x => !S.solved.includes(x.id)).sort((a, b) => score(a)-score(b));
  return l.length ? INCIDENTS.indexOf(l[0]) : -1;
}
const allDone = () => { const d = modeDone(); return d[0] === d[1]; };
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const hl = s => esc(s).replace(/('[^'\n]*'|"[^"\n]*")|(\$[A-Za-z_]\w*)|\b(foreach|endforeach|as|if|exit|continue|echo|null|false|true|try|catch|die)\b/g,
  (m,a,b,c) => a ? '<i class="s">'+a+'</i>' : b ? '<i class="v">'+b+'</i>' : '<i class="k">'+c+'</i>');

function hud(){
  const lv = Math.floor(S.xp/150)+1;
  $('lv').textContent = lv;
  $('xp').textContent = S.xp+' XP';
  $('xpbar').style.width = (S.xp%150)/150*100+'%';
  $('coin').textContent = S.coin;
  $('stabv').textContent = S.stab+'%';
  $('stab').classList.toggle('low', S.stab < 70);
  $('tk').textContent = modeDone().join('/');
  $('gmodeTxt').textContent = tx({sec:'gmSec', perf:'gmPerf', load:'gmLoad'}[S.mode]);
  $('modeTxt').textContent = tx(S.level === 'hard' ? 'modeHard' : 'modeEasy');
  $('langTxt').textContent = tx('langName');
  if (typeof pressureHud === 'function') pressureHud();
  if (typeof themeHud === 'function') themeHud();
  if (typeof drawScreen === 'function') drawScreen();
}
let toastT;
function toast(title, sub, good){
  const t = $('toast');
  t.firstElementChild.textContent = title; t.lastElementChild.textContent = sub;
  t.classList.toggle('good', !!good); t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4500);
}
function penalty(n){ S.stab = Math.max(0, S.stab-n); pressureHit(n); hud(); }
