# Fake It Till 5

A fast 2D browser social-stealth and time-management game about surviving one absurd 9-to-5 shift. Patch the weekly report by **2:00 PM**, manage your office meters, handle random complications, and make it to 5:00 without burning out or getting exposed.

Built with **Phaser 3.90**, **Vite**, vanilla JavaScript, and `localStorage`. The current build is fully client-side: no backend, multiplayer, account system, or live generative API is required. The in-world **NORTHSTAR AI** is a deterministic local system with prompt routing, internal context, and audits.

## Current Status

- **Playable:** Full opening, 3-minute shift, minigames, manager-office capers, NORTHSTAR AI, career progression, daily shifts, leaderboards, and six endings.
- **Decluttered HUD:** One compact status row and one objective strip. The shift tracker and minimap live in a Shift Details modal, and notifications temporarily replace the objective strip instead of floating over the floor.
- **Clear objective flow:** A five-step path from talking to Michael through patching the report and surviving until 5:00, with urgent overrides for Stress, Suspicion, idling, and missed deadlines.
- **AI mode:** Local deterministic NORTHSTAR AI. No API key or network request is used today.
- **No AI currency:** NORTHSTAR AI is always available, logs every use, and schedules an AI Audit on the third use.
- **No visible chat history:** A compact internal context buffer keeps recent dialogue available for future AI providers. It is never rendered as a thread panel.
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
| Open Shift Details, tracker, and minimap | `SHIFT` button in the top HUD |
| Dismiss or cycle a notification | Click the notice strip |
| Timing minigame | Click `LOCK SCRIPT` or press `Space` / `Enter` |
| Sequence minigames | Click a folder/port or press `1`–`4` |
| Sort and spin minigames | Click an answer or press `1`–`3` |
| Pause / close panel or modal | `Esc` |

Keyboard shortcuts are ignored while a text input is focused, so typing a prompt cannot trigger game actions.

## The Shift Loop

The objective strip at the top of the screen always shows the next step:

1. **Talk to Michael** — walk up to him and press `E`.
2. **Answer Alex** — find Alex on the floor and press `E`.
3. **Get your assignment** — return to Michael and press `E`.
4. **Patch the report** — go to your workstation and finish the timing minigame before **2:00 PM**.
5. **Survive until 5:00** — keep Stress under 75 and Suspicion under 80 while handling complications, side jobs, quick chats, NORTHSTAR AI, break-room recovery, and manager-office capers.

Urgent situations override the normal step with a direct instruction:

- **Stress at 75+:** Take a break at the break station in the bottom-right room.
- **Suspicion at 80+:** Lay low and avoid Michael and Jessica.
- **Idle for 4+ seconds:** Start an activity before idle pressure burns Stress.
- **Missed the 2:00 deadline:** Survive until 5:00 with your meters intact.

The yellow **NEXT** marker on the floor mirrors the objective. It points to the current intro contact, the break station when Stress is high, or your desk while the report is due. The shift clock does not start until Michael gives you the assignment.

## HUD and Objective Flow

The live HUD is intentionally limited to two compact rows at the top of the stage:

- **Status row:** workday clock, Reputation / Suspicion / Stress / Productivity meters, and buttons for `SHIFT`, sound, and pause.
- **Objective strip:** step tag, one clear action title, a one-line hint, and compact goal chips for the report, Stress, and Suspicion.

The game viewport sits below the HUD instead of underneath it, so characters and props are never hidden behind interface panels.

- **Shift Details modal:** open with `SHIFT` to pause the clock and view the shift tracker: report automation, complications, directives, office twist, stats, and the floor minimap.
- **Notifications:** important events temporarily replace the objective strip inside the HUD for up to 2.8 seconds. Click the strip to skip to the next notice.
- **Mobile:** the objective strip condenses by hiding the hint and goal chips while keeping movement controls clear.

## Run Structure and Replayability

Every run is assembled from seeded content so two shifts do not play the same way:

- **16 complications with 5 drawn per shift.** Complications trigger on activity thresholds and save relevant context for NORTHSTAR AI.
- **8 office twists**, one active per shift. Twists change awareness, idle pressure, cabinet risk, break relief, or AI audits.
- **6 shift directives**, with **2 selected per run**. They reward AI use, cabinet capers, socializing, side jobs, clean play, and spinning bad numbers.
- **5 side jobs** alongside the core report, each tied to a prop and a minigame.
- **7 interactive props**, each serving a side job or utility. Props no longer run separate performance scenes.
- **6 possible office pranks** when cracking Michael's cabinet.
- **Standard and Daily Shift modes.** Daily runs use the same date seed for everyone that day and track a consecutive-day streak.
- **Persistent Career File** with 7 achievements, ending discovery, lifetime totals, best score, best grade, daily bests, and streaks.
- **Six endings and letter grades** from S through F, plus a local top-10 leaderboard.

## Tasks and Minigames

| Task | Location / Prop | Minigame | Purpose |
| --- | --- | --- | --- |
| Weekly Report Automation | Your workstation | Timing | Core deliverable; lock the script in the green zone 4 times before 2:00 PM |
| Sync the Projector | Meeting Room Tech | Sequence | Save the 3:00 demo and earn Productivity |
| Compliance Filing | People Ops Files | Sort | File documents under HR, Finance, and Legal |
| Snoop Michael's Calendar | Michael's Desk | Timing | Copy real deadlines and gain intel leverage |
| Fiddle with Michael's Cabinet | Michael's Filing Cabinet | Sequence | Match the folder order and plant a prank |
| Spin the Bad Numbers | Meeting Room Flip Chart | Spin | Choose the most believable corporate spin for alarming metrics |

Minigame difficulty scales with Stress. Higher Stress narrows timing zones, speeds up cursors, shortens sequence windows, and increases penalties. Standing in Michael's sightline makes snooping and cabinet capers harder.

## Props and Utilities

All seven interactive props are reachable and useful:

- **Meeting Room Tech** — start the projector side job.
- **People Ops Files** — start the compliance filing side job.
- **Michael's Desk** — snoop his calendar for leverage and intel.
- **Michael's Filing Cabinet** — crack the folder order and plant one of six office pranks.
- **Office Plant** — search the pot once for a stress-relieving snack.
- **Meeting Room Flip Chart** — start the bad-numbers spin job.
- **Corridor Water Cooler** — work the rumour mill on a cooldown to reveal the next complication.

## Manager's Office Capers

Michael's office contains two high-risk opportunities:

- **Snoop his PC** to copy his real deadlines and gain intel through a timing minigame.
- **Fiddle with his filing cabinet** through a folder-sequence minigame. On success you plant a random prank and learn what is coming next. Michael's office is off-limits while he is watching; getting caught creates Exposure and can fail the caper.

## NORTHSTAR AI

NORTHSTAR AI is the office's in-world copilot. It is free to use, runs entirely in the browser, and creates risk through audit pressure rather than a currency:

- **5 quick actions:** Draft an alibi, Scan floor intel, Send AI status to Michael, Prep an excuse, and Ghostwrite a status email.
- **Free-text prompts:** A prompt field with suggestions, routed locally by keywords for watcher checks, alibis, summaries, roasts, plans, task help, spin advice, and status emails.
- **Internal context only:** Recent dialogue and outcomes are stored in a capped `aiContext` array so a future AI provider can understand the shift. There is no chat-history screen or thread browser.
- **Audit pressure:** The third AI use flags your account and schedules an **AI Audit** with Jessica, adding a new complication even if the normal event deck is exhausted.
- **Prepared excuses:** Asking NORTHSTAR AI for an excuse improves your next bluff instead of spending a resource.

### AI Provider Roadmap

Gemini or Groq support may be added later without changing the current game loop. The local deterministic AI should remain the fallback so the game stays playable offline and in GitHub Pages builds.

When live providers are wired in:

- Put local keys in `.env.local`; `.env` and `.env.*` are ignored by git.
- Use Vite environment names such as `VITE_GEMINI_API_KEY` or `VITE_GROQ_API_KEY`.
- Keep prompts short and structured, and preserve the local fallback when no provider key is configured.
- Pass the internal `aiContext` entries to the provider rather than showing a chat browser.
- For public deployments, prefer a small serverless proxy. Any `VITE_*` value shipped to the browser is visible to players, so production keys should not be embedded directly.

**The current build does not read Gemini or Groq keys yet.** No API integration or secret is included in this repository.

## Characters and Conversations

The player shares Floor 3 with Michael (manager), Sarah (coworker), Jessica (People Ops), and Alex (IT), plus NORTHSTAR AI. Each character has role-specific dialogue, quick-chat topics, and reactions to complications. Conversations update the internal AI context, but there is no visible chat log to manage.

## Idle Pressure and Failure

Being idle is actively dangerous:

- After 4 seconds idle, Stress begins rising.
- After 8 seconds idle, Suspicion also rises.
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
src/game/GameState.js         Core rules: time, meters, AI, side jobs, directives, events, scoring, endings
src/game/career.js            Persistent career file, achievements, ending discovery, daily streaks
src/game/leaderboard.js       Local leaderboard sanitization and persistence
src/game/map.js               Office layout, collisions, prop interactions, NPC routes, break zones
src/game/OfficeScene.js       Phaser scene: map, movement, collisions, NPCs, camera, awareness, next-step marker
src/game/AudioManager.js      Procedural Web Audio sound effects
src/ui/GameUI.js              HUD, objective strip, Shift Details modal, dialogue, career modal, ending screens
src/ui/TaskMinigames.js       Timing, sequence, sort, and spin minigames with Stress-driven tuning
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
