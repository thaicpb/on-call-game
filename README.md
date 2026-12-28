# On-Call

**English** | [Tiếng Việt](README.vi.md) | [日本語](README.ja.md)

**Play it in your browser: https://thaicpb.github.io/on-call-game/**

A 3D browser game for learning web security, performance tuning and incident response by playing.

You are the engineer on call. When an alert fires, you investigate it, find the cause, apply a fix and watch the result. Resolving an incident earns XP and credits; wrong choices cost system stability.


Every exercise includes an animated request-flow diagram. Security and Performance replays follow each check before/after a patch; Overload follows live traffic, node counts, cache, DB and external-service state. You can replay the checks. Dots are illustrative samples, not an exact request count.

## Settings

Choose one on the opening screen. The incidents are the same in both.

- **Server room (night):** you walk between the racks to the machine that raises the alert and work on it there.
- **Office (day):** you sit at your desk with teammates around you. When your desk raises an alert you join an incident call, share your screen, and your teammates comment on each step. Their faces change with how it is going.

## Modes

Each mode is split into topics, and the exercises in a topic run from easy to hard. On the opening screen you can pick any exercise, filter by difficulty, or let the game continue with the next one.

- **Security** (13 incidents): read the log, point out the vulnerable line of PHP, choose a patch, then watch replayed traffic to see whether attacks are blocked and legitimate requests still work. Covers SQL injection, XSS, IDOR, CSRF, path traversal, malicious file upload, command injection, SSRF, mass assignment, race condition, type juggling, and a few bugs specific to PHP 7.4.
- **Performance** (8 incidents): the same four steps, with slow query logs and traces as evidence and before-and-after measurements as the result. Covers N+1 queries, missing index, running out of memory, session locking, external calls without a timeout, heavy work inside the request, cache stampede, and deep OFFSET pagination.
- **Overload** (8 scenarios): a real-time load simulation. You watch a monitoring dashboard (traffic, CPU, busy workers, error rate) and choose among actions such as adding web nodes, enabling a cache, rate limiting, a circuit breaker, rolling back a deploy, or killing a slow query. Each action has a cost and a delay. You pass when the system is stable at the end; the share of requests served decides how much XP you earn.

## Options

- **Time pressure:** each incident gets a countdown. Customer complaints pile up in a support chat, phones ring at the support desks, and the alarm grows louder as time runs out. If the system is still broken when time is up, it goes down and you restart that incident. Sound can be turned off.
- **Side panels:** the customer chat, the incident call panel and the support team view can each be turned on or off, on the opening screen, with the Side panels button in the top bar, or with the × on each panel. Turn them off to focus on the problem, or leave them on for the pressure and atmosphere.
- **Languages:** the interface and all incident content are available in Vietnamese, Japanese and English. Switch on the opening screen or with the Language button in the top bar.

## Screenshots

The screenshots show the Vietnamese interface.

Server room, with one machine raising an alert:

![Server room at night with machine web-01 raising an alert](docs/phong-server.jpg)

Replaying traffic after deploying a patch that is not enough:

![Traffic replay with one attack request still getting through](docs/phat-lai-traffic.jpg)

Office, with the on-call desk raising an alert:

![Daytime office with desk islands, the support team and the on-call desk raising an alert](docs/van-phong.jpg)

Overload mode in the office with time pressure on: the dashboard in the middle, the support chat on the left, the incident call and the support team on the right:

![Overload dashboard with the support chat, the incident call panel and the support team view](docs/hop-su-co.jpg)

## Running

The game is published with GitHub Pages at https://thaicpb.github.io/on-call-game/. To run it locally:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Open http://127.0.0.1:8765/ in a browser. A network connection is needed to load Three.js and the fonts.

## Controls

- Move with `W` `A` `S` `D`, the arrow keys, or by clicking the floor.
- Press `E` next to the alerting machine (server room) or your desk (office) to start working on the incident. In the office, the "Join the incident call" button walks you to your desk.
- `Esc` closes the incident window.

## Adding an exercise

Each exercise is one file in `js/incidents/`. Topics are listed in `js/topics.js`; difficulty is 1 (easy), 2 (medium) or 3 (hard). You need Node.js.

```bash
node tools/exercises.js new logleak auth 2
```

This creates `js/incidents/logleak.js` from a template and links it in `index.html`. Fill in every `TODO` (Vietnamese original, then English and Japanese), then check it:

```bash
node tools/exercises.js
```

The check reports missing fields, wrong answer indexes, missing translations, leftover `TODO`s and correct patches that stand out by length, and prints how many exercises each topic has per difficulty. The exercise appears in the opening screen on its own. For a new topic, add one line to `js/topics.js`.

Configure the diagram with `flow:{src:'user', dst:'db'}`. `src` is `user` or `cron`; `dst` is `db`, `file`, `shell`, `browser`, `net`, `partner`, `mail`, `session`, or `cache`. Set `stop:[i]` when the `legit` check at row `i` is expected to be rejected. Use `pattern:'fanout'` or `'race'` for concurrent requests. Run `node tools/check-flow.js` to check the flow models and load scenarios.

## Notes

- Nothing is executed for real. Patch results and measurements are written by hand for each choice, and the overload mode uses a simplified load model.
- The code samples target PHP 7.4.
- Progress is not saved between page loads; only the chosen language is remembered.
