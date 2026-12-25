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
    {name:'Remove invoice sending entirely',
     out:['40 ms','1/20','Nobody receives an invoice','There is no invoice to resend'],
     verdict:'The request is fast because a feature has been deleted. Customers still need to receive their invoice.'},
    {name:'Put invoice sending on a job queue for a worker to process',
     out:['45 ms (before: 8,240 ms)','1/20','Received after a few seconds','The job is retried, no invoice is lost'],
     verdict:'The request only writes one row to the jobs table. A separate worker process renders the PDF and sends the mail, and can retry on failure.'},
    {name:'Send the response first with fastcgi_finish_request(), then send the invoice',
     out:['45 ms','20/20, each worker is still busy for 8 seconds after responding','Received','A failed mail is lost, there is no retry mechanism'],
     verdict:'The customer no longer waits, but a PHP-FPM worker is still held for 8 seconds per order. At 10 orders/second the workers run out, and failed mails are not resent.'}],
  replay:['Time the customer waits after clicking Place Order','Busy PHP-FPM workers at 10 orders/second','Customer receives the invoice email','Mail server fails temporarily for 1 minute'],
  lesson:{title:'Heavy work running inside the request',points:[
    'A request should only do the work whose result the user needs right away.',
    'Sending mail, rendering PDFs, calling slow services: put them on a job queue for a separate worker.',
    'A queue can retry on failure, a request cannot.',
    'fastcgi_finish_request() hides the latency from the user but still holds the worker.']}
});
