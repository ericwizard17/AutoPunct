# AutoPunct - Mimari Dokümantasyon

## 📐 Genel Mimari

```
┌─────────────────────────────────────────────────────────┐
│                     Chrome Browser                       │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────┐    ┌──────────────┐   ┌────────────┐ │
│  │   Popup UI   │◄───┤  Background  │◄──┤  Storage   │ │
│  │  (popup.js)  │    │  Service     │   │ (Settings) │ │
│  └──────┬───────┘    │  Worker      │   └────────────┘ │
│         │            └──────┬───────┘                   │
│         │                   │                           │
│         ▼                   ▼                           │
│  ┌────────────────────────────────────────────────┐    │
│  │          Content Script (content.js)            │    │
│  │  ┌──────────────────────────────────────────┐  │    │
│  │  │  Field Tracking & Event Management       │  │    │
│  │  └──────────────────────────────────────────┘  │    │
│  │  ┌──────────────────────────────────────────┐  │    │
│  │  │  Punctuation Engine                      │  │    │
│  │  └──────────────────────────────────────────┘  │    │
│  │  ┌──────────────────────────────────────────┐  │    │
│  │  │  Cursor Position Manager                 │  │    │
│  │  └──────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────┘    │
│                          │                              │
│                          ▼                              │
│              ┌───────────────────────┐                  │
│              │   Web Page (DOM)      │                  │
│              │  textarea/input       │                  │
│              └───────────────────────┘                  │
└─────────────────────────────────────────────────────────┘
```

## 🔄 Veri Akışı

### 1. Başlangıç Akışı
```
Extension Yüklendi
    ↓
background.js: chrome.storage.local.set(DEFAULT_SETTINGS)
    ↓
content.js: init() → loadSettings()
    ↓
attachToExistingFields() → MutationObserver başlat
```

### 2. Kullanıcı Yazma Akışı
```
Kullanıcı Input'a Yazıyor
    ↓
input event → handleInput()
    ↓
Debounce Timer Başlat (800ms)
    ↓
Timer Tamamlandı → applyCorrections()
    ↓
shouldSkipText() → Kontrol Et
    ↓
fixPunctuation() / addPunctuationOnly()
    ↓
updateFieldValue() → Cursor Pozisyonu Koru
    ↓
notifyCorrection() → İstatistik Güncelle
```

### 3. Ayar Değişikliği Akışı
```
Popup'ta Toggle Değişti
    ↓
popup.js: saveSettings()
    ↓
chrome.storage.local.set()
    ↓
chrome.tabs.sendMessage() → Tüm Tablar
    ↓
content.js: SETTINGS_UPDATED event
    ↓
settings objesi güncellendi
```

## 🗂️ Dosya Yapısı ve Sorumluluklar

### manifest.json
**Sorumluluk:** Extension yapılandırması
- Manifest V3 tanımları
- İzinler: activeTab, scripting, storage
- Content script injection kuralları
- Background service worker tanımı

### background.js (Service Worker)
**Sorumluluk:** Yaşam döngüsü ve ayar yönetimi
- Extension kurulumu ve güncelleme
- Varsayılan ayarları set etme
- Düzeltme sayacını artırma
- Ayarları döndürme

**Fonksiyonlar:**
- `chrome.runtime.onInstalled` → İlk kurulum
- `incrementCorrectionCount()` → İstatistik
- `getSettings()` → Ayar okuma

### content.js (Ana Motor)
**Sorumluluk:** Input dinleme ve düzeltme
- **Field Tracking:** WeakMap ile field yönetimi
- **Event Management:** input, blur, keydown
- **Debounce:** 800ms bekleme mekanizması
- **Correction Engine:** Noktalama düzeltme mantığı
- **Cursor Protection:** İmleç pozisyonu koruma
- **Skip Logic:** URL/email/kod koruması

**Önemli Fonksiyonlar:**
```javascript
init()                    // Başlangıç
loadSettings()            // Storage'dan ayar yükle
attachToField()           // Field'e listener ekle
detachFromField()         // Field'den listener çıkar
handleInput()             // Input event + debounce
applyCorrections()        // Ana düzeltme mantığı
updateFieldValue()        // Cursor korumalı güncelleme
fixPunctuation()          // Full mode düzeltme
addPunctuationOnly()      // Minimal mode düzeltme
shouldSkipText()          // URL/email kontrolü
observeDOM()              // MutationObserver
```

### popup.js
**Sorumluluk:** UI yönetimi ve ayar kaydetme
- DOM elementlerini kontrol etme
- Kullanıcı etkileşimlerini dinleme
- chrome.storage okuma/yazma
- Content script'lere bildirim gönderme

**Fonksiyonlar:**
- `loadSettings()` → Ayarları UI'a yükle
- `saveSettings()` → Ayarları kaydet ve bildir
- `updateStatusText()` → Status text güncelle
- `updateStats()` → İstatistikleri güncelle

### popup.html + popup.css
**Sorumluluk:** Modern UI
- Minimal ve temiz tasarım
- Dark theme
- Toggle, radio button kontrolü
- Responsive layout

## 🔐 Güvenlik ve Performans

### Memory Management
```javascript
// WeakMap kullanımı - Otomatik garbage collection
const trackedFields = new WeakMap();
const debounceTimers = new WeakMap();
const lastProcessedValues = new WeakMap();

// Set ile sayım
const fieldSet = new Set(); // Sadece count için
```

### Skip Patterns (Koruma)
```javascript
const SKIP_PATTERNS = {
  url: /^(https?:\/\/|www\.|ftp:\/\/)/i,
  email: /^[\w.-]+@[\w.-]+\.\w+$/,
  code: /^[\w]+\(.*\)$|^[\w]+\[.*\]$/,
  path: /^[a-zA-Z]:\\|^\//,
  numeric: /^[\d\s.,:-]+$/
};
```

### Debounce Mekanizması
```javascript
// Her field için ayrı timer
function handleInput(field) {
  clearDebounceTimer(field);
  
  const timerId = setTimeout(() => {
    applyCorrections(field);
  }, 800); // 800ms bekleme
  
  debounceTimers.set(field, timerId);
}
```

### Cursor Position Protection
```javascript
function updateFieldValue(field, newValue) {
  const cursorStart = field.selectionStart;
  const lengthDiff = newValue.length - oldValue.length;
  
  field.value = newValue;
  
  // Cursor pozisyonunu koru
  field.setSelectionRange(
    cursorStart + lengthDiff,
    cursorEnd + lengthDiff
  );
}
```

### Duplicate Prevention
```javascript
// Aynı metni iki kez işleme
const lastValue = lastProcessedValues.get(field);
if (lastValue === text) return;

// İşledikten sonra kaydet
lastProcessedValues.set(field, correctedText);
```

## 🎯 Düzeltme Algoritması

### Full Mode
```javascript
1. capitalizeFirst() → İlk harfi büyüt
2. Bağlaç kontrolü → 've, ama, çünkü' öncesine virgül
3. Soru tespiti:
   - TR: 'mi/mı/mu/mü' ile bitenler → '?'
   - EN: 'do/does/can' ile başlayanlar → '?'
4. Cümle sonu → '.' ekle
5. Temizlik → Fazla boşluk, noktalama düzelt
```

### Punctuation Only Mode
```javascript
1. Sadece cümle sonu noktalama ekle
2. Soru tespiti (minimal)
3. Başka müdahale yok
```

## 📊 Chrome Storage Yapısı

```javascript
{
  // Ayarlar
  enabled: Boolean,        // Default: true
  language: String,        // 'tr' | 'en'
  mode: String,           // 'full' | 'punctuation'
  
  // İstatistikler
  correctionCount: Number  // Total corrections
}
```

## 🔄 Event Flow Detayları

### MutationObserver
```javascript
observe(document.body, {
  childList: true,          // Eklenen/silinen node'lar
  subtree: true,            // Tüm alt ağaç
  attributes: true,         // Attribute değişiklikleri
  attributeFilter: [        // Sadece bunları izle
    'type', 
    'disabled', 
    'readonly'
  ]
})
```

### Event Listeners
```javascript
// Input event (passive for performance)
field.addEventListener('input', handler, { passive: true });

// Blur event (immediate correction)
field.addEventListener('blur', handler);

// Keydown event (Enter/Tab trigger)
field.addEventListener('keydown', handler);
```

## 🚀 Performance Optimizations

1. **WeakMap** → Otomatik memory cleanup
2. **Debounce** → Gereksiz işlem önleme (800ms)
3. **Skip Patterns** → Hızlı filtreleme
4. **Duplicate Check** → Aynı metni tekrar işleme
5. **Passive Listeners** → Scroll performance
6. **MIN_TEXT_LENGTH** → Çok kısa metinleri atla (< 3)
7. **MutationObserver** → Sadece gerekli attribute'ları izle

## 🎨 UX Principles

1. **Minimal Müdahale** - Kullanıcı fark etmez
2. **Güven** - URL/email dokunulmaz
3. **Hız** - 800ms bekleme, anlık değil
4. **Feedback** - İstatistikler ile motivasyon
5. **Kontrol** - Kolay toggle, mod seçimi
6. **Görsel** - Modern dark theme

## 🔧 Debug ve Geliştirme

### Console Logs
```javascript
console.log('[AutoPunct] ...')  // Prefix ile filtrele
```

### Chrome DevTools
```javascript
// Storage kontrol
chrome.storage.local.get(console.log)

// Event dinleme
chrome.storage.onChanged.addListener(console.log)
```

### Test Sayfası
`test.html` - Tüm senaryoları test et

## 📈 Gelecek İyileştirmeler

1. **Undo/Redo** - History management
2. **Whitelist/Blacklist** - Site bazlı kontrol
3. **Keyboard Shortcuts** - Alt+Shift+P
4. **Visual Feedback** - Yeşil border flash
5. **Language Detection** - Otomatik dil algılama
6. **Rich Text Support** - contenteditable support
7. **Performance Metrics** - Analytics dashboard

