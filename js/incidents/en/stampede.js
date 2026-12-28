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
    {name:'Lock, and the other requests wait for the result',
     out:['1 request recomputes, 199 wait','18%','6,300 ms, 199 requests wait and hold every worker','Refreshed every 5 minutes'],
     verdict:'The DB is protected, but 199 requests still wait 6 seconds and hold workers, so users see the page hang just as before.'},
    {name:'Lock, and the other requests use the old copy',
     out:['1 request recomputes, 199 get the old copy','18%','4 ms','Refreshed every 5 minutes'],
     verdict:'add() succeeds for exactly one request, so only one heavy query runs. The others return the old copy at once instead of waiting.'},
    {name:'Add a random amount to the TTL',
     out:['200 requests recompute, just at a different time','100%','6,300 ms','Refreshed every 5 to 6 minutes'],
     verdict:'A random TTL keeps many different keys from expiring together. Here there is only one key, so when it expires every request still recomputes it.'}],
  replay:['200 requests arrive right when the cache expires','DB CPU when the cache expires','p95 in the 10 seconds around the expiry','Freshness of the top products data'],
  lesson:{title:'Cache stampede',points:[
    'When an expensive key expires, every incoming request sees an empty cache at the same time.',
    'Use a lock so only one request recomputes.',
    'The other requests return the stale copy instead of waiting.',
    'Raising the TTL only makes the incident less frequent, not lighter.']}
});
