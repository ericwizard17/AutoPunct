/**
 * AutoPunct - Content Script
 * Monitors input fields and applies smart punctuation corrections
 */

(function() {
  'use strict';

  // === Settings State ===
  let settings = {
    enabled: true,
    language: 'tr',
    mode: 'full'
  };

  // === Field Tracking ===
  const trackedFields = new WeakMap(); // Stores event handlers for each field
  const fieldSet = new Set(); // Tracks field count
  const debounceTimers = new WeakMap(); // Debounce timers per field
  const lastProcessedValues = new WeakMap(); // Prevents duplicate processing

  // === Constants ===
  const DEBOUNCE_DELAY = 800; // ms
  const MIN_TEXT_LENGTH = 3; // Minimum characters to process

  // === URL/Email/Code Detection Patterns ===
  const SKIP_PATTERNS = {
    url: /^(https?:\/\/|www\.|ftp:\/\/)/i,
    email: /^[\w.-]+@[\w.-]+\.\w+$/,
    code: /^[\w]+\(.*\)$|^[\w]+\[.*\]$/, // Function calls or array access
    path: /^[a-zA-Z]:\\|^\//,  // File paths
    numeric: /^[\d\s.,:-]+$/ // Only numbers and basic punctuation
  };

  /**
   * Initialize the content script
   */
  async function init() {
    await loadSettings();
    
    // Only proceed if extension is enabled
    if (!settings.enabled) {
      console.log('[AutoPunct] Extension is disabled');
      return;
    }
    
    attachToExistingFields();
    observeDOM();
    setupMessageListener();
    
    console.log('[AutoPunct] Initialized with settings:', settings);
  }

  /**
   * Load settings from chrome.storage
   */
  async function loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
      if (response) {
        settings = response;
      }
    } catch (error) {
      console.log('[AutoPunct] Could not load settings, using defaults');
    }
  }

  /**
   * Setup message listener for settings updates
   */
  function setupMessageListener() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'SETTINGS_UPDATED') {
        settings = message.settings;
        console.log('[AutoPunct] Settings updated:', settings);
        sendResponse({ success: true });
      }
      
      if (message.type === 'GET_FIELD_COUNT') {
        sendResponse({ count: fieldSet.size });
      }
      
      return false;
    });
  }

  /**
   * Attach to all existing input fields on the page
   */
  function attachToExistingFields() {
    const selector = 'textarea, input[type="text"], input:not([type])';
    const fields = document.querySelectorAll(selector);
    fields.forEach(field => attachToField(field));
    console.log(`[AutoPunct] Attached to ${fields.length} existing fields`);
  }

  /**
   * Attach event listeners to a field
   */
  function attachToField(field) {
    // Skip if already tracked
    if (trackedFields.has(field)) return;
    
    // Skip disabled/readonly fields
    if (field.disabled || field.readOnly) return;
    
    // Skip password and hidden fields
    const type = field.type?.toLowerCase();
    if (type === 'password' || type === 'hidden') return;
    
    // Create event handlers
    const handlers = {
      input: () => handleInput(field),
      blur: () => handleBlur(field),
      keydown: (e) => handleKeyDown(e, field)
    };
    
    // Store handlers for cleanup
    trackedFields.set(field, handlers);
    fieldSet.add(field);
    
    // Attach listeners
    field.addEventListener('input', handlers.input, { passive: true });
    field.addEventListener('blur', handlers.blur);
    field.addEventListener('keydown', handlers.keydown);
  }

  /**
   * Detach from a field and cleanup
   */
  function detachFromField(field) {
    const handlers = trackedFields.get(field);
    if (!handlers) return;
    
    // Clear debounce timer
    clearDebounceTimer(field);
    
    // Remove listeners
    field.removeEventListener('input', handlers.input);
    field.removeEventListener('blur', handlers.blur);
    field.removeEventListener('keydown', handlers.keydown);
    
    // Cleanup references
    trackedFields.delete(field);
    fieldSet.delete(field);
    debounceTimers.delete(field);
    lastProcessedValues.delete(field);
  }

  /**
   * Handle input event with debouncing
   */
  function handleInput(field) {
    if (!settings.enabled) return;
    
    // Clear existing timer
    clearDebounceTimer(field);
    
    // Set new debounce timer
    const timerId = setTimeout(() => {
      applyCorrections(field);
      debounceTimers.set(field, null);
    }, DEBOUNCE_DELAY);
    
    debounceTimers.set(field, timerId);
  }

  /**
   * Handle blur event (immediate correction)
   */
  function handleBlur(field) {
    if (!settings.enabled) return;
    
    clearDebounceTimer(field);
    applyCorrections(field);
  }

  /**
   * Handle keydown for immediate triggers
   */
  function handleKeyDown(event, field) {
    if (!settings.enabled) return;
    
    // Apply on Enter or Tab
    if (event.key === 'Enter' || event.key === 'Tab') {
      clearDebounceTimer(field);
      setTimeout(() => applyCorrections(field), 0);
    }
  }

  /**
   * Clear debounce timer for a field
   */
  function clearDebounceTimer(field) {
    const timerId = debounceTimers.get(field);
    if (timerId) {
      clearTimeout(timerId);
      debounceTimers.set(field, null);
    }
  }

  /**
   * Check if text should be skipped (URL, email, etc.)
   */
  function shouldSkipText(text) {
    if (!text || text.length < MIN_TEXT_LENGTH) return true;
    
    const trimmed = text.trim();
    
    // Check all skip patterns
    for (const pattern of Object.values(SKIP_PATTERNS)) {
      if (pattern.test(trimmed)) return true;
    }
    
    return false;
  }

  /**
   * Apply punctuation corrections to a field
   */
  function applyCorrections(field) {
    const text = field.value || '';
    
    // Skip if text is too short or matches skip patterns
    if (shouldSkipText(text)) return;
    
    // Skip if we've already processed this exact text
    const lastValue = lastProcessedValues.get(field);
    if (lastValue === text) return;
    
    const originalText = text;
    let correctedText = text;
    
    // Apply corrections based on mode
    if (settings.mode === 'full') {
      // Full mode: Apply smart punctuation
      correctedText = fixPunctuation(correctedText, settings.language);
    } else {
      // Punctuation only mode: Just add missing punctuation
      correctedText = addPunctuationOnly(correctedText, settings.language);
    }
    
    // Only update if changes were made
    if (correctedText !== originalText) {
      updateFieldValue(field, correctedText);
      
      // Store processed value to prevent re-processing
      lastProcessedValues.set(field, correctedText);
      
      // Increment correction counter
      notifyCorrection();
      
      console.log(`[AutoPunct] Corrected (${settings.language}): "${originalText}" → "${correctedText}"`);
    } else {
      // Store even if no changes to prevent re-processing
      lastProcessedValues.set(field, originalText);
    }
  }

  /**
   * Update field value while preserving cursor position
   */
  function updateFieldValue(field, newValue) {
    const oldValue = field.value;
    const cursorStart = field.selectionStart;
    const cursorEnd = field.selectionEnd;
    
    // Calculate cursor offset
    const lengthDiff = newValue.length - oldValue.length;
    
    // Update value
    field.value = newValue;
    
    // Restore cursor position with offset
    try {
      let newCursorStart = cursorStart + lengthDiff;
      let newCursorEnd = cursorEnd + lengthDiff;
      
      // Ensure cursor stays within bounds
      newCursorStart = Math.max(0, Math.min(newCursorStart, newValue.length));
      newCursorEnd = Math.max(0, Math.min(newCursorEnd, newValue.length));
      
      field.setSelectionRange(newCursorStart, newCursorEnd);
    } catch (e) {
      // Some input types don't support setSelectionRange
    }
    
    // Trigger input event to notify other listeners
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /**
   * Smart punctuation correction (full mode)
   */
  function fixPunctuation(text, lang) {
    let result = text.trim();
    if (!result) return result;
    
    // Capitalize first letter
    result = capitalizeFirst(result, lang);
    
    if (lang === 'tr') {
      // Turkish rules
      
      // Add comma before conjunctions (if not already there)
      const conjunctions = ['ve', 'ama', 'çünkü', 'fakat', 'ancak', 'lakin'];
      conjunctions.forEach(conj => {
        const pattern = new RegExp(`([^,;.!?\\s])\\s+(${conj})\\s+`, 'gi');
        result = result.replace(pattern, '$1, $2 ');
      });
      
      // Add question mark for sentences ending with mi/mı/mu/mü
      if (/\b(mi|mı|mu|mü)\s*$/i.test(result)) {
        result = result.replace(/\b(mi|mı|mu|mü)\s*$/i, '$1?');
      }
      
    } else if (lang === 'en') {
      // English rules
      
      // Add question mark for questions starting with auxiliaries
      const questionWords = [
        'do', 'does', 'did', 'is', 'are', 'am', 'was', 'were',
        'can', 'could', 'will', 'would', 'should', 'shall',
        'have', 'has', 'had', 'may', 'might', 'must'
      ];
      
      const firstWord = result.split(/\s+/)[0]?.toLowerCase();
      if (questionWords.includes(firstWord)) {
        const lastChar = result[result.length - 1];
        if (!/[.!?]/.test(lastChar)) {
          result += '?';
        } else if (/[.,;:]/.test(lastChar)) {
          result = result.slice(0, -1) + '?';
        }
      }
    }
    
    // Add period if no ending punctuation
    const lastChar = result[result.length - 1];
    if (/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(lastChar)) {
      result += '.';
    }
    
    // Clean up extra spaces
    result = result.replace(/\s+/g, ' ');
    result = result.replace(/\s+([.,!?;:])/g, '$1');
    result = result.replace(/([.,!?;:])([A-Za-zÇĞİÖŞÜçğıöşü])/g, '$1 $2');
    
    return result;
  }

  /**
   * Punctuation only mode (minimal corrections)
   */
  function addPunctuationOnly(text, lang) {
    let result = text.trim();
    if (!result) return result;
    
    // Only add ending punctuation if missing
    const lastChar = result[result.length - 1];
    
    // Don't add if already has punctuation
    if (/[.!?;:,]/.test(lastChar)) return result;
    
    // Add appropriate punctuation based on context
    if (lang === 'tr' && /\b(mi|mı|mu|mü)$/i.test(result)) {
      result += '?';
    } else if (lang === 'en') {
      const firstWord = result.split(/\s+/)[0]?.toLowerCase();
      const questionWords = ['do', 'does', 'did', 'is', 'are', 'can', 'will'];
      if (questionWords.includes(firstWord)) {
        result += '?';
      } else {
        result += '.';
      }
    } else {
      result += '.';
    }
    
    return result;
  }

  /**
   * Capitalize first letter (language-aware)
   */
  function capitalizeFirst(text, lang) {
    if (!text) return text;
    
    const firstChar = text[0];
    
    if (lang === 'tr') {
      // Turkish special character mappings
      const turkishMap = {
        'ç': 'Ç', 'ğ': 'Ğ', 'ı': 'I', 'i': 'İ',
        'ö': 'Ö', 'ş': 'Ş', 'ü': 'Ü'
      };
      return (turkishMap[firstChar] || firstChar.toUpperCase()) + text.slice(1);
    } else {
      return firstChar.toUpperCase() + text.slice(1);
    }
  }

  /**
   * Notify background script about a correction
   */
  function notifyCorrection() {
    try {
      chrome.runtime.sendMessage({ type: 'INCREMENT_CORRECTION' });
    } catch (error) {
      // Extension context might be invalidated
    }
  }

  /**
   * Observe DOM for dynamically added fields
   */
  function observeDOM() {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        // Handle added nodes
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          
          if (isInputField(node)) {
            attachToField(node);
          }
          
          if (node.querySelectorAll) {
            const selector = 'textarea, input[type="text"], input:not([type])';
            const fields = node.querySelectorAll(selector);
            fields.forEach(field => attachToField(field));
          }
        }
        
        // Handle removed nodes
        for (const node of mutation.removedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          
          if (isInputField(node)) {
            detachFromField(node);
          }
          
          if (node.querySelectorAll) {
            const selector = 'textarea, input[type="text"], input:not([type])';
            const fields = node.querySelectorAll(selector);
            fields.forEach(field => detachFromField(field));
          }
        }
        
        // Handle attribute changes
        if (mutation.type === 'attributes' && mutation.target.tagName === 'INPUT') {
          const target = mutation.target;
          if (isInputField(target) && !trackedFields.has(target)) {
            attachToField(target);
          } else if (!isInputField(target) && trackedFields.has(target)) {
            detachFromField(target);
          }
        }
      }
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['type', 'disabled', 'readonly']
    });
    
    console.log('[AutoPunct] MutationObserver started');
    
    return observer;
  }

  /**
   * Check if element is a valid input field
   */
  function isInputField(element) {
    if (!element?.tagName) return false;
    
    if (element.tagName === 'TEXTAREA') return true;
    
    if (element.tagName === 'INPUT') {
      const type = element.getAttribute('type')?.toLowerCase();
      return !type || type === 'text';
    }
    
    return false;
  }

  /**
   * Start initialization when DOM is ready
   */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
