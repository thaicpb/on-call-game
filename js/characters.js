'use strict';
/* ============================================================
   NHÂN VẬT KIỂU KHỐI
   Một bộ khung dùng chung cho nhân vật chính, đồng đội và đội chăm sóc khách hàng.
   makeHuman(preset) trả về khung có các khớp để điều khiển:
     g     gốc, đặt vị trí và hướng
     b     thân người, dùng để nhún và co giãn
     up    nửa trên (thân, tay, đầu), tâm xoay ở hông, dùng khi cúi hoặc gục
     legs, arms, head, eyes
   File này chỉ khai báo hàm; T, std và box lấy từ js/scene.js lúc được gọi.
   ============================================================ */
const HUMANS = {
  hoodie:{skin:0xe9b68c, top:0xf2a541, bot:0x24384b, hair:0x1c1410, glasses:true, headset:true, pack:true},
  pony:{skin:0xf0c7a0, top:0x3f8fa3, bot:0x2f3b4a, hair:0x5a3a22, mic:true},
  cap:{skin:0xd9a273, top:0xd9785f, bot:0x39424e, hair:0x1f1a18, mic:true},
  tall:{skin:0x9a6a4a, top:0xdfe5ea, bot:0x2c3440, hair:0x17120f, mic:true}
};

function makeHuman(o){
  const m = c => std(c, {roughness:.8, metalness:0});
  const skin = m(o.skin), top = m(o.top), bot = m(o.bot), dark = m(o.hair), shoe = m(0x1c1410);
  const hip = .78;
  const g = new T.Group(), b = new T.Group(); g.add(b);
  const legs = [-1, 1].map(s => {
    const j = new T.Group(); j.position.set(.17*s, hip, 0); b.add(j);
    box(.24, .78, .26, bot, 0, -.39, 0, j); box(.26, .12, .36, shoe, 0, -.74, .05, j);
    return j;
  });
  const up = new T.Group(); up.position.y = hip; b.add(up);
  box(.72, .8, .42, top, 0, .4, 0, up);
  if (o.pack) box(.5, .5, .2, m(0x2a4257), 0, .42, -.3, up);
  const arms = [-1, 1].map(s => {
    const j = new T.Group(); j.position.set(.46*s, .72, 0); up.add(j);
    box(.2, .66, .22, top, 0, -.3, 0, j); box(.16, .14, .16, skin, 0, -.68, 0, j);
    return j;
  });
  const head = new T.Group(); head.position.y = 1.08; up.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(.29, 20, 16), skin); skull.castShadow = true; head.add(skull);
  const hair = new T.Mesh(new T.SphereGeometry(.31, 20, 12, 0, Math.PI*2, 0, Math.PI*.55), dark); hair.position.y = .04; hair.rotation.x = -.25; head.add(hair);
  const eyes = [];
  if (o.glasses) box(.44, .1, .04, std(0x0d1620), 0, .02, .27, head);
  else for (const s of [-1, 1]) eyes.push(box(.05, .06, .02, new T.MeshBasicMaterial({color:0x1c1410}), .1*s, .02, .285, head));
  if (o.headset || o.mic) {
    const band = new T.Mesh(new T.TorusGeometry(.32, .035, 8, 24, Math.PI), dark); band.position.y = .04; head.add(band);
    if (o.headset) for (const s of [-1, 1]) box(.08, .18, .16, std(0x5cd6e0, {emissive:0x1b5e66}), .33*s, 0, 0, head);
    else box(.05, .05, .22, dark, .27, -.08, .12, head);
  }
  return {g, b, up, legs, arms, head, eyes, hip, pony:null, badge:null};
}

// Tư thế ngồi: chân duỗi ra trước, hông hạ xuống mặt ghế, tay đặt lên bàn.
function seatHuman(rig, seatY){
  rig.legs.forEach(l => { l.rotation.x = -1.5; });
  rig.arms.forEach(a => { a.rotation.x = -1.1; });
  rig.b.position.y = seatY-rig.hip;
  rig.seated = true;
}

// Chuyển động phụ cho mọi nhân vật: chớp mắt, thở, thân lắc nhẹ theo bước. k là mức đang đi (0 tới 1).
function animateHuman(rig, t, k, phase){
  const s = Math.sin(phase || 0), blink = (t+rig.g.id*.37)%3.4 < .12 ? .15 : 1;
  rig.eyes.forEach(e => { e.scale.y = blink; });
  const breath = 1+Math.sin(t*2.2+rig.g.id)*.012*(1-k);
  rig.up.scale.set(1, breath, 1);
  if (!rig.seated) { rig.up.rotation.z = s*.03*k; rig.head.rotation.z = -s*.04*k; }
}
