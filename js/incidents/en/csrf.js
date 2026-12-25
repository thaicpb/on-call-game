'use strict';
translateIncident('en', 'csrf', {
  title:'Account emails changed en masse',
  brief:'Many customers report that their account email was changed even though they did nothing except click a gift link. Log from web-03:',
  logAsk:'Click the log line showing an email change request that did not come from our own page.',
  logOk:'Correct. The request was sent from an external page but still carries the victim\'s login session, because the browser attaches the cookie automatically. This is CSRF.',
  logHint:{3:'This is the attacker\'s next step after the email has already been changed. Find the request that changed the email.'},
  codeAsk:'Click the line that makes the change without verifying that the request came from the site\'s own form.',
  codeOk:'Correct. Data is written based on the session cookie alone. Nothing proves that the user deliberately submitted this form from our own page.',
  near:{3:'The login session here is valid, because the browser automatically sends the cookie with requests from other pages. So which check is still missing before the data is written?',4:'An external page can also auto-submit a POST form, so checking the method is not enough.',5:'Validating the email format is correct, but the attacker\'s email is valid too.'},
  patches:[
    {name:'Check that the Referer header contains the domain',
     out:['302, email changed successfully','403 Forbidden','302, email was changed','403, legitimate user blocked'],
     verdict:'The domain shop.example.evil.example also contains the string "shop.example". On top of that, users whose browsers do not send Referer are wrongly blocked.'},
    {name:'Session-bound CSRF token, compared with hash_equals()',
     code:`// When rendering the form: create the token once per session
// $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
$expected = $_SESSION['csrf_token'] ?? '';
$token = $_POST['csrf_token'] ?? '';
if ($expected === '' || !is_string($token)
    || !hash_equals($expected, $token)) {
    http_response_code(403);
    exit;
}`,
     out:['302, email changed successfully','403 Forbidden','403 Forbidden','302, email changed successfully'],
     verdict:'An external page cannot read the token inside our page\'s form, so it cannot build a valid request. This approach does not depend on Referer.'},
    {name:'Add a hidden confirm=yes field to the form',
     out:['302, email changed successfully','302, email was changed','302, email was changed','302, email changed successfully'],
     verdict:'A fixed value can be copied by anyone who views the form source. The token must be random and bound to each session.'}],
  replay:['User submits the form on https://shop.example/account','Form auto-submitted from https://free-gift.evil.example/','Form auto-submitted from https://shop.example.evil.example/','User submits the form, browser sends no Referer header'],
  lesson:{title:'CSRF (Cross-site request forgery)',points:[
    'The browser automatically sends cookies with every request to the site, including requests created by other pages.',
    'Every state-changing request needs a random token bound to the session, compared with hash_equals().',
    'Referer checks are easy to get wrong and easily block real users by mistake.',
    'Additional layer: set the session cookie with SameSite=Lax or Strict.']}
});
