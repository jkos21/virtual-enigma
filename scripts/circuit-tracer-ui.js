/**
 * Circuit Tracer UI Controller
 * Renders the live electrical signal flow path through the Enigma machine:
 * Key -> Plugboard In -> ETW -> Rotor 3 -> Rotor 2 -> Rotor 1 -> [Greek] -> Reflector
 * -> [Greek] -> Rotor 1 -> Rotor 2 -> Rotor 3 -> ETW -> Plugboard Out -> Lamp!
 */

export class CircuitTracerUI {
  /**
   * @param {HTMLElement} container DOM element for rendering the circuit trace
   */
  constructor(container) {
    this.container = container;
    this.lastTrace = null;
    this.renderEmpty();
  }

  renderEmpty() {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="circuit-empty-state">
        <div class="circuit-icon">⚡</div>
        <p>Press any key on the keyboard to trace the electrical current through the rotors, reflector, and plugboard.</p>
      </div>
    `;
  }

  update(traceResult) {
    if (!this.container || !traceResult || !traceResult.trace) return;
    this.lastTrace = traceResult;
    const { inputChar, outputChar, trace } = traceResult;

    let html = `
      <div class="circuit-header">
        <span class="circuit-badge in">Input: <strong>${inputChar}</strong></span>
        <span class="circuit-arrow-flow">⟶ ⚡ ⟶</span>
        <span class="circuit-badge out">Output: <strong>${outputChar}</strong></span>
      </div>
      <div class="circuit-steps-flow">
    `;

    trace.forEach((step, idx) => {
      let stepIcon = '•';
      let stepDetail = '';
      let stageClass = step.stage.toLowerCase();

      switch (step.stage) {
        case 'KEY':
          stepIcon = '⌨️';
          stepDetail = `Key '${step.char}' pressed`;
          break;
        case 'PLUGBOARD_IN':
          stepIcon = '🔌';
          stepDetail = step.swapped 
            ? `Cross-connected: <strong>${step.inChar}</strong> ➔ <strong>${step.outChar}</strong>`
            : `Direct (no plug): <strong>${step.inChar}</strong>`;
          break;
        case 'ETW_IN':
          stepIcon = '⚙️';
          stepDetail = `Entry contact: pin ${step.val} (${step.char})`;
          break;
        case 'ROTOR_FORWARD':
          stepIcon = '➡️';
          stepDetail = `Walze ${step.rotorId} [Pos: ${step.position}]: pin ${step.inVal} (${step.inChar}) ➔ internal [${step.internalChar}] ➔ pin ${step.outVal} (${step.outChar})`;
          break;
        case 'REFLECTOR':
          stepIcon = '🔄';
          stepDetail = `UKW ${step.reflectorId} turnaround: pin ${step.inVal} (${step.inChar}) ➔ pin ${step.outVal} (${step.outChar})`;
          break;
        case 'ROTOR_BACKWARD':
          stepIcon = '⬅️';
          stepDetail = `Walze ${step.rotorId} [Pos: ${step.position}]: pin ${step.inVal} (${step.inChar}) ➔ internal [${step.internalChar}] ➔ pin ${step.outVal} (${step.outChar})`;
          break;
        case 'ETW_OUT':
          stepIcon = '⚙️';
          stepDetail = `Exit contact: pin ${step.val} (${step.char})`;
          break;
        case 'PLUGBOARD_OUT':
          stepIcon = '🔌';
          stepDetail = step.swapped 
            ? `Cross-connected: <strong>${step.inChar}</strong> ➔ <strong>${step.outChar}</strong>`
            : `Direct (no plug): <strong>${step.inChar}</strong>`;
          break;
        case 'LAMP':
          stepIcon = '💡';
          stepDetail = `Lampenfeld illuminates: <strong>${step.char}</strong>`;
          break;
      }

      html += `
        <div class="circuit-step-item ${stageClass}" style="--step-idx: ${idx}">
          <div class="step-num">${idx + 1}</div>
          <div class="step-icon">${stepIcon}</div>
          <div class="step-info">
            <div class="step-name">${step.name || step.stage}</div>
            <div class="step-desc">${stepDetail}</div>
          </div>
        </div>
      `;
    });

    html += `</div>`;
    this.container.innerHTML = html;
  }
}
