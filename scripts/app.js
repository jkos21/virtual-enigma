/**
 * Main Application Controller for Virtual Enigma Machine
 */

import { EnigmaMachine, ROTOR_DEFINITIONS, REFLECTOR_DEFINITIONS } from './enigma-engine.js';
import { EnigmaAudio } from './audio-synthesizer.js';
import { PlugboardUI } from './plugboard-ui.js';
import { CircuitTracerUI } from './circuit-tracer-ui.js';
import { TapePrinter } from './tape-printer.js';

// Historical Presets Library
export const HISTORICAL_PRESETS = [
  {
    id: 'wehrmacht-1930',
    name: '1930 Wehrmacht Instruction Manual',
    description: 'Authentic German Army test message from the 1930 operating instructions manual.',
    model: 'I',
    rotors: ['II', 'I', 'III'],
    reflector: 'A',
    rings: [24, 13, 22],
    positions: ['A', 'B', 'L'],
    plugboard: 'AM FI NV PS TU WZ',
    samplePlaintext: 'FEINDLIQEINFANTERIEKOLONNEBEOBAQTETXANFANGSUEDAUSGANGBAERWALDEXENDEDREIKMOSTWAERTSNEUSTADT',
    sampleCiphertext: 'GCDSEAHUGWTQGRKVLFGXUCALXVYMIGMMNMFDXTGNVHVRMMEVOUYFZSLRHDRRXFJWCFHUHMUNZEFRDISIKBGPMYVXUZ',
    grouping: 5
  },
  {
    id: 'uboat-m4-1942',
    name: '1942 Kriegsmarine U-264 (Shark Cipher)',
    description: 'Authentic 4-rotor message sent by submarine U-264 captain Hartwig Looks in November 1942.',
    model: 'M4',
    rotors: ['Beta', 'II', 'IV', 'I'],
    reflector: 'B_Thin',
    rings: [1, 1, 1, 22],
    positions: ['V', 'J', 'N', 'A'],
    plugboard: 'AT BL DF GJ HM NW OP QY RZ VX',
    samplePlaintext: 'VONVONJLOOKSJHFFTTTEINSEINSDREIZWOYYQNNSNEUNINHALTXXBEIANGRIFFUNTERWASSERGEDRUECKTBPOSITX',
    sampleCiphertext: 'NCZWVUSXPNYMINHZXMQXSFWXWLKJAHSHNMCOCCAKUQPMKCSMHKSEINJUSBLKIOSXCKUBHMLLXCSJUSRRDVKOHULXW',
    grouping: 4
  },
  {
    id: 'luftwaffe-1941',
    name: '1941 Luftwaffe Mediterranean',
    description: 'Typical German Air Force tactical operational setup with 10 plugboard connections.',
    model: 'I',
    rotors: ['I', 'V', 'III'],
    reflector: 'B',
    rings: [12, 8, 1],
    positions: ['H', 'E', 'X'],
    plugboard: 'AG BJ CN DZ FP HW LQ OS TV UX',
    samplePlaintext: 'AUFKLARUNGSERGEBNISXBOMBENANGRIFFXAUFXMALTAXVORBEREITETXWETTERXBESTAENDIGX',
    sampleCiphertext: '',
    grouping: 5
  },
  {
    id: 'standard-basic',
    name: 'Basic Standard Enigma I',
    description: 'Clean default state with Rotors I-II-III, Reflector B, Ring 01-01-01, and no plugs.',
    model: 'I',
    rotors: ['I', 'II', 'III'],
    reflector: 'B',
    rings: [1, 1, 1],
    positions: ['A', 'A', 'A'],
    plugboard: '',
    samplePlaintext: 'ENIGMASIMULATORTESTMESSAGE',
    sampleCiphertext: '',
    grouping: 5
  }
];

class EnigmaApp {
  constructor() {
    this.audio = new EnigmaAudio();
    this.machine = new EnigmaMachine({
      model: 'I',
      rotors: ['I', 'II', 'III'],
      reflector: 'B',
      rings: [1, 1, 1],
      positions: ['A', 'A', 'A'],
      plugboard: ''
    });

    this.activeKey = null;
    this.activeLamp = null;
    this.numberDisplayMode = false; // Letters (A-Z) vs Numbers (01-26)

    this.initUI();
    this.bindKeyboard();
    this.bindRotorControls();
    this.bindSettingsControls();
    this.bindPresetModal();
    this.bindBatchDrawer();
    this.loadStateFromURL();
  }

  initUI() {
    // 1. Initialize Plugboard UI
    const plugboardContainer = document.getElementById('plugboard-sockets');
    const plugboardSvg = document.getElementById('plugboard-svg');
    this.plugboardUI = new PlugboardUI({
      container: plugboardContainer,
      svgContainer: plugboardSvg,
      audio: this.audio,
      onChange: (newPairs) => {
        this.machine.setPlugboard(newPairs);
        this.updatePlugboardSummary();
        this.saveStateToURL();
      }
    });

    // 2. Initialize Circuit Tracer UI
    const circuitContainer = document.getElementById('circuit-tracer-content');
    this.circuitUI = new CircuitTracerUI(circuitContainer);

    // 3. Initialize Paper Tape
    this.tapePrinter = new TapePrinter({
      tapeContainer: document.getElementById('tape-container'),
      cipherTapeContainer: document.getElementById('cipher-tape-strip'),
      plainTapeContainer: document.getElementById('plain-tape-strip')
    });

    // Render initial rotors and settings
    this.renderRotorBay();
    this.updatePlugboardSummary();
  }

  renderRotorBay() {
    const bay = document.getElementById('rotors-container');
    if (!bay) return;

    const isM4 = this.machine.model === 'M4';
    bay.className = `rotors-container ${isM4 ? 'model-m4' : 'model-standard'}`;

    const rotorIds = this.machine.getRotorIds();
    const positions = this.machine.getPositions();
    const rings = this.machine.getRings();

    let html = '';

    rotorIds.forEach((id, idx) => {
      const isGreek = (idx === 0 && isM4);
      const label = isGreek ? 'Greek Rotor' : `Rotor ${idx + 1}`;
      const posLetter = positions[idx];
      const posNum = posLetter.charCodeAt(0) - 64;
      const displayPos = this.numberDisplayMode ? String(posNum).padStart(2, '0') : posLetter;
      const ringVal = rings[idx];
      const ringDisplay = this.numberDisplayMode ? String(ringVal).padStart(2, '0') : String.fromCharCode(64 + ringVal);

      // Available rotor choices
      const choices = isGreek 
        ? ['Beta', 'Gamma'] 
        : (this.machine.model === 'I' ? ['I', 'II', 'III', 'IV', 'V'] : ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']);

      html += `
        <div class="rotor-assembly" data-rotor-idx="${idx}" id="rotor-assembly-${idx}">
          <div class="rotor-header">
            <span class="rotor-label">${label}</span>
            <select class="rotor-select-type" data-idx="${idx}" aria-label="Select rotor type for slot ${idx + 1}">
              ${choices.map(c => `<option value="${c}" ${c === id ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>

          <!-- Physical Rotor Wheel with Knurled Rim & Window -->
          <div class="rotor-wheel-box">
            <button type="button" class="rotor-step-btn btn-up" data-idx="${idx}" data-dir="up" aria-label="Turn rotor ${idx + 1} up">▲</button>
            <div class="rotor-window" data-idx="${idx}">
              <div class="rotor-drum" id="drum-${idx}">
                <span class="rotor-display-char">${displayPos}</span>
              </div>
            </div>
            <button type="button" class="rotor-step-btn btn-down" data-idx="${idx}" data-dir="down" aria-label="Turn rotor ${idx + 1} down">▼</button>
          </div>

          <!-- Ringstellung Setting -->
          <div class="rotor-ring-box">
            <label for="ring-select-${idx}" class="ring-label">Ring</label>
            <select id="ring-select-${idx}" class="rotor-ring-select" data-idx="${idx}" aria-label="Ring setting for rotor ${idx + 1}">
              ${Array.from({ length: 26 }, (_, i) => i + 1).map(num => {
                const letter = String.fromCharCode(64 + num);
                const text = this.numberDisplayMode ? String(num).padStart(2, '0') : `${letter} (${String(num).padStart(2, '0')})`;
                return `<option value="${num}" ${num === ringVal ? 'selected' : ''}>${text}</option>`;
              }).join('')}
            </select>
          </div>
        </div>
      `;
    });

    bay.innerHTML = html;
  }

  updateRotorDisplays(steppedIndices = []) {
    const positions = this.machine.getPositions();
    positions.forEach((posLetter, idx) => {
      const drumEl = document.getElementById(`drum-${idx}`);
      if (drumEl) {
        const charEl = drumEl.querySelector('.rotor-display-char');
        const posNum = posLetter.charCodeAt(0) - 64;
        const displayVal = this.numberDisplayMode ? String(posNum).padStart(2, '0') : posLetter;
        if (charEl) {
          charEl.textContent = displayVal;
        }

        // Animate stepping if stepped
        if (steppedIndices[idx]) {
          drumEl.classList.remove('stepping-anim');
          void drumEl.offsetWidth; // trigger reflow
          drumEl.classList.add('stepping-anim');
        }
      }
    });
  }

  bindRotorControls() {
    const bay = document.getElementById('rotors-container');
    if (!bay) return;

    // Up/Down buttons
    bay.addEventListener('click', (e) => {
      const btn = e.target.closest('.rotor-step-btn');
      if (!btn) return;
      const idx = parseInt(btn.dataset.idx, 10);
      const dir = btn.dataset.dir;

      const rotor = this.machine.rotors[idx];
      if (rotor) {
        if (dir === 'up') {
          rotor.step();
        } else {
          rotor.stepBackward();
        }
        this.audio.playRotorStep();
        this.updateRotorDisplays([idx]);
        this.saveStateToURL();
      }
    });

    // Mouse wheel on rotor window
    bay.addEventListener('wheel', (e) => {
      const windowEl = e.target.closest('.rotor-window');
      if (!windowEl) return;
      e.preventDefault();
      const idx = parseInt(windowEl.dataset.idx, 10);
      const rotor = this.machine.rotors[idx];
      if (rotor) {
        if (e.deltaY < 0) {
          rotor.step();
        } else {
          rotor.stepBackward();
        }
        this.audio.playRotorStep();
        this.updateRotorDisplays([idx]);
        this.saveStateToURL();
      }
    }, { passive: false });

    // Change rotor type
    bay.addEventListener('change', (e) => {
      if (e.target.classList.contains('rotor-select-type')) {
        const idx = parseInt(e.target.dataset.idx, 10);
        const newId = e.target.value;
        this.machine.setRotorId(idx, newId);
        this.audio.playSwitch();
        this.saveStateToURL();
      } else if (e.target.classList.contains('rotor-ring-select')) {
        const idx = parseInt(e.target.dataset.idx, 10);
        const newRing = parseInt(e.target.value, 10);
        this.machine.setRotorRing(idx, newRing);
        this.audio.playSwitch();
        this.saveStateToURL();
      }
    });
  }

  bindKeyboard() {
    // Physical Keyboard Events
    window.addEventListener('keydown', (e) => {
      // Do not capture if user is typing in an input, textarea, or dialog
      const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        e.preventDefault();
        if (e.repeat) return; // Prevent OS autorepeat for authentic mechanical single stroke
        this.pressKey(key);
      }
    });

    window.addEventListener('keyup', (e) => {
      const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const key = e.key.toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        if (this.activeKey === key) {
          this.releaseKey(key);
        }
      }
    });

    // Virtual Typewriter Keyboard Events
    const keyboardEl = document.getElementById('enigma-keyboard');
    if (!keyboardEl) return;

    keyboardEl.addEventListener('mousedown', (e) => {
      const keyBtn = e.target.closest('.key-btn');
      if (!keyBtn) return;
      const key = keyBtn.dataset.key;
      this.pressKey(key);
    });

    keyboardEl.addEventListener('mouseup', (e) => {
      const keyBtn = e.target.closest('.key-btn');
      if (!keyBtn) return;
      const key = keyBtn.dataset.key;
      this.releaseKey(key);
    });

    keyboardEl.addEventListener('mouseleave', () => {
      if (this.activeKey) {
        this.releaseKey(this.activeKey);
      }
    });

    // Mobile Touch Events
    keyboardEl.addEventListener('touchstart', (e) => {
      const keyBtn = e.target.closest('.key-btn');
      if (!keyBtn) return;
      e.preventDefault();
      const key = keyBtn.dataset.key;
      this.pressKey(key);
    }, { passive: false });

    keyboardEl.addEventListener('touchend', (e) => {
      if (this.activeKey) {
        e.preventDefault();
        this.releaseKey(this.activeKey);
      }
    });
  }

  pressKey(key) {
    this.activeKey = key;
    this.audio.playKeyDown();

    // 1. Visually press virtual key down
    const keyEl = document.querySelector(`.key-btn[data-key="${key}"]`);
    if (keyEl) keyEl.classList.add('key-depressed');

    // 2. Process character through Enigma Machine
    const result = this.machine.processChar(key);

    // 3. Update rotors visually
    this.updateRotorDisplays(result.stepped);

    // 4. Illuminate the output bulb on the lampboard
    const outChar = result.outputChar;
    this.activeLamp = outChar;
    const lampEl = document.querySelector(`.lamp-bulb[data-char="${outChar}"]`);
    if (lampEl) {
      lampEl.classList.add('lamp-lit');
    }

    // 5. Update paper tape
    this.tapePrinter.addCharacter(key, outChar);

    // 6. Update live circuit tracer
    this.circuitUI.update(result);
  }

  releaseKey(key) {
    this.audio.playKeyUp();
    this.activeKey = null;

    // Release virtual key
    const keyEl = document.querySelector(`.key-btn[data-key="${key}"]`);
    if (keyEl) keyEl.classList.remove('key-depressed');

    // Extinguish lampboard bulb
    if (this.activeLamp) {
      const lampEl = document.querySelector(`.lamp-bulb[data-char="${this.activeLamp}"]`);
      if (lampEl) lampEl.classList.remove('lamp-lit');
      this.activeLamp = null;
    }
  }

  bindSettingsControls() {
    // Machine Model selector
    const modelSelect = document.getElementById('select-machine-model');
    if (modelSelect) {
      modelSelect.addEventListener('change', (e) => {
        const newModel = e.target.value;
        this.changeMachineModel(newModel);
      });
    }

    // Reflector selector
    const refSelect = document.getElementById('select-reflector');
    if (refSelect) {
      refSelect.addEventListener('change', (e) => {
        this.machine.setReflector(e.target.value);
        this.audio.playSwitch();
        this.saveStateToURL();
      });
    }

    // Number / Letter display toggle
    const numToggle = document.getElementById('toggle-number-display');
    if (numToggle) {
      numToggle.addEventListener('change', (e) => {
        this.numberDisplayMode = e.target.checked;
        this.renderRotorBay();
      });
    }

    // Sound toggle and volume
    const soundToggle = document.getElementById('sound-mute-btn');
    const volumeSlider = document.getElementById('sound-volume-slider');
    if (soundToggle) {
      soundToggle.addEventListener('click', () => {
        const muted = !this.audio.isMuted;
        this.audio.setMuted(muted);
        soundToggle.textContent = muted ? '🔇 Muted' : '🔊 Sound On';
        soundToggle.classList.toggle('muted', muted);
      });
    }
    if (volumeSlider) {
      volumeSlider.addEventListener('input', (e) => {
        this.audio.setVolume(parseFloat(e.target.value));
      });
    }

    // Grouping buttons (4-letter, 5-letter, Continuous)
    document.querySelectorAll('.group-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.group-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const grouping = parseInt(e.currentTarget.dataset.group, 10);
        this.tapePrinter.setGrouping(grouping);
      });
    });

    // Clear Tape
    const clearTapeBtn = document.getElementById('clear-tape-btn');
    if (clearTapeBtn) {
      clearTapeBtn.addEventListener('click', () => {
        this.tapePrinter.clear();
        this.audio.playSwitch();
      });
    }

    // Copy Ciphertext
    const copyCipherBtn = document.getElementById('copy-cipher-btn');
    if (copyCipherBtn) {
      copyCipherBtn.addEventListener('click', async () => {
        const ok = await this.tapePrinter.copyCipherToClipboard();
        if (ok) {
          this.showToast('Ciphertext copied to clipboard!');
        }
      });
    }

    // Download Transcript
    const downloadTapeBtn = document.getElementById('download-transcript-btn');
    if (downloadTapeBtn) {
      downloadTapeBtn.addEventListener('click', () => {
        const summary = `${this.machine.model} | Rotors: ${this.machine.getRotorIds().join('-')} | Rings: ${this.machine.getRings().join('-')} | Plugs: ${this.machine.getPlugboardString() || 'None'}`;
        this.tapePrinter.downloadTranscript(summary);
      });
    }

    // Plugboard Actions
    const clearPlugsBtn = document.getElementById('btn-clear-plugs');
    if (clearPlugsBtn) {
      clearPlugsBtn.addEventListener('click', () => {
        this.plugboardUI.clearAll();
      });
    }

    const randomPlugsBtn = document.getElementById('btn-random-plugs');
    if (randomPlugsBtn) {
      randomPlugsBtn.addEventListener('click', () => {
        this.plugboardUI.randomMilitarySetup(10);
      });
    }

    const manualPlugsInput = document.getElementById('manual-plugs-input');
    if (manualPlugsInput) {
      manualPlugsInput.addEventListener('change', (e) => {
        this.plugboardUI.setPairsFromString(e.target.value);
        this.machine.setPlugboard(e.target.value);
        this.updatePlugboardSummary();
        this.saveStateToURL();
      });
    }

    // Share Configuration Link
    const shareBtn = document.getElementById('share-config-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        this.saveStateToURL();
        try {
          await navigator.clipboard.writeText(window.location.href);
          this.showToast('Shareable Enigma setup link copied to clipboard!');
        } catch (e) {
          prompt('Copy this URL to share your exact Enigma setup:', window.location.href);
        }
      });
    }

    // Self Test Button
    const runSelfTestBtn = document.getElementById('run-selftest-btn');
    if (runSelfTestBtn) {
      runSelfTestBtn.addEventListener('click', () => {
        this.runInBrowserSelfTest();
      });
    }
  }

  changeMachineModel(model) {
    const isM4 = (model === 'M4');
    const rotors = isM4 ? ['Beta', 'II', 'IV', 'I'] : ['II', 'I', 'III'];
    const reflector = isM4 ? 'B_Thin' : 'B';
    const rings = rotors.map(() => 1);
    const positions = rotors.map(() => 'A');
    const plugboard = this.plugboardUI.getPairsString();

    this.machine.loadConfig({
      model,
      rotors,
      reflector,
      rings,
      positions,
      plugboard
    });

    // Update reflector select choices
    const refSelect = document.getElementById('select-reflector');
    if (refSelect) {
      const allowed = isM4 ? ['B_Thin', 'C_Thin'] : ['A', 'B', 'C'];
      refSelect.innerHTML = allowed.map(r => `<option value="${r}" ${r === reflector ? 'selected' : ''}>${REFLECTOR_DEFINITIONS[r].name}</option>`).join('');
    }

    this.renderRotorBay();
    this.audio.playSwitch();
    this.saveStateToURL();
  }

  updatePlugboardSummary() {
    const summaryEl = document.getElementById('stecker-summary-text');
    const inputEl = document.getElementById('manual-plugs-input');
    const pairs = this.machine.getPlugboardString();

    if (summaryEl) {
      summaryEl.textContent = pairs ? `Active Plugs (${this.machine.getPlugboardPairs().length}/13): ${pairs}` : 'No plugs connected (direct 1:1)';
    }
    if (inputEl && document.activeElement !== inputEl) {
      inputEl.value = pairs;
    }
  }

  bindPresetModal() {
    const modal = document.getElementById('presets-dialog');
    const openBtn = document.getElementById('btn-open-presets');
    const closeBtn = document.getElementById('btn-close-presets');
    const presetsList = document.getElementById('presets-card-list');

    if (!modal) return;

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        if (typeof modal.showModal === 'function') {
          modal.showModal();
        } else {
          modal.setAttribute('open', '');
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.close();
      });
    }

    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      const rect = modal.getBoundingClientRect();
      const inDialog = (
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width
      );
      if (!inDialog) modal.close();
    });

    // Populate preset cards
    if (presetsList) {
      presetsList.innerHTML = HISTORICAL_PRESETS.map(p => `
        <div class="preset-card" data-preset-id="${p.id}">
          <div class="preset-card-header">
            <h4>${p.name}</h4>
            <span class="preset-model-tag">${p.model}</span>
          </div>
          <p class="preset-desc">${p.description}</p>
          <div class="preset-specs">
            <div><strong>Rotors:</strong> ${p.rotors.join(' - ')}</div>
            <div><strong>UKW:</strong> ${p.reflector}</div>
            <div><strong>Rings:</strong> ${p.rings.join(' - ')}</div>
            <div><strong>Grund:</strong> ${p.positions.join('')}</div>
            <div><strong>Plugs:</strong> ${p.plugboard || 'None'}</div>
          </div>
          <div class="preset-actions">
            <button type="button" class="btn btn-primary btn-load-preset" data-preset-id="${p.id}">Load Settings</button>
            ${p.samplePlaintext ? `<button type="button" class="btn btn-secondary btn-load-sample" data-preset-id="${p.id}">Load with Sample</button>` : ''}
          </div>
        </div>
      `).join('');

      presetsList.addEventListener('click', (e) => {
        const loadBtn = e.target.closest('.btn-load-preset');
        const sampleBtn = e.target.closest('.btn-load-sample');
        if (loadBtn) {
          const id = loadBtn.dataset.presetId;
          this.applyPreset(id, false);
          modal.close();
        } else if (sampleBtn) {
          const id = sampleBtn.dataset.presetId;
          this.applyPreset(id, true);
          modal.close();
        }
      });
    }

    // Daily Key Generator button in preset dialog
    const genDailyBtn = document.getElementById('btn-generate-daily-key');
    if (genDailyBtn) {
      genDailyBtn.addEventListener('click', () => {
        this.generateRandomDailyKey();
        modal.close();
      });
    }
  }

  applyPreset(presetId, loadSample = false) {
    const preset = HISTORICAL_PRESETS.find(p => p.id === presetId);
    if (!preset) return;

    this.tapePrinter.clear();
    this.machine.loadConfig({
      model: preset.model,
      rotors: [...preset.rotors],
      reflector: preset.reflector,
      rings: [...preset.rings],
      positions: [...preset.positions],
      plugboard: preset.plugboard
    });

    // Update Model select
    const modelSelect = document.getElementById('select-machine-model');
    if (modelSelect) modelSelect.value = preset.model;

    // Update Reflector select options and value
    const refSelect = document.getElementById('select-reflector');
    if (refSelect) {
      const allowed = preset.model === 'M4' ? ['B_Thin', 'C_Thin'] : ['A', 'B', 'C'];
      refSelect.innerHTML = allowed.map(r => `<option value="${r}" ${r === preset.reflector ? 'selected' : ''}>${REFLECTOR_DEFINITIONS[r].name}</option>`).join('');
      refSelect.value = preset.reflector;
    }

    this.plugboardUI.setPairsFromString(preset.plugboard);
    this.renderRotorBay();
    this.updatePlugboardSummary();
    this.tapePrinter.setGrouping(preset.grouping || 5);

    if (loadSample && preset.samplePlaintext) {
      // Put message into batch drawer and encrypt it!
      const batchInput = document.getElementById('batch-input-text');
      if (batchInput) batchInput.value = preset.samplePlaintext;
      this.encryptBatchMessage(preset.samplePlaintext);
      this.showToast(`Loaded preset & encrypted sample message (${preset.samplePlaintext.length} chars)!`);
    } else {
      this.showToast(`Applied preset: ${preset.name}`);
    }

    this.audio.playSwitch();
    this.saveStateToURL();
  }

  generateRandomDailyKey() {
    const isM4 = this.machine.model === 'M4';
    const pool = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
    // Shuffle pool
    const shuffled = [...pool].sort(() => Math.random() - 0.5);

    let rotors;
    if (isM4) {
      const greek = Math.random() > 0.5 ? 'Beta' : 'Gamma';
      rotors = [greek, shuffled[0], shuffled[1], shuffled[2]];
    } else {
      rotors = [shuffled[0], shuffled[1], shuffled[2]];
    }

    const rings = rotors.map(() => Math.floor(Math.random() * 26) + 1);
    const positions = rotors.map(() => String.fromCharCode(65 + Math.floor(Math.random() * 26)));

    this.machine.loadConfig({
      model: this.machine.model,
      rotors,
      reflector: this.machine.reflectorId,
      rings,
      positions,
      plugboard: ''
    });

    this.plugboardUI.randomMilitarySetup(10);
    this.machine.setPlugboard(this.plugboardUI.getPairsString());

    this.renderRotorBay();
    this.updatePlugboardSummary();
    this.showToast('Generated authentic wartime daily codebook key!');
    this.audio.playSwitch();
    this.saveStateToURL();
  }

  bindBatchDrawer() {
    const batchDialog = document.getElementById('batch-dialog');
    const openBtn = document.getElementById('btn-open-batch');
    const closeBtn = document.getElementById('btn-close-batch');
    const runBtn = document.getElementById('btn-run-batch');
    const clearBtn = document.getElementById('btn-clear-batch');

    if (!batchDialog) return;

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        if (typeof batchDialog.showModal === 'function') {
          batchDialog.showModal();
        } else {
          batchDialog.setAttribute('open', '');
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => batchDialog.close());
    }

    // Close on backdrop
    batchDialog.addEventListener('click', (e) => {
      const rect = batchDialog.getBoundingClientRect();
      const inDialog = (
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width
      );
      if (!inDialog) batchDialog.close();
    });

    if (runBtn) {
      runBtn.addEventListener('click', () => {
        const text = (document.getElementById('batch-input-text')?.value || '').trim();
        if (!text) {
          alert('Please enter or paste plaintext/ciphertext first.');
          return;
        }
        this.encryptBatchMessage(text);
        batchDialog.close();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        const inp = document.getElementById('batch-input-text');
        const out = document.getElementById('batch-output-text');
        if (inp) inp.value = '';
        if (out) out.value = '';
      });
    }
  }

  encryptBatchMessage(text) {
    this.tapePrinter.clear();
    const cleanLetters = text.toUpperCase().replace(/[^A-Z]/g, '');
    let output = '';

    for (const char of cleanLetters) {
      const res = this.machine.processChar(char);
      this.tapePrinter.addCharacter(char, res.outputChar);
      output += res.outputChar;
    }

    this.updateRotorDisplays();
    const batchOutput = document.getElementById('batch-output-text');
    if (batchOutput) {
      batchOutput.value = this.tapePrinter.getCiphertext();
    }

    this.audio.playRotorStep();
    this.showToast(`Encrypted ${cleanLetters.length} characters successfully!`);
    this.saveStateToURL();
  }

  runInBrowserSelfTest() {
    const dialog = document.getElementById('selftest-dialog');
    const logContainer = document.getElementById('selftest-log');
    if (!dialog || !logContainer) return;

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }

    let logs = [];
    let passCount = 0;
    let failCount = 0;

    const log = (msg, isPass) => {
      if (isPass === true) {
        logs.push(`<div class="test-pass">✓ ${msg}</div>`);
        passCount++;
      } else if (isPass === false) {
        logs.push(`<div class="test-fail">✗ ${msg}</div>`);
        failCount++;
      } else {
        logs.push(`<div class="test-info">${msg}</div>`);
      }
    };

    log('Running Enigma Cryptographic Self-Verification Suite...', null);

    try {
      // 1. Wehrmacht 1930
      const w = new EnigmaMachine({
        model: 'I',
        rotors: ['II', 'I', 'III'],
        reflector: 'A',
        rings: [24, 13, 22],
        positions: ['A', 'B', 'L'],
        plugboard: 'AM FI NV PS TU WZ'
      });
      const plain1 = 'FEINDLIQEINFANTERIEKOLONNEBEOBAQTETXANFANGSUEDAUSGANGBAERWALDEXENDEDREIKMOSTWAERTSNEUSTADT';
      const exp1 = 'GCDSEAHUGWTQGRKVLFGXUCALXVYMIGMMNMFDXTGNVHVRMMEVOUYFZSLRHDRRXFJWCFHUHMUNZEFRDISIKBGPMYVXUZ';
      const act1 = w.processText(plain1);
      log('Test 1: 1930 German Army Test Vector match', act1 === exp1);

      // 2. Reciprocity
      const wDec = new EnigmaMachine({
        model: 'I',
        rotors: ['II', 'I', 'III'],
        reflector: 'A',
        rings: [24, 13, 22],
        positions: ['A', 'B', 'L'],
        plugboard: 'AM FI NV PS TU WZ'
      });
      const dec1 = wDec.processText(exp1);
      log('Test 2: Ciphertext decrypts to exact original plaintext', dec1 === plain1);

      // 3. U-264 M4
      const m4 = new EnigmaMachine({
        model: 'M4',
        rotors: ['Beta', 'II', 'IV', 'I'],
        reflector: 'B_Thin',
        rings: [1, 1, 1, 22],
        positions: ['V', 'J', 'N', 'A'],
        plugboard: 'AT BL DF GJ HM NW OP QY RZ VX'
      });
      const uCipher = 'NCZWVUSXPNYMINHZXMQXSFWXWLKJAHSHNMCOCCAKUQPMKCSMHKSEINJUSBLKIOSXCKUBHMLLXCSJUSRRDVKOHULXW';
      const uPlainPrefix = 'VONVONJLOOKSJHFFTTTEINSEINSDREIZWOYYQNNSNEUNINHALTXX';
      const uDec = m4.processText(uCipher);
      log('Test 3: 1942 Kriegsmarine U-264 M4 Shark Vector match', uDec.startsWith(uPlainPrefix));

      // 4. Double Stepping
      const ds = new EnigmaMachine({
        model: 'I',
        rotors: ['I', 'II', 'III'],
        reflector: 'B',
        rings: [1, 1, 1],
        positions: ['A', 'D', 'U']
      });
      ds.processChar('A'); // ADV
      ds.processChar('A'); // AEW
      ds.processChar('A'); // BFX
      log('Test 4: Mechanical Double-Stepping pawl engagement (A D U ➔ B F X)', ds.getPositions().join('') === 'BFX');

      // 5. Invariant: Never encrypts to itself
      let selfEnc = false;
      const chk = new EnigmaMachine({ model: 'I', rotors: ['I', 'II', 'III'], reflector: 'B', rings: [3, 7, 11], positions: ['K', 'R', 'S'] });
      for (let i = 0; i < 150; i++) {
        const c = String.fromCharCode(65 + (i % 26));
        if (chk.processChar(c).outputChar === c) {
          selfEnc = true;
          break;
        }
      }
      log('Test 5: Cryptographic Invariant (No letter encrypts to itself)', !selfEnc);

    } catch (err) {
      log(`Error in test suite: ${err.message}`, false);
    }

    log(`\nResults: ${passCount} Passed, ${failCount} Failed.`, null);
    logContainer.innerHTML = logs.join('');

    const closeBtn = document.getElementById('btn-close-selftest');
    if (closeBtn) {
      closeBtn.onclick = () => dialog.close();
    }
  }

  saveStateToURL() {
    try {
      const state = this.machine.exportState();
      const serialized = btoa(JSON.stringify(state));
      window.history.replaceState(null, '', `#cfg=${serialized}`);
    } catch (e) {
      console.warn('Could not save state to URL:', e);
    }
  }

  loadStateFromURL() {
    try {
      const hash = window.location.hash;
      if (!hash || !hash.includes('#cfg=')) return;
      const b64 = hash.replace('#cfg=', '');
      const json = atob(b64);
      const state = JSON.parse(json);

      if (state && state.rotors && state.positions) {
        this.machine.loadConfig(state);

        const modelSelect = document.getElementById('select-machine-model');
        if (modelSelect) modelSelect.value = state.model || 'I';

        const refSelect = document.getElementById('select-reflector');
        if (refSelect) {
          const allowed = state.model === 'M4' ? ['B_Thin', 'C_Thin'] : ['A', 'B', 'C'];
          refSelect.innerHTML = allowed.map(r => `<option value="${r}" ${r === state.reflector ? 'selected' : ''}>${REFLECTOR_DEFINITIONS[r].name}</option>`).join('');
          refSelect.value = state.reflector;
        }

        this.plugboardUI.setPairsFromString(state.plugboard || '');
        this.renderRotorBay();
        this.updatePlugboardSummary();
      }
    } catch (e) {
      console.warn('Could not restore state from URL:', e);
    }
  }

  showToast(message, duration = 3000) {
    let toast = document.getElementById('toast-notification');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast-notification';
      toast.className = 'toast-notification';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, duration);
  }
}

// Instantiate on DOM load
window.addEventListener('DOMContentLoaded', () => {
  window.enigmaApp = new EnigmaApp();
});
