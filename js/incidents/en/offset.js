'use strict';
translateIncident('en', 'offset', {
  title:'The list gets slower the closer you get to the last page',
  brief:'The file list page loads fast on the first pages but very slowly on the last pages. Log from file-01:',
  logAsk:'Click a line that shows the DB reading far more rows than it returns.',
  logOk:'Correct. Each page returns only 50 rows, but the DB has to read and skip every row that comes before the OFFSET.',
  logHint:{4:'This request reads only 150 rows. Look for a page that reads thousands or more.',5:'This one is slow because the file is 500 MB. The DB read a single row.',0:'The first page reads exactly 50 rows to return 50 rows. Look at the later pages.'},
  codeAsk:'Click the line containing the query that makes the DB read and then discard the preceding rows.',
  codeOk:'Correct. With OFFSET, the DB cannot jump to the position it needs. It walks from the start and discards rows one by one until it has skipped the required number.',
  near:{3:'The offset calculation is correct. The problem is what the DB has to do when OFFSET is large.',2:'Casting the page number and clamping its lower bound is correct.'},
  patches:[
    {name:'Turn OFFSET into the condition id > :o',
     out:['8 ms','9 ms','50 rows','Files repeat across pages, because deleted files left gaps in id'],
     verdict:'It is fast, but it treats the row number and the id as the same thing. Deleted files leave gaps, so the next page repeats files from the previous one.'},
    {name:'Fetch rows after the last id of the previous page',
     out:['8 ms','9 ms (before: 5,710 ms)','50 rows','All reachable through the Next link'],
     verdict:'The starting point is the real id of the last row shown, so nothing repeats or goes missing. The DB uses the primary key to jump there and reads 50 rows.'},
    {name:'Get ids in a subquery, then JOIN back',
     out:['8 ms','1,900 ms, better but still grows with the page number','2,000,000 index entries','All reachable, but slower and slower'],
     verdict:'The subquery reads only the index, so it is lighter, but the DB still counts past 2 million entries and discards them. It still slows down with depth.'}],
  replay:['Load time of the first page','Load time when going to record number 2,000,000','Rows the DB has to read for one page at the end of the list','User can browse all 2 million files'],
  lesson:{title:'Pagination with a large OFFSET',points:[
    'OFFSET n forces the DB to read and then discard n rows, so the deeper the page, the slower it gets.',
    'Keyset pagination: WHERE id > last_id ORDER BY id LIMIT 50.',
    'It needs a unique, stable sort column, usually the primary key.',
    'Trade-off: you cannot jump straight to an arbitrary page number, only go to the Next page and Previous page.']}
});
