# Fake It Till 5

A fast 2D browser office game about surviving one absurd 9-to-5 shift. Patch the weekly report by **2:00 PM**, build **Productivity**, keep **Stress** under control, work the floor for extra score, and make it to **5:00 PM**. Your choices, side jobs, and Stress level lead to one of **ten endings**.

Built with **Phaser 3.90**, **Vite**, vanilla JavaScript, and `localStorage`. The current build is fully client-side: no backend, account system, multiplayer, or live generative API is required. The in-world **NORTHSTAR AI** runs locally, keeps an internal context buffer, and escalates repeated use into an audit complication.

## Current Status

- **Playable full shift:** a three-minute workday with a scripted opening, nine minigames, eight optional floor jobs, random complications, manager-office jobs, NORTHSTAR AI, career progression, daily shifts, leaderboards, and ten endings.
- **Simple two-meter HUD:** the live meters are **Productivity** and **Stress** only. The short-term goal is Productivity 60+ and Stress under 75 by 5:00 PM.
- **Decluttered layout:** the game viewport sits below the HUD, so the floor and characters are not covered by the status row or objective strip. The shift tracker, agenda, and minimap live inside the **SHIFT** modal.
- **Clear objective flow:** one compact objective strip walks through five steps, with urgent overrides for high Stress, idling, and a missed report deadline.
- **Replayable shifts:** 16 complications with 5 drawn per run, 8 office twists, 6 shift directives with 2 selected per run, 8 side jobs, 6 cabinet pranks, 10 endings, Daily Shift, and a persistent career file.
- **Local AI by default:** NORTHSTAR AI has five quick actions, keyword-routed free text, an internal `aiContext` buffer, and an AI Audit on the third use. No API key or network request is used today.
- **Future live providers:** Gemini and Groq support can be added later while keeping the local fallback. See [AI Provider Roadmap](#ai-provider-roadmap).
- **Deployment:** the included GitHub Actions workflow runs tests, builds with Vite, and deploys to GitHub Pages.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. For verification without opening the game:

```bash
npm test
npm run build
```

## Controls

| Action | Input |
| --- | --- |
| Move | `WASD` / arrow keys / on-screen D-pad |
| Interact | `E` or `Space` |
| Choose a dialogue option | Click or number keys `1`–`3` |
| Open Shift Details, agenda, and minimap | `SHIFT` button in the top HUD |
| Dismiss or cycle a notification | Click the notice strip |
| Timing minigame (Patch the Script) | Click `LOCK SCRIPT` or press `Space` / `Enter` |
| Sequence minigame (Projector) | Click a port or press `1`–`4` |
| Sort minigame (Filing) | Click a team or press `1`–`3` |
| Spin minigame (Bad Numbers) | Click an answer or press `1`–`3` |
| Scan minigame (Snoop Calendar) | Click a calendar entry or press `1`–`9` |
| Dial minigame (Cabinet Lock) | Click the arrow buttons, or use Left/Right to choose a dial and Up/Down to turn it; `Enter` tries the lock |
| Water minigame (Office Plants) | Click a plant or press `1`–`6` |
| Match minigame (Printer) | Click an error, then its fix, or press `1`–`3` twice |
| Mash minigame (Cooler) | Tap `PUMP`, `Space`, or `Enter`; held-key repeats are ignored |
| Pause / close panel or modal | `Esc` |

Keyboard shortcuts are ignored while a text input is focused, so typing a NORTHSTAR AI prompt cannot trigger game actions.

## The Shift Loop

The objective strip at the top of the screen shows the next step:

1. **Talk to Michael** — walk up to him and press `E`.
2. **Answer Alex** — find Alex on the floor and press `E`.
3. **Get your assignment** — return to Michael and press `E`.
4. **Patch the report** — go to your workstation and finish the timing minigame before **2:00 PM**.
5. **Survive until 5:00** — reach **60 Productivity**, keep **Stress under 75**, and finish the day.

Urgent situations override the normal step with a direct instruction:

- **Stress at 75+:** Take a break at the break station in the bottom-right room.
- **Idle for 4+ seconds:** Start an activity before idle pressure burns Stress.
- **Idle for 8+ seconds:** Stress rises faster and Productivity starts draining, especially if Michael or Jessica can see you.
- **Missed the 2:00 PM deadline:** Keep Stress down and build Productivity with side jobs or workstation AI before 5:00.

The yellow **NEXT** marker on the floor mirrors the objective. It points to the current intro contact, the break station when Stress is high, or your desk while the report is due. The shift clock does not start until Michael gives you the assignment.

## HUD and Objective Flow

The live HUD is intentionally limited to two compact rows:

- **Status row:** workday clock, **Productivity** and **Stress** meters, plus buttons for `SHIFT`, sound, and pause. A two-column meter grid leaves more room for the game floor.
- **Objective strip:** step tag, one action title, one short hint, and goal chips for the report, Productivity, and Stress.

Notifications temporarily replace the objective strip instead of floating over the floor. Open **SHIFT** to see the full agenda:

- Today at a glance: report automation status, complication pips, and two randomized shift directives.
- Office twist and current stats: successful bluffs, plants watered, and side jobs completed.
- Floor activity status and the office minimap.

## Run Structure and Replayability

Every run is assembled from seeded content so two shifts do not play the same way:

- **16 complications with 5 drawn per shift.** They trigger on activity thresholds and react to Stress, trust, and office context.
- **8 office twists**, one active per shift. Twists change awareness, idle pressure, cabinet risk, break relief, filing or projector value, and AI audits.
- **6 shift directives**, with **2 selected per run:** Boss's Drawer, Prompt Engineer, Social Glue, Side Hustler, Clean Operator, and Green Thumb.
- **9 tasks total:** the core report and **8 side jobs**, each bound to a prop and a different minigame.
- **9 interactive props**, each serving a side job or utility.
- **6 office pranks** when cracking Michael's cabinet.
- **Standard and Daily Shift modes.** Daily runs use the same date seed for everyone that day and track a consecutive-day streak.
- **Persistent Career File** with 7 achievements, ending discovery, lifetime totals, best score, best grade, daily bests, and streaks.
- **Ten endings and letter grades** from S through F, plus a local top-10 leaderboard.

## Tasks and Minigames

| Task | Prop / Location | Minigame | What you do |
| --- | --- | --- | --- |
| Weekly Report Automation | Your workstation | Timing | Lock the script in the green zone 4 times before 2:00 PM |
| Sync the Projector | Meeting Room Tech | Sequence | Memorize and repeat the port sequence |
| Compliance Filing | People Ops Files | Sort | File documents under HR, Finance, or Legal |
| Snoop Michael's Calendar | Michael's Desk | Scan | Find the real deadline among decoy calendar entries |
| Fiddle with Michael's Cabinet | Michael's Filing Cabinet | Dial | Set three dials to the folder note's code and plant a prank |
| Spin the Bad Numbers | Meeting Room Flip Chart | Spin | Pick the most believable corporate spin for each awful metric |
| Water Every Office Plant | Office Plants | Water | Fill each plant's water drops without overwatering |
| Unjam the Office Printer | Office Printer | Match | Pair every printer error with the correct fix |
| Refill the Break Room Cooler | Break Room Cooler | Mash | Tap the pump enough times before time runs out |

Each side job can be tried once and resolves as clear, partial, or failed. Higher Stress makes every minigame harder: timing zones narrow, cursors speed up, recall windows shorten, and mistakes cost more time. Getting seen by Michael during snooping or the cabinet job fails the job immediately.

## Props and Utilities

The nine interactive props are reachable and useful:

- **Meeting Room Tech** — start the projector side job.
- **People Ops Files** — start the compliance filing side job.
- **Michael's Desk** — snoop his calendar for intel through the scan minigame.
- **Michael's Filing Cabinet** — crack the three-dial lock, learn what is coming next, and plant one of six pranks.
- **Office Plants** — water all six plants for a side job and search the pot once for a Stress-relieving snack.
- **Meeting Room Flip Chart** — start the bad-numbers spin job.
- **Corridor Water Cooler** — work the rumour mill on a five-second cooldown to reveal the next complication.
- **Office Printer** — unjam the printer by matching errors to fixes.
- **Break Room Cooler** — refill the cooler with a rapid-tap minigame.

The break station and the Break Room Cooler are separate interactions: the cooler is a side job, while the break station restores Stress with coffee or water on a short cooldown.

## Manager's Office Jobs

Michael's office contains two higher-attention opportunities:

- **Snoop his PC** through the scan minigame. On success you copy his real deadlines, gain intel on the next complication, and build a little Productivity.
- **Fiddle with his filing cabinet** through the three-dial lock. The note tells you the code: fourth folder, second shelf, seventh file (`4-2-7`). On success you plant a random prank and learn what is coming next. The office is off-limits while Michael is watching; getting caught fails the job and sets the caught state used by some endings.

## NORTHSTAR AI

NORTHSTAR AI is the office's in-world copilot. It is always available, runs locally in the browser, and creates audit pressure rather than using a usage currency:

- **Five quick actions:** Draft an alibi, Scan floor intel, Send AI status to Michael, Prep an excuse, and Ghostwrite a status email.
- **Free-text prompts:** a prompt field with suggestions, routed locally by keywords for watcher checks, alibis, summaries, roasts, plans, task help, spin advice, and status emails.
- **Internal context only:** recent dialogue and outcomes are stored in a capped `aiContext` array so a future provider can understand the shift. It is not rendered as a log or browser.
- **Audit pressure:** the third AI use flags your account and schedules an **AI Audit** with Jessica, even if the normal complication deck is exhausted.
- **Prepared excuses:** asking NORTHSTAR AI for an excuse gives your next bluff a +12% success chance.

### AI Provider Roadmap

Gemini or Groq support may be added later without changing the game loop. The local deterministic AI remains the fallback so the game stays playable offline and in GitHub Pages builds.

When live providers are wired in:

- Put local keys in `.env.local`; `.env` and `.env.*` are ignored by git.
- Use Vite environment names such as `VITE_GEMINI_API_KEY` or `VITE_GROQ_API_KEY`.
- Keep prompts short and structured, preserve the local fallback when no provider key is configured, and send the internal `aiContext` entries to the provider.
- For public deployments, prefer a small serverless proxy. Any `VITE_*` value shipped to the browser is visible to players, so production keys should not be embedded directly.

**The current build does not read Gemini or Groq keys yet.** No live integration or secret is included in this repository.

## Characters and Conversations

The player shares Floor 3 with Michael (manager), Sarah (coworker), Jessica (People Ops), and Alex (IT), plus NORTHSTAR AI. Each character has role-specific dialogue, quick-chat topics, and reactions to complications. Quick-chat choices are one-time topics per shift, and some outcomes depend on trust or Productivity. Conversations update the internal `aiContext` buffer for future AI use.

## Idle Pressure, Stress, and Failure

Standing still is dangerous:

- After **4 seconds idle**, Stress begins rising.
- After **8 seconds idle**, Stress rises faster and Productivity drains, with a larger penalty when Michael or Jessica can see you.
- Breaks restore Stress with coffee (longer cooldown, bigger relief) or water (shorter cooldown, smaller relief). Office twists can change how effective breaks are.
- Stress reaching **100** ends the shift immediately in **Burnout**.
- Finishing the clock at **5:00 PM** ends the shift and selects an ending.

Missing the 2:00 PM report deadline costs 10 Productivity, adds 18 Stress, sets the caught state, and blows any active Python lie.

## Scoring and Endings

The score is capped at a maximum of **1,000 points**:

| Category | Points |
| --- | ---: |
| Productivity | `round(Productivity × 4.5)` (max 450) |
| Remaining composure | `100 − round(Stress)` (max 100) |
| Floor side jobs | 30 each, capped at 240 for all 8 jobs |
| Shift directives | 75 each, capped at 150 for both directives |
| Successful bluffs | 20 each, capped at 60 |

Grades:

- **S:** 900+ with the shift goal and both directives complete
- **A:** 720+ with the shift goal
- **B:** 550+
- **C:** 350+
- **D:** Below 350
- **F:** Burnout or Caught Red-Handed

Endings are checked in priority order:

1. **Burnout** — Stress reaches 100.
2. **Caught Red-Handed** — a bluff or risky job was caught, and the report is late, Productivity is below 65, or at least two side jobs failed.
3. **Office Legend** — all 8 side jobs complete, report delivered, Productivity 60+, Stress under 75.
4. **Green Thumb** — all plants watered, report delivered, Productivity 40+, Stress under 75.
5. **Professional Fraud** — at least two successful bluffs, or caught with at least one successful bluff.
6. **Employee of the Month** — report delivered, Productivity 75+, Stress under 45, no caught state, at most one successful bluff.
7. **Corporate Actor** — spun metrics or presence work, Productivity below 55, and no caught state.
8. **Coffee Survivor** — finish at 5:00 with Stress at 75 or higher.
9. **Quiet Achiever** — report delivered, Productivity 55+, Stress under 75, and no caught state.
10. **Clock-Out Hero** — the fallback ending for surviving until 5:00.

## Local Storage

| Key | Contents |
| --- | --- |
| `fakeItTill5.leaderboard.v1` | Local top-ten scores |
| `fakeItTill5.career.v1` | Lifetime totals, achievements, ending discovery, best score/grade, daily best and streak |
| `fakeItTill5.initials` | Saved leaderboard initials |
| `fakeItTill5.muted` | Sound preference |

Career storage tolerates corrupt or missing JSON and falls back to a fresh career file.

## Project Structure

```text
.github/workflows/deploy.yml  Test, build, and GitHub Pages deployment
assets/                       Imersa office pack plus generated characters and map shell
scripts/build_characters.py   Rebuilds four NPC sprite sheets from the supplied worker sheet
scripts/build_office_shell.py Builds office_shell.png from the supplied tilesets
src/main.js                   Phaser bootstrap and game wiring
src/game/content.js           Characters, tasks, props, twists, directives, events, endings, dialogue
src/game/GameState.js         Core rules: clock, Productivity, Stress, AI, side jobs, directives, events, scoring, endings
src/game/career.js            Persistent career file, achievements, ending discovery, daily streaks
src/game/leaderboard.js       Local leaderboard sanitization and persistence
src/game/map.js               Office layout, collisions, prop interactions, NPC routes, break zones
src/game/OfficeScene.js       Phaser scene: map, movement, collisions, NPCs, camera, awareness, next-step marker
src/game/AudioManager.js      Procedural Web Audio sound effects
src/ui/GameUI.js              HUD, objective strip, Shift Details modal, dialogue, career modal, ending screens
src/ui/TaskMinigames.js       Timing, sequence, sort, spin, scan, dial, water, match, and mash minigames
src/ui/icons.js               Inline SVG interface icons
src/style.css                 Corporate navy/cream/amber UI, non-overlapping HUD layout, and responsive/mobile rules
tests/                        Node tests for rules, replayability, career, scoring, map, routes, minigames, assets
```

## Testing and Deployment

```bash
npm test       # Node test suite
npm run build  # Production Vite bundle
```

Push to `main` or `master` and enable **Settings → Pages → Source: GitHub Actions**. The workflow in `.github/workflows/deploy.yml` runs the tests, builds with Vite, and deploys `dist/`. `vite.config.js` uses `base: "./"` so the build works from a repository subpath.

## Asset Attribution

**Office Pixel Art by Imersa Studios** — <https://imersastudios.itch.io/office-pixel-art>

The supplied `office_worker` sheet is used as the player. Michael, Sarah, Jessica, and Alex are edited derivatives of that sprite (palette, hair, glasses, headphones, and uniform variations) generated by `scripts/build_characters.py`. The asset pack license is preserved in `assets/LICENSE.txt`.
