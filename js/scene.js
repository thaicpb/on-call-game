'use strict';
/* ============================================================
   3. CẢNH 3D
   ============================================================ */
const T = THREE;
const canvas = $('scene');
const renderer = new T.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
scene.background = new T.Color(0x0b1420);
scene.fog = new T.Fog(0x0b1420, 24, 50);
const camera = new T.PerspectiveCamera(45, 1, 0.1, 100);

scene.add(new T.HemisphereLight(0x9fc4e8, 0x0a1018, 0.75));
const sun = new T.DirectionalLight(0xdfeaff, 0.7);
sun.position.set(6, 14, 8); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {left:-16, right:16, top:12, bottom:-12, near:1, far:40});
scene.add(sun);
const glowA = new T.PointLight(0x5cd6e0, 0.9, 16); glowA.position.set(-8, 3.5, -2); scene.add(glowA);
const glowB = new T.PointLight(0xf2a541, 0.6, 14); glowB.position.set(8, 3.5, 4); scene.add(glowB);

const std = (color, o) => new T.MeshStandardMaterial(Object.assign({color, roughness:.65, metalness:.25}, o));
function box(w, h, d, mat, x, y, z, parent){
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  (parent || scene).add(m); return m;
}

// Sàn, tường, dải đèn
const floor = new T.Mesh(new T.PlaneGeometry(28, 18), std(0x15212e, {roughness:.5, metalness:.35}));
floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; scene.add(floor);
const grid = new T.GridHelper(28, 28, 0x2a4257, 0x1b2c3c); grid.position.y = .01; grid.scale.z = 18/28; scene.add(grid);
const wallMat = std(0x121c28, {roughness:.9});
box(28, 6, .4, wallMat, 0, 3, -9.2);
box(.4, 6, 18, wallMat, -14.2, 3, 0);
box(.4, 6, 18, wallMat, 14.2, 3, 0);
box(28, .08, .1, new T.MeshBasicMaterial({color:0x5cd6e0}), 0, .3, -8.95);
box(28, .08, .1, new T.MeshBasicMaterial({color:0x5cd6e0}), 0, 5.2, -8.95);

function labelSprite(text, color){
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#0e1926'; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = color; g.lineWidth = 4; g.strokeRect(2, 2, 252, 60);
  g.fillStyle = color; g.font = '600 34px ui-monospace,Menlo,Consolas,monospace';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 34);
  const s = new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));
  s.scale.set(1.8, .45, 1); return s;
}

const obstacles = [];   // AABB trên mặt sàn
const stations = [];    // máy có thể phát sinh sự cố
const allLeds = [];
const ledGeo = new T.BoxGeometry(.12, .05, .03);
const rackMat = std(0x1a2633, {metalness:.6, roughness:.4});
const rackFace = std(0x0d1620, {metalness:.3});

function makeRack(x, z, name){
  const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
  box(1.6, 3, 1.2, rackMat, 0, 1.5, 0, g);
  box(1.4, 2.8, .04, rackFace, 0, 1.5, .61, g);
  const leds = [];
  for (let r = 0; r < 8; r++) {
    box(1.3, .02, .02, std(0x2a3d50), 0, .42+r*.31, .64, g).castShadow = false;
    for (let c = 0; c < 3; c++) {
      const m = new T.Mesh(ledGeo, new T.MeshBasicMaterial({color:0x56d68b}));
      m.position.set(-.5+c*.2, .3+r*.31, .64); g.add(m);
      leds.push(m.material);
    }
  }
  const lab = labelSprite(name, '#8ea3b5'); lab.position.set(0, 3.35, 0); g.add(lab);
  obstacles.push({x0:x-.8, x1:x+.8, z0:z-.6, z1:z+.6});
  const st = {name, group:g, leds, state:'idle', front:new T.Vector3(x, 0, z+1.5), top:3.9, label:lab};
  allLeds.push(st);
  return st;
}
const rowA = -4.6, rowB = 1.4;
const names = {'-6.5,-4.6':'web-01', '6.5,-4.6':'api-01', '6.5,1.4':'web-02',
  '-4,1.4':'file-01', '-4,-4.6':'web-03', '9,-4.6':'cdn-01', '-9,1.4':'auth-01',
  '9,1.4':'tools-01', '-9,-4.6':'proxy-01', '4,-4.6':'api-02', '-6.5,1.4':'shop-01', '4,1.4':'auth-02'};
let n = 3;
for (const z of [rowA, rowB]) for (const x of [-9, -6.5, -4, 4, 6.5, 9]) {
  const key = x+','+z;
  const st = makeRack(x, z, names[key] || 'db-0'+(n++ % 9));
  if (names[key]) stations.push(st);
}

// Bàn trực với màn hình (batch-01)
(function(){
  const g = new T.Group(); g.position.set(0, 0, -6.4); scene.add(g);
  box(3.4, .1, 1.2, std(0x24384b), 0, .95, 0, g);
  for (const x of [-1.5, 1.5]) box(.1, .95, 1, std(0x1a2633), x, .47, 0, g);
  const leds = [];
  for (const x of [-.9, .2]) {
    box(1, .65, .06, std(0x0d1620), x, 1.5, -.2, g);
    const scr = new T.Mesh(new T.PlaneGeometry(.9, .55), new T.MeshBasicMaterial({color:0x56d68b}));
    scr.position.set(x, 1.5, -.16); g.add(scr); leds.push(scr.material);
    box(.08, .25, .08, std(0x1a2633), x, 1.1, -.2, g);
  }
  box(.5, .6, .5, std(0x1a2633, {metalness:.6}), 1.25, 1.3, 0, g);
  const lab = labelSprite('batch-01', '#8ea3b5'); lab.position.set(0, 2.25, 0); g.add(lab);
  obstacles.push({x0:-1.7, x1:1.7, z0:-7, z1:-5.8});
  const st = {name:'batch-01', group:g, leds, state:'idle', front:new T.Vector3(0, 0, -4.9), top:2.8, label:lab, desk:true};
  stations.push(st); allLeds.push(st);
})();
const stationOf = inc => stations.find(s => s.name === inc.host);

// Màn hình trạng thái trên tường
const scrCanvas = document.createElement('canvas'); scrCanvas.width = 1024; scrCanvas.height = 300;
const scrTex = new T.CanvasTexture(scrCanvas);
const wallScreen = new T.Mesh(new T.PlaneGeometry(8.2, 2.4), new T.MeshBasicMaterial({map:scrTex}));
wallScreen.position.set(0, 3.9, -8.95); scene.add(wallScreen);
box(8.5, 2.7, .1, std(0x0a1119), 0, 3.9, -9.02);
function drawScreen(){
  const g = scrCanvas.getContext('2d');
  if (SYSTEM_DOWN) {
    g.fillStyle = '#1a0606'; g.fillRect(0, 0, 1024, 300);
    g.fillStyle = '#ff5d5d'; g.font = '700 64px ui-monospace,Menlo,Consolas,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(tx('wallDown'), 512, 150);
    scrTex.needsUpdate = true; return;
  }
  g.fillStyle = '#0a141f'; g.fillRect(0, 0, 1024, 300);
  g.font = '600 34px ui-monospace,Menlo,Consolas,monospace'; g.textBaseline = 'middle';
  g.fillStyle = '#8ea3b5'; g.textAlign = 'left'; g.fillText(tx('wallTitle'), 36, 44);
  g.textAlign = 'right'; g.fillStyle = S.stab < 70 ? '#ff5d5d' : '#56d68b'; g.fillText(tx('wallStab', S.stab), 988, 44);
  g.strokeStyle = '#2a4257'; g.lineWidth = 2; g.beginPath(); g.moveTo(36, 78); g.lineTo(988, 78); g.stroke();
  modeList().forEach((inc, i) => {
    const x = 30+(i%5)*196, y = 104+Math.floor(i/5)*68;
    const st = S.solved.includes(inc.id) ? [tx('wallFixed'), '#56d68b'] : INCIDENTS.indexOf(inc) === active ? [tx('wallAlert'), '#ff5d5d'] : ['OK', '#5cd6e0'];
    g.fillStyle = st[1]; g.beginPath(); g.arc(x+9, y, 8, 0, 7); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#e6eef5'; g.font = '600 25px ui-monospace,Menlo,Consolas,monospace'; g.fillText(inc.label || inc.host, x+26, y+2);
    g.fillStyle = st[1]; g.font = '600 18px ui-monospace,Menlo,Consolas,monospace'; g.fillText(st[0], x+26, y+28);
  });
  scrTex.needsUpdate = true;
}

// Dấu báo động trên máy
const markerGeo = new T.OctahedronGeometry(.32);
function setState(st, state){
  st.state = state;
  if (st.marker) { st.group.remove(st.marker); st.marker = null; }
  if (state === 'alert') {
    const m = new T.Group(); m.position.y = st.top;
    m.add(new T.Mesh(markerGeo, new T.MeshBasicMaterial({color:0xff5d5d})));
    const ring = new T.Mesh(new T.RingGeometry(.9, 1.05, 40), new T.MeshBasicMaterial({color:0xff5d5d, transparent:true, opacity:.8, side:T.DoubleSide}));
    ring.rotation.x = -Math.PI/2; ring.position.set(0, -st.top+.03, st.front.z-st.group.position.z); m.add(ring);
    const l = new T.PointLight(0xff4040, 2.2, 9); l.position.set(0, -1, 1); m.add(l);
    m.userData = {ring, light:l};
    st.group.add(m); st.marker = m;
  }
  const c = state === 'alert' ? 0xff5d5d : 0x56d68b;
  st.leds.forEach(l => l.color.setHex(c));
}

// Nhân vật
const player = new T.Group(); scene.add(player);
const P = {legs:[], arms:[]};
(function(){
  const hoodie = std(0xf2a541, {roughness:.8, metalness:0}), pants = std(0x24384b, {metalness:0}), skin = std(0xe9b68c, {metalness:0}), dark = std(0x1c1410, {metalness:0});
  for (const s of [-1, 1]) {
    const hip = new T.Group(); hip.position.set(.17*s, .78, 0); player.add(hip);
    box(.24, .78, .26, pants, 0, -.39, 0, hip); box(.26, .12, .36, dark, 0, -.74, .05, hip); P.legs.push(hip);
    const sh = new T.Group(); sh.position.set(.46*s, 1.5, 0); player.add(sh);
    box(.2, .66, .22, hoodie, 0, -.3, 0, sh); box(.16, .14, .16, skin, 0, -.68, 0, sh); P.arms.push(sh);
  }
  box(.72, .8, .42, hoodie, 0, 1.18, 0, player);
  box(.5, .5, .2, std(0x2a4257, {metalness:0}), 0, 1.2, -.3, player);           // ba lô
  const head = new T.Mesh(new T.SphereGeometry(.29, 20, 16), skin); head.position.y = 1.86; head.castShadow = true; player.add(head);
  const hair = new T.Mesh(new T.SphereGeometry(.31, 20, 12, 0, Math.PI*2, 0, Math.PI*.55), dark); hair.position.y = 1.9; hair.rotation.x = -.25; player.add(hair);
  box(.44, .1, .04, std(0x0d1620), 0, 1.88, .27, player);                        // kính
  const band = new T.Mesh(new T.TorusGeometry(.32, .035, 8, 24, Math.PI), dark); band.position.y = 1.9; player.add(band);   // tai nghe
  for (const s of [-1, 1]) box(.08, .18, .16, std(0x5cd6e0, {emissive:0x1b5e66}), .33*s, 1.86, 0, player);
})();
player.position.set(0, 0, 5);

// Bot đồng hành
const bot = new T.Group(); scene.add(bot);
bot.add(new T.Mesh(new T.SphereGeometry(.2, 20, 16), std(0xdfeaf2, {metalness:.5, roughness:.3})));
const eye = new T.Mesh(new T.CircleGeometry(.09, 20), new T.MeshBasicMaterial({color:0x5cd6e0})); eye.position.z = .19; bot.add(eye);
const botLight = new T.PointLight(0x5cd6e0, .6, 4); bot.add(botLight);
bot.position.set(-1, 2.2, 5);

// Hạt ăn mừng
const bursts = [];
function burst(pos, color){
  if (REDUCED) return;
  const N = 70, geo = new T.BufferGeometry(), arr = new Float32Array(N*3), vel = [];
  for (let i = 0; i < N; i++) {
    arr[i*3] = pos.x; arr[i*3+1] = pos.y; arr[i*3+2] = pos.z;
    vel.push((Math.random()-.5)*5, Math.random()*5+2, (Math.random()-.5)*5);
  }
  geo.setAttribute('position', new T.BufferAttribute(arr, 3));
  const pts = new T.Points(geo, new T.PointsMaterial({color, size:.14, transparent:true}));
  scene.add(pts); bursts.push({pts, vel, life:1.6});
}
