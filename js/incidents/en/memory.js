'use strict';
translateIncident('en', 'memory', {
  title:'CSV export job dies from running out of memory',
  brief:'The export.php job runs at 01:00 to export all orders to CSV. Tonight the output file is empty. Log from batch-01:',
  logAsk:'Click the log line that states why the job stopped.',
  logOk:'Correct. The job exceeded the 128 MB limit (134,217,728 bytes) at line 3 of export.php, before writing a single CSV row.',
  logHint:{1:'Steadily growing memory is the early warning. The line that states the cause is right below.',3:'Exit code 255 is a consequence. The cause is in the line above.',4:'The empty file is the final consequence.'},
  codeAsk:'Click the line that pulls the entire result set into memory at once.',
  codeOk:'Correct. fetchAll() builds an array holding every row of the table. The memory needed grows with the number of orders.',
  near:{2:'Find the line that turns the whole result set into a PHP array.',5:'The loop only iterates over an array that is already in memory.'},
  patches:[
    {name:'Read row by row with fetch()',
     out:['Fatal error: Allowed memory size exhausted','Exceeds 128 MB already at query(), before the loop','Fatal error','0 rows'],
     verdict:'By default the PDO MySQL driver downloads the whole result into PHP as soon as query() runs. Calling fetch() row by row then just reads from memory that is already full.'},
    {name:'Read in batches of 10,000 rows',
     out:['Finishes','14 MB','Finishes but takes 4 times longer, slower as OFFSET grows','Some orders repeat, some are missing'],
     verdict:'Memory is fine, but without ORDER BY the DB guarantees no order between batches, so orders can repeat or go missing. A large OFFSET also slows the job down.'},
    {name:'Read row by row, unbuffered',
     out:['Finishes','9 MB, regardless of row count','Finishes, still 9 MB','All 2,000,000 rows'],
     verdict:'The result stays on the DB side and streams back one row at a time, so PHP holds only one row in memory.'}],
  replay:['Run the export with 2 million orders, memory_limit 128M','Peak memory of the process','Run again once the table grows to 4 million orders','Output CSV file'],
  lesson:{title:'Loading a whole table into memory',points:[
    'fetchAll() on a large table makes memory grow with the number of rows.',
    'Process as a stream: read one row, write one row.',
    'With MySQL you must turn off buffered queries, otherwise the driver still loads the full result set.',
    'Raising memory_limit only postpones the moment the job dies.']}
});
