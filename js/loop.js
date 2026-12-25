'use strict';
/* ============================================================
   5. VÒNG LẶP
   ============================================================ */
let near = null, walkT = 0, last = performance.now(), time = 0;
const camOff = new T.Vector3();
function resize(){
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w/h; camera.updateProjectionMatrix();
  const k = camera.aspect < 1 ? 1.55 : 1;
  camOff.set(0, 13.5*k, 11*k);
}
addEventListener('resize', resize); resize();
camera.position.copy(player.position).add(camOff);

function tick(now){
  const dt = Math.min(.05, (now-last)/1000); last = now; time += dt;
  let dx = 0, dz = 0;
  if (!busy()) {
    dx = (keys.d||keys.arrowright ? 1 : 0)-(keys.a||keys.arrowleft ? 1 : 0);
    dz = (keys.s||keys.arrowdown ? 1 : 0)-(keys.w||keys.arrowup ? 1 : 0);
    if (dx || dz) { target = null; pending = null; }
    else if (target) {
      dx = target.x-player.position.x; dz = target.z-player.position.z;
      if (Math.hypot(dx, dz) < .15) { dx = dz = 0; target = null; if (pending && pending.state === 'alert') openModal(pending); pending = null; }
    }
  }
  const len = Math.hypot(dx, dz);
  if (len > 0) {
    dx /= len; dz /= len;
    const step = 5.5*dt, p = player.position;
    let moved = false;
    if (!blocked(p.x+dx*step, p.z)) { p.x += dx*step; moved = true; }
    if (!blocked(p.x, p.z+dz*step)) { p.z += dz*step; moved = true; }
    if (!moved && target) { target = null; if (pending && p.distanceTo(pending.front) < 2.2) openModal(pending); pending = null; }
    let d = Math.atan2(dx, dz)-player.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    player.rotation.y += d*Math.min(1, dt*12);
    walkT += dt*10;
  }
  // Nhịp đi: vào và ra khỏi nhịp một cách mượt, thân nhún và co giãn theo bước chân
  P.k += ((len > 0 ? 1 : 0)-P.k)*Math.min(1, dt*9);
  const sw = Math.sin(walkT)*.72*P.k, bob = Math.abs(Math.cos(walkT))*P.k;
  P.legs[0].rotation.x = sw; P.legs[1].rotation.x = -sw;
  P.arms[0].rotation.x = -sw*.8; P.arms[1].rotation.x = sw*.8;
  P.arms[0].rotation.z = -.12; P.arms[1].rotation.z = .12;
  P.rig.b.position.y = bob*.08;
  P.rig.b.scale.set(1+(P.k-bob)*.03, 1-(P.k-bob)*.04, 1+(P.k-bob)*.03);
  animateHuman(P.rig, time, P.k, walkT);
  themeUpdate(dt, time);

  // Bot bay theo
  const bx = player.position.x-.9, bz = player.position.z-.3, by = 2.3+(REDUCED ? 0 : Math.sin(time*2.2)*.12);
  bot.position.x += (bx-bot.position.x)*dt*3; bot.position.z += (bz-bot.position.z)*dt*3; bot.position.y += (by-bot.position.y)*dt*4;
  bot.lookAt(player.position.x, 1.8, player.position.z+2);

  // Máy đang báo động
  near = null;
  for (const st of stations) {
    if (st.marker) {
      st.marker.children[0].rotation.y = time*2;
      st.marker.children[0].position.y = REDUCED ? 0 : Math.sin(time*3)*.12;
      const pulse = .5+.5*Math.sin(time*6);
      st.marker.userData.light.intensity = (1.2+pulse*1.8)*(st.office ? .18 : 1);   // văn phòng nền trắng nên giảm ánh đỏ
      st.marker.userData.ring.material.opacity = .35+pulse*.5;
      st.marker.userData.ring.scale.setScalar(1+pulse*.12);
      if (player.position.distanceTo(st.front) < 1.9) near = st;
    }
  }
  // Đèn LED nhấp nháy
  for (let i = 0; i < (SYSTEM_DOWN ? 0 : 10); i++) {
    const st = allLeds[Math.random()*allLeds.length|0], l = st.leds[Math.random()*st.leds.length|0];
    if (st.state === 'alert') l.color.setHex(Math.random() < .5 ? 0xff5d5d : 0x5a1616);
    else if (!st.desk) l.color.setHex(Math.random() < .25 ? 0x14352a : Math.random() < .2 ? 0x5cd6e0 : 0x56d68b);
  }
  // Hạt
  for (let i = bursts.length-1; i >= 0; i--) {
    const b = bursts[i], a = b.pts.geometry.attributes.position;
    for (let j = 0; j < a.count; j++) {
      b.vel[j*3+1] -= 9*dt;
      a.array[j*3] += b.vel[j*3]*dt; a.array[j*3+1] += b.vel[j*3+1]*dt; a.array[j*3+2] += b.vel[j*3+2]*dt;
    }
    a.needsUpdate = true; b.life -= dt; b.pts.material.opacity = Math.max(0, b.life);
    if (b.life <= 0) { scene.remove(b.pts); b.pts.geometry.dispose(); bursts.splice(i, 1); }
  }
  // Lời nhắc tương tác
  const pr = $('prompt');
  if (near && !busy()) { pr.style.display = 'block'; $('promptBtn').innerHTML = '<kbd>E</kbd>'+(near.office ? tx('joinBtn') : tx('inspect', near.name)); }
  else pr.style.display = 'none';

  const want = player.position.clone().add(camOff);
  camera.position.lerp(want, Math.min(1, dt*4));
  camera.lookAt(camera.position.x-camOff.x, 1.1, camera.position.z-camOff.z);
  pressureUpdate(dt, time);
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
