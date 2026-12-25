'use strict';
translateIncident('en', 'batch', {
  title:'Nightly import batch stops halfway',
  brief:'The import.php job that runs at 02:00 imported only 1 of 3 rows and then stopped. Log from batch-01:',
  logAsk:'Click the log line that is the root cause (not a symptom).',
  logOk:'Correct. In PHP 7.4, reading a key that does not exist only raises a Notice and returns null. That null causes the Fatal error on the next line.',
  logHint:{3:'The Fatal error is a symptom. Look at the line right before it: why is the variable null?',4:'Exit code 255 is the final consequence. The cause is further up.'},
  codeAsk:'Click the line of code that needs fixing.',
  codeOk:'Correct. The plan value in the input data is not checked before it is used as an array key.',
  near:{5:'This line is where the program dies, but the null value comes from the line above.',8:'exit(0) also needs another look, but first find where the null value comes from.'},
  patches:[
    {name:'Silence the warning with the @ operator',
     out:['Saved','Fatal error: getPrice() on null','Never reached','Exit 255, and the Notice line is gone from the log too'],
     verdict:'@ only hides the Notice. $plan is still null and the job still dies. It is now even harder to diagnose because the trace is gone from the log.'},
    {name:'Validate, log, skip the bad row and return the correct exit code',
     code:`$planKey = $row['plan'] ?? '';
if (!isset($plans[$planKey])) {
    error_log("import: row {$i} unknown plan '{$planKey}', skipped");
    $failed++;
    continue;
}
$plan = $plans[$planKey];
// ... end of file:
exit($failed > 0 ? 1 : 0);`,
     out:['Saved','Skipped, the log states the row number and the plan value','Saved','Exit 1, cron reports there are failed rows to look at'],
     verdict:'The bad data row is logged with enough detail to diagnose, the remaining rows are still imported, and the exit code reflects the actual result.'},
    {name:'Wrap the whole loop in an empty try/catch',
     out:['Saved','Error swallowed, no log','Not imported because the loop already exited','Exit 0, cron reports a false success'],
     verdict:'The job no longer crashes but data is still missing, and monitoring reports success. Silent failures are the hardest kind to detect.'}],
  replay:['Row 0: plan=basic','Row 1: plan=enterprise (not in $plans)','Row 2: plan=pro','Exit code returned to cron'],
  lesson:{title:'Undefined index and batch exit codes',points:[
    'PHP 7.4: a missing key only raises a Notice and returns null, and the real error blows up somewhere else.',
    'Check with isset() or ?? before using external data as a key.',
    'Logs must be sufficient for diagnosis: which row, which value.',
    'A batch must return a non-zero exit code on failure. Do not use @ or an empty catch to hide errors.']}
});
