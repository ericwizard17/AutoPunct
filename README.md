# AutoPunct - Smart Punctuation Corrector

Modern, minimal ve akıllı noktalama düzeltici Chrome extension. Türkçe ve İngilizce yazılarınızı otomatik olarak düzeltir.

## ✨ Özellikler

### 🎯 Temel Özellikler
- ✅ **Manifest V3** - Modern Chrome Extension standardı
- 🌍 **Çift Dil Desteği** - Türkçe ve İngilizce
- 🎨 **Modern Dark Theme** - Göz yormuyan arayüz
- ⚡ **Performanslı** - Minimum kaynak kullanımı
- 🔒 **Gizlilik** - Tüm işlemler yerel, veri gönderilmez

### 🛡️ Güvenlik ve Performans
- **URL/Email Koruması** - Web adresleri ve e-postalar değişmez
- **Kod Bloğu Koruması** - Kod snippet'leri bozulmaz
- **Akıllı Algılama** - Çok kısa metinleri atlar (< 3 karakter)
- **Debounce Mekanizması** - 800ms yazma duraklamasından sonra düzeltir
- **Memory Leak Koruması** - WeakMap ile otomatik temizlik
- **Cursor Koruması** - İmleci pozisyonu korunur, metin zıplamaz

### 🎭 İki Çalışma Modu

#### 1. Sadece Noktalama
Minimal müdahale, sadece eksik noktalama işaretlerini ekler:
- Cümle sonuna nokta/soru işareti
- Başta büyük harf yok
- Bağlaç virgülleri yok

#### 2. Noktalama + Düzeltme (Varsayılan)
Tam özellikli düzeltme:
- ✅ İlk harf büyütme
- ✅ Bağlaçlara virgül ekleme (ve, ama, çünkü)
- ✅ Soru tespiti (mi/mı/mu/mü, do/does/can)
- ✅ Akıllı noktalama

## 📦 Kurulum

### Chrome Web Store'dan (Yakında)
Extension yayınlandığında doğrudan Chrome Web Store'dan kurabileceksiniz.

### Geliştirici Modunda
1. Bu repoyu indirin veya klonlayın
2. Chrome'da `chrome://extensions` adresine gidin
3. **Geliştirici modu**'nu açın (sağ üst)
4. **Paketlenmemiş öğe yükle** butonuna tıklayın
5. `AutoPunct` klasörünü seçin

## 🎨 İkonlar

SVG ikonları PNG formatına dönüştürün:

**Online Araçlar:**
- [svgtopng.com](https://svgtopng.com)
- [cloudconvert.com](https://cloudconvert.com/svg-to-png)

**Veya ImageMagick ile:**
```bash
convert icons/icon16.svg icons/icon16.png
convert icons/icon48.svg icons/icon48.png
convert icons/icon128.svg icons/icon128.png
```

## 🚀 Kullanım

### Hızlı Başlangıç
1. Extension ikonuna tıklayın
2. **Aktif** toggle'ını açın
3. Dilinizi seçin (🇹🇷 Türkçe / 🇬🇧 English)
4. Modunuzu seçin
5. Herhangi bir sitede yazmaya başlayın!

### Örnek Düzeltmeler

#### Türkçe
```
Önce: merhaba nasılsın bugün okula gidecek misin
Sonra: Merhaba nasılsın bugün okula gidecek misin?

Önce: ben geldim ve onu gördüm ama o yoktu
Sonra: Ben geldim, ve onu gördüm, ama o yoktu.
```

#### İngilizce
```
Önce: do you like coffee
Sonra: Do you like coffee?

Önce: can we meet tomorrow at five
Sonra: Can we meet tomorrow at five?
```

### Korunan İçerikler
Extension aşağıdaki içerikleri **değiştirmez**:
- ✅ URL'ler: `https://example.com`
- ✅ E-postalar: `user@example.com`
- ✅ Kod: `function()`, `array[0]`
- ✅ Dosya yolları: `C:\Users\`, `/home/user/`
- ✅ Sayılar: `123`, `45.67`

## ⚙️ Ayarlar

### chrome.storage Yapısı
```javascript
{
  enabled: true,           // Extension aktif/pasif
  language: 'tr',          // 'tr' veya 'en'
  mode: 'full',           // 'punctuation' veya 'full'
  correctionCount: 0      // Toplam düzeltme sayısı
}
```

### Varsayılan Ayarlar
- ✅ Extension başlangıçta **aktif**
- ✅ Dil: **Türkçe**
- ✅ Mod: **Noktalama + Düzeltme**

## 🏗️ Teknik Detaylar

### Dosya Yapısı
```
AutoPunct/
├── manifest.json          # Extension manifest (V3)
├── background.js          # Service worker (ayar yönetimi)
├── content.js             # Content script (ana mantık)
├── popup.html             # Popup arayüzü
├── popup.css              # Popup stilleri
├── popup.js               # Popup mantığı
├── icons/                 # Extension ikonları
│   ├── icon16.svg/png
│   ├── icon48.svg/png
│   └── icon128.svg/png
└── README.md
```

### Performans Optimizasyonları
1. **WeakMap Kullanımı** - Otomatik garbage collection
2. **Debounce** - Gereksiz işlemleri önler (800ms)
3. **Duplicate Check** - Aynı metni iki kez işlemez
4. **Skip Patterns** - URL/email gibi içerikleri hızlıca atlar
5. **Passive Event Listeners** - Scroll performansını korur
6. **MutationObserver** - Minimal DOM izleme

### Cursor Pozisyon Koruması
```javascript
// Metin güncellenirken imlecin pozisyonu korunur
const cursorStart = field.selectionStart;
const lengthDiff = newValue.length - oldValue.length;
field.setSelectionRange(cursorStart + lengthDiff, cursorEnd + lengthDiff);
```

## 💡 UX İyileştirme Önerileri

### ✅ Mevcut Güçlü Yönler
1. **Minimal Müdahale** - Varsayılan olarak aktif ancak sessiz çalışır
2. **Visual Feedback** - Düzeltme sayacı ile motivasyon
3. **Hızlı Toggle** - Tek tıkla aç/kapa
4. **Dark Theme** - Göz yormuyor
5. **Güven Veren** - URL/email gibi kritik içeriklere dokunmuyor

### 🎯 Önerilebilecek İyileştirmeler

#### 1. İlk Kullanım Deneyimi
```
✨ Önerilir: İlk açılışta kısa bir onboarding
- "AutoPunct aktif! Yazmaya başlayın, biz düzeltelim."
- 3 saniye sonra kaybolsun
```

#### 2. Görsel Geri Bildirim
```
💡 Önerilir: Düzeltme yapıldığında hafif animasyon
- Input kenarlığı 200ms yeşil yanıp sönsün
- Kullanıcı farkında olsun ama rahatsız etmesin
```

#### 3. Undo Özelliği
```
⌨️ Önerilir: Ctrl+Z ile düzeltmeyi geri al
- Son 5 düzeltme history'de tutulsun
- Kullanıcı yanlışlıkla düzeltileni geri alabilsin
```

#### 4. Whitelist/Blacklist
```
🎛️ Önerilir: Site bazlı kontrol
- "Bu sitede çalışmasın" butonu
- Hassas siteler için (banking, coding platforms)
```

#### 5. Klavye Kısayolu
```
⚡ Önerilir: Alt+Shift+P ile toggle
- Hızlı aç/kapa için
- Power user'lar için
```

#### 6. Düzeltme Önizleme
```
👁️ Önerilir: Düzeltme öncesi onay (opsiyonel)
- Ayarlarda "Manuel onay iste" seçeneği
- Yavaş ama kontrollü deneyim
```

## 🐛 Bilinen Sınırlamalar

1. **Rich Text Editors** - Medium, Notion gibi editörlerde çalışmayabilir
2. **Dil Algılama** - Karma dil metinlerde hata yapabilir
3. **Özel Karakterler** - Emoji ve özel karakterler sorun çıkarabilir
4. **Performance** - Çok uzun metinlerde (>5000 karakter) yavaşlayabilir

## 🔮 Gelecek Özellikler

- [ ] İngilizce ve Türkçe otomatik dil algılama
- [ ] Özel kural tanımlama
- [ ] Klavye kısayolu desteği
- [ ] Whitelist/blacklist sistemi
- [ ] Undo/redo history
- [ ] Düzeltme istatistikleri ve grafik
- [ ] Farklı yazım stilleri (formal/informal)
- [ ] Rich text editor desteği

## 🤝 Katkıda Bulunma

Pull request'ler kabul edilir. Büyük değişiklikler için önce issue açıp tartışalım.

## 📄 Lisans

MIT License - Özgürce kullanabilir ve değiştirebilirsiniz.

## 🙏 Teşekkürler

AutoPunct'ı kullandığınız için teşekkürler! Geri bildirim ve önerileriniz için issue açabilirsiniz.

---

**Made with ❤️ for better writing**
