'use strict';
translateIncident('en', 'cmdi', {
  title:'Network diagnostics page runs unknown commands',
  brief:'The internal page /admin/ping.php is used to check connectivity to a host. Monitoring sees it running commands other than ping as well. Log from tools-01:',
  logAsk:'Click the log line that shows signs of an attack.',
  logOk:'Correct. The ; character ends the ping command and lets the shell run another command chosen by the sender. This is command injection.',
  codeAsk:'Click the line of code that creates the vulnerability.',
  codeOk:'Correct. Input is concatenated straight into a command string and handed to the shell, so characters such as ; && | $( ) all take effect.',
  near:{2:'Reading input is not the bug yet. Look at where that input ends up.',4:'This line escapes output correctly. The problem is the command that runs before it.'},
  patches:[
    {name:'Remove ; from the input',
     out:['Ping runs normally','The id command does not run','The cat command still runs, leaking the .env file','ping receives extra arguments, sends 100,000 packets and ties up a worker','Ping runs normally'],
     verdict:'The shell has many ways to chain commands besides ; such as && | and $( ). Filtering character by character always misses something.'},
    {name:'Validate the hostname format and use escapeshellarg()',
     out:['Ping runs normally','400 Bad Request','400 Bad Request','400 Bad Request','Ping runs normally'],
     verdict:'The allowlist accepts only hostname characters and does not allow a leading -. escapeshellarg() wraps the value into exactly one argument, so the shell no longer interprets it.'},
    {name:'Wrap the whole command with escapeshellcmd()',
     out:['Ping runs normally','The ; is neutralized','The && is neutralized','ping receives extra arguments, sends 100,000 packets and ties up a worker','Ping runs normally'],
     verdict:'escapeshellcmd() blocks command chaining but does not prevent injecting extra arguments into the ping command itself. Each value needs its own escapeshellarg().'}],
  replay:['GET /admin/ping.php?host=db-01.internal','GET /admin/ping.php?host=8.8.8.8;id','GET /admin/ping.php?host=8.8.8.8 && cat /var/app/.env','GET /admin/ping.php?host=-c 100000 8.8.8.8','GET /admin/ping.php?host=web-02.internal'],
  lesson:{title:'Command injection',points:[
    'Cause: concatenating input into a command string and handing it to the shell.',
    'Prefer built-in PHP functions over shell commands where possible.',
    'If you must call the shell: validate input against an allowlist and use escapeshellarg() for each argument.',
    'escapeshellcmd() does not block injection of extra arguments.']}
});
