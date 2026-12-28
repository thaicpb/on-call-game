'use strict';
translateIncident('en', 'sqli', {
  title:'Article queries are abnormally slow',
  brief:'The /articles.php page just returned more than 18 thousand rows in a single request and the DB is overloaded. Access log from web-01:',
  logAsk:'Click the log line that shows signs of an attack.',
  logHint:{5:'The article does not exist, so 0 rows came back. This request is harmless.',6:'The word "union" is in an ad-tracking parameter and never reaches the SQL. The result is still 1 row.'},
  logOk:'Correct. The id parameter contains SQL syntax (OR 1=1, UNION SELECT). This is SQL injection.',
  codeAsk:'Click the line of code that creates the vulnerability.',
  codeOk:'Correct. User input is concatenated straight into the SQL string, so an attacker can change the structure of the query.',
  near:{2:'Reading input is not the bug yet. The bug is in how the input is put into the SQL statement.',4:'This line only runs the SQL string that was already concatenated. Find where that string is built.'},
  patches:[
    {name:'Escape id with addslashes()',
     out:['200, 1 row','200, returns 18,234 rows','200, leaks email and password from users','200, 1 row'],
     verdict:'addslashes() only puts a \\ before quotes. Here id sits in a numeric context with no quotes around it, so "42 OR 1=1" passes through unchanged.'},
    {name:'Pass id through the :id parameter',
     out:['200, 1 row','200, returns article 42 only','200, returns article 42 only','200, 1 row'],
     verdict:'The SQL is sent with a :id placeholder and the value travels separately. Input can no longer change the structure of the query.'},
    {name:'Switch to prepare() and execute()',
     out:['200, 1 row','200, returns 18,234 rows','200, leaks email and password from users','200, 1 row'],
     verdict:'prepare() is called, but id is still concatenated into the SQL before that. prepare() only helps when values go through bound parameters.'}],
  replay:['GET /articles.php?id=42','GET /articles.php?id=42 OR 1=1','GET /articles.php?id=42 UNION SELECT email,password FROM users--','GET /articles.php?id=8'],
  lesson:{title:'SQL injection',points:[
    'Cause: concatenating input into an SQL string, so data is interpreted as code.',
    'Standard fix: prepared statements with bound parameters.',
    'Validate the data type at the boundary (FILTER_VALIDATE_INT) to return 400 early.',
    'addslashes() and keyword blacklists are not defenses.']}
});
