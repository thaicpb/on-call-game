'use strict';
translateIncident('en', 'nplus1', {
  title:'Order list page takes 4 seconds to load',
  brief:'The /orders.php page loads very slowly and the DB CPU stays high. Trace of one request on web-01:',
  logAsk:'Click a line that shows why this request is slow.',
  logOk:'Correct. One request runs 501 queries: 1 query for the list and 500 queries to fetch the customer name for each order. This is an N+1 query.',
  logHint:{1:'This query takes only 12 ms and runs exactly once. Look at the query count for the whole request.'},
  codeAsk:'Click a line that calls the DB inside the loop.',
  codeOk:'Correct. Each iteration runs one more query, so the query count grows with the number of orders. Every query costs a round trip to the DB.',
  near:{2:'This query runs exactly once. The problem is in what runs repeatedly.',3:'The loop itself is not slow. Look at what inside the loop calls the DB.'},
  patches:[
    {name:'Reduce LIMIT to 50',
     out:['51 queries, still N+1','p95 430 ms (before: 4,120 ms)','Only 50 orders left, 450 orders missing','CPU 35%'],
     verdict:'The page is faster because it shows less data, not because the bug is gone. The N+1 pattern is still there and the feature has been cut down.'},
    {name:'JOIN to fetch the customer name in the same query',
     out:['1 query','p95 45 ms (before: 4,120 ms)','All 500 orders with customer names','CPU 12% (before: 88%)'],
     verdict:'The DB joins the two tables in one pass, so the query count no longer depends on the number of orders.'},
    {name:'Remember looked-up customer names in an array keyed by id',
     out:['483 queries, because most orders belong to different customers','p95 3,950 ms','All 500 orders with customer names','CPU 85%'],
     verdict:'This only saves queries when the same customer appears more than once. With 500 orders from 483 customers, almost nothing changes.'}],
  replay:['Query count for one load of /orders.php','p95 response time at 200 requests/second','Page shows all 500 orders with customer names','DB CPU'],
  lesson:{title:'N+1 query',points:[
    'Symptom: the query count of a request grows with the number of rows displayed.',
    'Fetch related data with a JOIN, or collect the ids and query once with WHERE id IN (...).',
    'Measure queries per request, not just the time of each query.',
    'Showing less data does not fix the N+1 pattern.']}
});
