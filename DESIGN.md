# CTSEG — Tasarım Sistemi ve Uygulama Rehberi

> 31 Aralık 2026 · `teyfikgokdemir/ctseg` deposunun **main** kaynaklarına dayanır. CTSEG için özgün tasarım kurallarıdır; yayın, fiyat, ürün tedarik taahhüdü veya hukuki onay değildir. Önce mevcut onaylı siteyi koru, sonra yalnız yetki verilen tasarım değişikliğini yap.

## 1. Marka ve ticaret modeli

CTSEG Türkiye merkezli, iki yönlü uluslararası B2B ticaret ve stratejik tedarik organizasyonudur. Alıcı, üretici ve tedarikçileri talebe dayalı ticari koordinasyon, üretici doğrulama, RFQ/teklif karşılaştırma ve pazara giriş yaklaşımıyla buluşturur. Üretim veya alım ülkesi yalnız Türkiye olmak zorunda değildir. Site **e-ticaret mağazası veya stok kataloğu değildir**; perakende sepeti, checkout ve ödeme düğmesi yerine **ticari talep / ürün kriteri / teklif hazırlığı** vardır.

Görsel kimlik: kurumsal sıcak kâğıt, kömür/olive renkli endüstri ve ticaret fotoğraf alanları, ölçülü asit yeşili vurgu; güvenilir ve editoryal, düzenli teknik bilgi. QCT Commerce, QCTONE, QCT Studio ve YZB'den farklıdır. Logo/renk/iş modeli başka siteye taşınmaz. Marka logosu mevcut SVG'den alınır.

## 2. Renkler ve tipografi (kaynak temelli)

`src/styles/site.css` ilk koyu temanın yanında daha sonra gelen sıcak editoryal renkleri ve bileşen bazında koyu ticaret panelleri/lime geçersiz kılmalarını içerir. CSS değiştirirken son uygulanan seçici ve bileşen stillerini kontrol et. Eski ilk `:root` değerini bugünkü site paleti sanma.

| Rol | Mevcut kaynak değerleri |
|---|---|
| Açık kâğıt / `--bg`, `--surface`, `--paper` | `#f2efe7` |
| Açık ikincil yüzey / `--surface-soft` | `#e8e3d8` |
| Koyu zemin / `--bg-deep` | `#272923`; kartlarda `#151814`, nav menülerinde `#0f100e` ailesi |
| Açık yüzey metni / `--text` | `#22231f`, muted `#575952` |
| Kenarlar / `--line`, `--line-strong` | `#d3cec1`, `#aaa598` |
| Editoryal pigment (TR) | `#8f452e`, `#7c3e2b`, `#e5a17b` |
| Olive | `#747a5c` |
| Trade/nav güçlü vurgu, RFQ/hover/focus | `#c4f000` koyu yüzeyde; açık yüzeyde koyu okunabilir yeşil (`#7e9a00` mevcut) |
| Koyu yüzey metni | `#f4f1ea`, `#dcd7cb` |
| WhatsApp | Orijinal `#25D366` |

- Kaynak bazı locale'lerde editoryal pigment ve wash değerlerini ayrı tanımlar (EN altın, DE taş, IT zeytin, FA mor, RU mavi). Yeni dil başına rastgele tema üretme ve lime nav/CTA kontrastını bozma; mevcut `data-locale` / direction kurallarına uy.
- Gövde: self-hosted DM Sans Latin-ext variable 400–800 ve sistem sans-serif yedekleri; editoryal başlıklar Source Serif 4 Latin-ext 400–700/Georgia. TR ve diğer dillerde mevcut özel heading kuralları; ana TR hero ayrı tipografi/ölçek uygulamasına sahip. Vietnamca mevcut Segoe UI/Arial font fallback ve synthesis kapalı; Çince, Arapça ve Farsça doğal karakter kapsama ile gösterim.
- Kısa başlık ve alt metni yeri uygunsa tek satır, merkezi ve dengeli; CTSEG'in **onaylı masaüstü TR hero kompozisyonu ayrı, aynen korunacak**. Dar alanda anlamlı kırılım ve `text-wrap:balance`; yapay kesme, tüm dillerde zorunlu tek satır, okunamaz font küçültme veya karakterin kırpılması yok. Geniş TR masaüstünde lead 1720 px+ için tek satır kaynak override'ı bulunur; mobil için zorlanmaz.

## 3. Ana sayfa, site mimarisi ve navigasyon

- Ana kaynak `src/components/PageContent.astro`; home `homepage-trade-hero`, `homepage-hero-stage`, `ctseg-home-claim`. Onaylı `/images/ctseg-global-trade-hero-new.webp` 1400×536 ana kompozisyonu ve responsive türevlerini koru. Fotoğraf/overlay, safe-area ve CTA maskelemesi değişmeden, bir kaydırma içinde anlamlı içerik ve iki ayrı ticari niyet. Masaüstü tam geniş fotoğrafli sahnede metin yerleşimi kaynağa sadık; mobil fotoğraf + okunabilir metin/CTA doğal akış.
- Ana girişten çift yönlü ticari yol: `buyer_request` (alıcı/ürün veya tedarik talebi), `supplier_market_entry` (üretici/ihracat/pazara giriş). Uygunsa dış ticaret masası `external_trade_desk`. Gateway kartları aynı iş niyetlerini tekrarlayan tutarlı kısa aksiyonlar; ticari niyeti rastgele değiştirme. 
- Ana sayfa 8 sektörlük B2B portföyü: küresel tedarik çözümleri, doğal yağlar/kozmetik hammaddeleri, gıda ve tarımsal ürünler, kuruyemiş/tohum/kuru meyve, hayvan yemi, endüstriyel ürünler, ambalaj ve üretim girdileri, tekstil. Gerçek kategori başlığı ve RFQ linkini ilgili veri kaynağından kullan. Bölümlerde doğal yağlar ayrı vurgulanır; kuruyemiş sayısını/önceliğini kullanıcı talebi olmadan büyütme. Bu 8 portföy kartı, ayrı `global-sourcing.ts` içindeki 7 sektör ve 7 yetenek taksonomisiyle karıştırılmaz.
- Küresel ticaret, sektörler, ticaret portföyü, ticaret içgörüleri, şirket; resmi `SiteHeader.astro` navigasyon sırası, açılır menüler, yerelleştirilmiş etiketler ve CTA. Premium tek SVG header logosu (kaynak 200–270 px, ≤1050 px 180 px, ≤500 px 158 px). Yeni logo/çift slogan ekleme.
- Masaüstü >1050 px: koyu navigasyon, beyaz kompakt menü yazısı, lime aktif/hover, çözümler paneli 420 px kaynak eni, 22 px radius, ince lime border, ölçülü shadow ve rahat 54 px satırlar. Aktif/aria-expanded durumları ve klavye ile açma/kapatma; dış tıklama, Escape ve odak korunur.
- ≤1050 px: koyu mobil panel/accordion (16 px radius), dil seçimi 3 kolon, minimum 44 px tıklama alanı, aktif kategori/locale lime; menüde scroll kapanı ve yatay taşma yok. Farsça için kendi portal/backdrop ve RTL davranışı ayrıca kaynakta korunur; masaüstü ve mobil dil menüsü erişilebilir.
- Footer'da şirket tanımı, doğru lokal navigasyon/kurumsal bilgiler ve yasal bağlantılar korunur; yeni ofis, fiziksel depo, üretim tesisi veya farklı marka iletişimleri eklenmez.

## 4. Bileşenler ve görsel sistem

- Ticari portal kartları: gerçek mevcut konsept fotoğrafı 16:10 oran, (kaynak `b2b-sector-grid`: 4 kolon / <1180 px 2 kolon / <640 px 1 kolon), koyu `#151814` kart gövdesi, açık yazı, lime keşfet ve ayrı RFQ linki, 16 px radius; iki ayrı eylemi tek tıklanabilir yüzey/hitbox ile örtme. Masaüstünde kart yükseklikleri dengeli, yersiz uzun metin yok. Fotoğraf kırpılması görselin kritik nesnesini kesmemeli.
- Katalog: açık editoryal `catalogue-section`, kategori nav pill, gerçek ürün/variety kartları ve ayrı RFQ CTA; 3 kolon, ≤960 px 2 ve ≤640 px 1. Basit kategori seçimi arama ve kullanıcı ihtiyacına göre teklif isteğini kolaylaştırır. Görselde fiyat/ticari stok, sahte checkout, sepet veya adet satışı yok.
- Ticaret içgörüleri: editoryal düzen; ana yazı koyu panel, liste kartları açık yüzey; özet, gerçek kaynak ve tarih, ilgili ticari içerik ve doğru talep bağlantısı. SEO için makaleyi renkli duyurulara bölme, sahte yorum, sahte okuma istatistiği ekleme.
- Alt bölüm başlıkları genellikle merkezi, 01/02 gibi dekoratif sayıları kaldır; ancak kullanıcıya anlamlı mevcut teknik kategori sayısı, sürecin adımı veya bilgi mimarisi indexi doğrulanmış ve gerekli ise korunur. Semantik heading, gerçek listeler ve anlamlı bağlam. Önerilen tipografik ritim gövde 14–16 px, section başlıkları kaynak clamp değerleri; tüm bölümlere aynı ölçüyü dayatma.
- Fotoğraflar: yerel WebP, gerekli responsive srcset, `loading=lazy` altyapısı, hero `fetchpriority=high` ve doğal oran sabit. `src/lib/responsive-images.ts`: hero 640/768/960/1280/1400 genişlikleri, ürün 360/540/720/768/960, feature 640/768/960/1280/1536. Generate manifest/cache sürümünü, intrinsic width/height ve alt metnini koru.
- Fotoğraf, ticari sektörü canlandıran **temsili** sahnedir; stok, fabrika, üretici mülkiyeti veya gerçek işlem kanıtı değildir. Görsel provenance `docs/global-sourcing-assets.json` korunur. Mevcut test ziyaretçiye AI provenance banner'ı eklemeyi yasaklıyor; bu, yanıltıcı gerçek tesis/parti iddiasına izin vermez. Fotoğraf kullanımı ve metin doğruluğu ayrı teyit.
- Premium 3D/animasyon yalnız uygun sahnede ve performansı kanıtlandığında; dönüp sallanan kart, zorla kaydırma veya ağır kütüphane yok. Ticari içerik önce gelir, arka plan okunabilirliği ve reduced-motion. Mevcut trade marquee/video bağımlılıklarını ve autoplay tercih kontrollerini bozma; tab görünmezken video durması ve reduced motion altında oynatmama.

## 5. Teklif, iletişim, veri doğruluğu

- CTSEG üreticilerle çalışan ticari koordinatör; aracı/üretici rolleri açıkça ayrılır. Alıcı ve üretici niyeti, ürün/ülke/miktar ve teknik beklenti üzerinden doğru RFQ yoluna götürülür. `CommercialRequestForm.astro` veri ve locale dağıtımı, `contact-experience.ts` resmi iletişim linki/mesajı ana kaynak. Query parametresinden serbest form metni değil yalnızca izinli katalog ürün kimliği; iki niyetin karşılıklı bilgileri karıştırılmaz. 
- Üreticinin menşei, tesis, ihracatçı kimliği, üretim kapasitesi, ürün belgeleri ve ödeme altyapısı teyit edilmeden resmi üretici/distribütör/partner gibi sunma. Üretici/marka logo, katalog ve fotoğraf için izin; tahmini miktar/ambalaj/fiyat/INCOTERMS değerlerini kesin teklif veya sipariş taahhüdü yapma. YZB, Hoy ve kişisel kontak bilgileri CTSEG satış politikasına karıştırılmaz.
- Vietnam ve Güney Kore araştırma pazarıdır; tesis, yerel ofis veya tedarikçi ağı kurulmuş gibi gösterilmez. B2B ürün portföyü, ülke, ürün özelliği ve fiyat kaynağı güncel teyit ister; menşe ve sertifika ürün/parti bazında olmalıdır. Yasaklanmış veya daha önce webden kaldırılan ürün/ülke kategorisini izinsiz geri ekleme.
- Teklif formunda aydınlatma, güvenli validasyon, spam doğrulama ve hata/success sınırı korunur. Yalnız güvenilir sunucu kabulü gerçek talep sayılır; WhatsApp ve e-posta bağlantısı bir talep hazırlığı/iletişim seçeneğidir. Kullanıcı form girmeden yükleme veya Telegram/WeChat gibi doğrulanmamış hedef ekleme. Ürün veya ülke belirsizken derin tedarik başlatılmaz.
- Resmi CTA ve iletişim adresi/hatları mevcut kaynaklardan gelir. **Kullanıcı genel tercihi** WhatsApp solda, yukarı sağda, orijinal sosyal renk; CTSEG'in incelenen `FloatingActions.astro` bileşeni şu anda sağ uç (RTL'de inline-end) dikey stack ve scroll'da 180 px sonrası/yaklaşık 2 sn sonra kaybolan yukarı düğmesi kullanıyor. Bu farkı tasarım işi dışında düzeltme; değişiklik ayrı onayla, cookie/safe-area/RTL testlerinden sonra. Orijinal WhatsApp yeşilini koru.
- Cookie reddet, tercihler, klavye ve erişim kontrollerini erişilebilir bırak. Analitik yalnız ilgili açık onaylarla: design işi GA4, Clarity, Umami, Yandex, yeni event ya da API anahtarları değiştirme yetkisi değildir; banner'a görünüm değişikliği bile ayrı hukuk/davranış testi ve kullanıcı onayı ister.
- Gerçek ticari koşullar, belgeler, fiyat, MOQ, stok, gizli anahtar, müşteri kimliği ya da ödeme bilgisi uydurulmaz ve tasarım belgelerine konmaz. Site bilgileri hukuki ve finansal tavsiye değildir.

## 6. Dil, SEO/GEO/AEO, veri doğrulama

- `src/data/locales.ts` ve `hebrew-hub-status.mjs` tek kaynak: **şu an 12 aktif dil** TR/EN/DE/IT/FA/RU/ZH/VI/UK/RO/BG/AR. HE kaydı var ama `hebrewHubSuspended=true`; gizli/dil seçicisinde görünmez ve mevcut destinasyon EN. README'deki eski 13 ifadesi flag'den sonra güncel sayı değildir. Kullanıcı istemeden HE/başka dilleri ekleme veya canlandırma. FA/AR RTL, doğru `dir`, karakter ve doğal sıra; TR ana sayfa kök; diğer mevcut localizedPath/globalPath kuralları korunur.
- Tüm mevcut TR ve global dil rota ağacı, localized metadata, anlamlı metin, locale eşdeğer canonical/hreflang, x-default ve mutlak OpenGraph URL ile doğal arama. Ana portföy, endüstriler, çözümler, ticaret içgörüleri, şirket, ilgili RFQ linkleri; sahte schema, fiyat, ürün mevcudu, finansal garanti, üretici/logo yetki iddiası yok. Tek H1, semantik yapılı rehber, SSS yalnız gerçek görünür içerik üzerine.
- `global-sourcing.ts`: 7 global sektör (industrial, textiles, beauty, agriculture, construction, packaging, food), 7 hizmet alanı (import-sourcing, export-development, buyer-supplier-matching, oem-odm, private-label, distributor-discovery, industrial-procurement). 8 home sektöründen farklı veri modeli. Ürün portföyü gerçek kaynak `site.ts`, `portfolio-sectors.ts` ve explicit locale copy; yeni fake ürün/kategori yok.
- Migration kararları (39 overview redirect, 349 kaldırılan cam URL'si) README ve `docs/migrations/` kaynaklı. Eski URL canlandırma, tüm 410'u generic home'a çevirme, indexing/IndexNow gönderimi yapma; yalnız yetkili SEO/yayın işlemi olarak değerlendir. Sitemap/llms/AI katalogta canonical kaynaklar, veri doğruluğu, robots/410/locale noindex ve başlıklar eşlenir. 
- Sayfa hızına katkı: semantik statik Astro, responsive görsel ve local font; hero preload ve CLS koruma; otomatik dış script ve ücretli animasyon lib yok. CSP/permissions/referrer/HTTPS ayarlarını değişmeden bırak.

### Yayın öncesi kabul kontrolü

1. Onaylı ana TR hero, footer, tema, navigasyon korunuyor mu? 320/390/430 px mobil, 768 tablet, 1024 (menü kırılımı yakın), 1280/1440/1720 masaüstü; yatay taşma yok, cookie banner açıkken CTA ve dil menüsü kullanılabilir, focus ve reduced motion çalışıyor.
2. 12 aktif locale ve FA/AR RTL; özellikle VI karakter render, ZH doğal satır kırılımı, RU/UK/RO/BG uzun başlık, menü paneli ve yerelleştirilmiş RFQ/ürün seçimi. 8 ana sektör sırası, doğal yağlar özelliği ve 7×7 ayrı global model; gerçek URL/anchor ve tüm locale eşleri. HE pasif kalır.
3. `npm ci`, `npm run validate` (build, site, SEO, form, image, locale, responsive, parity); `npm run check:global`, `npm run check:migration`, `npm run check:analytics`, gerekirse `npm run check:performance` ve `npm run lighthouse:mobile`. Test koşullarının bağımsız raporu; formda sadece synthetic/yerel test, canlı talep, ödeme veya gerçek müşteri verisi yok.
4. Canlıya alma yalnız ayrı yetkilendirme ve rollback planıyla; repo main, PR/commit, DNS ve Pages yayın, harici veri işleme, ücret ve müşteri iletişimi başka bir tasarım talebinden otomatik çıkarılmaz.

## 7. Kaynak izi (main blob SHA, 31 Aralık 2026)

| Kaynak | Blob SHA |
|---|---|
| [site.css](https://github.com/teyfikgokdemir/ctseg/blob/main/src/styles/site.css) | `9afcba6dc5749c81112b8665041da0978adfb722` |
| [BaseLayout.astro](https://github.com/teyfikgokdemir/ctseg/blob/main/src/layouts/BaseLayout.astro) | `3b67ae873405ae78fa105abb3090448606cd6019` |
| [PageContent.astro](https://github.com/teyfikgokdemir/ctseg/blob/main/src/components/PageContent.astro) | `d5217b73878dcedfd6dd95c035da1dceb40b6c7b` |
| [SiteHeader.astro](https://github.com/teyfikgokdemir/ctseg/blob/main/src/components/SiteHeader.astro) | `aafaeb99c060013482a31cade24f42dff1805e84` |
| [SiteFooter.astro](https://github.com/teyfikgokdemir/ctseg/blob/main/src/components/SiteFooter.astro) | `6bdba8526eb222f22fce4546a2536c5f437dd2f1` |
| [FloatingActions.astro](https://github.com/teyfikgokdemir/ctseg/blob/main/src/components/FloatingActions.astro) | `5305503d3fd646d0b02d2716e09c3fab338e6697` |
| [GlobalSourcing.astro](https://github.com/teyfikgokdemir/ctseg/blob/main/src/components/GlobalSourcing.astro) | `cc5f648fdd11be77d88e9021459671201892dfb0` |
| [CommercialRequestForm.astro](https://github.com/teyfikgokdemir/ctseg/blob/main/src/components/CommercialRequestForm.astro) | `68c68cf4b2d53c4c6250e6725742a4cb13d5ce3d` |
| [contact-experience.ts](https://github.com/teyfikgokdemir/ctseg/blob/main/src/data/contact-experience.ts) | `921f9fc5bf098bd32094c81051b2e7ad22b55e6f` |
| [locales.ts](https://github.com/teyfikgokdemir/ctseg/blob/main/src/data/locales.ts) | `c995d93d2dea370677cca63239545fdaa29aa197` |
| [hebrew-hub-status.mjs](https://github.com/teyfikgokdemir/ctseg/blob/main/src/data/hebrew-hub-status.mjs) | `b0958c24bcf76add1ecdb586214942102e4b7fc3` |
| [global-sourcing.ts](https://github.com/teyfikgokdemir/ctseg/blob/main/src/data/global-sourcing.ts) | `bf7ada5b7b56ab9451a33b8691ac4ee020d41554` |
| [site.ts](https://github.com/teyfikgokdemir/ctseg/blob/main/src/data/site.ts) | `9ab75c218ff08ccea002304e61f3bf9aa845c926` |
| [responsive-images.ts](https://github.com/teyfikgokdemir/ctseg/blob/main/src/lib/responsive-images.ts) | `227cb8836cf1f51702216dc56f286f414a6887db` |
| [global-sourcing-assets.json](https://github.com/teyfikgokdemir/ctseg/blob/main/docs/global-sourcing-assets.json) | `c515d4171e7264d90366c075cc2ce2b432ea6f51` |
| [astro.config.mjs](https://github.com/teyfikgokdemir/ctseg/blob/main/astro.config.mjs) | `2ae2201fa7b7a53d22540a0a6f6f4beb095defb9` |
| [check-homepage-parity.mjs](https://github.com/teyfikgokdemir/ctseg/blob/main/scripts/check-homepage-parity.mjs) | `a3b6013a941ea5ee9f24f0f5f695c83a3afdf04c` |
| [check-locale-contract.mjs](https://github.com/teyfikgokdemir/ctseg/blob/main/scripts/check-locale-contract.mjs) | `96177da445dd21d05832fdc36272f483acc6f58d` |
| [README.md](https://github.com/teyfikgokdemir/ctseg/blob/main/README.md) | `a49fdd36bdaa3f138cc44b674fca734267ee493c` |

Bu rehber hazırlanırken main kaynakları salt okunur kullanıldı; uygulama, locale durumu, form/analytics veya canlı yayın değiştirilmedi.
