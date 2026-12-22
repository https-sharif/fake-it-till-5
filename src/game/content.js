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
  suspicion: 80,
  stress: 75,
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

export const NPC_PROFILES = {
  michael: {
    bio: "Your manager. Believes visibility is a personality and calendars are legal contracts.",
    tell: "Looks at his watch whenever he is about to ask for something unreasonable.",
    agenda: "Get the weekly report automated before his 2:00 PM 'Consequences' block.",
    history: [
      { from: "them", stamp: "YESTERDAY · 4:12 PM", text: "Reminder: the weekly report is due Friday. Automate it if you can." },
      { from: "them", stamp: "TODAY · 8:36 AM", text: "Standup moved to 9:15. Bring outcomes, not updates." },
      { from: "them", stamp: "TODAY · 8:44 AM", text: "I have booked a 2:00 PM block called 'Consequences.'" },
      { from: "them", stamp: "TODAY · 8:52 AM", text: "Also, the Python migration is top priority. You know Python." },
    ],
  },
  sarah: {
    bio: "Friendly coworker and the floor's unofficial news agency. Trades gossip for cover.",
    tell: "Twirls her badge when she knows something she should not.",
    agenda: "Finish the campaign deck while finding out which prop is today's hot bit.",
    history: [
      { from: "them", stamp: "YESTERDAY · 3:05 PM", text: "Did Finance really expense an office plant as 'growth'?" },
      { from: "them", stamp: "TODAY · 8:21 AM", text: "Coffee machine is on strike. The water cooler is staging a comeback." },
      { from: "them", stamp: "TODAY · 8:40 AM", text: "If you hear the word 'synergy' today, immediately look busy." },
      { from: "them", stamp: "TODAY · 8:55 AM", text: "I'll tell you which prop is hot if you cover my afternoon." },
    ],
  },
  jessica: {
    bio: "People Ops. Smiles like a policy document and remembers every prompt you have ever sent.",
    tell: "Says 'friendly reminder' right before investigating you.",
    agenda: "Complete the compliance sweep and audit NORTHSTAR AI usage.",
    history: [
      { from: "them", stamp: "YESTERDAY · 5:02 PM", text: "Policy reminder: AI tools are permitted, logged, and definitely audited." },
      { from: "them", stamp: "TODAY · 8:18 AM", text: "Please complete your self-review before 5:00 PM." },
      { from: "them", stamp: "TODAY · 8:35 AM", text: "I'll be popping by for a friendly compliance chat." },
      { from: "them", stamp: "TODAY · 8:50 AM", text: "Friendly reminder: 'friendly' is not optional." },
    ],
  },
  alex: {
    bio: "IT. Keeps the office running with duct tape, spite, and one suspiciously good shortcut.",
    tell: "Starts sentences with 'technically' when he is about to save you.",
    agenda: "Survive ticket backlog and find out who taught the printer to scream.",
    history: [
      { from: "them", stamp: "YESTERDAY · 4:48 PM", text: "Whoever named the printer 'Kevin' owes me a new soul." },
      { from: "them", stamp: "TODAY · 8:20 AM", text: "I pushed the weekly report script. It works on my machine." },
      { from: "them", stamp: "TODAY · 8:42 AM", text: "Heads up: Michael's calendar is not as private as he thinks." },
      { from: "them", stamp: "TODAY · 8:56 AM", text: "If you need a shortcut, ask before the Wi-Fi dies." },
    ],
  },
};

export const AI_PROFILE = {
  name: "NORTHSTAR AI",
  role: "Office Copilot · Logged & Audited",
  history: [
    { from: "ai", stamp: "YESTERDAY · 5:00 PM", text: "Shift summary archived. You told eleven people you were 'aligning stakeholders.'" },
    { from: "ai", stamp: "TODAY · 8:30 AM", text: "NORTHSTAR AI online. Credits replenished. Every prompt is logged with your employee ID." },
    { from: "ai", stamp: "TODAY · 8:45 AM", text: "Suggestion: answer all manager questions with a percentage, then walk briskly." },
  ],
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
    minigame: "timing",
    minigameName: "Copy the Calendar",
    instruction: "Lock the cursor 3 times. Stay quick; Michael's desk is not yours.",
    duration: 8,
    target: 3,
    accent: "#f4bd55",
    side: true,
    propId: "manager_pc",
  },
  caper: {
    id: "caper",
    name: "Fiddle with Michael's Cabinet",
    short: "Cabinet",
    description: "Crack his folder pattern and plant one suspiciously harmless prank.",
    minigame: "sequence",
    minigameName: "Fiddle with the Boss's Cabinet",
    instruction: "Memorize the folder order, then repeat it. Michael's office is off-limits while he is watching.",
    duration: 9,
    target: 4,
    accent: "#f4bd55",
    side: true,
    propId: "manager_cabinet",
    sequence: ["REVIEWS", "PAYROLL", "PIZZA", "LAWSUIT"],
    sequenceColors: ["#70c5ec", "#66d69d", "#f4bd55", "#f15c67"],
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
};

export const TASK_ORDER = ["automation", "projector", "filing", "snoop", "caper", "spin"];
export const SIDE_TASK_IDS = ["projector", "filing", "snoop", "caper", "spin"];

export const PROP_META = {
  meeting_projector: {
    name: "Meeting Room Tech",
    taskId: "projector",
    larpShort: "Rehearse the demo",
    larp: "rehearse a serious nod at the blank screen",
    risk: "Low · visible work",
    larpScene: {
      prompt: "The projector is blank and the meeting is in twenty minutes. Who is your character?",
      choices: [
        { id: "director", label: "The auteur: 'We are going minimal this quarter.'", tag: "BOLD", hint: "Watched: strong cover · Unseen: pure theatre", flavor: "declare the blank screen a bold creative choice" },
        { id: "tech", label: "The tech whisperer: unplug it and frown", tag: "WORK", hint: "Reliable · lower swing", flavor: "diagnose a cable that was never plugged in" },
        { id: "rehearse", label: "The keynote speaker: rehearse the nod", tag: "SAFE", hint: "Stress relief when nobody official is watching", flavor: "rehearse a keynote speech to eight empty chairs" },
      ],
    },
  },
  hr_filing: {
    name: "People Ops Files",
    taskId: "filing",
    larpShort: "Audit a binder",
    larp: "audit a binder titled 'Do Not Audit'",
    risk: "Medium · Jessica nearby",
    larpScene: {
      prompt: "A binder marked 'DO NOT AUDIT' sits alone in People Ops. How do you look extremely employed?",
      choices: [
        { id: "regulator", label: "Read it like a regulator who found a typo", tag: "BOLD", hint: "Watched: big cover · Unseen: suspicious", flavor: "annotate the forbidden binder with grave authority" },
        { id: "process", label: "Straighten the tabs into perfect order", tag: "WORK", hint: "Reliable · low risk", flavor: "reorder the tabs into an unassailable rainbow" },
        { id: "decoy", label: "Pretend to search for a missing receipt", tag: "SAFE", hint: "Low risk · small stress relief", flavor: "hunt for a receipt that has never existed" },
      ],
    },
  },
  manager_pc: {
    name: "Michael's Desk",
    taskId: "snoop",
    larpShort: "Fiddle with his desk",
    larp: "rearrange his pens and nod at the monitor",
    risk: "High · Michael patrols here",
    larpScene: {
      prompt: "Michael's monitor is unlocked and his chair is still warm. What is the bit?",
      choices: [
        { id: "calendar", label: "Study his calendar like it owes you answers", tag: "BOLD", hint: "Watched: big Reputation · High risk", flavor: "squint at his calendar with the gravity of an auditor" },
        { id: "pens", label: "Rearrange the pens by threat level", tag: "RISKY", hint: "Bigger LARP swing · +Suspicion if seen", flavor: "sort his pens from 'urgent' to 'mildly threatening'" },
        { id: "typing", label: "Pretend to fix a typo in his spreadsheet", tag: "SAFE", hint: "Low risk · stress relief", flavor: "mouth a silent 'there' at a blank spreadsheet" },
      ],
    },
  },
  office_plant: {
    name: "Office Plant",
    taskId: null,
    larpShort: "Inspect the plant",
    larp: "whisper encouragement to the plant",
    risk: "Low · quiet corner",
    utility: "stash",
    utilityShort: "Search the pot for your stash",
    utilityCopy: "One emergency AI credit and a stress snack are hidden here.",
    larpScene: {
      prompt: "The office fern has seen everything. What kind of plant parent are you today?",
      choices: [
        { id: "consultant", label: "Brief the plant on Q4 deliverables", tag: "BOLD", hint: "Watched: absurdly convincing", flavor: "brief the fern on its Q4 growth targets" },
        { id: "botanist", label: "Inspect a leaf like a concerned scientist", tag: "WORK", hint: "Reliable cover · small stress relief", flavor: "inspect one leaf with scientific concern" },
        { id: "whisper", label: "Whisper 'we are both surviving today'", tag: "SAFE", hint: "Stress relief · no reputation if seen", flavor: "whisper 'we are both surviving today' to the fern" },
      ],
    },
  },
  flip_chart: {
    name: "Meeting Room Flip Chart",
    taskId: "spin",
    larpShort: "Study the flip chart",
    larp: "pretend the flip chart contains a breakthrough",
    risk: "Low · meeting room",
    larpScene: {
      prompt: "The flip chart is empty except for a doodle of a sad pie chart. Sell the moment.",
      choices: [
        { id: "visionary", label: "Circle the doodle: 'This is the strategy.'", tag: "BOLD", hint: "Watched: big cover · Unseen: still funny", flavor: "circle a sad pie chart and call it the strategy" },
        { id: "workshop", label: "Add three arrows and a fake framework", tag: "WORK", hint: "Reliable · lower swing", flavor: "draw three arrows and name the framework after yourself" },
        { id: "ponder", label: "Stare at the blank page like it is loading", tag: "SAFE", hint: "Low risk · stress relief", flavor: "stare at the blank page until it feels observed" },
      ],
    },
  },
  corridor_cooler: {
    name: "Corridor Water Cooler",
    taskId: null,
    larpShort: "Lurk by the cooler",
    larp: "stare at the cooler like it owes you data",
    risk: "Medium · main corridor",
    utility: "rumor",
    utilityShort: "Work the rumour mill",
    utilityCopy: "Trade a sip of water for next-risk intel and hot-bit chatter.",
    larpScene: {
      prompt: "Two managers are approaching the cooler. How do you turn hydration into visibility?",
      choices: [
        { id: "sync", label: "Start an impromptu 'alignment huddle'", tag: "BOLD", hint: "Watched: big cover · Unseen: awkward", flavor: "host an impromptu alignment huddle with a paper cup" },
        { id: "thirst", label: "Refill slowly and nod at quarterly numbers", tag: "WORK", hint: "Reliable · lower swing", flavor: "nod thoughtfully at numbers nobody mentioned" },
        { id: "hide", label: "Pretend the cooler is a complicated machine", tag: "SAFE", hint: "Low risk · stress relief", flavor: "inspect the cooler like it needs a firmware update" },
      ],
    },
  },
  manager_cabinet: {
    name: "Michael's Filing Cabinet",
    taskId: "caper",
    larpShort: "Tidy his cabinet",
    larp: "straighten Michael's files into a suspiciously specific order",
    risk: "High · inside his office",
    larpScene: {
      prompt: "Michael's cabinet is unlocked. Every folder is labeled with a threat level. Pick your character.",
      choices: [
        { id: "reorg", label: "Alphabetize his secrets by embarrassment", tag: "BOLD", hint: "Watched: huge cover · Very high risk", flavor: "alphabetize his secrets by embarrassment level" },
        { id: "audit", label: "Tidy the folders like a compliance hero", tag: "WORK", hint: "Reliable cover · medium risk", flavor: "tidy his folders with the confidence of a compliance hero" },
        { id: "stapler", label: "Pretend you are only looking for a stapler", tag: "SAFE", hint: "Low risk · stress relief", flavor: "rifle through the cabinet for a stapler that is on the desk" },
      ],
    },
  },
};

export const HOT_PROP_IDS = Object.keys(PROP_META);

export const SHIFT_TWISTS = [
  {
    id: "audit_week",
    title: "Audit Week",
    short: "Jessica checks the fine print. Filing clears extra Suspicion.",
    description: "Audit Week: Jessica is watching the fine print. Filing clears extra Suspicion.",
    modifiers: { filingBonus: 5, suspicionGain: 1.12 },
  },
  {
    id: "demo_day",
    title: "Demo Day",
    short: "The projector job is worth extra Reputation.",
    description: "Demo Day: The meeting projector is your stage and real work earns extra Reputation.",
    modifiers: { projectorBonus: 5 },
  },
  {
    id: "ai_rollout",
    title: "AI Rollout",
    short: "NORTHSTAR AI gets +1 credit. An AI audit is guaranteed.",
    description: "AI Rollout: NORTHSTAR AI has an extra credit, and Jessica will audit your prompts.",
    modifiers: { aiCredits: 1, forceAiEvent: true },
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
    short: "Coffee is weaker. LARP bits are extra convincing.",
    description: "Coffee Shortage: The machine is struggling, but everyone is easier to fool with busywork.",
    modifiers: { breakScale: 0.65, larpBonus: 2 },
  },
  {
    id: "floor_inspection",
    title: "Floor Inspection",
    short: "Awareness ranges grow. Snooping is riskier; hot bits hit harder.",
    description: "Floor Inspection: Managers see farther, Snooping is riskier, and the hot prop pays extra.",
    modifiers: { awarenessScale: 1.16, snoopRisk: 1.35, hotspotBonus: 2 },
  },
  {
    id: "reorg_week",
    title: "Reorg Week",
    short: "Michael is territorial. His cabinet pays an extra AI credit, but the caper is riskier.",
    description: "Reorg Week: Michael guards his office like a fiefdom. The cabinet caper is riskier and pays an extra AI credit.",
    modifiers: { caperRisk: 1.35, caperAiCredits: 1, managerAwarenessScale: 1.07 },
  },
  {
    id: "wellness_week",
    title: "Wellness Week",
    short: "Breaks and unseen LARP bits relieve extra Stress. Mandatory wellness is exhausting.",
    description: "Wellness Week: Coffee works harder, unseen LARP bits melt Stress, and every poster says 'breathe.'",
    modifiers: { breakScale: 1.35, larpStressBonus: 2 },
  },
];

export const NPC_MOODS = {
  michael: [
    { id: "deadline", label: "Deadline mode", opener: "The report is due at 2:00. No extensions.", intel: "Michael is in deadline mode: deliver early, then look busy." },
    { id: "visibility", label: "Watching visibility", opener: "I want to see movement, not explanations.", intel: "Michael is grading visible effort today." },
    { id: "territorial", label: "Office proud", opener: "My office is not a break room. Unless I say so.", intel: "Michael is territorial about his cabinet and calendar." },
  ],
  sarah: [
    { id: "gossip", label: "Gossip hungry", opener: "Did you hear what Finance did?", intel: "Sarah knows which prop is today's hot bit." },
    { id: "campaign", label: "Campaign crunch", opener: "If one more slide says 'synergy'...", intel: "Sarah is drowning in campaign numbers." },
    { id: "clockwatcher", label: "Clock watcher", opener: "Is it 5:00 yet? Do not look at the clock. I looked.", intel: "Sarah will cover for you if you trade a quick favour." },
  ],
  jessica: [
    { id: "compliance", label: "Compliance mood", opener: "Just a friendly reminder that all tools are logged.", intel: "Jessica is checking AI and file logs today." },
    { id: "morale", label: "Morale check", opener: "How are we feeling on a scale from fine to resigned?", intel: "Jessica is more interested in Stress than lies today." },
    { id: "auditor", label: "Audit energy", opener: "I am not investigating anyone. I am just taking notes.", intel: "Jessica is taking notes. Jessica is always taking notes." },
  ],
  alex: [
    { id: "skeptical", label: "Skeptical IT", opener: "If you broke something, tell me before the logs do.", intel: "Alex will notice fake technical confidence." },
    { id: "helpful", label: "Helpful IT", opener: "Need a shortcut? I have exactly one good one.", intel: "Alex is in a helpful mood." },
    { id: "conspiracy", label: "Printer truther", opener: "Kevin the printer is not broken. Kevin is making a point.", intel: "Alex knows a tech secret that can save your report." },
  ],
};

export const AI_ACTIONS = [
  {
    id: "alibi",
    label: "Draft an alibi",
    tag: "LIE",
    hint: "1 credit · −Suspicion · logged for audit",
  },
  {
    id: "scan",
    label: "Scan floor intel",
    tag: "SOCIAL",
    hint: "1 credit · reveals next complication + hot prop",
  },
  {
    id: "status",
    label: "Send AI status to Michael",
    tag: "WORK",
    hint: "1 credit · big Reputation swing · once per shift",
  },
  {
    id: "prep",
    label: "Prep a cover story",
    tag: "LIE",
    hint: "1 credit · your next bluff gets +12% chance",
  },
  {
    id: "email",
    label: "Ghostwrite a status email",
    tag: "WORK",
    hint: "1 credit · Productivity and Reputation if you have receipts",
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
    hint: "Safest patch · exposes a Python lie",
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
        hint: "+Stress · +Reputation",
        resolve: (state) =>
          state.applyEffects(
            { stress: 12, reputation: 6, productivity: 8, flags: { attendedMeeting: true } },
            "You survive fourteen slides about synergy.",
            "good",
          ),
      },
      {
        id: "skip",
        label: "Hide at your desk",
        tag: "LIE",
        hint: "Lie · +Stress · +Productivity if unseen",
        resolve: (state) =>
          state.attemptDeception({
            label: "Skipping the meeting",
            baseChance: 0.62,
            success: { productivity: 8, suspicion: 3 },
            failure: { suspicion: 16, reputation: -7, exposure: 1 },
            successText: "Nobody checks attendance.",
            failureText: "Michael reads your empty chair aloud.",
          }),
      },
      {
        id: "present",
        label: "Present the roadmap",
        tag: "BOLD",
        hint: "Needs Reputation 58 · Productivity 15",
        resolve: (state) => {
          const ready = state.reputation >= 58 && state.productivity >= 15;
          return state.applyEffects(
            ready
              ? { stress: 14, reputation: 10, suspicion: 2, productivity: 6 }
              : { stress: 16, reputation: -7, suspicion: 8 },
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
        hint: "+Stress · +Reputation",
        resolve: (state) =>
          state.applyEffects(
            { stress: 9, reputation: 7, productivity: 6, trust: { sarah: 1 } },
            "You catch a wrong-quarter formula. Sarah owes you.",
            "good",
          ),
      },
      {
        id: "promise",
        label: "Promise to help later",
        tag: "LIE",
        hint: "Lie · +Stress",
        resolve: (state) =>
          state.attemptDeception({
            label: "Promising Sarah help",
            baseChance: 0.66,
            success: { stress: -2, suspicion: 1 },
            failure: { suspicion: 10, reputation: -5, exposure: 1 },
            successText: "Sarah buys it and gets back to work.",
            failureText: "Sarah copies Michael. The smiley is a threat.",
          }),
      },
      {
        id: "decline",
        label: "Say you're swamped",
        tag: "SAFE",
        hint: "Honest · −Reputation",
        resolve: (state) =>
          state.applyEffects(
            { reputation: -3, stress: -2 },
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
        hint: "−Suspicion · −Reputation",
        resolve: (state) =>
          state.applyEffects(
            { suspicion: -12, reputation: -1, flags: { jessicaTrust: true } },
            "Jessica respects the answer.",
            "good",
          ),
      },
      {
        id: "inflate",
        label: "Say you're crushing it",
        tag: "LIE",
        hint: "Lie · +Stress · +Reputation",
        resolve: (state) =>
          state.attemptDeception({
            label: "Inflating your review",
            baseChance: 0.58,
            success: { reputation: 10, suspicion: 4 },
            failure: { suspicion: 16, reputation: -7, exposure: 1 },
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
            { reputation: -4, suspicion: 5 + extra, stress: -3 },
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
            { productivity: 20, stress: 14, reputation: 5, flags: { urgentAccepted: true } },
            "You produce one sharp page.",
            "good",
          ),
      },
      {
        id: "renegotiate",
        label: "Push back",
        tag: "BOLD",
        hint: "−Stress · −Reputation",
        resolve: (state) =>
          state.applyEffects(
            { stress: -2, reputation: -4, suspicion: 3 },
            "Michael stares, then mutters \"end of day.\"",
            "neutral",
          ),
      },
      {
        id: "delegate",
        label: "Give it to Alex",
        tag: "LIE",
        hint: "Lie · +Stress",
        resolve: (state) =>
          state.attemptDeception({
            label: "Secretly delegating to Alex",
            baseChance: state.flags.alexStalled || state.flags.alexConfessed ? 0.48 : 0.65,
            success: { productivity: 14, stress: 3, suspicion: 2 },
            failure: { productivity: 6, stress: 10, reputation: -6, suspicion: 12, exposure: 1 },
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
        hint: "−Suspicion · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 5, suspicion: -6, reputation: 2, productivity: 4 },
            "The renewal is late, not dead.",
            "good",
          ),
      },
      {
        id: "spread",
        label: "Spread it",
        tag: "LIE",
        hint: "Lie · +Stress · +Reputation",
        resolve: (state) =>
          state.attemptDeception({
            label: "Spreading the rumour",
            baseChance: 0.58,
            success: { stress: -3, reputation: 2, suspicion: 2 },
            failure: { reputation: -6, suspicion: 10, exposure: 1 },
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
        hint: "Honest · −Suspicion",
        resolve: (state) =>
          state.applyEffects(
            { reputation: -3, suspicion: -4, stress: -5 },
            "Michael sighs. \"Take five minutes.\"",
            "neutral",
          ),
      },
      {
        id: "client_call",
        label: "Invent a client call",
        tag: "LIE",
        hint: "Lie · +Stress · +Reputation",
        resolve: (state) =>
          state.attemptDeception({
            label: "Inventing a client call",
            baseChance: 0.6,
            success: { reputation: 2, suspicion: -2 },
            failure: { suspicion: 18, reputation: -8, exposure: 1 },
            successText: "Michael nods and asks for notes later.",
            failureText: "The calendar is empty.",
          }),
      },
      {
        id: "blame_printer",
        label: "Blame the printer",
        tag: "LIE",
        hint: "Lie · +Stress · risky",
        resolve: (state) =>
          state.attemptDeception({
            label: "Blame the printer",
            baseChance: 0.54,
            success: { suspicion: 3, stress: -2 },
            failure: { suspicion: 14, reputation: -4, exposure: 1 },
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
              ? { reputation: 2, suspicion: -4, stress: 2 }
              : { suspicion: 7, stress: 6 },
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
            success: { suspicion: -3, reputation: 2 },
            failure: { suspicion: 18, reputation: -7, exposure: 1, flags: { aiAuditFailed: true } },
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
            { suspicion: trusted ? -5 : 10, reputation: trusted ? -1 : -4, stress: 3, trust: { alex: -1 } },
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
        hint: "+Reputation · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 8, reputation: 5, suspicion: -2, productivity: 4 },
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
            success: { stress: -2, suspicion: 2 },
            failure: { suspicion: 12, reputation: -5, exposure: 1 },
            successText: "Everyone agrees the printer has always been political.",
            failureText: "Your draft is still warm in the tray. Sarah reads the header.",
          }),
      },
      {
        id: "escape",
        label: "Walk away quickly",
        tag: "SAFE",
        hint: "−Stress · +Suspicion",
        resolve: (state) =>
          state.applyEffects(
            { stress: -4, suspicion: 4 },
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
        hint: "+Reputation · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 9, reputation: 6, productivity: 2, trust: { sarah: 1 } },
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
            success: { stress: -3, suspicion: 2 },
            failure: { suspicion: 12, reputation: -6, exposure: 1 },
            successText: "You pace by the window with a very serious coffee.",
            failureText: "Sarah asks which client. You say \"the big one.\" Nobody believes you.",
          }),
      },
      {
        id: "observe",
        label: "Clap from the doorway",
        tag: "SAFE",
        hint: "−Stress · +Suspicion",
        resolve: (state) =>
          state.applyEffects(
            { stress: -3, suspicion: 2 },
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
        hint: "+Reputation · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: 5, suspicion: -3, productivity: 2, trust: { alex: 1 } },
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
            success: { reputation: 2, stress: -2 },
            failure: { suspicion: 14, reputation: -7, exposure: 1 },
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
        hint: "+Reputation · +Stress · +Productivity",
        resolve: (state) =>
          state.applyEffects(
            { reputation: 6, stress: 7, productivity: 8, suspicion: -1, flags: { standupStar: true } },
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
            success: { reputation: 2, stress: -2 },
            failure: { reputation: -5, suspicion: 12, exposure: 1, trust: { alex: -1 } },
            successText: "Alex handles the demo so well that Michael thanks you for delegating.",
            failureText: "Alex says 'I have never seen this project.' The room turns toward you.",
          }),
      },
      {
        id: "eye_contact",
        label: "Become fascinated by your keyboard",
        tag: "SAFE",
        hint: "Safe · −Reputation · +Suspicion",
        resolve: (state) =>
          state.applyEffects(
            { reputation: -3, suspicion: 3, stress: 2 },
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
        hint: "1 AI credit · safer with a clean prompt",
        resolve: (state) => {
          if (state.aiCredits <= 0) {
            return state.applyEffects(
              { reputation: -4, suspicion: 5, stress: 4 },
              "NORTHSTAR AI is out of credits. You say 'eighty-seven percent' to a silent monitor.",
              "bad",
            );
          }
          state.aiCredits -= 1;
          state.aiUses += 1;
          state._trackAiUse("micromanager");
          return state.applyEffects(
            { reputation: 5, suspicion: -2, stress: -2 },
            "NORTHSTAR AI answers '87% complete with controlled risk.' Michael respects the decimal.",
            "good",
          );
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
              ? { reputation: 4, suspicion: -2, productivity: 2 }
              : { reputation: -3, suspicion: 6, stress: 5 },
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
            success: { reputation: 3, suspicion: 1 },
            failure: { reputation: -5, suspicion: 14, exposure: 1 },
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
        hint: "−Stress · small suspicion",
        resolve: (state) =>
          state.applyEffects(
            { stress: -6, suspicion: 2, reputation: 1, productivity: 2 },
            "You stand in the parking lot holding a cold coffee. It is the most relaxed you have been all day.",
            "good",
          ),
      },
      {
        id: "laptop_hero",
        label: "Grab your laptop and three other laptops",
        tag: "BOLD",
        hint: "+Reputation · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { reputation: 5, stress: 7, productivity: 5, suspicion: -1, trust: { alex: 1 } },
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
            success: { productivity: 10, suspicion: 3, stress: -2 },
            failure: { suspicion: 16, reputation: -6, exposure: 1 },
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
        hint: "−Stress · +Suspicion",
        resolve: (state) =>
          state.applyEffects(
            { stress: -7, suspicion: 2, reputation: 1 },
            "You have one slice. Then a second slice, for morale. Jessica photographs the second slice 'for the newsletter.'",
            "neutral",
          ),
      },
      {
        id: "speech",
        label: "Give a heartfelt speech to the mystery guest",
        tag: "BOLD",
        hint: "+Reputation · +Stress · possible trust",
        resolve: (state) =>
          state.applyEffects(
            { reputation: 4, stress: 4, trust: { sarah: 1 } },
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
            success: { stress: -3, suspicion: 1 },
            failure: { suspicion: 12, reputation: -4, exposure: 1 },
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
              ? { reputation: 5, stress: 5, productivity: 6, trust: { alex: 1 } }
              : { reputation: -3, stress: 8, suspicion: 3 },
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
            success: { reputation: 2, stress: -2, suspicion: 2 },
            failure: { reputation: -5, suspicion: 12, exposure: 1 },
            successText: "Michael nods gravely. 'Cloud,' he repeats, and cancels a meeting.",
            failureText: "Alex silently points to the router, which has a sticky note reading 'NOT THE CLOUD.'",
          }),
      },
      {
        id: "coffee_run",
        label: "Use the outage for a coffee run",
        tag: "SOCIAL",
        hint: "−Stress · +Suspicion",
        resolve: (state) =>
          state.applyEffects(
            { stress: -8, suspicion: 4, trust: { alex: 1 } },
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
            success: { suspicion: -4, stress: -1 },
            failure: { suspicion: 15, reputation: -6, exposure: 1 },
            successText: "Jessica believes you. You have never wanted to read a document less.",
            failureText: "Jessica has a read receipt with your name on it. She turns the screen around slowly.",
          }),
      },
      {
        id: "discuss",
        label: "Ask what 'efficiency' means for you",
        tag: "SOCIAL",
        hint: "−Suspicion · +Stress · intel",
        resolve: (state) => {
          const next = state.getNextEventPreview();
          return state.applyEffects(
            { suspicion: -5, stress: 3, flags: { jessicaTrust: true } },
            `${next ? `Jessica says 'it depends on who is visible.' Next risk: ${next.title}.` : "Jessica says 'it depends on who is visible.' That is not comforting."}`,
            "good",
          );
        },
      },
      {
        id: "shred",
        label: "Offer to 'archive' every copy",
        tag: "RISKY",
        hint: "Works with a LARP chain or cover story",
        resolve: (state) => {
          const smooth = state.larpStreak >= 2 || state.coverStories > 0;
          if (smooth) {
            if (state.coverStories > 0) state.coverStories -= 1;
            return state.applyEffects(
              { suspicion: -7, reputation: 2, stress: -2 },
              "You frame the cleanup as records governance. Jessica lets you take the stack. You keep one copy.",
              "good",
            );
          }
          return state.applyEffects(
            { suspicion: 9, reputation: -3, stress: 4 },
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
  hot_act: {
    id: "hot_act",
    title: "Hot Property",
    description: "Land today's hot LARP bit while Michael or Jessica is watching.",
    target: 1,
  },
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
    description: "Have no exposures and keep Suspicion under 40.",
    target: 1,
  },
  method_actor: {
    id: "method_actor",
    title: "Method Actor",
    description: "Chain 3 different LARP bits without getting caught.",
    target: 3,
  },
  spin_doctor: {
    id: "spin_doctor",
    title: "Spin Doctor",
    description: "Clear the flip-chart spin job.",
    target: 1,
  },
};

export const ENDINGS = {
  employee_of_the_month: {
    id: "employee_of_the_month",
    title: "Employee of the Month",
    subtitle: "Suspiciously competent.",
    description:
      "You delivered real work, kept your reputation intact, and survived without turning the office into a crime scene. Michael reserves a parking spot in your honor. You do not own a car.",
    accent: "#66d69d",
    stamp: "WINNER",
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
  quiet_achiever: {
    id: "quiet_achiever",
    title: "Quiet Achiever",
    subtitle: "Under the radar, over the finish line.",
    description:
      "You kept your head down, did enough real work, and avoided becoming a headline. At 5:01 PM, you exhale for the first time since Monday.",
    accent: "#6fc6e8",
    stamp: "SURVIVED",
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
  exposed: {
    id: "exposed",
    title: "Exposed",
    subtitle: "The spreadsheet was the least of your problems.",
    description:
      "Too many stories, too few facts, and one witness too many. Security walks you past the coffee machine while everyone discovers urgent interest in their monitors.",
    accent: "#f15c67",
    stamp: "TERMINATED",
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
              ? { reputation: 5, suspicion: 1, productivity: 6 }
              : { reputation: -4, suspicion: 4 },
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
        hint: "+Reputation · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { reputation: 2, stress: 3 },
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
        hint: "−Stress · +Suspicion",
        resolve: (state) =>
          state.applyEffects(
            { stress: -(6 + (state.twist?.modifiers?.gossipBonus ?? 0)), suspicion: 1, trust: { sarah: 1 } },
            "Three meetings and one office romance, summarized.",
            "good",
          ),
      },
      {
        id: "campaign",
        label: "Ask about the campaign",
        tag: "SOCIAL",
        hint: "+Productivity · +Reputation · +Stress",
        resolve: (state) =>
          state.applyEffects(
            { reputation: 2, stress: 2, productivity: 4, trust: { sarah: 1 } },
            "Sarah lights up. You nod at the right times.",
            "good",
          ),
      },
      {
        id: "hot_buzz",
        label: "Ask what looks busy today",
        tag: "SOCIAL",
        hint: "Reveals the hot prop · −Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -2, trust: { sarah: 1 } },
            `Sarah points toward the ${state.getHotPropName()}. \"Everyone's doing that today.\"`,
            "good",
          ),
      },
      {
        id: "cover",
        label: "Ask her to cover for you later",
        tag: "SOCIAL",
        hint: "−Suspicion · −Stress · builds trust",
        resolve: (state) =>
          state.applyEffects(
            { suspicion: -4, stress: -3, trust: { sarah: 1 } },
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
        hint: "−Suspicion · +Reputation",
        resolve: (state) =>
          state.applyEffects(
            { suspicion: -5, reputation: 1, flags: { jessicaTrust: true } },
            "The rubric is three words: \"did you deliver?\"",
            "good",
          ),
      },
      {
        id: "great",
        label: "Smile and say \"great\"",
        tag: "SAFE",
        hint: "−Suspicion · −Stress",
        resolve: (state) =>
          state.applyEffects(
            { suspicion: -2, stress: -2 },
            "Jessica writes \"adjusting well.\" That's either good or bad.",
            "neutral",
          ),
      },
      {
        id: "audit",
        label: "Ask what she's checking",
        tag: "SAFE",
        hint: "Intel · +Suspicion · −Stress",
        resolve: (state) =>
          state.applyEffects(
            { stress: -3, suspicion: 1, flags: { jessicaIntel: true } },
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
        hint: "Reveals audit rule · −Suspicion",
        resolve: (state) =>
          state.applyEffects(
            { suspicion: -3, stress: -1, flags: { aiAware: true } },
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
            { productivity: 8, stress: 3, suspicion: -1, trust: { alex: 1 } },
            "Alex teaches one shortcut. You forget the keys, keep the confidence.",
            "good",
          ),
      },
      {
        id: "banter",
        label: "Trade bad tech jokes",
        tag: "SOCIAL",
        hint: "−Stress · +Reputation",
        resolve: (state) =>
          state.applyEffects(
            { stress: -5, reputation: 1, trust: { alex: 1 } },
            "The bug is a feature. The deadline is a suggestion.",
            "good",
          ),
      },
      {
        id: "ai_logs",
        label: "Ask about NORTHSTAR AI",
        tag: "SAFE",
        hint: "Intel · −Suspicion",
        resolve: (state) =>
          state.applyEffects(
            { suspicion: -2, flags: { aiAware: true } },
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
            { productivity: 6, stress: -2, suspicion: 1, trust: { alex: 1 } },
            "Alex patches the runner in four seconds, then closes the window like it never happened.",
            "good",
          ),
      },
    ],
  },
};
