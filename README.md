# Fake It Till 5

A fast 2D browser social-stealth and time-management game about surviving one absurd 9-to-5 shift. Automate the weekly report by **2:00 PM**, keep **Stress under 75** and **Suspicion under 80**, complete randomized shift directives, LARP at every prop, raid the manager's office, and talk your way to 5:00 without getting exposed.

Built with **Phaser 3.90**, **Vite**, vanilla JavaScript, and `localStorage`. The current build is fully client-side: no backend, multiplayer, account system, or live generative API is required. The in-world **NORTHSTAR AI** is a deterministic local system with credits, prompt routing, persistent chat threads, and audits.

## Current Status

- **Playable:** Full opening, 3-minute shift, minigames, LARP scenes, manager-office capers, AI copilot, career progression, daily shifts, leaderboards, and six endings.
- **AI mode:** Local deterministic NORTHSTAR AI. No API key or network request is used today.
- **Live providers:** Gemini and Groq integration is planned for a later update. See [AI Provider Roadmap](#ai-provider-roadmap).
- **Deployment:** The included GitHub Actions workflow runs tests, builds with Vite, and deploys to GitHub Pages.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. For verification and a production preview:

```bash
npm test
npm run build
npm run preview
```

## Controls

| Action | Input |
| --- | --- |
| Move | `WASD` / arrow keys / on-screen D-pad |
| Interact | `E` or `Space` / interactive prompt |
| Choose dialogue response | Click or number keys `1`–`3` |
| Open office threads and chat history | `C` |
| Timing minigame | Click `LOCK SCRIPT` or press `Space` / `Enter` |
| Sequence and cabinet-caper minigames | Click a folder/port or press `1`–`4` |
| Sort and spin minigames | Click an answer or press `1`–`3` |
| Pause / close panel or modal | `Esc` |

Keyboard shortcuts are ignored while a text input is focused, so typing a prompt cannot trigger game actions.

## The Shift Loop

1. Walk to Michael by your pod and check in.
2. Decide whether to claim Python expertise.
3. Handle Alex's Python question when he comes over.
4. Accept Michael's weekly-report automation assignment with its **2:00 PM** deadline.
5. Patch the script at your workstation before the deadline.
6. Work the floor until 5:00: side jobs, prop LARPs, coworker threads, NORTHSTAR AI, break-room recovery, and manager-office capers.
7. Survive with Suspicion under 80 and Stress under 75, then collect your grade and ending.

The shift clock does not start until Michael gives you the assignment, so reading the opening dialogue does not consume work time.

## Run Structure and Replayability

Every run is assembled from seeded content so two shifts do not play the same way:

- **16 complications with 5 drawn per shift.** Complications trigger on activity thresholds and append to character threads.
- **8 office twists**, one active per shift. Twists change awareness, idle pressure, LARP payoff, cabinet risk, AI credits, break relief, or AI audits.
- **8 shift directives**, with **2 selected per run**. They reward hot-prop acting, cabinet capers, AI use, socializing, side jobs, clean play, LARP chains, and spinning bad numbers.
- **Randomized hot prop and NPC moods** each shift. The hot prop pays extra when watched; moods change each character's opening message and conversation tone.
- **5 side jobs** alongside the core report, each tied to a prop and a minigame.
- **7 prop LARP scenes** with three approaches per prop.
- **6 possible office pranks** when cracking Michael's cabinet.
- **Standard and Daily Shift modes.** Daily runs use the same date seed for every player that day and track a consecutive-day streak.
- **Persistent Career File** with 8 achievements, ending discovery, mastered props, lifetime totals, best score, best grade, daily bests, and streaks.
- **Six endings and letter grades** from S through F, plus a local top-10 leaderboard.

## Tasks and Minigames

| Task | Location / Prop | Minigame | Purpose |
| --- | --- | --- | --- |
| Weekly Report Automation | Your workstation | Timing | Core deliverable; lock the script in the green zone 4 times before 2:00 PM |
| Sync the Projector | Meeting Room Tech | Sequence | Save the 3:00 demo and earn Productivity and Reputation |
| Compliance Filing | People Ops Files | Sort | File documents under HR, Finance, and Legal |
| Snoop Michael's Calendar | Michael's Desk | Timing | Copy real deadlines and earn AI/intel leverage |
| Fiddle with Michael's Cabinet | Michael's Filing Cabinet | Sequence | Match the folder order, plant a prank, and steal an AI credit |
| Spin the Bad Numbers | Meeting Room Flip Chart | Spin | Choose the most believable corporate spin for alarming metrics |

Minigame difficulty scales with Stress. Higher Stress narrows timing zones, speeds up cursors, shortens sequence windows, and increases penalties. Standing in Michael's sightline makes snooping and cabinet capers harder.

## LARP System and Props

All seven interactive props are reachable and useful:

- **Meeting Room Tech** — rehearse a demo or diagnose a cable that was never plugged in.
- **People Ops Files** — audit the forbidden binder or sort the tabs.
- **Michael's Desk** — study his calendar, rearrange his pens, or fake a spreadsheet fix.
- **Michael's Filing Cabinet** — crack the folder order and plant one of six office pranks.
- **Office Plant** — brief the fern on Q4, inspect a leaf, or whisper encouragement. Search the pot once for a stress snack and an emergency AI credit.
- **Meeting Room Flip Chart** — sell a sad pie chart as strategy or invent a framework.
- **Corridor Water Cooler** — lurk, eavesdrop, and work the rumor mill on a cooldown for hot-bit intel and a public cover story.

LARP outcomes depend on who is watching and which approach you choose:

- **Watched bits** build cover and Reputation; bold choices swing harder.
- **Unseen bits** release Stress and keep you under the radar.
- **The hot prop** pays extra when performed while Michael or Jessica is watching.
- **Different props in sequence** build an act chain; reusing the same prop weakens the bit and eventually creates Suspicion.
- **Cooldowns and idling** reset the chain, preventing prop spam from being a free win.

## Manager's Office Capers

Michael's office contains two high-risk opportunities:

- **Snoop his PC** to copy his real deadlines, gain intel, and earn an AI credit through a timing minigame.
- **Fiddle with his filing cabinet** through a folder-sequence minigame. On success you plant a random prank, earn intel, and leave with a spare AI credit. Michael's office is off-limits while he is watching; getting caught creates Exposure and can fail the caper.

## NORTHSTAR AI

NORTHSTAR AI is the office's in-world copilot. It consumes limited AI credits and currently runs entirely in the browser:

- **5 quick actions:** Draft an alibi, Scan floor intel, Send AI status to Michael, Prep a cover story, and Ghostwrite a status email.
- **Free-text prompts:** A prompt field with suggestions, routed locally by keywords for watcher checks, alibis, summaries, roasts, plans, task help, spin advice, and status emails.
- **Logged conversations:** Every prompt and response is appended to the NORTHSTAR AI thread.
- **Credit economy:** Start with 2 credits (modified by twists), then recover more from the office plant, Michael's cabinet, or certain outcomes.
- **Audit pressure:** The third AI use flags your account and schedules an **AI Audit** with Jessica, adding a new complication even if the normal event deck is exhausted.

### AI Provider Roadmap

Gemini or Groq support may be added later without changing the current game loop. The local deterministic AI should remain the fallback so the game stays playable offline and in GitHub Pages builds.

When live providers are wired in:

- Put local keys in `.env.local`; `.env` and `.env.*` are ignored by git.
- Use Vite environment names such as `VITE_GEMINI_API_KEY` or `VITE_GROQ_API_KEY`.
- Keep prompts short and structured, and preserve the local fallback when no provider key is configured.
- For public deployments, prefer a small serverless proxy. Any `VITE_*` value shipped to the browser is visible to players, so production keys should not be embedded directly.

**The current build does not read Gemini or Groq keys yet.** No API integration or secret is included in this repository.

## Characters and Chat History

The player shares Floor 3 with Michael (manager), Sarah (coworker), Jessica (People Ops), and Alex (IT), plus NORTHSTAR AI.

- Each character has a profile with role, bio, tells, agenda, and seeded past conversation history.
- Every shift starts with a character-specific opener based on that run's mood.
- Intro choices, quick chats, complications, watched LARPs, AI prompts, and ending events append to the relevant thread.
- Open the thread panel with `C` to review profiles and history or start a quick chat.

## Idle Pressure and Failure

Being idle is actively dangerous:

- After 4 seconds idle, Stress begins rising.
- After 8 seconds idle, Suspicion also rises and the LARP chain resets.
- Idling burns the shift clock toward 5:00 and can trigger Burnout before the day ends.
- Stress reaching 100 ends the shift in Burnout; Suspicion reaching 100 or Reputation reaching 0 ends it as Exposed.

## Scoring and Endings

The score is capped at a maximum of 1,000 points:

| Category | Points |
| --- | ---: |
| Productivity | `round(Productivity × 3.5)` |
| Reputation | `round(Reputation × 2.5)` |
| Successful deception | 50 each, capped at 150 |
| Shift directives | 75 each, capped at 150 |
| Remaining composure | `100 − Stress`, clamped to 0–100 |
| Exposure penalties | 0 to −300, based on exposures and Suspicion |

Grades:

- **S:** 880+ with the shift goal and both directives complete
- **A:** 720+ with the shift goal
- **B:** 560+
- **C:** 400+
- **D:** Below 400
- **F:** Exposed or Burnout

Endings:

- **Employee of the Month** — strong real work, high Reputation, low Suspicion and Stress
- **Corporate Actor** — high Reputation with weak output or a modest number of deceptions
- **Quiet Achiever** — enough real work while staying under the radar
- **Professional Fraud** — multiple deceptions, exposures, or high Suspicion
- **Exposed** — Suspicion reaches 100, Reputation hits 0, or the shift ends with Suspicion at 80+
- **Burnout** — Stress reaches 100

## Local Storage

| Key | Contents |
| --- | --- |
| `fakeItTill5.leaderboard.v1` | Local top-ten scores |
| `fakeItTill5.career.v1` | Lifetime totals, achievements, ending discovery, mastered props, best score/grade, daily best and streak |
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
src/game/content.js           Characters, profiles, tasks, props, twists, directives, events, endings, dialogue
src/game/GameState.js         Core rules: time, meters, LARP, AI, side jobs, directives, events, scoring, endings
src/game/career.js            Persistent career file, achievements, ending discovery, daily streaks
src/game/leaderboard.js       Local leaderboard sanitization and persistence
src/game/map.js               Office layout, collisions, prop interactions, NPC routes, break zones
src/game/OfficeScene.js       Phaser scene: map, movement, collisions, NPCs, camera, awareness, idle context
src/game/AudioManager.js      Procedural Web Audio sound effects
src/ui/GameUI.js              HUD, agenda, dialogue, threads, career modal, leaderboard, ending screens
src/ui/TaskMinigames.js       Timing, sequence, sort, and spin minigames with Stress-driven tuning
src/ui/icons.js               Inline SVG interface icons
src/style.css                 Corporate navy/cream/amber UI and responsive/mobile rules
tests/                        Node tests for rules, replayability, career, scoring, map, routes, minigames, assets
```

## Testing and Deployment

```bash
npm test       # Node test suite
npm run build  # Production Vite bundle
```

Push to `main` or `master` and enable **Settings → Pages → Source: GitHub Actions**. The workflow in `.github/workflows/deploy.yml` runs the tests, builds with Vite, and deploys `dist/`. `vite.config.js` uses `base: "./"` so the build works from a repository subpath.

## Asset Credit

**Office Pixel Art by Imersa Studios** — <https://imersastudios.itch.io/office-pixel-art>

The supplied `office_worker` sheet is used as the player. Michael, Sarah, Jessica, and Alex are edited derivatives of that sprite (palette, hair, glasses, headphones, and uniform variations) generated by `scripts/build_characters.py`. The asset pack license is preserved in `assets/LICENSE.txt`.
