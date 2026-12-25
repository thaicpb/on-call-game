'use strict';
translateIncident('en', 'noindex', {
  title:'Order lookup by email overloads the DB',
  brief:'The order lookup by email page runs very slowly and pushes the DB CPU close to 100%. Slow query log from shop-01:',
  logAsk:'Click a line that shows the DB has to do a full table scan.',
  logOk:'Correct. The DB reads more than 2.1 million rows to return 3 rows. EXPLAIN shows type=ALL and key=NULL, meaning no index could be used.',
  logHint:{1:'This SQL statement is syntactically correct. Look at how many rows the DB had to read to return 3 rows.',3:'This query reads only 1 row to return 1 row. That is the ideal.',4:'This query looks up by primary key, so it reads only 1 row.'},
  codeAsk:'Click the line that defines the column being filtered on without an index.',
  codeOk:'Correct. The query filters on customer_email, but the table has no index that starts with this column, so the DB has to read every row and then sort.',
  near:{6:'This index only helps when filtering or sorting the whole table by created_at. The query filters on a different column.',9:'The query is written correctly. What is missing is in the table structure.'},
  patches:[
    {name:'Add LIMIT 10 to the query',
     out:['type=ALL, rows=2,104,551, still a full table scan','p95 3,700 ms','CPU 97%','Exactly 3 orders, newest first'],
     verdict:'The DB still has to find every row matching the email and sort them, and only then cut the result to 10 rows. LIMIT is not a substitute for an index.'},
    {name:'Add a composite index (customer_email, created_at)',
     out:['type=ref, key=idx_email_created, rows=3, no more filesort','p95 6 ms (before: 3,812 ms)','CPU 9%','Exactly 3 orders, newest first'],
     verdict:'The index starts with the filtered column, so the DB jumps straight to the rows for that email. The second column keeps them already ordered by created_at, so no extra sort is needed.'},
    {name:'Add RAM and raise innodb_buffer_pool_size',
     out:['type=ALL, rows=2,104,551, still a full table scan','p95 940 ms, faster because the data is already in RAM','CPU 99%','Exactly 3 orders, newest first'],
     verdict:'More RAM makes reads faster, but the DB still has to walk 2.1 million rows for every lookup. The bigger the table gets, the slower it becomes again.'}],
  replay:['EXPLAIN of the lookup-by-email query','p95 of the lookup page at 50 requests/second','DB CPU','Result returned'],
  lesson:{title:'Missing index',points:[
    'Compare Rows_examined with Rows_sent: a large gap is a sign of a missing index.',
    'EXPLAIN with type=ALL and key=NULL means a full table scan.',
    'Composite index: equality columns first, sort columns after.',
    'Every index makes writes slightly slower, so only add indexes for queries that really need them.']}
});
