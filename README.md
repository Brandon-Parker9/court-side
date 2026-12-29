# VolleySimPro

A volleyball lineup manager, live scorer and match simulator. The whole app is one HTML file that runs in the browser, with no account, no server and no build step.

**Open the app: [hilal-safi.github.io](https://hilal-safi.github.io/) or [court-side.parkercloud.ca](https://court-side.parkercloud.ca/).** Both are the same app.

- Set a lineup for 4 to 10 players and see every rotation and sub before you play.
- Score a real match from the bench, one tap a point, with stats for every rotation and player.
- Simulate matches in 2D or 3D against the computer or your own second team.
- Find the lineup that wins most often, and share time on court evenly.
- Keep a games calendar with who's coming, and split the costs.
- Make even teams out of whoever turned up.
- Share any of it as a link that carries all the data inside it.

The app's own Help page (the **?** button) explains how to use it, and how to play volleyball. The rest of this file is about how it works.

## Contents

- [Run it](#run-it)
- [How the code is organized](#how-the-code-is-organized)
- [The app block](#the-app-block)
- [What is saved](#what-is-saved)
- [Rotations and subs](#rotations-and-subs)
- [How a rally is decided](#how-a-rally-is-decided)
- [From a rally to movement](#from-a-rally-to-movement)
- [The match clock](#the-match-clock)
- [The 3D court](#the-3d-court)
- [The 2D courts](#the-2d-courts)
- [The Help animations](#the-help-animations)
- [Live scoring](#live-scoring)
- [Time on court](#time-on-court)
- [The lineup finder](#the-lineup-finder)
- [Even teams](#even-teams)
- [Links that carry their own data](#links-that-carry-their-own-data)
- [Calendar and costs](#calendar-and-costs)
- [Working offline](#working-offline)
- [Use the engine without the page](#use-the-engine-without-the-page)
- [The self-test](#the-self-test)
- [Where to change things](#where-to-change-things)
- [Publishing](#publishing)

## Run it

Download `index.html` and open it in a browser. That's all.

The fonts and [Three.js](https://threejs.org) (for the 3D court) load from the internet. Without a connection the app uses the device's own fonts and the 2D court.

`sw.js` is optional. See [Working offline](#working-offline).

## How the code is organized

`index.html` holds the styles, the page's skeleton and ten script blocks. A comment at the top of the file lists every section in it, spelled the way it's spelled further down, so searching for a name goes straight there.

Each block only uses the ones above it. All but the last run without a page, so they can be tried and tested in Node.

| Script block | Makes | Job |
| --- | --- | --- |
| `vb-engine` | `VBEngine` | The rules: rotations, subs, how a rally is decided, scoring, match formats, team stats. Also `LIMITS`, every limit the app goes by |
| `vb-tools` | `VBTools` | Player stats, playing time, tiredness, the lineup finder, live scoring and its stats, even teams, link codes, QR codes, calendar files, splitting costs, random teams |
| `vb-geom` | `VBGeom` | The court's measurements in metres, and how the floor maps to the 2D court |
| `vb-body` | `VBBody` | A player's skeleton and movements: poses, and the maths that turns a pose into joints |
| `vb-figure` | `VBFigure` | The 3D shape of a player, as plain arrays of points and triangles |
| `vb-play` | `VBPlay` | Turns a decided rally into movement: ball flights, runs, jumps and footsteps |
| `vb-shows` | `VBShow` | The short animations on the Help page, as rallies written out by hand |
| `vb-help` | `VBHelp` | The words on the Help page |
| `vb-check` | `VBCheck` | The self-test: small cases with known answers |
| `vb-app` | the app | Pages, saving, drag and drop, sharing, and drawing both courts |

A few things hold everywhere:

- **Plain JavaScript.** No framework, no modules, no build. Three.js is the only library, and it's only fetched when someone opens the 3D court.
- **Deciding and drawing are separate.** `VBEngine` says what happens, `VBPlay` says where and when, and the app draws it. Nothing in the drawing can change a result.
- **Chance is passed in.** The engine, the lineup finder and the random teams take their random numbers from outside, so the same numbers always give the same match.
- **Anything read is checked.** Saves, files and links all go through the same clean-up before they're used, and text is escaped before it goes on the page.

This is one point of a simulated match, from start to finish:

![The engine decides what happens and hands its events to VBPlay, which works out a timeline. The match clock plays that on the play-by-play and both courts. Once the ball is down, applyPoint scores it and the next rally starts.](docs/point.svg)

## The app block

The longest block is split into parts, each under a banner such as `/* ===== LIVE MATCH ===== */`. The list at the top of the file names them all, and searching for `/* ====` walks through them in order.

**State.** Everything about the open team and the device's settings is in one object, `state`. `defaultState` lists every field with a comment. After a change, the code calls `saveState()` and redraws the part of the page that shows it.

**Pages.** Each page is a `<section class="tab-panel">` with a function that fills it. `setActiveTab(name)` shows a page, runs that function, sets the address and title, and moves the keyboard focus.

| Page | Address | Drawn by |
| --- | --- | --- |
| Home | none | `renderHome` |
| Roster | `#roster` | `renderRoster`, `renderSkills` |
| Lineup | `#lineup` | `renderAttendance`, `renderLineup` |
| Coach sheet | `#sheet` | `renderCoachSheet` |
| Simulation | `#simulation` | `renderMatchTab` |
| More | `#more` | `renderMore` |
| Live match | `#live` | `renderLive` |
| Games | `#games` | `renderGames` |
| Split costs | `#costs` | `renderSplit` |
| Pick-up teams | `#pickup` | `renderPickup` |
| Share | `#share` | `renderShare` |
| Customize | `#customize` | `renderStyle` |
| Help | `#help` | `renderHelp` |

**Clicks.** Most buttons carry `data-` attributes, and one listener on the part of the page around them reads those. That way redrawing a list never leaves dead buttons behind.

**Drag and drop.** Pointer events cover mouse, touch and pen. On a phone, sliding sideways picks a player up at once, and going up or down needs a short hold, so the page still scrolls. The names on the court are painted by CSS from a `data-t` attribute, so there's no text for a phone to select while you drag. Screen readers get each player's name and position from a label.

**Phone and computer.** One stylesheet serves both. Up to 899 pixels wide it's a single column with the bar at the bottom; from 900 pixels the bar moves to the top and pages use several columns.

## What is saved

Everything is in the browser's `localStorage`, on that device only.

| Key | Holds |
| --- | --- |
| `vb_lineup_state_v1` | `state`: the open team, plus settings such as the theme and the court's look |
| `vb_teams_v1` | The other teams, up to 20 in all |
| `vb_games_v1` | Every team's games, up to 1,000, with who's coming to each |
| `vb_pickup_v1` | The list for a pick-up night, and its teams |
| `vb_calendar_v1` | Games from an older version. Read once and brought over |

A team looks like this, with a few fields left out:

```js
{
  teamName: 'FireWalls',
  teamColour: 'green',
  roster: [{ id: 'k3x9', name: 'John Smith', no: 7, skills: { serve: 55, attack: 70, receive: 60 } }],
  attendingIds: ['k3x9'],              // who is here today
  assignments: { k3x9: 'P3' },         // a spot on court, or SUBR, SUBL or SUBS for a bench
  subOrder: [],                        // the bench, first one on first
  subMode: 'sides',                    // or 'left', 'right' or 'serve'
  locks: [],                           // who stays put when the lineup is shuffled or searched for
  lineups: [], results: [],            // saved lineups and finished matches
  live: null, split: null              // the match being scored, and shared costs
}
```

- `TEAM_FIELDS` lists the parts of `state` that belong to a team. Opening another team swaps exactly those fields and leaves the settings alone.
- `keep(key, text)` writes every save and reads it back. If the browser is full, it first gives up the spare copies below. If that isn't enough, a red bar says that changes aren't being saved and offers a backup.
- `readKept(key)` reads a save. Once a day it copies the ones that opened fine to a key ending in `_safe`. A save that can't be read is put aside under `_unread`, and the safe copy opens in its place.
- `normalizeState` runs on everything that's read. It fills in what's missing, drops what makes no sense and repairs the rest, so an old or damaged save can't break the page.
- Opening another team writes both teams before anything on the page changes, so a full browser can't lose one.
- With the app open in two tabs, each one picks up what the other saves.
- Opening a shared link works on a copy. Nothing is written until someone taps **Save**.
- **Download full backup** on the Share page puts every team, game, result and cost in one file. Each address, and a downloaded copy of the page, has its own saves, so that file is also the way to move from one to another.

## Rotations and subs

A team on court is two things:

```js
{
  pos: ['a', 'b', 'c', 'd', 'e', 'f'],              // player ids at P1 to P6. P1 serves.
  queues: { right: ['g'], left: ['h'], serve: [] }  // who is waiting, next one first
}
```

`stepRotationDetailed(pos, queues)` makes one rotation. Everyone moves one spot clockwise. Then the first player in each queue goes in, and the player they replace joins the end of the same queue:

| Queue | Comes on at | Replaces |
| --- | --- | --- |
| `right` | P1, to serve | The player leaving front right |
| `left` | P4, front left | The player leaving back left |
| `serve` | P6, back middle | The player who just served |

The four choices in the app only decide which queues get filled: **Left / right side** uses `right` and `left`, **Double left** and **Double right** use one of them, and **Off after serving** uses `serve`.

`buildRotationStates` repeats that step until the lineup is back where it began. With 6 to 10 players, a full cycle has as many rotations as there are players, and each of them serves once and plays six.

Short teams leave spots open: P6 with five players, P3 and P6 with four. An open spot is `null`, and the rotation steps over it.

## How a rally is decided

`simulateRally(match, ctx)` plays one point and returns a list of events and the winner. Each touch is decided by random draws, against chances that depend on the skills of the players involved.

![Serve, first touch, set, attack, block. Any of them can end the rally. A dug attack and a free ball go to the other side's first touch, and a blocked ball that stays up goes back to the hitters' first touch. A ball sent straight over gives the other side an easy swing.](docs/rally.svg)

- **First touch** is a pass, a dig, or covering a teammate who was blocked. They share the same outcomes: perfect, good, poor, straight back over, or a shank that ends the rally.
- **The set** can be whistled. A very bad one uses up the third touch, which then goes over as an easy ball or is called for four hits.
- **The block** ends the rally on a stuff, a ball off the hands and out, or a net touch.
- After six exchanges somebody always puts the ball away, so no rally goes on forever.

A skill of 0 to 100 becomes `d = (skill - 50) / 50`, so an average player is 0, the best is 1 and the worst is -1. Each chance is a base number moved by `d`, then kept within limits:

| Touch | Outcome | Skill 0 | Skill 50 | Skill 100 |
| --- | --- | --- | --- | --- |
| Serve, against an average passer | Ace | 1% | 7% | 25% |
| | Miss | 75% | 6% | 1% |
| Pass, on an average serve | Perfect | 7% | 22% | 37% |
| | Shank | 13% | 7% | 1% |
| Hard attack, off a good set | Kill | 15% | 40% | 65% |
| | Error | 24% | 15% | 6% |
| | Blocked | 20% | 15% | 10% |

Other things push those numbers around:

- **The setter.** There are only three ratings to fill in, and the other two jobs follow from them. Setting is 75% Receive and 25% Attack (`settingSkill`), and blocking is 70% Attack and 30% Receive (`blockingSkill`).
- **The pass** makes a good set more likely and adds to the hitter's chance of a kill.
- **The set** moves an average hitter's kills from 27% (poor) to 40% (good) to 49% (perfect).
- **The kind of attack.** Tips and roll shots are safer but easier to dig. A setter's dump is hard to block.
- **The block.** One or two players go up. Two stop more attacks, and a poor set gives them time to get there.
- **Fewer defenders** leave more floor open, so serves and attacks land more often against teams of four and five.
- **The serve.** A strong one also makes for a rougher pass.
- **Width.** A small player gets to more balls and a large one hits harder (`BUILD`). It's set to come out about even.
- **How a team plays.** `STYLES` has five ways: balanced, aggressive, safe, defensive, and aimed at weak passers. Each has its price, so between even teams none of them wins much more than another.
- **Tiredness**, if it's switched on. `tire` in `VBTools` adds up what everyone does, the bench and the breaks bring it down, and it takes at most 15 points off a rating.

With average players on both sides, a rally has between four and five touches and the serving team wins about half of them.

With `ctx.quiet` on, the same chances run without writing any events, which is several times faster. The lineup finder and the even teams use that.

An event says what happened and gives the drawing code what it needs, for example:

```js
{ text: '💥 John Smith attacks!', actor: { team: 'us', idx: 3 }, act: 'attack',
  attackType: 'hard', setQuality: 'good', power: 0.67, blockers: [1, 2],
  ball: [{ at: 'hand', team: 'us', idx: 3, h: 'attack' }] }
```

The comment at the top of the block lists every field. `applyPoint` then adds the point, rotates the team that won the serve back, and says whether the set is over. That takes a lead of two, or of one when `match.by` is 1, for leagues that stop at 25. `setTarget` and `matchOver` know the formats: best of 3 or 5 with a deciding set to 15, or every set played. `tallyRally` and `VBTools.tallyPlayers` build the box score from the same events.

## From a rally to movement

`VBPlay.plan(...)` takes the finished rally and works out one timeline for it, in seconds, before anything is drawn.

1. **Contacts.** Each touch gets a time and a place. The ball's flights between them are real arcs with gravity, plus drag, topspin or a float serve's wobble, and just enough height to clear the net and the block.
2. **Players.** Whoever plays the ball is sent to the spot where their hands will meet it. Everyone else moves to their place for that moment: receiving, attacking, covering or defending. Height, hitting hand, jump, running pace and hitting power come from `traitsFor` in the app.
3. **`ready(plan)`** does the heavier half, and only when players will be seen moving. It samples every path 60 times a second, steers teammates around each other, turns people toward the ball, and plants each footstep so that feet don't slide.
4. **`playerAt(plan, player, t)`** gives one player's whole body at any moment.

`VBBody` describes a pose the way a coach would: how deep the crouch is, how the torso leans and turns, and where the hands go. `solve` turns that into 17 bones, using two-bone inverse kinematics for the arms and legs. A movement such as a spike or a dig is a few key poses around the moment of contact, joined by a smooth curve.

The result is that a rally is a function of time. Pausing, 0.5× or 5× speed, switching between 2D and 3D, and dragging through a replay all just ask for a different `t`.

`carry(plan)` tells the next rally where everyone ended up, so nobody jumps between points.

## The match clock

`clock` counts match seconds, at 0.5, 1, 2.5 or 5 per real second, and stands still while the match is paused. Both courts and the play-by-play read it, so they always agree.

Lines of commentary don't wait for a frame to be drawn. `schedule()` sets one timer for the next thing that's due, and `tick()` does everything that's due by now: a line in the log, the point, or the start of the next rally. If the page was held up, by a phone going to sleep for example, the match waits with it instead of skipping ahead.

## The 3D court

`View3D` loads Three.js r128 the first time it's opened, from one CDN and then another. If that fails, if there's no WebGL, or if several frames in a row go wrong, it says so and the 2D court takes over.

- **Players.** `VBFigure.build(hair, fine, kind, width)` makes one smooth body out of rings joined into tubes, about 8,600 triangles on a computer and 6,200 on a phone. Players with the same build, width and hair share it. Each gets their own texture, painted on a canvas: skin, hair, shirt, name and number.
- **Moving them.** For each frame, `playerAt` writes 17 bones straight into the skeleton's matrices. Three.js does the skinning and the lighting.
- **Cameras.** `shot()` holds the five cameras. Each says which way it looks from, how far off, and how much of the court to fit in. `moveCamera` eases toward it.
- **Places.** The `PLACES` table has the light, sky and surroundings for the arena, the gym, outdoors, the beach and the plain view.
- **Speed.** If frames keep coming slowly, `easeOff()` gives something up: first the floor reflections, then sharpness, then real shadows and half the crowd.
- **Replay.** The last rally's plan is kept, so a replay is the same drawing code with its own clock.
- **Sound.** Made on the spot from noise and tones with the Web Audio API. There are no audio files.

## The 2D courts

There are two, and both read the same plan as the 3D court:

- **Boxes** (`View2D`): a grid of HTML tiles, one for each position, with the ball flying over them on a small canvas.
- **From above** (`FlatCourt`): the whole court on one canvas with players where they really are. The clean view, the *2D court from above* setting and the Customize page use it.

## The Help animations

The animations use the same code as a match. `VBShow` lists each one as a short rally:

```js
tip: function(){
  return attacked('tip', [1, 2], [down('kill', floor('them', 'short', [2.2, 2.7]), 'tip')]);
},
```

That reads: a tip over blockers 1 and 2, landing 2.2 m to the right and 2.7 m from the net on their side. `VBShow.make(id)` has `VBPlay` plan it, then works out when to start and stop and which part of the ball's path to draw.

`Shows` in the app plays the result. In 2D it draws the side view itself, from the joints `playerAt` gives, and uses `FlatCourt` for the ones seen from above. The 3D button hands the same plan to `View3D`. Only what's on the screen is drawn.

## Live scoring

Each set of a real match is kept as its starting lineup and a list of taps:

```js
[{ k: 'p', w: 'us', by: 'k3x9', ace: true },    // a point, who scored it, an ace
 { k: 't', w: 'them' },                         // a timeout
 { k: 's', a: 'k3x9', b: 'm7q2' }]              // two players swapped
```

`playLive` works out the score, the rotation and who serves by going through that list from the start, and `sumUpLive` adds up the whole match. So **Undo** only has to drop the last entry. The list is saved after every tap, so a locked phone or a closed page loses nothing.

The stats need nothing more than those taps. `liveReport` goes through the points with who was on court for each, and gives:

- points won and lost in every rotation, known by whoever is at Back Right
- the same for each player while they were on, which is their +/−
- everyone's serves: how many, how many won the point, and the longest run

`flowOf` finds the runs, comebacks and saved match points in the order the points came. A finished match keeps these numbers in its result, and `seasonOf` adds them up over the season.

## Time on court

How much someone plays depends on how often the team rotates. `rotationWeights(target, by, odds)` works out exactly, without any dice, how many points a set can be expected to spend in each rotation. `odds` is how often the team wins a point it serves and one it receives. It comes from the simulated lineup before a match, and moves toward the real score during one (`oddsSoFar`).

`timePlan` turns that into a share for each player over the whole match, and picks the starting rotation for later sets when **Even it up between sets** is on.

## The lineup finder

`lineupFinder` looks for the starting order that wins most often. Trying every order isn't possible (10 players have more than 3.6 million), so it works in four steps:

1. **Learn.** Play 90,000 single points with random lineups, and note how often the team wins with each player in each spot.
2. **Pick.** Add that up over every rotation of a set. That gives one number for each player in each starting place, and the best assignment can be worked out exactly. Up to ten near-best orders go along too, because the sums leave out how players work together.
3. **Rounds.** Run whole sets with those and drop the weakest, twice.
4. **Final.** Play new sets with the three left and your current lineup: 4,000 each, then up to 12,000 with the best one and yours while it's still close.

What keeps it honest:

- **The same dice.** Every lineup plays the same sets: the same serve first, the same opponents, the same random numbers. Luck cancels out, and the same question always gets the same answer.
- **Only sure things.** A lineup is only called better if it wins at least 1.5 more sets in 100, and its lead in points is at least 2.6 standard errors clear of chance.
- **No false choices.** Players with the same ratings and width count as one and the same, so swapping them is never a suggestion.

`locks` are players who stay where they are. The other goal, `'time'`, gives the most court time to whoever has had the least in your live matches. The reasons on screen come from adding up what both lineups expect: who serves, who passes, who hits at the net and who sets.

It runs in a worker made from this page's own `vb-engine` and `vb-tools`, so the page doesn't slow down. Where a browser doesn't allow workers, it runs on the page in slices of 12 milliseconds.

## Even teams

`evenTeams(people, n, held)` splits a group into `n` teams. For two teams of up to ten it tries every split. For more, it starts from random teams and trades players until no trade helps, many times over. What it compares is the average of the three ratings, weighted by how much each does for a team in the Simulation, plus a little for each rating on its own so that one team doesn't get all the servers. `winChance` then plays 500 sets to say how even it really is.

## Links that carry their own data

A shared link looks like `.../#s=1Ab3...`. Everything is in the part after `#s=`, which browsers don't send to the server.

`VBTools.writeCode(package)` makes that text and `readCode(text)` turns it back:

- **Small.** Every yes or no is stored by how likely it was (arithmetic coding), and names are guessed letter by letter with the help of a built-in list of common ones. A lineup of eight takes about 55 characters.
- **One walk, both ways.** The same function writes and reads each field, so the two can't drift apart.
- **Safe.** Two check bytes catch a link that was cut short or changed. What comes out goes through the same clean-up as a saved team.
- **Room for more.** What was added later (own shirt numbers, widths, who's coming, who shares a cost) goes at the end, and only if there is any. All other links are the same as before, letter for letter.

`VBTools.qr(text)` works out a standard QR code for the link, without a library.

**Links people already have need to keep opening.** Everything under `LINK CODES` is part of the format: the word lists, the order of the fields and the numbers. New hairstyles, courts and colours go at the end of their lists, and new kinds of data at the end of `walkMore`. Anything else needs a new version number at the front of the code.

A link has room for 400 games, the next ones first, and leaves out match stats. The app says so when that matters and points to the backup file, which has no limit.

## Calendar and costs

- **Games** are stored as a plain date and time, so a 7 PM game stays at 7 PM when the clocks change. `writeIcs` converts each one to UTC for calendar apps. `readIcs` reads league files, including cancelled dates, other time zones and repeating games: every so many days, weeks (on any days of the week), months or years. The app lists every date before it adds them, and says so if it can't follow a rule.
- **Who's coming** is kept with each game, as `{ playerId: 'y', 'm' or 'n' }`.
- **Costs** are whole cents. A cost is for everyone who's in, or for the people in `who`. They pay the same, or by how many games they play, or the amounts in `share`. `splitCosts` adds that up, counts what's already been paid, and works out who owes whom. Shares always add up to the cent. If the person who paid shares the cost, they take the odd cents, so everyone else owes the same.

## Working offline

Put `sw.js` next to `index.html` on an `https` site and the app also opens without internet after one visit.

While there's a connection, the newest page is always used. The saved copy is only for when there isn't one, or when the site takes more than four seconds to answer. The fonts and Three.js come from the saved copy first, because they never change. `sw.js` itself doesn't need to change when `index.html` does.

## Use the engine without the page

This plays 2,000 sets in Node. Save it as `try.js` next to `index.html` and run `node try.js`:

```js
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const block = id => html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`))[1];
const { VBEngine, VBTools } = new Function(
  block('vb-engine') + block('vb-tools') + '; return { VBEngine, VBTools };')();

// Two teams of six. Ours has 70 in everything, theirs 50.
const rng = VBTools.steady(7);          // the same "random" numbers every run
const ctx = {
  rng,
  name: (team, id) => id,
  teamName: team => team === 'us' ? 'We' : 'They',
  skill: (team, id, which) => team === 'us' ? 70 : 50        // which: 'attack' and so on
};
const team = name => ({
  pos: [1, 2, 3, 4, 5, 6].map(n => name + n),                // P1 to P6
  queues: { right: [], left: [], serve: [] },
  score: 0
});

let won = 0;
for (let i = 0; i < 2000; i++) {
  const match = { us: team('A'), them: team('B'), serving: i % 2 ? 'us' : 'them', target: 25 };
  let point;
  do {
    const rally = VBEngine.simulateRally(match, ctx);        // { events, winner }
    point = VBEngine.applyPoint(match, rally.winner);        // scores it and rotates
  } while (!point.finished);
  if (point.winnerKey === 'us') won++;
}
console.log(`We win ${(won / 20).toFixed(1)}% of sets`);
```

It prints `We win 94.9% of sets`.

## The self-test

Add `?debug=1` to the address, open **More** and tap **Self-test**. It runs on whatever device you're holding and checks:

- rotations for 4 to 10 players, every way of subbing, and scoring
- undo in a live match, and that the match stats add up
- that links made before still open, and new ones come back whole
- calendar files, splitting costs and even teams
- saving, falling back to the safe copy, and that a full backup of what's there now reads back the same

A button adds the slow ones: that the lineup finder has nothing to suggest for identical players, and 1,000 sets between even teams, with how fast they ran. Without `?debug=1` none of this shows.

The checks are in `VBCheck`, except the last line of the list, which is under `SELF-TEST` in the app because it needs the app's own saving code. To add one, call `check(name, run)` with a small case and compare the result using `same(got, want, what)`.

## Where to change things

| To change | Look at |
| --- | --- |
| A limit, such as players on a roster | `LIMITS` in `VBEngine` |
| The odds in a rally | The `...Chances` functions and `..._MODS` tables in `VBEngine` |
| What a playing style, a player's width or tiredness does | `STYLES` and `BUILD` in `VBEngine`, `TIRE` in `VBTools` |
| How subs rotate | `ZONE_IDX` and `stepRotationDetailed` in `VBEngine` |
| Where players stand | `formation` in `VBPlay` |
| How a movement looks | `CLIPS` in `VBBody` |
| A 3D camera | `shot` in `View3D` |
| A court or ball look | `COURT_LOOKS` or `BALL_LOOKS` in the app, and its name at the end of `COURTS` or `BALLS` in `VBTools` |
| The shape of the 3D bodies | `SHAPE` and `WIDTH` in `VBFigure` |
| A hairstyle | `HAIR_STYLES` and `avatar` in the app, `VBFigure.build`, and its name at the end of `HAIR` in `VBTools` |
| A team colour | The `[data-team]` styles, `KITS` in `View3D`, and `COLOURS` in `VBTools` |
| The words on the Help page | `VBHelp` |
| A Help animation | `CLIPS` and `SHOWS` in `VBShow`, and its words in `VBHelp` |
| The GitHub link on the About page | `SOURCES` in the app |
| A new page | Add a `<section>`, put its name in `ROUTES` and `PAGE_NAMES`, draw it from `setActiveTab`, give it a tile in `renderMore`, and its Help topic in `TOPIC_FOR` |

## Publishing

The same files live in two repositories, so a change goes to both:

| Site | Repository |
| --- | --- |
| [hilal-safi.github.io](https://hilal-safi.github.io/) | [hilal-safi/hilal-safi.github.io](https://github.com/hilal-safi/hilal-safi.github.io) |
| [court-side.parkercloud.ca](https://court-side.parkercloud.ca/) | [Brandon-Parker9/court-side](https://github.com/Brandon-Parker9/court-side) |

The app only needs `index.html`. `sw.js` goes next to it for working offline, and `docs` has the pictures in this file.

The About page links to whichever repository the site came from. A copy on another GitHub Pages address links to its own, because the address says which one it is. Anywhere else there's no link, until you add the site to `SOURCES`.
