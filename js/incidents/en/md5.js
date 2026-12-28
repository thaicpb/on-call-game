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
    {name:'Use SHA-256 with a per-user salt',
     out:['Login works','Login works','Billions of guesses per second, and the old MD5 hashes remain','Different'],
     verdict:'A per-user salt makes hashes differ, but SHA-256 is still a fast function, so GPUs crack it efficiently. The old MD5 hashes are never replaced either.'},
    {name:'Use password_hash() and replace old hashes gradually',
     out:['Login works, hash upgraded to bcrypt','Login works','Not feasible against bcrypt, slow by design','Different'],
     verdict:'bcrypt is slow by design and generates a salt per password. Existing users can still log in, and their MD5 hash is replaced at the next login.'},
    {name:'Use password_hash() for registration and login',
     out:['Login fails, password_verify() cannot read an MD5 hash','Login works','The old MD5 hashes stay in the DB and get cracked','Different'],
     verdict:'The algorithm is right but there is no migration path. Every existing user is locked out and their MD5 hashes are never replaced.'}],
  replay:['Existing user (MD5 hash in the DB) logs in with the correct password','New user registers and then logs in','Attacker cracks passwords from the DB copy with a GPU','Do two users with the same password get different hashes?'],
  lesson:{title:'Password storage',points:[
    'MD5 and SHA-1 are designed to be fast to compute, so they are not suitable for passwords.',
    'Use password_hash() and password_verify(): a slow algorithm with a random salt per hash.',
    'Changing the algorithm requires a migration path for old hashes, for example upgrading at login.',
    'After a DB leak: force password changes and revoke open sessions.']}
});
