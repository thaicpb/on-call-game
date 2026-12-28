'use strict';
translateIncident('en', 'timeout', {
  title:'Every API hangs when the shipping partner is slow',
  brief:'Every API on api-01 returns 504, including APIs that have nothing to do with shipping. Log from api-01:',
  logAsk:'Click a line that shows the root cause.',
  logOk:'Correct. The shipping partner is not responding, and each checkout request holds a worker for the full 60 seconds. Once all 20 workers are held, every other API hangs too.',
  logHint:{5:'orders.php does not call the partner. It is another victim, because no worker is free.',2:'Running out of workers is a consequence. What are those workers busy doing?',3:'health.php does not call the partner but still returns 504 because no worker is free. Find what is holding the workers.'},
  codeAsk:'Click a line that sets up or performs the outbound call without limiting the wait time.',
  codeOk:'Correct. No timeout option is set, so curl_exec() waits indefinitely when the partner does not answer.',
  near:{5:'This line also has a problem when $body is false, but it never gets to run: the request is already hanging on the line above.',2:'Creating the handle sends nothing yet. Look at the options being set and where the call actually happens.'},
  patches:[
    {name:'Set CURLOPT_CONNECTTIMEOUT to 2 seconds',
     out:['200 OK','Still hangs for 60 seconds','20/20, no workers left','504 Gateway Timeout'],
     verdict:'This option only limits opening the connection. The partner accepted the connection and then went silent, so waiting for data is still unlimited.'},
    {name:'Set CURLOPT_TIMEOUT to 2 seconds',
     out:['200 OK','200 after 2 seconds, shipping fee shown as unavailable','10/20','200 OK'],
     verdict:'CURLOPT_TIMEOUT covers the whole call, from connecting to the last byte. Each request holds a worker for at most 2 seconds and checkout still answers.'},
    {name:'Limit the script with set_time_limit(2)',
     out:['200 OK','Still hangs for 60 seconds','20/20, no workers left','504 Gateway Timeout'],
     verdict:'On Linux this limit counts only the time the script itself runs. Waiting on the network is not counted, so the hanging call is never cut off.'}],
  replay:['Partner responds normally (95 ms)','The partner accepts the connection but never answers, 5 checkout requests/second','Number of busy PHP-FPM workers','GET /api/health.php while the partner is slow'],
  lesson:{title:'Calling an external service without a timeout',points:[
    'Every network call needs a connect timeout and a total timeout.',
    'max_execution_time does not count network wait time on Linux.',
    'Prepare a fallback for when the external service fails so the main feature keeps working.',
    'Only retry once a timeout is in place, and space out the attempts.']}
});
