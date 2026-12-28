#!/usr/bin/env node
'use strict';
/* Công cụ cho người soạn bài. Chạy ở thư mục gốc của dự án:
     node tools/exercises.js new <id> <chủ đề> <độ khó 1-3>   tạo file bài mẫu và nối vào index.html
     node tools/exercises.js sync                              cập nhật thẻ <script> của các bài trong index.html
     node tools/exercises.js                                   kiểm tra mọi bài, thoát mã 1 nếu có lỗi */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'js/incidents'), HTML = path.join(ROOT, 'index.html');
const read = f => fs.readFileSync(f, 'utf8');
const js = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.js')).sort() : [];
const files = () => ['', 'en/', 'ja/'].flatMap(p => js(path.join(DIR, p)).map(f => 'js/incidents/'+p+f));   // bản gốc trước, bản dịch sau

const BLOCK = /(<!-- exercises:start[^\n]*\n)[\s\S]*?(<!-- exercises:end -->)/;
function synced(){
  const h = read(HTML);
  if (!BLOCK.test(h)) throw new Error('index.html thiếu cặp chú thích exercises:start / exercises:end');
  return h.replace(BLOCK, (m, a, b) => a+files().map(f => '<script src="'+f+'"></script>\n').join('')+b);
}
function load(list){
  const c = vm.createContext({});
  for (const f of ['js/core.js', 'js/topics.js'].concat(list)) vm.runInContext(read(path.join(ROOT, f)), c, {filename:f});
  return vm.runInContext('({INCIDENTS, TOPICS, INC_I18N, LEVELS, MODES})', c);
}

const same = (a, b) => (a || []).length === (b || []).length;
const VI = /[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i;
function check(){
  const errs = [], g = load(files());
  const hosts = new Set(read(path.join(ROOT, 'js/scene.js')).match(/\b[a-z]+-\d\d\b/g));
  if (synced() !== read(HTML)) errs.push('index.html: danh sách bài chưa khớp, hãy chạy "node tools/exercises.js sync"');
  g.TOPICS.forEach(t => {
    if (!g.MODES.includes(t.mode)) errs.push('chủ đề '+t.id+': mode không hợp lệ');
    for (const l of ['vi', 'en', 'ja']) if (!t.name[l]) errs.push('chủ đề '+t.id+': thiếu tên '+l);
  });
  const seen = new Set();
  for (const x of g.INCIDENTS) {
    const need = (ok, msg) => { if (!ok) errs.push(x.id+': '+msg); };
    const sim = x.kind === 'sim';
    need(!seen.has(x.id), 'trùng id'); seen.add(x.id);
    need(g.LEVELS.includes(x.level), 'level phải là 1, 2 hoặc 3');
    need(sim === (x.mode === 'load'), 'chủ đề của chế độ Quá tải phải dùng kind:\'sim\', và ngược lại');
    need(hosts.has(x.host), 'không có máy tên '+x.host+' trong js/scene.js');
    for (const k of ['sev', 'title', 'brief']) need(x[k], 'thiếu '+k);
    need(x.lesson && x.lesson.title && (x.lesson.points || []).length, 'thiếu lesson');
    if (sim) {
      for (const k of ['nodes', 'dbCap', 'budget', 'ticks', 'target', 'hint', 'verdict', 'label']) need(x[k], 'thiếu '+k);
      need(typeof x.traffic === 'function', 'traffic phải là hàm');
      need((x.useful || []).length, 'thiếu useful');
      (x.events || []).forEach(e => need((x.eventText || {})[e.key], 'eventText thiếu câu '+e.key));
    } else {
      need(x.flow && ['user','cron'].includes(x.flow.src), 'flow.src phải là user hoặc cron');
      need(x.flow && ['db','file','shell','browser','net','partner','mail','session','cache'].includes(x.flow.dst), 'flow.dst không hợp lệ');
      if (x.flow) {
        need((x.flow.stop || []).every(i => Number.isInteger(i) && i >= 0 && i < x.replay.length), 'flow.stop nằm ngoài replay');
        need(!x.flow.pattern || ['fanout','race'].includes(x.flow.pattern), 'flow.pattern không hợp lệ');
      }
      const lines = (x.code || '').split('\n').length;
      for (const k of ['logAsk', 'logOk', 'codeAsk', 'codeOk']) need(x[k], 'thiếu '+k);
      need((x.logAnswer || []).length && x.logAnswer.every(i => i >= 0 && i < x.logs.length), 'logAnswer (đếm từ 0) nằm ngoài logs');
      need((x.codeAnswer || []).length && x.codeAnswer.every(i => i >= 1 && i <= lines), 'codeAnswer (đếm từ 1) nằm ngoài code');
      need((x.patches || []).filter(p => p.good).length === 1, 'phải có đúng một bản vá good:true');
      (x.patches || []).forEach((p, i) => {
        need(same(p.out, x.replay), 'bản vá '+(i+1)+': số dòng out khác số dòng replay');
        need(!p.good || p.out.every(o => o[1]), 'bản vá đúng mà vẫn có dòng out không đạt');
        need(p.good || p.out.some(o => !o[1]), 'bản vá sai '+(i+1)+' mà mọi dòng out đều đạt');
      });
    }
    // Đáp án đúng không được lộ qua độ dài: so với trung bình của các bản vá sai
    if (!sim) for (const [k, label] of [['code', 'code'], ['name', 'tên']]) {
      const good = (x.patches || []).find(p => p.good), bad = (x.patches || []).filter(p => !p.good);
      if (!good || !bad.length || /TODO/.test(good[k])) continue;
      const r = good[k].length/(bad.reduce((a, p) => a+p[k].length, 0)/bad.length);
      need(r > .6 && r < 1.4, label+' của bản vá đúng dài gấp '+r.toFixed(2)+' lần các bản vá sai (cho phép 0,6 đến 1,4), người chơi đoán được qua độ dài');
    }
    need(!/TODO/.test(JSON.stringify(x)), 'còn chỗ TODO');
    for (const l of ['en', 'ja']) {
      const o = (g.INC_I18N[l] || {})[x.id];
      need(o, 'thiếu bản dịch '+l); if (!o) continue;
      const n = (ok, msg) => need(ok, l+': '+msg);
      for (const k of ['title', 'brief', 'lesson'].concat(sim ? ['hint', 'verdict', 'eventText'] : ['logAsk', 'logOk', 'codeAsk', 'codeOk', 'patches', 'replay'])) n(o[k], 'thiếu '+k);
      if (o.logs) n(same(o.logs, x.logs), 'số dòng logs khác bản gốc');
      if (o.lesson) n(same(o.lesson.points, x.lesson.points), 'số ý trong lesson khác bản gốc');
      if (sim) Object.keys(x.eventText || {}).forEach(k => n((o.eventText || {})[k], 'eventText thiếu câu '+k));
      else {
        n(same(o.patches, x.patches) && same(o.replay, x.replay), 'số bản vá hoặc số dòng replay khác bản gốc');
        (o.patches || []).forEach((p, i) => n(p.name && p.verdict && same(p.out, (x.patches[i] || {}).out), 'bản vá '+(i+1)+' thiếu name, verdict hoặc out'));
      }
      n(!VI.test(JSON.stringify(o)), 'còn chữ tiếng Việt');
      n(!/TODO/.test(JSON.stringify(o)), 'còn chỗ TODO');
    }
  }
  // Xét cả bộ: bản vá đúng là bản dài nhất ở quá nửa số bài thì chọn bản dài nhất vẫn ăn điểm
  const code = g.INCIDENTS.filter(x => (x.patches || []).length);
  for (const [k, label] of [['code', 'code'], ['name', 'tên']]) {
    const n = code.filter(x => x.patches.every(p => p.good || p[k].length < x.patches.find(q => q.good)[k].length)).length;
    console.log('Bản vá đúng có '+label+' dài nhất: '+n+'/'+code.length+' bài');
    if (n > code.length/2) errs.push('bản vá đúng có '+label+' dài nhất ở '+n+'/'+code.length+' bài, cần cân lại');
  }
  for (const l in g.INC_I18N) for (const id in g.INC_I18N[l]) if (!seen.has(id)) errs.push('bản dịch '+l+' của "'+id+'" không có bài gốc');

  for (const t of g.TOPICS) {
    const l = g.INCIDENTS.filter(x => x.topic === t.id);
    console.log((t.mode+' / '+t.id).padEnd(18)+g.LEVELS.map(k => ['dễ', 'vừa', 'khó'][k-1]+': '+(l.filter(x => x.level === k).map(x => x.id).join(', ') || '-')).join('   '));
  }
  if (errs.length) { console.error('\n'+errs.length+' lỗi:\n- '+errs.join('\n- ')); process.exit(1); }
  console.log('\nHợp lệ: '+g.INCIDENTS.length+' bài, '+g.TOPICS.length+' chủ đề.');
}

const LESSON = "lesson:{title:'TODO', points:['TODO', 'TODO', 'TODO']}";
const codeTpl = (id, topic, level) => `'use strict';
// TODO: một câu mô tả bài.
defineIncident({
  id:'${id}', topic:'${topic}', level:${level}, host:'web-01', sev:'SEV-2', title:'TODO',
  flow:{src:'user', dst:'db'},       // stop:[i] nếu từ chối request hợp lệ là hành vi đúng; pattern:'fanout' hoặc 'race' nếu cần
  brief:'TODO',
  logAsk:'TODO',
  logs:[
    'TODO dòng 0',
    'TODO dòng 1'],
  logAnswer:[1],                    // chỉ số dòng log đúng, đếm từ 0
  logHint:{0:'TODO'},               // gợi ý khi bấm nhầm dòng này (không bắt buộc)
  logOk:'TODO',
  codeAsk:'TODO',
  code:\`<?php
TODO\`,
  codeAnswer:[2],                   // số dòng code đúng, đếm từ 1
  near:{1:'TODO'},                  // gợi ý khi bấm nhầm dòng này (không bắt buộc)
  codeOk:'TODO',
  // Bản vá sai phải trông hợp lý, dài tương đương bản đúng và chỉ hỏng ở một chỗ cần hiểu mới thấy.
  // Thứ tự hiện khi chơi được xáo ngẫu nhiên. Đúng một bản vá có good:true. out: kết quả của từng dòng replay, 1 là đạt, 0 là không đạt.
  patches:[
    {name:'TODO', code:\`TODO\`, out:[['TODO',0],['TODO',1]], verdict:'TODO'},
    {name:'TODO', good:true, code:\`TODO\`, out:[['TODO',1],['TODO',1]], verdict:'TODO'},
    {name:'TODO', code:\`TODO\`, out:[['TODO',1],['TODO',0]], verdict:'TODO'}],
  replay:[['attack','TODO'],['legit','TODO']],     // nhãn: attack, legit, bad, check, load
  ${LESSON}
});
${['en', 'ja'].map(l => `translateIncident('${l}', '${id}', {
  title:'TODO', brief:'TODO', logAsk:'TODO', logOk:'TODO', logHint:{0:'TODO'},
  codeAsk:'TODO', codeOk:'TODO', near:{1:'TODO'},
  patches:[
    {name:'TODO', out:['TODO','TODO'], verdict:'TODO'},
    {name:'TODO', out:['TODO','TODO'], verdict:'TODO'},
    {name:'TODO', out:['TODO','TODO'], verdict:'TODO'}],
  replay:['TODO','TODO'],
  ${LESSON}
});
`).join('')}`;
const simTpl = (id, topic, level) => `'use strict';
// Kịch bản Quá tải. Ý nghĩa các trường: xem đầu file js/overload.js.
defineIncident({
  id:'${id}', topic:'${topic}', level:${level}, kind:'sim', host:'batch-01', label:'${id}', sev:'SEV-1',
  title:'TODO', brief:'TODO',
  nodes:4, dbCap:600, budget:100, ticks:60, target:75,
  traffic:t => 300,
  events:[{t:0, key:'start'}, {t:6, key:'bad', set:{slowQuery:true}}],
  eventText:{start:'TODO', bad:'TODO'},
  useful:['kill'],
  hint:'TODO', verdict:'TODO',
  ${LESSON}
});
${['en', 'ja'].map(l => `translateIncident('${l}', '${id}', {
  title:'TODO', brief:'TODO', eventText:{start:'TODO', bad:'TODO'}, hint:'TODO', verdict:'TODO',
  ${LESSON}
});
`).join('')}`;
function create(id, topic, level){
  const g = load([]), tp = g.TOPICS.find(x => x.id === topic), f = path.join(DIR, id+'.js');
  const die = m => { console.error(m); process.exit(1); };
  if (!/^[a-z][a-z0-9]*$/.test(id || '')) die('id chỉ gồm chữ thường và số, ví dụ: logleak');
  if (!tp) die('Chủ đề phải là một trong: '+g.TOPICS.map(x => x.id).join(', ')+'. Chủ đề mới thì khai báo trong js/topics.js trước.');
  if (!g.LEVELS.includes(+level)) die('Độ khó phải là 1 (dễ), 2 (vừa) hoặc 3 (khó).');
  if (fs.existsSync(f)) die('Đã có file js/incidents/'+id+'.js');
  fs.writeFileSync(f, (tp.mode === 'load' ? simTpl : codeTpl)(id, topic, +level));
  fs.writeFileSync(HTML, synced());
  console.log('Đã tạo js/incidents/'+id+'.js. Điền các chỗ TODO rồi chạy: node tools/exercises.js');
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'new') create(...args);
else if (cmd === 'sync') { fs.writeFileSync(HTML, synced()); console.log('Đã cập nhật index.html: '+files().length+' file.'); }
else check();
