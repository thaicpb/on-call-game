'use strict';
translateIncident('en', 'csrf', {
  title:'Account emails changed en masse',
  brief:'Many customers report that their account email was changed even though they did nothing except click a gift link. Log from web-03:',
  logAsk:'Click the log line showing an email change request that did not come from our own page.',
  logOk:'Correct. The request was sent from an external page but still carries the victim\'s login session, because the browser attaches the cookie automatically. This is CSRF.',
  logHint:{4:'A missing Referer proves nothing: many browsers do not send it. Look for a request that clearly came from another site.',3:'This is the attacker\'s next step after the email has already been changed. Find the request that changed the email.'},
  codeAsk:'Click the line that makes the change without verifying that the request came from the site\'s own form.',
  codeOk:'Correct. Data is written based on the session cookie alone. Nothing proves that the user deliberately submitted this form from our own page.',
  near:{3:'The login session here is valid, because the browser automatically sends the cookie with requests from other pages. So which check is still missing before the data is written?',4:'An external page can also auto-submit a POST form, so checking the method is not enough.',5:'Validating the email format is correct, but the attacker\'s email is valid too.'},
  patches:[
    {name:'Accept only a Referer from shop.example',
     out:['302, email changed','403 Forbidden','403 Forbidden','403, a legitimate user is blocked'],
     verdict:'The host comparison is written correctly, so the attacks are blocked. But browsers and proxies may drop the Referer header, and real users get locked out.'},
    {name:'Compare csrf_token with the session',
     out:['302, email changed','403 Forbidden','403 Forbidden','302, email changed'],
     verdict:'Another site cannot read the token inside your form, so it cannot build a valid request. This does not depend on the Referer.'},
    {name:'Require the form to send a csrf_token',
     out:['302, email changed','302, a made-up 64-character token passes, email changed','302, a made-up 64-character token passes, email changed','302, email changed'],
     verdict:'This only checks that the token has the right shape, not that it matches the one issued to the session. Any made-up 64-character string passes.'}],
  replay:['User submits the form on https://shop.example/account','Form auto-submitted from https://free-gift.evil.example/','Form auto-submitted from https://shop.example.evil.example/','User submits the form, browser sends no Referer header'],
  lesson:{title:'CSRF (Cross-site request forgery)',points:[
    'The browser automatically sends cookies with every request to the site, including requests created by other pages.',
    'Every state-changing request needs a random token bound to the session, compared with hash_equals().',
    'Referer checks are easy to get wrong and easily block real users by mistake.',
    'Additional layer: set the session cookie with SameSite=Lax or Strict.']}
});
