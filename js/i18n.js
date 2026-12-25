'use strict';
/* Đa ngôn ngữ cho giao diện. Nội dung từng sự cố được dịch trong js/incidents/<lang>/<id>.js.
   tx(key, ...args) trả chuỗi theo ngôn ngữ hiện tại (LANG), thiếu thì dùng tiếng Việt. */
const UI = {
vi:{
  langName:'Tiếng Việt', sep:', ',
  hudGmode:'Chế độ', gmSec:'Bảo mật', gmPerf:'Hiệu năng', chooseMode:'Chọn chế độ để bắt đầu:', modesBtn:'Chọn chế độ khác',
  gmSecDesc:'Tìm lỗ hổng trong code PHP và vá trước khi bị khai thác tiếp.',
  gmPerfDesc:'Tìm nguyên nhân khiến hệ thống chậm hoặc quá tải và chọn cách tối ưu đúng.',
  brandSub:'Ca trực đêm · phòng server tầng 3',
  hudLevel:'Cấp', hudCredit:'Credit', hudStab:'Ổn định', hudMode:'Cấp độ', hudTicket:'Ticket', hudLang:'Ngôn ngữ',
  modeEasy:'Cơ bản', modeHard:'Nâng cao',
  help:'<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> hoặc bấm vào sàn để di chuyển · <kbd>E</kbd> kiểm tra máy đang báo động · <kbd>Esc</kbd> đóng cửa sổ',
  introTitle:'ON-CALL <em>trực sự cố</em>',
  introP1:'02:00 sáng. Bạn là kỹ sư trực duy nhất trong phòng server. Khi một máy nháy đỏ, hãy tới kiểm tra và xử lý trước khi sự cố lan rộng.',
  step1:'<b>Điều tra</b>: đọc log, chỉ ra dòng bất thường.',
  step2:'<b>Tìm lỗi</b>: chỉ ra dòng code PHP gây ra sự cố.',
  step3:'<b>Vá</b>: chọn bản vá. Có bản trông ổn nhưng vá hụt hoặc gây tác dụng phụ.',
  step4:'<b>Theo dõi</b>: xem traffic phát lại. Vấn đề phải hết và chức năng phải vẫn chạy đúng.',
  introP2:'Trả lời sai làm giảm độ ổn định hệ thống. Xử lý xong nhận XP và credit.',
  easyDesc:'Chọn 1 trong 3 bản vá có sẵn. Có bản trông ổn nhưng vá hụt hoặc làm hỏng chức năng.',
  hardDesc:'Tự gõ code PHP để sửa file lỗi. XP gấp đôi, có gợi ý khi cần.',
  startBtn:'Bắt đầu ca trực',
  outroTitle:'Hết ca.', oStab:'Độ ổn định', againBtn:'Chơi lại chế độ này',
  rank1:'Hệ thống vững như bàn thạch', rank2:'Hệ thống qua đêm an toàn', rank3:'Hệ thống sống sót, hơi chật vật',
  outroMsg:'Bạn đã xử lý {0} sự cố: {1}. Mỗi lựa chọn sai đã trừ vào độ ổn định.',
  kind:{attack:'TẤN CÔNG', legit:'HỢP LỆ', bad:'DỮ LIỆU XẤU', check:'KIỂM TRA', load:'TẢI'},
  steps:['1 Điều tra','2 Tìm lỗi','3 Vá','4 Theo dõi'],
  close:'Đóng', next:'Tiếp tục',
  choosePatch:'Chọn bản vá để triển khai lên {0}.', deploy:'Triển khai bản vá',
  deployed:'Đã triển khai bản vá {0}. Hệ thống đang phát lại traffic để kiểm tra:',
  deployedOwn:'Đã triển khai bản vá của bạn. Hệ thống đang phát lại traffic để kiểm tra:',
  reward:'+{0} XP · +50 credit', finish:'Đóng ticket',
  retry:'Rollback và chọn lại', retryHard:'Rollback và sửa lại code',
  hintN:'Gợi ý {0}: ', hintBtn:'Gợi ý (−10 XP)', resetCode:'Khôi phục code gốc', solution:'Xem lời giải mẫu',
  edAria:'Mã nguồn cần sửa',
  hardNote:'Bản vá được chấm bằng cách phân tích mã bạn viết, không chạy PHP thật. Máy chủ dùng PHP 7.4.',
  hardNoteSol:' Dùng lời giải mẫu thì chỉ nhận 40 XP.',
  lint500:'Lỗi 500, mã không chạy được', passAll:'Bản vá của bạn vượt qua mọi kiểm tra.', noteLbl:'Lưu ý: ',
  wrongLog:'Dòng này là hoạt động bình thường. Hãy tìm request có tham số hoặc kết quả khác hẳn các dòng còn lại.',
  wrongCode:'Chưa đúng. Hãy lần theo đường đi của dữ liệu từ bên ngoài vào tới nơi nó được sử dụng.',
  fixedToast:'Đã vá {0}', fixedSub:'{0} đã được xử lý.', alertToast:'Cảnh báo {0} trên {1}',
  inspect:'Kiểm tra {0}',
  wallTitle:'TRẠNG THÁI HỆ THỐNG', wallStab:'ỔN ĐỊNH {0}%', wallFixed:'ĐÃ VÁ', wallAlert:'BÁO ĐỘNG',
  modeToast:'Cấp độ: {0}', modeHardSub:'Ở bước Vá, bạn tự viết code sửa. XP gấp đôi.', modeEasySub:'Ở bước Vá, bạn chọn 1 trong 3 bản vá có sẵn.'
},
en:{
  langName:'English', sep:', ',
  hudGmode:'Mode', gmSec:'Security', gmPerf:'Performance', chooseMode:'Choose a mode to start:', modesBtn:'Choose another mode',
  gmSecDesc:'Find the vulnerability in the PHP code and patch it before it is exploited again.',
  gmPerfDesc:'Find what makes the system slow or overloaded and choose the right optimization.',
  brandSub:'Night shift · server room, floor 3',
  hudLevel:'Level', hudCredit:'Credits', hudStab:'Stability', hudMode:'Difficulty', hudTicket:'Tickets', hudLang:'Language',
  modeEasy:'Basic', modeHard:'Advanced',
  help:'<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or click the floor to move · <kbd>E</kbd> inspect the alerting machine · <kbd>Esc</kbd> close the window',
  introTitle:'ON-CALL <em>incident duty</em>',
  introP1:'It is 2:00 a.m. You are the only engineer on call in the server room. When a machine flashes red, go check it and handle the incident before it spreads.',
  step1:'<b>Investigate</b>: read the log and point out the abnormal line.',
  step2:'<b>Find the bug</b>: point out the line of PHP code that causes the incident.',
  step3:'<b>Patch</b>: choose a patch. Some look fine but miss the problem or cause side effects.',
  step4:'<b>Monitor</b>: watch the replayed traffic. The problem must be gone and the feature must still work correctly.',
  introP2:'Wrong answers lower system stability. Resolve an incident to earn XP and credits.',
  easyDesc:'Choose 1 of 3 ready-made patches. Some look fine but miss the attack or break a feature.',
  hardDesc:'Write the PHP fix yourself. Double XP, with hints when you need them.',
  startBtn:'Start the shift',
  outroTitle:'Shift over.', oStab:'Stability', againBtn:'Replay this mode',
  rank1:'Rock-solid system', rank2:'The system made it through the night', rank3:'The system survived, barely',
  outroMsg:'You handled {0} incidents: {1}. Every wrong choice cost some stability.',
  kind:{attack:'ATTACK', legit:'LEGIT', bad:'BAD DATA', check:'CHECK', load:'LOAD'},
  steps:['1 Investigate','2 Find the bug','3 Patch','4 Monitor'],
  close:'Close', next:'Continue',
  choosePatch:'Choose a patch to deploy to {0}.', deploy:'Deploy patch',
  deployed:'Patch {0} deployed. Replaying traffic to verify:',
  deployedOwn:'Your patch is deployed. Replaying traffic to verify:',
  reward:'+{0} XP · +50 credits', finish:'Close ticket',
  retry:'Roll back and choose again', retryHard:'Roll back and edit the code',
  hintN:'Hint {0}: ', hintBtn:'Hint (−10 XP)', resetCode:'Restore original code', solution:'Show sample solution',
  edAria:'Source code to fix',
  hardNote:'Your patch is graded by analysing the code you wrote, not by running PHP. The server runs PHP 7.4.',
  hardNoteSol:' Using the sample solution earns only 40 XP.',
  lint500:'500 error, the code does not run', passAll:'Your patch passes every check.', noteLbl:'Note: ',
  wrongLog:'This line is normal activity. Look for a request whose parameters or result differ sharply from the others.',
  wrongCode:'Not quite. Follow the data from the outside to the place where it is used.',
  fixedToast:'{0} patched', fixedSub:'{0} has been handled.', alertToast:'{0} alert on {1}',
  inspect:'Inspect {0}',
  wallTitle:'SYSTEM STATUS', wallStab:'STABILITY {0}%', wallFixed:'PATCHED', wallAlert:'ALERT',
  modeToast:'Difficulty: {0}', modeHardSub:'At the Patch step you write the fix yourself. Double XP.', modeEasySub:'At the Patch step you choose 1 of 3 ready-made patches.'
},
ja:{
  langName:'日本語', sep:'、',
  hudGmode:'モード', gmSec:'セキュリティ', gmPerf:'パフォーマンス', chooseMode:'モードを選んで開始:', modesBtn:'別のモードを選ぶ',
  gmSecDesc:'PHPコードの脆弱性を見つけ、再び悪用される前に修正します。',
  gmPerfDesc:'システムが遅い、または過負荷になる原因を見つけ、正しい最適化を選びます。',
  brandSub:'夜間当番 · 3階サーバールーム',
  hudLevel:'レベル', hudCredit:'クレジット', hudStab:'安定度', hudMode:'難易度', hudTicket:'チケット', hudLang:'言語',
  modeEasy:'基本', modeHard:'上級',
  help:'<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> または床をクリックして移動 · <kbd>E</kbd> アラート中のマシンを調べる · <kbd>Esc</kbd> ウィンドウを閉じる',
  introTitle:'ON-CALL <em>インシデント当番</em>',
  introP1:'午前2時。サーバールームにいる当番エンジニアはあなた一人です。マシンが赤く点滅したら、被害が広がる前に調査して対処してください。',
  step1:'<b>調査</b>: ログを読み、異常な行を指摘します。',
  step2:'<b>原因特定</b>: インシデントの原因となっているPHPコードの行を指摘します。',
  step3:'<b>修正</b>: パッチを選びます。良さそうに見えても、問題を解決しきれないものや副作用のあるものがあります。',
  step4:'<b>監視</b>: 再生されるトラフィックを確認します。問題が解消され、機能が引き続き正しく動作する必要があります。',
  introP2:'誤答するとシステムの安定度が下がります。対処が完了するとXPとクレジットを獲得できます。',
  easyDesc:'用意された3つのパッチから1つを選びます。良さそうに見えても、攻撃を防ぎきれないものや機能を壊すものがあります。',
  hardDesc:'自分でPHPコードを書いて修正します。XPは2倍、必要に応じてヒントがあります。',
  startBtn:'当番を開始',
  outroTitle:'当番終了。', oStab:'安定度', againBtn:'このモードをもう一度',
  rank1:'盤石のシステム', rank2:'システムは無事に夜を越えました', rank3:'システムはなんとか持ちこたえました',
  outroMsg:'{0}件のインシデントに対処しました: {1}。誤った選択のたびに安定度が下がりました。',
  kind:{attack:'攻撃', legit:'正規', bad:'不正データ', check:'確認', load:'負荷'},
  steps:['1 調査','2 原因特定','3 修正','4 監視'],
  close:'閉じる', next:'次へ',
  choosePatch:'{0} にデプロイするパッチを選んでください。', deploy:'パッチをデプロイ',
  deployed:'パッチ {0} をデプロイしました。トラフィックを再生して確認しています:',
  deployedOwn:'あなたのパッチをデプロイしました。トラフィックを再生して確認しています:',
  reward:'+{0} XP · +50 クレジット', finish:'チケットをクローズ',
  retry:'ロールバックして選び直す', retryHard:'ロールバックしてコードを直す',
  hintN:'ヒント {0}: ', hintBtn:'ヒント (−10 XP)', resetCode:'元のコードに戻す', solution:'模範解答を見る',
  edAria:'修正するソースコード',
  hardNote:'パッチはあなたが書いたコードを解析して採点します。PHPを実際に実行するわけではありません。サーバーはPHP 7.4です。',
  hardNoteSol:' 模範解答を使うと獲得できるのは40 XPだけです。',
  lint500:'500エラー、コードが実行できません', passAll:'あなたのパッチはすべてのチェックに合格しました。', noteLbl:'補足: ',
  wrongLog:'この行は通常の動作です。パラメータや結果が他の行と大きく異なるリクエストを探してください。',
  wrongCode:'違います。外部から入ったデータが使われる場所まで、流れを追ってください。',
  fixedToast:'{0} を修正しました', fixedSub:'{0} に対処しました。', alertToast:'{1} で {0} アラート',
  inspect:'{0} を調べる',
  wallTitle:'システム状態', wallStab:'安定度 {0}%', wallFixed:'修正済み', wallAlert:'アラート',
  modeToast:'難易度: {0}', modeHardSub:'修正ステップでは自分でコードを書きます。XPは2倍です。', modeEasySub:'修正ステップでは用意された3つのパッチから1つを選びます。'
}};
const LANGS = ['vi', 'ja', 'en'];

function tx(key){
  let v = UI[LANG][key];
  if (v === undefined) v = UI.vi[key];
  if (typeof v !== 'string') return v;
  for (let i = 1; i < arguments.length; i++) v = v.split('{'+(i-1)+'}').join(arguments[i]);
  return v;
}
// Ngôn ngữ ban đầu: lựa chọn đã lưu, nếu không có thì theo trình duyệt, mặc định tiếng Việt.
function detectLang(saved){
  if (LANGS.includes(saved)) return saved;
  try { const s = localStorage.getItem('oncall-lang'); if (LANGS.includes(s)) return s; } catch (e) {}
  const n = (navigator.language || '').slice(0, 2).toLowerCase();
  return LANGS.includes(n) ? n : 'vi';
}
// Điền chữ cho các phần tử tĩnh có data-i18n (textContent) hoặc data-i18n-html (innerHTML).
function applyI18n(){
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = tx(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach(e => { e.innerHTML = tx(e.dataset.i18nHtml); });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
}
