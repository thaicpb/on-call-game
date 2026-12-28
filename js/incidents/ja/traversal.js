'use strict';
translateIncident('ja', 'traversal', {
  title:'設定ファイルが外部にダウンロードされた',
  brief:'監視システムが、uploads ディレクトリ外のファイルをダウンロードするリクエストを検知しました。file-01 のログ:',
  logAsk:'攻撃の兆候を示すログ行をクリックしてください。',
  logHint:{4:'2つのドットはファイル名の途中にあり、後ろに/がないため別のフォルダには移動しません。'},
  logOk:'正解です。file パラメータ内の ../ によって、パスが uploads ディレクトリの外に出ています。これはパストラバーサルです。',
  codeAsk:'脆弱性を生んでいるコード行をクリックしてください。',
  codeOk:'正解です。ユーザーが指定したファイル名がパスにそのまま連結されており、最終的な結果が uploads ディレクトリ内に収まっているかどうかを確認していません。',
  near:{2:'入力を読み取ること自体は問題ではありません。その入力がどこに連結されるかを見てください。',4:'is_file() はファイルが存在するかどうかを確認するだけです。/etc/passwd も存在します。',6:'readfile() は、上で連結済みのパスを読み込むだけです。'},
  patches:[
    {name:'ファイル名から../を取り除く',
     out:['200、ダウンロード成功','404 Not Found','200、/etc/passwdが漏洩','404 Not Found','200、ダウンロード成功'],
     verdict:'str_replace()は1回しか走査しません。「....//」は中央の「../」が消えると再び「../」になり、攻撃が通ります。'},
    {name:'realpath()でパスを正規化',
     out:['200、ダウンロード成功','200、/etc/passwdが漏洩','404 Not Found','200、privateの給与ファイルが漏洩','200、ダウンロード成功'],
     verdict:'realpath()は絶対パスに変換するだけです。uploadsと比較しなければ、/etc/passwdも有効なパスのままです。'},
    {name:'実パスをuploadsフォルダと照合',
     out:['200、ダウンロード成功','404 Not Found','404 Not Found','404 Not Found','200、ダウンロード成功'],
     verdict:'realpath()がすべての../を解決した後に先頭を比較するため、どう書いてもuploadsの外には出られません。'}],
  replay:['GET /download.php?file=report-2026-11.pdf','GET /download.php?file=../../../../etc/passwd','GET /download.php?file=....//....//....//....//etc/passwd','GET /download.php?file=../private/salary-2026.pdf','GET /download.php?file=invoice-881.pdf'],
  lesson:{title:'パストラバーサル',points:[
    '原因: 最終的なパスを検証せずに、入力をファイルパスに連結していること。',
    'realpath() で正規化し、許可されたベースディレクトリとプレフィックスを比較します。',
    '"../" という文字列のフィルタリングは、入れ子の記述やエンコードで簡単に回避されます。',
    'さらに良い方法: ユーザーからファイル名を受け取らず、DBの id でファイルを引きます。']}
});
