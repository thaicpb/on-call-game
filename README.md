# On-Call: Night Shift

**English** | [Tiếng Việt](README.vi.md) | [日本語](README.ja.md)

**Play it in your browser: https://thaicpb.github.io/on-call-game/**

A 3D browser game for learning web security and PHP bug fixing by playing.

You are the engineer on call in a server room at night. When a machine flashes red, you walk over, read the log to spot what is abnormal, point out the faulty line of code, choose a patch, then watch the replayed traffic to see whether the patch blocks the attack without breaking the feature. Resolving an incident earns XP and credits.

The game has three modes:

- **Security** (13 incidents): SQL injection, XSS, IDOR, CSRF, path traversal, malicious file upload, command injection, SSRF, mass assignment, race condition, type juggling, and a few bugs specific to PHP 7.4.
- **Performance** (8 incidents): N+1 queries, missing index, running out of memory, session locking, external calls without a timeout, heavy work inside the request, cache stampede, and deep OFFSET pagination.
- **Overload** (4 scenarios): a real-time load simulation. You watch a monitoring dashboard (traffic, CPU, busy workers, error rate) and choose among actions such as adding web nodes, enabling a cache, rate limiting, a circuit breaker, rolling back a deploy, or killing a slow query. Each action has a cost and a delay, and the score is the share of requests served.

The game has two settings, chosen on the opening screen: a **server room** at night, where you walk to the machine that raises the alert, and a daytime **office**, where you sit at your desk, join an incident call with teammates and share your screen while they comment on each step.

**Time pressure** is an option you can turn on for any mode. Each incident gets a countdown, customer complaints and phone calls pile up at the support desks, and the alarm grows louder as time runs out. If the timer hits zero, the system goes down and you have to restart the incident. Sound can be turned off.

The interface and incident content are available in three languages: Vietnamese, Japanese, and English. Choose one on the opening screen or with the Language button in the top bar.

## Screenshots

The screenshots show the Vietnamese interface.

The server room, with one machine raising an alert:

![Server room with machine web-01 raising an alert](docs/phong-server.jpg)

Investigating the log to find the attack request:

![Incident window at the log investigation step](docs/dieu-tra-log.jpg)

Replaying traffic after deploying a patch that is not enough:

![Traffic replay with one attack request still getting through](docs/phat-lai-traffic.jpg)

## Running

The game is published with GitHub Pages at https://thaicpb.github.io/on-call-game/. To run it locally:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/ in a browser. A network connection is needed to load Three.js and the fonts.

Move with `W` `A` `S` `D` or by clicking the floor, and press `E` to inspect the alerting machine.
