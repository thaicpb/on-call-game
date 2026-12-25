'use strict';
translateIncident('en', 'timeout', {
  title:'Every API hangs when the shipping partner is slow',
  brief:'Every API on api-01 returns 504, including APIs that have nothing to do with shipping. Log from api-01:',
  logAsk:'Click a line that shows the root cause.',
  logOk:'Correct. The shipping partner is not responding, and each checkout request holds a worker for the full 60 seconds. Once all 20 workers are held, every other API hangs too.',
  logHint:{2:'Running out of workers is a consequence. What are those workers busy doing?',3:'health.php does not call the partner but still returns 504 because no worker is free. Find what is holding the workers.'},
  codeAsk:'Click a line that sets up or performs the outbound call without limiting the wait time.',
  codeOk:'Correct. No timeout option is set, so curl_exec() waits indefinitely when the partner does not answer.',
  near:{5:'This line also has a problem when $body is false, but it never gets to run: the request is already hanging on the line above.',2:'Creating the handle sends nothing yet. Look at the options being set and where the call actually happens.'},
  patches:[
    {name:'Call set_time_limit(5) at the top of the script',
     out:['200 OK','Still hangs for 60 seconds','20/20, out of workers','504 Gateway Timeout'],
     verdict:'On Linux, max_execution_time only counts the script\'s own execution time. Time spent waiting on the network is not counted, so this limit cannot cut off a hanging call.'},
    {name:'Set cURL timeouts and add a fallback for when the partner fails',
     out:['200 OK','200 after 2 seconds, shipping fee reported as temporarily unavailable','10/20','200 OK'],
     verdict:'Each request holds a worker for at most 2 seconds. When the partner fails, checkout can still respond and the other APIs are not affected.'},
    {name:'Automatically retry 3 times on failure',
     out:['200 OK','Hangs 3 times longer','20/20, out of workers','504 Gateway Timeout'],
     verdict:'Retrying without a timeout only extends how long the worker is held, and it piles more load onto a partner that is already overloaded.'}],
  replay:['Partner responds normally (95 ms)','Partner not responding, 5 checkout requests/second','Number of busy PHP-FPM workers','GET /api/health.php while the partner is slow'],
  lesson:{title:'Calling an external service without a timeout',points:[
    'Every network call needs a connect timeout and a total timeout.',
    'max_execution_time does not count network wait time on Linux.',
    'Prepare a fallback for when the external service fails so the main feature keeps working.',
    'Only retry once a timeout is in place, and space out the attempts.']}
});
