'use strict';
/* ============================================================
   4. ĐIỀU KHIỂN
   ============================================================ */
const keys = {};
let target = null, pending = null;      // điểm bấm trên sàn; máy sẽ mở khi tới nơi
const modalOpen = () => $('modal').classList.contains('on');
const busy = () => modalOpen() || $('intro').classList.contains('on') || $('outro').classList.contains('on') || SYSTEM_DOWN;
addEventListener('keydown', e => {
  if (e.key === 'Escape' && modalOpen()) { closeModal(); return; }
  if (busy()) return;
  const k = e.key.toLowerCase();
  keys[k] = true;
  if ((k === 'e' || k === 'enter') && near) { e.preventDefault(); openModal(near); }
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const ray = new T.Raycaster(), ptr = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
canvas.addEventListener('pointerdown', e => {
  if (busy()) return;
  const r = canvas.getBoundingClientRect();
  ptr.set((e.clientX-r.left)/r.width*2-1, -(e.clientY-r.top)/r.height*2+1);
  ray.setFromCamera(ptr, camera);
  pending = null;
  for (const st of stations) if (st.state === 'alert' && ray.intersectObject(st.group, true).length) { target = st.front.clone(); pending = st; return; }
  const hit = new T.Vector3();
  if (ray.ray.intersectPlane(ground, hit)) target = hit;
});
$('promptBtn').onclick = () => near && openModal(near);

function blocked(x, z){
  if (Math.abs(x) > 13.5 || z < -8.5 || z > 8.4) return true;
  const r = .42;
  for (const o of obstacles) if (x > o.x0-r && x < o.x1+r && z > o.z0-r && z < o.z1+r) return true;
  return false;
}
