'use strict';
translateIncident('en', 'batch', {
  title:'Nightly import batch stops halfway',
  brief:'The import.php job that runs at 02:00 imported only 1 of 3 rows and then stopped. Log from batch-01:',
  logAsk:'Click the log line that is the root cause (not a symptom).',
  logOk:'Correct. In PHP 7.4, reading a key that does not exist only raises a Notice and returns null. That null causes the Fatal error on the next line.',
  logHint:{6:'This warning belongs to cleanup.php, a later job unrelated to import.php.',3:'The Fatal error is a symptom. Look at the line right before it: why is the variable null?',4:'Exit code 255 is the final consequence. The cause is further up.'},
  codeAsk:'Click the line of code that needs fixing.',
  codeOk:'Correct. The plan value in the input data is not checked before it is used as an array key.',
  near:{5:'This line is where the program dies, but the null value comes from the line above.',8:'exit(0) also needs another look, but first find where the null value comes from.'},
  patches:[
    {name:'Skip rows with an unknown plan and count them',
     out:['Saved','Skipped, the log names the row and plan value','Saved','Exit 1, cron reports a row to look at'],
     verdict:'The bad row is logged with enough detail to diagnose, the other rows are imported, and the exit code reflects what happened.'},
    {name:'Fall back to the basic plan when none is found',
     out:['Saved','Saved at the basic price, the enterprise customer is billed wrong','Saved','Exit 0, nobody knows a row is wrong'],
     verdict:'The job finishes, but it writes wrong data to the DB and reports success. A default value for billing data is worse than stopping.'},
    {name:'Wrap the loop in try/catch and log the error',
     out:['Saved','The log only says "getPrice() on null", not which row','Not imported, the loop has already exited','Exit 1'],
     verdict:'The try/catch is outside the loop, so one bad row still stops the whole batch. The result is almost the same as the incident, with a different log line.'}],
  replay:['Row 0: plan=basic','Row 1: plan=enterprise (not in $plans)','Row 2: plan=pro','Exit code returned to cron'],
  lesson:{title:'Undefined index and batch exit codes',points:[
    'PHP 7.4: a missing key only raises a Notice and returns null, and the real error blows up somewhere else.',
    'Check with isset() or ?? before using external data as a key.',
    'Logs must be sufficient for diagnosis: which row, which value.',
    'A batch must return a non-zero exit code on failure. Do not use @ or an empty catch to hide errors.']}
});
