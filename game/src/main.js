// Boot, animation loop, pointer/keyboard dispatch, HUD timer, and ?shot= staging hook for
// "The Ninth Bell: A Tide-Locked Study".

import { createHarbourAudio } from './audio.js';
import { INVENTORY_ITEMS, renderInventoryBar } from './inventory.js';
import { NARRATION_LINES, escalateStageHint } from './narration.js';
import { createPanelController } from './panels.js';
import { createPropAnimationTracker, findHotspotAtPoint } from './props.js';
import {
  countOpenDoorLocks,
  createInitialGameState,
  evaluateSafeDialStep,
  interactWithRoomProp,
  submitDoorKeypadCode,
} from './puzzles.js';
import { paintHarbourStudyRoom } from './room-art.js';
import { stageScreenshotScene } from './shots.js';

export function bootNinthBellStudy() {
  const stageEl = document.getElementById('stage');
  const canvas = document.getElementById('room-canvas');
  const ctx = canvas.getContext('2d');

  const timerReadout = document.getElementById('timer-readout');
  const locksPill = document.getElementById('locks-pill');
  const btnHint = document.getElementById('btn-hint');
  const hintBadge = document.getElementById('hint-badge');
  const btnMute = document.getElementById('btn-mute');
  const btnRestart = document.getElementById('btn-restart');

  const hotspotLabel = document.getElementById('hotspot-label');
  const narrationToast = document.getElementById('narration-toast');
  const narrationText = document.getElementById('narration-text');
  const inventoryBar = document.getElementById('inventory-bar');

  const titleOverlay = document.getElementById('title-overlay');
  const btnBegin = document.getElementById('btn-begin');
  const winOverlay = document.getElementById('win-overlay');
  const winTime = document.getElementById('win-time');
  const winHints = document.getElementById('win-hints');
  const btnPlayAgain = document.getElementById('btn-play-again');

  const restartModal = document.getElementById('restart-modal');
  const restartConfirmYes = document.getElementById('restart-confirm-yes');
  const restartConfirmNo = document.getElementById('restart-confirm-no');
  const statusLive = document.getElementById('status');

  const audio = createHarbourAudio();
  const propAnim = createPropAnimationTracker();
  let state = createInitialGameState();
  let hoveredProp = null;
  let animClock = 0;

  function updateStageScale() {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stageEl.style.setProperty('--stage-scale', scale.toFixed(4));
  }
  updateStageScale();
  window.addEventListener('resize', updateStageScale);

  function formatDuration(totalSeconds) {
    const whole = Math.max(0, Math.floor(totalSeconds));
    const mins = String(Math.floor(whole / 60)).padStart(2, '0');
    const secs = String(whole % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  function showNarration(line) {
    state.narration = line;
    narrationText.textContent = line;
    statusLive.textContent = line;
    narrationToast.classList.remove('toast-bump');
    void narrationToast.offsetWidth;
    narrationToast.classList.add('toast-bump');
  }

  function syncHud() {
    timerReadout.textContent = formatDuration(state.elapsedSeconds);
    const openCount = countOpenDoorLocks(state);
    locksPill.textContent = `LOCKS ${openCount} / 3`;
    locksPill.classList.toggle('all-open', openCount === 3);
    hintBadge.textContent = String(state.hintCount);
  }

  function syncInventory() {
    renderInventoryBar(inventoryBar, state, {
      onToggleSelectItem(itemId, meta) {
        audio.unlockOnGesture();
        audio.playWoodClick();
        if (state.selectedItem === itemId) {
          state.selectedItem = null;
          showNarration(`Put away the ${meta.name}.`);
        } else {
          state.selectedItem = itemId;
          if (state.usedItems[itemId]) {
            showNarration(`Selected ${meta.name} (already used on its lock — click a target or press Esc to deselect).`);
          } else {
            showNarration(`Selected ${meta.name} — click an object in the study to use it.`);
          }
        }
        syncInventory();
      },
      onExamineItem(itemId) {
        audio.unlockOnGesture();
        audio.playWoodClick();
        panels.openExaminePanel(itemId, state);
      },
    });
  }

  const panels = createPanelController(
    {
      backdrop: document.getElementById('panel-backdrop'),
      examinePanel: document.getElementById('examine-panel'),
      examineKicker: document.getElementById('examine-kicker'),
      examineTitle: document.getElementById('examine-title'),
      examineIllustration: document.getElementById('examine-illustration'),
      examineBody: document.getElementById('examine-body'),
      examineActions: document.getElementById('examine-actions'),
      examineClose: document.getElementById('examine-close'),
      keypadPanel: document.getElementById('keypad-panel'),
      keypadLamp: document.getElementById('keypad-lamp'),
      keypadDigits: [
        document.getElementById('kp-digit-0'),
        document.getElementById('kp-digit-1'),
        document.getElementById('kp-digit-2'),
        document.getElementById('kp-digit-3'),
      ],
      keypadGrid: document.getElementById('keypad-grid'),
      keypadClose: document.getElementById('keypad-close'),
      dialPanel: document.getElementById('dial-panel'),
      dialTumblers: [
        document.getElementById('tumbler-0'),
        document.getElementById('tumbler-1'),
        document.getElementById('tumbler-2'),
      ],
      dialDirLeft: document.getElementById('dial-dir-left'),
      dialDirRight: document.getElementById('dial-dir-right'),
      dialStepLeft: document.getElementById('dial-step-left'),
      dialStepRight: document.getElementById('dial-step-right'),
      dialSvgHost: document.getElementById('dial-svg-host'),
      dialResetBtn: document.getElementById('dial-reset-btn'),
      dialClose: document.getElementById('dial-close'),
    },
    {
      onPanelClosed() {
        audio.playWoodClick();
      },
      onApplyRedLensToChart() {
        state.redLensUsedOnChart = true;
        state.selectedItem = null;
        audio.playSuccessChord();
        showNarration(NARRATION_LINES.lensOnChart);
        syncInventory();
      },
      onKeypadPress(key) {
        audio.unlockOnGesture();
        if (state.lock3Open) return;
        if (key === 'CLR') {
          audio.playWoodClick();
          state.keypadInput = '';
          panels.refreshKeypadDisplay(state);
          return;
        }
        if (key === 'BACK') {
          audio.playWoodClick();
          state.keypadInput = state.keypadInput.slice(0, -1);
          panels.refreshKeypadDisplay(state);
          return;
        }
        if (key === 'ENT') {
          const res = submitDoorKeypadCode(state);
          panels.refreshKeypadDisplay(state);
          showNarration(res.toast);
          syncHud();
          if (res.ok) {
            audio.playLockBoltClunk();
            audio.playSuccessChord();
            panels.closeAllPanels(true);
          } else {
            audio.playWrongBuzz();
            panels.shakeKeypad();
          }
          return;
        }
        if (/^[0-9]$/.test(key) && state.keypadInput.length < 4) {
          audio.playKeypadBeep(Number(key));
          state.keypadInput += key;
          panels.refreshKeypadDisplay(state);
        }
      },
      onDialSetDirection(dir) {
        audio.unlockOnGesture();
        audio.playWoodClick();
        state.dialDirection = dir;
        panels.refreshSafeDialUI(state);
      },
      onDialStepNotch(dir) {
        audio.unlockOnGesture();
        audio.playDialNotch();
        state.dialDirection = dir;
        const delta = dir === 'R' ? 1 : -1;
        state.dialCurrentNum = (state.dialCurrentNum + delta + 10) % 10;
        panels.refreshSafeDialUI(state);
      },
      onDialPickNumber(num) {
        audio.unlockOnGesture();
        // Play quick metallic notch ticks proportional to turn distance
        const dist = Math.max(1, Math.min(4, Math.abs(num - state.dialCurrentNum) || 1));
        for (let i = 0; i < dist; i += 1) {
          setTimeout(() => audio.playDialNotch(), i * 32);
        }
        handleSafeDialCommit(state.dialDirection, num);
      },
      onDialCommitCurrent() {
        audio.unlockOnGesture();
        audio.playDialNotch();
        handleSafeDialCommit(state.dialDirection, state.dialCurrentNum);
      },
      onDialReset() {
        audio.unlockOnGesture();
        audio.playSafeResetThunk();
        state.dialSteps = [];
        state.dialCurrentNum = 0;
        state.dialDirection = 'R';
        panels.refreshSafeDialUI(state);
        showNarration('Safe tumblers cleared to 0.');
      },
    }
  );

  function handleSafeDialCommit(dir, num) {
    const res = evaluateSafeDialStep(state, dir, num);
    panels.refreshSafeDialUI(state);
    showNarration(res.toast);
    if (res.status === 'reset') {
      audio.playSafeResetThunk();
      panels.shakeSafeDial();
    } else if (res.status === 'unlocked') {
      audio.playLockBoltClunk();
      audio.playSuccessChord();
      syncInventory();
      panels.closeAllPanels(true);
    }
  }

  function showWinOverlay() {
    winTime.textContent = formatDuration(state.elapsedSeconds);
    winHints.textContent = String(state.hintCount);
    winOverlay.hidden = false;
  }

  function resetFullRoom(startImmediately = true) {
    panels.closeAllPanels(true);
    propAnim.reset();
    state = createInitialGameState();
    state.started = startImmediately;
    hoveredProp = null;
    hotspotLabel.hidden = true;
    winOverlay.hidden = true;
    restartModal.hidden = true;
    titleOverlay.hidden = startImmediately;
    audio.setRainCalm(false);
    narrationText.textContent = state.narration;
    syncHud();
    syncInventory();
  }

  function canInteractWithCanvas() {
    return (
      state.started &&
      !state.escaped &&
      titleOverlay.hidden &&
      restartModal.hidden &&
      panels.getActiveMode() === null
    );
  }

  function canvasCoordsFromEvent(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (1280 / rect.width),
      y: (ev.clientY - rect.top) * (720 / rect.height),
    };
  }

  canvas.addEventListener('pointermove', (ev) => {
    if (!canInteractWithCanvas()) {
      hoveredProp = null;
      canvas.style.cursor = 'default';
      hotspotLabel.hidden = true;
      return;
    }
    const { x, y } = canvasCoordsFromEvent(ev);
    hoveredProp = findHotspotAtPoint(state, x, y);
    if (!hoveredProp) {
      canvas.style.cursor = 'default';
      hotspotLabel.hidden = true;
      return;
    }
    canvas.style.cursor = 'pointer';
    const activeMeta = state.selectedItem ? INVENTORY_ITEMS[state.selectedItem] : null;
    hotspotLabel.textContent = activeMeta
      ? `Use ${activeMeta.name} → ${hoveredProp.label}`
      : hoveredProp.label;
    hotspotLabel.style.left = `${Math.min(1180, Math.max(100, hoveredProp.anchor.x))}px`;
    hotspotLabel.style.top = `${Math.max(54, hoveredProp.anchor.y)}px`;
    hotspotLabel.hidden = false;
  });

  canvas.addEventListener('pointerleave', () => {
    hoveredProp = null;
    canvas.style.cursor = 'default';
    hotspotLabel.hidden = true;
  });

  canvas.addEventListener('click', (ev) => {
    if (!canInteractWithCanvas()) return;
    audio.unlockOnGesture();
    const { x, y } = canvasCoordsFromEvent(ev);
    const prop = findHotspotAtPoint(state, x, y);
    if (!prop) {
      if (state.selectedItem) {
        const prev = INVENTORY_ITEMS[state.selectedItem]?.name ?? 'item';
        state.selectedItem = null;
        syncInventory();
        showNarration(`Deselected ${prev}.`);
      }
      return;
    }

    const activeMeta = state.selectedItem ? INVENTORY_ITEMS[state.selectedItem] : null;
    const outcome = interactWithRoomProp(state, prop, activeMeta);

    if (outcome.nudge) propAnim.triggerPropNudge(outcome.nudge, animClock);
    if (outcome.bellSwing) propAnim.triggerBellSwing(animClock);

    switch (outcome.sound) {
      case 'rug':
        audio.playRugLift();
        break;
      case 'key':
        audio.playKeyJingle();
        break;
      case 'drawer':
        audio.playDrawerSlide();
        break;
      case 'lamp':
        audio.playLampChainSwitch(state.lampLit);
        break;
      case 'bell':
        audio.playShipsBellToll();
        break;
      case 'bell+clock':
        audio.playShipsBellToll();
        audio.playClockCompartmentClick();
        break;
      case 'lock1':
        audio.playLockBoltClunk();
        break;
      case 'lock2':
        audio.playTideDrainLock();
        break;
      case 'chord':
        audio.playSuccessChord();
        break;
      case 'wrong':
        audio.playWrongBuzz();
        break;
      case 'escape':
        audio.playDawnDoorEscape();
        break;
      default:
        audio.playWoodClick();
        break;
    }

    if (outcome.toast) showNarration(outcome.toast);
    syncHud();
    syncInventory();

    if (outcome.panel) {
      hoveredProp = null;
      hotspotLabel.hidden = true;
      if (outcome.panel.type === 'examine') {
        panels.openExaminePanel(outcome.panel.subject, state);
      } else if (outcome.panel.type === 'keypad') {
        panels.openDoorKeypadPanel(state);
      } else if (outcome.panel.type === 'dial') {
        panels.openSafeDialPanel(state);
      }
    }

    if (outcome.win) {
      hoveredProp = null;
      hotspotLabel.hidden = true;
      showWinOverlay();
    }
  });

  // Top HUD & overlay buttons
  btnBegin.addEventListener('click', () => {
    audio.unlockOnGesture();
    audio.playWoodClick();
    titleOverlay.hidden = true;
    state.started = true;
    showNarration(NARRATION_LINES.opening);
  });

  btnPlayAgain.addEventListener('click', () => {
    audio.unlockOnGesture();
    audio.playWoodClick();
    resetFullRoom(true);
  });

  btnHint.addEventListener('click', () => {
    if (!state.started || state.escaped) return;
    audio.unlockOnGesture();
    audio.playWoodClick();
    const hintText = escalateStageHint(state);
    syncHud();
    showNarration(hintText);
  });

  btnMute.addEventListener('click', () => {
    const isMuted = audio.toggleMute();
    btnMute.textContent = isMuted ? 'Sound: Off' : 'Sound: On';
  });

  btnRestart.addEventListener('click', () => {
    if (!state.started) return;
    audio.unlockOnGesture();
    audio.playWoodClick();
    restartModal.hidden = false;
  });

  restartConfirmYes.addEventListener('click', () => {
    audio.playWoodClick();
    resetFullRoom(true);
  });

  restartConfirmNo.addEventListener('click', () => {
    audio.playWoodClick();
    restartModal.hidden = true;
  });

  // Keyboard accessibility: Esc closes modals, digits type into keypad, arrows turn safe dial, H hint, R restart
  window.addEventListener('keydown', (ev) => {
    if (!titleOverlay.hidden) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        btnBegin.click();
      }
      return;
    }

    if (!restartModal.hidden) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        restartModal.hidden = true;
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        resetFullRoom(true);
      }
      return;
    }

    const mode = panels.getActiveMode();
    if (ev.key === 'Escape') {
      if (mode !== null) {
        ev.preventDefault();
        panels.closeAllPanels();
      } else if (state.selectedItem) {
        ev.preventDefault();
        state.selectedItem = null;
        syncInventory();
        showNarration('Selection cleared.');
      }
      return;
    }

    if (mode === 'keypad') {
      if (/^[0-9]$/.test(ev.key)) {
        ev.preventDefault();
        document.querySelector(`.kp-btn[data-key="${ev.key}"]`)?.click();
        return;
      }
      if (ev.key === 'Backspace') {
        ev.preventDefault();
        state.keypadInput = state.keypadInput.slice(0, -1);
        audio.playWoodClick();
        panels.refreshKeypadDisplay(state);
        return;
      }
      if (ev.key === 'Delete') {
        ev.preventDefault();
        document.querySelector('.kp-btn[data-key="CLR"]')?.click();
        return;
      }
      if (ev.key === 'Enter') {
        ev.preventDefault();
        document.querySelector('.kp-btn[data-key="ENT"]')?.click();
        return;
      }
    }

    if (mode === 'dial') {
      if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        document.getElementById('dial-step-left')?.click();
        return;
      }
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        document.getElementById('dial-step-right')?.click();
        return;
      }
      if (ev.key === 'Enter') {
        ev.preventDefault();
        document.getElementById('dial-set-hub')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return;
      }
    }

    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if ((ev.key === 'h' || ev.key === 'H') && !state.escaped) {
      ev.preventDefault();
      btnHint.click();
    } else if (ev.key === 'm' || ev.key === 'M') {
      ev.preventDefault();
      btnMute.click();
    } else if (ev.key === 'r' || ev.key === 'R') {
      ev.preventDefault();
      btnRestart.click();
    }
  });

  // Deterministic ?shot=cover|keypad|dial|escape staging mode
  const params = new URLSearchParams(window.location.search);
  const shotParam = params.get('shot');
  if (shotParam) {
    titleOverlay.hidden = true;
    const staged = stageScreenshotScene(shotParam, state, {
      panels,
      showWinOverlay,
      syncAll() {
        narrationText.textContent = state.narration;
        syncHud();
        syncInventory();
      },
    });
    animClock = staged.fixedTime;
    let paintedFrames = 0;
    const renderStagedFrame = () => {
      paintHarbourStudyRoom(ctx, state, {
        time: animClock,
        hoveredProp: null,
        getNudgeOffset: (id, now) => propAnim.getNudgeOffset(id, now),
        getBellSwingAngle: (now) => propAnim.getBellSwingAngle(now),
        getBellRippleProgress: (now) => propAnim.getBellRippleProgress(now),
      });
      paintedFrames += 1;
      if (paintedFrames < 2) {
        requestAnimationFrame(renderStagedFrame);
      } else {
        window.__shotReady = true;
      }
    };
    requestAnimationFrame(renderStagedFrame);
    return;
  }

  // Standard interactive game loop
  syncHud();
  syncInventory();
  let lastTimestamp = performance.now();
  let lastWholeSec = 0;

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.1, Math.max(0, (now - lastTimestamp) / 1000));
    lastTimestamp = now;
    animClock += dt;

    if (state.started && !state.escaped && restartModal.hidden) {
      state.elapsedSeconds += dt;
      const whole = Math.floor(state.elapsedSeconds);
      if (whole !== lastWholeSec) {
        lastWholeSec = whole;
        timerReadout.textContent = formatDuration(whole);
      }
    }

    paintHarbourStudyRoom(ctx, state, {
      time: animClock,
      hoveredProp,
      getNudgeOffset: (id, t) => propAnim.getNudgeOffset(id, t),
      getBellSwingAngle: (t) => propAnim.getBellSwingAngle(t),
      getBellRippleProgress: (t) => propAnim.getBellRippleProgress(t),
    });
  }

  requestAnimationFrame(tick);
}

bootNinthBellStudy();
