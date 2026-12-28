'use strict';
translateIncident('en', 'traversal', {
  title:'Config file downloaded from outside',
  brief:'Monitoring reports requests downloading files located outside the uploads directory. Log from file-01:',
  logAsk:'Click the log line that shows signs of an attack.',
  logHint:{4:'The two dots are in the middle of the file name with no / after them, so they do not leave the folder.'},
  logOk:'Correct. The ../ sequence in the file parameter takes the path out of the uploads directory. This is path traversal.',
  codeAsk:'Click the line of code that creates the vulnerability.',
  codeOk:'Correct. The user-supplied file name is concatenated straight into the path, without checking whether the final result is still inside the uploads directory.',
  near:{2:'Reading input is not the bug yet. Look at where that input gets concatenated.',4:'is_file() only checks that the file exists. /etc/passwd exists too.',6:'readfile() only reads the path that was already built above.'},
  patches:[
    {name:'Remove ../ from the file name',
     out:['200, file downloaded','404 Not Found','200, leaks /etc/passwd','404 Not Found','200, file downloaded'],
     verdict:'str_replace() makes a single pass. "....//" loses the "../" in its middle and becomes "../" again, so the payload still works.'},
    {name:'Normalize the path with realpath()',
     out:['200, file downloaded','200, leaks /etc/passwd','404 Not Found','200, leaks the salary file in private','200, file downloaded'],
     verdict:'realpath() only turns the path into an absolute one. Without comparing it to the uploads folder, /etc/passwd is still a valid path.'},
    {name:'Check the real path against uploads',
     out:['200, file downloaded','404 Not Found','404 Not Found','404 Not Found','200, file downloaded'],
     verdict:'realpath() resolves every ../ before the prefix is compared, so no spelling can escape the uploads folder.'}],
  replay:['GET /download.php?file=report-2026-11.pdf','GET /download.php?file=../../../../etc/passwd','GET /download.php?file=....//....//....//....//etc/passwd','GET /download.php?file=../private/salary-2026.pdf','GET /download.php?file=invoice-881.pdf'],
  lesson:{title:'Path traversal',points:[
    'Cause: concatenating input into a file path without checking the final path.',
    'Normalize with realpath() and then compare the prefix against the allowed base directory.',
    'Filtering the "../" string is easy to bypass with nesting or encoding.',
    'Even better: look files up by id in the DB and do not accept file names from users.']}
});
