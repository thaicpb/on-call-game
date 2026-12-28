'use strict';
/* ============================================================
   DANH SÁCH BÀI Ở MÀN MỞ ĐẦU
   Vẽ từ TOPICS và INCIDENTS nên bài mới hoặc chủ đề mới tự hiện ra, không cần sửa file này.
   ============================================================ */
Object.assign(UI.vi, {
  levels:['Tất cả', 'Dễ', 'Vừa', 'Khó'], lvLbl:'Độ khó:', setTitle:'Tuỳ chọn', howTitle:'Cách chơi',
  goFirst:'Bắt đầu từ bài dễ nhất', goNext:'Làm bài tiếp theo', goAgain:'Làm lại từ đầu', nextUp:'Tiếp theo: {0}',
  exDone:'đã xong', replayed:'Bài này đã nhận thưởng, làm lại để luyện tập.',
  ls1:'<b>Theo dõi</b>: đọc số liệu và nhật ký trên bảng giám sát.',
  ls2:'<b>Phán đoán</b>: tìm xem nút thắt nằm ở web, DB hay dịch vụ ngoài.',
  ls3:'<b>Hành động</b>: chọn cách xử lý. Mỗi cách có chi phí và cần vài nhịp mới có hiệu lực.',
  ls4:'<b>Giữ ổn định</b>: hệ thống phải chạy tốt khi hết 60 nhịp.'
});
Object.assign(UI.en, {
  levels:['All', 'Easy', 'Medium', 'Hard'], lvLbl:'Difficulty:', setTitle:'Options', howTitle:'How to play',
  goFirst:'Start with the easiest', goNext:'Do the next exercise', goAgain:'Start over', nextUp:'Next: {0}',
  exDone:'done', replayed:'You already earned the reward for this one. Replays are for practice.',
  ls1:'<b>Watch</b>: read the metrics and the event log on the dashboard.',
  ls2:'<b>Diagnose</b>: work out whether the bottleneck is the web tier, the DB or an external service.',
  ls3:'<b>Act</b>: choose a response. Each one has a cost and takes a few ticks to take effect.',
  ls4:'<b>Stay stable</b>: the system must be healthy when the 60 ticks are over.'
});
Object.assign(UI.ja, {
  levels:['すべて', '初級', '中級', '上級'], lvLbl:'難易度:', setTitle:'オプション', howTitle:'遊び方',
  goFirst:'一番やさしい課題から始める', goNext:'次の課題に進む', goAgain:'最初からやり直す', nextUp:'次: {0}',
  exDone:'完了', replayed:'この課題の報酬は獲得済みです。再挑戦は練習用です。',
  ls1:'<b>監視</b>: ダッシュボードのメトリクスとイベントログを読みます。',
  ls2:'<b>切り分け</b>: ボトルネックがWeb層、DB、外部サービスのどこにあるかを見極めます。',
  ls3:'<b>対応</b>: 対応を選びます。それぞれコストがあり、反映まで数ティックかかります。',
  ls4:'<b>安定維持</b>: 60ティック終了時にシステムが安定している必要があります。'
});

const MODE_TX = {sec:['gmSec', 'gmSecDesc'], perf:['gmPerf', 'gmPerfDesc'], load:['gmLoad', 'gmLoadDesc']};
let menuMode = 'sec';       // tab đang xem; chỉ thành S.mode khi bắt đầu chơi

const levelTag = n => '<span class="lvl">'+LEVELS.map(k => '<i'+(k <= n ? ' class="on"' : '')+'></i>').join('')+'<em>'+tx('levels')[n]+'</em></span>';

function exRow(inc){
  const l = locInc(inc), done = S.solved.includes(inc.id);
  return '<button type="button" class="ex'+(done ? ' done' : '')+'" data-ex="'+inc.id+'"><span class="st"'+(done ? ' role="img" aria-label="'+tx('exDone')+'"' : ' aria-hidden="true"')+'>✓</span>'+
    '<span class="tt">'+esc(l.title)+(done ? '<small>'+esc(l.lesson.title)+'</small>' : '')+'</span>'+levelTag(inc.level)+'</button>';
}
// Bài mà nút chính sẽ mở, tính theo tab và bộ lọc đang chọn.
function menuNext(){
  const keep = [S.mode, S.next]; S.mode = menuMode; S.next = null;
  const i = nextInc(); S.mode = keep[0]; S.next = keep[1];
  return INCIDENTS[i];
}
function renderMenu(){
  const list = modeList(menuMode), done = modeDone(menuMode), nx = menuNext();
  let h = '<div class="tabs">'+MODES.map(m => '<button type="button" class="tab" data-mode="'+m+'" aria-pressed="'+(m === menuMode)+'"><b>'+tx(MODE_TX[m][0])+'</b><span>'+modeDone(m).join('/')+'</span></button>').join('')+'</div>';
  h += '<div class="lead"><p>'+esc(tx(MODE_TX[menuMode][1]))+'</p><div class="go"><button type="button" class="primary" data-go>'+tx(!nx ? 'goAgain' : done[0] ? 'goNext' : 'goFirst')+'</button>'+(nx ? '<small>'+esc(tx('nextUp', locInc(nx).title))+'</small>' : '')+'</div></div>';
  h += '<div class="filter" role="group" aria-label="'+tx('lvLbl')+'"><span>'+tx('lvLbl')+'</span>'+tx('levels').map((s, i) => '<button type="button" class="vt" data-diff="'+i+'" aria-pressed="'+(S.diff === i)+'">'+s+'</button>').join('')+'</div>';
  h += '<div class="topics">'+TOPICS.filter(tp => tp.mode === menuMode).map(tp => {
    const all = list.filter(x => x.topic === tp.id), show = all.filter(x => !S.diff || x.level === S.diff);
    return show.length ? '<section class="topic"><h2>'+esc(topicName(tp))+'<span>'+all.filter(x => S.solved.includes(x.id)).length+'/'+all.length+'</span></h2>'+show.map(exRow).join('')+'</section>' : '';
  }).join('')+'</div>';
  h += '<section class="how"><h2>'+tx('howTitle')+'</h2><ol>'+[1, 2, 3, 4].map(k => '<li>'+tx((menuMode === 'load' ? 'ls' : 'step')+k)+'</li>').join('')+'</ol><p>'+esc(tx('introP2'))+'</p></section>';
  $('menu').innerHTML = h;
}
$('menu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.mode || d.diff) {
    if (d.mode) menuMode = d.mode; else S.diff = +d.diff;
    renderMenu();
    $('menu').querySelector(d.mode ? '[data-mode="'+d.mode+'"]' : '[data-diff="'+d.diff+'"]').focus();
  } else if (d.ex) {
    const i = INCIDENTS.findIndex(x => x.id === d.ex);
    if (S.solved.includes(d.ex)) delete prog[i];      // làm lại bài đã xong từ bước đầu
    startMode(menuMode, 0, INCIDENTS[i]);
  } else if ('go' in d) {
    const nx = menuNext();
    if (nx) startMode(menuMode, 0, nx); else { S.mode = menuMode; restartMode(); }
  }
});
