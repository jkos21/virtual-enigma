/**
 * Interactive SVG Steckerbrett (Plugboard) UI Controller
 * Manages socket rendering, click-to-pair, drag-and-drop patching,
 * realistic drooped SVG braided cables with vintage brass jacks, and audio feedback.
 */

const CABLE_COLORS = [
  '#b23b3b', // Deep crimson
  '#2a6f97', // Vintage navy
  '#386641', // Olive drab
  '#c77dff', // Amethyst violet
  '#bc6c25', // Leather brown
  '#d4a373', // Khaki braided
  '#e09f3e', // Mustard gold
  '#2ec4b6', // Seafoam teal
  '#4a4e69', // Slate grey
  '#e76f51', // Terracotta
  '#6b705c', // Field green
  '#9c6644', // Dark mahogany
  '#588157'  // Sage army
];

export class PlugboardUI {
  /**
   * @param {Object} options
   * @param {HTMLElement} options.container DOM element containing the plugboard
   * @param {SVGElement} options.svgContainer SVG layer for drawing wires
   * @param {Function} options.onChange Callback when pairs change (newPairsString)
   * @param {Object} options.audio EnigmaAudio instance
   */
  constructor(options) {
    this.container = options.container;
    this.svgContainer = options.svgContainer;
    this.onChange = options.onChange || (() => {});
    this.audio = options.audio;

    this.selectedSocket = null;
    this.pairs = new Map(); // letter -> letter
    this.colorMap = new Map(); // sorted pair key 'AB' -> color

    this.initDOM();
    this.bindEvents();
    window.addEventListener('resize', () => this.renderCables());
    if (typeof ResizeObserver !== 'undefined' && this.container) {
      new ResizeObserver(() => this.renderCables()).observe(this.container);
    }
    requestAnimationFrame(() => this.renderCables());
  }

  initDOM() {
    // German QWERTZ or standard QWERTZ / Alphabetic layout for plugboard
    // Historical Steckerbrett used the standard QWERTZ layout identical to keyboard!
    // Row 1: Q W E R T Z U I O
    // Row 2: A S D F G H J K
    // Row 3: P Y X C V B N M L
    // (Note: German Steckerbrett arranged P Y X C V B N M L)
    const rows = [
      ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'],
      ['P', 'Y', 'X', 'C', 'V', 'B', 'N', 'M', 'L']
    ];

    let html = '';
    rows.forEach((row, rowIdx) => {
      html += `<div class="stecker-row stecker-row-${rowIdx + 1}" role="group" aria-label="Steckerbrett Row ${rowIdx + 1}">`;
      row.forEach(letter => {
        html += `
          <button type="button" 
                  class="stecker-socket" 
                  data-letter="${letter}" 
                  id="socket-${letter}" 
                  aria-label="Plugboard socket ${letter}"
                  title="Socket ${letter}">
            <span class="socket-letter">${letter}</span>
            <span class="socket-jack-hole">
              <span class="jack-contact top-contact"></span>
              <span class="jack-contact bottom-contact"></span>
            </span>
            <span class="socket-connected-label" id="connected-label-${letter}" aria-hidden="true"></span>
          </button>
        `;
      });
      html += `</div>`;
    });

    this.container.innerHTML = html;
  }

  bindEvents() {
    this.container.addEventListener('click', (e) => {
      const socketBtn = e.target.closest('.stecker-socket');
      if (!socketBtn) return;
      const letter = socketBtn.dataset.letter;
      this.handleSocketClick(letter);
    });
  }

  handleSocketClick(letter) {
    if (!this.selectedSocket) {
      // If already connected, clicking it unplugs the cable!
      if (this.pairs.has(letter)) {
        const partner = this.pairs.get(letter);
        this.removePair(letter, partner);
        if (this.audio) this.audio.playPlugDisconnect();
        this.notifyChange();
        return;
      }

      // Check max cables (13 pairs is maximum theoretical, 10 is standard military)
      if (this.pairs.size >= 26) {
        alert('All 13 plugboard cables are in use! Click an existing plug to remove it.');
        return;
      }

      this.selectedSocket = letter;
      this.highlightSocket(letter, true);
      if (this.audio) this.audio.playPlugConnect();
    } else {
      const first = this.selectedSocket;
      this.highlightSocket(first, false);
      this.selectedSocket = null;

      if (first === letter) {
        // Clicked same socket -> cancel
        if (this.audio) this.audio.playPlugDisconnect();
        return;
      }

      // If second socket is already connected to someone else, disconnect it first
      if (this.pairs.has(letter)) {
        const oldPartner = this.pairs.get(letter);
        this.removePair(letter, oldPartner);
      }

      this.addPair(first, letter);
      if (this.audio) this.audio.playPlugConnect();
      this.notifyChange();
    }
  }

  highlightSocket(letter, isSelected) {
    const el = this.container.querySelector(`#socket-${letter}`);
    if (el) {
      if (isSelected) {
        el.classList.add('selected-socket');
      } else {
        el.classList.remove('selected-socket');
      }
    }
  }

  addPair(a, b) {
    if (a === b) return;
    this.pairs.set(a, b);
    this.pairs.set(b, a);

    const pairKey = [a, b].sort().join('');
    if (!this.colorMap.has(pairKey)) {
      const usedColors = new Set(this.colorMap.values());
      const availableColor = CABLE_COLORS.find(c => !usedColors.has(c)) || CABLE_COLORS[this.colorMap.size % CABLE_COLORS.length];
      this.colorMap.set(pairKey, availableColor);
    }

    this.renderCables();
    this.updateSocketLabels();
  }

  removePair(a, b) {
    this.pairs.delete(a);
    this.pairs.delete(b);
    const pairKey = [a, b].sort().join('');
    this.colorMap.delete(pairKey);

    this.renderCables();
    this.updateSocketLabels();
  }

  clearAll() {
    this.pairs.clear();
    this.colorMap.clear();
    this.selectedSocket = null;
    this.container.querySelectorAll('.stecker-socket').forEach(el => {
      el.classList.remove('selected-socket');
    });
    this.renderCables();
    this.updateSocketLabels();
    if (this.audio) this.audio.playPlugDisconnect();
    this.notifyChange();
  }

  setPairsFromString(pairString) {
    this.pairs.clear();
    this.colorMap.clear();
    this.selectedSocket = null;

    const parts = (pairString || '').toUpperCase().trim().split(/\s+/).filter(Boolean);
    for (const part of parts) {
      if (part.length === 2) {
        const a = part[0];
        const b = part[1];
        if (/[A-Z]/.test(a) && /[A-Z]/.test(b) && a !== b) {
          if (!this.pairs.has(a) && !this.pairs.has(b)) {
            this.addPair(a, b);
          }
        }
      }
    }
    this.renderCables();
    this.updateSocketLabels();
  }

  randomMilitarySetup(numPairs = 10) {
    this.clearAll();
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    // Shuffle Fisher-Yates
    for (let i = alphabet.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [alphabet[i], alphabet[j]] = [alphabet[j], alphabet[i]];
    }

    for (let i = 0; i < numPairs * 2; i += 2) {
      this.addPair(alphabet[i], alphabet[i + 1]);
    }

    if (this.audio) this.audio.playPlugConnect();
    this.notifyChange();
  }

  getPairsString() {
    const list = [];
    const seen = new Set();
    for (const [a, b] of this.pairs.entries()) {
      if (!seen.has(a) && !seen.has(b)) {
        list.push(`${a}${b}`);
        seen.add(a);
        seen.add(b);
      }
    }
    return list.sort().join(' ');
  }

  notifyChange() {
    this.onChange(this.getPairsString());
  }

  updateSocketLabels() {
    const sockets = this.container.querySelectorAll('.stecker-socket');
    sockets.forEach(btn => {
      const letter = btn.dataset.letter;
      const labelEl = btn.querySelector('.socket-connected-label');
      if (this.pairs.has(letter)) {
        const partner = this.pairs.get(letter);
        btn.classList.add('plugged-socket');
        const pairKey = [letter, partner].sort().join('');
        const color = this.colorMap.get(pairKey) || '#d4a373';
        btn.style.setProperty('--cable-color', color);
        if (labelEl) labelEl.textContent = `→${partner}`;
        btn.setAttribute('aria-label', `Socket ${letter} connected to ${partner}`);
      } else {
        btn.classList.remove('plugged-socket');
        btn.style.removeProperty('--cable-color');
        if (labelEl) labelEl.textContent = '';
        btn.setAttribute('aria-label', `Plugboard socket ${letter}`);
      }
    });
  }

  renderCables() {
    if (!this.svgContainer) return;

    const svgRect = this.svgContainer.getBoundingClientRect();
    if (svgRect.width === 0 || svgRect.height === 0) {
      if (!this._renderRetryScheduled) {
        this._renderRetryScheduled = true;
        requestAnimationFrame(() => {
          this._renderRetryScheduled = false;
          this.renderCables();
        });
      }
      return;
    }

    this.svgContainer.setAttribute('viewBox', `0 0 ${svgRect.width} ${svgRect.height}`);

    const drawnPairs = new Set();
    let svgContent = `
      <defs>
        <filter id="cable-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="5" stdDeviation="3" flood-color="rgba(0,0,0,0.6)" />
        </filter>
        <linearGradient id="plug-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f5d77f"/>
          <stop offset="50%" stop-color="#c99738"/>
          <stop offset="100%" stop-color="#805b12"/>
        </linearGradient>
      </defs>
    `;

    for (const [a, b] of this.pairs.entries()) {
      const pairKey = [a, b].sort().join('');
      if (drawnPairs.has(pairKey)) continue;
      drawnPairs.add(pairKey);

      const elA = this.container.querySelector(`#socket-${a} .socket-jack-hole`);
      const elB = this.container.querySelector(`#socket-${b} .socket-jack-hole`);
      if (!elA || !elB) continue;

      const rectA = elA.getBoundingClientRect();
      const rectB = elB.getBoundingClientRect();

      const x1 = rectA.left + rectA.width / 2 - svgRect.left;
      const y1 = rectA.top + rectA.height / 2 - svgRect.top;
      const x2 = rectB.left + rectB.width / 2 - svgRect.left;
      const y2 = rectB.top + rectB.height / 2 - svgRect.top;

      const color = this.colorMap.get(pairKey) || '#d4a373';
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Realistic droop / sag calculation based on distance
      const sag = Math.min(85, Math.max(30, dist * 0.35));
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2 + sag;

      // Cubic Bezier curve path
      const cp1x = x1;
      const cp1y = y1 + sag * 0.9;
      const cp2x = x2;
      const cp2y = y2 + sag * 0.9;
      const pathD = `M ${x1} ${y1} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x2} ${y2}`;

      svgContent += `
        <g class="plug-cable-group" data-pair="${pairKey}">
          <!-- Cable shadow -->
          <path d="${pathD}" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="7" stroke-linecap="round" filter="url(#cable-shadow)"/>
          <!-- Cable outer core -->
          <path d="${pathD}" fill="none" stroke="${color}" stroke-width="5.5" stroke-linecap="round"/>
          <!-- Cable texture highlight (braided cord illusion) -->
          <path d="${pathD}" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,3"/>
          
          <!-- Brass jack plugs at ends -->
          <circle cx="${x1}" cy="${y1}" r="7" fill="url(#plug-brass)" stroke="#4a3710" stroke-width="1.5"/>
          <circle cx="${x1}" cy="${y1}" r="3" fill="#222"/>
          <circle cx="${x2}" cy="${y2}" r="7" fill="url(#plug-brass)" stroke="#4a3710" stroke-width="1.5"/>
          <circle cx="${x2}" cy="${y2}" r="3" fill="#222"/>
        </g>
      `;
    }

    this.svgContainer.innerHTML = svgContent;
  }
}
