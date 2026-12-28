'use strict';
translateIncident('en', 'upload', {
  title:'System commands running from the uploads directory',
  brief:'Monitoring detected the web process running shell commands. Log from cdn-01:',
  logAsk:'Click a log line that shows signs of an attack.',
  logHint:{4:'The name contains php, but it ends in .png, so the server does not run it as PHP.'},
  logOk:'Correct. A .php file was uploaded under the guise of a PNG image and then requested by URL to run commands on the server.',
  codeAsk:'Click a line of code that trusts data sent by the client.',
  codeOk:'Correct. Two places trust the client: $f[\'type\'] is a header declared by the browser itself, and $f[\'name\'] is used as is for the file name, so the .php extension is kept.',
  near:{3:'Checking the upload error code is correct. Look at the other fields of $_FILES.',6:'move_uploaded_file() only writes to the path that was built on the line above.'},
  patches:[
    {name:'Check the content with getimagesize()',
     out:['200, saved','415, content is not PNG','200, a real image, but saved as .php and executable','415, content is not PNG','200, saved'],
     verdict:'The content really is PNG, but the sender still controls the file name. The server runs files by extension, so an image with embedded PHP executes.'},
    {name:'Reject extensions that run PHP',
     out:['200, saved','415, rejected','415, rejected','200, shell.phtml is saved and executable','200, saved'],
     verdict:'This server also runs .phtml as PHP. A blocklist always misses some case.'},
    {name:'Detect the type, let the server name the file',
     out:['200, saved under a random .png name','415, content is not PNG','200, saved as .png, so it cannot run','415, content is not PNG','200, saved under a random .png name'],
     verdict:'The type comes from the content, and the server chooses the name and extension. Even an image with embedded PHP is stored as .png.'}],
  replay:['Upload avatar.png (real PNG image)','Upload shell.php, declaring type=image/png','Upload shell.png.php: a real PNG image with PHP code embedded','Upload shell.phtml, declaring type=image/png','Upload photo.PNG (real PNG image)'],
  lesson:{title:'Unrestricted file upload',points:[
    'Every field in $_FILES except tmp_name is declared by the client and must not be used for decisions.',
    'Determine the file type from the content (finfo) and check it against an allowlist.',
    'The server chooses the file name and extension. Do not use the original name.',
    'Additional layer: disable PHP execution in the uploads directory or store files outside the web root.']}
});
