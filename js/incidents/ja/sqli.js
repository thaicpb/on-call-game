'use strict';
translateIncident('ja', 'sqli', {
  title:'記事クエリが異常に遅い',
  brief:'/articles.php が1回のリクエストで18,000行超を返し、DBが過負荷になっています。web-01 のアクセスログ:',
  logAsk:'攻撃の兆候を示すログ行をクリックしてください。',
  logOk:'正解です。id パラメータにSQL構文（OR 1=1、UNION SELECT）が含まれています。これはSQLインジェクションです。',
  codeAsk:'脆弱性を生んでいるコード行をクリックしてください。',
  codeOk:'正解です。ユーザー入力がSQL文字列にそのまま連結されているため、攻撃者がクエリの構造を変更できます。',
  near:{2:'入力を読み取ること自体は問題ではありません。問題は、その入力がSQL文に組み込まれる方法にあります。',4:'この行は、すでに連結済みのSQL文字列を実行しているだけです。その文字列が作られている箇所を探してください。'},
  patches:[
    {name:'addslashes() でエスケープ',
     out:['200、1行','200、18,234行を返す','200、users の email と password が漏洩','200、1行'],
     verdict:'addslashes() は引用符の前に \\ を付けるだけです。ここでは id が数値コンテキストにあり、引用符で囲まれていないため、ペイロード "42 OR 1=1" はそのまま通過します。'},
    {name:'整数として検証し、プリペアドステートメントを使う',
     out:['200、1行','400 Bad Request','400 Bad Request','200、1行'],
     verdict:'データとSQL文が分離されるため、入力がクエリの構造を変更できなくなります。'},
    {name:'UNION キーワードをブロック',
     out:['200、1行','200、18,234行を返す','ブロック','200、1行'],
     verdict:'拒否リストは既知のペイロードしか防げません。"OR 1=1" には UNION という語が含まれないため、すり抜けます。'}],
  replay:['GET /articles.php?id=42','GET /articles.php?id=42 OR 1=1','GET /articles.php?id=42 UNION SELECT email,password FROM users--','GET /articles.php?id=8'],
  lesson:{title:'SQLインジェクション',points:[
    '原因: 入力をSQL文字列に連結しているため、データがコードとして解釈されること。',
    '標準的な修正方法: バインドパラメータを使ったプリペアドステートメント。',
    '境界でデータ型を検証し（FILTER_VALIDATE_INT）、早い段階で 400 を返します。',
    'addslashes() やキーワードの拒否リストは防御策になりません。']}
});
