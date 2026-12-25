'use strict';
translateIncident('en', 'idor', {
  title:'Customer invoices downloaded by someone else',
  brief:'A customer reports that their invoice has appeared on a forum. Log from api-01:',
  logAsk:'Click a log line that shows abnormal behavior.',
  logOk:'Correct. User 1337 walks through invoice ids sequentially and gets 200 for every one, including invoice 5002, which belongs to user 2001.',
  codeAsk:'Click the line of code that allows reading someone else\'s invoice.',
  codeOk:'Correct. The query filters only by invoice id and does not check whether the invoice belongs to the logged-in user.',
  near:{4:'This line checks whether the user is logged in (authentication), and it does that correctly. What is missing is an ownership check.',5:'The int cast here is correct. The question is who that invoice belongs to.',7:'This line only executes the query. Look at its WHERE clause.'},
  patches:[
    {name:'Enforce ownership in the query',
     out:['200, own invoice','404 Not Found','404 Not Found','200, own invoice'],
     verdict:'Access is checked on the server, based on the user_id taken from the session. Returning 404 avoids revealing which ids exist.'},
    {name:'Encode the id with base64 to make it harder to guess',
     out:['200','200, leaks user 2001\'s invoice','200, leaks someone else\'s invoice','200'],
     verdict:'base64 is a display encoding that anyone can produce. Hiding the id is no substitute for an authorization check.'},
    {name:'Compare user_id in the URL with the session',
     out:['403, the current client does not send user_id','200, the attacker sends their own user_id=1337','200, leaks someone else\'s invoice','403, the current client does not send user_id'],
     verdict:'A parameter sent by the client does not prove ownership of the invoice. This patch fails to block the attack and also breaks the client currently in use.'}],
  replay:['user=2001 GET /api/invoice.php?id=5002 (invoice of 2001)','user=1337 GET /api/invoice.php?id=5002 (invoice of 2001)','user=1337 GET /api/invoice.php?id=5003','user=1337 GET /api/invoice.php?id=5001 (invoice of 1337)'],
  lesson:{title:'IDOR (Insecure Direct Object Reference)',points:[
    'Being logged in (authentication) does not mean being allowed (authorization).',
    'Every query by id must include an ownership condition, taken from the session on the server.',
    'Do not trust client-supplied parameters to decide permissions.',
    'Hard-to-guess ids (UUID) are only a secondary layer, not an access control.']}
});
