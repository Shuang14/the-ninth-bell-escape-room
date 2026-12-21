// Floating DOM panels over the dimmed study: illustrated parchment examine views, chunky 4-digit
// brass keypad with clock+moon slot icons, and draggable/clickable 0-9 iron safe combination dial.

export function createPanelController(elements, callbacks) {
  const {
    backdrop,
    examinePanel,
    examineKicker,
    examineTitle,
    examineIllustration,
    examineBody,
    examineActions,
    examineClose,
    keypadPanel,
    keypadLamp,
    keypadDigits,
    keypadGrid,
    keypadClose,
    dialPanel,
    dialTumblers,
    dialDirLeft,
    dialDirRight,
    dialStepLeft,
    dialStepRight,
    dialSvgHost,
    dialResetBtn,
    dialClose,
  } = elements;

  let activeMode = null; // 'examine' | 'keypad' | 'dial' | null
  let activeSubject = null;
  let dialRotorEl = null;
  let dialHubLabelEl = null;
  let dragActive = false;
  let dragLastAngle = 0;
  let dragAccumDeg = 0;

  function closeAllPanels(silent = false) {
    if (!activeMode) return false;
    activeMode = null;
    activeSubject = null;
    backdrop.hidden = true;
    backdrop.className = '';
    examinePanel.hidden = true;
    keypadPanel.hidden = true;
    dialPanel.hidden = true;
    if (!silent) callbacks.onPanelClosed();
    return true;
  }

  function openExaminePanel(subject, state) {
    closeAllPanels(true);
    activeMode = 'examine';
    activeSubject = subject;
    backdrop.className = 'mode-examine';
    backdrop.hidden = false;
    examinePanel.hidden = false;
    renderExamineContent(subject, state);
  }

  function renderExamineContent(subject, state) {
    examineActions.innerHTML = '';

    if (subject === 'harbour-chart') {
      const ruby = state.redLensUsedOnChart;
      examineKicker.textContent = ruby ? 'HARBOUR CHART • RUBY LENS FILTER' : 'FRAMED PARCHMENT CHART';
      examineTitle.textContent = 'Beacons of the Harbour Sound';
      examineIllustration.innerHTML = buildHarbourChartSvg(ruby);
      examineBody.innerHTML = `
        <p>Three headlands guard the channel, joined by the tide arrow in watch order:</p>
        <p class="clue-quote">I. Gull Rock: <strong>3 flashes</strong> &nbsp;→&nbsp; II. Lantern Point: <strong>1 flash</strong> &nbsp;→&nbsp; III. Widow’s Tooth: <strong>4 flashes</strong><br>
        <em>“Turn as the tide turns: right, left, right.”</em></p>
        ${
          ruby
            ? '<p class="clue-quote" style="border-left-color:#b81d24;background:rgba(184,29,36,0.14);color:#6e0f14;">Ruby glass reveals red-wash surveyor’s ink: <strong>SAFE DIAL — ↻ RIGHT to 3, ↺ LEFT to 1, ↻ RIGHT to 4.</strong></p>'
            : ''
        }
      `;
      if (state.inventory.includes('red-lens') && !state.redLensUsedOnChart) {
        const lensBtn = document.createElement('button');
        lensBtn.type = 'button';
        lensBtn.className = 'primary-brass-btn';
        lensBtn.id = 'btn-apply-lens-chart';
        lensBtn.textContent = 'Hold Red Lens Over Chart';
        lensBtn.addEventListener('click', () => {
          callbacks.onApplyRedLensToChart();
          renderExamineContent('harbour-chart', state);
        });
        examineActions.appendChild(lensBtn);
      }
      return;
    }

    if (subject === 'torn-note') {
      examineKicker.textContent = 'DESK DRAWER • TWO-SIDED SCRAP';
      examineTitle.textContent = 'Torn Archivist’s Note';
      examineIllustration.innerHTML = `
        <svg viewBox="0 0 560 148" width="100%" aria-hidden="true">
          <rect x="8" y="8" width="262" height="132" rx="8" fill="#f9f0d9" stroke="#9b7230" stroke-width="2.2"/>
          <text x="24" y="34" font-size="12" font-weight="900" fill="#862024" font-family="Trebuchet MS, sans-serif">FRONT OF NOTE</text>
          <text x="24" y="66" font-size="17" font-weight="700" fill="#241608" font-family="Georgia, serif">“The harbour speaks in</text>
          <text x="24" y="92" font-size="17" font-weight="700" fill="#241608" font-family="Georgia, serif">numbers. First the chart,</text>
          <text x="24" y="118" font-size="17" font-weight="700" fill="#241608" font-family="Georgia, serif">then the bells.”</text>

          <rect x="290" y="8" width="262" height="132" rx="8" fill="#efe0bc" stroke="#6f4e19" stroke-width="2.2"/>
          <text x="306" y="34" font-size="12" font-weight="900" fill="#184e5e" font-family="Trebuchet MS, sans-serif">BACK OF NOTE (TURNED OVER)</text>
          <text x="306" y="72" font-size="18" font-weight="700" fill="#1a1209" font-family="Georgia, serif">“Kill the lamp.</text>
          <text x="306" y="102" font-size="18" font-weight="700" fill="#1a1209" font-family="Georgia, serif">The moon writes on the wall.”</text>
        </svg>
      `;
      examineBody.innerHTML = `
        <p>Written in hurried iron-gall ink on both sides of a ledger leaf. Flipping the green banker’s lamp switch may change what the casement moonlight shows.</p>
      `;
      return;
    }

    if (subject === 'wall-clock') {
      examineKicker.textContent = 'REGULATOR CLOCK';
      examineTitle.textContent = 'Stopped Harbour Clock — 7:42';
      examineIllustration.innerHTML = `
        <svg viewBox="0 0 520 130" width="100%" aria-hidden="true">
          <rect x="10" y="8" width="500" height="114" rx="10" fill="#221710" stroke="#c8973e" stroke-width="2.4"/>
          <circle cx="88" cy="65" r="44" fill="#fbf3de" stroke="#e2b55a" stroke-width="4"/>
          <line x1="88" y1="65" x2="64" y2="82" stroke="#1b1209" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="88" y1="65" x2="52" y2="53" stroke="#1b1209" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="88" cy="65" r="4" fill="#862024"/>
          <text x="164" y="54" font-size="24" font-weight="900" fill="#ffe39a" font-family="Trebuchet MS, sans-serif">STOPPED AT 7 : 42</text>
          <text x="164" y="84" font-size="17" fill="#f3e7cf" font-family="Georgia, serif">Tide minute: 42 — the minute the midnight flood sealed.</text>
        </svg>
      `;
      const baseNote = state.clockCompartmentOpen
        ? state.plateTaken
          ? 'Its secret base compartment clicked open after three bell tolls (you already took the engraved plate).'
          : 'Its secret base compartment has clicked open — click the gleaming brass plate at the clock’s base to take it!'
        : 'A fine seam runs around the carved wooden base, coupled to an acoustic bell-lever inside.';
      examineBody.innerHTML = `
        <p class="clue-quote">“Stopped at seven forty-two, the minute the tide turned.”</p>
        <p>${baseNote}</p>
      `;
      return;
    }

    if (subject === 'moon-wall') {
      examineKicker.textContent = 'BY THE ARCHED WINDOW';
      examineTitle.textContent = 'Moonlit Phosphor Numerals';
      examineIllustration.innerHTML = `
        <svg viewBox="0 0 520 132" width="100%" aria-hidden="true">
          <rect x="10" y="8" width="500" height="116" rx="10" fill="#0b1f2d" stroke="#76e8ff" stroke-width="2.4"/>
          <path d="M168 38a28 28 0 1 0 16 49 23 23 0 0 1-16-49Z" fill="#bcf9ff"/>
          <text x="275" y="86" font-size="64" font-weight="900" fill="#d8fdff" text-anchor="middle" font-family="Georgia, serif">19</text>
        </svg>
      `;
      examineBody.innerHTML = `
        <p class="clue-quote">Beside the rain-streaked casement, pale tide-phosphor glows in the moonlight: a crescent moon and the pair <strong>19</strong>.</p>
      `;
      return;
    }

    if (subject === 'bell-plaque') {
      examineKicker.textContent = 'BRASS WALL PLAQUE';
      examineTitle.textContent = 'Inscription Beneath the Ship’s Bell';
      examineIllustration.innerHTML = '';
      examineBody.innerHTML = `
        <p class="clue-quote">“Ring me as many times as the chart has lighthouses, then listen.”</p>
        <p>Tolls rung so far: <strong>${state.bellTolls}</strong>.</p>
      `;
      return;
    }

    if (subject === 'safe-note') {
      examineKicker.textContent = 'FROM INSIDE THE IRON SAFE';
      examineTitle.textContent = 'Second Archivist’s Note';
      examineIllustration.innerHTML = '';
      examineBody.innerHTML = `
        <p class="clue-quote">“Nine bells end the night. The door counts only what the room has already told you.”</p>
        <p>Beside this note lay the heavy <strong>Tide Crank</strong> — shaped for the circular tide-dial ring on the red door.</p>
      `;
      return;
    }

    if (subject === 'engraved-plate') {
      examineKicker.textContent = 'HIDDEN CLOCK COMPARTMENT';
      examineTitle.textContent = 'Engraved Brass Recipe Plate';
      examineIllustration.innerHTML = `
        <svg viewBox="0 0 520 116" width="100%" aria-hidden="true">
          <rect x="12" y="10" width="496" height="96" rx="10" fill="#dfb155" stroke="#5b3d10" stroke-width="3"/>
          <text x="260" y="48" font-size="19" font-weight="900" fill="#231404" text-anchor="middle" font-family="Trebuchet MS, sans-serif">CLOCK  •  CLOCK   +   MOON  •  MOON</text>
          <text x="260" y="80" font-size="21" font-weight="700" fill="#1d1104" text-anchor="middle" font-family="Georgia, serif">“Door code: the tide minute, then the moon’s pair.”</text>
        </svg>
      `;
      examineBody.innerHTML = `
        <p>Four digits for the lower brass keypad on the tide door: the two-digit minute when the stopped clock froze, followed by the two-digit pair painted in moonlight by the window.</p>
      `;
      return;
    }

    if (subject === 'red-lens') {
      examineKicker.textContent = 'SURVEYOR’S INSTRUMENT';
      examineTitle.textContent = 'Red Glass Lens';
      examineIllustration.innerHTML = '';
      examineBody.innerHTML = `
        <p>A bevelled crimson glass set in brass. Select it in the inventory bar and click the <strong>Harbour Chart</strong> to reveal any surveyor’s red-wash notes.</p>
      `;
      return;
    }

    if (subject === 'wave-key') {
      examineKicker.textContent = 'FOUND UNDER THE RUG';
      examineTitle.textContent = 'Brass Wave-Key';
      examineIllustration.innerHTML = '';
      examineBody.innerHTML = `
        <p>Its bit is filed in an unmistakable wave crest, matching the upper brass keyhole plate on the red tide door.</p>
      `;
      return;
    }

    if (subject === 'tide-crank') {
      examineKicker.textContent = 'TAKEN FROM THE IRON SAFE';
      examineTitle.textContent = 'Heavy Tide-Dial Crank';
      examineIllustration.innerHTML = '';
      examineBody.innerHTML = `
        <p>A socketed bronze-and-iron wrench built to engage the central square hub of the tide door’s middle rotating ring.</p>
      `;
    }
  }

  function openDoorKeypadPanel(state) {
    closeAllPanels(true);
    activeMode = 'keypad';
    backdrop.className = 'mode-keypad';
    backdrop.hidden = false;
    keypadPanel.hidden = false;
    refreshKeypadDisplay(state);
  }

  function refreshKeypadDisplay(state) {
    keypadLamp.classList.toggle('unlocked', state.lock3Open);
    const shown = state.lock3Open ? '4219' : state.keypadInput;
    for (let i = 0; i < 4; i += 1) {
      keypadDigits[i].textContent = shown[i] ?? '_';
    }
  }

  function shakeCard(cardEl) {
    cardEl.classList.remove('shake-error');
    void cardEl.offsetWidth;
    cardEl.classList.add('shake-error');
  }

  function openSafeDialPanel(state) {
    closeAllPanels(true);
    activeMode = 'dial';
    backdrop.className = 'mode-dial';
    backdrop.hidden = false;
    dialPanel.hidden = false;
    ensureSafeDialSvgBuilt();
    refreshSafeDialUI(state);
  }

  function ensureSafeDialSvgBuilt() {
    if (dialRotorEl) return;
    let numeralsMarkup = '';
    for (let n = 0; n < 10; n += 1) {
      const deg = n * 36;
      const rad = ((deg - 90) * Math.PI) / 180;
      const nx = 132 + Math.cos(rad) * 86;
      const ny = 132 + Math.sin(rad) * 86;
      const tx1 = 132 + Math.cos(rad) * 107;
      const ty1 = 132 + Math.sin(rad) * 107;
      const tx2 = 132 + Math.cos(rad) * 118;
      const ty2 = 132 + Math.sin(rad) * 118;
      numeralsMarkup += `
        <line x1="${tx1.toFixed(1)}" y1="${ty1.toFixed(1)}" x2="${tx2.toFixed(1)}" y2="${ty2.toFixed(1)}" stroke="#ffe294" stroke-width="3"/>
        <g class="dial-num-hit" data-dial-num="${n}" style="cursor:pointer">
          <circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="19.5" fill="#101f26" stroke="#eab957" stroke-width="2.2"/>
          <text class="dial-upright-num" data-cx="${nx.toFixed(1)}" data-cy="${ny.toFixed(1)}"
            x="${nx.toFixed(1)}" y="${(ny + 1).toFixed(1)}" text-anchor="middle" dominant-baseline="central"
            font-family="Trebuchet MS, sans-serif" font-size="22" font-weight="900" fill="#fff8e3">${n}</text>
        </g>
      `;
    }

    dialSvgHost.innerHTML = `
      <svg id="safe-dial-svg" viewBox="0 0 264 264" width="264" height="264">
        <circle cx="132" cy="132" r="126" fill="#23323a" stroke="#f0c467" stroke-width="5"/>
        <g id="dial-rotor">
          <circle cx="132" cy="132" r="118" fill="#18242a" stroke="#c8973e" stroke-width="3"/>
          ${numeralsMarkup}
        </g>
        <!-- Fixed 12 o'clock brass index pointer -->
        <polygon points="132,23 121,4 143,4" fill="#ff5454" stroke="#ffe7a0" stroke-width="2"/>
        <!-- Center brass SET hub -->
        <g id="dial-set-hub" role="button" tabindex="0" aria-label="Lock in current dial number" style="cursor:pointer">
          <circle cx="132" cy="132" r="42" fill="#dfb053" stroke="#fff3c4" stroke-width="3"/>
          <circle cx="132" cy="132" r="34" fill="#9c6e21"/>
          <text id="dial-hub-num" x="132" y="125" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-size="24" font-weight="900" fill="#fff8e6">0</text>
          <text x="132" y="147" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-size="12" font-weight="900" letter-spacing="1.5" fill="#1e1203">SET</text>
        </g>
      </svg>
    `;

    dialRotorEl = dialSvgHost.querySelector('#dial-rotor');
    dialHubLabelEl = dialSvgHost.querySelector('#dial-hub-num');

    dialSvgHost.querySelectorAll('[data-dial-num]').forEach((node) => {
      node.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const num = Number(node.getAttribute('data-dial-num'));
        callbacks.onDialPickNumber(num);
      });
    });

    const hub = dialSvgHost.querySelector('#dial-set-hub');
    hub.addEventListener('click', (ev) => {
      ev.stopPropagation();
      callbacks.onDialCommitCurrent();
    });

    // Pointer drag rotation around wheel center (clockwise = RIGHT, counter-clockwise = LEFT)
    const svgEl = dialSvgHost.querySelector('#safe-dial-svg');
    svgEl.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('[data-dial-num]') || ev.target.closest('#dial-set-hub')) return;
      const rect = svgEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      dragActive = true;
      dragLastAngle = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
      dragAccumDeg = 0;
      svgEl.setPointerCapture(ev.pointerId);
    });

    svgEl.addEventListener('pointermove', (ev) => {
      if (!dragActive) return;
      const rect = svgEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
      let delta = angle - dragLastAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      dragLastAngle = angle;
      dragAccumDeg += delta;
      while (Math.abs(dragAccumDeg) >= 32) {
        const dir = dragAccumDeg > 0 ? 'R' : 'L';
        dragAccumDeg -= dragAccumDeg > 0 ? 32 : -32;
        callbacks.onDialStepNotch(dir);
      }
    });

    const stopDrag = () => {
      dragActive = false;
      dragAccumDeg = 0;
    };
    svgEl.addEventListener('pointerup', stopDrag);
    svgEl.addEventListener('pointercancel', stopDrag);
  }

  function refreshSafeDialUI(state) {
    ensureSafeDialSvgBuilt();
    const rotDeg = -state.dialCurrentNum * 36;
    dialRotorEl.setAttribute('transform', `rotate(${rotDeg}, 132, 132)`);
    dialRotorEl.querySelectorAll('.dial-upright-num').forEach((txt) => {
      const cx = txt.getAttribute('data-cx');
      const cy = txt.getAttribute('data-cy');
      txt.setAttribute('transform', `rotate(${-rotDeg}, ${cx}, ${cy})`);
    });
    dialHubLabelEl.textContent = String(state.dialCurrentNum);

    dialDirLeft.classList.toggle('active', state.dialDirection === 'L');
    dialDirRight.classList.toggle('active', state.dialDirection === 'R');

    for (let i = 0; i < 3; i += 1) {
      const step = state.dialSteps[i];
      const box = dialTumblers[i];
      const strong = box.querySelector('strong');
      if (step) {
        box.classList.add('filled');
        strong.textContent = step.dir === 'R' ? `R ${step.num} ▶` : `◀ L ${step.num}`;
      } else {
        box.classList.remove('filled');
        strong.textContent = '—';
      }
    }
  }

  // Wire static close & keypad/dial buttons
  examineClose.addEventListener('click', () => closeAllPanels());
  keypadClose.addEventListener('click', () => closeAllPanels());
  dialClose.addEventListener('click', () => closeAllPanels());

  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) closeAllPanels();
  });

  keypadGrid.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-key]');
    if (!btn) return;
    callbacks.onKeypadPress(btn.dataset.key);
  });

  dialDirLeft.addEventListener('click', () => callbacks.onDialSetDirection('L'));
  dialDirRight.addEventListener('click', () => callbacks.onDialSetDirection('R'));
  dialStepLeft.addEventListener('click', () => callbacks.onDialStepNotch('L'));
  dialStepRight.addEventListener('click', () => callbacks.onDialStepNotch('R'));
  dialResetBtn.addEventListener('click', () => callbacks.onDialReset());

  return {
    getActiveMode: () => activeMode,
    getActiveSubject: () => activeSubject,
    closeAllPanels,
    openExaminePanel,
    openDoorKeypadPanel,
    openSafeDialPanel,
    refreshKeypadDisplay,
    refreshSafeDialUI,
    shakeKeypad: () => shakeCard(keypadPanel),
    shakeSafeDial: () => shakeCard(dialPanel),
  };
}

function buildHarbourChartSvg(rubyMode) {
  const bg = rubyMode ? '#f7cfc5' : '#f4e3be';
  const sea = rubyMode ? '#d99a92' : '#bdd6dc';
  const ink = rubyMode ? '#5e0e14' : '#26170a';
  const flashCol = rubyMode ? '#c81922' : '#d68612';

  return `
    <svg viewBox="0 0 560 185" width="100%" aria-hidden="true">
      <rect x="4" y="4" width="552" height="177" rx="10" fill="${bg}" stroke="#8c6323" stroke-width="2.5"/>
      <path d="M6 122 Q140 88 280 118 T554 108 L554 179 L6 179 Z" fill="${sea}" opacity="0.7"/>

      <!-- Tide order dashed arrow -->
      <path d="M116 84 C185 112 225 114 272 94 C326 72 380 72 432 84" fill="none" stroke="#961e24" stroke-width="3.2" stroke-dasharray="7 5"/>
      <polygon points="444,86 428,77 430,93" fill="#961e24"/>

      <!-- Beacon 1: Gull Rock (3) -->
      <g transform="translate(96, 86)">
        <line x1="-18" y1="-44" x2="-6" y2="-28" stroke="${flashCol}" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="0" y1="-50" x2="0" y2="-31" stroke="${flashCol}" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="18" y1="-44" x2="6" y2="-28" stroke="${flashCol}" stroke-width="3.5" stroke-linecap="round"/>
        <polygon points="-8,12 -5,-22 5,-22 8,12" fill="${ink}"/>
        <circle cx="0" cy="-25" r="5" fill="#ffc247"/>
        <text x="0" y="32" text-anchor="middle" font-size="14" font-weight="900" fill="${ink}" font-family="Trebuchet MS, sans-serif">GULL ROCK</text>
        <text x="0" y="56" text-anchor="middle" font-size="27" font-weight="900" fill="#8e1b20" font-family="Trebuchet MS, sans-serif">3 (↻ R)</text>
      </g>

      <!-- Beacon 2: Lantern Point (1) -->
      <g transform="translate(280, 96)">
        <line x1="0" y1="-50" x2="0" y2="-30" stroke="${flashCol}" stroke-width="4" stroke-linecap="round"/>
        <polygon points="-8,10 -5,-22 5,-22 8,10" fill="${ink}"/>
        <circle cx="0" cy="-25" r="5" fill="#ffc247"/>
        <text x="0" y="30" text-anchor="middle" font-size="14" font-weight="900" fill="${ink}" font-family="Trebuchet MS, sans-serif">LANTERN POINT</text>
        <text x="0" y="54" text-anchor="middle" font-size="27" font-weight="900" fill="#8e1b20" font-family="Trebuchet MS, sans-serif">1 (↺ L)</text>
      </g>

      <!-- Beacon 3: Widow's Tooth (4) -->
      <g transform="translate(462, 86)">
        <line x1="-22" y1="-42" x2="-9" y2="-27" stroke="${flashCol}" stroke-width="3.4" stroke-linecap="round"/>
        <line x1="-7" y1="-50" x2="-3" y2="-30" stroke="${flashCol}" stroke-width="3.4" stroke-linecap="round"/>
        <line x1="7" y1="-50" x2="3" y2="-30" stroke="${flashCol}" stroke-width="3.4" stroke-linecap="round"/>
        <line x1="22" y1="-42" x2="9" y2="-27" stroke="${flashCol}" stroke-width="3.4" stroke-linecap="round"/>
        <polygon points="-8,12 -5,-22 5,-22 8,12" fill="${ink}"/>
        <circle cx="0" cy="-25" r="5" fill="#ffc247"/>
        <text x="0" y="32" text-anchor="middle" font-size="14" font-weight="900" fill="${ink}" font-family="Trebuchet MS, sans-serif">WIDOW’S TOOTH</text>
        <text x="0" y="56" text-anchor="middle" font-size="27" font-weight="900" fill="#8e1b20" font-family="Trebuchet MS, sans-serif">4 (↻ R)</text>
      </g>
    </svg>
  `;
}
