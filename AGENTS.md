# Virtual Enigma — Agent Guidelines

## Project Overview
- Zero-dependency vanilla JavaScript simulator for the WWII Enigma I, Kriegsmarine M3, and Kriegsmarine M4 cipher machines.
- No `package.json`, no bundler, and no build step. The browser loads native ES modules directly from `scripts/`.
- All mechanical sound effects are procedurally synthesized with the Web Audio API (`scripts/audio-synthesizer.js`); no sampled audio assets are used.

## Repository Layout
- `index.html` — static HTML shell loading stylesheets from `styles/` and scripts from `scripts/`.
- `scripts/` — ES modules (`enigma-engine.js`, `app.js`, `audio-synthesizer.js`, `circuit-tracer-ui.js`, `plugboard-ui.js`, `tape-printer.js`, `ui-panels.js`).
- `styles/` — modular stylesheets (`main.css`, `enigma-case.css`, `rotors.css`, `lampboard.css`, `keyboard.css`, `plugboard.css`, `papertape.css`, `circuit-tracer.css`).
- `audio/` — intentionally empty (kept only for optional deploy staging if non-empty).
- `tests/test-suite.js` — headless Node.js cryptographic verification suite covering historical vectors and mechanical invariants.
- `.github/workflows/` — `ci.yml` (tests + syntax check on push/PR) and `deploy.yml` (OIDC deploy to S3 + CloudFront on `main`).

## Cryptographic Invariants (Must Not Break)
Any change to `scripts/enigma-engine.js` must preserve these properties:
- **Reflector involution with no fixed points:** every reflector (`A`, `B`, `C`, `B_Thin`, `C_Thin`) maps each letter symmetrically (`UKW[UKW[x]] === x`) with `UKW[x] !== x`, so no letter can ever encrypt to itself.
- **Full machine reciprocity:** encrypting ciphertext with the exact same initial settings (model, rotors, reflector, ring settings, positions, plugboard) recovers the original plaintext.
- **Pre-encryption right-rotor stepping:** `stepRotors()` runs before the electrical signal is traced on every alphabetic keypress.
- **Double-stepping pawl mechanics:** when the middle rotor is at its notch, the next keypress steps the left rotor, double-steps the middle rotor, and steps the right rotor. The middle rotor also steps when the right rotor is at its notch.
- **Dual-notch marine rotors:** rotors `VI`, `VII`, and `VIII` carry two turnover notches (`ZM`).
- **M4 4th-rotor / thin-reflector rules:** Enigma M4 uses a thin reflector (`B_Thin` or `C_Thin`) paired with a Greek rotor (`Beta` or `Gamma`, `notch: ''`) in index `0`. The Greek rotor never steps (`offset = 1` in `stepRotors()`). Note: `loadConfig()` defaults to these values for `model: 'M4'`, so callers/UI must keep valid M4 pairings.
- **Plugboard (`Steckerbrett`) symmetry and disjointness:** pairs are bidirectional and no letter may appear in more than one pair (self-pairs are ignored; duplicates throw).
- **Ring settings (`Ringstellung`):** shift the internal wiring offset relative to the visible rotor position (`shift = (position - ring + 26) % 26`) identically in `forward()` and `backward()`.
- **Historical test vectors:** all assertions in `tests/test-suite.js` (1930 Wehrmacht instruction manual vector, reciprocity, 1942 U-264 M4 message prefix, double-stepping sequence, and self-encryption impossibility) must continue to pass.

## Strict Content Security Policy (CSP)
Production is served with this Content-Security-Policy header:
```
default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:;
```
- **No inline `<script>` tags** and **no inline `on*=` event handlers** in `index.html` or generated HTML. Attach listeners from `scripts/`.
- **No external CDNs, APIs, or web fonts.** All assets must be same-origin (or `data:`/`blob:` where permitted).
- Inline styles are allowed (`style-src 'self' 'unsafe-inline'`), though existing styling lives in `styles/`.

## Verification Commands
```bash
node tests/test-suite.js
for f in scripts/*.js tests/*.js; do node --check "$f"; done
```
- Local preview: `python3 -m http.server` (or any static server from the repo root).

## Deployment & Secrets Policy
- Merging to `main` triggers `.github/workflows/deploy.yml`, which runs `node tests/test-suite.js`, stages `index.html`, `scripts/`, `styles/` (and `audio/` if non-empty), authenticates via GitHub OIDC, deploys to the private static origin, and invalidates the CDN cache.
- AWS configuration lives strictly in GitHub Actions secrets (`AWS_DEPLOY_ROLE_ARN`, `AWS_S3_BUCKET`, `AWS_S3_PREFIX`, `AWS_CLOUDFRONT_DISTRIBUTION_ID`).
- **Never commit AWS account IDs, role ARNs, bucket names or prefixes, CloudFront distribution IDs, response-header policy names or IDs, or Route 53 zone IDs** in repository files, commit messages, or PR text.
- **Do not rename or transfer this repository** — the AWS OIDC trust policy is pinned to the current repository ID.

## Commit & PR Convention
- Use Conventional Commits (`feat:`, `fix:`, `ci:`, `docs:`, `chore:`).
- Land changes through pull requests and wait for `CI/test-and-syntax` to pass before merging.
