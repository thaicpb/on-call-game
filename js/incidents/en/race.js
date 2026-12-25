'use strict';
translateIncident('en', 'race', {
  title:'Single-use discount code used twice',
  brief:'Accounting found that a single-use credit top-up code added money twice to the same account. Log from shop-01:',
  logAsk:'Click a line showing that the code was processed a second time.',
  logOk:'Correct. Two requests arrived 1 millisecond apart. Both checked while the code was still used=0, so both were credited. This is a race condition.',
  logHint:{1:'This line is normal on its own. Look at the line right after it.',3:'The first credit is legitimate. Look at the line right after it.'},
  codeAsk:'Click one of the two lines that form the non-atomic "check then write" pair.',
  codeOk:'Correct. There is a gap between checking used and writing used = 1. A second request that slips into that gap sees the code as still unused.',
  near:{6:'Adding credit is the right action. The problem is that it runs based on a check that may already be stale.',2:'This SELECT is not syntactically wrong. Think about whether another request can slip in between the read and the write.'},
  patches:[
    {name:'Check one more time right before adding credit',
     out:['200, credits 500,000','Both requests are credited','Both requests are credited','409 Conflict'],
     verdict:'Checking twice only narrows the gap, it does not remove it. Two requests can still both read used=0.'},
    {name:'Conditional UPDATE and rowCount() check inside a transaction',
     out:['200, credits 500,000','One request succeeds, the other gets 409','One request succeeds, the other gets 409','409 Conflict'],
     verdict:'The check and the write are in the same UPDATE statement, so the DB guarantees that only one request can change used from 0 to 1. The transaction makes marking the code and adding credit succeed or roll back together.'},
    {name:'Lock with flock() on a local file',
     code:`$lock = fopen('/tmp/coupon.lock', 'c');
flock($lock, LOCK_EX);
// ... check and add credit as before ...
flock($lock, LOCK_UN);`,
     out:['200, credits 500,000','One request succeeds, the other gets 409','Both requests are credited','409 Conflict'],
     verdict:'A lock file only works within one machine. The system runs several web servers behind a load balancer, and two requests that land on different machines cannot lock each other out.'}],
  replay:['One request uses code TET50 for the first time','Two concurrent requests with the same code VIP1, hitting the same web server','Two concurrent requests with the same code VIP1, hitting two different web servers','Reusing code TET50, which was already used'],
  lesson:{title:'Race condition (check then write)',points:[
    'Checking with SELECT and then running UPDATE is two steps, and another request can slip in between.',
    'Put the condition into the UPDATE statement itself and check rowCount().',
    'Use a transaction so related changes succeed or roll back together.',
    'Application-level locks (files, in-memory variables) do not work when running on multiple machines.']}
});
