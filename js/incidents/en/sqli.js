'use strict';
translateIncident('en', 'sqli', {
  title:'Article queries are abnormally slow',
  brief:'The /articles.php page just returned more than 18 thousand rows in a single request and the DB is overloaded. Access log from web-01:',
  logAsk:'Click the log line that shows signs of an attack.',
  logOk:'Correct. The id parameter contains SQL syntax (OR 1=1, UNION SELECT). This is SQL injection.',
  codeAsk:'Click the line of code that creates the vulnerability.',
  codeOk:'Correct. User input is concatenated straight into the SQL string, so an attacker can change the structure of the query.',
  near:{2:'Reading input is not the bug yet. The bug is in how the input is put into the SQL statement.',4:'This line only runs the SQL string that was already concatenated. Find where that string is built.'},
  patches:[
    {name:'Escape with addslashes()',
     out:['200, 1 row','200, returns 18,234 rows','200, leaks users\' email and password','200, 1 row'],
     verdict:'addslashes() only adds a \\ before quotes. Here id sits in a numeric context with no surrounding quotes, so the payload "42 OR 1=1" passes through intact.'},
    {name:'Validate as integer and use a prepared statement',
     out:['200, 1 row','400 Bad Request','400 Bad Request','200, 1 row'],
     verdict:'Data and the SQL statement are kept separate, so input can no longer change the structure of the query.'},
    {name:'Block the UNION keyword',
     out:['200, 1 row','200, returns 18,234 rows','blocked','200, 1 row'],
     verdict:'A blacklist only blocks payloads that are already known. "OR 1=1" does not contain the word UNION, so it still gets through.'}],
  replay:['GET /articles.php?id=42','GET /articles.php?id=42 OR 1=1','GET /articles.php?id=42 UNION SELECT email,password FROM users--','GET /articles.php?id=8'],
  lesson:{title:'SQL injection',points:[
    'Cause: concatenating input into an SQL string, so data is interpreted as code.',
    'Standard fix: prepared statements with bound parameters.',
    'Validate the data type at the boundary (FILTER_VALIDATE_INT) to return 400 early.',
    'addslashes() and keyword blacklists are not defenses.']}
});
