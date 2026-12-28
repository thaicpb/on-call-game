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
    {name:'Put the check and write in a transaction',
     out:['200, 500,000 added','Both requests get the credit','Both requests get the credit','409 Conflict'],
     verdict:'A transaction does not lock rows on SELECT. Two transactions still both read used=0 and both add credit. This approach needs SELECT ... FOR UPDATE.'},
    {name:'Lock the section with flock()',
     out:['200, 500,000 added','One request succeeds, the other gets 409','Both requests get the credit','409 Conflict'],
     verdict:'A lock file only works within one machine. Two requests landing on different web servers do not block each other.'},
    {name:'Put the used = 0 condition in the UPDATE',
     out:['200, 500,000 added','One request succeeds, the other gets 409','One request succeeds, the other gets 409','409 Conflict'],
     verdict:'The check and the write are one UPDATE statement, so the DB guarantees that only one request can change used from 0 to 1.'}],
  replay:['One request uses code TET50 for the first time','Two concurrent requests with the same code VIP1, hitting the same web server','Two concurrent requests with the same code VIP1, hitting two different web servers','Reusing code TET50, which was already used'],
  lesson:{title:'Race condition (check then write)',points:[
    'Checking with SELECT and then running UPDATE is two steps, and another request can slip in between.',
    'Put the condition into the UPDATE statement itself and check rowCount().',
    'Use a transaction so related changes succeed or roll back together.',
    'Application-level locks (files, in-memory variables) do not work when running on multiple machines.']}
});
