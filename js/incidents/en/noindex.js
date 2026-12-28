'use strict';
translateIncident('en', 'noindex', {
  title:'Order lookup by email overloads the DB',
  brief:'The order lookup by email page runs very slowly and pushes the DB CPU close to 100%. Slow query log from shop-01:',
  logAsk:'Click a line that shows the DB has to do a full table scan.',
  logOk:'Correct. The DB reads more than 2.1 million rows to return 3 rows. EXPLAIN shows type=ALL and key=NULL, meaning no index could be used.',
  logHint:{5:'This query reads 50,000 rows and returns all 50,000. It reads nothing extra.',6:'This query can use the existing idx_created index. Look for a line where the DB reads far more rows than it returns.',1:'This SQL statement is syntactically correct. Look at how many rows the DB had to read to return 3 rows.',3:'This query reads only 1 row to return 1 row. That is the ideal.',4:'This query looks up by primary key, so it reads only 1 row.'},
  codeAsk:'Click the line that defines the column being filtered on without an index.',
  codeOk:'Correct. The query filters on customer_email, but the table has no index that starts with this column, so the DB has to read every row and then sort.',
  near:{6:'This index only helps when filtering or sorting the whole table by created_at. The query filters on a different column.',9:'The query is written correctly. What is missing is in the table structure.'},
  patches:[
    {name:'Add index (created_at, customer_email)',
     out:['type=index, rows=2,104,551, still scans everything','p95 1,450 ms','CPU 93%','Exactly 3 orders, newest first'],
     verdict:'The index is ordered by created_at first, so one email\'s rows are scattered across it and the DB has to scan it all. The equality column must come first.'},
    {name:'Add index (customer_email, created_at)',
     out:['type=ref, key=idx_email_created, rows=3','p95 6 ms (before: 3,812 ms)','CPU 9%','Exactly 3 orders, newest first'],
     verdict:'The filter column comes first, so the DB jumps straight to that email\'s rows. The second column already holds the created_at order, so no sort is needed.'},
    {name:'Force the DB to use the existing idx_created',
     out:['type=index, rows=2,104,551, still scans everything','p95 6,400 ms, slower than before','CPU 98%','Exactly 3 orders, newest first'],
     verdict:'idx_created only avoids the sort. The DB still visits every row to compare the email, and jumps from index to table each time, so it is even slower.'}],
  replay:['EXPLAIN of the lookup-by-email query','p95 of the lookup page at 50 requests/second','DB CPU','Result returned'],
  lesson:{title:'Missing index',points:[
    'Compare Rows_examined with Rows_sent: a large gap is a sign of a missing index.',
    'EXPLAIN with type=ALL and key=NULL means a full table scan.',
    'Composite index: equality columns first, sort columns after.',
    'Every index makes writes slightly slower, so only add indexes for queries that really need them.']}
});
