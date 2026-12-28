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
  viewLbl:'Khung phụ', viewDesc:'Bật để có cảm giác bị đốc thúc; tắt để tập trung giải quyết vấn đề.', viewChat:'Chat khách hàng', viewMeet:'Cuộc họp', viewCs:'Đội CSKH', viewHide:'Ẩn khung này',
  downRetry:'Khởi động lại và thử lại', wallDown:'HỆ THỐNG ĐÃ SẬP', supportSign:'CSKH', feedAgent:'CSKH: ',
  chatTitle:'Chat chăm sóc khách hàng', chatStats:'Đang chờ: {0} tin nhắn · {1} cuộc gọi', chatCustomer:'Khách #{0}', chatAgent:'CSKH', chatEmpty:'Chưa có tin nhắn nào.', chatMore:'{0} tin nhắn khác đang chờ',
  prComplaints:['Tôi không thanh toán được!', 'Trang web bị treo rồi à?', 'Đơn hàng của tôi đâu?', 'Lỗi 500 liên tục!', 'Tôi bị trừ tiền hai lần!', 'Không đăng nhập được.', 'Bao giờ mới sửa xong?', 'Tôi sẽ chuyển sang bên khác.', 'Trang tải mãi không xong.', 'Gọi mãi không ai nghe máy!', 'Tôi bấm thanh toán 7 lần rồi, giờ tôi sợ bị trừ tiền 7 lần.', 'Trang quay vòng lâu tới mức tôi pha xong ly cà phê rồi.', 'Giỏ hàng của tôi biến mất nhanh hơn lương tháng này.', 'Lỗi 500 là mã giảm giá mới à?', 'Tôi bấm F5 nhiều tới mức phím sắp bung ra rồi.', 'Mẹ tôi hỏi sao chưa đặt được hàng, tôi biết trả lời sao?', 'Web các bạn đang ngủ trưa à? Giờ này là nửa đêm mà.', 'Tôi chỉ muốn mua đôi dép thôi, không muốn thử thách lòng kiên nhẫn.', 'Flash sale mà flash kiểu này thì chắc sang năm mới tới.', 'Con mèo nhà tôi còn phản hồi nhanh hơn trang này.', 'Tôi không đặt được đồ ăn cho con mèo. Nó đang nhìn tôi bằng ánh mắt rất đáng sợ.', 'Tôi không đặt được cái váy cho vợ. Tối nay tôi ngủ sofa là tại các bạn đấy.', 'Tôi đi dạo uống cà phê mấy chục vòng rồi mà vẫn chưa sửa xong à?', 'Sinh nhật con gái tôi là ngày mai. Quà vẫn nằm trong giỏ hàng.', 'Tôi hứa với sếp là đặt bánh cho cả phòng. Giờ cả phòng đang nhìn tôi.', 'Con tôi đòi đồ chơi, tôi bảo chờ web. Nó hỏi web là ai mà bắt nó chờ.', 'Tôi đã kịp nấu xong nồi phở mà đơn hàng vẫn chưa đặt xong.', 'Bà tôi 80 tuổi còn hỏi: sao cái web này chậm hơn bà thế?', 'Tôi định đặt quà xin lỗi bạn gái. Giờ tôi nợ thêm một lời xin lỗi nữa.', 'Chó nhà tôi hết hạt rồi. Nó không hiểu lỗi 500 là gì đâu.', 'Tôi tập xong cả bài yoga 30 phút mà trang vẫn chưa tải xong.', 'Đồng nghiệp tôi đặt bên khác, hàng sắp giao tới rồi kìa.'],
  prReplies:['Dạ, em xin lỗi anh chị ạ!', 'Bên em đang xử lý gấp ạ.', 'Anh chị vui lòng chờ thêm chút ạ.', 'Em rất tiếc về sự cố này ạ.', 'Kỹ thuật đang khắc phục ạ.', 'Dạ, kỹ sư trực đang chạy tới máy chủ rồi ạ!', 'Dạ em xin lỗi, em cũng đang bấm F5 cùng anh chị ạ.', 'Dạ anh chị đừng bấm thanh toán nữa ạ, em xin anh chị.', 'Dạ, em gửi lời xin lỗi tới bé mèo giúp anh chị ạ.', 'Dạ, anh chị uống thêm một ly nữa là bên em xong ạ.', 'Dạ em hiểu ạ, em cũng sợ vợ lắm ạ.']
});
Object.assign(UI.en, {
  prTitle:'Time pressure', prDesc:'Every incident has a time limit. Customer complaints pile up and the alarm gets louder. When time runs out, the system goes down.',
  sndLbl:'Sound', optOn:'On', optOff:'Off',
  prSafe:'Patched, monitoring', prStats:'Failing requests {0}% · Messages waiting {1} · Calls waiting {2}',
  downTitle:'The system is down', downMsg:'Time ran out and the system was still not working normally. The support team still has {0} messages and {1} calls unanswered.',
  pipLbl:'Customer support',
  viewLbl:'Side panels', viewDesc:'Turn them on for the pressure and atmosphere; turn them off to focus on solving the problem.', viewChat:'Customer chat', viewMeet:'Incident call', viewCs:'Support team', viewHide:'Hide this panel',
  downRetry:'Restart and try again', wallDown:'SYSTEM DOWN', supportSign:'SUPPORT', feedAgent:'Support: ',
  chatTitle:'Customer support chat', chatStats:'Waiting: {0} messages · {1} calls', chatCustomer:'Customer #{0}', chatAgent:'Support', chatEmpty:'No messages yet.', chatMore:'{0} more messages waiting',
  prComplaints:['I cannot pay!', 'Is the site frozen?', 'Where is my order?', 'Error 500 again and again!', 'I was charged twice!', 'I cannot log in.', 'When will this be fixed?', 'I am switching to a competitor.', 'The page never finishes loading.', 'Nobody answers the phone!', 'I clicked Pay 7 times. Now I am scared of being charged 7 times.', 'The spinner ran so long I finished making coffee.', 'My cart vanished faster than my paycheck.', 'Is Error 500 a new discount code?', 'I pressed F5 so much the key is about to fall off.', 'My mom asks why the order is not placed yet. What do I tell her?', 'Is your site taking a nap? It is midnight.', 'I only wanted a pair of sandals, not a patience test.', 'If this is a flash sale, the flash arrives next year.', 'My cat loads faster than this page.', 'I cannot order food for my cat. She is staring at me in a very scary way.', 'I could not order the dress for my wife. I am sleeping on the sofa tonight because of you.', 'I have walked around the block with coffee dozens of times. Still not fixed?', 'My daughter turns six tomorrow. Her present is still sitting in the cart.', 'I promised my boss cake for the whole team. Now the whole team is looking at me.', 'My kid wants his toy. I said wait for the website. He asked who the website is to make him wait.', 'I finished cooking a whole pot of pho and the order still has not gone through.', 'My 80-year-old grandma asks why this website is slower than she is.', 'I wanted to order an apology gift for my girlfriend. Now I owe her another apology.', 'My dog is out of kibble. He does not understand what Error 500 means.', 'I finished a 30-minute yoga session and the page is still loading.', 'My coworker ordered from a competitor. His package is almost here.'],
  prReplies:['We are very sorry!', 'We are working on it right now.', 'Please bear with us a little longer.', 'We apologize for the trouble.', 'Engineering is fixing it.', 'The on-call engineer is running to the server right now!', 'So sorry. I am pressing F5 along with you.', 'Please stop clicking Pay, I am begging you.', 'Please pass our apologies on to your cat.', 'One more coffee and we will be done, I promise.', 'I understand. I am scared of my wife too.']
});
Object.assign(UI.ja, {
  prTitle:'タイムプレッシャー', prDesc:'インシデントごとに制限時間があります。お客様からの苦情が殺到し、警報は次第に大きくなります。時間切れになるとシステムが停止します。',
  sndLbl:'サウンド', optOn:'オン', optOff:'オフ',
  prSafe:'修正済み、監視中', prStats:'失敗リクエスト {0}% · 未対応メッセージ {1} · 待機中の電話 {2}',
  downTitle:'システムが停止しました', downMsg:'システムが正常に戻らないまま時間切れになりました。サポートチームには未対応のメッセージが{0}件、電話が{1}件残っています。',
  pipLbl:'カスタマーサポート',
  viewLbl:'サブパネル', viewDesc:'オンにすると臨場感と緊張感が増し、オフにすると問題解決に集中できます。', viewChat:'お客様チャット', viewMeet:'ミーティング', viewCs:'サポートチーム', viewHide:'このパネルを隠す',
  downRetry:'再起動してやり直す', wallDown:'システム停止', supportSign:'サポート', feedAgent:'サポート: ',
  chatTitle:'お客様対応チャット', chatStats:'未対応 {0}件 · 電話 {1}件', chatCustomer:'お客様 #{0}', chatAgent:'サポート', chatEmpty:'まだメッセージはありません。', chatMore:'他に{0}件のメッセージが待機中',
  prComplaints:['決済できません！', 'サイトが固まっていますか？', '注文はどうなりましたか？', '500エラーばかりです！', '二重に請求されました！', 'ログインできません。', 'いつ直りますか？', '他社に乗り換えます。', 'ページがいつまでも開きません。', '電話がつながりません！', '支払いボタンを7回押しました。7回請求されないか心配です。', '読み込み中にコーヒーを淹れ終わりました。', 'カートの中身が今月の給料より早く消えました。', '500エラーは新しい割引コードですか？', 'F5を押しすぎてキーが取れそうです。', '母に「まだ注文できないの？」と聞かれています。何と答えればいいですか？', 'サイトはお昼寝中ですか？もう真夜中ですよ。', 'サンダルを買いたいだけで、忍耐力を試したいわけではありません。', 'これがフラッシュセールなら、フラッシュが届くのは来年ですね。', 'うちの猫のほうがこのページより早く動きます。', '猫のごはんが注文できません。猫がものすごい目つきで私を見ています。', '妻のワンピースが注文できませんでした。今夜ソファで寝ることになったのは御社のせいです。', 'コーヒー片手に何十周も散歩してきましたが、まだ直っていないのですか？', '娘の誕生日は明日です。プレゼントはまだカートの中です。', '上司に「チーム全員分のケーキを頼みます」と約束しました。今、全員が私を見ています。', '子どもにおもちゃをせがまれ、「サイトを待って」と言ったら「サイトって誰？」と聞かれました。', 'フォーを一鍋作り終えましたが、注文はまだ完了していません。', '80歳の祖母に「このサイト、私より遅いね」と言われました。', '彼女へのお詫びのプレゼントを注文するつもりでした。お詫びがもう一つ増えました。', '犬のフードが切れました。犬は500エラーの意味を分かってくれません。', '30分のヨガを終えましたが、ページはまだ読み込み中です。', '同僚は他社で注文して、もうすぐ荷物が届くそうです。'],
  prReplies:['大変申し訳ございません！', 'ただいま至急対応しております。', 'もう少々お待ちください。', 'ご迷惑をおかけしております。', '技術チームが復旧作業中です。', 'ただいま当番エンジニアがサーバーへ走っております！', '申し訳ございません。私も一緒にF5を押しております。', 'お支払いボタンはもう押さないでください、お願いいたします。', '猫ちゃんにもお詫びをお伝えください。', 'コーヒーをもう一杯お飲みいただく間に復旧いたします。', 'お気持ちお察しします。私も妻が怖いです。']
});

const PRESSURE_LIMIT = {sec:120, perf:120};   // giây cho mỗi sự cố
const PR = {state:'idle', limit:120, left:0, fail:0, level:0, msgs:0, calls:0, safe:false,
  chatT:0, replyT:0, replyFor:-1, bag:[], chatN:0, tokT:0, alarmT:0, ringT:0, bubbleT:0, sparkT:0, downT:0, shown:false};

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
const PR_MATS = {};    // vật liệu bàn ghế của đội chăm sóc khách hàng, js/office.js đổi màu theo theme
// Vị trí biển hiệu và tâm khu chăm sóc khách hàng, js/office.js đổi theo theme.
const PR_SIGN_POS = new T.Vector3(-12.7, 2.4, 6.9), PR_ZONE = new T.Vector3(-8.5, 1, 6.6);
(function(){
  const chairM = std(0x1a2633), deskM = std(0x24384b);
  PR_MATS.chair = chairM; PR_MATS.desk = deskM;
  [-11, -8.5, -6].forEach((x, i) => {
    const g = new T.Group(); g.position.set(x, 0, 6.3); scene.add(g);
    box(.62, .5, .6, chairM, 0, .25, -.05, g); box(.62, .75, .1, chairM, 0, .9, -.36, g);
    const rig = makeHuman(HUMANS[['pony', 'cap', 'tall'][i]]); seatHuman(rig, .55); g.add(rig.g);
    const upper = rig.up, head = rig.head, arms = rig.arms;
    box(1.9, .08, .9, deskM, 0, .78, .9, g);
    for (const s of [-1, 1]) box(.08, .78, .8, chairM, .88*s, .39, .9, g);
    // Bàn chăm sóc khách hàng: máy tính văn phòng, bàn phím, chuột, điện thoại bàn, giấy tờ, giấy nhớ
    const pc = std(0x2a2f36, {metalness:.1}), paper = std(0xf7f7f2, {metalness:0, roughness:.95});
    box(.86, .52, .05, pc, -.12, 1.24, 1.12, g); box(.08, .2, .06, pc, -.12, .92, 1.12, g); box(.3, .02, .2, pc, -.12, .83, 1.12, g);
    const mon = new T.Mesh(new T.PlaneGeometry(.78, .44), new T.MeshBasicMaterial({color:0x2f7fd0})); mon.position.set(-.12, 1.24, 1.09); mon.rotation.y = Math.PI; g.add(mon);
    const win = new T.Mesh(new T.PlaneGeometry(.46, .26), new T.MeshBasicMaterial({color:0xf2f5f8})); win.position.set(-.2, 1.26, 1.085); win.rotation.y = Math.PI; g.add(win);
    box(.46, .025, .16, pc, -.12, .832, .7, g); box(.07, .03, .11, pc, .24, .835, .7, g);
    box(.26, .06, .3, pc, .66, .85, .86, g);
    const hs = box(.07, .05, .28, std(0x14181d), .58, .905, .86, g); hs.rotation.y = .08;
    box(.12, .01, .14, std(0x8ea3b5), .71, .885, .9, g);
    const phone = new T.Mesh(new T.SphereGeometry(.035, 10, 8), new T.MeshBasicMaterial({color:0x203040})); phone.position.set(.71, .895, .76); g.add(phone);
    const p1 = box(.3, .012, .4, paper, -.68, .826, .74, g); p1.rotation.y = .2;
    const p2 = box(.3, .012, .4, paper, -.63, .838, .78, g); p2.rotation.y = -.12;
    box(.12, .012, .12, std(0xf6d860, {metalness:0}), .34, .826, 1.0, g);
    const pen = box(.02, .02, .2, std(0x2a5db0), -.5, .85, .72, g); pen.rotation.y = .6;
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const bubble = new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c), transparent:true, depthTest:false}));
    bubble.scale.set(3, .75, 1); bubble.position.set(0, 2.5, 0); bubble.visible = false; g.add(bubble);
    prAgents.push({g, rig, upper, head, arms, phone:phone.material, bubble, canvas:c, phase:i*2.1, ring:0, talk:0, slump:0});
  });
  obstacles.push({x0:-12.2, x1:-4.8, z0:5.6, z1:7.9});
  // Hai đèn xoay báo động trên tường sau
  for (const x of [-9.5, 9.5]) {
    box(.3, .2, .3, std(0x1a2633), x, 5.55, -8.85);
    const bulb = new T.Mesh(new T.SphereGeometry(.2, 14, 10), new T.MeshBasicMaterial({color:0x401010})); bulb.position.set(x, 5.3, -8.8); serverRoot.add(bulb);
    const light = new T.PointLight(0xff2a2a, 0, 20); light.position.set(x, 4.8, -7.5); serverRoot.add(light);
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
  prSign = labelSprite(tx('supportSign'), '#5cd6e0'); prSign.position.copy(PR_SIGN_POS); scene.add(prSign);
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
  let show = S.show.cs && S.pressure && S.started && PR.state !== 'idle' && !$('intro').classList.contains('on');
  if (show && !modalOpen() && !SYSTEM_DOWN) {
    // Khu chăm sóc khách hàng đang nằm rõ trong khung hình chính thì không cần khung phụ.
    prProbe.copy(PR_ZONE).project(camera);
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
  const body = $('chatBody'), row = document.createElement('div'), who = document.createElement('span'), msg = document.createElement('p');
  const stick = body.scrollHeight-body.scrollTop-body.clientHeight < 48;   // đang xem tin mới nhất
  row.className = 'cm'+(reply ? ' me' : '');
  who.className = 'who'; who.textContent = reply ? tx('chatAgent') : tx('chatCustomer', 1000+(Math.random()*9000|0));
  msg.textContent = text;
  row.appendChild(who); row.appendChild(msg); body.appendChild(row);
  while (body.children.length > 80) body.removeChild(body.firstChild);
  if (stick) body.scrollTop = body.scrollHeight;
}
/* Nhịp hiện tin nhắn: mỗi lần chỉ mở một tin của khách rồi dừng cho người chơi đọc, đội chăm sóc
   khách hàng trả lời sau đó. Số tin còn lại gộp vào dòng "99+ tin nhắn khác đang chờ".
   10 câu đầu trong prComplaints là câu thường, các câu sau là câu hài hước và được ưu tiên. */
const PR_PLAIN = 10, PR_CHAT_GAP = 6, PR_REPLY_GAP = 2.4;
const PR_REPLY_FOR = {10:7, 14:6, 20:8, 21:10, 22:9};   // câu trả lời riêng cho vài lời phàn nàn
function prNextComplaint(){
  const total = tx('prComplaints').length;
  PR.chatN++;
  if (PR.chatN % 5 === 0) return Math.random()*PR_PLAIN|0;      // thỉnh thoảng chen một câu thường
  if (!PR.bag.length) {
    for (let i = PR_PLAIN; i < total; i++) PR.bag.push(i);
    for (let i = PR.bag.length-1; i > 0; i--) { const k = Math.random()*(i+1)|0, t0 = PR.bag[i]; PR.bag[i] = PR.bag[k]; PR.bag[k] = t0; }
  }
  return PR.bag.pop();
}
const prCap = n => n > 99 ? '99+' : String(n);

/* ---------- Trạng thái ---------- */
function pressureStart(inc){
  if (!S.pressure) return;
  PR.msgs = 0; PR.calls = 0; PR.safe = false;
  $('chatBody').textContent = '';
  PR.chatT = 1.5; PR.replyFor = -1; PR.chatN = 0;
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
  drawScreen(); sfxDown();
}
function pressureRestart(){
  SYSTEM_DOWN = false; PR.state = 'idle'; PR.level = 0; PR.fail = 0;
  prHemi.intensity = prBase.hemi; sun.intensity = prBase.sun;
  player.rotation.x = 0;
  $('down').classList.remove('on');
  const i = active;
  if (i >= 0) delete prog[i];
  S.next = INCIDENTS[i] ? INCIDENTS[i].id : null;   // làm lại đúng bài vừa hỏng
  syncStations(); hud(); raise();
}
$('downBtn').onclick = pressureRestart;
// Màn hình hẹp: bấm tiêu đề khung chat để mở ra hoặc thu lại khi cửa sổ sự cố đang mở.
$('chat').querySelector('header').onclick = e => { if (!e.target.closest('[data-view-off]')) $('chat').classList.toggle('open'); };

function pressureHud(){
  $('pressTxt').textContent = tx(S.pressure ? 'optOn' : 'optOff');
  $('sndTxt').textContent = tx(S.sound ? 'optOn' : 'optOff');
  $('pressBtn').setAttribute('aria-pressed', String(!!S.pressure));
  $('sndBtn').setAttribute('aria-pressed', String(!!S.sound));
  document.body.classList.toggle('pressure', !!S.pressure);
  viewsPaint();
  prMakeSign();
}
$('pressBtn').onclick = () => { S.pressure = !S.pressure; pressureHud(); prAudio(); };
$('sndBtn').onclick = () => { S.sound = !S.sound; pressureHud(); if (S.sound) { prAudio(); sfxOk(); } };

/* ---------- Bật tắt ba khung phụ ----------
   Khung chat, khung cuộc họp và khung chiếu đội chăm sóc khách hàng bật tắt riêng từng cái (S.show).
   Công tắc có ở màn mở đầu, ở nút Khung phụ trên thanh trên cùng, và nút × trên từng khung. */
const VIEW_LABEL = {chat:'viewChat', meet:'viewMeet', cs:'viewCs'};
function viewsPaint(){
  document.querySelectorAll('[data-view]').forEach(b => {
    const k = b.dataset.view;
    b.setAttribute('aria-pressed', String(!!S.show[k]));
    b.textContent = tx(VIEW_LABEL[k])+' · '+tx(S.show[k] ? 'optOn' : 'optOff');
  });
  document.querySelectorAll('[data-view-off]').forEach(b => b.setAttribute('aria-label', tx('viewHide')));
}
function viewSet(k, on){
  S.show[k] = on;
  try { localStorage.setItem('oncall-show', JSON.stringify(S.show)); } catch (e) {}
  viewsPaint();
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-view]'), off = e.target.closest('[data-view-off]');
  if (t) viewSet(t.dataset.view, !S.show[t.dataset.view]);
  else if (off) viewSet(off.dataset.viewOff, false);
  if (e.target.closest('#viewBtn')) $('viewMenu').hidden = !$('viewMenu').hidden;
  else if (!e.target.closest('#viewMenu')) $('viewMenu').hidden = true;
});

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

  // Khung chat chăm sóc khách hàng
  const chat = $('chat');
  chat.hidden = !(S.show.chat && S.pressure && S.started && PR.state !== 'idle' && !$('intro').classList.contains('on'));
  if (!chat.hidden) {
    $('chatStats').textContent = tx('chatStats', prCap(Math.round(PR.msgs)), prCap(Math.round(PR.calls)));
    const more = $('chatMore'), waiting = Math.round(PR.msgs);
    more.hidden = waiting < 1 || down;
    if (!more.hidden) more.textContent = tx('chatMore', prCap(waiting));
    chat.classList.toggle('hot', PR.level > .6 || down);
    $('chatEmpty').hidden = $('chatBody').children.length > 0;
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
  PR.alarmT -= dt; PR.ringT -= dt; PR.tokT -= dt; PR.bubbleT -= dt;
  if (!down && lv > .12 && PR.alarmT <= 0) { sfxAlarm(lv); PR.alarmT = 1.5-lv*1.2; }
  if (!down && fail > .08 && PR.ringT <= 0) {
    const a = prAgents[Math.random()*prAgents.length|0]; a.ring = 1.6; sfxRing(fail);
    PR.ringT = (2.6-fail*2.3)*(.6+Math.random()*.8);
  }
  // Tin nhắn phàn nàn và lời xin lỗi
  if (!down && fail > .05) {
    PR.chatT -= dt;
    if (PR.chatT <= 0 && PR.replyFor < 0) {
      const i = prNextComplaint();
      prFeed(tx('prComplaints')[i]); PR.replyFor = i; PR.replyT = PR_REPLY_GAP; PR.chatT = PR_CHAT_GAP;
    }
  }
  if (!down && PR.replyFor >= 0) {
    PR.replyT -= dt;
    if (PR.replyT <= 0) {
      const r = PR_REPLY_FOR[PR.replyFor];
      prFeed(tx('prReplies')[r != null ? r : Math.random()*6|0], true); PR.replyFor = -1;
    }
  }
  if (!down && fail > .05 && PR.bubbleT <= 0) {
    const a = prAgents[Math.random()*prAgents.length|0], text = prPick('prReplies');
    prBubble(a, text);
    PR.bubbleT = 2.6-fail*2.1;
  }
  // Tin nhắn bay về bàn chăm sóc khách hàng
  if (!down && fail > .05 && PR.tokT <= 0 && !REDUCED) {
    const tk = prTokens.find(x => x.life <= 0), a = prAgents[Math.random()*prAgents.length|0];
    if (tk) {
      tk.life = 1; tk.to.set(a.g.position.x+(Math.random()-.5)*.8, .95, a.g.position.z+.9);
      tk.from.set(a.g.position.x+(Math.random()-.5)*9, 6+Math.random()*3, a.g.position.z-3+Math.random()*6);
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
    animateHuman(a.rig, now, 0, 0);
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
