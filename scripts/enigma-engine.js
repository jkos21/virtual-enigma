/**
 * Virtual Enigma Machine Cryptographic Engine
 * Supports Enigma I, Enigma M3, and Enigma M4 (Kriegsmarine).
 *
 * Implements authentic historical rotor wirings, double-stepping pawl mechanics,
 * ring settings (Ringstellung), plugboard (Steckerbrett), and reflector variations.
 * Provides complete step-by-step signal pathway tracing for educational visualization.
 */

export const ROTOR_DEFINITIONS = {
  'I': {
    wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ',
    notch: 'Q',
    name: 'Enigma I (1930)',
    origin: 'Wehrmacht / Heer / Luftwaffe'
  },
  'II': {
    wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE',
    notch: 'E',
    name: 'Enigma II (1930)',
    origin: 'Wehrmacht / Heer / Luftwaffe'
  },
  'III': {
    wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO',
    notch: 'V',
    name: 'Enigma III (1930)',
    origin: 'Wehrmacht / Heer / Luftwaffe'
  },
  'IV': {
    wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB',
    notch: 'J',
    name: 'Enigma IV (Dec 1938)',
    origin: 'M3 / M4 Army & Navy'
  },
  'V': {
    wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK',
    notch: 'Z',
    name: 'Enigma V (Dec 1938)',
    origin: 'M3 / M4 Army & Navy'
  },
  'VI': {
    wiring: 'JPGVOUMFYQBENHZRDKASXLICTW',
    notch: 'ZM',
    name: 'Enigma VI (1939)',
    origin: 'Kriegsmarine M3 / M4 (Dual Notch)'
  },
  'VII': {
    wiring: 'NZJHGRCXMYSWBOUFAIVLPEKQDT',
    notch: 'ZM',
    name: 'Enigma VII (1939)',
    origin: 'Kriegsmarine M3 / M4 (Dual Notch)'
  },
  'VIII': {
    wiring: 'FKQHTLXOCBJSPDZRAMEWNIUYGV',
    notch: 'ZM',
    name: 'Enigma VIII (1939)',
    origin: 'Kriegsmarine M3 / M4 (Dual Notch)'
  },
  'Beta': {
    wiring: 'LEYJVCNIXWPBQMDRTAKZGFUHOS',
    notch: '',
    name: 'Zusatzwalze Beta (Spring 1942)',
    origin: 'Kriegsmarine M4 U-boat 4th Rotor'
  },
  'Gamma': {
    wiring: 'FSOKANUERHMBTIYCWLQPZXVGJD',
    notch: '',
    name: 'Zusatzwalze Gamma (Spring 1942)',
    origin: 'Kriegsmarine M4 U-boat 4th Rotor'
  }
};

export const REFLECTOR_DEFINITIONS = {
  'A': {
    wiring: 'EJMZALYXVBWFCRQUONTSPIKHGD',
    name: 'Umkehrwalze A (UKW A)',
    models: ['I', 'M3']
  },
  'B': {
    wiring: 'YRUHQSLDPXNGOKMIEBFZCWVJAT',
    name: 'Umkehrwalze B (UKW B standard)',
    models: ['I', 'M3']
  },
  'C': {
    wiring: 'FVPJIAOYEDRZXWGCTKUQSBNMHL',
    name: 'Umkehrwalze C (UKW C standard)',
    models: ['I', 'M3']
  },
  'B_Thin': {
    wiring: 'ENKQAUYWJICOPBLMDXZVFTHRGS',
    name: 'Umkehrwalze B Dünn (UKW B Thin)',
    models: ['M4']
  },
  'C_Thin': {
    wiring: 'RDOBJNTKVEHMLFCWZAXGYIPSUQ',
    name: 'Umkehrwalze C Dünn (UKW C Thin)',
    models: ['M4']
  }
};

/**
 * Single Rotor representation
 */
export class Rotor {
  /**
   * @param {string} id Rotor identifier (e.g. 'I', 'Beta')
   * @param {number|string} ring Ring setting (1-26 or 'A'-'Z')
   * @param {string} position Initial visible position ('A'-'Z')
   */
  constructor(id, ring = 1, position = 'A') {
    const def = ROTOR_DEFINITIONS[id];
    if (!def) {
      throw new Error(`Unknown rotor id: ${id}`);
    }
    this.id = id;
    this.wiring = def.wiring;
    this.notch = def.notch;
    this.isGreek = (id === 'Beta' || id === 'Gamma');

    this.setRing(ring);
    this.setPosition(position);
  }

  setRing(ring) {
    if (typeof ring === 'number') {
      this.ring = ((ring - 1) % 26 + 26) % 26;
    } else if (typeof ring === 'string') {
      this.ring = (ring.toUpperCase().charCodeAt(0) - 65 + 26) % 26;
    } else {
      this.ring = 0;
    }
  }

  getRingNumber() {
    return this.ring + 1;
  }

  getRingLetter() {
    return String.fromCharCode(65 + this.ring);
  }

  setPosition(pos) {
    if (typeof pos === 'number') {
      this.position = ((pos % 26) + 26) % 26;
    } else {
      this.position = (pos.toUpperCase().charCodeAt(0) - 65 + 26) % 26;
    }
  }

  getPositionLetter() {
    return String.fromCharCode(65 + this.position);
  }

  getPositionNumber() {
    return this.position + 1;
  }

  isAtNotch() {
    if (!this.notch) return false;
    const currentLetter = this.getPositionLetter();
    return this.notch.includes(currentLetter);
  }

  step() {
    this.position = (this.position + 1) % 26;
    return this.getPositionLetter();
  }

  stepBackward() {
    this.position = (this.position - 1 + 26) % 26;
    return this.getPositionLetter();
  }

  forward(inputPin) {
    const shift = (this.position - this.ring + 26) % 26;
    const pinIn = (inputPin + shift) % 26;
    const substitutedChar = this.wiring[pinIn];
    const pinOut = (substitutedChar.charCodeAt(0) - 65 - shift + 26) % 26;
    return {
      pinIn,
      substitutedChar,
      pinOut
    };
  }

  backward(inputPin) {
    const shift = (this.position - this.ring + 26) % 26;
    const targetChar = String.fromCharCode(65 + (inputPin + shift) % 26);
    const pinIn = this.wiring.indexOf(targetChar);
    const pinOut = (pinIn - shift + 26) % 26;
    return {
      pinIn,
      targetChar,
      pinOut
    };
  }
}

/**
 * Enigma Machine Configuration and Simulation Core
 */
export class EnigmaMachine {
  /**
   * @param {Object} config
   * @param {'I'|'M3'|'M4'} config.model Model ('I', 'M3', 'M4')
   * @param {string[]} config.rotors Rotor IDs from left to right (e.g. ['II', 'I', 'III'] or ['Beta', 'II', 'IV', 'I'])
   * @param {string} config.reflector Reflector ID ('A', 'B', 'C', 'B_Thin', 'C_Thin')
   * @param {(number|string)[]} config.rings Ring settings for each rotor
   * @param {string[]} config.positions Start positions for each rotor
   * @param {string|string[]} config.plugboard Plugboard connections (e.g. "AM FI NV" or ["AM", "FI", "NV"])
   */
  constructor(config = {}) {
    this.model = config.model || 'I';
    this.rotors = [];
    this.reflector = null;
    this.plugboard = new Map();
    this.loadConfig(config);
  }

  loadConfig(config) {
    this.model = config.model || this.model || 'I';

    const defaultRotors = this.model === 'M4' ? ['Beta', 'II', 'IV', 'I'] : ['II', 'I', 'III'];
    const rotorIds = config.rotors || defaultRotors;

    const defaultReflector = this.model === 'M4' ? 'B_Thin' : 'B';
    const reflectorId = config.reflector || defaultReflector;

    const rings = config.rings || (rotorIds.map(() => 1));
    const positions = config.positions || (rotorIds.map(() => 'A'));

    this.rotors = rotorIds.map((id, idx) => new Rotor(id, rings[idx] ?? 1, positions[idx] ?? 'A'));

    if (!REFLECTOR_DEFINITIONS[reflectorId]) {
      throw new Error(`Invalid reflector: ${reflectorId}`);
    }
    this.reflectorId = reflectorId;
    this.reflector = REFLECTOR_DEFINITIONS[reflectorId].wiring;

    this.setPlugboard(config.plugboard || '');
  }

  setPlugboard(plugs) {
    this.plugboard.clear();
    let pairs = [];
    if (typeof plugs === 'string') {
      pairs = plugs.toUpperCase().trim().split(/\s+/).filter(Boolean);
    } else if (Array.isArray(plugs)) {
      pairs = plugs.map(p => p.toUpperCase().trim()).filter(Boolean);
    }

    const seen = new Set();
    for (const pair of pairs) {
      if (pair.length === 2) {
        const [a, b] = [pair[0], pair[1]];
        if (a === b) continue;
        if (seen.has(a) || seen.has(b)) {
          throw new Error(`Duplicate letter in plugboard pair: ${pair}`);
        }
        seen.add(a);
        seen.add(b);
        this.plugboard.set(a, b);
        this.plugboard.set(b, a);
      }
    }
  }

  getPlugboardPairs() {
    const pairs = [];
    const processed = new Set();
    for (const [a, b] of this.plugboard.entries()) {
      if (!processed.has(a) && !processed.has(b)) {
        pairs.push(`${a}${b}`);
        processed.add(a);
        processed.add(b);
      }
    }
    return pairs.sort();
  }

  getPlugboardString() {
    return this.getPlugboardPairs().join(' ');
  }

  /**
   * Mechanical stepping calculation according to historical pawl engagement.
   * Double stepping occurs when the middle rotor is at its notch position.
   */
  stepRotors() {
    const isM4 = (this.model === 'M4' && this.rotors.length === 4);
    const offset = isM4 ? 1 : 0; // Greek rotor at index 0 does not step

    const leftRotor = this.rotors[offset];
    const midRotor = this.rotors[offset + 1];
    const rightRotor = this.rotors[offset + 2];

    const midAtNotch = midRotor.isAtNotch();
    const rightAtNotch = rightRotor.isAtNotch();

    const stepped = isM4 ? [false, false, false, false] : [false, false, false];

    // Right rotor always steps on every keystroke
    rightRotor.step();
    stepped[offset + 2] = true;

    // Middle rotor steps if right rotor was at notch, OR if mid was at notch (double step!)
    if (rightAtNotch || midAtNotch) {
      midRotor.step();
      stepped[offset + 1] = true;
    }

    // Left rotor steps if mid rotor was at notch
    if (midAtNotch) {
      leftRotor.step();
      stepped[offset] = true;
    }

    return stepped;
  }

  /**
   * Process a single character through the machine
   * @param {string} rawChar 
   * @returns {Object} result with encrypted char, rotor positions, and electrical pathway
   */
  processChar(rawChar) {
    if (!rawChar || !/[a-zA-Z]/.test(rawChar)) {
      return {
        isAlpha: false,
        inputChar: rawChar,
        outputChar: rawChar,
        positionsBefore: this.getPositions(),
        positionsAfter: this.getPositions(),
        stepped: this.rotors.map(() => false),
        trace: []
      };
    }

    const inputChar = rawChar.toUpperCase();
    const positionsBefore = this.getPositions();

    // 1. Advance rotors mechanically BEFORE electrical connection
    const stepped = this.stepRotors();
    const positionsAfter = this.getPositions();

    const trace = [];

    // Stage: Physical Key
    trace.push({
      stage: 'KEY',
      name: 'Tastatur (Key Press)',
      char: inputChar,
      val: inputChar.charCodeAt(0) - 65
    });

    // Stage: Steckerbrett (Plugboard input)
    const plugInChar = this.plugboard.get(inputChar) || inputChar;
    const plugInVal = plugInChar.charCodeAt(0) - 65;
    trace.push({
      stage: 'PLUGBOARD_IN',
      name: 'Steckerbrett (Plug In)',
      inChar: inputChar,
      outChar: plugInChar,
      val: plugInVal,
      swapped: inputChar !== plugInChar
    });

    // Stage: Eintrittswalze (Entry Wheel - ETW)
    let currentVal = plugInVal;
    trace.push({
      stage: 'ETW_IN',
      name: 'Eintrittswalze (ETW In)',
      char: String.fromCharCode(65 + currentVal),
      val: currentVal
    });

    // Stage: Forward through rotors (Right to Left)
    const forwardRotorOrder = [...this.rotors].reverse();
    for (let i = 0; i < forwardRotorOrder.length; i++) {
      const rotor = forwardRotorOrder[i];
      const actualIndex = this.rotors.length - 1 - i;
      const res = rotor.forward(currentVal);
      trace.push({
        stage: 'ROTOR_FORWARD',
        rotorIndex: actualIndex,
        rotorId: rotor.id,
        name: `Walze ${rotor.id} (Vorwärts)`,
        position: rotor.getPositionLetter(),
        ring: rotor.getRingLetter(),
        inVal: currentVal,
        inChar: String.fromCharCode(65 + currentVal),
        outVal: res.pinOut,
        outChar: String.fromCharCode(65 + res.pinOut),
        internalChar: res.substitutedChar
      });
      currentVal = res.pinOut;
    }

    // Stage: Umkehrwalze (Reflector - UKW)
    const refChar = this.reflector[currentVal];
    const refVal = refChar.charCodeAt(0) - 65;
    trace.push({
      stage: 'REFLECTOR',
      reflectorId: this.reflectorId,
      name: `Umkehrwalze ${this.reflectorId} (Reflector)`,
      inVal: currentVal,
      inChar: String.fromCharCode(65 + currentVal),
      outVal: refVal,
      outChar: refChar
    });
    currentVal = refVal;

    // Stage: Backward through rotors (Left to Right)
    for (let i = 0; i < this.rotors.length; i++) {
      const rotor = this.rotors[i];
      const res = rotor.backward(currentVal);
      trace.push({
        stage: 'ROTOR_BACKWARD',
        rotorIndex: i,
        rotorId: rotor.id,
        name: `Walze ${rotor.id} (Rückwärts)`,
        position: rotor.getPositionLetter(),
        ring: rotor.getRingLetter(),
        inVal: currentVal,
        inChar: String.fromCharCode(65 + currentVal),
        outVal: res.pinOut,
        outChar: String.fromCharCode(65 + res.pinOut),
        internalChar: res.targetChar
      });
      currentVal = res.pinOut;
    }

    // Stage: Eintrittswalze (Entry Wheel - ETW Out)
    const etwOutChar = String.fromCharCode(65 + currentVal);
    trace.push({
      stage: 'ETW_OUT',
      name: 'Eintrittswalze (ETW Out)',
      char: etwOutChar,
      val: currentVal
    });

    // Stage: Steckerbrett (Plugboard output)
    const plugOutChar = this.plugboard.get(etwOutChar) || etwOutChar;
    const plugOutVal = plugOutChar.charCodeAt(0) - 65;
    trace.push({
      stage: 'PLUGBOARD_OUT',
      name: 'Steckerbrett (Plug Out)',
      inChar: etwOutChar,
      outChar: plugOutChar,
      val: plugOutVal,
      swapped: etwOutChar !== plugOutChar
    });

    // Stage: Lampenfeld (Lampboard output)
    const outputChar = plugOutChar;
    trace.push({
      stage: 'LAMP',
      name: 'Lampenfeld (Lamp Lit)',
      char: outputChar,
      val: plugOutVal
    });

    return {
      isAlpha: true,
      inputChar,
      outputChar,
      positionsBefore,
      positionsAfter,
      stepped,
      trace
    };
  }

  /**
   * Process a full text string
   * @param {string} text 
   * @returns {string} Encrypted/decrypted text
   */
  processText(text) {
    let result = '';
    for (const char of text) {
      if (/[a-zA-Z]/.test(char)) {
        const out = this.processChar(char);
        result += out.outputChar;
      }
    }
    return result;
  }

  getPositions() {
    return this.rotors.map(r => r.getPositionLetter());
  }

  getRings() {
    return this.rotors.map(r => r.getRingNumber());
  }

  getRotorIds() {
    return this.rotors.map(r => r.id);
  }

  setRotorPosition(rotorIndex, letterOrNumber) {
    if (this.rotors[rotorIndex]) {
      this.rotors[rotorIndex].setPosition(letterOrNumber);
    }
  }

  setRotorRing(rotorIndex, ring) {
    if (this.rotors[rotorIndex]) {
      this.rotors[rotorIndex].setRing(ring);
    }
  }

  setRotorId(rotorIndex, newId) {
    if (this.rotors[rotorIndex] && ROTOR_DEFINITIONS[newId]) {
      const currentRing = this.rotors[rotorIndex].getRingNumber();
      const currentPos = this.rotors[rotorIndex].getPositionLetter();
      this.rotors[rotorIndex] = new Rotor(newId, currentRing, currentPos);
    }
  }

  setReflector(reflectorId) {
    if (!REFLECTOR_DEFINITIONS[reflectorId]) {
      throw new Error(`Invalid reflector: ${reflectorId}`);
    }
    this.reflectorId = reflectorId;
    this.reflector = REFLECTOR_DEFINITIONS[reflectorId].wiring;
  }

  exportState() {
    return {
      model: this.model,
      rotors: this.getRotorIds(),
      reflector: this.reflectorId,
      rings: this.getRings(),
      positions: this.getPositions(),
      plugboard: this.getPlugboardString()
    };
  }
}
