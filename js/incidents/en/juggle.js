'use strict';
translateIncident('en', 'juggle', {
  title:'Password reset works without the correct token',
  brief:'The admin account\'s password was just changed through the password reset API, even though nobody received the email containing the token. Log from auth-02:',
  logAsk:'Click the log line that shows an abnormal request.',
  logOk:'Correct. The tokens sent are true and 0 rather than strings, yet they were still accepted. This is PHP\'s loose comparison bug (type juggling).',
  logHint:{2:'This is the consequence: the attacker logs in with the password they just set. Find the request that changed the password.'},
  codeAsk:'Click the line of code that compares the token.',
  codeOk:'Correct. The == operator coerces types before comparing. In PHP 7.4, true == "any non-empty string" is true, and 0 == "abc" is true as well.',
  near:{2:'json_decode() preserves JSON data types, so the token can be true, a number or an array. Which line uses the token without checking its type?',6:'This line only runs when the comparison above returns true.'},
  patches:[
    {name:'Reject empty values, then still compare with ==',
     out:['200, password changed successfully','200, password was changed','Rejected','Rejected','Rejected'],
     verdict:'The value 0 and the empty array are rejected, but true still gets through and true == "token string" is still true.'},
    {name:'Check for a string type, then compare with hash_equals()',
     out:['200, password changed successfully','403 Forbidden','403 Forbidden','403 Forbidden','403 Forbidden'],
     verdict:'Only strings are compared, and hash_equals() compares byte by byte, with no type coercion and no information leak through execution time.'},
    {name:'Compare with strcmp()',
     out:['200, password changed successfully','Rejected','Rejected','200, password was changed','Rejected'],
     verdict:'When given an array, strcmp() in PHP 7.4 emits a Warning and returns null. null == 0 is true, so an array token gets through.'}],
  replay:['{"token":"9f2c1e7a..."} (the correct token from the email)','{"token":true}','{"token":0}','{"token":[]}','{"token":"wrong-token"}'],
  lesson:{title:'Type juggling (loose comparison in PHP)',points:[
    'The == operator coerces types before comparing. In PHP 7.4, 0 == "abc" and true == "abc" are both true.',
    'Data from JSON can be a bool, a number or an array. Check the type before using it.',
    'Compare secret values with hash_equals(), and use === in other cases.',
    'strcmp() with an array returns null, and null == 0 is true.']}
});
