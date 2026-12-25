'use strict';
translateIncident('en', 'upload', {
  title:'System commands running from the uploads directory',
  brief:'Monitoring detected the web process running shell commands. Log from cdn-01:',
  logAsk:'Click a log line that shows signs of an attack.',
  logOk:'Correct. A .php file was uploaded under the guise of a PNG image and then requested by URL to run commands on the server.',
  codeAsk:'Click a line of code that trusts data sent by the client.',
  codeOk:'Correct. Two places trust the client: $f[\'type\'] is a header declared by the browser itself, and $f[\'name\'] is used as is for the file name, so the .php extension is kept.',
  near:{3:'Checking the upload error code is correct. Look at the other fields of $_FILES.',6:'move_uploaded_file() only writes to the path that was built on the line above.'},
  patches:[
    {name:'Check that the file name contains .png',
     out:['200, saved successfully','415, rejected','200, shell.png.php is saved and executable','415, rejected','415, legitimate image rejected'],
     verdict:'"shell.png.php" contains ".png" but its real extension is still .php. Meanwhile the uppercase file "photo.PNG" is wrongly rejected.'},
    {name:'Check the content with finfo and generate the file name',
     out:['200, saved with a random .png name','415, content is not PNG','415, content is not PNG','415, content is not PNG','200, saved with a random .png name'],
     verdict:'The file type is determined from the actual content, and the file name is chosen by the server. Even a PNG file with embedded PHP code is saved with a .png extension, so it cannot run.'},
    {name:'Block the .php extension',
     out:['200, saved successfully','415, rejected','415, rejected','200, shell.phtml is saved and executable','200, saved successfully'],
     verdict:'This server also runs .phtml files as PHP. A blocklist always misses some case, so use an allowlist.'}],
  replay:['Upload avatar.png (real PNG image)','Upload shell.php, declaring type=image/png','Upload shell.png.php, declaring type=image/png','Upload shell.phtml, declaring type=image/png','Upload photo.PNG (real PNG image)'],
  lesson:{title:'Unrestricted file upload',points:[
    'Every field in $_FILES except tmp_name is declared by the client and must not be used for decisions.',
    'Determine the file type from the content (finfo) and check it against an allowlist.',
    'The server chooses the file name and extension. Do not use the original name.',
    'Additional layer: disable PHP execution in the uploads directory or store files outside the web root.']}
});
