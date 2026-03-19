// Content script for Dark Mode Toggle extension

const DARK_MODE_CSS = `
  html {
    filter: invert(1) hue-rotate(180deg) !important;
    background: #111 !important;
  }
  
  img, video, picture, canvas, svg, [style*="background-image"] {
    filter: invert(1) hue-rotate(180deg) !important;
  }
  
  [style*="rgba"] {
    filter: invert(1) hue-rotate(180deg) !important;
  }
  
  .logo, .icon, .brand, [data-dark-mode-preserve] {
    filter: invert(1) hue-rotate(180deg) !important;
  }
`;

let isDarkMode = false;
let styleElement = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Content script received:', message);
  
  if (message.type === 'getState') {
    sendResponse({ isDarkMode: isDarkMode });
    return true;
  } else if (message.type === 'toggle') {
    toggleDarkMode(message.enable);
    sendResponse({ success: true, isDarkMode: isDarkMode });
    return true;
  }
});

function toggleDarkMode(enable) {
  isDarkMode = enable;
  console.log('Toggling dark mode:', enable);
  
  if (enable) {
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'dark-mode-toggle-style';
      styleElement.textContent = DARK_MODE_CSS;
    }
    document.documentElement.appendChild(styleElement);
  } else {
    if (styleElement) {
      styleElement.remove();
      styleElement = null;
    }
  }
  
  // Save state
  try {
    localStorage.setItem('darkModeEnabled', enable ? 'true' : 'false');
  } catch (e) {}
}

// Check for saved state on page load
try {
  const savedState = localStorage.getItem('darkModeEnabled');
  if (savedState === 'true') {
    toggleDarkMode(true);
  }
} catch (e) {}

console.log('Dark mode content script loaded, current state:', isDarkMode);
