'use strict';
translateIncident('en', 'mass', {
  title:'Regular account escalates itself to admin',
  brief:'A regular account has just accessed the admin page. Log from api-02:',
  logAsk:'Click the log line that shows an abnormal request.',
  logOk:'Correct. The profile update API also accepts fields that users are not allowed to change themselves, such as role and credit. This is mass assignment.',
  logHint:{4:'"Admin" is only a display name here. Look at which fields are sent, not their values.',2:'This is the consequence: user 1337 got into the admin page. Find the request that gave them that privilege.'},
  codeAsk:'Click a line in the code that decides which columns get updated.',
  codeOk:'Correct. The loop takes every key in the body as a column name. The client decides which columns are written, and the column names are also concatenated straight into the SQL statement.',
  near:{3:'Checking that the body is an array is correct, but it says nothing about which keys are allowed.',8:'The UPDATE statement only assembles what the loop above has selected.'},
  patches:[
    {name:'Strip sensitive columns from the data',
     out:['200, updated','role is ignored','200, credit becomes 999,999','200, updated'],
     verdict:'A blocklist has to know every sensitive column in advance, including ones added later. This one misses credit.'},
    {name:'Accept only real columns of the users table',
     out:['200, updated','200, role becomes admin','200, credit becomes 999,999','200, updated'],
     verdict:'role and credit are both real columns. This stops made-up column names but does not answer "may the user edit this column themselves".'},
    {name:'Accept only the name and phone columns',
     out:['200, updated','Only name is updated','Only name is updated','200, updated'],
     verdict:'The server decides which columns may be edited. Columns added later are not writable through this API by default.'}],
  replay:['user=2001 {"name":"An","phone":"0901234567"}','user=1337 {"name":"x","role":"admin"}','user=1337 {"name":"x","credit":999999}','user=2001 {"phone":"0907654321"}'],
  lesson:{title:'Mass assignment',points:[
    'Cause: passing client-supplied data as is into a DB write statement.',
    'Use an allowlist: explicitly list the fields users may change themselves.',
    'A blocklist falls short as soon as the table gets a new column.',
    'Column names in SQL never come from input.']}
});
