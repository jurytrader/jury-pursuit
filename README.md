# Jury Pursuit
3,000 fresh questions (500 in each of six categories) for playing a classic wedge trivia game on the real board.
Open the page on a phone, tap the category you landed on. "Start a group game" and "Join a game" link several phones into one live game.

- `index.html` the game, `questions.json` the questions, `notes.json` the line of context under each answer, `relays.js` the public MQTT relays that carry the (encrypted) game state
- `mqtt.js` (MQTT.js 5.10.1, MIT) and `qrcode.js` (qrcode-generator 1.4.4, MIT) are third-party libraries

Group games track whose turn it is, each player's share of right answers, answering time and streaks. `tools/test-stats.js` covers this.

Group games can be played without the physical board: roll, choose where to move on the on-screen board, collect six pies, then win from the middle. `tools/test-dice.js` plays whole games against a separate copy of the rules.

Questions live in `tools/q` and `tools/easy`, their notes in `tools/notes`; `cd tools && python3 build.py` checks that every question has a note and writes both files.

Before every release run `python3 tools/stamp.py`: it marks the new version so installed apps offer the update.

The board's embossing is a picture, `board.webp`. If the board drawing changes, redo it with `node tools/relief.js && python3 tools/relief.py`.
The spoken prompts in `voice/` were made with the open Kokoro voice model.

There are six fixed teams, one per colour; every player picks one and a team shares one piece. In the code, turns and results belong to the team id, names and votes to the person. `tools/test-teams.js` covers this; the other suites use `tools/solo.js`, which seats each player on a colour of their own.

Skins: each has an entry in `SKINS` (colours and pictures), one in `TUNES` (sounds) and a block of CSS under `[data-skin=…]`. A skin belongs to one phone. The Arcade skin's fonts, Jersey 20 and Press Start 2P, are under the SIL Open Font License.

Solo is the same board game with one seat, kept under the code `SOLO`: it never goes online, saves itself on leaving, and remembers the fewest questions to win. `tools/test-solo.js` plays whole solo games.

Multiple choice is a switch for the whole game (`S.g.mc`). `tools/choices` holds three wrong answers per question and, where the usual answer is long, a short form of the right one; `build.py` turns them into `choices.json`. The order comes from the deal, so every phone shows the same one. `tools/test-choice.js` covers it and the card that opens by itself after a move; `tools/test-fit.js` checks that every question fits every size of phone.
