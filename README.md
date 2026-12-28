# VolleySimPro

A volleyball lineup manager, live scorer and match simulator that runs in your browser.

**Open the app: [court-side.parkercloud.ca](https://court-side.parkercloud.ca/)**

Check off who's here, set a lineup for 4 to 10 players, see every rotation and sub before you play, then score the match live or simulate it. Add a second team if you like, and play the two against each other. There's no account and nothing you have to install.

## Features

- **Roster:** up to 10 players, each with serve, attack and receive ratings.
- **Looks:** everyone on the 3D court starts with the same gender-neutral look. Change one player at a time, or go back to the same look for all.
- **Second team:** optional, with its own colour, players, lineup and past results. Tabs at the top switch between the teams, and the whole app wears the colour of the one you're editing.
- **Randomize:** make up a whole team in one tap, or roll one thing at a time: team name, colour, player names, skills, looks, lineup, or how subs rotate. Names you typed are kept unless you roll them.
- **Who's here:** check people off for the day and add fill-ins, who take the missing player's spot.
- **Lineup:** drag players between court spots and benches, by mouse or touch, or pick from lists.
- **Four ways to sub:** subs come on from both sides, all from the left, all from the right (for courts with no room on one side), or the server goes off after serving.
- **Short teams:** with 5 players the back middle stays open. With 4 it's two in front and two behind.
- **Coach sheet:** every rotation on one page, ready to print.
- **Live match:** under **More**. Tap who won each point in a real game. It keeps the score, rotates your team, says who comes on for whom, and saves the result. Undo goes back as far as you like.
- **Saved lineups:** keep several under a name and bring one back with a tap.
- **Best lineup:** plays thousands of sets in different orders and shows the one that wins most often.
- **Playing time:** how much of a set each player can expect, and an option to even it up between sets.
- **Simulation:** a single set, best of 3 or best of 5, in 2D or 3D. Play your two teams against each other, each with its own lineup, skills and way of subbing, or take on 4 to 10 computer opponents. It has play-by-play, team and player stats, and a player of the match.
- **3D court:** five cameras, full screen, a view through any player's eyes, and replays you can slow down and drag through.
- **Clean view:** just the court, the players and the score, in 2D and 3D.
- **Customize:** under **More**. Pick the court, the ball and what's around the 3D court (an arena, a gym, the outdoors or nothing), or use your own colours.
- **Games calendar:** under **More**. Add one game, or a whole season on the same evening every week, with each week's time and opponent easy to change. Export to an `.ics` file for Apple, Google or Outlook calendars, open a single game in Google Calendar, or import a league's `.ics` file.
- **Split costs:** also under **More**. Enter what was paid for registration or anything else, and by whom. It works out who owes whom, to the cent, and you tick people off as they pay.
- **Share:** a link or QR code for a lineup, a team, a match-up, games, costs, results, a court look, or everything at once. All of it is written into the link itself. Lineups, games, costs and results also share as a picture or as text.
- **Open a link:** you see what's in it before anything is saved. Tap **Save** to keep it, or **✕** to go back to your own teams. A newer link updates the team or games you already have.
- **Export and import:** save one team or everything to a file and open it on another phone or computer.

The rules behind the rotations and the simulation are on the app's help page (the **?** button).

## Run it yourself

Download `index.html` and open it in a browser. There's no build step and no server. The fonts and the 3D court load from the internet. Everything else works offline.

`index.html` is all a website needs, too. Visitors can add it to their Home Screen from the app's Home page (on an iPhone, through the browser's Share button).

`sw.js` is optional. With it next to `index.html` on an `https` site, the app also opens with no internet, 3D court included, after one visit online. It doesn't need changing when `index.html` does.

## Your data

Teams, games and costs are saved in your browser, on that device only. Clearing the browser's data deletes them, so keep a copy: under **More**, tap **Share**, then **Everything**, and save the file or send yourself the link.

Nothing is uploaded. A link holds what you shared as it was at that moment, and anyone who has the link can see it. Lineup and team links leave skill ratings out unless you add them.

## Shortcuts on a computer

| Page | Key | Does |
| --- | --- | --- |
| Lineup | <kbd>←</kbd> <kbd>→</kbd> | Steps through the rotations |
| Live | <kbd>←</kbd> <kbd>→</kbd> | Your point, their point |
| Live | <kbd>U</kbd> | Undoes |
| Simulation | <kbd>Space</kbd> | Starts, pauses and resumes the match |
| Simulation | <kbd>C</kbd> | Turns the clean view on and off |
| 3D court | <kbd>1</kbd> to <kbd>5</kbd> | Picks a camera |
| 3D court | <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>+</kbd> <kbd>−</kbd> | Turns and zooms |
| 3D court | <kbd>R</kbd> | Replays the last point |
| 3D court | <kbd>F</kbd> | Fills the screen |

## Code

The whole app is `index.html`. Its script has these parts:

- `VBEngine`: rotations, subs, scoring and rally outcomes.
- `VBTools`: player stats, time on court, the best-lineup search, live scoring, the codes inside links, QR codes, the calendar and `.ics` files, splitting costs, and random teams.
- `VBPlay`: turns a rally into movement, with every ball flight, run, jump and footstep worked out before it's shown.
- `VBBody` and `VBFigure`: the players' poses and 3D shape.
- `VBGeom`: the court's measurements, shared by the 2D and 3D views.
- The app: the pages, drag and drop, saving, and drawing both courts.

Everything except the last part runs without a page, so it can be tested on its own.

Links people already have need to keep opening, so don't change what's under `LINK CODES` in `VBTools`. Add new things at the end of its lists, or give a new format its own version number.

[Three.js](https://threejs.org) r128 draws the 3D court. It loads from a CDN the first time someone opens that view.

## Publishing

This repository's live app is [court-side.parkercloud.ca](https://court-side.parkercloud.ca/). The same app is kept in [hilal-safi/hilal-safi.github.io](https://github.com/hilal-safi/hilal-safi.github.io), so when `index.html` changes, update both repositories. `sw.js` goes next to it, if you use it.
