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
    if (results && results.isDarkMode !== undefined) {
      isDarkMode = results.isDarkMode;
      updateUI();
    }
  } catch (error) {
    console.log('Content script not ready, starting fresh');
  }
  
  // Toggle button click handler
  toggleBtn.addEventListener('click', async () => {
    isDarkMode = !isDarkMode;
    
    try {
      await chrome.tabs.sendMessage(tab.id, { 
        type: 'toggle', 
        enable: isDarkMode 
      });
    } catch (error) {
      // Content script might not be loaded, try to reload it
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        });
        // Wait a bit and try again
        setTimeout(async () => {
          await chrome.tabs.sendMessage(tab.id, { 
            type: 'toggle', 
            enable: isDarkMode 
          });
        }, 100);
      } catch (e) {
        console.error('Failed to inject content script:', e);
      }
    }
    
    updateUI();
  });
  
  function updateUI() {
    if (isDarkMode) {
      toggleBtn.classList.add('enabled');
      toggleBtn.textContent = 'Disable Dark Mode';
      statusEl.textContent = '✓ Dark mode enabled';
      statusEl.classList.add('enabled');
    } else {
      toggleBtn.classList.remove('enabled');
      toggleBtn.textContent = 'Enable Dark Mode';
      statusEl.textContent = 'Dark mode disabled';
      statusEl.classList.remove('enabled');
    }
  }
});
