// Lock rules, derivations, and room-prop state transitions for the three harbour locks:
// Lock 1 (Wave Key -> upper keyhole), Lock 2 (Chart R3-L1-R4 -> Safe -> Crank -> tide-dial ring),
// Lock 3 (Clock 7:42 + Lamp-off Moon 19 + Bell x3 Engraved Plate -> Keypad 4219).

import { NARRATION_LINES, describeWrongItemUse } from './narration.js';

export const PUZZLE_SOLUTIONS = {
  safeSequence: [
    { dir: 'R', num: 3 },
    { dir: 'L', num: 1 },
    { dir: 'R', num: 4 },
  ],
  chartLighthouses: 3,
  clockTideMinute: '42',
  moonWallPair: '19',
  keypadCode: '4219',
};

export function createInitialGameState() {
  return {
    started: false,
    escaped: false,
    elapsedSeconds: 0,
    lampLit: true,
    rugLifted: false,
    keyTaken: false,
    drawerOpen: false,
    safeOpen: false,
    redLensUsedOnChart: false,
    moonRead: false,
    bellTolls: 0,
    clockCompartmentOpen: false,
    plateTaken: false,
    lock1Open: false,
    lock2Open: false,
    lock3Open: false,
    doorOpen: false,
    inventory: [],
    usedItems: {},
    selectedItem: null,
    keypadInput: '',
    dialSteps: [],
    dialCurrentNum: 0,
    dialDirection: 'R',
    hintCount: 0,
    stageHintTier: 0,
    lastHintStage: '',
    narration: NARRATION_LINES.opening,
  };
}

export function countOpenDoorLocks(state) {
  return (state.lock1Open ? 1 : 0) + (state.lock2Open ? 1 : 0) + (state.lock3Open ? 1 : 0);
}

export function giveInventoryItem(state, itemId) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
  }
}

export function ringShipsBell(state) {
  state.bellTolls += 1;
  if (state.bellTolls === PUZZLE_SOLUTIONS.chartLighthouses && !state.clockCompartmentOpen) {
    state.clockCompartmentOpen = true;
    return {
      openedClock: true,
      toast: 'Third toll! The stopped clock’s sweep hand twitches to III — a hidden compartment clicks open in its base!',
    };
  }
  if (state.clockCompartmentOpen && !state.plateTaken) {
    return {
      openedClock: false,
      toast: `Toll ${state.bellTolls}. The secret drawer at the base of the wall clock stands open, glinting with brass.`,
    };
  }
  if (state.bellTolls < PUZZLE_SOLUTIONS.chartLighthouses) {
    const word = state.bellTolls === 1 ? 'One deep bronze toll rolls' : 'Two bronze tolls echo';
    return {
      openedClock: false,
      toast: `${word} across the study (${state.bellTolls} rung). A faint resonance stirs inside the wall clock.`,
    };
  }
  return {
    openedClock: false,
    toast: `Toll ${state.bellTolls} rings through the rafters. The harbour answers only to the three beacons already counted.`,
  };
}

export function evaluateSafeDialStep(state, dir, num) {
  if (state.safeOpen) {
    return { status: 'already-open', toast: NARRATION_LINES.safeAlreadyOpen };
  }
  state.dialDirection = dir;
  state.dialCurrentNum = num;
  state.dialSteps.push({ dir, num });

  if (state.dialSteps.length < 3) {
    const stepText = state.dialSteps.map((s) => `${s.dir === 'R' ? '↻' : '↺'}${s.num}`).join('  ');
    return {
      status: 'step',
      toast: `Safe tumbler ${state.dialSteps.length} of 3 set (${stepText}).`,
    };
  }

  const expected = PUZZLE_SOLUTIONS.safeSequence;
  const matched = expected.every(
    (target, idx) => state.dialSteps[idx].dir === target.dir && state.dialSteps[idx].num === target.num
  );

  if (!matched) {
    state.dialSteps = [];
    return {
      status: 'reset',
      toast: NARRATION_LINES.safeReset,
    };
  }

  state.safeOpen = true;
  giveInventoryItem(state, 'tide-crank');
  giveInventoryItem(state, 'safe-note');
  return {
    status: 'unlocked',
    toast: NARRATION_LINES.safeOpenSuccess,
  };
}

export function submitDoorKeypadCode(state) {
  if (state.lock3Open) {
    return { ok: true, already: true, toast: 'The lower keypad lock is already green and unbolted.' };
  }
  if (state.keypadInput === PUZZLE_SOLUTIONS.keypadCode) {
    state.lock3Open = true;
    return { ok: true, already: false, toast: NARRATION_LINES.lock3Success };
  }
  state.keypadInput = '';
  return { ok: false, already: false, toast: NARRATION_LINES.keypadWrong };
}

export function interactWithRoomProp(state, prop, itemMeta) {
  const activeItem = state.selectedItem;

  // Handle using a selected tool/key on a room hotspot first
  if (activeItem) {
    if (activeItem === 'wave-key' && prop.id === 'door-keyhole') {
      if (state.lock1Open) {
        state.selectedItem = null;
        return { sound: 'click', toast: NARRATION_LINES.doorUnlockedKeyhole };
      }
      state.lock1Open = true;
      state.usedItems['wave-key'] = true;
      state.selectedItem = null;
      return { sound: 'lock1', nudge: 'door-keyhole', toast: NARRATION_LINES.lock1Success };
    }

    if (activeItem === 'tide-crank' && prop.id === 'tide-ring') {
      if (state.lock2Open) {
        state.selectedItem = null;
        return { sound: 'click', toast: NARRATION_LINES.doorUnlockedTideRing };
      }
      state.lock2Open = true;
      state.usedItems['tide-crank'] = true;
      state.selectedItem = null;
      return { sound: 'lock2', nudge: 'tide-ring', toast: NARRATION_LINES.lock2Success };
    }

    if (activeItem === 'red-lens' && prop.id === 'harbour-chart') {
      state.redLensUsedOnChart = true;
      state.selectedItem = null;
      return {
        sound: 'chord',
        panel: { type: 'examine', subject: 'harbour-chart' },
        toast: NARRATION_LINES.lensOnChart,
      };
    }

    // Specific witty refusal — item stays safely in inventory
    const itemName = itemMeta ? itemMeta.name : 'item';
    return {
      sound: 'wrong',
      nudge: prop.id,
      toast: describeWrongItemUse(activeItem, itemName, prop.id, prop.label),
    };
  }

  // Direct observation / manipulation without a selected item
  switch (prop.id) {
    case 'rug-corner':
      if (!state.rugLifted) {
        state.rugLifted = true;
        return { sound: 'rug', nudge: 'rug-corner', toast: NARRATION_LINES.rugLift };
      }
      if (!state.keyTaken) {
        state.keyTaken = true;
        giveInventoryItem(state, 'wave-key');
        return { sound: 'key', toast: NARRATION_LINES.takeWaveKey };
      }
      return { sound: 'click', toast: NARRATION_LINES.rugEmpty };

    case 'wave-key-floor':
      state.keyTaken = true;
      giveInventoryItem(state, 'wave-key');
      return { sound: 'key', toast: NARRATION_LINES.takeWaveKey };

    case 'desk-drawer':
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        giveInventoryItem(state, 'torn-note');
        giveInventoryItem(state, 'red-lens');
        return { sound: 'drawer', nudge: 'desk-drawer', toast: NARRATION_LINES.drawerOpen };
      }
      return { sound: 'click', toast: NARRATION_LINES.drawerEmpty };

    case 'banker-lamp':
      state.lampLit = !state.lampLit;
      if (!state.lampLit) state.moonRead = true;
      return {
        sound: 'lamp',
        nudge: 'banker-lamp',
        toast: state.lampLit ? NARRATION_LINES.lampOn : NARRATION_LINES.lampOff,
      };

    case 'moon-wall':
      state.moonRead = true;
      return {
        sound: 'click',
        panel: { type: 'examine', subject: 'moon-wall' },
        toast: 'Glowing in pale phosphor on the moonlit wall: a crescent moon and the pair 19.',
      };

    case 'harbour-chart':
      return {
        sound: 'click',
        panel: { type: 'examine', subject: 'harbour-chart' },
        toast: 'Examining the harbour chart: three lighthouses marked with flash counts and tide turns.',
      };

    case 'iron-safe':
      if (state.safeOpen) {
        return { sound: 'click', toast: NARRATION_LINES.safeAlreadyOpen };
      }
      return {
        sound: 'click',
        panel: { type: 'dial' },
        toast: 'The iron safe’s brass wheel turns 0–9 left or right across three tumblers.',
      };

    case 'wall-clock':
      return {
        sound: 'click',
        panel: { type: 'examine', subject: 'wall-clock' },
        toast: state.clockCompartmentOpen
          ? (state.plateTaken ? NARRATION_LINES.clockOpenEmpty : NARRATION_LINES.clockOpenWaiting)
          : NARRATION_LINES.clockClosed,
      };

    case 'clock-plate':
      state.plateTaken = true;
      giveInventoryItem(state, 'engraved-plate');
      return {
        sound: 'key',
        panel: { type: 'examine', subject: 'engraved-plate' },
        toast: NARRATION_LINES.takeEngravedPlate,
      };

    case 'ships-bell': {
      const bell = ringShipsBell(state);
      return {
        sound: bell.openedClock ? 'bell+clock' : 'bell',
        bellSwing: true,
        toast: bell.toast,
      };
    }

    case 'bell-plaque':
      return {
        sound: 'click',
        panel: { type: 'examine', subject: 'bell-plaque' },
        toast: 'Plaque under the bell: “Ring me as many times as the chart has lighthouses, then listen.”',
      };

    case 'door-keyhole':
      return {
        sound: 'click',
        nudge: 'door-keyhole',
        toast: state.lock1Open ? NARRATION_LINES.doorUnlockedKeyhole : NARRATION_LINES.doorLockedKeyhole,
      };

    case 'tide-ring':
      return {
        sound: 'click',
        nudge: 'tide-ring',
        toast: state.lock2Open ? NARRATION_LINES.doorUnlockedTideRing : NARRATION_LINES.doorLockedTideRing,
      };

    case 'door-keypad':
      return {
        sound: 'click',
        panel: { type: 'keypad' },
        toast: state.lock3Open
          ? 'Lower keypad unlocked (4219).'
          : 'A four-digit brass keypad marked with two clocks and two crescent moons.',
      };

    case 'tide-door': {
      const openLocks = countOpenDoorLocks(state);
      if (openLocks < 3) {
        return {
          sound: 'wrong',
          nudge: 'tide-door',
          toast: NARRATION_LINES.doorStillLocked(openLocks),
        };
      }
      state.doorOpen = true;
      state.escaped = true;
      return {
        sound: 'escape',
        win: true,
        toast: NARRATION_LINES.escapeWin,
      };
    }

    case 'bookcase':
      return {
        sound: 'click',
        nudge: 'bookcase',
        toast: 'Bound tide almanacs from 1842 to 1909. One spine reads: “Three Beacons Guard the Sound.”',
      };

    case 'glass-cabinet':
      return {
        sound: 'click',
        nudge: 'glass-cabinet',
        toast: 'Behind leaded glass: a brass sextant, sounding lead, and sealed bell-founder’s ledgers.',
      };

    case 'globe':
      return {
        sound: 'click',
        nudge: 'globe',
        toast: 'A maritime globe spun to the northern sound. Brass pins mark the harbour’s three headlands.',
      };

    case 'coat-stand':
      return {
        sound: 'click',
        nudge: 'coat-stand',
        toast: 'Your salt-stiff oilskin coat and archivist’s hat wait by the wall for the walk home.',
      };

    case 'brass-plant':
      return {
        sound: 'click',
        nudge: 'brass-plant',
        toast: 'A hardy parlour fern in hammered brass; nothing hidden in the damp soil.',
      };

    case 'arched-window':
      return {
        sound: 'click',
        toast: state.escaped
          ? 'Morning gold shimmers across the calm harbour water outside.'
          : 'Rain streaks the casement; across the black water, a lighthouse beam sweeps beneath the moon.',
      };

    default:
      return { sound: 'click', toast: `You inspect the ${prop.label.toLowerCase()}.` };
  }
}
