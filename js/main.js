'use strict';
/* ============================================================
   7. KHỞI ĐỘNG
   ============================================================ */
// Đặt lại đèn của các máy theo chế độ đang chơi.
function syncStations(){
  stations.forEach(s => setState(s, 'idle')); active = -1;
  modeList().filter(x => S.solved.includes(x.id)).forEach(x => setState(stationOf(x), 'fixed'));
}
function showIntro(){
  pressureStop(false);
  $('outro').classList.remove('on'); $('intro').classList.add('on');
  menuMode = S.mode; renderMenu(); $('intro').scrollTop = 0;
}
// inc: bài được chọn đích danh; bỏ trống thì chơi bài kế tiếp theo nextInc().
function startMode(m, delay, inc){
  S.next = inc ? inc.id : null;
  S.mode = MODES.includes(m) ? m : 'sec'; S.started = true;
  $('intro').classList.remove('on'); $('outro').classList.remove('on');
  syncStations(); hud();
  if (allDone() && !S.next) showOutro(); else setTimeout(raise, delay || 1400);
}
$('gmodeBtn').onclick = () => { if (!busy()) showIntro(); };
$('modesBtn').onclick = showIntro;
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
  applyI18n(); hud(); renderMenu();
  if (modalOpen()) render();
  if ($('outro').classList.contains('on')) showOutro();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]');
  if (b) setLang(b.dataset.lang);
});
$('langBtn').onclick = () => setLang(LANGS[(LANGS.indexOf(LANG)+1) % LANGS.length]);
// Chơi lại chế độ hiện tại: xoá tiến độ của riêng chế độ này, giữ XP và credit.
function restartMode(){
  const ids = modeList().map(x => x.id);
  S.solved = S.solved.filter(id => !ids.includes(id));
  INCIDENTS.forEach((x, i) => { if (x.mode === S.mode) delete prog[i]; });
  S.stab = 100; S.topic = null;
  player.position.set(0, 0, 5);
  startMode(S.mode);
}
$('againBtn').onclick = restartMode;
function start(d){
  if (!HARD_ENABLED) $('modeBtn').style.display = 'none';
  LANG = S.lang = detectLang(d && d.lang);
  S.pressure = !!(d && d.pressure); S.sound = !(d && d.sound === false);
  // Ba khung phụ (chat, cuộc họp, chăm sóc khách hàng): lấy lựa chọn đã lưu, mặc định bật cả ba
  let sv = d && d.show;
  if (!sv) { try { sv = JSON.parse(localStorage.getItem('oncall-show') || 'null'); } catch (e) {} }
  if (sv) for (const k of ['chat', 'meet', 'cs']) S.show[k] = sv[k] !== false;
  applyTheme(d && d.theme);
  applyI18n();
  if (d && d.started) {
    S.level = HARD_ENABLED && d.level === 'hard' ? 'hard' : 'easy';
    S.solved = (d.solved || []).filter(id => INCIDENTS.some(x => x.id === id));
    S.xp = d.xp|0; S.coin = d.coin|0; S.stab = d.stab == null ? 100 : d.stab|0;
    S.topic = d.topic || null; S.diff = LEVELS.includes(d.diff) ? d.diff : 0;
    startMode(d.mode, 800, INCIDENTS.find(x => x.id === d.next));
  }
  menuMode = S.mode; renderMenu(); hud();
  requestAnimationFrame(tick);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => S);
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
