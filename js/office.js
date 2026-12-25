'use strict';
/* ============================================================
   THEME VĂN PHÒNG (S.theme = 'office')
   Bối cảnh thứ hai của game: văn phòng tầng cao ban ngày. Kỹ sư ngồi tại bàn, khi có sự cố
   thì cả nhóm vào một cuộc họp trực tuyến và người chơi chia sẻ màn hình xử lý sự cố.
   Nội dung sự cố, chế độ chơi và áp lực thời gian dùng chung với theme phòng server.
   File này gồm: cảnh 3D văn phòng, đổi theme, và lớp giao diện cuộc họp bọc quanh cửa sổ sự cố.
   Bố cục văn phòng là bản tự phác thảo, không sao chép mặt bằng của văn phòng thật nào.
   ============================================================ */
Object.assign(UI.vi, {
  themeLbl:'Bối cảnh', thServer:'Phòng server', thOffice:'Văn phòng', brandSubOffice:'Ca trực ngày · văn phòng tầng cao',
  introP1Office:'Giữa giờ làm việc. Bạn là kỹ sư trực sự cố của nhóm. Khi bàn của bạn báo động, hãy vào họp với đồng đội và xử lý trước khi sự cố lan rộng.',
  themeDesc:'Phòng server ban đêm, hoặc văn phòng ban ngày nơi cả nhóm họp trực tuyến để xử lý sự cố.',
  joinBtn:'Vào họp sự cố', callTitle:'Họp sự cố', callLeave:'Rời cuộc họp', callMic:'Mic bật', callCam:'Camera bật', callShare:'Bạn đang chia sẻ màn hình',
  role_lead:'Trưởng nhóm', role_be:'Backend', role_dba:'DBA', role_cs:'CSKH', role_you:'Bạn',
  call_join:'Mọi người vào đủ rồi. Bạn chia sẻ màn hình đi, cả nhóm cùng xem.',
  call_s1:'Được rồi, giờ xem đoạn code xử lý request đó.',
  call_s2:'Chọn bản vá cẩn thận nhé, đừng làm hỏng những người dùng đang chạy bình thường.',
  call_wrong:['Hmm, mình không nghĩ là chỗ đó. Nhìn lại thử xem.', 'Khoan đã, chỗ đó trông bình thường mà.'],
  call_right:['Chuẩn rồi, mình cũng thấy thế.', 'Đúng chỗ đó luôn.'],
  call_good:'Số liệu đẹp rồi. Làm tốt lắm, đóng ticket thôi.',
  call_bad:'Vẫn còn request lọt kìa. Rollback rồi thử cách khác đi.',
  call_hurry:'Khách đang hỏi dồn dập lắm rồi, sắp xong chưa mọi người?',
  call_simStart:'Cả nhóm theo dõi bảng giám sát nhé. Thấy gì lạ thì nói ngay.',
  call_simPass:'Hệ thống ổn định lại rồi. Cảm ơn cả nhóm.',
  call_simFail:'Hệ thống vẫn chưa ổn. Mình thử lại lần nữa nhé.'
});
Object.assign(UI.en, {
  themeLbl:'Setting', thServer:'Server room', thOffice:'Office', brandSubOffice:'Day shift · high-rise office',
  introP1Office:'It is the middle of the working day. You are the engineer on call for the team. When your desk raises an alert, join the call with your teammates and handle the incident before it spreads.',
  themeDesc:'A server room at night, or a daytime office where the team handles the incident together on a video call.',
  joinBtn:'Join the incident call', callTitle:'Incident call', callLeave:'Leave call', callMic:'Mic on', callCam:'Camera on', callShare:'You are sharing your screen',
  role_lead:'Team lead', role_be:'Backend', role_dba:'DBA', role_cs:'Support', role_you:'You',
  call_join:'Everyone is here. Share your screen and we will look at it together.',
  call_s1:'Good. Now let us look at the code that handles that request.',
  call_s2:'Pick the patch carefully. Do not break the users who are working fine.',
  call_wrong:['Hmm, I do not think that is it. Take another look.', 'Wait, that part looks normal to me.'],
  call_right:['Exactly, I see it too.', 'That is the spot.'],
  call_good:'The numbers look good. Nice work, let us close the ticket.',
  call_bad:'Some requests still get through. Roll back and try another way.',
  call_hurry:'Customers are flooding us with questions. Are we almost done?',
  call_simStart:'Everyone watch the dashboard. Speak up if something looks off.',
  call_simPass:'The system is stable again. Thanks, everyone.',
  call_simFail:'The system is still not healthy. Let us try once more.'
});
Object.assign(UI.ja, {
  themeLbl:'舞台', thServer:'サーバールーム', thOffice:'オフィス', brandSubOffice:'日中当番 · 高層オフィス',
  introP1Office:'日中の勤務時間帯。あなたはチームの当番エンジニアです。自席でアラートが鳴ったら、チームメイトとのミーティングに参加し、被害が広がる前に対処してください。',
  themeDesc:'夜のサーバールーム、またはチームがビデオ会議で一緒にインシデントに対応する昼間のオフィス。',
  joinBtn:'インシデント対応に参加', callTitle:'インシデント対応ミーティング', callLeave:'退出', callMic:'マイクオン', callCam:'カメラオン', callShare:'画面を共有中',
  role_lead:'チームリーダー', role_be:'バックエンド', role_dba:'DBA', role_cs:'サポート', role_you:'あなた',
  call_join:'全員そろいました。画面を共有してください、みんなで見ましょう。',
  call_s1:'いいですね。次はそのリクエストを処理しているコードを見ましょう。',
  call_s2:'パッチは慎重に選びましょう。正常に使えているユーザーを壊さないように。',
  call_wrong:['うーん、そこではないと思います。もう一度見てみましょう。', '待ってください、そこは正常に見えます。'],
  call_right:['その通り、私もそう思います。', 'まさにそこですね。'],
  call_good:'数値が良くなりました。お疲れさま、チケットを閉じましょう。',
  call_bad:'まだ通ってしまうリクエストがあります。ロールバックして別の方法を試しましょう。',
  call_hurry:'お客様からの問い合わせが殺到しています。もうすぐ終わりそうですか？',
  call_simStart:'全員ダッシュボードを見てください。おかしな点があればすぐ言ってください。',
  call_simPass:'システムが安定しました。みなさん、ありがとう。',
  call_simFail:'システムはまだ安定していません。もう一度やってみましょう。'
});

/* ---------- Cảnh 3D ---------- */
const officeRoot = new T.Group(); officeRoot.visible = false; scene.add(officeRoot);
const serverObstacles = obstacles, officeObstacles = [];
const officeMates = [];
const OFFICE_SEAT = new T.Vector3(-.45, 0, 1.25);         // chỗ ngồi của người chơi: phía lối đi giữa, quay lưng về máy quay
// Vị trí riêng theo theme: đội chăm sóc khách hàng, biển hiệu, máy quay phụ, điểm xuất phát.
const THEME_LAYOUT = {
  server:{agents:[[-11, 6.3], [-8.5, 6.3], [-6, 6.3]], sign:[-12.7, 2.4, 6.9], zone:[-8.5, 1, 6.6], cam:[-8.5, 4.6, 14], look:[-8.5, 1.6, 6.6], spawn:[0, 5],
    bg:0x0b1420, fog:[24, 50], hemi:[0x9fc4e8, 0x0a1018, .75], sun:[0xdfeaff, .7]},
  office:{agents:[[4.2, -.6], [6.2, -.6], [8.2, -.6]], sign:[6.2, 2.9, -1.3], zone:[6.2, 1, -.1], cam:[6.2, 4.6, 7.3], look:[6.2, 1.6, -.1], spawn:[2.2, 2.6],
    bg:0xc3d6e6, fog:[200, 400], hemi:[0xffffff, 0x8e959c, .4], sun:[0xffffff, .78]}
};
(function(){
  // Bảng màu dịu, ít chi tiết: sàn xám nhạt, tường và bàn trắng, ghế gỗ, nhãn xanh navy.
  // Bố cục phỏng theo một văn phòng dev thật ở mức đơn giản hoá: một dãy bàn dài phía trong, vài cụm bàn
  // phía ngoài, khu bàn ghế sát cửa sổ bên trái, góc lấy nước ở trên trái, tủ đồ và buồng gọi điện bên phải.
  const R = officeRoot, m0 = (c, o) => std(c, Object.assign({metalness:0, roughness:.92}, o));
  const ob = (w, h, d, mat, x, y, z, p) => box(w, h, d, mat, x, y, z, p || R);
  const block = (x0, x1, z0, z1) => officeObstacles.push({x0, x1, z0, z1});
  const top = m0(0xeeeeea), wood = m0(0xc49a63), wall = m0(0xe3e6e9), frame = m0(0x8c959e), dark = m0(0x1d2733, {roughness:.5});
  const plane = (w, d, c, x, y, z) => { const k = new T.Mesh(new T.PlaneGeometry(w, d), m0(c)); k.rotation.x = -Math.PI/2; k.position.set(x, y, z); k.receiveShadow = true; R.add(k); return k; };
  function tag(text, x, y, z, parent){
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;      // gấp đôi để chữ sắc nét
    const g = c.getContext('2d'), r = 14; g.scale(2, 2);
    g.fillStyle = '#1f3a5f'; g.beginPath(); g.moveTo(r, 2); g.arcTo(254, 2, 254, 62, r); g.arcTo(254, 62, 2, 62, r); g.arcTo(2, 62, 2, 2, r); g.arcTo(2, 2, 254, 2, r); g.fill();
    g.fillStyle = '#ffffff'; g.font = '600 32px system-ui,-apple-system,"Segoe UI",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 34);
    const tex = new T.CanvasTexture(c); tex.anisotropy = MAX_ANISO;
    const sp = new T.Sprite(new T.SpriteMaterial({map:tex, fog:false})); sp.scale.set(1.9, .475, 1); sp.position.set(x, y, z); (parent || R).add(sp); return sp;
  }

  // Sàn, và phần sàn nối dài về phía trước để máy quay không nhìn thấy khoảng trống
  plane(28, 18, 0xb6bcc3, 0, 0, 0); plane(60, 30, 0xaab1b9, 0, -.02, 24);
  ob(28, .5, .3, wall, 0, .25, 9.15);
  const zone = (cx, cz, w, d) => plane(w, d, 0x9fb1c4, cx, .012, cz);

  // Tường sau và tường trái là cửa kính lớn giữa các cột trắng; tường phải đặc
  ob(.4, 6, 18, wall, 14.2, 3, 0);
  ob(28, .7, .3, wall, 0, .35, -9.15); ob(28, .7, .3, wall, 0, 5.65, -9.15);
  ob(.3, .7, 18, wall, -14.15, .35, 0); ob(.3, .7, 18, wall, -14.15, 5.65, 0);
  for (let x = -14; x <= 14.01; x += 28/6) ob(.5, 6, .4, wall, x, 3, -9.15);
  for (let z = -9; z <= 9.01; z += 4.5) ob(.4, 6, .5, wall, -14.15, 3, z);
  const glassM = new T.MeshStandardMaterial({color:0xd4e9f7, transparent:true, opacity:.22, roughness:.2, metalness:0});
  const g1 = new T.Mesh(new T.PlaneGeometry(28, 4.6), glassM); g1.position.set(0, 3, -9.2); R.add(g1);
  const g2 = new T.Mesh(new T.PlaneGeometry(18, 4.6), glassM); g2.position.set(-14.2, 3, 0); g2.rotation.y = Math.PI/2; R.add(g2);

  // Màn hình trạng thái trên chân đứng cao, phía sau hai dãy bàn dài
  const scr = new T.Mesh(new T.PlaneGeometry(6.6, 1.93), new T.MeshBasicMaterial({map:scrTex, fog:false})); scr.position.set(-1.8, 3.55, -8.42); R.add(scr);
  ob(6.8, 2.13, .1, dark, -1.8, 3.55, -8.5);
  for (const x of [-3.8, .2]) ob(.1, 2.5, .1, frame, x, 1.25, -8.5);
  block(-4.2, .6, -8.8, -8.2);

  // Ghế gỗ đơn giản
  function chair(p, x, z, side){
    ob(.5, .06, .5, wood, x, .5, z, p); ob(.5, .5, .06, wood, x, .78, z+side*.25, p); ob(.07, .47, .07, frame, x, .24, z, p);
  }
  // Màn hình của dân dev: nền tối với các dòng code nhiều màu, vẽ một lần và dùng chung
  const codeTex = (function(){
    const c = document.createElement('canvas'); c.width = 256; c.height = 144;
    const g = c.getContext('2d'), cols = ['#5cd6e0', '#f2a541', '#c49bff', '#e6eef5', '#56d68b', '#8ea3b5'];
    g.fillStyle = '#0f1722'; g.fillRect(0, 0, 256, 144); g.fillStyle = '#1b2838'; g.fillRect(0, 0, 44, 144);
    let k = 3;
    for (let y = 10; y < 138; y += 9) {
      let x = 52+((k = (k*7+3)%5))*6;
      for (let n = 0; n < 3; n++) { const w = 14+((k = (k*5+1)%7))*9; g.fillStyle = cols[(k+n)%6]; g.fillRect(x, y, w, 4); x += w+6; if (x > 230) break; }
    }
    const tex = new T.CanvasTexture(c); tex.anisotropy = MAX_ANISO; return tex;
  })();
  const alu = m0(0xc8ccd1, {roughness:.45, metalness:.35}), keyM = m0(0xe9ebee), black = m0(0x14181d, {roughness:.4});
  const lapScr = new T.MeshBasicMaterial({color:0x1b2838}), mugs = [0xf2a541, 0x5cd6e0, 0xef7f63, 0xffffff, 0x8d80d6].map(c => m0(c));
  const mugGeo = new T.CylinderGeometry(.05, .045, .1, 12);
  let wsN = 0;
  // Một chỗ làm việc của dev: màn hình ngoài cỡ lớn, laptop nhôm mở bên cạnh, bàn phím, chuột, cốc.
  // side = -1 ngồi phía sau bàn (quay mặt về máy quay); own = true là bàn của người chơi.
  function workstation(p, x, z, side, own){
    chair(p, x, z+side*.95, side);
    const zb = z-side*.34;
    ob(1.15, .66, .04, black, x, 1.36, zb, p); ob(.07, .3, .05, alu, x, 1.02, zb, p); ob(.34, .02, .2, alu, x, .83, zb, p);
    const sm = new T.MeshBasicMaterial({map:codeTex, color:own ? 0x56d68b : 0xffffff, fog:false});
    const sc = new T.Mesh(new T.PlaneGeometry(1.07, .58), sm); sc.position.set(x, 1.36, zb+side*.025); if (side < 0) sc.rotation.y = Math.PI; p.add(sc);
    const lx = x-.74;
    ob(.46, .025, .32, alu, lx, .832, z-side*.02, p);
    const lid = ob(.46, .3, .02, alu, lx, .97, z-side*.2, p); lid.rotation.x = -side*.22;
    const ls = new T.Mesh(new T.PlaneGeometry(.42, .26), lapScr); ls.position.set(lx, .97, z-side*.2+side*.012); ls.rotation.x = -side*.22; if (side < 0) ls.rotation.y = Math.PI; p.add(ls);
    ob(.46, .025, .15, keyM, x, .832, z+side*.12, p); ob(.07, .03, .11, keyM, x+.36, .835, z+side*.12, p);
    const mug = new T.Mesh(mugGeo, mugs[wsN++ % mugs.length]); mug.position.set(x+.66, .87, z-side*.04); mug.castShadow = true; p.add(mug);
    return sm;
  }
  // Một cụm bàn: mặt bàn trắng chung, ghế hai bên, nhãn tên. per = số ghế mỗi bên (2 cho cụm thường, 3 cho dãy dài).
  // seats: preset của từng ghế theo thứ tự phía sau trái sang phải rồi phía trước trái sang phải; null là ghế trống, 'player' là ghế của người chơi.
  function island(cx, cz, name, per, seats){
    const g = new T.Group(); g.position.set(cx, 0, cz); R.add(g);
    const w = per*2.1+.1;
    zone(cx, cz, w+1.1, 4.6);
    ob(w, .07, 2.1, top, 0, .78, 0, g);
    for (const x of [-w/2+.2, w/2-.2]) for (const z of [-.85, .85]) ob(.08, .76, .08, frame, x, .38, z, g);
    tag(name, -w/2+1.1, 2.5, 0, g);
    seats.forEach((preset, i) => {
      const side = i < per ? -1 : 1, dx = ((i%per)-(per-1)/2)*2.1;
      if (preset === 'player') return;
      if (!preset) { chair(g, dx, side*1.5, side); return; }      // ghế trống: chỉ có ghế, bàn để trống cho thoáng
      workstation(g, dx, side*.55, side, false);
      const rig = makeHuman(preset); seatHuman(rig, .55);
      rig.g.position.set(dx, 0, side*1.4); rig.g.rotation.y = side < 0 ? 0 : Math.PI; g.add(rig.g);
      officeMates.push({rig, phase:cx+cz+i*1.7});
    });
    block(cx-w/2-.15, cx+w/2+.15, cz-1.95, cz+1.95);
  }
  const v = (base, o) => Object.assign({}, HUMANS[base], o, {glasses:false, headset:false, pack:false});
  const a = v('tall', {top:0x4f8f9e}), b = v('pony'), c = v('cap', {top:0x6f80c9}), d = v('hoodie', {top:0x8d80d6}), e = v('pony', {top:0xc96f8c, hair:0x2a1c16}),
    f = v('cap'), h = v('hoodie', {top:0x5fa869}), k = v('tall', {top:0xb8cfe2, skin:0xf0c7a0, hair:0x4a3526}), n = v('pony', {top:0xd9ad45}), q = v('tall');
  // Một dãy bàn dài phía trong
  island(-1.8, -5.6, 'Dev 1', 3, [a, null, f, null, d, null]);
  // Hai cụm bàn ở giữa; ghế của người chơi nằm ở cụm thứ hai, phía lối đi
  island(-7.4, -.2, 'Dev 2', 2, [n, null, null, null]);
  island(-1.5, -.2, 'Dev 3', 2, [null, b, e, 'player']);
  // Một cụm bàn phía ngoài
  island(4.8, 5.4, 'Dev 4', 2, [null, c, q, null]);
  zone(6.2, -.1, 6.8, 3.4);
  block(3.1, 9.3, -1.2, .9);                                   // cụm bàn chăm sóc khách hàng (nhân viên do js/pressure.js dựng)

  // Bàn của người chơi cũng là "máy" duy nhất phát sinh sự cố ở theme này
  const sg = new T.Group(); sg.position.set(OFFICE_SEAT.x, 0, -.2); R.add(sg);
  const led = workstation(sg, 0, .55, 1, true);
  const lab = tag('ON-CALL', 0, 2.1, .3, sg);
  officeStation = {name:'desk', office:true, group:sg, leds:[led], state:'idle', front:new T.Vector3(OFFICE_SEAT.x, 0, 2.35), top:2.9, label:lab};
  stations.push(officeStation);

  // Khu bàn ghế sát cửa sổ bên trái: ghế băng đối diện nhau qua một bàn nhỏ, xen vài chậu cây
  const sofa = m0(0x5f7f98), sofaB = m0(0x53718a);
  for (const z0 of [-4.9, -1.1, 2.7, 6.5]) {
    for (const s of [-1, 1]) { ob(1.5, .45, .55, sofa, -13, .23, z0+s*.8); ob(1.5, .55, .14, sofaB, -13, .68, z0+s*1.02); }
    ob(1.3, .06, .7, top, -13, .72, z0); ob(.1, .7, .1, frame, -13, .35, z0);
    block(-13.9, -12.1, z0-1.15, z0+1.15);
  }
  const leaf = m0(0x5a9966), pot = m0(0xe9e6e0);
  for (const z of [-3, 4.6]) {
    const pc = new T.Mesh(new T.CylinderGeometry(.24, .2, .45, 14), pot); pc.position.set(-13.1, .22, z); pc.castShadow = true; R.add(pc);
    const lf = new T.Mesh(new T.SphereGeometry(.36, 14, 10), leaf); lf.position.set(-13.1, .78, z); lf.castShadow = true; R.add(lf);
    block(-13.4, -12.8, z-.3, z+.3);
  }
  // Góc lấy nước ở trên trái: cây nước nóng lạnh và quầy có máy pha cà phê
  ob(.55, 1.25, .55, m0(0xf4f5f6), -13.1, .63, -8.2);
  const bottle = new T.Mesh(new T.CylinderGeometry(.2, .2, .45, 16), new T.MeshStandardMaterial({color:0x7fc4ee, transparent:true, opacity:.75, roughness:.2})); bottle.position.set(-13.1, 1.5, -8.2); R.add(bottle);
  ob(.12, .05, .08, m0(0xd94f4f), -13.2, .95, -7.9); ob(.12, .05, .08, m0(0x3f7fd0), -13, .95, -7.9);
  ob(1.9, .95, .6, wall, -11.6, .48, -8.3); ob(2, .05, .68, wood, -11.6, .98, -8.3);
  ob(.42, .5, .4, dark, -12.1, 1.26, -8.35); ob(.3, .32, .3, m0(0xf4f5f6), -11.4, 1.17, -8.35);
  for (const x of [-11, -10.85]) { const cup = new T.Mesh(mugGeo, mugs[3]); cup.position.set(x, 1.06, -8.2); R.add(cup); }
  block(-13.6, -10.5, -8.7, -7.8);

  // Tường phải: dãy tủ đồ và hai buồng gọi điện
  const lockerM = m0(0xd3d7db);
  ob(.7, 2.1, 5.6, lockerM, 13.55, 1.05, -5.6);
  for (let z = -8.05; z <= -3.1; z += .7) ob(.02, 2, .03, frame, 13.19, 1.05, z);
  block(13, 14, -8.5, -2.7);
  for (const z0 of [3.2, 5.4]) {
    ob(1.2, 2.3, 1.6, m0(0x3d4a5a), 13.3, 1.15, z0);
    const gl = new T.Mesh(new T.PlaneGeometry(1.3, 1.9), glassM); gl.position.set(12.69, 1.2, z0); gl.rotation.y = -Math.PI/2; R.add(gl);
    block(12.5, 14, z0-.9, z0+.9);
  }
  // Cảnh có nhiều vật nhỏ (bàn phím, chuột, cốc, laptop): tắt bóng đổ của chúng để nhẹ máy, mắt thường không nhận ra khác biệt.
  R.traverse(o => {
    if (!o.isMesh || !o.geometry.parameters) return;
    const q = o.geometry.parameters, size = Math.max(q.width || 0, q.height || 0, q.depth || 0, (q.radiusTop || 0)*2);
    if (size > 0 && size < .5) o.castShadow = false;
  });
})();

/* ---------- Đổi theme ---------- */
function applyTheme(name){
  S.theme = name === 'office' ? 'office' : 'server';
  const L = THEME_LAYOUT[S.theme], off = S.theme === 'office';
  serverRoot.visible = !off; officeRoot.visible = off;
  obstacles = off ? officeObstacles : serverObstacles;
  scene.background.setHex(L.bg); scene.fog.color.setHex(L.bg); scene.fog.near = L.fog[0]; scene.fog.far = L.fog[1];
  prHemi.color.setHex(L.hemi[0]); prHemi.groundColor.setHex(L.hemi[1]); prHemi.intensity = prBase.hemi = L.hemi[2];
  sun.color.setHex(L.sun[0]); sun.intensity = prBase.sun = L.sun[1];
  prAgents.forEach((a, i) => a.g.position.set(L.agents[i][0], 0, L.agents[i][1]));
  PR_MATS.desk.color.setHex(off ? 0xeeeeea : 0x24384b); PR_MATS.chair.color.setHex(off ? 0xc49a63 : 0x1a2633);
  PR_SIGN_POS.fromArray(L.sign); PR_ZONE.fromArray(L.zone);
  prCam.position.fromArray(L.cam); prCam.lookAt(L.look[0], L.look[1], L.look[2]);
  player.position.set(L.spawn[0], 0, L.spawn[1]); player.rotation.set(0, 0, 0);
  target = null; pending = null; P.seated = false;
  document.body.classList.toggle('theme-office', off);
  drawScreen();
}
function themeHud(){
  $('themeTxt').textContent = tx(S.theme === 'office' ? 'thOffice' : 'thServer');
  $('themeBtn').setAttribute('aria-pressed', String(S.theme === 'office'));
  $('joinBtn').textContent = tx('joinBtn');
  document.querySelector('[data-i18n="brandSub"]').textContent = tx(S.theme === 'office' ? 'brandSubOffice' : 'brandSub');
  // Lời giới thiệu ở màn mở đầu cũng đổi theo bối cảnh đang chọn
  document.querySelector('[data-i18n="introP1"]').textContent = tx(S.theme === 'office' ? 'introP1Office' : 'introP1');
}
$('themeBtn').onclick = () => { applyTheme(S.theme === 'office' ? 'server' : 'office'); hud(); };
$('joinBtn').onclick = () => { if (!busy() && officeStation.state === 'alert') { target = officeStation.front.clone(); pending = officeStation; } };

// Gọi mỗi khung hình từ js/loop.js, sau khi nhịp đi của nhân vật đã được tính.
function themeUpdate(dt, t){
  const off = S.theme === 'office';
  $('joinBtn').hidden = !(off && S.started && officeStation.state === 'alert' && !busy() && !near);
  $('meet').hidden = !(S.show.meet && off && modalOpen() && !SYSTEM_DOWN);
  if (!off) return;
  officeMates.forEach(m => {
    const r = m.rig;
    r.arms[0].rotation.x = -1.1+Math.sin(t*9+m.phase)*.07; r.arms[1].rotation.x = -1.1+Math.sin(t*9+m.phase+2)*.07;
    r.head.rotation.y = Math.sin(t*.6+m.phase)*.3; r.head.rotation.x = Math.sin(t*.9+m.phase)*.05;
    animateHuman(r, t, 0, 0);
  });
  // Trong cuộc họp, nhân vật ngồi vào bàn và gõ phím
  const inCall = modalOpen() && !SYSTEM_DOWN;
  if (inCall) {
    P.seated = true;
    player.position.copy(OFFICE_SEAT); player.rotation.y = Math.PI;
    P.legs[0].rotation.x = P.legs[1].rotation.x = -1.5;
    P.arms[0].rotation.x = -1.1+Math.sin(t*10)*.08; P.arms[1].rotation.x = -1.1+Math.sin(t*10+2)*.08;
    P.rig.b.position.y = .55-P.rig.hip; P.rig.b.scale.set(1, 1, 1);
  } else if (P.seated) {
    P.seated = false; player.position.copy(officeStation.front); player.position.z += .3;
  }
  if (inCall && openInc >= 0 && PR.state === 'run' && !PR.safe && PR.left < 30 && CALL.hurried !== openInc) { CALL.hurried = openInc; callSay('cs', 'hurry'); }
}

/* ---------- Giao diện cuộc họp: bọc quanh cửa sổ sự cố khi ở theme văn phòng ---------- */
const CALL_TEAM = [
  {id:'lead', name:'Linh', skin:'#f8d2b4', hair:'#7a4a2b', top:'#3ea6b3'},
  {id:'be', name:'Ken', skin:'#d9a273', hair:'#1f1a18', top:'#ef7f63'},
  {id:'dba', name:'Aya', skin:'#f6c9a4', hair:'#2a1c16', top:'#8d7ae0'},
  {id:'cs', name:'Mai', skin:'#8d5a3b', hair:'#17120f', top:'#f2a541'}
];
const CALL = {sig:'', inc:-1, speaker:'', key:'', pick:0, hurried:-1};
// Biểu cảm của cả nhóm đổi theo diễn biến: vui khi đúng, buồn khi sai, lo khi sắp hết giờ.
const CALL_MOOD = {wrong:'sad', bad:'sad', simFail:'sad', hurry:'worry', right:'happy', good:'happy', simPass:'happy'};
function callFace(m, mood){
  const ink = '#2a1c16';
  let face;
  if (mood === 'sad') face =
    '<path d="M22 26.5 L28 24.2 M42 26.5 L36 24.2" stroke="'+ink+'" stroke-width="1.6" stroke-linecap="round"/>'+
    '<circle cx="26" cy="31" r="2" fill="'+ink+'"/><circle cx="38" cy="31" r="2" fill="'+ink+'"/>'+
    '<path d="M27 39 Q32 35 37 39" stroke="#b5523f" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  else if (mood === 'worry') face =
    '<path d="M22 25 L28 26.5 M42 25 L36 26.5" stroke="'+ink+'" stroke-width="1.6" stroke-linecap="round"/>'+
    '<circle cx="26" cy="31" r="2.3" fill="'+ink+'"/><circle cx="38" cy="31" r="2.3" fill="'+ink+'"/>'+
    '<ellipse cx="32" cy="38.5" rx="2.6" ry="3" fill="#8a3a2c"/>';
  else if (mood === 'happy') face =
    '<path d="M23.5 30.5 Q26 27.5 28.5 30.5 M35.5 30.5 Q38 27.5 40.5 30.5" stroke="'+ink+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>'+
    '<path d="M26 35 Q32 43 38 35 Z" fill="#b5523f"/>';
  else face =
    '<circle cx="26" cy="30" r="2" fill="'+ink+'"/><circle cx="38" cy="30" r="2" fill="'+ink+'"/>'+
    '<path d="M27 36 Q32 40 37 36" stroke="#b5523f" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#1c2a3a"/>'+
    '<path d="M10 64 C10 46 54 46 54 64 Z" fill="'+m.top+'"/><circle cx="32" cy="29" r="15" fill="'+m.skin+'"/>'+
    '<path d="M16 28 C15 10 49 10 48 28 C44 18 20 18 16 28 Z" fill="'+m.hair+'"/>'+face+'</svg>';
}
// Lưu khoá của câu thoại chứ không lưu chữ, để câu đang hiện đổi theo khi người chơi đổi ngôn ngữ.
function callSay(who, key){
  CALL.speaker = who; CALL.key = key; CALL.pick = Math.random();
  callPaint();
}
// Khung cuộc họp nhỏ ở góc trên phải: một ô lớn cho người đang nói kèm lời thoại, bốn ô nhỏ cho những người còn lại.
function callPaint(){
  const sp = CALL_TEAM.find(m => m.id === CALL.speaker) || CALL_TEAM[0];
  let text = '';
  if (CALL.key) { const v = tx('call_'+CALL.key); text = Array.isArray(v) ? v[CALL.pick*v.length|0] : v; }
  const mood = CALL_MOOD[CALL.key];
  $('meet').innerHTML = '<header><span class="rec"></span><b>'+tx('callTitle')+'</b><button type="button" class="px" data-view-off="meet" aria-label="'+tx('viewHide')+'">×</button><span class="mshare">'+tx('callShare')+'</span></header>'+
    '<div class="mbig'+(text ? ' speaking' : '')+(mood === 'sad' || mood === 'worry' ? ' down' : '')+'">'+callFace(sp, mood)+'<span><b>'+sp.name+'</b>'+tx('role_'+sp.id)+'</span></div>'+
    '<p class="mcap" aria-live="polite">'+esc(text)+'</p>'+
    '<div class="mgrid">'+CALL_TEAM.filter(m => m !== sp).map(m => '<div class="mtile">'+callFace(m, mood)+'<span>'+m.name+'</span></div>').join('')+
    '<div class="mtile you"><i>'+tx('role_you')+'</i><span>'+tx('callShare')+'</span></div></div>';
}
// Màn hình hẹp: bấm tiêu đề để mở khung cuộc họp ra hoặc thu lại.
$('meet').addEventListener('click', e => { if (e.target.closest('header') && !e.target.closest('[data-view-off]')) $('meet').classList.toggle('open'); });
// Gọi ngay sau mỗi lần cửa sổ sự cố được dựng lại (js/modal.js và js/overload.js).
// Cửa sổ sự cố giữ nguyên ở giữa màn hình; ở đây chỉ đánh dấu nó đang được chia sẻ và chọn lời thoại của đồng đội.
function callDecorate(){
  if (S.theme !== 'office' || openInc < 0) return;
  const win = $('modal').querySelector('.win');
  if (win) win.classList.add('shared');
  const inc = INCIDENTS[openInc], p = prog[openInc];
  let sig, line = null;
  if (inc.kind === 'sim') {
    sig = openInc+':'+(!sim ? 'brief' : sim.over ? (sim.pass ? 'pass' : 'fail') : 'run');
    if (sig !== CALL.sig) line = !sim ? ['lead', 'join'] : sim.over ? (sim.pass ? ['lead', 'simPass'] : ['cs', 'simFail']) : ['lead', 'simStart'];
  } else {
    const good = p.step === 3 && ((p.res && p.res.pass) || (!p.res && p.patch >= 0 && inc.patches[p.patch].good));
    sig = openInc+':'+p.step+':'+(p.fb ? (p.fb.ok ? 'ok' : 'no'+p.wrong) : '')+(p.step === 3 ? (good ? 'good' : 'bad') : '');
    if (sig !== CALL.sig) {
      if (CALL.inc !== openInc) line = ['lead', 'join'];
      else if (p.fb) line = p.fb.ok ? ['be', 'right'] : ['dba', 'wrong'];
      else if (p.step === 1) line = ['be', 's1'];
      else if (p.step === 2) line = ['dba', 's2'];
      else if (p.step === 3) line = good ? ['lead', 'good'] : ['be', 'bad'];
    }
  }
  CALL.sig = sig; CALL.inc = openInc;
  if (line) callSay(line[0], line[1]); else callPaint();
}
