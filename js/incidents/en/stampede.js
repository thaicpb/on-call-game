'use strict';
translateIncident('en', 'stampede', {
  title:'DB overloads exactly once every 5 minutes',
  brief:'Every 5 minutes the DB CPU spikes to 100% for a few seconds and then returns to normal. Log from api-02:',
  logAsk:'Click a line that shows many requests redoing the same heavy work.',
  logOk:'Correct. When the cache expires, every request arriving in the following 6 seconds recomputes the same result on its own. This is a cache stampede.',
  logHint:{1:'A cache entry expiring is normal. Look at what happens right after.',2:'One request rebuilding the cache is by design. The problem is how many requests do it at the same time.'},
  codeAsk:'Click a line that makes every request that hits an empty cache recompute on its own.',
  codeOk:'Correct. Nothing prevents many requests from seeing an empty cache at the same time and all running that 6-second query.',
  near:{5:'The 300-second TTL explains why the incident repeats every 5 minutes, but not why 180 requests recompute together.',2:'Reading the cache is correct. Look at what happens when the cache is empty.'},
  patches:[
    {name:'Raise the TTL to 1 hour',
     out:['200 requests recompute together, now once an hour','100%','6,300 ms','Updates lag by up to 1 hour'],
     verdict:'The incident happens less often, but each occurrence is as heavy as before, and the data shown is much staler.'},
    {name:'Lock so only one request recomputes, the others use the stale copy',
     out:['1 request recomputes, 199 requests get the stale copy','18%','4 ms','Updated every 5 minutes'],
     verdict:'add() succeeds for exactly one request, so only that request runs the heavy query. The remaining requests return the stale copy immediately instead of waiting or recomputing.'},
    {name:'Wait 1 second and re-read the cache before computing',
     out:['200 requests recompute together, just 1 second later','100%','7,300 ms','Updated every 5 minutes'],
     verdict:'The query takes 6 seconds, so after 1 second the cache is still empty. Every request waits and then recomputes anyway.'}],
  replay:['200 requests arrive right when the cache expires','DB CPU when the cache expires','p95 in the 10 seconds around the expiry','Freshness of the top products data'],
  lesson:{title:'Cache stampede',points:[
    'When an expensive key expires, every incoming request sees an empty cache at the same time.',
    'Use a lock so only one request recomputes.',
    'The other requests return the stale copy instead of waiting.',
    'Raising the TTL only makes the incident less frequent, not lighter.']}
});
