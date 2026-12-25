'use strict';
translateIncident('ja', 'batch', {
  title:'夜間インポートバッチが途中で停止',
  brief:'02:00 に実行された import.php ジョブが、3行中1行だけ取り込んで停止しました。batch-01 のログ:',
  logAsk:'（症状ではなく）根本原因であるログ行をクリックしてください。',
  logOk:'正解です。PHP 7.4 では、存在しないキーを読み取っても Notice が出るだけで、null が返ります。その null が次の行で Fatal error を引き起こします。',
  logHint:{3:'Fatal error は症状です。その直前の行を見てください。なぜ変数が null になったのでしょうか。',4:'終了コード 255 は最終的な結果です。原因はその上にあります。'},
  codeAsk:'修正が必要なコード行をクリックしてください。',
  codeOk:'正解です。入力データの plan の値が、配列のキーとして使われる前に検証されていません。',
  near:{5:'プログラムが落ちるのはこの行ですが、null の値はその上の行から来ています。',8:'exit(0) も見直しが必要ですが、まずは null の値が生まれる箇所を探してください。'},
  patches:[
    {name:'@ 演算子で警告を抑制',
     out:['保存済み','Fatal error: getPrice() on null','到達しない','Exit 255、Notice の行までログから消える'],
     verdict:'@ は Notice を隠すだけで、$plan は null のままなのでジョブはやはり落ちます。ログから痕跡が消えるため、診断はかえって難しくなります。'},
    {name:'検証し、ログに記録し、不正な行をスキップして、正しい終了コードを返す',
     code:`$planKey = $row['plan'] ?? '';
if (!isset($plans[$planKey])) {
    error_log("import: row {$i} unknown plan '{$planKey}', skipped");
    $failed++;
    continue;
}
$plan = $plans[$planKey];
// ... ファイル末尾:
exit($failed > 0 ? 1 : 0);`,
     out:['保存済み','スキップ、ログに行番号と plan の値を明記','保存済み','Exit 1、確認が必要なエラー行があることを cron が通知'],
     verdict:'不正なデータ行は診断に十分な情報とともにログに記録され、残りの行は取り込まれ、終了コードは結果を正しく反映します。'},
    {name:'ループ全体を空の try/catch で囲む',
     out:['保存済み','エラーが握りつぶされ、ログなし','ループを抜けたため取り込まれない','Exit 0、cron が偽の成功を報告'],
     verdict:'ジョブはクラッシュしなくなりますが、データは欠けたままで、監視システムは成功と報告します。サイレントなエラーは最も検知しにくい種類です。'}],
  replay:['行 0: plan=basic','行 1: plan=enterprise（$plans に存在しない）','行 2: plan=pro','cron に返される終了コード'],
  lesson:{title:'Undefined index とバッチの終了コード',points:[
    'PHP 7.4: 存在しないキーは Notice が出るだけで null を返し、実際のエラーは別の場所で発生します。',
    '外部データをキーとして使う前に、isset() または ?? で確認します。',
    'ログには診断に十分な情報が必要です: どの行か、どんな値か。',
    'バッチはエラー時に 0 以外の終了コードを返す必要があります。@ や空の catch でエラーを隠してはいけません。']}
});
