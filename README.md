# Rotation

A volleyball lineup manager and match simulator that runs in your browser.

**Open the app: [hilal-safi.github.io](https://hilal-safi.github.io/)**

Check off who's here, set a lineup for 4 to 10 players, see every rotation and sub before you play, then simulate the match. There's no account and nothing to install.

## Features

- **Roster:** up to 10 players, each with serve, attack and receive ratings.
- **Who's here:** check people off for the day and add fill-ins, who take the missing player's spot.
- **Lineup:** drag players between court spots and benches, by mouse or touch, or pick from lists.
- **Four ways to sub:** subs come on from both sides, all from the left, all from the right (for courts with no room on one side), or the server goes off after serving.
- **Short teams:** with 5 players the back middle stays open. With 4 it's two in front and two behind.
- **Coach sheet:** every rotation on one page, ready to print.
- **Simulation:** a single set, best of 3 or best of 5 against 4 to 10 opponents, in 2D or 3D, with play-by-play and stats.
- **Export and import:** save the team to a file and open it on another phone or computer.

The rules behind the rotations and the simulation are on the app's help page (the **?** button).

## Run it yourself

Download `index.html` and open it in a browser. There's no build step and no server. The fonts and the 3D court load from the internet. Everything else works offline.

## Your data

The team is saved in your browser, on that device only. Clearing the browser's data deletes it, so keep a copy with **Export team** on the Roster page.

## Shortcuts on a computer

| Page | Key | Does |
| --- | --- | --- |
| Lineup | <kbd>←</kbd> <kbd>→</kbd> | Steps through the rotations |
| Simulation | <kbd>Space</kbd> | Starts, pauses and resumes the match |

## Code

The whole app is `index.html`. Its script has three main parts:

- `VBEngine`: rotations, subs, scoring and rally outcomes. It never touches the page, so it can be tested on its own.
- `VBGeom`: where the players and the ball are on the court.
- The app: the pages, drag and drop, saving, and the 2D and 3D courts.

[Three.js](https://threejs.org) r128 draws the 3D court. It loads from a CDN the first time someone opens that view.

## Publishing

This is the same app as [hilal-safi/hilal-safi.github.io](https://github.com/hilal-safi/hilal-safi.github.io), which is where the live version is published. When `index.html` changes, update both repositories.

To publish this copy as well, turn on GitHub Pages under **Settings → Pages** and choose the `main` branch.
