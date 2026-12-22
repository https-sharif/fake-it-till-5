export const WORLD = { width: 1152, height: 704, tile: 32 };

export const PLAYER_SPAWN = { x: 264, y: 648 };

export const WORKSTATION = { x: 208, y: 596, radius: 58 };
export const BREAK_STATION = { x: 1036, y: 636, radius: 64 };
export const BREAK_ZONE = { x: 864, y: 544, width: 256, height: 128 };

export const PROP_INTERACTIONS = [
  { id: "meeting_projector", label: "Sync the meeting projector", x: 210, y: 120, radius: 78 },
  { id: "flip_chart", label: "Spin metrics at the flip chart", x: 92, y: 268, radius: 54 },
  { id: "hr_filing", label: "Sort People Ops files", x: 584, y: 176, radius: 56 },
  { id: "corridor_cooler", label: "Work the water-cooler rumour mill", x: 438, y: 332, radius: 58 },
  { id: "office_plant", label: "Water the office plants", x: 86, y: 452, radius: 52 },
  { id: "manager_pc", label: "Snoop at Michael's PC", x: 900, y: 226, radius: 56 },
  { id: "manager_cabinet", label: "Fiddle with Michael's cabinet", x: 1100, y: 225, radius: 58 },
  { id: "office_printer", label: "Unjam the office printer", x: 724, y: 584, radius: 54 },
  { id: "break_cooler", label: "Refill the break room cooler", x: 1082, y: 636, radius: 44 },
];

export const PROP_TEXTURES = {
  desk: "Props/Desks/office_desk/office_desk_front.png",
  chairFront: "Props/Seating/office_chair/office_chair_front.png",
  chairBack: "Props/Seating/office_chair/office_chair_back.png",
  computer: "Props/Tech/computer/computer_front.png",
  laptop: "Props/Tech/laptop/laptop_front.png",
  coffeeMug: "Props/Desk_Items/coffee_mug/coffee_mug_front.png",
  deskLamp: "Props/Desk_Items/desk_lamp/desk_lamp_front.png",
  paperStack: "Props/Desk_Items/paper_stack/paper_stack_front.png",
  filingCabinet: "Props/Storage/filing_cabinet/filing_cabinet_front.png",
  conferenceTable: "Props/Meeting/conference_table/conference_table_front.png",
  projectorScreen: "Props/Meeting/projector_screen/projector_screen_front.png",
  flipChart: "Props/Meeting/flip_chart/flip_chart_right.png",
  waterCooler: "Props/Kitchen/water_cooler/water_cooler_front.png",
  trashBin: "Props/Kitchen/trash_bin/trash_bin_front.png",
  officePlant: "Props/Decor/office_plant/office_plant_front.png",
  tallPlant: "Props/Decor/tall_plant/tall_plant_front.png",
  wallClock: "Props/Decor/wall_clock/wall_clock_front.png",
};

// x/y are the sprite's top-left draw coordinates; depth is the base/feet line used for y-sorting.
export const PROPS = [
  // Meeting room
  { tex: "projectorScreen", x: 174, y: 77, depth: 2 },
  { tex: "officePlant", x: 67, y: 130, depth: 181 },
  { tex: "tallPlant", x: 350, y: 129, depth: 183 },
  { tex: "flipChart", x: 68, y: 236, depth: 291 },
  { tex: "chairFront", x: 158, y: 174, depth: 205 },
  { tex: "chairFront", x: 191, y: 174, depth: 206 },
  { tex: "chairFront", x: 224, y: 174, depth: 207 },
  { tex: "conferenceTable", x: 174, y: 216, depth: 238 },
  { tex: "laptop", x: 218, y: 226, depth: 240 },
  { tex: "paperStack", x: 246, y: 230, depth: 241 },
  { tex: "chairBack", x: 158, y: 276, depth: 302 },
  { tex: "chairBack", x: 191, y: 276, depth: 303 },
  { tex: "chairBack", x: 224, y: 276, depth: 304 },

  // Corridor cooler
  { tex: "waterCooler", x: 420, y: 298, depth: 342 },

  // HR nook
  { tex: "filingCabinet", x: 520, y: 130, depth: 186 },
  { tex: "filingCabinet", x: 552, y: 130, depth: 187 },
  { tex: "filingCabinet", x: 584, y: 130, depth: 188 },
  { tex: "filingCabinet", x: 616, y: 130, depth: 189 },
  { tex: "officePlant", x: 664, y: 194, depth: 245 },
  { tex: "desk", x: 518, y: 203, depth: 225 },
  { tex: "deskLamp", x: 520, y: 202, depth: 227 },
  { tex: "laptop", x: 548, y: 202, depth: 228 },
  { tex: "paperStack", x: 504, y: 230, depth: 229 },

  // Manager's office
  { tex: "wallClock", x: 906, y: 76, depth: 4 },
  { tex: "officePlant", x: 742, y: 198, depth: 250 },
  { tex: "filingCabinet", x: 1086, y: 188, depth: 247 },
  { tex: "chairBack", x: 898, y: 150, depth: 173 },
  { tex: "desk", x: 864, y: 201, depth: 224 },
  { tex: "deskLamp", x: 866, y: 199, depth: 226 },
  { tex: "computer", x: 884, y: 203, depth: 227 },
  { tex: "coffeeMug", x: 916, y: 204, depth: 228 },
  { tex: "paperStack", x: 938, y: 204, depth: 229 },

  // Open-plan working pods
  { tex: "desk", x: 174, y: 539, depth: 562 },
  { tex: "deskLamp", x: 175, y: 537, depth: 565 },
  { tex: "computer", x: 198, y: 541, depth: 564 },
  { tex: "coffeeMug", x: 224, y: 541, depth: 566 },

  { tex: "desk", x: 446, y: 539, depth: 562 },
  { tex: "deskLamp", x: 447, y: 537, depth: 565 },
  { tex: "computer", x: 470, y: 541, depth: 564 },
  { tex: "coffeeMug", x: 494, y: 541, depth: 566 },

  { tex: "desk", x: 654, y: 539, depth: 562 },
  { tex: "paperStack", x: 652, y: 538, depth: 565 },
  { tex: "laptop", x: 680, y: 539, depth: 564 },
  { tex: "coffeeMug", x: 700, y: 541, depth: 566 },

  // Decor around the floor
  { tex: "officePlant", x: 72, y: 414, depth: 467 },
  { tex: "tallPlant", x: 72, y: 598, depth: 652 },
  { tex: "tallPlant", x: 838, y: 592, depth: 648 },

  // Break room
  { tex: "desk", x: 886, y: 604, depth: 627 },
  { tex: "coffeeMug", x: 908, y: 609, depth: 629 },
  { tex: "paperStack", x: 928, y: 606, depth: 630 },
  { tex: "trashBin", x: 1034, y: 630, depth: 661 },
  { tex: "waterCooler", x: 1058, y: 612, depth: 666 },
];

export const SOLIDS = [
  // Outer walls
  { x: 0, y: 0, width: 1152, height: 128 },
  { x: 0, y: 128, width: 32, height: 544 },
  { x: 1120, y: 128, width: 32, height: 576 },
  { x: 0, y: 672, width: 1152, height: 32 },

  // Meeting room
  { x: 32, y: 128, width: 32, height: 224 },
  { x: 384, y: 128, width: 32, height: 224 },
  { x: 32, y: 320, width: 320, height: 32 },
  { x: 384, y: 320, width: 32, height: 32 },
  { x: 176, y: 236, width: 96, height: 56 },
  { x: 68, y: 172, width: 20, height: 14 },
  { x: 350, y: 174, width: 16, height: 12 },
  { x: 70, y: 282, width: 24, height: 12 },
  { x: 420, y: 338, width: 24, height: 14 },

  // Manager's office
  { x: 704, y: 128, width: 32, height: 160 },
  { x: 704, y: 256, width: 64, height: 32 },
  { x: 832, y: 256, width: 288, height: 32 },
  { x: 866, y: 222, width: 66, height: 32 },
  { x: 742, y: 242, width: 20, height: 14 },
  { x: 1086, y: 234, width: 31, height: 14 },
  { x: 520, y: 174, width: 128, height: 14 },

  // Workstations
  { x: 176, y: 560, width: 66, height: 32 },
  { x: 448, y: 560, width: 66, height: 32 },
  { x: 656, y: 560, width: 66, height: 32 },
  { x: 520, y: 222, width: 66, height: 34 },

  // Decor and break bar
  { x: 72, y: 464, width: 20, height: 14 },
  { x: 74, y: 648, width: 18, height: 14 },
  { x: 840, y: 640, width: 20, height: 14 },
  { x: 888, y: 625, width: 66, height: 32 },
  { x: 1058, y: 652, width: 24, height: 12 },
];

export const FLOOR_LABELS = [
  { text: "MEETING ROOM", x: 164, y: 143, color: "#e7dfd2", alpha: 0.55 },
  { text: "PEOPLE OPS", x: 500, y: 204, color: "#d8d3ea", alpha: 0.46 },
  { text: "MICHAEL'S OFFICE", x: 866, y: 143, color: "#f1dfcf", alpha: 0.55 },
  { text: "ANALYST POD", x: 132, y: 612, color: "#f7e8bf", alpha: 0.5 },
  { text: "IT", x: 640, y: 612, color: "#cde9f5", alpha: 0.5 },
  { text: "BREAK ROOM", x: 922, y: 582, color: "#f7e8bf", alpha: 0.62 },
];

export const NPC_ROUTES = {
  michael: [
    { x: 300, y: 624, wait: 2.2 },
    { x: 384, y: 502, wait: 0.6 },
    { x: 430, y: 384, wait: 0.7 },
    { x: 368, y: 384, wait: 0.3 },
    { x: 368, y: 336, wait: 0.5 },
    { x: 368, y: 198, wait: 2.4 },
    { x: 368, y: 300, wait: 0.6 },
    { x: 368, y: 336, wait: 0.4 },
    { x: 368, y: 384, wait: 0.3 },
    { x: 430, y: 384, wait: 0.7 },
    { x: 690, y: 356, wait: 0.7 },
    { x: 800, y: 306, wait: 0.5 },
    { x: 800, y: 180, wait: 1.8 },
    { x: 800, y: 306, wait: 0.5 },
    { x: 690, y: 356, wait: 0.7 },
    { x: 600, y: 470, wait: 0.7 },
    { x: 808, y: 512, wait: 0.6 },
    { x: 948, y: 600, wait: 2.4 },
    { x: 808, y: 512, wait: 0.6 },
    { x: 600, y: 470, wait: 0.7 },
    { x: 300, y: 510, wait: 0.8 },
    { x: 300, y: 624, wait: 1.5 },
  ],
  sarah: [
    { x: 480, y: 620, wait: 2.8 },
    { x: 528, y: 620, wait: 0.2 },
    { x: 600, y: 506, wait: 0.8 },
    { x: 814, y: 514, wait: 0.6 },
    { x: 914, y: 594, wait: 2.4 },
    { x: 814, y: 514, wait: 0.6 },
    { x: 600, y: 470, wait: 0.8 },
    { x: 528, y: 620, wait: 0.2 },
    { x: 480, y: 620, wait: 2.2 },
  ],
  jessica: [
    { x: 568, y: 296, wait: 3.2 },
    { x: 632, y: 374, wait: 0.7 },
    { x: 430, y: 380, wait: 0.8 },
    { x: 368, y: 384, wait: 0.3 },
    { x: 368, y: 336, wait: 0.5 },
    { x: 368, y: 220, wait: 2.0 },
    { x: 368, y: 336, wait: 0.5 },
    { x: 368, y: 384, wait: 0.3 },
    { x: 430, y: 380, wait: 0.8 },
    { x: 690, y: 360, wait: 0.8 },
    { x: 680, y: 432, wait: 1.0 },
    { x: 600, y: 470, wait: 0.8 },
    { x: 568, y: 296, wait: 2.8 },
  ],
  alex: [
    { x: 624, y: 620, wait: 2.6 },
    { x: 600, y: 506, wait: 0.7 },
    { x: 430, y: 470, wait: 0.7 },
    { x: 300, y: 520, wait: 0.8 },
    { x: 318, y: 602, wait: 1.6 },
    { x: 300, y: 520, wait: 0.7 },
    { x: 430, y: 470, wait: 0.7 },
    { x: 600, y: 506, wait: 0.7 },
    { x: 624, y: 620, wait: 2.2 },
  ],
};
