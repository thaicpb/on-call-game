'use strict';
translateIncident('en', 'sesslock', {
  title:'Dashboard widgets appear one at a time',
  brief:'The dashboard calls 3 APIs in parallel for 3 metric widgets, but users see the widgets appear one after another, taking 6 seconds to show them all. Log from web-02:',
  logAsk:'Click a line that shows a request had to wait before it could run.',
  logOk:'Correct. The three requests arrive at almost the same time but run one after another, because each request has to wait for the session lock of the same user.',
  logHint:{0:'The first request runs immediately. Find a request that starts at the same time but has to wait.',3:'The 2 seconds of the first request is real computation time.',4:'These 4 seconds include 2 seconds of waiting. Which line says what it is waiting for?',5:'These 6 seconds include 4 seconds of waiting. Which line says what it is waiting for?'},
  codeAsk:'Click the line that holds the session lock for the whole duration of the heavy work.',
  codeOk:'Correct. With file-based sessions, session_start() locks the session file until the script ends. Other requests from the same user have to wait for that lock.',
  near:{5:'This function really is slow, but 3 parallel requests should still finish after 2 seconds. What makes them queue up?',3:'The login check is necessary. Look at how the session is opened.'},
  patches:[
    {name:'Drop the session, read user_id from a URL parameter',
     out:['Run in parallel, 2 seconds per request','2.0 seconds','200, returns metrics for an arbitrary user_id','Changing user_id in the URL shows another user\'s metrics'],
     verdict:'The queueing is gone, but the API no longer checks login and anyone can view other users\' metrics. This trades a performance bug for a security vulnerability.'},
    {name:'Read the session and release the lock right away with read_and_close',
     out:['Run in parallel, 2 seconds per request','2.0 seconds (before: 6.0 seconds)','401 Unauthorized','Can only view their own metrics'],
     verdict:'This API only reads the session and never writes to it. Releasing the lock right after reading lets requests from the same user run in parallel.'},
    {name:'Raise PHP-FPM pm.max_children from 20 to 100',
     out:['Still run one after another, waiting for the session lock','6.0 seconds','401 Unauthorized','Can only view their own metrics'],
     verdict:'There is no shortage of workers. All three requests get a worker immediately, but two of them sit waiting for the session file lock.'}],
  replay:['3 metric widgets for the same user, called in parallel','Time until the dashboard is fully shown','A user who is not logged in calls the API','Scope of data a user can view'],
  lesson:{title:'Session lock in PHP',points:[
    'A file-based session is locked from session_start() until the script ends or session_write_close() is called.',
    'Parallel requests from the same user therefore run one after another.',
    'Requests that only read the session: use session_start([\'read_and_close\' => true]).',
    'Requests that write to the session: once the write is done, call session_write_close() before the heavy work.']}
});
