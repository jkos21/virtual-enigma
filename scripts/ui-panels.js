document.addEventListener('DOMContentLoaded', () => {
  const circuitPanel = document.getElementById('circuit-tracer-panel');
  const toggleBtn = document.getElementById('btn-toggle-circuit');
  const closeBtn = document.getElementById('btn-close-circuit-tracer');
  const manualModal = document.getElementById('manual-dialog');
  const openManualBtn = document.getElementById('btn-open-manual');
  const closeManualBtn = document.getElementById('btn-close-manual');

  if (toggleBtn && circuitPanel) {
    // Active by default on desktop
    if (window.innerWidth > 1240) {
      toggleBtn.classList.add('active');
    }

    toggleBtn.addEventListener('click', () => {
      if (window.innerWidth <= 1240) {
        const isOpen = circuitPanel.classList.toggle('open');
        toggleBtn.classList.toggle('active', isOpen);
      } else {
        const isHidden = circuitPanel.classList.toggle('hidden');
        toggleBtn.classList.toggle('active', !isHidden);
      }
    });
  }
  if (closeBtn && circuitPanel) {
    closeBtn.addEventListener('click', () => {
      circuitPanel.classList.remove('open');
      circuitPanel.classList.add('hidden');
      if (toggleBtn) toggleBtn.classList.remove('active');
    });
  }

  if (openManualBtn && manualModal) {
    openManualBtn.addEventListener('click', () => {
      if (typeof manualModal.showModal === 'function') {
        manualModal.showModal();
      } else {
        manualModal.setAttribute('open', '');
      }
    });
  }
  if (closeManualBtn && manualModal) {
    closeManualBtn.addEventListener('click', () => {
      manualModal.close();
    });
  }
});
