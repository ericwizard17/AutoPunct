/**
 * AutoPunct - Popup Script
 * Manages extension settings and UI interactions
 */

// === DOM Elements ===
const enabledToggle = document.getElementById('enabledToggle');
const statusHint = document.getElementById('statusHint');
const langTR = document.getElementById('langTR');
const langEN = document.getElementById('langEN');
const modePunctuation = document.getElementById('modePunctuation');
const modeFull = document.getElementById('modeFull');
const correctionCount = document.getElementById('correctionCount');
const fieldCount = document.getElementById('fieldCount');

// === Default Settings ===
const DEFAULT_SETTINGS = {
  enabled: true,
  language: 'tr',
  mode: 'full',
  correctionCount: 0
};

// === Initialize ===
document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  await updateStats();
  setupEventListeners();
});

/**
 * Load settings from chrome.storage
 */
async function loadSettings() {
  try {
    const settings = await chrome.storage.local.get(DEFAULT_SETTINGS);
    
    // Apply settings to UI
    enabledToggle.checked = settings.enabled;
    updateStatusText(settings.enabled);
    
    // Set language
    if (settings.language === 'tr') {
      langTR.checked = true;
    } else {
      langEN.checked = true;
    }
    
    // Set mode
    if (settings.mode === 'punctuation') {
      modePunctuation.checked = true;
    } else {
      modeFull.checked = true;
    }
    
    // Set stats
    correctionCount.textContent = settings.correctionCount || 0;
    
  } catch (error) {
    console.error('[AutoPunct] Error loading settings:', error);
  }
}

/**
 * Save settings to chrome.storage and notify content scripts
 */
async function saveSettings() {
  try {
    const settings = {
      enabled: enabledToggle.checked,
      language: langTR.checked ? 'tr' : 'en',
      mode: modePunctuation.checked ? 'punctuation' : 'full'
    };
    
    // Save to storage
    await chrome.storage.local.set(settings);
    
    // Notify all tabs about settings change
    const tabs = await chrome.tabs.query({});
    tabs.forEach(tab => {
      chrome.tabs.sendMessage(tab.id, {
        type: 'SETTINGS_UPDATED',
        settings
      }).catch(() => {
        // Content script might not be loaded on this tab
      });
    });
    
    console.log('[AutoPunct] Settings saved:', settings);
    
  } catch (error) {
    console.error('[AutoPunct] Error saving settings:', error);
  }
}

/**
 * Update status hint text
 */
function updateStatusText(isEnabled) {
  if (isEnabled) {
    statusHint.textContent = 'Noktalama düzeltmeleri aktif';
    statusHint.classList.add('active');
  } else {
    statusHint.textContent = 'Noktalama düzeltmeleri devre dışı';
    statusHint.classList.remove('active');
  }
}

/**
 * Update statistics from current tab
 */
async function updateStats() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    
    chrome.tabs.sendMessage(tab.id, { type: 'GET_FIELD_COUNT' }, (response) => {
      if (chrome.runtime.lastError) {
        // Content script not loaded yet
        fieldCount.textContent = '0';
        return;
      }
      if (response?.count !== undefined) {
        fieldCount.textContent = response.count;
      }
    });
    
  } catch (error) {
    console.error('[AutoPunct] Error updating stats:', error);
  }
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
  // Toggle change
  enabledToggle.addEventListener('change', () => {
    updateStatusText(enabledToggle.checked);
    saveSettings();
  });
  
  // Language change
  langTR.addEventListener('change', saveSettings);
  langEN.addEventListener('change', saveSettings);
  
  // Mode change
  modePunctuation.addEventListener('change', saveSettings);
  modeFull.addEventListener('change', saveSettings);
  
  // Listen for correction count updates from storage
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local' && changes.correctionCount) {
      correctionCount.textContent = changes.correctionCount.newValue || 0;
    }
  });
}
