import { EnigmaMachine } from '../scripts/enigma-engine.js';

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✓ ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${testName}`);
    failed++;
  }
}

console.log('--- RUNNING ENIGMA TEST SUITE ---');

// Test 1: Historical 1930 Wehrmacht Instruction Manual Test Vector
console.log('\n[1] 1930 German Army Instruction Manual Test Vector:');
const wehrmachtMachine = new EnigmaMachine({
  model: 'I',
  rotors: ['II', 'I', 'III'],
  reflector: 'A',
  rings: [24, 13, 22],
  positions: ['A', 'B', 'L'],
  plugboard: 'AM FI NV PS TU WZ'
});

const plaintext1 = 'FEINDLIQEINFANTERIEKOLONNEBEOBAQTETXANFANGSUEDAUSGANGBAERWALDEXENDEDREIKMOSTWAERTSNEUSTADT';
const expectedCiphertext1 = 'GCDSEAHUGWTQGRKVLFGXUCALXVYMIGMMNMFDXTGNVHVRMMEVOUYFZSLRHDRRXFJWCFHUHMUNZEFRDISIKBGPMYVXUZ';

const actualCiphertext1 = wehrmachtMachine.processText(plaintext1);
assert(actualCiphertext1 === expectedCiphertext1, 'Matches historical German Wehrmacht ciphertext');

// Test 2: Reciprocity / Symmetry (decrypting ciphertext yields original plaintext)
console.log('\n[2] Reciprocity / Decryption Test:');
const wehrmachtDecryptor = new EnigmaMachine({
  model: 'I',
  rotors: ['II', 'I', 'III'],
  reflector: 'A',
  rings: [24, 13, 22],
  positions: ['A', 'B', 'L'],
  plugboard: 'AM FI NV PS TU WZ'
});

const decryptedPlaintext1 = wehrmachtDecryptor.processText(expectedCiphertext1);
assert(decryptedPlaintext1 === plaintext1, 'Reciprocity holds: decrypting recovers exact original plaintext');

// Test 3: Historical 1942 Kriegsmarine U-264 U-boat Message (Enigma M4 Shark)
console.log('\n[3] 1942 Kriegsmarine U-264 Message (Enigma M4):');
const uboatMachine = new EnigmaMachine({
  model: 'M4',
  rotors: ['Beta', 'II', 'IV', 'I'],
  reflector: 'B_Thin',
  rings: [1, 1, 1, 22], // A A A V
  positions: ['V', 'J', 'N', 'A'],
  plugboard: 'AT BL DF GJ HM NW OP QY RZ VX'
});

const uboatCiphertext = 'NCZWVUSXPNYMINHZXMQXSFWXWLKJAHSHNMCOCCAKUQPMKCSMHKSEINJUSBLKIOSXCKUBHMLLXCSJUSRRDVKOHULXWCCBGVLIYXEOAHXRH turnKKFVDREWEZLXOBAFGYUJQUKGRTVUKAMEURBVEKSUHHVOYHABCJWMAKLFKLMYFVNRIZRVVRTKOFDANJMOLBGFFLEOPRGTFLVRHOWOPBEKVWMUQFMPWPARMFHAGKXIIBG'.replace(/\s+/g, '').replace('turn', '');
const uboatExpectedPrefix = 'VONVONJLOOKSJHFFTTTEINSEINSDREIZWOYYQNNSNEUNINHALTXX';

const uboatDecrypted = uboatMachine.processText(uboatCiphertext);
assert(uboatDecrypted.startsWith(uboatExpectedPrefix), 'Matches historical U-boat M4 decrypted prefix');

// Test 4: Mechanical Double Stepping
console.log('\n[4] Mechanical Double Stepping Test:');
// Rotors: I, II, III (Left to right).
// Turnovers: Rotor III notch is V. Rotor II notch is E. Rotor I notch is Q.
// Start at A D U:
// Step 1: right steps U -> V. Positions: A D V
// Step 2: right was at V (notch). Right steps V->W. Middle steps D->E. Positions: A E W
// Step 3: middle was at E (notch!). Middle steps E->F (double step!), Left steps A->B, Right steps W->X. Positions: B F X
const doubleStepMachine = new EnigmaMachine({
  model: 'I',
  rotors: ['I', 'II', 'III'],
  reflector: 'B',
  rings: [1, 1, 1],
  positions: ['A', 'D', 'U']
});

doubleStepMachine.processChar('A');
assert(doubleStepMachine.getPositions().join('') === 'ADV', 'Step 1 advances right rotor to notch (A D V)');

doubleStepMachine.processChar('A');
assert(doubleStepMachine.getPositions().join('') === 'AEW', 'Step 2 advances middle rotor to its notch (A E W)');

doubleStepMachine.processChar('A');
assert(doubleStepMachine.getPositions().join('') === 'BFX', 'Step 3 triggers double-step on middle and advances left (B F X)');

// Test 5: Self-encryption impossibility
console.log('\n[5] Enigma Property: A letter NEVER encrypts to itself:');
const enigmaChecker = new EnigmaMachine({
  model: 'I',
  rotors: ['I', 'II', 'III'],
  reflector: 'B',
  rings: [5, 12, 19],
  positions: ['K', 'R', 'S'],
  plugboard: 'BQ CR DW EZ FA'
});
let selfEncrypted = false;
for (let i = 0; i < 200; i++) {
  const char = String.fromCharCode(65 + (i % 26));
  const res = enigmaChecker.processChar(char);
  if (res.outputChar === char) {
    selfEncrypted = true;
    break;
  }
}
assert(!selfEncrypted, 'Letter never encrypts to itself across 200 character encryptions');

console.log(`\nTEST RESULTS: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
