// Deterministic screenshot scene staging behind ?shot=cover|dial|keypad|escape so Playwright
// captures exact, repeatable 1280x720 frames with non-spoiler captions and zero run-to-run drift.

export function stageScreenshotScene(shotName, state, ui) {
  state.started = true;
  state.hintCount = 0;
  state.stageHintTier = 0;

  if (shotName === 'dial') {
    state.elapsedSeconds = 126;
    state.lampLit = true;
    state.rugLifted = true;
    state.keyTaken = true;
    state.drawerOpen = true;
    state.lock1Open = true;
    state.inventory = ['wave-key', 'torn-note', 'red-lens'];
    state.usedItems = { 'wave-key': true };
    state.selectedItem = 'red-lens';
    state.dialSteps = [{ dir: 'R', num: 3 }];
    state.dialDirection = 'L';
    state.dialCurrentNum = 7;
    state.narration = 'The harbour chart’s beacons answer the iron safe’s brass dial.';
    ui.syncAll();
    ui.panels.openSafeDialPanel(state);
    return { fixedTime: 5.1 };
  }

  if (shotName === 'keypad') {
    state.elapsedSeconds = 198;
    state.lampLit = false;
    state.rugLifted = true;
    state.keyTaken = true;
    state.drawerOpen = true;
    state.safeOpen = true;
    state.moonRead = true;
    state.bellTolls = 3;
    state.clockCompartmentOpen = true;
    state.plateTaken = true;
    state.lock1Open = true;
    state.lock2Open = true;
    state.lock3Open = false;
    state.inventory = [
      'wave-key',
      'torn-note',
      'red-lens',
      'tide-crank',
      'safe-note',
      'engraved-plate',
    ];
    state.usedItems = { 'wave-key': true, 'tide-crank': true };
    state.selectedItem = 'engraved-plate';
    state.keypadInput = '4';
    state.narration = 'Four slots on the lower lock: two clock digits, then two moon digits.';
    ui.syncAll();
    ui.panels.openDoorKeypadPanel(state);
    return { fixedTime: 6.5 };
  }

  if (shotName === 'escape') {
    state.elapsedSeconds = 258;
    state.escaped = true;
    state.doorOpen = true;
    state.lampLit = false;
    state.rugLifted = true;
    state.keyTaken = true;
    state.drawerOpen = true;
    state.safeOpen = false;
    state.moonRead = true;
    state.bellTolls = 3;
    state.clockCompartmentOpen = true;
    state.plateTaken = true;
    state.lock1Open = true;
    state.lock2Open = true;
    state.lock3Open = true;
    state.inventory = [
      'wave-key',
      'torn-note',
      'red-lens',
      'tide-crank',
      'safe-note',
      'engraved-plate',
    ];
    state.usedItems = { 'wave-key': true, 'tide-crank': true };
    state.narration = 'The oxblood tide door swings wide to salt air and harbour dawn — before the ninth bell!';
    ui.syncAll();
    ui.showWinOverlay();
    return { fixedTime: 8.0 };
  }

  // Default: 'cover' — full study lit by banker's lamp + rain window, 3 gleaming locks on red door
  state.elapsedSeconds = 74;
  state.lampLit = true;
  state.rugLifted = true;
  state.keyTaken = true;
  state.drawerOpen = true;
  state.lock1Open = false;
  state.lock2Open = false;
  state.lock3Open = false;
  state.inventory = ['wave-key', 'torn-note', 'red-lens'];
  state.selectedItem = 'wave-key';
  state.narration = 'Found a brass wave-key beneath the curled rug — its teeth match the upper door lock.';
  ui.syncAll();
  return { fixedTime: 4.2 };
}
