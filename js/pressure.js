'use strict';
/* ============================================================
   ÁP LỰC THỜI GIAN (tuỳ chọn bật ở màn mở đầu, S.pressure).
   - Bảo mật và Hiệu năng: mỗi sự cố có đồng hồ đếm ngược. Hết giờ là hệ thống sập.
   - Quá tải: mức áp lực lấy theo tỉ lệ lỗi của mô phỏng; trượt mục tiêu là sập.
   Hiệu ứng: khu chăm sóc khách hàng 3D, tin nhắn và cuộc gọi đổ về, đèn và còi báo động
   mạnh dần, cảnh sập hệ thống. Âm thanh tổng hợp bằng Web Audio, tắt được (S.sound).
   Các hàm được gọi từ file khác: pressureStart, pressureStop, pressureHit,
   pressureSimEnd, pressureUpdate, pressureHud.
   ============================================================ */
Object.assign(UI.vi, {
  prTitle:'Áp lực thời gian', prDesc:'Mỗi sự cố có giới hạn thời gian. Khách hàng phàn nàn dồn dập, còi báo động to dần. Hết giờ là hệ thống sập.',
  sndLbl:'Âm thanh', optOn:'Đang bật', optOff:'Đang tắt',
  prSafe:'Đã vá, đang theo dõi', prStats:'Request hỏng {0}% · Tin nhắn chờ {1} · Cuộc gọi chờ {2}',
  downTitle:'Hệ thống đã sập', downMsg:'Hết giờ mà hệ thống vẫn chưa hoạt động lại bình thường. Đội chăm sóc khách hàng còn {0} tin nhắn và {1} cuộc gọi chưa kịp trả lời.',
  pipLbl:'Đội chăm sóc khách hàng',
  downRetry:'Khởi động lại và thử lại', wallDown:'HỆ THỐNG ĐÃ SẬP', supportSign:'CSKH', feedAgent:'CSKH: ',
  prComplaints:['Tôi không thanh toán được!', 'Trang web bị treo rồi à?', 'Đơn hàng của tôi đâu?', 'Lỗi 500 liên tục!', 'Tôi bị trừ tiền hai lần!', 'Không đăng nhập được.', 'Bao giờ mới sửa xong?', 'Tôi sẽ chuyển sang bên khác.', 'Trang tải mãi không xong.', 'Gọi mãi không ai nghe máy!'],
  prReplies:['Dạ, em xin lỗi anh chị ạ!', 'Bên em đang xử lý gấp ạ.', 'Anh chị vui lòng chờ thêm chút ạ.', 'Em rất tiếc về sự cố này ạ.', 'Kỹ thuật đang khắc phục ạ.']
});
Object.assign(UI.en, {
  prTitle:'Time pressure', prDesc:'Every incident has a time limit. Customer complaints pile up and the alarm gets louder. When time runs out, the system goes down.',
  sndLbl:'Sound', optOn:'On', optOff:'Off',
  prSafe:'Patched, monitoring', prStats:'Failing requests {0}% · Messages waiting {1} · Calls waiting {2}',
  downTitle:'The system is down', downMsg:'Time ran out and the system was still not working normally. The support team still has {0} messages and {1} calls unanswered.',
  pipLbl:'Customer support',
  downRetry:'Restart and try again', wallDown:'SYSTEM DOWN', supportSign:'SUPPORT', feedAgent:'Support: ',
  prComplaints:['I cannot pay!', 'Is the site frozen?', 'Where is my order?', 'Error 500 again and again!', 'I was charged twice!', 'I cannot log in.', 'When will this be fixed?', 'I am switching to a competitor.', 'The page never finishes loading.', 'Nobody answers the phone!'],
  prReplies:['We are very sorry!', 'We are working on it right now.', 'Please bear with us a little longer.', 'We apologize for the trouble.', 'Engineering is fixing it.']
});
Object.assign(UI.ja, {
  prTitle:'タイムプレッシャー', prDesc:'インシデントごとに制限時間があります。お客様からの苦情が殺到し、警報は次第に大きくなります。時間切れになるとシステムが停止します。',
  sndLbl:'サウンド', optOn:'オン', optOff:'オフ',
  prSafe:'修正済み、監視中', prStats:'失敗リクエスト {0}% · 未対応メッセージ {1} · 待機中の電話 {2}',
  downTitle:'システムが停止しました', downMsg:'システムが正常に戻らないまま時間切れになりました。サポートチームには未対応のメッセージが{0}件、電話が{1}件残っています。',
  pipLbl:'カスタマーサポート',
  downRetry:'再起動してやり直す', wallDown:'システム停止', supportSign:'サポート', feedAgent:'サポート: ',
  prComplaints:['決済できません！', 'サイトが固まっていますか？', '注文はどうなりましたか？', '500エラーばかりです！', '二重に請求されました！', 'ログインできません。', 'いつ直りますか？', '他社に乗り換えます。', 'ページがいつまでも開きません。', '電話がつながりません！'],
  prReplies:['大変申し訳ございません！', 'ただいま至急対応しております。', 'もう少々お待ちください。', 'ご迷惑をおかけしております。', '技術チームが復旧作業中です。']
});

const PRESSURE_LIMIT = {sec:120, perf:120};   // giây cho mỗi sự cố
const PR = {state:'idle', limit:120, left:0, fail:0, level:0, msgs:0, calls:0, safe:false,
  feedT:0, tokT:0, alarmT:0, ringT:0, bubbleT:0, sparkT:0, downT:0, shown:false};

/* ---------- Âm thanh ---------- */
let prAC = null, prGain = null;
function prAudio(){
  if (!S.sound || !S.pressure) return null;
  if (!prAC) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { prAC = new C(); prGain = prAC.createGain(); prGain.gain.value = .6; prGain.connect(prAC.destination); } catch (e) { return null; }
  }
  if (prAC.state === 'suspended') prAC.resume().catch(() => {});
  return prAC;
}
function prTone(freq, at, dur, vol, type, freqEnd){
  const ac = prAudio(); if (!ac || ac.state !== 'running') return;
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime+at;
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t0+dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0+.012); g.gain.linearRampToValueAtTime(0, t0+dur);
  o.connect(g); g.connect(prGain); o.start(t0); o.stop(t0+dur+.03);
}
const sfxAlarm = v => { prTone(880, 0, .16, .03+v*.2, 'square'); prTone(660, .18, .16, .03+v*.2, 'square'); };
const sfxRing = v => { for (let k = 0; k < 6; k++) prTone(k%2 ? 1100 : 1400, k*.07, .05, .03+v*.09, 'triangle'); };
const sfxDown = () => prTone(420, 0, 1.9, .3, 'sawtooth', 35);
const sfxOk = () => { prTone(660, 0, .12, .12); prTone(990, .13, .22, .12); };
// Trình duyệt chỉ cho phát âm thanh sau một thao tác của người dùng.
addEventListener('pointerdown', prAudio, true);
addEventListener('keydown', prAudio, true);

/* ---------- Cảnh 3D: khu chăm sóc khách hàng, đèn báo động ---------- */
const prAgents = [], prTokens = [], prBeacons = [];
const prHemi = scene.children.find(c => c.isHemisphereLight);
const prBase = {hemi:prHemi.intensity, sun:sun.intensity};
const prAlarmLight = new T.AmbientLight(0xff2020, 0); scene.add(prAlarmLight);
let prSign = null;
(function(){
  const shirt = std(0x3f8fa3, {metalness:0, roughness:.8}), skin = std(0xe9b68c, {metalness:0}), dark = std(0x1c1410, {metalness:0});
  const chairM = std(0x1a2633), deskM = std(0x24384b);
  [-11, -8.5, -6].forEach((x, i) => {
    const g = new T.Group(); g.position.set(x, 0, 6.3); scene.add(g);
    box(.62, .5, .6, chairM, 0, .25, -.05, g); box(.62, .75, .1, chairM, 0, .9, -.36, g);
    const upper = new T.Group(); upper.position.set(0, .55, 0); g.add(upper);
    box(.6, .66, .36, shirt, 0, .35, 0, upper);
    const head = new T.Group(); head.position.set(0, .92, 0); upper.add(head);
    const skull = new T.Mesh(new T.SphereGeometry(.25, 18, 14), skin); skull.castShadow = true; head.add(skull);
    const hair = new T.Mesh(new T.SphereGeometry(.27, 18, 10, 0, Math.PI*2, 0, Math.PI*.55), dark); hair.position.y = .03; hair.rotation.x = -.2; head.add(hair);
    const band = new T.Mesh(new T.TorusGeometry(.28, .03, 8, 20, Math.PI), dark); head.add(band);
    box(.05, .05, .22, dark, .24, -.08, .12, head);                               // micro của tai nghe
    const arms = [-1, 1].map(s => {
      const sh = new T.Group(); sh.position.set(.38*s, .6, 0); sh.rotation.x = -1.1; upper.add(sh);
      box(.16, .52, .16, shirt, 0, -.26, 0, sh); box(.13, .12, .13, skin, 0, -.56, 0, sh);
      return sh;
    });
    box(1.9, .08, .9, deskM, 0, .78, .9, g);
    for (const s of [-1, 1]) box(.08, .78, .8, chairM, .88*s, .39, .9, g);
    box(.52, .03, .36, std(0x0d1620), 0, .84, .78, g);
    const lid = box(.52, .34, .03, std(0x0d1620), 0, 1.0, .98, g); lid.rotation.x = .25;
    box(.2, .06, .3, std(0x0d1620), .62, .85, .82, g);
    const phone = new T.Mesh(new T.SphereGeometry(.06, 10, 8), new T.MeshBasicMaterial({color:0x203040})); phone.position.set(.62, .92, .82); g.add(phone);
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const bubble = new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c), transparent:true, depthTest:false}));
    bubble.scale.set(3, .75, 1); bubble.position.set(0, 2.5, 0); bubble.visible = false; g.add(bubble);
    prAgents.push({g, upper, head, arms, phone:phone.material, bubble, canvas:c, phase:i*2.1, ring:0, talk:0, slump:0});
  });
  obstacles.push({x0:-12.2, x1:-4.8, z0:5.6, z1:7.9});
  // Hai đèn xoay báo động trên tường sau
  for (const x of [-9.5, 9.5]) {
    box(.3, .2, .3, std(0x1a2633), x, 5.55, -8.85);
    const bulb = new T.Mesh(new T.SphereGeometry(.2, 14, 10), new T.MeshBasicMaterial({color:0x401010})); bulb.position.set(x, 5.3, -8.8); scene.add(bulb);
    const light = new T.PointLight(0xff2a2a, 0, 20); light.position.set(x, 4.8, -7.5); scene.add(light);
    prBeacons.push({bulb:bulb.material, light});
  }
  const tokGeo = new T.PlaneGeometry(.42, .28);
  for (let i = 0; i < 36; i++) {
    const m = new T.Mesh(tokGeo, new T.MeshBasicMaterial({color:0xf2a541, side:T.DoubleSide, transparent:true}));
    m.visible = false; scene.add(m); prTokens.push({m, life:0, from:new T.Vector3(), to:new T.Vector3()});
  }
})();
function prMakeSign(){
  if (prSign) scene.remove(prSign);
  prSign = labelSprite(tx('supportSign'), '#5cd6e0'); prSign.position.set(-12.7, 2.4, 6.9); scene.add(prSign);
}
function prBubble(a, text){
  const g = a.canvas.getContext('2d');
  g.clearRect(0, 0, 512, 128);
  g.fillStyle = '#e6eef5'; g.beginPath();
  const r = 26; g.moveTo(r, 6); g.arcTo(506, 6, 506, 100, r); g.arcTo(506, 100, 6, 100, r); g.arcTo(6, 100, 6, 6, r); g.arcTo(6, 6, 506, 6, r); g.fill();
  g.beginPath(); g.moveTo(236, 98); g.lineTo(256, 124); g.lineTo(276, 98); g.fill();
  g.fillStyle = '#0b1420'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 34; do { g.font = '600 '+size+'px "Be Vietnam Pro","Noto Sans JP",system-ui,sans-serif'; size -= 2; } while (g.measureText(text).width > 480 && size > 16);
  g.fillText(text, 256, 54);
  a.bubble.material.map.needsUpdate = true; a.bubble.visible = true; a.talk = 2;
}
const prPick = key => { const l = tx(key); return l[Math.random()*l.length|0]; };

/* ---------- Khung hình phụ: máy quay riêng chiếu khu chăm sóc khách hàng ----------
   Máy quay chính đi theo nhân vật, nên khi nhân vật ở xa hoặc đang mở cửa sổ sự cố thì không
   thấy đội chăm sóc khách hàng. Khung này vẽ cảnh đó vào một góc của canvas chính rồi chép
   sang canvas nhỏ nằm trên cùng, trước khi cảnh chính được vẽ đè lên. */
const prCam = new T.PerspectiveCamera(40, 300/188, .1, 60);
prCam.position.set(-8.5, 4.6, 14); prCam.lookAt(-8.5, 1.6, 6.6);
const prProbe = new T.Vector3(), prSize = new T.Vector2();
function pressureInset(){
  const el = $('pip');
  let show = S.pressure && S.started && PR.state !== 'idle' && !$('intro').classList.contains('on');
  if (show && !modalOpen() && !SYSTEM_DOWN) {
    // Khu chăm sóc khách hàng đang nằm rõ trong khung hình chính thì không cần khung phụ.
    prProbe.set(-8.5, 1, 6.6).project(camera);
    if (Math.abs(prProbe.x) < .72 && Math.abs(prProbe.y) < .72) show = false;
  }
  el.hidden = !show;
  if (!show) return;
  el.classList.toggle('hot', PR.level > .6 || SYSTEM_DOWN);
  const cv = $('pipCanvas'), w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  const dpr = renderer.getPixelRatio(), pw = Math.round(w*dpr), ph = Math.round(h*dpr);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; prCam.aspect = w/h; prCam.updateProjectionMatrix(); }
  renderer.getSize(prSize);
  renderer.setScissorTest(true); renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
  renderer.shadowMap.autoUpdate = false;
  renderer.render(scene, prCam);
  renderer.shadowMap.autoUpdate = true;
  renderer.setScissorTest(false); renderer.setViewport(0, 0, prSize.x, prSize.y);
  const src = renderer.domElement;
  cv.getContext('2d').drawImage(src, 0, src.height-ph, pw, ph, 0, 0, pw, ph);
}

/* ---------- Bảng tin trên màn hình ---------- */
function prFeed(text, reply){
  const f = $('feed'), d = document.createElement('div');
  d.className = 'fmsg'+(reply ? ' reply' : ''); d.textContent = (reply ? tx('feedAgent') : '')+text;
  f.appendChild(d);
  while (f.children.length > 5) f.removeChild(f.firstChild);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 5000);
}

/* ---------- Trạng thái ---------- */
function pressureStart(inc){
  if (!S.pressure) return;
  PR.msgs = 0; PR.calls = 0; PR.safe = false;
  if (inc.kind === 'sim') PR.state = 'sim';
  else { PR.state = 'run'; PR.limit = PR.left = PRESSURE_LIMIT[inc.mode] || 120; }
}
function pressureStop(ok){
  if (PR.state === 'down') return;
  if (ok && PR.state !== 'idle') sfxOk();
  PR.state = 'idle';
}
// Trả lời sai làm mất thêm thời gian (n giây).
function pressureHit(n){ if (PR.state === 'run') PR.left -= n; }
// Quá tải: chỉ coi là sập khi hết giờ mà hệ thống vẫn đang hỏng (kịch bản không qua).
function pressureSimEnd(pass, recovered){ if (PR.state === 'sim' && !pass && !recovered) pressureFail(); }
function pressureFail(){
  PR.state = 'down'; PR.downT = 0; PR.shown = false; SYSTEM_DOWN = true;
  if (modalOpen()) closeModal();
  penalty(20);
  allLeds.forEach(st => st.leds.forEach(l => l.color.setHex(0x140808)));
  stations.forEach(st => { if (st.marker) st.marker.visible = false; });
  $('feed').textContent = '';
  drawScreen(); sfxDown();
}
function pressureRestart(){
  SYSTEM_DOWN = false; PR.state = 'idle'; PR.level = 0; PR.fail = 0;
  prHemi.intensity = prBase.hemi; sun.intensity = prBase.sun;
  player.rotation.x = 0;
  $('down').classList.remove('on');
  const i = active;
  if (i >= 0) delete prog[i];
  syncStations(); hud(); raise();
}
$('downBtn').onclick = pressureRestart;

function pressureHud(){
  $('pressTxt').textContent = tx(S.pressure ? 'optOn' : 'optOff');
  $('sndTxt').textContent = tx(S.sound ? 'optOn' : 'optOff');
  $('pressBtn').setAttribute('aria-pressed', String(!!S.pressure));
  $('sndBtn').setAttribute('aria-pressed', String(!!S.sound));
  document.body.classList.toggle('pressure', !!S.pressure);
  prMakeSign();
}
$('pressBtn').onclick = () => { S.pressure = !S.pressure; pressureHud(); prAudio(); };
$('sndBtn').onclick = () => { S.sound = !S.sound; pressureHud(); if (S.sound) { prAudio(); sfxOk(); } };

/* ---------- Cập nhật mỗi khung hình (gọi từ loop.js, ngay trước khi vẽ) ---------- */
function pressureUpdate(dt, now){
  // Đồng hồ chạy theo thời gian thật, không theo khung hình, để không chậm lại khi máy giật.
  const ms = performance.now();
  dt = Math.min(1, (ms-(PR.clock || ms))/1000); PR.clock = ms;
  let targetFail = 0, timeLevel = 0, timerText = '', frac = 1, show = false;
  if (PR.state === 'run') {
    const p = prog[active], inc = INCIDENTS[active];
    PR.safe = !!(p && inc && p.step === 3 && ((p.res && p.res.pass) || (!p.res && p.patch >= 0 && inc.patches[p.patch].good)));
    if (!PR.safe && !$('intro').classList.contains('on')) PR.left -= dt;
    if (PR.left <= 0) { PR.left = 0; pressureFail(); }
    else {
      frac = PR.left/PR.limit; timeLevel = PR.safe ? 0 : 1-frac;
      targetFail = PR.safe ? .01 : .05+.9*Math.pow(1-frac, 1.4);
      const s = Math.ceil(PR.left);
      timerText = PR.safe ? tx('prSafe') : String(Math.floor(s/60)).padStart(2, '0')+':'+String(s%60).padStart(2, '0');
      show = true;
    }
  } else if (PR.state === 'sim' && sim && !sim.over && sim.cur) {
    targetFail = sim.cur.err/100; timeLevel = targetFail;
    frac = 1-sim.t/sim.inc.ticks; timerText = tx('simTime', sim.t, sim.inc.ticks); show = true;
  }
  const down = PR.state === 'down';
  PR.fail += ((down ? 1 : targetFail)-PR.fail)*Math.min(1, dt*2.5);
  PR.level += ((down ? 0 : Math.max(timeLevel, targetFail*.7))-PR.level)*Math.min(1, dt*2.5);
  const fail = PR.fail, lv = PR.level;

  // Hàng chờ của đội chăm sóc khách hàng
  if (!down) {
    PR.msgs = Math.max(0, PR.msgs+(fail*11-(fail > .04 ? .9 : 6))*dt);
    PR.calls = Math.max(0, PR.calls+(fail*1.4-(fail > .04 ? .12 : 1.5))*dt);
  }

  // Thanh đồng hồ
  const pt = $('ptimer');
  pt.hidden = !show;
  if (show) {
    $('ptime').textContent = timerText;
    $('pbar').firstElementChild.style.width = Math.max(0, frac*100)+'%';
    $('pstats').textContent = tx('prStats', Math.round(fail*100), Math.round(PR.msgs), Math.round(PR.calls));
    pt.classList.toggle('low', PR.state === 'run' && !PR.safe && PR.left < 30);
  }

  // Đèn, lớp phủ đỏ, rung máy quay
  const pulse = REDUCED ? .6 : .5+.5*Math.sin(now*(4+lv*14));
  prAlarmLight.intensity = down ? .12 : lv*(.2+.45*pulse);
  prBeacons.forEach((b, i) => {
    const k = down ? 0 : lv*(REDUCED ? .6 : .5+.5*Math.sin(now*(5+lv*12)+i*Math.PI));
    b.light.intensity = k*3.5; b.bulb.color.setRGB(.25+k*.75, .06, .06);
  });
  $('vignette').style.opacity = down ? .35 : (lv*(.2+.5*pulse)).toFixed(3);
  if (!REDUCED && (lv > .7 || (down && PR.downT < 2.5))) {
    const k = down ? .12 : (lv-.7)*.25;
    camera.position.x += (Math.random()-.5)*k; camera.position.y += (Math.random()-.5)*k;
  }

  // Còi và chuông điện thoại
  PR.alarmT -= dt; PR.ringT -= dt; PR.feedT -= dt; PR.tokT -= dt; PR.bubbleT -= dt;
  if (!down && lv > .12 && PR.alarmT <= 0) { sfxAlarm(lv); PR.alarmT = 1.5-lv*1.2; }
  if (!down && fail > .08 && PR.ringT <= 0) {
    const a = prAgents[Math.random()*prAgents.length|0]; a.ring = 1.6; sfxRing(fail);
    PR.ringT = (2.6-fail*2.3)*(.6+Math.random()*.8);
  }
  // Tin nhắn phàn nàn và lời xin lỗi
  if (!down && fail > .05 && PR.feedT <= 0) { prFeed(prPick('prComplaints')); PR.feedT = 1/(.25+fail*3.2); }
  if (!down && fail > .05 && PR.bubbleT <= 0) {
    const a = prAgents[Math.random()*prAgents.length|0], text = prPick('prReplies');
    prBubble(a, text); if (Math.random() < .5) prFeed(text, true);
    PR.bubbleT = 2.6-fail*2.1;
  }
  // Tin nhắn bay về bàn chăm sóc khách hàng
  if (!down && fail > .05 && PR.tokT <= 0 && !REDUCED) {
    const tk = prTokens.find(x => x.life <= 0), a = prAgents[Math.random()*prAgents.length|0];
    if (tk) {
      tk.life = 1; tk.to.set(a.g.position.x+(Math.random()-.5)*.8, .95, 7.2);
      tk.from.set(a.g.position.x+(Math.random()-.5)*9, 6+Math.random()*3, 3+Math.random()*6);
      tk.m.material.color.setHex(Math.random() < fail ? 0xff5d5d : 0xf2a541); tk.m.visible = true;
    }
    PR.tokT = 1/(.5+fail*9);
  }
  prTokens.forEach(tk => {
    if (tk.life <= 0) return;
    tk.life -= dt*1.1;
    const k = 1-Math.max(0, tk.life), e = k*k*(3-2*k);
    tk.m.position.lerpVectors(tk.from, tk.to, e);
    tk.m.rotation.set(-.6, now*3+tk.from.x, 0);
    tk.m.material.opacity = tk.life < .15 ? Math.max(0, tk.life/.15) : 1;
    if (tk.life <= 0) tk.m.visible = false;
  });

  // Nhân viên chăm sóc khách hàng
  prAgents.forEach(a => {
    a.slump += ((down ? 1 : 0)-a.slump)*Math.min(1, dt*1.5);
    a.ring = Math.max(0, a.ring-dt); a.talk = Math.max(0, a.talk-dt);
    if (a.talk <= 0 || down) a.bubble.visible = false;
    const sp = 5+fail*20, amp = .08+fail*.14;
    a.upper.rotation.x = a.slump*1.05;
    a.head.rotation.x = a.slump*.5;
    a.head.rotation.y = (1-a.slump)*Math.sin(now*(1+fail*6)+a.phase)*.35*Math.min(1, fail*2);
    a.arms[0].rotation.x = -1.1+Math.sin(now*sp+a.phase)*amp*(1-a.slump)-a.slump*.5;
    a.arms[1].rotation.x = (a.ring > 0 ? -2.5 : -1.1+Math.sin(now*sp+a.phase+Math.PI)*amp)*(1-a.slump)-a.slump*1.6;
    a.phone.color.setHex(a.ring > 0 && Math.sin(now*30) > 0 ? 0xff5d5d : 0x203040);
  });

  // Cảnh hệ thống sập
  if (down) {
    PR.downT += dt; PR.sparkT -= dt;
    const flick = PR.downT < 1.3 && !REDUCED ? (Math.random() < .5 ? 1 : .1) : .12;
    prHemi.intensity = prBase.hemi*flick; sun.intensity = prBase.sun*flick;
    if (PR.downT < 3 && PR.sparkT <= 0) {
      const st = allLeds[Math.random()*allLeds.length|0];
      burst(new T.Vector3(st.group.position.x, 1+Math.random()*2, st.group.position.z+.7), Math.random() < .5 ? 0xffb347 : 0xff5d5d);
      PR.sparkT = .22;
    }
    player.rotation.x += (.38-player.rotation.x)*Math.min(1, dt*2);
    P.arms[0].rotation.x = P.arms[1].rotation.x = .35;
    if (PR.downT > 4.2 && !PR.shown) {
      PR.shown = true;
      $('downMsg').textContent = tx('downMsg', Math.round(PR.msgs), Math.round(PR.calls));
      $('down').classList.add('on'); $('downBtn').focus();
    }
  }
  pressureInset();
}
