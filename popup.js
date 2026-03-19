// Popup script for Dark Mode Toggle extension

let isDarkMode = false;

document.addEventListener('DOMContentLoaded', async () => {
  const toggleBtn = document.getElementById('toggleBtn');
  const statusEl = document.getElementById('status');
  
  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Check current dark mode state
  try {
    const results = await chrome.tabs.sendMessage(tab.id, { type: 'getState' });
    isDarkMode = results?.isDarkMode || false;
    updateUI();
  } catch (error) {
    // Content script not loaded yet, that's okay
    console.log('Content script not ready');
  }
  
  // Toggle button click handler
  toggleBtn.addEventListener('click', async () => {
    isDarkMode = !isDarkMode;
    
    try {
      await chrome.tabs.sendMessage(tab.id, { 
        type: 'toggle', 
        enable: isDarkMode 
      });
      updateUI();
    } catch (error) {
      console.error('Failed to toggle:', error);
    }
  });
  
  function updateUI() {
    const btnText = toggleBtn.querySelector('.btn-text');
    if (isDarkMode) {
      toggleBtn.classList.add('enabled');
      toggleBtn.querySelector('.btn-text').textContent = 'Disable Dark Mode';
      statusEl.textContent = '✓ Dark mode enabled';
      statusEl.classList.add('enabled');
    } else {
      toggleBtn.classList.remove('enabled');
      toggleBtn.querySelector('.btn-text').textContent = 'Enable Dark Mode';
      statusEl.textContent = 'Dark mode disabled';
      statusEl.classList.remove('enabled');
    }
  }
});
