'use strict';
/* Khung đăng ký sự cố. Mỗi file trong js/incidents/ gọi defineIncident() một lần.
   Thứ tự sự cố trong game là thứ tự các thẻ <script> trong index.html. */
const INCIDENTS = [];   // dữ liệu sự cố, dùng cho cả hai cấp độ
const HARD = {};        // bộ chấm cấp độ Nâng cao, theo id sự cố

// Tạm tắt cấp độ Nâng cao. Đặt true để bật lại: nút chọn cấp độ và khung soạn code sẽ hiện trở lại.
const HARD_ENABLED = false;

const t = (c, re) => re.test(c);   // dùng trong các hàm grade()

let LANG = 'vi';            // ngôn ngữ hiện tại: vi, ja hoặc en
const INC_I18N = {};        // bản dịch sự cố: INC_I18N[lang][id]
const locCache = {};

// Gọi từ js/incidents/<lang>/<id>.js. Chỉ chứa phần chữ; đáp án và cờ đúng/sai lấy từ bản gốc tiếng Việt.
function translateIncident(lang, id, overlay){
  (INC_I18N[lang] = INC_I18N[lang] || {})[id] = overlay;
}
// Trả về sự cố theo ngôn ngữ hiện tại. Thiếu bản dịch thì dùng bản gốc.
function locInc(inc){
  const o = (INC_I18N[LANG] || {})[inc.id];
  if (!o) return inc;
  const key = LANG+':'+inc.id;
  if (locCache[key]) return locCache[key];
  const m = Object.assign({}, inc, o);
  m.patches = inc.patches.map((p, i) => {
    const q = (o.patches || [])[i] || {};
    return Object.assign({}, p, {name:q.name || p.name, code:q.code || p.code, verdict:q.verdict || p.verdict,
      out:p.out.map((x, j) => [(q.out || [])[j] || x[0], x[1]])});
  });
  m.replay = inc.replay.map((r, i) => [r[0], (o.replay || [])[i] || r[1]]);
  m.lesson = Object.assign({}, inc.lesson, o.lesson || {});
  return locCache[key] = m;
}

function defineIncident(incident, hard){
  INCIDENTS.push(incident);
  if (hard) HARD[incident.id] = hard;
}
