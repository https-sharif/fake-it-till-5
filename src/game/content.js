export const SHIFT_START = 9 * 60;
export const SHIFT_END = 17 * 60;
export const SHIFT_MINUTES = SHIFT_END - SHIFT_START;
export const SHIFT_SECONDS = 180;
export const AUTOMATION_DUE = 14 * 60;
export const LEADERBOARD_KEY = "fakeItTill5.leaderboard.v1";
export const INITIALS_KEY = "fakeItTill5.initials";
export const MUTED_KEY = "fakeItTill5.muted";
export const EVENT_DRAW_COUNT = 5;
export const DAILY_SHIFT_LABEL = "DAILY SHIFT";

export const SHIFT_GOAL = {
  stress: 75,
  productivity: 60,
};

export const PLAYER = {
  id: "player",
  name: "You",
  role: "Junior Analyst (allegedly)",
  color: "#f4bd55",
  sprite: "Characters/office_worker/office_worker.png",
};

export const NPCS = {
  michael: {
    id: "michael",
    name: "Michael",
    role: "Your Manager",
    color: "#f47c68",
    sprite: "Characters/custom/michael_manager.png",
    spawn: { x: 304, y: 626 },
    speed: 38,
    awareness: 112,
  },
  sarah: {
    id: "sarah",
    name: "Sarah",
    role: "Friendly Coworker",
    color: "#50c7bb",
    sprite: "Characters/custom/sarah_coworker.png",
    spawn: { x: 480, y: 620 },
    speed: 34,
    awareness: 58,
  },
  jessica: {
    id: "jessica",
    name: "Jessica",
    role: "HR Representative",
    color: "#c18df1",
    sprite: "Characters/custom/jessica_hr.png",
    spawn: { x: 568, y: 296 },
    speed: 36,
    awareness: 96,
  },
  alex: {
    id: "alex",
    name: "Alex",
    role: "Helpful IT",
    color: "#70c5ec",
    sprite: "Characters/custom/alex_it.png",
    spawn: { x: 624, y: 620 },
    speed: 42,
    awareness: 56,
  },
};

export const TASKS = {
  automation: {
    id: "automation",
    name: "Weekly Report Automation",
    short: "Automation",
    description: "Lock the script in the green zone 4 times.",
    minigame: "timing",
    minigameName: "Patch the Script",
    instruction: "Lock the runner in the green zone 4 times. Stress shrinks the window.",
    duration: 11,
    target: 4,
    accent: "#66d69d",
    core: true,
  },
  projector: {
    id: "projector",
    name: "Meeting Room Setup",
    short: "Projector",
    description: "Repeat the cable sequence and save the 3 PM demo.",
    minigame: "sequence",
    minigameName: "Sync the Projector",
    instruction: "Memorize the port sequence, then repeat it. Stress hides the code sooner.",
    duration: 9,
    target: 4,
    accent: "#70c5ec",
    side: true,
    propId: "meeting_projector",
  },
  filing: {
    id: "filing",
    name: "Compliance Filing",
    short: "Filing",
    description: "Sort a suspicious folder into HR, Finance, and Legal.",
    minigame: "sort",
    minigameName: "Sort the Mystery Folder",
    instruction: "File each document under the right team. Wrong folders cost time.",
    duration: 10,
    target: 4,
    accent: "#c18df1",
    side: true,
    propId: "hr_filing",
    files: [
      { label: "Payroll complaint", category: "HR" },
      { label: "Q3 invoice", category: "FINANCE" },
      { label: "NDA breach", category: "LEGAL" },
      { label: "PTO request", category: "HR" },
      { label: "Expense claim", category: "FINANCE" },
      { label: "Vendor contract", category: "LEGAL" },
    ],
  },
  snoop: {
    id: "snoop",
    name: "Snoop Michael's Calendar",
    short: "Snoop",
    description: "Copy his real deadlines and steal a little leverage.",
    minigame: "scan",
    minigameName: "Find the Real Deadline",
    instruction: "Find the real calendar entry in each grid. Wrong dates burn time.",
    duration: 10,
    target: 3,
    accent: "#f4bd55",
    side: true,
    propId: "manager_pc",
    scanTargets: ["2:00 PM · Consequences", "4:30 PM · Board review", "11:00 AM · Budget cuts"],
    scanDecoys: [
      "9:15 AM · Synergy standup",
      "10:00 AM · Optional mandatory fun",
      "12:00 PM · Sandwich tribunal",
      "1:30 PM · Rebrand the printer",
      "3:00 PM · Demo rehearsal",
      "3:45 PM · Reply-all summit",
      "4:00 PM · Mood forecaster",
      "5:30 PM · Team bonding",
      "8:45 AM · Coffee reconnaissance",
    ],
  },
  caper: {
    id: "caper",
    name: "Fiddle with Michael's Cabinet",
    short: "Cabinet",
    description: "Crack his folder pattern and plant one suspiciously harmless prank.",
    minigame: "dial",
    minigameName: "Crack the Cabinet Lock",
    instruction: "Set the dials to the note: fourth folder, second shelf, seventh file. Michael's office is off-limits while he is watching.",
    duration: 10,
    target: 3,
    accent: "#f4bd55",
    side: true,
    propId: "manager_cabinet",
    dialCode: [4, 2, 7],
    dialNote: "Fourth folder · second shelf · seventh file",
  },
  spin: {
    id: "spin",
    name: "Spin the Bad Numbers",
    short: "Spin",
    description: "Turn four terrible metrics into executive-ready triumphs.",
    minigame: "spin",
    minigameName: "Spin the Bad Numbers",
    instruction: "Pick the most believable corporate spin for each alarming stat. Wrong answers burn time.",
    duration: 10,
    target: 4,
    accent: "#e88b5a",
    side: true,
    propId: "flip_chart",
    prompts: [
      {
        stat: "Weekly active users are down 38%",
        options: [
          { label: "\"Focused retention reset\"", good: true, reply: "Leadership nods. Nobody asks from what." },
          { label: "\"Users are taking a well-earned break\"", good: false, reply: "Someone asks if they are on strike." },
          { label: "\"The graph is facing the wrong way\"", good: false, reply: "IT is called. The graph is not wrong." },
        ],
      },
      {
        stat: "Support tickets doubled overnight",
        options: [
          { label: "\"Customers are deeply engaged\"", good: true, reply: "The phrase 'engagement surplus' enters the minutes." },
          { label: "\"We are finally listening\"", good: false, reply: "A director asks why you were not listening before." },
          { label: "\"That is a rounding error\"", good: false, reply: "It is not. Everyone can see the thousand emails." },
        ],
      },
      {
        stat: "The report has one enormous blank chart",
        options: [
          { label: "\"Placeholder for record growth\"", good: true, reply: "The blank space is immediately described as ambitious." },
          { label: "\"Data is still loading\"", good: false, reply: "The file is local. Nothing is loading." },
          { label: "\"We are protecting the numbers\"", good: false, reply: "Legal leans forward. That sentence will be reviewed." },
        ],
      },
      {
        stat: "Project completion slipped to next quarter",
        options: [
          { label: "\"Extended validation runway\"", good: true, reply: "Nobody knows what a runway is, so it passes." },
          { label: "\"We decided to start over\"", good: false, reply: "A risky amount of honesty for a Monday." },
          { label: "\"The deadline moved itself\"", good: false, reply: "The calendar says otherwise." },
        ],
      },
      {
        stat: "The office has 47 unread compliance modules",
        options: [
          { label: "\"Risk awareness is up 4700%\"", good: true, reply: "Compliance is delighted to hear its emails landed." },
          { label: "\"We are saving them for Audit Week\"", good: false, reply: "Jessica slowly writes down your name." },
          { label: "\"Reading is a continuous journey\"", good: false, reply: "The room loses the will to live." },
        ],
      },
      {
        stat: "The coffee budget has disappeared entirely",
        options: [
          { label: "\"Investing in hydration innovation\"", good: true, reply: "The water cooler is rebranded before lunch." },
          { label: "\"Coffee was never a core value\"", good: false, reply: "A hush falls over every desk on Floor 3." },
          { label: "\"The receipts are in the cloud\"", good: false, reply: "Finance checks the cloud. The cloud says no." },
        ],
      },
    ],
  },
  watering: {
    id: "watering",
    name: "Water Every Office Plant",
    short: "Plants",
    description: "Water every thirsty plant on Floor 3 before they unionize.",
    minigame: "water",
    minigameName: "Plant Rounds",
    instruction: "Click each plant until its water drops are full. Every plant has its own thirst.",
    duration: 12,
    target: 6,
    accent: "#66d69d",
    side: true,
    propId: "office_plant",
    plants: [
      { name: "Analyst Fern", needs: 1 },
      { name: "Meeting Monstera", needs: 2 },
      { name: "People Ops Pothos", needs: 1 },
      { name: "Manager Palm", needs: 3 },
      { name: "Break Room Succulent", needs: 2 },
      { name: "Corridor Ivy", needs: 1 },
    ],
  },
  printer: {
    id: "printer",
    name: "Unjam the Office Printer",
    short: "Printer",
    description: "Pair every error code with the fix before the printer screams again.",
    minigame: "match",
    minigameName: "Printer Whisperer",
    instruction: "Pick an error on the left, then its matching fix on the right. Wrong pairs cost time.",
    duration: 11,
    target: 3,
    accent: "#70c5ec",
    side: true,
    propId: "office_printer",
    pairs: [
      { id: "jam", left: "PAPER JAM", right: "Open tray 2" },
      { id: "toner", left: "TONER LOW", right: "Swap the cartridge" },
      { id: "letter", left: "PC LOAD LETTER", right: "Believe in yourself" },
      { id: "offline", left: "PRINTER OFFLINE", right: "Check the blue cable" },
    ],
  },
  cooler: {
    id: "cooler",
    name: "Refill the Break Room Cooler",
    short: "Cooler",
    description: "Pump fresh water into the cooler before the floor notices it is empty.",
    minigame: "mash",
    minigameName: "Cooler Rush",
    instruction: "Tap Space or click PUMP to refill the cooler before time runs out.",
    duration: 8,
    target: 12,
    accent: "#f4bd55",
    side: true,
    propId: "break_cooler",
  },
};

export const TASK_ORDER = [
  "automation",
  "projector",
  "filing",
  "snoop",
  "caper",
  "spin",
  "watering",
  "printer",
  "cooler",
];
export const SIDE_TASK_IDS = ["projector", "filing", "snoop", "caper", "spin", "watering", "printer", "cooler"];

export const PROP_META = {
  meeting_projector: {
    name: "Meeting Room Tech",
    taskId: "projector",
    risk: "Low · visible work",
  },
  hr_filing: {
    name: "People Ops Files",
    taskId: "filing",
    risk: "Medium · Jessica nearby",
  },
  manager_pc: {
    name: "Michael's Desk",
    taskId: "snoop",
    risk: "High · Michael patrols here",
  },
  office_plant: {
    name: "Office Plants",
    taskId: "watering",
    risk: "Low · quiet corner",
    utility: "stash",
    utilityShort: "Search the pot for your stash",
    utilityCopy: "A stress snack is hidden under the fern.",
  },
  flip_chart: {
    name: "Meeting Room Flip Chart",
    taskId: "spin",
    risk: "Low · meeting room",
  },
  corridor_cooler: {
    name: "Corridor Water Cooler",
    taskId: null,
    risk: "Medium · main corridor",
    utility: "rumor",
    utilityShort: "Work the rumour mill",
    utilityCopy: "Trade a sip of water for intel on the next complication.",
  },
  manager_cabinet: {
    name: "Michael's Filing Cabinet",
    taskId: "caper",
    risk: "High · inside his office",
  },
  office_printer: {
    name: "Office Printer",
    taskId: "printer",
    risk: "Low · IT pod",
  },
  break_cooler: {
    name: "Break Room Cooler",
    taskId: "cooler",
    risk: "Low · break room",
  },
};

export const SHIFT_TWISTS = [
  {
    id: "audit_week",
    title: "Audit Week",
    short: "Jessica checks the fine print. Filing is worth extra Productivity.",
    description: "Audit Week: Jessica is watching the fine print. Filing is worth extra Productivity.",
    modifiers: { filingBonus: 5 },
  },
  {
    id: "demo_day",
    title: "Demo Day",
    short: "The projector job is worth extra Productivity.",
    description: "Demo Day: The meeting projector is your stage and real work earns extra Productivity.",
    modifiers: { projectorBonus: 5 },
  },
  {
    id: "ai_rollout",
    title: "AI Rollout",
    short: "An AI audit is guaranteed. Alibis are extra convincing.",
    description: "AI Rollout: NORTHSTAR AI is live across the floor, alibis land harder, and Jessica will audit your prompts.",
    modifiers: { forceAiEvent: true },
  },
  {
    id: "layoff_rumors",
    title: "Layoff Rumors",
    short: "Idling burns faster. Gossip with Sarah relieves extra Stress.",
    description: "Layoff Rumors: The floor is tense. Idling hurts faster, but Sarah's gossip is stronger.",
    modifiers: { idleScale: 1.35, gossipBonus: 3 },
  },
  {
    id: "coffee_shortage",
    title: "Coffee Shortage",
    short: "Coffee is weaker. Breaks recover less Stress.",
    description: "Coffee Shortage: The machine is struggling, so breaks do not take the edge off.",
    modifiers: { breakScale: 0.65 },
  },
  {
    id: "floor_inspection",
    title: "Floor Inspection",
    short: "Awareness ranges grow. Snooping is riskier.",
    description: "Floor Inspection: Managers see farther and Michael's desk is harder to snoop.",
    modifiers: { awarenessScale: 1.16, snoopRisk: 1.35 },
  },
  {
    id: "reorg_week",
    title: "Reorg Week",
    short: "Michael is territorial. His cabinet caper is riskier.",
    description: "Reorg Week: Michael guards his office like a fiefdom, making the cabinet caper riskier.",
    modifiers: { caperRisk: 1.35, managerAwarenessScale: 1.07 },
  },
  {
    id: "wellness_week",
    title: "Wellness Week",
    short: "Breaks relieve extra Stress. Mandatory wellness is exhausting.",
    description: "Wellness Week: Breaks work harder and every poster says 'breathe.'",
    modifiers: { breakScale: 1.35 },
  },
];

export const AI_ACTIONS = [
  {
    id: "alibi",
    label: "Draft an alibi",
    tag: "LIE",
    hint: "−Stress · logged for audit",
  },
  {
    id: "scan",
    label: "Scan floor intel",
    tag: "SOCIAL",
    hint: "Reveals next complication · logged",
  },
  {
    id: "status",
    label: "Send AI status to Michael",
    tag: "WORK",
    hint: "Productivity boost · once per shift",
  },
  {
    id: "prep",
    label: "Prep an excuse",
    tag: "LIE",
    hint: "Your next bluff gets +12% chance",
  },
  {
    id: "email",
    label: "Ghostwrite a status email",
    tag: "WORK",
    hint: "Productivity boost if you have receipts",
  },
];

export const AI_PROMPT_SUGGESTIONS = [
  "What should I fake next?",
  "Is Michael watching me?",
  "Write an excuse for the water cooler",
  "Roast my productivity",
  "Summarize my shift",
];

export const AUTOMATION_OPTIONS = [
  {
    id: "stackoverflow",
    label: "Patch code from Stack Overflow",
    tag: "WORK",
    hint: "Balanced · +Stress if it fights back",
  },
  {
    id: "ask_alex",
    label: "Ask Alex for help",
    tag: "SOCIAL",
    hint: "Easier if Alex trusts you",
  },
  {
    id: "copy_code",
    label: "Paste sketchy forum code",
    tag: "LIE",
    hint: "High output · high risk",
  },
  {
    id: "no_code",
    label: "Use no-code macros",
    tag: "SAFE",
    hint: "Safest patch · reveals a Python lie",
  },
];

export const OFFICE_PRANKS = [
  "swap his 'Leadership' folder with a takeout menu",
  "label every folder 'Misc. Urgent'",
  "hide his 'World's Okayest Manager' mug inside the tax files",
  "replace his chair-height sticky note with 'ask IT'",
  "file a single spoon under 'Executive Strategy'",
  "turn his motivational calendar to a page about boundaries",
];

export const EVENTS = {
  unexpected_meeting: {
    id: "unexpected_meeting",
    icon: "calendar",
    title: "Surprise Sync",
    speaker: "michael",
    prompt: () =>
      "Michael blocks the hall. \"Mandatory meeting. Now.\"",
    choices: [
      {
        id: "attend",
        label: "Attend",
        tag: "WORK",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 12, productivity: 8, flags: { attendedMeeting: true } },
            "You survive fourteen slides about synergy.",
            "good",
          ),
      },
      {
        id: "skip",
        label: "Hide at your desk",
        tag: "LIE",
        hint: "Lie · +Productivity if unseen",
        resolve: (state) =>
          state.attemptDeception({
            label: "Skipping the meeting",
            baseChance: 0.62,
            success: { productivity: 8 },
            failure: { productivity: -4, stress: 12, flags: { caught: true } },
            successText: "Nobody checks attendance.",
            failureText: "Michael reads your empty chair aloud.",
          }),
      },
      {
        id: "present",
        label: "Present the roadmap",
        tag: "BOLD",
        hint: "Needs Productivity 15",
        resolve: (state) => {
          const ready = state.productivity >= 15;
          return state.applyEffects(
            ready
              ? { stress: 10, productivity: 8 }
              : { stress: 16, productivity: -3 },
            ready
              ? "One real chart. The room buys it."
              : "Wrong slide. You say \"next steps\" four times.",
            ready ? "good" : "bad",
          );
        },
      },
    ],
  },
  coworker_help: {
    id: "coworker_help",
    icon: "help",
    title: "Sarah's SOS",
    speaker: "sarah",
    prompt: () =>
      "Sarah leans over. \"Can you check my campaign numbers?\"",
    choices: [
      {
        id: "help",
        label: "Help her",
        tag: "SOCIAL",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 9, productivity: 6, trust: { sarah: 1 } },
            "You catch a wrong-quarter formula. Sarah owes you.",
            "good",
          ),
      },
      {
        id: "promise",
        label: "Promise to help later",
        tag: "LIE",
        hint: "Lie · −Stress if believed",
        resolve: (state) =>
          state.attemptDeception({
            label: "Promising Sarah help",
            baseChance: 0.66,
            success: { stress: -2 },
            failure: { stress: 10, productivity: -4, flags: { caught: true } },
            successText: "Sarah buys it and gets back to work.",
            failureText: "Sarah copies Michael. The smiley is a threat.",
          }),
      },
      {
        id: "decline",
        label: "Say you're swamped",
        tag: "SAFE",
        hint: "Honest · −Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -2 },
            "Sarah backs off. Mostly.",
            "neutral",
          ),
      },
    ],
  },
  hr_check: {
    id: "hr_check",
    icon: "shield",
    title: "HR Pulse Check",
    speaker: "jessica",
    prompt: () =>
      "Jessica smiles. \"How's your workload?\"",
    choices: [
      {
        id: "honest",
        label: "Be honest",
        tag: "SAFE",
        hint: "−Stress · builds trust",
        resolve: (state) =>
          state.applyEffects(
            { stress: -4, flags: { jessicaTrust: true } },
            "Jessica respects the answer.",
            "good",
          ),
      },
      {
        id: "inflate",
        label: "Say you're crushing it",
        tag: "LIE",
        hint: "Lie · −Stress if believed",
        resolve: (state) =>
          state.attemptDeception({
            label: "Inflating your review",
            baseChance: 0.58,
            success: { stress: -2 },
            failure: { stress: 12, productivity: -4, flags: { caught: true } },
            successText: "Jessica writes \"strategically broad.\"",
            failureText: "Jessica lists everything you haven't finished.",
          }),
      },
      {
        id: "blame",
        label: "Blame onboarding",
        tag: "RISKY",
        hint: "Risky · worse if you're lying",
        resolve: (state) => {
          const extra = state.hasActiveLie("python") ? 6 : 0;
          return state.applyEffects(
            { stress: extra ? 8 : -2 },
            extra
              ? "Jessica spots your self-reported Python sheet."
              : "Jessica blames onboarding too.",
            extra ? "bad" : "neutral",
          );
        },
      },
    ],
  },
  urgent_assignment: {
    id: "urgent_assignment",
    icon: "bolt",
    title: "Urgent Assignment",
    speaker: "michael",
    prompt: () =>
      "Michael drops a folder. \"One-page brief by 5:00.\"",
    choices: [
      {
        id: "accept",
        label: "Accept it",
        tag: "WORK",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { productivity: 20, stress: 14, flags: { urgentAccepted: true } },
            "You produce one sharp page.",
            "good",
          ),
      },
      {
        id: "renegotiate",
        label: "Push back",
        tag: "BOLD",
        hint: "−Stress · −Productivity",
        resolve: (state) =>
          state.applyEffects(
            { stress: -2, productivity: -2 },
            "Michael stares, then mutters \"end of day.\"",
            "neutral",
          ),
      },
      {
        id: "delegate",
        label: "Give it to Alex",
        tag: "LIE",
        hint: "Lie · +Productivity if it lands",
        resolve: (state) =>
          state.attemptDeception({
            label: "Secretly delegating to Alex",
            baseChance: state.flags.alexStalled || state.flags.alexConfessed ? 0.48 : 0.65,
            success: { productivity: 14, stress: 3 },
            failure: { productivity: 2, stress: 12, flags: { caught: true } },
            successText: "Alex writes it and signs your initials.",
            failureText: "Alex forwards the chain to Michael.",
          }),
      },
    ],
  },
  workplace_rumour: {
    id: "workplace_rumour",
    icon: "chat",
    title: "Watercooler Wire",
    speaker: "sarah",
    prompt: () =>
      "Sarah whispers: \"Finance is falling apart.\"",
    choices: [
      {
        id: "investigate",
        label: "Check the shared drive",
        tag: "SOCIAL",
        hint: "−Stress · +Productivity",
        resolve: (state) =>
          state.applyEffects(
            { stress: -2, productivity: 4 },
            "The renewal is late, not dead.",
            "good",
          ),
      },
      {
        id: "spread",
        label: "Spread it",
        tag: "LIE",
        hint: "Lie · −Stress if believed",
        resolve: (state) =>
          state.attemptDeception({
            label: "Spreading the rumour",
            baseChance: 0.58,
            success: { stress: -3 },
            failure: { productivity: -4, stress: 10, flags: { caught: true } },
            successText: "Everyone has a version by lunch.",
            failureText: "Finance hears your name before the sentence ends.",
          }),
      },
      {
        id: "ignore",
        label: "Stay out of it",
        tag: "SAFE",
        hint: "Safe · +Productivity",
        resolve: (state) =>
          state.applyEffects(
            { productivity: 6, stress: 2 },
            "You go back to your screen.",
            "neutral",
          ),
      },
    ],
  },
  manager_caught: {
    id: "manager_caught",
    icon: "eye",
    title: "Boss Proximity Alert",
    speaker: "michael",
    prompt: (state) =>
      state.lastContext.inBreakZone || state.lastContext.managerSees
        ? "Michael appears. \"Why aren't you working?\""
        : "Michael taps your monitor. \"What are you working on?\"",
    choices: [
      {
        id: "own_up",
        label: "Admit you needed a minute",
        tag: "SAFE",
        hint: "Honest · −Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -5 },
            "Michael sighs. \"Take five minutes.\"",
            "neutral",
          ),
      },
      {
        id: "client_call",
        label: "Invent a client call",
        tag: "LIE",
        hint: "Lie · −Stress if believed",
        resolve: (state) =>
          state.attemptDeception({
            label: "Inventing a client call",
            baseChance: 0.6,
            success: { stress: -3 },
            failure: { stress: 12, productivity: -5, flags: { caught: true } },
            successText: "Michael nods and asks for notes later.",
            failureText: "The calendar is empty.",
          }),
      },
      {
        id: "blame_printer",
        label: "Blame the printer",
        tag: "LIE",
        hint: "Lie · −Stress if believed",
        resolve: (state) =>
          state.attemptDeception({
            label: "Blame the printer",
            baseChance: 0.54,
            success: { stress: -2 },
            failure: { stress: 10, productivity: -3, flags: { caught: true } },
            successText: "Michael rolls his eyes and moves on.",
            failureText: "The printer works fine. Michael holds up proof.",
          }),
      },
    ],
  },
  ai_audit: {
    id: "ai_audit",
    icon: "terminal",
    title: "AI Audit",
    speaker: "jessica",
    prompt: (state) =>
      state.aiUses > 0
        ? "Jessica turns her screen toward you. \"Explain these NORTHSTAR AI prompts.\""
        : "Jessica checks your monitor. \"You're not letting the AI do your job, are you?\"",
    choices: [
      {
        id: "own",
        label: "Call it a copilot",
        tag: "SAFE",
        hint: "Safer with light AI use",
        resolve: (state) => {
          const clean = state.aiUses <= 1;
          return state.applyEffects(
            clean
              ? { productivity: 2, stress: 2 }
              : { productivity: -2, stress: 6 },
            clean
              ? "Jessica accepts \"copilot.\" Your prompts look almost professional."
              : "Jessica counts the prompts out loud. There are a lot of prompts.",
            clean ? "good" : "bad",
          );
        },
      },
      {
        id: "deny",
        label: "Deny using AI",
        tag: "LIE",
        hint: "Caught if the logs are hot",
        resolve: (state) =>
          state.attemptDeception({
            label: "Denying AI use",
            baseChance: state.aiUses >= 2 ? 0.32 : 0.76,
            success: { stress: -2 },
            failure: { stress: 14, productivity: -4, flags: { aiAuditFailed: true, caught: true } },
            successText: "The logs are vague enough. Jessica moves on.",
            failureText: "The log timestamps line up perfectly with your story.",
          }),
      },
      {
        id: "blame_alex",
        label: "Blame Alex's shortcut",
        tag: "RISKY",
        hint: "Costs Alex's trust",
        resolve: (state) => {
          const trusted = state.trust.alex > 0;
          return state.applyEffects(
            { stress: trusted ? 3 : 10, trust: { alex: -1 } },
            trusted
              ? "Alex backs up the story with a sigh you will remember."
              : "Alex says he has never seen that shortcut in his life.",
            trusted ? "neutral" : "bad",
          );
        },
      },
    ],
  },
  printer_flare: {
    id: "printer_flare",
    icon: "printer",
    title: "Printer Meltdown",
    speaker: "sarah",
    prompt: () =>
      "The printer screams. Sarah winces. \"Did you send a 400-page draft?\"",
    choices: [
      {
        id: "fix",
        label: "Unplug it like you mean it",
        tag: "WORK",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 8, productivity: 4 },
            "You slap the printer once. It obeys. Sarah salutes.",
            "good",
          ),
      },
      {
        id: "blame_printer",
        label: "Blame the printer",
        tag: "LIE",
        hint: "Lie · +Stress",
        resolve: (state) =>
          state.attemptDeception({
            label: "Blame the printer",
            baseChance: 0.58,
            success: { stress: -2 },
            failure: { stress: 10, productivity: -4, flags: { caught: true } },
            successText: "Everyone agrees the printer has always been political.",
            failureText: "Your draft is still warm in the tray. Sarah reads the header.",
          }),
      },
      {
        id: "escape",
        label: "Walk away quickly",
        tag: "SAFE",
        hint: "−Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -4 },
            "You leave the screaming behind. It follows you in spirit.",
            "neutral",
          ),
      },
    ],
  },
  mandatory_fun: {
    id: "mandatory_fun",
    icon: "users",
    title: "Mandatory Fun",
    speaker: "sarah",
    prompt: () =>
      "Sarah claps twice. \"Team-building! Trust falls in the break room. Attendance is mandatory!\"",
    choices: [
      {
        id: "participate",
        label: "Catch someone",
        tag: "SOCIAL",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 9, productivity: 2, trust: { sarah: 1 } },
            "You catch Sarah. She tells everyone you have \"leadership presence.\"",
            "good",
          ),
      },
      {
        id: "fake_call",
        label: "Take a fake client call",
        tag: "LIE",
        hint: "Lie · +Stress",
        resolve: (state) =>
          state.attemptDeception({
            label: "Faking a client call",
            baseChance: 0.56,
            success: { stress: -3 },
            failure: { stress: 10, productivity: -4, flags: { caught: true } },
            successText: "You pace by the window with a very serious coffee.",
            failureText: "Sarah asks which client. You say \"the big one.\" Nobody believes you.",
          }),
      },
      {
        id: "observe",
        label: "Clap from the doorway",
        tag: "SAFE",
        hint: "−Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -3 },
            "You applaud the trust falls without risking your spine.",
            "neutral",
          ),
      },
    ],
  },
  lunch_thief: {
    id: "lunch_thief",
    icon: "coffee",
    title: "Lunchroom Crime Scene",
    speaker: "alex",
    prompt: () =>
      "Alex points at your empty lunch bag. \"Someone in this office is a menace.\"",
    choices: [
      {
        id: "investigate",
        label: "Inspect the break-room trash",
        tag: "SOCIAL",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 5, productivity: 2, trust: { alex: 1 } },
            "You find a fork, a sticky note, and a new respect for forensics.",
            "good",
          ),
      },
      {
        id: "accuse",
        label: "Accuse Finance",
        tag: "LIE",
        hint: "Lie · chaotic",
        resolve: (state) =>
          state.attemptDeception({
            label: "Accusing Finance",
            baseChance: 0.48,
            success: { stress: -2 },
            failure: { stress: 10, productivity: -5, flags: { caught: true } },
            successText: "Finance denies it too fast. The rumour takes off.",
            failureText: "Finance has a timestamped receipt. You do not.",
          }),
      },
      {
        id: "let_go",
        label: "Let it go",
        tag: "SAFE",
        hint: "−Stress · +Productivity",
        resolve: (state) =>
          state.applyEffects(
            { stress: -3, productivity: 2 },
            "You forgive the thief and eat a vending-machine granola bar.",
            "neutral",
          ),
      },
    ],
  },
  standup_volunteer: {
    id: "standup_volunteer",
    icon: "users",
    title: "Standup Volunteer",
    speaker: "michael",
    prompt: () =>
      "Michael claps once. \"Who wants to demo their progress at standup?\"",
    choices: [
      {
        id: "volunteer",
        label: "Volunteer before your brain can stop you",
        tag: "BOLD",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 7, productivity: 8, flags: { standupStar: true } },
            "You say 'data pipeline' three times and point at a confident rectangle. Michael writes 'strong ownership.'",
            "good",
          ),
      },
      {
        id: "volunteer_alex",
        label: "Volunteer Alex on your behalf",
        tag: "LIE",
        hint: "Lie · uses Alex's trust",
        resolve: (state) =>
          state.attemptDeception({
            label: "Volunteering Alex",
            baseChance: state.trust.alex > 0 ? 0.68 : 0.45,
            success: { stress: -2 },
            failure: { stress: 12, productivity: -4, trust: { alex: -1 }, flags: { caught: true } },
            successText: "Alex handles the demo so well that Michael thanks you for delegating.",
            failureText: "Alex says 'I have never seen this project.' The room turns toward you.",
          }),
      },
      {
        id: "eye_contact",
        label: "Become fascinated by your keyboard",
        tag: "SAFE",
        hint: "Safe · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 2 },
            "You type a fake email to your own address. Michael picks Alex.",
            "neutral",
          ),
      },
    ],
  },
  micromanager: {
    id: "micromanager",
    icon: "eye",
    title: "The Percentage",
    speaker: "michael",
    prompt: () =>
      "Michael hovers behind your chair. \"Give me a percentage. How close are we?\"",
    choices: [
      {
        id: "ask_ai",
        label: "Consult NORTHSTAR AI live",
        tag: "WORK",
        hint: "Logged · safer with a clean prompt",
        resolve: (state) => {
          state.aiUses += 1;
          state._trackAiUse("micromanager");
          const result = state.applyEffects(
            { stress: -2 },
            "NORTHSTAR AI answers '87% complete with controlled risk.' Michael respects the decimal.",
            "good",
          );
          state._rememberContext("user", "Consult NORTHSTAR AI live", "ai");
          state._rememberContext("assistant", result.text, "ai");
          return result;
        },
      },
      {
        id: "real_update",
        label: "Give the real number",
        tag: "SAFE",
        hint: "Better with real Productivity",
        resolve: (state) => {
          const solid = state.automationDone || state.productivity >= 18;
          return state.applyEffects(
            solid
              ? { productivity: 2 }
              : { stress: 5 },
            solid
              ? "You give the actual number. Michael is so surprised he forgets to micromanage."
              : "You say 'eleven percent.' Michael asks eleven percent of what. You do not know.",
            solid ? "good" : "bad",
          );
        },
      },
      {
        id: "vague",
        label: "Say 'almost there' with eye contact",
        tag: "LIE",
        hint: "Lie · risky · +Stress",
        resolve: (state) =>
          state.attemptDeception({
            label: "Giving Michael a fake percentage",
            baseChance: state.automationDone ? 0.78 : 0.5,
            success: { stress: -2 },
            failure: { stress: 12, productivity: -5, flags: { caught: true } },
            successText: "Michael accepts 'almost there' as a unit of measurement.",
            failureText: "Michael opens your task list. The progress bar is at 0%.",
          }),
      },
    ],
  },
  fire_drill: {
    id: "fire_drill",
    icon: "alert",
    title: "Fire Drill, Sort Of",
    speaker: "narrator",
    prompt: () =>
      "The fire alarm blares. Michael shouts, \"Everyone out! Bring your laptops!\"",
    choices: [
      {
        id: "evacuate",
        label: "Evacuate calmly with everyone else",
        tag: "SAFE",
        hint: "−Stress · +Productivity",
        resolve: (state) =>
          state.applyEffects(
            { stress: -6, productivity: 2 },
            "You stand in the parking lot holding a cold coffee. It is the most relaxed you have been all day.",
            "good",
          ),
      },
      {
        id: "laptop_hero",
        label: "Grab your laptop and three other laptops",
        tag: "BOLD",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 7, productivity: 5, trust: { alex: 1 } },
            "You save Alex's laptop. The fire marshal calls you 'a lot,' but Alex owes you forever.",
            "good",
          ),
      },
      {
        id: "hide",
        label: "Stay behind and look indispensable",
        tag: "LIE",
        hint: "Lie · huge risk · +Productivity if unseen",
        resolve: (state) =>
          state.attemptDeception({
            label: "Staying behind during the drill",
            baseChance: 0.52,
            success: { productivity: 10, stress: -2 },
            failure: { stress: 14, productivity: -5, flags: { caught: true } },
            successText: "You finish a whole slide while the building empties. When they return, you look expensive.",
            failureText: "The fire marshal finds you at your desk. Michael has to sign a form with your name on it.",
          }),
      },
    ],
  },
  cake_ambush: {
    id: "cake_ambush",
    icon: "coffee",
    title: "Mystery Cake",
    speaker: "sarah",
    prompt: () =>
      "Sarah waves you toward the break room. \"There is cake. Nobody knows whose farewell it is.\"",
    choices: [
      {
        id: "eat",
        label: "Eat cake with professional restraint",
        tag: "SAFE",
        hint: "−Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -7 },
            "You have one slice. Then a second slice, for morale. Jessica photographs the second slice 'for the newsletter.'",
            "neutral",
          ),
      },
      {
        id: "speech",
        label: "Give a heartfelt speech to the mystery guest",
        tag: "BOLD",
        hint: "+Stress · builds trust",
        resolve: (state) =>
          state.applyEffects(
            { stress: 4, trust: { sarah: 1 } },
            "You thank 'whoever this is' for their 'unwavering synergy.' It turns out to be a leaving card for Kevin the printer.",
            "good",
          ),
      },
      {
        id: "allergy",
        label: "Claim a sudden gluten emergency",
        tag: "LIE",
        hint: "Lie · stress relief if believed",
        resolve: (state) =>
          state.attemptDeception({
            label: "Faking a cake allergy",
            baseChance: 0.67,
            success: { stress: -3 },
            failure: { stress: 10, productivity: -4, flags: { caught: true } },
            successText: "Sarah nods sympathetically and eats your slice too.",
            failureText: "Sarah reminds everyone about the birthday cake you ate on Tuesday.",
          }),
      },
    ],
  },
  wifi_outage: {
    id: "wifi_outage",
    icon: "terminal",
    title: "Wi-Fi Outage",
    speaker: "alex",
    prompt: () =>
      "Alex stares at a blinking router. \"Wi-Fi is down, the pipeline is frozen, and Michael is pacing.\"",
    choices: [
      {
        id: "fix_it",
        label: "Help Alex reboot the router",
        tag: "WORK",
        hint: "Better with Alex's trust or intel",
        resolve: (state) => {
          const canFix = state.trust.alex > 0 || state.flags.managerIntel;
          return state.applyEffects(
            canFix
              ? { stress: 5, productivity: 6, trust: { alex: 1 } }
              : { stress: 8, productivity: -2 },
            canFix
              ? "Alex points at the flashing light. You unplug the one cable that matters. The floor erupts in applause."
              : "You reboot the wrong box. The meeting-room projector now shows a fish screensaver.",
            canFix ? "good" : "bad",
          );
        },
      },
      {
        id: "blame_cloud",
        label: "Tell Michael 'the cloud is down'",
        tag: "LIE",
        hint: "Lie · plausible · +Stress",
        resolve: (state) =>
          state.attemptDeception({
            label: "Blaming the cloud",
            baseChance: 0.56,
            success: { stress: -2 },
            failure: { stress: 10, productivity: -4, flags: { caught: true } },
            successText: "Michael nods gravely. 'Cloud,' he repeats, and cancels a meeting.",
            failureText: "Alex silently points to the router, which has a sticky note reading 'NOT THE CLOUD.'",
          }),
      },
      {
        id: "coffee_run",
        label: "Use the outage for a coffee run",
        tag: "SOCIAL",
        hint: "−Stress · builds trust",
        resolve: (state) =>
          state.applyEffects(
            { stress: -8, trust: { alex: 1 } },
            "You return with four coffees. Three people pretend not to be desperate. Alex gives you a thumbs-up.",
            "neutral",
          ),
      },
    ],
  },
  memo_leak: {
    id: "memo_leak",
    icon: "shield",
    title: "The Memo",
    speaker: "jessica",
    prompt: () =>
      "Jessica lowers her voice. \"A memo about 'efficiency opportunities' is circulating. Have you read it?\"",
    choices: [
      {
        id: "deny",
        label: "Deny everything",
        tag: "LIE",
        hint: "Lie · caught if the logs are hot",
        resolve: (state) =>
          state.attemptDeception({
            label: "Denying you saw the memo",
            baseChance: state.aiUses >= 2 ? 0.4 : 0.7,
            success: { stress: -1 },
            failure: { stress: 12, productivity: -5, flags: { caught: true } },
            successText: "Jessica believes you. You have never wanted to read a document less.",
            failureText: "Jessica has a read receipt with your name on it. She turns the screen around slowly.",
          }),
      },
      {
        id: "discuss",
        label: "Ask what 'efficiency' means for you",
        tag: "SOCIAL",
        hint: "−Stress · intel",
        resolve: (state) => {
          const next = state.getNextEventPreview();
          return state.applyEffects(
            { stress: -2, flags: { jessicaTrust: true } },
            `${next ? `Jessica says 'it depends on who is visible.' Next risk: ${next.title}.` : "Jessica says 'it depends on who is visible.' That is not comforting."}`,
            "good",
          );
        },
      },
      {
        id: "shred",
        label: "Offer to 'archive' every copy",
        tag: "RISKY",
        hint: "Works with a prepared excuse",
        resolve: (state) => {
          const smooth = state.preparedExcuses > 0;
          if (smooth) {
            state.preparedExcuses -= 1;
            return state.applyEffects(
              { stress: -2, productivity: 2 },
              "You frame the cleanup as records governance. Jessica lets you take the stack. You keep one copy.",
              "good",
            );
          }
          return state.applyEffects(
            { stress: 4, productivity: -3 },
            "You say 'archive' too eagerly. Jessica writes down the word 'eager.'",
            "bad",
          );
        },
      },
    ],
  },
};

export const EVENT_IDS = Object.keys(EVENTS);

export const SHIFT_DIRECTIVES = {
  cabinet_fiddler: {
    id: "cabinet_fiddler",
    title: "Boss's Drawer",
    description: "Complete the cabinet caper inside Michael's office.",
    target: 1,
  },
  ai_whisperer: {
    id: "ai_whisperer",
    title: "Prompt Engineer",
    description: "Use NORTHSTAR AI 3 times without failing an AI audit.",
    target: 3,
  },
  social_glue: {
    id: "social_glue",
    title: "Social Glue",
    description: "Finish every quick-chat topic with all four coworkers.",
    target: 4,
  },
  side_hustler: {
    id: "side_hustler",
    title: "Side Hustler",
    description: "Complete 2 floor side jobs.",
    target: 2,
  },
  clean_operator: {
    id: "clean_operator",
    title: "Clean Operator",
    description: "Finish at 5:00 with Stress under 40 and no failed side jobs.",
    target: 1,
  },
  green_thumb: {
    id: "green_thumb",
    title: "Green Thumb",
    description: "Water every office plant.",
    target: 1,
  },
};

export const ENDINGS = {
  employee_of_the_month: {
    id: "employee_of_the_month",
    title: "Employee of the Month",
    subtitle: "Suspiciously competent.",
    description:
      "You delivered real work, kept your Stress low, and survived without turning the office into a crime scene. Michael reserves a parking spot in your honor. You do not own a car.",
    accent: "#66d69d",
    stamp: "WINNER",
  },
  quiet_achiever: {
    id: "quiet_achiever",
    title: "Quiet Achiever",
    subtitle: "Under the radar, over the finish line.",
    description:
      "You kept your head down, did enough real work, and avoided becoming a headline. At 5:01 PM, you exhale for the first time since Monday.",
    accent: "#6fc6e8",
    stamp: "SURVIVED",
  },
  green_thumb: {
    id: "green_thumb",
    title: "Green Thumb",
    subtitle: "The office flora owes you everything.",
    description:
      "You kept every leaf alive and still got real work done. The plants have started turning toward you when you walk by. HR has questions about your job title.",
    accent: "#79d68b",
    stamp: "PLANT PARENT",
  },
  office_legend: {
    id: "office_legend",
    title: "Office Legend",
    subtitle: "Every job done. No witnesses.",
    description:
      "You cleared every side job on the floor, from filing to toner to the boss's filing cabinet. By 5:00, the building runs on your unpaid labor.",
    accent: "#f4bd55",
    stamp: "FLOOR HERO",
  },
  corporate_actor: {
    id: "corporate_actor",
    title: "Corporate Actor",
    subtitle: "All presence, no play.",
    description:
      "You mastered the vocabulary, the posture, and the strategic nod. The work itself was mostly a rumor, but everyone would still put you on the client email.",
    accent: "#f4bd55",
    stamp: "CROWD FAVORITE",
  },
  professional_fraud: {
    id: "professional_fraud",
    title: "Professional Fraud",
    subtitle: "Flawless credentials. Questionable everything else.",
    description:
      "You lied, pivoted, and talked your way to 5 PM. The stories mostly held. Somewhere in this building, someone is still trying to verify a single thing you said.",
    accent: "#e5588a",
    stamp: "HIGH RISK",
  },
  caught_red_handed: {
    id: "caught_red_handed",
    title: "Caught Red-Handed",
    subtitle: "All shortcuts, no witnesses left.",
    description:
      "The deadlines slipped, the excuses stopped working, and someone finally compared your story to the calendar. Michael schedules a meeting with a form attached to it.",
    accent: "#f15c67",
    stamp: "WRITTEN UP",
  },
  burnout: {
    id: "burnout",
    title: "Burnout",
    subtitle: "Your brain pulled the fire alarm.",
    description:
      "Too many lies, too much pressure, one email too many. You stop responding somewhere between the coffee machine and your desk. The workday continues without you.",
    accent: "#b995f5",
    stamp: "SHUT DOWN",
  },
  coffee_survivor: {
    id: "coffee_survivor",
    title: "Coffee Survivor",
    subtitle: "Technically still upright.",
    description:
      "You spent the day on the edge of a breakdown and made it to 5:00 anyway. Your inbox is a disaster, but you are vertical and nobody can take that away.",
    accent: "#e88b5a",
    stamp: "STILL STANDING",
  },
  clock_out_hero: {
    id: "clock_out_hero",
    title: "Clock-Out Hero",
    subtitle: "You survived the shift.",
    description:
      "No awards, no scandal, no dramatic exit. You clocked in, made it to 5:00, and left with your badge still working.",
    accent: "#9eb0cc",
    stamp: "SHIFT COMPLETE",
  },
};

export const CHOICE_TAGS = {
  WORK: { label: "WORK", color: "#66d69d" },
  SOCIAL: { label: "SOCIAL", color: "#6fc6e8" },
  SAFE: { label: "SAFE", color: "#b9c4d8" },
  LIE: { label: "LIE", color: "#f15c67" },
  BOLD: { label: "BOLD", color: "#f4bd55" },
  RISKY: { label: "RISKY", color: "#e88b5a" },
};

export const FREE_TALK = {
  michael: {
    prompt: "Michael looks up. \"Make it quick.\"",
    choices: [
      {
        id: "status",
        label: "Give a status update",
        tag: "BOLD",
        hint: "Needs Productivity 28",
        resolve: (state) => {
          const convincing = state.productivity >= 28;
          return state.applyEffects(
            convincing
              ? { productivity: 6 }
              : { stress: 4 },
            convincing
              ? "Three concrete wins. Michael almost nods."
              : "You say \"momentum.\" Michael asks for numbers.",
            convincing ? "good" : "bad",
          );
        },
      },
      {
        id: "feedback",
        label: "Ask what matters",
        tag: "SOCIAL",
        hint: "+Stress · intel",
        resolve: (state) =>
          state.applyEffects(
            { stress: 3 },
            "\"Visibility,\" Michael says. It sounds like a threat.",
            "good",
          ),
      },
      {
        id: "calendar",
        label: "Ask about his calendar",
        tag: "SOCIAL",
        hint: "Intel · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 2, flags: { managerIntel: true } },
            "He has a 2:00 block labeled \"Consequences.\" Good to know.",
            "neutral",
          ),
      },
      {
        id: "cabinet",
        label: "Ask what he keeps in the cabinet",
        tag: "SOCIAL",
        hint: "Intel on the manager office · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 2, flags: { cabinetIntel: true } },
            "Michael smiles. \"Performance folders. Nothing secret.\" He locks the cabinet while maintaining eye contact.",
            "neutral",
          ),
      },
    ],
  },
  sarah: {
    prompt: "Sarah spins around. \"Coffee or gossip?\"",
    choices: [
      {
        id: "gossip",
        label: "Take the gossip break",
        tag: "SOCIAL",
        hint: "−Stress · builds trust",
        resolve: (state) =>
          state.applyEffects(
            { stress: -(6 + (state.twist?.modifiers?.gossipBonus ?? 0)), trust: { sarah: 1 } },
            "Three meetings and one office romance, summarized.",
            "good",
          ),
      },
      {
        id: "campaign",
        label: "Ask about the campaign",
        tag: "SOCIAL",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 2, productivity: 4, trust: { sarah: 1 } },
            "Sarah lights up. You nod at the right times.",
            "good",
          ),
      },
      {
        id: "floor_intel",
        label: "Ask who is watching today",
        tag: "SOCIAL",
        hint: "Reveals the next complication · −Stress",
        resolve: (state) => {
          const next = state.getNextEventPreview();
          return state.applyEffects(
            { stress: -2, trust: { sarah: 1 } },
            next
              ? `Sarah lowers her voice. \"Watch for ${next.title}. Nobody is ready for it.\"`
              : "Sarah lowers her voice. \"At this point, everyone is watching everyone.\"",
            "good",
          );
        },
      },
      {
        id: "cover",
        label: "Ask her to cover for you later",
        tag: "SOCIAL",
        hint: "−Stress · builds trust",
        resolve: (state) =>
          state.applyEffects(
            { stress: -3, trust: { sarah: 1 } },
            "\"If anyone asks, you were in a stakeholder sync with me.\" Sarah pauses. \"What is a stakeholder sync?\"",
            "good",
          ),
      },
    ],
  },
  jessica: {
    prompt: "Jessica looks up. \"Settling in?\"",
    choices: [
      {
        id: "policy",
        label: "Ask how reviews work",
        tag: "SAFE",
        hint: "−Stress · builds trust",
        resolve: (state) =>
          state.applyEffects(
            { stress: -2, flags: { jessicaTrust: true } },
            "The rubric is three words: \"did you deliver?\"",
            "good",
          ),
      },
      {
        id: "great",
        label: "Smile and say \"great\"",
        tag: "SAFE",
        hint: "−Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -2 },
            "Jessica writes \"adjusting well.\" That's either good or bad.",
            "neutral",
          ),
      },
      {
        id: "audit",
        label: "Ask what she's checking",
        tag: "SAFE",
        hint: "Intel · −Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -3, flags: { jessicaIntel: true } },
            state.twist?.id === "audit_week"
              ? "Jessica taps a spreadsheet. \"Everything, technically.\""
              : "Jessica smiles. \"Only the things people hide.\"",
            "neutral",
          ),
      },
      {
        id: "ai_policy",
        label: "Ask how to survive an AI audit",
        tag: "SAFE",
        hint: "Reveals audit rule · −Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -1, flags: { aiAware: true } },
            "\"Keep prompts boring and save your own receipts.\" Jessica hands you a pamphlet titled 'AI Is Not A Personality.'",
            "good",
          ),
      },
    ],
  },
  alex: {
    prompt: "Alex swivels around. \"Need a shortcut?\"",
    choices: [
      {
        id: "shortcut",
        label: "Ask for a shortcut",
        tag: "WORK",
        hint: "+Productivity · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { productivity: 8, stress: 3, trust: { alex: 1 } },
            "Alex teaches one shortcut. You forget the keys, keep the confidence.",
            "good",
          ),
      },
      {
        id: "banter",
        label: "Trade bad tech jokes",
        tag: "SOCIAL",
        hint: "−Stress · builds trust",
        resolve: (state) =>
          state.applyEffects(
            { stress: -5, trust: { alex: 1 } },
            "The bug is a feature. The deadline is a suggestion.",
            "good",
          ),
      },
      {
        id: "ai_logs",
        label: "Ask about NORTHSTAR AI",
        tag: "SAFE",
        hint: "Intel · −Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -1, flags: { aiAware: true } },
            "Alex lowers his voice. \"The AI keeps receipts. Ask for alibis carefully.\"",
            "good",
          ),
      },
      {
        id: "printer",
        label: "Ask him to quietly rescue the report",
        tag: "WORK",
        hint: "+Productivity · −Stress · +Trust",
        resolve: (state) =>
          state.applyEffects(
            { productivity: 6, stress: -2, trust: { alex: 1 } },
            "Alex patches the runner in four seconds, then closes the window like it never happened.",
            "good",
          ),
      },
    ],
  },
};
