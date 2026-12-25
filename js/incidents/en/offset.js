'use strict';
translateIncident('en', 'offset', {
  title:'The list gets slower the closer you get to the last page',
  brief:'The file list page loads fast on the first pages but very slowly on the last pages. Log from file-01:',
  logAsk:'Click a line that shows the DB reading far more rows than it returns.',
  logOk:'Correct. Each page returns only 50 rows, but the DB has to read and skip every row that comes before the OFFSET.',
  logHint:{0:'The first page reads exactly 50 rows to return 50 rows. Look at the later pages.'},
  codeAsk:'Click the line containing the query that makes the DB read and then discard the preceding rows.',
  codeOk:'Correct. With OFFSET, the DB cannot jump to the position it needs. It walks from the start and discards rows one by one until it has skipped the required number.',
  near:{3:'The offset calculation is correct. The problem is what the DB has to do when OFFSET is large.',2:'Casting the page number and clamping its lower bound is correct.'},
  patches:[
    {name:'Block viewing beyond page 100',
     out:['8 ms','Unreachable, capped at page 100','5,000 rows at page 100','Only the first 5,000 files can be viewed'],
     verdict:'The slow pages disappear because users can no longer reach them. The nearly 2 million files after that can no longer be viewed.'},
    {name:'Keyset pagination: fetch the rows after the last id of the previous page',
     out:['8 ms','9 ms (before: 5,710 ms)','50 rows','Everything can be browsed with the Next page link'],
     verdict:'The condition id > :a uses the primary key to jump straight to the position it needs, so every page reads only 50 rows.'},
    {name:'Add an index on the name column',
     out:['8 ms','5,700 ms','2,000,000 rows','Everything can be browsed, but very slowly'],
     verdict:'The query sorts by id and already uses the primary key. An index on name is irrelevant, and no index helps the DB skip the OFFSET rows.'}],
  replay:['Load time of the first page','Load time when going to record number 2,000,000','Rows the DB has to read for one page at the end of the list','User can browse all 2 million files'],
  lesson:{title:'Pagination with a large OFFSET',points:[
    'OFFSET n forces the DB to read and then discard n rows, so the deeper the page, the slower it gets.',
    'Keyset pagination: WHERE id > last_id ORDER BY id LIMIT 50.',
    'It needs a unique, stable sort column, usually the primary key.',
    'Trade-off: you cannot jump straight to an arbitrary page number, only go to the Next page and Previous page.']}
});
