// Interactive hotspot definitions, hit-testing priority, and click-nudge animation state for
// every prop and lock inside the 1280x720 harbour bell-tower study.

export const ROOM_PROPS = [
  // Dynamic revealed pickups take highest hit-test priority
  {
    id: 'wave-key-floor',
    label: 'Brass wave-key',
    rect: { x: 452, y: 534, w: 72, h: 48 },
    anchor: { x: 488, y: 528 },
    isVisible: (state) => !state.escaped && state.rugLifted && !state.keyTaken,
  },
  {
    id: 'clock-plate',
    label: 'Engraved brass plate',
    rect: { x: 422, y: 246, w: 94, h: 42 },
    anchor: { x: 469, y: 242 },
    isVisible: (state) => !state.escaped && state.clockCompartmentOpen && !state.plateTaken,
  },

  // Three distinct stacked brass locks on the red tide door (once all 3 are open, the whole door opens on click)
  {
    id: 'door-keyhole',
    label: 'Door lock 1 — Wave keyhole',
    rect: { x: 896, y: 182, w: 108, h: 72 },
    anchor: { x: 950, y: 178 },
    isVisible: (state) => !state.doorOpen && !(state.lock1Open && state.lock2Open && state.lock3Open),
  },
  {
    id: 'tide-ring',
    label: 'Door lock 2 — Tide-dial ring',
    rect: { x: 896, y: 264, w: 108, h: 96 },
    anchor: { x: 950, y: 260 },
    isVisible: (state) => !state.doorOpen && !(state.lock1Open && state.lock2Open && state.lock3Open),
  },
  {
    id: 'door-keypad',
    label: 'Door lock 3 — 4-digit keypad',
    rect: { x: 898, y: 370, w: 106, h: 90 },
    anchor: { x: 950, y: 366 },
    isVisible: (state) => !state.doorOpen && !(state.lock1Open && state.lock2Open && state.lock3Open),
  },

  // Primary puzzle props across the room
  {
    id: 'rug-corner',
    label: 'Rug',
    rect: { x: 430, y: 520, w: 108, h: 74 },
    anchor: { x: 484, y: 516 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'banker-lamp',
    label: 'Banker’s lamp',
    rect: { x: 296, y: 278, w: 90, h: 100 },
    anchor: { x: 341, y: 274 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'desk-drawer',
    label: 'Desk drawer',
    rect: { x: 330, y: 400, w: 120, h: 62 },
    anchor: { x: 390, y: 396 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'globe',
    label: 'Maritime globe',
    rect: { x: 184, y: 294, w: 66, h: 84 },
    anchor: { x: 217, y: 290 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'wall-clock',
    label: 'Stopped wall clock',
    rect: { x: 422, y: 112, w: 94, h: 140 },
    anchor: { x: 469, y: 108 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'harbour-chart',
    label: 'Tide chart',
    rect: { x: 544, y: 112, w: 194, h: 172 },
    anchor: { x: 641, y: 108 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'iron-safe',
    label: 'Iron safe',
    rect: { x: 566, y: 334, w: 152, h: 160 },
    anchor: { x: 642, y: 328 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'ships-bell',
    label: 'Ship’s bell',
    rect: { x: 754, y: 132, w: 72, h: 154 },
    anchor: { x: 790, y: 128 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'bell-plaque',
    label: 'Bell plaque',
    rect: { x: 750, y: 294, w: 80, h: 46 },
    anchor: { x: 790, y: 290 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'moon-wall',
    label: 'Moonlit wall numerals',
    rect: { x: 1036, y: 215, w: 86, h: 118 },
    anchor: { x: 1078, y: 210 },
    isVisible: (state) => !state.escaped && !state.lampLit,
  },
  {
    id: 'tide-door',
    label: 'Red tide door',
    rect: { x: 846, y: 108, w: 176, h: 394 },
    anchor: { x: 934, y: 104 },
    isVisible: (state) => !state.doorOpen,
  },

  // Rich study props that ground the room and respond with archivist observations
  {
    id: 'arched-window',
    label: 'Harbour window',
    rect: { x: 1122, y: 82, w: 140, h: 350 },
    anchor: { x: 1188, y: 80 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'glass-cabinet',
    label: 'Glass-front cabinet',
    rect: { x: 248, y: 122, w: 128, h: 236 },
    anchor: { x: 312, y: 118 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'bookcase',
    label: 'Bookcase',
    rect: { x: 102, y: 98, w: 122, h: 274 },
    anchor: { x: 163, y: 94 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'brass-plant',
    label: 'Fern in brass pot',
    rect: { x: 478, y: 386, w: 64, h: 108 },
    anchor: { x: 510, y: 382 },
    isVisible: (state) => !state.escaped,
  },
  {
    id: 'coat-stand',
    label: 'Coat stand & hat',
    rect: { x: 24, y: 205, w: 72, h: 355 },
    anchor: { x: 64, y: 200 },
    isVisible: (state) => !state.escaped,
  },
];

export function getVisibleRoomProps(state) {
  return ROOM_PROPS.filter((prop) => prop.isVisible(state));
}

export function findHotspotAtPoint(state, x, y) {
  for (const prop of ROOM_PROPS) {
    if (!prop.isVisible(state)) continue;
    const { rect } = prop;
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
      return prop;
    }
  }
  return null;
}

export function createPropAnimationTracker() {
  const nudges = {};
  let bellSwingTime = -99;

  return {
    triggerPropNudge(propId, nowSeconds) {
      nudges[propId] = nowSeconds;
    },

    triggerBellSwing(nowSeconds) {
      bellSwingTime = nowSeconds;
    },

    getNudgeOffset(propId, nowSeconds) {
      const start = nudges[propId];
      if (start === undefined) return 0;
      const dt = nowSeconds - start;
      if (dt < 0 || dt > 0.36) return 0;
      const decay = 1 - dt / 0.36;
      return Math.sin(dt * 46) * 4.5 * decay;
    },

    getBellSwingAngle(nowSeconds) {
      const dt = nowSeconds - bellSwingTime;
      if (dt < 0 || dt > 2.4) return 0;
      const decay = Math.exp(-dt * 1.9);
      return Math.sin(dt * 13.5) * 0.28 * decay;
    },

    getBellRippleProgress(nowSeconds) {
      const dt = nowSeconds - bellSwingTime;
      if (dt < 0 || dt > 1.2) return null;
      return dt / 1.2;
    },

    reset() {
      for (const key of Object.keys(nudges)) delete nudges[key];
      bellSwingTime = -99;
    },
  };
}
