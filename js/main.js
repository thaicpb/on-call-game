'use strict';
/* ============================================================
   7. KHỞI ĐỘNG
   ============================================================ */
$('intro').addEventListener('click', e => {
  const b = e.target.closest('[data-level]'); if (!b) return;
  S.level = HARD_ENABLED ? b.dataset.level : 'easy'; S.started = true; $('intro').classList.remove('on'); hud();
  if (active < 0) setTimeout(raise, 1400);
});
$('modeBtn').onclick = () => {
  if (busy()) return;
  S.level = S.level === 'hard' ? 'easy' : 'hard'; hud();
  toast(tx('modeToast', tx(S.level === 'hard' ? 'modeHard' : 'modeEasy')), tx(S.level === 'hard' ? 'modeHardSub' : 'modeEasySub'), true);
};
// Đổi ngôn ngữ: cập nhật chữ tĩnh, HUD, màn hình tường và cửa sổ đang mở.
function setLang(l){
  if (!LANGS.includes(l)) return;
  LANG = S.lang = l;
  try { localStorage.setItem('oncall-lang', l); } catch (e) {}
  applyI18n(); hud();
  if (modalOpen()) render();
  if ($('outro').classList.contains('on')) showOutro();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]');
  if (b) setLang(b.dataset.lang);
});
$('langBtn').onclick = () => setLang(LANGS[(LANGS.indexOf(LANG)+1) % LANGS.length]);
$('againBtn').onclick = () => {
  Object.assign(S, {solved:[], xp:0, coin:0, stab:100});
  for (const k in prog) delete prog[k];
  stations.forEach(s => setState(s, 'idle')); active = -1;
  player.position.set(0, 0, 5);
  S.started = false;
  $('outro').classList.remove('on'); $('intro').classList.add('on'); hud();
};
function start(d){
  if (!HARD_ENABLED) {
    $('modeBtn').style.display = 'none';
    document.querySelector('[data-level="hard"]').style.display = 'none';
    const easy = document.querySelector('[data-level="easy"]');
    easy.className = 'primary'; easy.textContent = ''; easy.dataset.i18n = 'startBtn';
    easy.parentNode.style.display = 'block';
  }
  LANG = S.lang = detectLang(d && d.lang);
  applyI18n();
  if (d && d.started) {
    S.started = true; S.level = HARD_ENABLED && d.level === 'hard' ? 'hard' : 'easy'; S.solved = (d.solved || []).filter(id => INCIDENTS.some(x => x.id === id));
    S.xp = d.xp|0; S.coin = d.coin|0; S.stab = d.stab == null ? 100 : d.stab|0;
    S.solved.forEach(id => setState(stationOf(INCIDENTS.find(x => x.id === id)), 'fixed'));
    $('intro').classList.remove('on');
    if (S.solved.length === INCIDENTS.length) showOutro(); else setTimeout(raise, 800);
  }
  hud();
  requestAnimationFrame(tick);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => S);
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
