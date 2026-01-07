# Changelog

Tüm önemli değişiklikler bu dosyada dokümante edilmiştir.

## [1.0.0] - 2026-01-07

### ✨ Yeni Özellikler

#### Temel Yapı
- ✅ **Manifest V3** uyumlu modern Chrome Extension
- ✅ **Chrome Storage** ile kalıcı ayar yönetimi
- ✅ Varsayılan olarak **aktif** başlangıç
- ✅ Service Worker tabanlı background script

#### Kullanıcı Arayüzü
- ✅ **Modern Dark Theme** popup tasarımı
- ✅ Minimal ve temiz UI/UX
- ✅ Aktif/Pasif toggle switch
- ✅ Dil seçimi (🇹🇷 Türkçe / 🇬🇧 İngilizce)
- ✅ İki mod seçimi:
  - Sadece Noktalama (minimal)
  - Noktalama + Düzeltme (full)
- ✅ Gerçek zamanlı istatistikler:
  - Toplam düzeltme sayısı
  - Aktif alan sayısı

#### Noktalama Motoru
- ✅ **Türkçe desteği:**
  - İlk harf büyütme (ş → Ş, ı → I)
  - 'mi/mı/mu/mü' ile bitenler → soru işareti
  - Bağlaçlar öncesi virgül (ve, ama, çünkü, fakat)
  - Cümle sonu nokta ekleme
  
- ✅ **İngilizce desteği:**
  - İlk harf büyütme
  - 'do/does/can/will' ile başlayanlar → soru işareti
  - Cümle sonu nokta ekleme

#### Güvenlik ve Koruma
- ✅ **URL koruması** - Web adresleri değişmez
- ✅ **Email koruması** - E-postalar bozulmaz
- ✅ **Kod koruması** - Function call ve array syntax korunur
- ✅ **Dosya yolu koruması** - Path'ler değişmez
- ✅ **Sayısal değer koruması** - Pure numeric içerik atlanır
- ✅ **Minimum metin uzunluğu** - 3 karakterden kısa metinler atlanır

#### Performans Optimizasyonları
- ✅ **Debounce mekanizması** - 800ms yazma duraklaması
- ✅ **WeakMap kullanımı** - Otomatik garbage collection
- ✅ **Duplicate prevention** - Aynı metni iki kez işlemez
- ✅ **Passive event listeners** - Scroll performansını korur
- ✅ **Skip pattern matching** - Hızlı filtreleme
- ✅ **Memory leak prevention** - Proper cleanup

#### Cursor Yönetimi
- ✅ **Pozisyon koruması** - İmlec pozisyonu kaybolmaz
- ✅ **Selection koruması** - Seçili metin korunur
- ✅ **Smooth updates** - Metin zıplamaz
- ✅ **Length diff calculation** - Akıllı pozisyon hesaplama

#### Alan Takibi
- ✅ **MutationObserver** - Dinamik içerik desteği
- ✅ **Automatic attachment** - Yeni input'lar otomatik tespit
- ✅ **Proper cleanup** - Silinen field'lar temizlenir
- ✅ **Attribute monitoring** - Type değişiklikleri izlenir
- ✅ Desteklenen alanlar:
  - `<textarea>`
  - `<input type="text">`
  - `<input>` (type belirtilmemiş)

#### Event Yönetimi
- ✅ **Input event** - Debounced correction
- ✅ **Blur event** - Immediate correction
- ✅ **Keydown event** - Enter/Tab trigger
- ✅ **Storage change listener** - Real-time sync

### 🎨 Kullanıcı Deneyimi

#### UX İyileştirmeleri
- ✅ **Minimal müdahale** - Kullanıcı rahatsız olmaz
- ✅ **Güven veren** - Kritik içeriklere dokunmaz
- ✅ **Hızlı toggle** - Tek tıkla aç/kapa
- ✅ **Visual feedback** - İstatistik gösterimi
- ✅ **Responsive design** - Her ekran boyutunda çalışır

#### Önerilebilecek Gelecek İyileştirmeler
- 💡 İlk kullanım onboarding
- 💡 Yeşil border flash (correction feedback)
- 💡 Undo/Redo history (Ctrl+Z)
- 💡 Site bazlı whitelist/blacklist
- 💡 Klavye kısayolu (Alt+Shift+P)
- 💡 Manuel onay modu

### 📚 Dokümantasyon
- ✅ Kapsamlı README.md
- ✅ Mimari dokümantasyon (ARCHITECTURE.md)
- ✅ Test sayfası (test.html)
- ✅ Changelog (CHANGELOG.md)
- ✅ Inline kod yorumları

### 🧪 Test Dosyaları
- ✅ test.html - Interaktif test sayfası
- ✅ Türkçe test senaryoları
- ✅ İngilizce test senaryoları
- ✅ Korumalı içerik testleri

### 📦 Proje Yapısı
```
AutoPunct/
├── manifest.json          # Extension config (V3)
├── background.js          # Service worker (78 satır)
├── content.js             # Main engine (457 satır)
├── popup.html             # UI markup (94 satır)
├── popup.css              # Modern styling (319 satır)
├── popup.js               # UI logic (147 satır)
├── icons/                 # Extension icons
├── README.md              # User documentation
├── ARCHITECTURE.md        # Technical documentation
├── CHANGELOG.md           # This file
└── test.html              # Interactive test page
```

### 🔧 Teknik Detaylar

#### Manifest V3 İzinler
- `activeTab` - Aktif sekmeye erişim
- `scripting` - Dinamik script injection
- `storage` - Ayar kaydetme

#### Chrome Storage Schema
```javascript
{
  enabled: true,              // Boolean
  language: 'tr',             // 'tr' | 'en'
  mode: 'full',              // 'full' | 'punctuation'
  correctionCount: 0         // Number
}
```

#### Performans Metrikleri
- ⚡ Debounce delay: 800ms
- ⚡ Min text length: 3 chars
- ⚡ Memory: WeakMap (auto cleanup)
- ⚡ Event listeners: Passive mode

### 🐛 Bilinen Sınırlamalar
- Rich text editor desteği sınırlı (Medium, Notion)
- Karma dil metinlerde algılama hatası olabilir
- Emoji ve özel karakterler sorun çıkarabilir
- 5000+ karakter metinlerde yavaşlama

### 🔮 Roadmap
- [ ] Otomatik dil algılama geliştirme
- [ ] Özel kural tanımlama
- [ ] Undo/redo history
- [ ] Klavye kısayolları
- [ ] Site whitelist/blacklist
- [ ] Rich text editor desteği
- [ ] Performance dashboard
- [ ] A/B test farklı debounce süreleri

### 📄 Lisans
MIT License - Özgürce kullanılabilir

---

**Toplam Satır Sayısı:** ~1,300+ satır (yorumlar dahil)
**Geliştirme Süresi:** 1 gün
**Chrome Extension API:** V3
**Minimum Chrome Versiyon:** 88+

