'use strict';
translateIncident('en', 'syncjob', {
  title:'Clicking Place Order means an 8-second wait',
  brief:'Customers complain that after clicking Place Order they wait a very long time. Many click again and create duplicate orders. Trace of one request on web-03:',
  logAsk:'Click a step that takes up most of the request time.',
  logOk:'Correct. Rendering the PDF and sending the mail take 8 of the just over 8 seconds. Neither has to finish before responding to the customer.',
  logHint:{0:'This is the total time. Find the step that takes up most of it.',1:'This step takes only 14 ms.',4:'This step takes only 11 ms.'},
  codeAsk:'Click a line that does heavy work whose result the customer does not need to wait for.',
  codeOk:'Correct. The request only needs to create the order and deduct stock. The PDF invoice and the email can be done later, outside the request.',
  near:{2:'Creating the order must be finished before responding to the customer.',5:'Updating stock is fast and must happen right away to avoid overselling.'},
  patches:[
    {name:'Send the response first, then the mail',
     out:['45 ms','20/20, each worker stays busy for 8 seconds after responding','Received','A failed mail is lost, there is no retry'],
     verdict:'Customers no longer wait, but each order still holds a PHP-FPM worker for 8 seconds. At 10 orders/second the workers run out, and failed mail is never resent.'},
    {name:'Run the mail script in the background',
     out:['60 ms','1/20','Received within seconds','Invoice lost, the error went to /dev/null'],
     verdict:'The request is fast and workers stay free, but nobody watches the background process: a failure is lost for good. At peak, each order also spawns another PHP process with no limit.'},
    {name:'Write a row to jobs for a separate worker',
     out:['45 ms (before: 8,240 ms)','1/20','Received within seconds','The job is retried, no invoice lost'],
     verdict:'The request only writes one more row. A separate worker builds the PDF and sends the mail; on failure the row is still there to retry.'}],
  replay:['Time the customer waits after clicking Place Order','Busy PHP-FPM workers at 10 orders/second','Customer receives the invoice email','Mail server fails temporarily for 1 minute'],
  lesson:{title:'Heavy work running inside the request',points:[
    'A request should only do the work whose result the user needs right away.',
    'Sending mail, rendering PDFs, calling slow services: put them on a job queue for a separate worker.',
    'A queue can retry on failure, a request cannot.',
    'fastcgi_finish_request() hides the latency from the user but still holds the worker.']}
});
