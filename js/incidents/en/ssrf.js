'use strict';
translateIncident('en', 'ssrf', {
  title:'Link preview feature calls into the internal network',
  brief:'The link preview feature fetches the content of a URL entered by the user. The firewall recorded proxy-01 calling internal addresses. Log from proxy-01:',
  logAsk:'Click a log line that shows signs of an attack.',
  logOk:'Correct. The server is made to fetch data from places only it can reach: the cloud metadata service, Redis on localhost and local files. This is SSRF.',
  codeAsk:'Click the line of code that creates the vulnerability.',
  codeOk:'Correct. The server fetches any URL the user provides, with any scheme and any destination, including the internal network.',
  near:{3:'FILTER_VALIDATE_URL only checks syntax. http://169.254.169.254/ is a syntactically valid URL.',2:'Reading input is not the bug yet. Look at what the server does with that URL.'},
  patches:[
    {name:'Block the strings 169.254 and localhost',
     out:['200, title fetched','403 Forbidden','200, reaches internal Redis','200, leaks /etc/passwd','200, reaches the internal admin page'],
     verdict:'The same destination can be written in many ways: 127.0.0.1, the file:// scheme, or a domain whose DNS points to an internal IP.'},
    {name:'Allow only http/https and block internal IPs after resolution',
     out:['200, title fetched','403 Forbidden','403 Forbidden','400 Bad Request','403 Forbidden'],
     verdict:'The decision is based on the real IP address after resolution, not on the URL string. A real deployment also needs to disable automatic redirects and connect to the exact IP that was checked.'},
    {name:'Allow only URLs starting with https://',
     out:['200, title fetched','400 Bad Request','400 Bad Request','400 Bad Request','200, reaches the internal admin page'],
     verdict:'The https scheme says nothing about the destination. An attacker\'s domain can still point to an IP inside the internal network.'}],
  replay:['url=https://news.example/article-12','url=http://169.254.169.254/latest/meta-data/','url=http://127.0.0.1:6379/','url=file:///etc/passwd','url=https://internal.attacker.example/admin (DNS points to 10.0.0.5)'],
  lesson:{title:'SSRF (Server-side request forgery)',points:[
    'The server sits inside the internal network, so it can reach places users cannot.',
    'Allow only the http and https schemes.',
    'Resolve the domain name, then block internal, loopback and link-local IP ranges.',
    'Disable automatic redirects, because an external page can redirect to an internal address.']}
});
