'use strict';
translateIncident('en', 'md5', {
  title:'Unauthorized logins to multiple accounts',
  brief:'A copy of the users table leaked in an earlier incident. Now many accounts are being logged into from the same address. Log from auth-01:',
  logAsk:'Click an abnormal log line.',
  logOk:'Correct. One IP address logs in successfully on the first attempt to many accounts, which means the attacker already knows the passwords. The sample hash of 32 hex characters is unsalted MD5 (this is the MD5 of the word "password"), and a lookup in an existing table reveals it.',
  codeAsk:'Click a line of code that makes passwords easy to recover from the DB.',
  codeOk:'Correct. MD5 is very fast to compute and has no salt, so leaked hashes can be reverse looked up or cracked in bulk.',
  near:{4:'The INSERT uses a prepared statement, so there is no problem there. Look at the value stored in the password column.',8:'This SELECT is safe. The problem is the hash algorithm.'},
  patches:[
    {name:'Switch to SHA-1 with a fixed salt',
     out:['Cannot log in, the old hash no longer matches','Can log in','Cracked in bulk, SHA-1 is also very fast to compute','Identical, because the salt is shared'],
     verdict:'SHA-1 is still a fast hash function, and a fixed salt does not stop bulk cracking. The patch also locks out all existing users because there is no migration step.'},
    {name:'password_hash() and automatic upgrade of old hashes on login',
     out:['Can log in, the hash is upgraded to bcrypt','Can log in','Not feasible at scale, bcrypt is slow by design','Different, each hash has a random salt'],
     verdict:'password_hash() uses a deliberately slow algorithm and a random salt for each password. Existing users can still log in and MD5 hashes are replaced gradually.'},
    {name:'Keep MD5, require new passwords of at least 12 characters',
     code:`if (strlen($password) < 12) {
    throw new InvalidArgumentException('Password too short');
}
$hash = md5($password);`,
     out:['Can log in','Can log in','Old MD5 hashes are still cracked in bulk','Identical, because there is no salt'],
     verdict:'The length rule applies only to new passwords. All the MD5 hashes already in the DB are as weak as before.'}],
  replay:['Existing user (MD5 hash in the DB) logs in with the correct password','New user registers and then logs in','Attacker cracks passwords from the DB copy with a GPU','Do two users with the same password get different hashes?'],
  lesson:{title:'Password storage',points:[
    'MD5 and SHA-1 are designed to be fast to compute, so they are not suitable for passwords.',
    'Use password_hash() and password_verify(): a slow algorithm with a random salt per hash.',
    'Changing the algorithm requires a migration path for old hashes, for example upgrading at login.',
    'After a DB leak: force password changes and revoke open sessions.']}
});
