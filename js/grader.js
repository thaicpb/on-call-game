'use strict';
// Chấm bản vá người chơi tự viết (cấp độ Nâng cao). Phân tích mẫu bằng regex, không chạy PHP.
// Bỏ comment để mẫu nằm trong comment không được tính
const cleanCode = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
function lintCode(c){
  if (/\bmatch\s*\(|\?->|\bstr_(contains|starts_with|ends_with)\s*\(/.test(c)) return 'Mã dùng cú pháp hoặc hàm chỉ có từ PHP 8 (match, ?->, str_contains...). Máy chủ đang chạy PHP 7.4.';
  const s = c.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, '');
  for (const pair of ['()', '{}', '[]']) if (s.split(pair[0]).length !== s.split(pair[1]).length) return 'Parse error: dấu '+pair[0]+' và '+pair[1]+' không cân nhau.';
  return null;
}
function gradeHard(inc, src){
  const c = cleanCode(src), err = lintCode(c);
  if (err) return {rows:inc.replay.map(() => false), why:[err], notes:[], lint:true, pass:false};
  const r = HARD[inc.id].grade(c);
  r.pass = r.rows.every(Boolean);
  if (!r.pass && !r.why.length) r.why.push('Bản vá chưa đạt một số kiểm tra ở trên.');
  return r;
}
