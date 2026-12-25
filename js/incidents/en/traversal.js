'use strict';
translateIncident('en', 'traversal', {
  title:'Config file downloaded from outside',
  brief:'Monitoring reports requests downloading files located outside the uploads directory. Log from file-01:',
  logAsk:'Click the log line that shows signs of an attack.',
  logOk:'Correct. The ../ sequence in the file parameter takes the path out of the uploads directory. This is path traversal.',
  codeAsk:'Click the line of code that creates the vulnerability.',
  codeOk:'Correct. The user-supplied file name is concatenated straight into the path, without checking whether the final result is still inside the uploads directory.',
  near:{2:'Reading input is not the bug yet. Look at where that input gets concatenated.',4:'is_file() only checks that the file exists. /etc/passwd exists too.',6:'readfile() only reads the path that was already built above.'},
  patches:[
    {name:'Remove the ../ sequence from the file name',
     out:['200, file downloaded','404 Not Found','200, leaks /etc/passwd','404 Not Found','200, file downloaded'],
     verdict:'str_replace() makes only one pass. Once the "../" in the middle of "....//" is removed, what remains is "../" again, so the payload still gets through.'},
    {name:'Normalize with realpath() and then check the base directory',
     out:['200, file downloaded','404 Not Found','404 Not Found','404 Not Found','200, file downloaded'],
     verdict:'realpath() resolves every ../ into an absolute path. With the prefix check done on that result, no spelling can escape the uploads directory.'},
    {name:'Allow only the .pdf extension',
     out:['200, file downloaded','403 Forbidden','403 Forbidden','200, leaks the payroll sheet in the private directory','200, file downloaded'],
     verdict:'Checking the file extension does not stop traversal into another directory. Every .pdf file on the server can still be downloaded.'}],
  replay:['GET /download.php?file=report-2026-11.pdf','GET /download.php?file=../../../../etc/passwd','GET /download.php?file=....//....//....//....//etc/passwd','GET /download.php?file=../private/salary-2026.pdf','GET /download.php?file=invoice-881.pdf'],
  lesson:{title:'Path traversal',points:[
    'Cause: concatenating input into a file path without checking the final path.',
    'Normalize with realpath() and then compare the prefix against the allowed base directory.',
    'Filtering the "../" string is easy to bypass with nesting or encoding.',
    'Even better: look files up by id in the DB and do not accept file names from users.']}
});
