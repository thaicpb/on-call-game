'use strict';
/* Khung đăng ký bài tập. Mỗi file trong js/incidents/ gọi defineIncident() một lần.
   Thứ tự bài: theo chủ đề (js/topics.js), trong mỗi chủ đề từ dễ đến khó.
   Tạo và kiểm tra bài bằng: node tools/exercises.js */
const INCIDENTS = [];   // mọi bài của mọi chế độ; mỗi bài có topic, level và mode (mode lấy từ chủ đề)
const TOPICS = [];      // {id, mode, name:{vi,en,ja}}
const LEVELS = [1, 2, 3];   // dễ, vừa, khó
const MODES = ['sec', 'perf', 'load'];   // load: chế độ Quá tải, sự cố có kind:'sim'
const HARD = {};        // bộ chấm cấp độ Nâng cao, theo id sự cố

// Tạm tắt cấp độ Nâng cao. Đặt true để bật lại: nút chọn cấp độ và khung soạn code sẽ hiện trở lại.
const HARD_ENABLED = false;

const t = (c, re) => re.test(c);   // dùng trong các hàm grade()

let SYSTEM_DOWN = false;    // true khi hệ thống sập ở chế độ áp lực thời gian (js/pressure.js)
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
  m.patches = (inc.patches || []).map((p, i) => {
    const q = (o.patches || [])[i] || {};
    return Object.assign({}, p, {name:q.name || p.name, code:q.code || p.code, verdict:q.verdict || p.verdict,
      out:p.out.map((x, j) => [(q.out || [])[j] || x[0], x[1]])});
  });
  m.replay = (inc.replay || []).map((r, i) => [r[0], (o.replay || [])[i] || r[1]]);
  m.lesson = Object.assign({}, inc.lesson, o.lesson || {});
  return locCache[key] = m;
}

function defineTopic(topic){ TOPICS.push(topic); }
const topicOf = inc => TOPICS.find(x => x.id === inc.topic);
const topicName = tp => tp.name[LANG] || tp.name.vi;

function defineIncident(incident, hard){
  incident.mode = topicOf(incident).mode;
  INCIDENTS.push(incident);
  if (hard) HARD[incident.id] = hard;
}
// Gọi một lần sau khi mọi file bài tập đã nạp. Sau đó chỉ số trong INCIDENTS không đổi nữa.
function sortIncidents(){
  const at = inc => TOPICS.indexOf(topicOf(inc));
  INCIDENTS.sort((a, b) => at(a)-at(b) || a.level-b.level);
}
