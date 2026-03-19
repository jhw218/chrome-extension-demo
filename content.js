// Content script for Dark Mode Toggle extension

const DARK_MODE_CSS = `
  /* Dark Mode Styles */
  html {
    filter: invert(1) hue-rotate(180deg) !important;
    background: #111 !important;
  }
  
  /* Preserve images and videos */
  img, video, picture, canvas, svg, [style*="background-image"] {
    filter: invert(1) hue-rotate(180deg) !important;
  }
  
  /* Preserve transparent elements */
  [style*="rgba"] {
    filter: invert(1) hue-rotate(180deg) !important;
  }
  
  /* Preserve logos and icons that should stay original */
  .logo, .icon, .brand, [data-dark-mode-preserve] {
    filter: invert(1) hue-rotate(180deg) !important;
  }
`;

let isDarkMode = false;
let styleElement = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'getState') {
    sendResponse({ isDarkMode });
  } else if (message.type === 'toggle') {
    toggleDarkMode(message.enable);
    sendResponse({ success: true });
  }
  return true;
});

function toggleDarkMode(enable) {
  isDarkMode = enable;
  
  if (enable) {
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = 'dark-mode-toggle-style';
      styleElement.textContent = DARK_MODE_CSS;
    }
    document.head.appendChild(styleElement);
  } else {
    if (styleElement) {
      styleElement.remove();
      styleElement = null;
    }
  }
  
  // Save state to localStorage
  try {
    localStorage.setItem('darkModeEnabled', enable ? 'true' : 'false');
  } catch (e) {
    // Ignore localStorage errors
  }
}

// Check for saved state on page load
try {
  const savedState = localStorage.getItem('darkModeEnabled');
  if (savedState === 'true') {
    toggleDarkMode(true);
  }
} catch (e) {
  // Ignore localStorage errors
}
