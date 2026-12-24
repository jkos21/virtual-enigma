# Virtual Enigma — Agent Roadmap (Public Launch on `enigma.kosterman.com`)

> **Visibility Track:** **`PUBLIC`** (launched 2026-12-23 after Phase 0 & Phase 1 checks).
> **Target Domain:** `https://enigma.kosterman.com` via AWS S3 + CloudFront + ACM + Route 53 hosted zone.
> **Org Governance:** Follow [`../GITHUB_ORG_AND_HOSTING_ROADMAP.md`](../GITHUB_ORG_AND_HOSTING_ROADMAP.md).

---

## Agent Mission Brief

`virtual-enigma` is a zero-dependency WWII Enigma cipher simulator (Enigma I, Kriegsmarine M3, M4 Shark) featuring authentic double-stepping pawl mechanics, interactive QWERTZ keyboard/lampboard, plugboard cable patching, paper tape, Web Audio mechanical sound synthesis, and a historical test-vector suite (`tests/test-suite.js`). Your primary mission is to audit asset licensing, wire automated CI + AWS OIDC deployment to `enigma.kosterman.com`, and launch the repository publicly.

---

## Phase 0: Pre-Public Audit, Licensing & CI

- [x] **0.1 Automated Historical Test Vector CI**
  - Inspect `tests/test-suite.js` and ensure it can run cleanly headlessly via `node tests/test-suite.js` (exiting non-zero on failure).
  - Add `.github/workflows/ci.yml` running the Enigma cryptographic test suite and static HTML/JS syntax verification on every push and PR.
- [x] **0.2 Audio & Asset License Audit**
  - Inspect `audio/` and `styles/` (fonts/textures, if any). Verify all audio files are either procedurally synthesized via Web Audio API or carry redistribute-safe open-source/CC0 licenses; replace or procedurally synthesize any ambiguous sample before going public.
  - Add root `LICENSE` (`MIT`) and `AGENTS.md` documenting cryptographic invariants (reciprocal reflector/rotor wiring, double-stepping notch turnover, M4 thin reflector + Greek rotor rules).
- [x] **0.3 Secret & PII History Check**
  - Run `gitleaks detect --source . -v` and confirm zero personal identifiers or local machine paths exist in files or commit history. *(gitleaks clean; no local paths/personal emails; Route 53 hosted zone ID purged from all history via git filter-repo.)*

---

## Phase 1: AWS Hosting & Public Launch (`enigma.kosterman.com`)

- [x] **1.1 Mobile / Tablet Ergonomics & CSP Verification**
  - Verify touch interaction on mobile/tablet viewports (plugboard socket tapping/patching, rotor thumbwheel scrolling, keyboard + lampboard visibility without viewport clipping, iOS Safari Web Audio unlock on first tap).
  - Verify zero inline script violations against the strict Zero-API CloudFront CSP profile (`default-src 'self'`; move any inline event handlers in `index.html` to `scripts/` if needed so `'unsafe-inline'` scripts are unnecessary). *(Verified live on `https://enigma.kosterman.com` across 1440×900 desktop, 375×812 phone [touch, DPR 3], and 820×1180 tablet [touch, DPR 2]: 0 CSP violations, 0 console/network errors, 0 horizontal overflow/clipping, key/rotor/plugboard/drawer interactions passing after PR #8. iOS Safari audio unlock to be confirmed manually.)*
- [x] **1.2 Keyless AWS OIDC Deployment**
  - Create `.github/workflows/deploy.yml` syncing static site assets (`index.html`, `scripts/**`, `styles/**`, `audio/**`) to `s3://kosterman-public-sites/virtual-enigma/` and invalidating CloudFront on `main`.
- [x] **1.3 Polish README & Flip Repository to `PUBLIC`**
  - Add screenshot/GIF and live `https://enigma.kosterman.com` link to `README.md`.
  - Flip repository visibility:
    ```bash
    gh repo edit jkos21/virtual-enigma --visibility public --accept-visibility-change-consequences \
      --description "Zero-dependency WWII Enigma (I, M3, M4) cipher machine simulator with authentic double-stepping mechanics" \
      --homepage "https://enigma.kosterman.com"
    ```
  - *(Public since 2026-12-23 with Secret Scanning + Push Protection enabled, topics added, and `main` protected by the required `test-and-syntax` CI check.)*

---

## Phase 2: Educational & Interactive Enhancements

- [ ] **2.1 Signal-Path Electrical Visualizer**
  - Optional split-view schematic tracing the live forward + reflected electrical path (`Battery -> Plugboard -> Right/Middle/Left Rotors -> Reflector -> Reverse Rotors -> Plugboard -> Lamp`) as each key is pressed.
- [ ] **2.2 Shareable Machine Key Presets & Historical Challenges**
  - Encode machine configuration (model, reflector, rotor order, ring settings `Ringstellung`, initial positions `Grundstellung`, and plugboard `Steckerbrett` pairs—without storing plaintext) in shareable URL hashes, paired with 3–4 authentic historical Wehrmacht/Kriegsmarine ciphertext decryption challenges.
