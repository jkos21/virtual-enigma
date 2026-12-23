/**
 * Teleprinter Paper Tape (Schreibstreifen) Controller
 * Formats military grouping (4-letter or 5-letter blocks), manages tape feed animation,
 * clipboard copy, and transcript download.
 */

export class TapePrinter {
  /**
   * @param {Object} options
   * @param {HTMLElement} options.tapeContainer Container for paper tape element
   * @param {HTMLElement} options.cipherTapeContainer Ciphertext tape element
   * @param {HTMLElement} options.plainTapeContainer Plaintext tape element
   */
  constructor(options) {
    this.tapeContainer = options.tapeContainer;
    this.cipherTape = options.cipherTapeContainer;
    this.plainTape = options.plainTapeContainer;

    this.plainChars = [];
    this.cipherChars = [];
    this.grouping = 5; // default Wehrmacht 5-letter groups
  }

  setGrouping(num) {
    this.grouping = parseInt(num, 10) || 5;
    this.render();
  }

  addCharacter(plainChar, cipherChar) {
    this.plainChars.push(plainChar.toUpperCase());
    this.cipherChars.push(cipherChar.toUpperCase());
    this.render();
  }

  formatGrouped(chars) {
    if (this.grouping <= 0) return chars.join('');
    let out = '';
    for (let i = 0; i < chars.length; i++) {
      if (i > 0 && i % this.grouping === 0) {
        out += ' ';
      }
      out += chars[i];
    }
    return out;
  }

  render() {
    if (this.cipherTape) {
      this.cipherTape.textContent = this.formatGrouped(this.cipherChars);
      this.scrollToEnd(this.cipherTape);
    }
    if (this.plainTape) {
      this.plainTape.textContent = this.formatGrouped(this.plainChars);
      this.scrollToEnd(this.plainTape);
    }
  }

  scrollToEnd(el) {
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollLeft = el.scrollWidth;
    });
  }

  clear() {
    this.plainChars = [];
    this.cipherChars = [];
    this.render();
  }

  getCiphertext() {
    return this.formatGrouped(this.cipherChars);
  }

  getPlaintext() {
    return this.formatGrouped(this.plainChars);
  }

  getRawCiphertext() {
    return this.cipherChars.join('');
  }

  getRawPlaintext() {
    return this.plainChars.join('');
  }

  async copyCipherToClipboard() {
    const text = this.getCiphertext();
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      console.warn('Clipboard write failed:', e);
      return false;
    }
  }

  downloadTranscript(settingsSummary = '') {
    const date = new Date().toISOString().slice(0, 10);
    const content = [
      '======================================================',
      '        VIRTUAL ENIGMA MACHINE CIPHER TRANSCRIPT     ',
      '======================================================',
      `Date: ${new Date().toLocaleString()}`,
      `Machine Settings: ${settingsSummary}`,
      '------------------------------------------------------',
      'PLAINTEXT:',
      this.formatGrouped(this.plainChars) || '(empty)',
      '',
      'CIPHERTEXT:',
      this.formatGrouped(this.cipherChars) || '(empty)',
      '======================================================'
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enigma-transcript-${date}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
