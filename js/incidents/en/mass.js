'use strict';
translateIncident('en', 'mass', {
  title:'Regular account escalates itself to admin',
  brief:'A regular account has just accessed the admin page. Log from api-02:',
  logAsk:'Click the log line that shows an abnormal request.',
  logOk:'Correct. The profile update API also accepts fields that users are not allowed to change themselves, such as role and credit. This is mass assignment.',
  logHint:{2:'This is the consequence: user 1337 got into the admin page. Find the request that gave them that privilege.'},
  codeAsk:'Click a line in the code that decides which columns get updated.',
  codeOk:'Correct. The loop takes every key in the body as a column name. The client decides which columns are written, and the column names are also concatenated straight into the SQL statement.',
  near:{3:'Checking that the body is an array is correct, but it says nothing about which keys are allowed.',8:'The UPDATE statement only assembles what the loop above has selected.'},
  patches:[
    {name:'Remove the role key before updating',
     out:['200, updated','role ignored','200, credit becomes 999,999','200, updated'],
     verdict:'A blocklist has to know every sensitive column in advance, including columns added later. Here the credit column can still be written.'},
    {name:'Accept only columns in an allowlist',
     out:['200, updated','Only name is updated, role ignored','Only name is updated, credit ignored','200, updated'],
     verdict:'The server decides which columns can be changed. Columns added to the table later are not writable through this API by default, and column names in the SQL are now only fixed values.'},
    {name:'Accept only string values',
     out:['200, updated','200, role becomes admin','400 Bad Request','200, updated'],
     verdict:'A type check does not answer the question "is this person allowed to change this column". "admin" is still a valid string.'}],
  replay:['user=2001 {"name":"An","phone":"0901234567"}','user=1337 {"name":"x","role":"admin"}','user=1337 {"name":"x","credit":999999}','user=2001 {"phone":"0907654321"}'],
  lesson:{title:'Mass assignment',points:[
    'Cause: passing client-supplied data as is into a DB write statement.',
    'Use an allowlist: explicitly list the fields users may change themselves.',
    'A blocklist falls short as soon as the table gets a new column.',
    'Column names in SQL never come from input.']}
});
