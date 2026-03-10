// ========================================
// BassMap - App Core (Tab Routing)
// ========================================

const App = (() => {
  const TABS = ['fretboard', 'keyboard', 'ear-training'];
  let currentTab = null;

  function init() {
    // Restore last tab or default to fretboard
    const savedTab = localStorage.getItem('bassmap-tab') || 'fretboard';
    
    // Bind tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
      });
    });

    switchTab(savedTab);
  }

  function switchTab(tabId) {
    if (!TABS.includes(tabId)) tabId = 'fretboard';
    if (currentTab === tabId) return;

    currentTab = tabId;
    localStorage.setItem('bassmap-tab', tabId);

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });

    // Update sections
    document.querySelectorAll('.page-section').forEach(section => {
      section.classList.toggle('active', section.id === `page-${tabId}`);
    });
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
