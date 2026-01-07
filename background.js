/**
 * AutoPunct - Background Service Worker (Manifest V3)
 * Manages extension lifecycle and settings
 */

// === Default Settings ===
const DEFAULT_SETTINGS = {
  enabled: true,
  language: 'tr',
  mode: 'full',
  correctionCount: 0
};

/**
 * Initialize extension on install
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    await chrome.storage.local.set(DEFAULT_SETTINGS);
    console.log('[AutoPunct] Extension installed with default settings');
  }
  
  if (details.reason === 'update') {
    console.log('[AutoPunct] Extension updated');
  }
});

/**
 * Handle messages from content scripts
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Increment correction counter
  if (message.type === 'INCREMENT_CORRECTION') {
    incrementCorrectionCount();
    sendResponse({ success: true });
    return false;
  }
  
  // Get current settings
  if (message.type === 'GET_SETTINGS') {
    getSettings().then(sendResponse);
    return true; // Keep message channel open for async response
  }
  
  return false;
});

/**
 * Increment correction counter in storage
 */
async function incrementCorrectionCount() {
  try {
    const result = await chrome.storage.local.get('correctionCount');
    const newCount = (result.correctionCount || 0) + 1;
    await chrome.storage.local.set({ correctionCount: newCount });
  } catch (error) {
    console.error('[AutoPunct] Error incrementing correction count:', error);
  }
}

/**
 * Get current settings from storage
 */
async function getSettings() {
  try {
    const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);
    return {
      enabled: settings.enabled ?? DEFAULT_SETTINGS.enabled,
      language: settings.language ?? DEFAULT_SETTINGS.language,
      mode: settings.mode ?? DEFAULT_SETTINGS.mode
    };
  } catch (error) {
    console.error('[AutoPunct] Error getting settings:', error);
    return DEFAULT_SETTINGS;
  }
}
