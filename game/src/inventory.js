// Six-slot bottom inventory bar with high-contrast inline SVG item icons, gold selection state,
// one-click note inspection, and inspect badges for tools.

export const INVENTORY_ITEMS = {
  'wave-key': {
    id: 'wave-key',
    name: 'Wave Key',
    kind: 'tool',
    summary: 'Small brass key with wave-cut teeth found beneath the curled rug corner.',
  },
  'torn-note': {
    id: 'torn-note',
    name: 'Torn Note',
    kind: 'note',
    summary: 'Two-sided archivist’s note from the desk drawer.',
  },
  'red-lens': {
    id: 'red-lens',
    name: 'Red Lens',
    kind: 'tool',
    summary: 'Crimson surveyor’s glass that reveals red-ink wash annotations on charts.',
  },
  'tide-crank': {
    id: 'tide-crank',
    name: 'Tide Crank',
    kind: 'tool',
    summary: 'Heavy socketed brass-and-iron crank handle taken from the iron safe.',
  },
  'safe-note': {
    id: 'safe-note',
    name: 'Safe Note',
    kind: 'note',
    summary: 'Wax-sealed midnight watch note kept inside the iron safe.',
  },
  'engraved-plate': {
    id: 'engraved-plate',
    name: 'Brass Plate',
    kind: 'note',
    summary: 'Engraved brass plate from the stopped clock’s secret base drawer.',
  },
};

const TOTAL_SLOTS = 6;

export function renderItemIconSvg(itemId) {
  switch (itemId) {
    case 'wave-key':
      return `
        <svg viewBox="0 0 48 44" aria-hidden="true">
          <circle cx="13" cy="22" r="9" fill="none" stroke="#ffe18c" stroke-width="4"/>
          <circle cx="13" cy="22" r="3.5" fill="#ffe18c"/>
          <path d="M22 22h21v9l-5-4-4 5-5-4v-6" fill="none" stroke="#f3be58" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
    case 'torn-note':
      return `
        <svg viewBox="0 0 48 44" aria-hidden="true">
          <path d="M10 6h23l7 7v25l-6-3-6 3-6-3-6 3-6-3Z" fill="#f5e6c3" stroke="#9e7432" stroke-width="2.4"/>
          <path d="M33 6v8h7" fill="#dfd0ab" stroke="#9e7432" stroke-width="2"/>
          <path d="M15 17h16M15 23h18M15 29h12" stroke="#472d12" stroke-width="2.6" stroke-linecap="round"/>
        </svg>`;
    case 'red-lens':
      return `
        <svg viewBox="0 0 48 44" aria-hidden="true">
          <circle cx="21" cy="19" r="12" fill="rgba(224, 38, 52, 0.82)" stroke="#ffe08a" stroke-width="3.6"/>
          <path d="M15 13a7 7 0 0 1 8-2" fill="none" stroke="#ffd2d8" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M30 28l11 10" stroke="#e0ae4e" stroke-width="5" stroke-linecap="round"/>
        </svg>`;
    case 'tide-crank':
      return `
        <svg viewBox="0 0 48 44" aria-hidden="true">
          <rect x="7" y="9" width="13" height="13" rx="3" fill="#e6b656" stroke="#fff0b8" stroke-width="2.4"/>
          <rect x="11" y="13" width="5" height="5" fill="#18120a"/>
          <path d="M20 16h14v17" fill="none" stroke="#d8a547" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="34" cy="35" r="5.5" fill="#7c4b22" stroke="#ffe194" stroke-width="2.2"/>
        </svg>`;
    case 'safe-note':
      return `
        <svg viewBox="0 0 48 44" aria-hidden="true">
          <rect x="8" y="8" width="32" height="28" rx="3" fill="#efe0bc" stroke="#9b7231" stroke-width="2.4"/>
          <path d="M13 16h22M13 22h18" stroke="#3c2610" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="32" cy="28" r="5.5" fill="#a8242a" stroke="#ffd28a" stroke-width="1.6"/>
        </svg>`;
    case 'engraved-plate':
      return `
        <svg viewBox="0 0 48 44" aria-hidden="true">
          <rect x="5" y="10" width="38" height="24" rx="4" fill="#eab957" stroke="#fff1be" stroke-width="2.4"/>
          <circle cx="16" cy="22" r="5.5" fill="none" stroke="#2c1a05" stroke-width="2.4"/>
          <path d="M16 19v3l2.5 1.5" fill="none" stroke="#2c1a05" stroke-width="2" stroke-linecap="round"/>
          <path d="M33 16.5a6 6 0 1 0 3.5 10.6 5 5 0 0 1-3.5-10.6Z" fill="#2c1a05"/>
        </svg>`;
    default:
      return '';
  }
}

export function renderInventoryBar(container, state, handlers) {
  container.innerHTML = '';

  for (let i = 0; i < TOTAL_SLOTS; i += 1) {
    const itemId = state.inventory[i] || null;
    const meta = itemId ? INVENTORY_ITEMS[itemId] : null;

    if (!meta) {
      const empty = document.createElement('div');
      empty.className = 'inv-slot empty';
      empty.dataset.slot = String(i);
      empty.innerHTML = '<span class="inv-empty-mark" aria-hidden="true">◇</span>';
      container.appendChild(empty);
      continue;
    }

    const isSelected = state.selectedItem === itemId;
    const isUsed = Boolean(state.usedItems[itemId]);

    const slot = document.createElement('div');
    slot.className = `inv-slot occupied${isSelected ? ' selected' : ''}`;
    slot.dataset.slot = String(i);
    slot.dataset.item = itemId;

    const mainBtn = document.createElement('button');
    mainBtn.type = 'button';
    mainBtn.className = 'inv-main-trigger';
    mainBtn.dataset.itemId = itemId;
    mainBtn.style.cssText =
      'all:unset;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;';
    mainBtn.setAttribute(
      'aria-label',
      meta.kind === 'note' ? `Read ${meta.name}` : `Select ${meta.name}`
    );
    mainBtn.innerHTML = `
      <span class="inv-icon-wrap">${renderItemIconSvg(itemId)}</span>
      <span class="inv-name">${meta.name}</span>
    `;

    mainBtn.addEventListener('click', () => {
      if (meta.kind === 'note') {
        handlers.onExamineItem(itemId);
      } else {
        handlers.onToggleSelectItem(itemId, meta);
      }
    });

    slot.appendChild(mainBtn);

    if (isUsed) {
      const badge = document.createElement('span');
      badge.className = 'inv-used-tag';
      badge.title = 'Already used on its lock';
      badge.textContent = '✓';
      slot.appendChild(badge);
    }

    const inspectBtn = document.createElement('button');
    inspectBtn.type = 'button';
    inspectBtn.className = 'inv-inspect-btn';
    inspectBtn.dataset.inspectId = itemId;
    inspectBtn.title = `Inspect ${meta.name}`;
    inspectBtn.setAttribute('aria-label', `Inspect ${meta.name}`);
    inspectBtn.textContent = '?';
    inspectBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      handlers.onExamineItem(itemId);
    });
    slot.appendChild(inspectBtn);

    container.appendChild(slot);
  }
}
