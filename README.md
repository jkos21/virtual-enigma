# Virtual Enigma Machine (WWII Cryptographic Simulator)

A historically authentic, cryptographically accurate web application simulating the German **Enigma I** (Heer / Luftwaffe), **Enigma M3** (Kriegsmarine), and **Enigma M4** (Kriegsmarine U-boat Shark) cipher machines.

![Enigma I, M3, and M4](https://img.shields.io/badge/Enigma-I%20%7C%20M3%20%7C%20M4-gold)
![Web Audio API](https://img.shields.io/badge/Audio-Web%20Audio%20API-blue)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen)
![Tests](https://img.shields.io/badge/Tests-100%25%20Passing-success)

**▶ Live demo: [enigma.kosterman.com](https://enigma.kosterman.com)**

![Virtual Enigma Machine screenshot](docs/screenshot.png)

---

## 🌟 Features

### 1. Cryptographic Authenticity
- **Models Supported:**
  - **Enigma I** (German Army / Wehrmacht & Air Force / Luftwaffe, 3 rotors from I–V, Reflectors A, B, C)
  - **Enigma M3** (German Navy / Kriegsmarine 3-rotor, Rotors I–VIII with double turnovers on VI, VII, VIII)
  - **Enigma M4** (U-Boat Fleet 4-rotor machine with Zusatzwalze *Beta* and *Gamma*, and thin reflectors *UKW B-Thin* and *UKW C-Thin*)
- **Authentic Double-Stepping Pawl Mechanics:** Accurately replicates the mechanical pawl anomaly where the middle rotor steps when adjacent to its notch and steps again on the subsequent stroke.
- **Ringstellung (Ring Settings 01–26 / A–Z):** Complete simulation of internal wiring offsets relative to the alphabet index ring and turnover notches.
- **Steckerbrett (Plugboard):** Real-time reciprocal swapping with interactive braided patch cables, brass jack sockets, and color-coded cords.
- **Zero-Dependency Cryptographic Engine:** Verified against historical German Army instruction manual test vectors (1930) and authentic Kriegsmarine U-boat transmissions (U-264, 1942).

### 2. Skeuomorphic & Tactile Visual Design
- **Antique Oak Wood & Bakelite Casing:** Brass identification plaques (*"Chiffriermaschinen A.G. Berlin"*), slotted screw rivets, and authentic WWII finish.
- **Glowing Lampboard (Lampenfeld):** 26 incandescent filament lamps arranged in German QWERTZ layout that illuminate with warm radial amber glows and thermal filament decay when keys are depressed.
- **Tactile Typewriter Keyboard (Tastatur):** Nickel chrome-bezel circular keys with 3D mechanical strike depression when clicked or typed on a physical keyboard.
- **Interactive 3D Rotors (Walzenlage):** Knurled metallic thumbwheels you can turn with the mouse wheel or click/tap the ▲/▼ step arrows (on touch screens, use the ▲/▼ buttons), featuring authentic glass window reflections.
- **Interactive Plugboard (Steckerbrett):** Click (or tap) one socket, then another to string drooped braided cables with realistic gravity sag and brass plugs.
- **Teleprinter Paper Tape (Schreibstreifen):** Dual continuous typewriter paper ribbons recording plaintext and ciphertext with Wehrmacht 5-letter or Kriegsmarine 4-letter military blocks.

### 3. Procedural Mechanical Sound Synthesizer (Web Audio API)
- Zero external audio files required! Synthesized in real time using the browser's native Web Audio API:
  - Deep mechanical key thud with chassis body resonance
  - Metallic contact strike click
  - Pawl ratchet gear advancement tick
  - Key return spring ping
  - Plugboard brass jack insertion and extraction clicks
  - Master volume slider and instant mute toggle

### 4. Educational & Cryptanalysis Tools
- **Live Electrical Signal Tracer:** Real-time visual schematic showing current flow:  
  `Key` ➔ `Plugboard In` ➔ `ETW` ➔ `Rotors Forward` ➔ `Reflector (UKW)` ➔ `Rotors Return` ➔ `ETW` ➔ `Plugboard Out` ➔ `Lamp Lit`.
- **Historical Presets Library:** Instant one-click loading of authentic wartime messages:
  - 1930 German Army manual test message (`FEINDLIQE INFANTERIE...`)
  - 1942 U-264 U-boat Shark cipher (`VON VON JLOOKS...`)
  - 1941 Luftwaffe Mediterranean tactical operations
  - Daily Military Codebook Key Sheet generator (generates today's authentic German key setup)
- **Batch Text Mode:** Encrypt or decrypt entire paragraphs with one click.
- **Shareable Configurations:** Generates a URL hash containing your exact Enigma setup so you can send secret encrypted messages to friends.
- **Built-in Self-Verification Suite:** In-browser automated testing verifying rotor stepping, reciprocity, invariants, and historical vectors.

---

## 🚀 Quick Start

Because this web app uses native HTML5, CSS3, and ES Modules with zero external build dependencies, run it from a local static server (browsers block ES modules loaded over `file://`):

### Option A: Using Python (Recommended)
```bash
# In the project directory:
python3 -m http.server 8000
```
Then open [http://localhost:8000](http://localhost:8000) in your web browser.

### Option B: Using Node.js
```bash
npx serve .
```

---

## 🛠️ Tech Stack

- **Frontend:** Vanilla HTML5, CSS3, and native ES modules — zero runtime or build dependencies, no bundler, no build step.
- **Audio:** Procedural mechanical sound synthesis via the browser's native Web Audio API (no sampled audio assets).
- **Security:** Strict Content Security Policy (CSP) compatible — no inline `<script>` tags, no inline event handlers, and no external CDNs or web fonts.
- **Hosting & CI:** Static deployment to AWS S3 + CloudFront via GitHub Actions OIDC on merges to `main`.

## Development

- Run cryptographic tests: `node tests/test-suite.js`
- Check syntax across scripts and tests: `for f in scripts/*.js tests/*.js; do node --check "$f"; done`
- GitHub Actions CI runs both checks on every push and pull request.
- Contributor notes, CSP rules, and cryptographic invariants are documented in [AGENTS.md](AGENTS.md).

---

## 🧪 Automated Cryptographic Verification

Run the automated test suite directly in your terminal:
```bash
node tests/test-suite.js
```

### Verified Test Vectors:
1. **1930 Wehrmacht Instruction Manual Test Vector**:
   - Rotors: II - I - III
   - UKW: A
   - Ringstellung: 24, 13, 22 (X, M, V)
   - Plugboard: `AM FI NV PS TU WZ`
   - Start Position: ABL
   - Plaintext: `FEINDLIQEINFANTERIEKOLONNEBEOBAQTETXANFANGSUEDAUSGANGBAERWALDEXENDEDREIKMOSTWAERTSNEUSTADT`
   - Expected Ciphertext: `GCDSEAHUGWTQGRKVLFGXUCALXVYMIGMMNMFDXTGNVHVRMMEVOUYFZSLRHDRRXFJWCFHUHMUNZEFRDISIKBGPMYVXUZ`
2. **1942 Kriegsmarine U-264 U-boat Shark Message (Enigma M4)**:
   - Rotors: Beta - II - IV - I
   - UKW: B-Thin
   - Ringstellung: 01, 01, 01, 22 (A, A, A, V)
   - Plugboard: `AT BL DF GJ HM NW OP QY RZ VX`
   - Start Position: VJNA
   - Decrypted Prefix: `VONVONJLOOKSJHFFTTTEINSEINSDREIZWOYYQNNSNEUNINHALTXXBEI`
3. **Double-Stepping Pawl Engagement:** Validated sequence `A D U` ➔ `A D V` ➔ `A E W` ➔ `B F X`.
4. **Self-Encryption Impossibility (Enigma Invariant):** Mathematically verified that no letter can ever encrypt into itself.

---

## ⌨️ Controls & Shortcuts

| Action | Control |
| :--- | :--- |
| **Type Characters** | Press any key <kbd>A</kbd>–<kbd>Z</kbd> on your physical keyboard or click virtual keys. |
| **Step Rotors** | Scroll mouse wheel over rotor window or click <kbd>▲</kbd> / <kbd>▼</kbd> buttons. |
| **Patch Cables** | Click socket 1, then click socket 2 on the Steckerbrett to connect. Click any plugged socket to disconnect. |
| **Switch Number Display** | Toggle the **01–26 Numbers** switch to view German military numeric ring markings. |
| **Inspect Circuit Flow** | Click the **⚡ Signal Tracer** button to open the real-time electrical schematic. |
| **Copy Output** | Click **📋 Copy Ciphertext** or **💾 Download Transcript** to export text files. |

---

## 📜 Historical Context & Bletchley Park

The Enigma machine was patented in 1918 by German engineer Arthur Scherbius and adopted by the German armed forces starting in the late 1920s. Considered practically unbreakable due to over $1.5 \times 10^{20}$ possible daily key permutations, its secrecy was paramount to Axis communications.

However, the machine possessed a fundamental mathematical property: **a letter could never be encrypted as itself**.

Building upon initial breakthroughs by Polish mathematicians **Marian Rejewski, Jerzy Różycki, and Henryk Zygalski**, the British Government Code and Cypher School at **Bletchley Park**—led by **Alan Turing** and **Gordon Welchman**—designed the electromechanical **Bombe**. By testing for logical contradictions against predictable phrases (*cribs* such as weather reports), the Bombe deciphered German communications, providing the Allied commanders with **Ultra** intelligence that shortened the war in Europe by an estimated two to four years.

---

## 📂 Project Structure

```
virtual-enigma/
├── .github/
│   └── workflows/
│       ├── ci.yml              # Cryptographic tests + syntax check on push/PR
│       └── deploy.yml          # OIDC static deploy to S3 + CloudFront on main
├── docs/
│   └── screenshot.png          # Live simulator screenshot
├── index.html                  # Main Web Application entry point
├── styles/
│   ├── main.css                # Base layout, theme variables, dialogs, toasts
│   ├── enigma-case.css         # Photorealistic wood case, plaque & screws
│   ├── rotors.css              # 3D knurled thumbwheels & stepping animations
│   ├── lampboard.css           # Glowing incandescent filament bulbs
│   ├── keyboard.css            # Vintage typewriter keys & 3D depression
│   ├── plugboard.css           # Steckerbrett sockets & SVG braided cords
│   ├── papertape.css           # Continuous teleprinter paper ribbon
│   └── circuit-tracer.css      # Live electrical current signal tracer
├── scripts/
│   ├── enigma-engine.js        # Core cryptographic simulation engine (I, M3, M4)
│   ├── audio-synthesizer.js    # Procedural Web Audio API sound generator
│   ├── plugboard-ui.js         # Interactive SVG plugboard cable controller
│   ├── circuit-tracer-ui.js    # Live signal flow visualization renderer
│   ├── tape-printer.js         # Paper tape military formatting and exporter
│   ├── ui-panels.js            # Circuit tracer & manual panel toggles
│   └── app.js                  # Main application orchestrator and event binding
├── tests/
│   └── test-suite.js           # Automated test suite with historical vectors
├── AGENTS.md                   # Contributor guidelines & crypto invariants
├── LICENSE                     # MIT License
├── README.md                   # Comprehensive documentation and guide
└── ROADMAP.md                  # Project launch & enhancement roadmap
```

---

## 📄 License

MIT License — see [LICENSE](LICENSE). © 2026 James Kosterman.
