# 💎 Takı Dükkanı Yönetim Sistemi

Takı ve kuyumculuk işletmeleri için geliştirilmiş, kurulum veya sunucu gerektirmeyen, tarayıcı tabanlı **Müşteri, Satış ve Kâr Analizi** uygulaması.

Tamamen **Vanilla JavaScript (ES6+)**, **HTML5** ve **CSS3** kullanılarak geliştirilmiş olup verileri yerel olarak tarayıcı hafızasında (`localStorage`) saklar.

---

## ✨ Özellikler

* **👤 Müşteri Yönetimi (CRM):**
  * Otomatik benzersiz ID üretimi (Örn: `MUST-4821`).
  * İsteğe bağlı açılıp kapanabilen (Accordion) müşteri kayıt ve liste alanı.
  * Kademeli silme (*Cascading Delete*): Bir müşteri silindiğinde, veri bütünlüğünü korumak için ona bağlı satış kayıtları da otomatik olarak temizlenir.

* **🛒 Gelişmiş Satış & Tamirat Modülü:**
  * Kayıtlı müşteriye özel veya **opsiyonel (Perakende)** satış desteği.
  * Kategori bazlı ürün kaydı (`Kolye`, `Bileklik`, `Küpe`, `Yüzük`, `Zincir Erkek`, `Bileklik Erkek`).
  * **Tamirat Modu:** Kategori olarak *Tamirat* seçildiğinde müşteri, motif, gramaj ve maliyet alanları otomatik gizlenir; yalnızca tamirat ücreti girilir ve tutar doğrudan net kâra eklenir.
  * Anlık kâr hesaplama (`Satış Fiyatı - Maliyet`).

* **📊 Kâr Analizi ve Görselleştirme:**
  * **Chart.js** entegrasyonu ile kategori bazlı net kâr sütun grafiği.
  * Toplam Ciro, Toplam Maliyet ve Net Kâr özet kartları.
  * Tema değişikliklerine otomatik uyum sağlayan dinamik grafik renkleri.

* **🎨 Kullanıcı Deneyimi (UX) ve Arayüz:**
  * **Karanlık / Aydınlık Mod:** CSS değişkenleri (`:root`) ile dinamik tema geçişi ve tercihin hafızada saklanması.
  * **Özel Silme Onay Modalı:** Yanlışlıkla veri silinmesini önleyen özel pop-up arayüzü.
  * Mobil ve masaüstü cihazlarla tam uyumlu (*Responsive*) tasarım.

---

## 🛠️ Kullanılan Teknolojiler

* **HTML5** – Semantik sayfa yapısı ve form doğrulama
* **CSS3** – Flexbox, CSS değişkenleri (Dark/Light mode), Responsive tasarım
* **JavaScript (ES6+)** – DOM manipülasyonu, ilişkisel veri yönetimi, `localStorage`
* **Chart.js** – İnteraktif veri görselleştirme

---

## 📁 Proje Yapısı

```text
taki-dukkani/
├── index.html   # Uygulama iskeleti, formlar ve modal yapısı
├── style.css    # Tema değişkenleri, layout ve responsive stiller
└── app.js       # Müşteri, satış, analiz ve localStorage mantığı