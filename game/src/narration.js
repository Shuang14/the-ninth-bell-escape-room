// Archivist narration lines, witty wrong-item refusals, and the three-step escalating hint ladder
// for each lock stage of "The Ninth Bell: A Tide-Locked Study".

export const NARRATION_LINES = {
  opening: 'Midnight. The oxblood tide door has sealed with three brass locks — 0 of 3 open.',
  rugLift: 'You turn back the frayed rug corner. A small brass wave-key glints on the floorboards.',
  rugEmpty: 'Only dusty floorboards beneath the curled rug corner now.',
  takeWaveKey: 'Took the Brass Wave-Key. Its notched teeth curve like a breaking crest.',
  drawerOpen: 'The desk drawer slides open: inside lie a torn archivist’s note and a red glass lens.',
  drawerEmpty: 'The open desk drawer holds only dry nibs and blotting sand.',
  lampOff: 'Lamp extinguished. Cold moonlight pours in — pale glowing numerals appear beside the window!',
  lampOn: 'Warm amber lamplight floods the desk again, drowning the pale moon-chalk by the casement.',
  doorLockedKeyhole: 'Upper lock: a heavy brass plate with a keyhole cut like a harbour wave.',
  doorUnlockedKeyhole: 'The upper wave-bolt already stands drawn and open (Lock 1 open).',
  lock1Success: 'With a heavy bronze clunk, the wave-key draws the upper bolt! Plaque: LOCKS 1 / 3.',
  doorLockedTideRing: 'Middle lock: a notched brass tide-dial ring with a square socket awaiting a heavy crank.',
  doorUnlockedTideRing: 'The brass tide-dial ring is already cranked into its open channel.',
  lock2Success: 'The crank turns the tide-ring; trapped ballast water drains hollowly! Plaque: LOCKS 2 / 3.',
  safeAlreadyOpen: 'The iron safe stands ajar, its three brass tumblers aligned.',
  safeReset: 'A dull iron thunk — the tumblers reset. Check the harbour chart’s flash counts and directions.',
  safeOpenSuccess: 'The third tumbler drops! Inside the safe: a heavy Tide Crank and a wax-sealed watch note.',
  lensOnChart: 'Through the red glass lens, hidden crimson ink blazes across the harbour chart!',
  clockClosed: 'Stopped at 7:42, the minute the tide turned. A hairline seam runs along its wooden base.',
  clockOpenWaiting: 'A hidden drawer in the clock’s base has sprung open, revealing an engraved brass plate!',
  clockOpenEmpty: 'Stopped at 7:42 — the tide minute. Its secret base drawer stands empty.',
  takeEngravedPlate: 'Took the Engraved Brass Plate from the clock base: “Door code: the tide minute, then the moon’s pair.”',
  keypadWrong: 'A harsh brass buzz — wrong code. Four slots: two clock icons, then two crescent moons.',
  lock3Success: 'A clear triad chimes and the keypad jewel turns emerald! Plaque: LOCKS 3 / 3. Click the door!',
  doorStillLocked: (openCount) =>
    `The flood-door will not budge yet — ${openCount} of 3 brass locks are open.`,
  escapeWin: 'The oxblood tide door swings wide to golden harbour dawn — before the ninth bell!',
};

const SPECIFIC_REFUSALS = {
  'wave-key': {
    'iron-safe': 'The iron safe has no keyhole — only a numbered brass combination dial.',
    'tide-ring': 'The tiny wave-key spins loosely inside the heavy square crank socket.',
    'door-keypad': 'Poking a brass key at numeric buttons will not persuade the lower lock.',
    'desk-drawer': 'The desk drawer has no lock; a gentle pull opens it.',
    'ships-bell': 'Tapping the bell with a small key gives only a timid tinny clink.',
    'wall-clock': 'This wave-cut bit belongs to the tide door, not clockwork.',
    'harbour-chart': 'The painted lighthouses have no use for a brass door key.',
  },
  'red-lens': {
    'door-keyhole': 'Through the ruby glass, the wave keyhole merely looks bathed in port wine.',
    'tide-ring': 'Looking through crimson glass will not turn heavy bronze gearing.',
    'door-keypad': 'The keypad’s clock and moon carvings hold no hidden red-ink wash.',
    'wall-clock': 'Through the red lens, 7:42 remains stubbornly 7:42.',
    'iron-safe': 'Iron rivets show no secret ink under surveyor’s glass — try the chart above it.',
    'ships-bell': 'The bronze bell glows ruby through the lens, waiting to be rung by hand.',
    'banker-lamp': 'Green shade plus red lens makes murky brown — try examining the harbour chart instead.',
  },
  'tide-crank': {
    'door-keyhole': 'Far too stout for a delicate wave keyhole — look just below it at the tide-dial ring.',
    'door-keypad': 'Battering the brass keypad with an iron crank would seal you in till spring tide.',
    'ships-bell': 'Swinging an iron crank at the ship’s bell would wake half the anchorage and crack the bronze.',
    'iron-safe': 'You took this crank out of the safe; its square lug fits the door’s middle ring.',
    'wall-clock': 'That heavy harbour crank would snap the clock’s delicate hands off.',
  },
};

export function describeWrongItemUse(itemId, itemName, propId, propLabel) {
  const table = SPECIFIC_REFUSALS[itemId];
  if (table && table[propId]) return table[propId];
  return `Using the ${itemName} on the ${propLabel.toLowerCase()} accomplishes nothing.`;
}

export function escalateStageHint(state) {
  const stage = getPuzzleStageKey(state);
  if (state.lastHintStage !== stage) {
    state.lastHintStage = stage;
    state.stageHintTier = 0;
  }
  state.hintCount += 1;
  state.stageHintTier = Math.min(3, state.stageHintTier + 1);
  const tier = state.stageHintTier;

  if (stage === 'lock1') {
    if (tier === 1) {
      return 'Hint (1/3): Something metallic hides in plain sight near the floor by the desk — inspect the rug’s curled corner.';
    }
    if (tier === 2) {
      return 'Hint (2/3): Click the rug corner to lift it, take the Brass Wave-Key underneath, and inspect the upper lock on the red door.';
    }
    return 'Hint (3/3): Select the Wave Key in your inventory bar, then click the top wave-shaped keyhole on the red tide door.';
  }

  if (stage === 'lock2') {
    if (tier === 1) {
      return 'Hint (1/3): Open the desk drawer for clues, then examine the crooked harbour chart hanging above the iron safe.';
    }
    if (tier === 2) {
      return 'Hint (2/3): The harbour chart counts flashes at three lighthouses in arrow order: Gull Rock (3), Lantern Point (1), Widow’s Tooth (4) — turning right, left, right.';
    }
    return 'Hint (3/3): Open the iron safe dial and set RIGHT 3, LEFT 1, RIGHT 4. Take the Tide Crank inside, select it, and click the door’s middle tide-dial ring.';
  }

  if (stage === 'lock3') {
    if (tier === 1) {
      return 'Hint (1/3): Read the back of the Torn Note, inspect the stopped wall clock, and read the brass plaque beneath the ship’s bell.';
    }
    if (tier === 2) {
      return 'Hint (2/3): Click the green desk lamp to turn it OFF and reveal the moonlit numbers by the window; ring the ship’s bell 3 times (for the 3 lighthouses) to pop open the clock base.';
    }
    return 'Hint (3/3): The clock stopped at tide minute 42 and the moonlit wall reads 19. Open the door’s 4-digit keypad and enter 4219.';
  }

  return 'Hint: All three locks stand open! Click the red tide door to step out into the dawn.';
}

export function getPuzzleStageKey(state) {
  if (!state.lock1Open) return 'lock1';
  if (!state.lock2Open) return 'lock2';
  if (!state.lock3Open) return 'lock3';
  return 'ready-to-exit';
}
