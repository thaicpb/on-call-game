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
    {name:'Raise memory_limit to 2G',
     out:['Completes','1.4 GB, taking RAM from other jobs on the machine','Fatal error: exceeds 2 GB','All 2,000,000 rows'],
     verdict:'The new limit is only enough for today\'s data volume. As the table keeps growing the job dies again, and while it runs it takes RAM from the whole machine.'},
    {name:'Read row by row with an unbuffered query',
     out:['Completes','9 MB, independent of row count','Completes, still 9 MB','All 2,000,000 rows'],
     verdict:'Only one row is in memory at any time. Buffering has to be turned off because by default the PDO MySQL driver still loads the entire result set to the client, even if you call fetch() one row at a time.'},
    {name:'Call gc_collect_cycles() inside the loop',
     out:['Fatal error: Allowed memory size exhausted','Exceeds 128 MB right at fetchAll(), before entering the loop','Fatal error','0 rows'],
     verdict:'The garbage collector only frees data that is no longer referenced. The $rows array is still in use, so there is nothing to collect.'}],
  replay:['Run the export with 2 million orders, memory_limit 128M','Peak memory of the process','Run again once the table grows to 4 million orders','Output CSV file'],
  lesson:{title:'Loading a whole table into memory',points:[
    'fetchAll() on a large table makes memory grow with the number of rows.',
    'Process as a stream: read one row, write one row.',
    'With MySQL you must turn off buffered queries, otherwise the driver still loads the full result set.',
    'Raising memory_limit only postpones the moment the job dies.']}
});
