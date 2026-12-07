# Köşk Düğün Salonu · Yayın öncesi analiz raporu

**Denetim:** 7 Aralık 2026 · Polatlı, Ankara  
**İncelenen sürüm:** Çalışma ağacındaki güncel sürüm, `localhost:3000` ve aynı ağaçtan alınan Next.js üretim çıktısı.

## Yapılamayanlar ve Nedenleri

- **Canlı yayın ve sıralama.** `koskdugunsalonu.com` ve görünen GitHub Pages adresi web denetimi aracında yanıtlanamadı. Terminalden yerel HTTP ve DNS sorgusu bu ortamda çalışmadı, tarayıcı üzerinden localhost erişimi çalıştı. Ayrı tarayıcı denemesinde ana alan adı bu ağdan DNS çözümleme hatası verdi. Canlı DNS yapılandırması, sertifika, HTTP/2–3, yönlendirmeler, cache ve Google dizin durumu doğrulanamadı. Polatlı konumundan Google Haritalar sırası, GBP sahipliği, GSC/GA4 ve gerçek talep verileri doğrulanamadı. Web aramasında gözlenen rakip sonuçlar Polatlı cihazından alınmış sıra ölçümü değildir.
- **Lighthouse ve saha verisi.** Kurulu Lighthouse/Playwright/Puppeteer CLI bulunmadı. Mevcut tarayıcı arayüzünde Lighthouse veya CPU/yavaş 4G profili çalıştırılmadı. Performance, Accessibility, Best Practices, SEO skorları, p75 LCP/INP/CLS, ilk ziyaret ağ transferi ve render-blocking süreleri ölçülmedi. Aşağıdaki paket boyutları üretim derlemesinden, olgunluk puanları uzman değerlendirmesinden geliyor.
- **Form ve güvenlik.** Başvuru gönderilmedi, gerçek kayıtlar okunmadı, yönetim veya e-posta sağlayıcısına erişilmedi. Form seçimi ve boş alan davranışı tarayıcıda incelendi. Kurgusal ad ve telefonla tarih seçilip üçüncü adımın özeti görüldü. Gönderim düğmesine basılmadı. `npm audit` kayıt sunucusuna DNS erişimi sağlayamadı. Bağımlılık bazında güncel audit sonucu ve canlı teslimat doğrulanamadı.
- **Görsel ve erişilebilirlik kapsamı.** 16 ekran × 5 genişlikte DOM ve taşma kontrolü yapıldı. Kritik ekranlardan tarayıcı görüntüsü alındı ve incelendi. Rapordaki dosya bağlantıları mevcut proje ekran görsellerine gider. Diğer satırlarda tarihli ekran gözlemi kullanıldı. Tam WCAG 2.1 AA sertifikasyonu, tüm kontrast renk çiftleri, ekran okuyucu matrisi ve her gecikmeli görselin ağ isteği ayrı ayrı doğrulanmadı.

## 1. Yönetici Özeti

**Genel olgunluk 71/100.** Arayüzün krem ve koyu tonları, serif tipografisi ve gerçek salon fotoğrafları ayırt edici. Düğün sayfası, etkinlik sayfaları ve taranabilir içerik yayına hazırlanmış. Başvuruların korunması, güvenilir teslimat ve tek canlı adres yayına çıkmadan önce çözülmeli.

| Alan | Puan | Ölçüt ve gerekçe |
|---|---:|---|
| SEO | 72 | Statik HTML, benzersiz metadata, altı hedef URL. Canlı dizin ve işletme profili yönetimi teyitsiz. |
| Tasarım | 78 | Marka dili ve güçlü galeri. Ana sayfa ile Salon’un ilk ekranında mekân görseli geride. |
| Mobil | 82 | Test edilen ekranlarda sayfa taşması yok. Şerit okunabilir, modal kapanıyor. Sabit düğmeler ve dar ekran etkileşimleri daha geniş test istiyor. |
| Performans | 67 | Paylaşılan ilk JS 87,7 kB. Lighthouse/saha değeri yok ve statik yayın görsel optimizasyonunu kapatıyor. |
| İçerik | 70 | Altı hizmet sayfası ve yemekli düğün bölümü mevcut. Referans kanıtı, takım bilgisi ve yerel içerik ince kalıyor. |
| Dönüşüm | 56 | Güçlü iletişim seçenekleri ve çalışan form ön seçimi var. Canlı kayıt ve teslimat güvence altında değil. |

Puanlar 0–100 gözlemsel değerlendirmedir. Genel puan, SEO %25 ve diğer beş alanın her biri %15 ağırlıkla hesaplanır ve en yakın tam sayıya yuvarlanır. Site sahibi hesabındaki doğrulanmamış metrikler ön koşul olarak puanlanmadı.

### En kritik 10 bulgu

| Öncelik ve bulgu | Kanıt | Etki ve öneri | Efor · kabul kriteri |
|---|---|---|---|
| Kritik · Başvuru kayıtlarına erişim sınırı | [Form API](../app/api/contact/route.ts#L184), [yerel kayıt](../lib/submissions.ts#L4). Kod incelemesinde listeleme dalında yetki denetimi görülmedi. | Kişisel veri riski. Herkese açık API’den kayıt listelemeyi çıkar. Yönetim gerekiyorsa yetkili, ayrı bir arayüz kur. | M · Yetkisiz istek hiçbir kayıt veya kişisel alan alamaz. Yetkili erişim kayda alınır. |
| Kritik · Form yanlış başarı gösterebilir | [API sonuçları](../app/api/contact/route.ts#L341), [form istemcisi](../components/BookingForm.tsx#L419). Tarayıcı gönderim öncesine kadar doğrulandı, sonuç davranışı koddan görüldü. | Talep kaybolabilir. Başarı ancak kalıcı kayıt sonrası gösterilsin. Bildirim durumu ayrı izlenip başarısız teslimat tekrar denensin. | M · Depolama hatası kullanıcıya anlaşılır hata verir. E-posta hatasında kayıt korunur ve işletmeye uyarı gider. |
| Kritik · Üretim adresi ve sunucu modeli | [Next ayarları](../next.config.js#L7), [Pages iş akışı](../.github/workflows/deploy.yml#L28). Canlı adres denetimde erişilemedi. | Google ve ziyaretçi üretim sayfalarına ulaşabilmeli. HTTPS ve Next.js sunucu işlevlerini destekleyen tek ana dağıtım kullan. | M · Ana alan adı 200, varyantlar tek 301/308 adımı, API ve optimize görseller üretimde çalışır. |
| Yüksek · Kalıcı olmayan ve eşzamanlı yazımlara açık JSON kayıt | [Depolama](../lib/submissions.ts#L25) ve [yazım](../lib/submissions.ts#L55). Okuma, liste değişimi ve yeniden yazım ayrı adımlar. | Eşzamanlı talep veya dağıtımda kayıt kaybı olabilir. Kalıcı depolama, tekrar gönderim anahtarı ve yedek kullan. | M · İki eşzamanlı yapay talep ayrı kaydedilir. Tekrar gönderim kopya üretmez. |
| Yüksek · Destek dışı Next.js 14 | [Paket](../package.json#L22), yerelde 14.2.15. Framework’ün 14.x serisi destek dışı listede. | Güvenlik güncellemeleri için desteklenen sürüme kontrollü geçiş planla. | L · Desteklenen sürüm, kilit dosyası denetimi ve temel regresyonlar temiz. [Next.js destek politikası](https://nextjs.org/support-policy) |
| Yüksek · Harita ve dizin adres farklılıkları | [Ortak adres](../lib/venue-details.ts#L1). Yerel link önceki tarayıcı doğrulamasında No: 2/2 açtı. Yandex’te 2C ve 2F kayıtları gözlendi. | Yanlış salon ziyareti ve tutarsız işletme bilgisi. Sahiplik ve pini doğrula, aynı işletmeye ait kayıtları düzelt. | S · İsim, No: 2/2, resmi telefon ve giriş pini teyit edilir. [2C kaydı](https://yandex.com.tr/maps/org/polatli_kosk_dugun_salonu/171036657421/) · [2F kaydı](https://yandex.com.tr/maps/org/kosk_dugun_salonu/144057858779/) |
| Yüksek · Form aydınlatması sınırlı | [Formun son adımı](../components/BookingForm.tsx#L1196), [saklanan alanlar](../lib/submissions.ts#L4). Ekranda kısa amaç metni var. | Kişisel veri akışı şeffaf olmalı. Veri sorumlusu onayıyla aydınlatma metnini ve saklama süresini belirle, formdan erişilebilir kıl. | M · İlk işlem öncesi aydınlatma erişilebilir. Saklama ve silme akışı belgeli. [KVKK aydınlatma yükümlülüğü](https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-) |
| Yüksek · Asıl mekân ana sayfa ilk ekranda görünmüyor | [Hero](../components/CinematicHero.tsx#L43), mobil ilk ekran gözlemi. Mekân fotoğrafı salon turunda başlıyor. | İlk izlenimde kapasiteyi görsel olarak kanıtla. Dekoru azaltıp gerçek panorama veya salon turunun başlangıcını ilk ekrana yaklaştır. | M · 390 px’de salon fotoğrafı ve ana CTA ilk ekranda görülür. |
| Yüksek · Gerçek talep ölçümü yok | [Form](../components/BookingForm.tsx#L395), [global yerleşim](../app/layout.tsx#L185). Kod taramasında GA4/GTM uygulaması bulunmadı. | Trafik ile talep arasındaki ilişki ölçülemiyor. Telefon/WhatsApp tıklamaları ve kalıcı form kaydını ayrı ölç. | M · Testte her olay yalnızca bir kez kaydolur, analitik kişisel veri taşımaz. |
| Orta · Referans sayfası sınırlı | [Referans ekranı](../app/referanslar/ReferanslarClient.tsx#L6), [yorum bağlantısı](../components/GoogleReviewsWidget.tsx#L4). Görünen içerik Haritalar bağlantısı ve teklif çağrısı. | Ziyaretçi sayfada gerçek etkinlik kanıtı göremiyor. Yayın izinli iki veya üç etkinlik özeti ve ilgili fotoğraf sun. | M · İki farklı davet türü, onaylı görseller ve onaylı kaynaklarla yayımlanır. |

**Hızlı kazanımlar:** Tek canlı URL’yi yazılı teyit et, Google profilindeki adres ve pini kontrol et, form başarısı için test senaryolarını tanımla.

## 2. Mevcut Durum Envanteri

**Yığın.** Next.js App Router 14.2.15, React 18, TypeScript, CSS Modules, Tailwind/PostCSS, Lucide, GSAP ve `next/font`. SSG içerik sayfaları ile dinamik contact ve OG işlemleri aynı projede. SQL/hosted veri deposu veya otomatik E2E komutu paket tanımında bulunmadı. [Paket](../package.json) · [Next ayarları](../next.config.js) · [Küresel stiller](../app/globals.css)

**Veri ve medya.** Salon adresi ve olanak metinleri `lib/venue-details.ts` içinde. Etkinlik metni, fotoğrafları ve slug bilgisi `lib/landing-pages` altında. İletişim API’si JSON dosyası, sağlayıcı seçimi ve spam denetimini kullanıyor. Örnek ortam değişkenleri `.env.example` içinde. E-posta için Resend, SendGrid ve SMTP seçenekleri var, canlı sağlayıcı doğrulanmadı. Görseller `public/images` altında yaklaşık 11 MB. Bu değer depo büyüklüğüdür, tek sayfanın transferi değildir. Yerel başvuru JSON’u Git’te izleniyor, içinde gerçek kayıt olup olmadığı incelenmedi. [Ortak bilgiler](../lib/venue-details.ts) · [E-posta kodu](../lib/email.ts) · [Depolama](../lib/submissions.ts)

| Route | Amaç | Durum |
|---|---|---|
| / | Marka, salon, hızlı teklif | Hazır · ilk ekran geliştirilebilir |
| /salon | Mimari ve olanaklar | Hazır |
| /galeri | Polaroid, ızgara, görsel penceresi | Hazır |
| /hizmetler | Altı davet türü ve teklif | Hazır |
| /rehber | Yerel planlama içeriği | Hazır · editoryal iyileştirme |
| /hakkimizda | Marka ve salon hikâyesi | Hazır · ekip ve doğrulanabilir kanıt eksik |
| /sss | Rezervasyon ve olanak soruları | Hazır |
| /referanslar | Yorumlar ve güven | Eksik · Haritalar yönlendirmesi ağırlıklı |
| /iletisim | Telefon, WhatsApp, konum, form | Ekran hazır · canlı teslimat eksik |
| /polatli-dugun-salonu | Ana ticari SEO hedefi | Hazır |
| /polatli-kina-gecesi-salonu | Kına arama trafiği | Hazır · özgün kanıt artırılabilir |
| /polatli-nisan-soz-salonu | Nişan ve söz trafiği | Hazır · özgün kanıt artırılabilir |
| /polatli-sunnet-dugunu-salonu | Sünnet düğünü trafiği | Hazır · özgün kanıt artırılabilir |
| /polatli-mezuniyet-balosu-mekani | Okul ve mezuniyet talepleri | Hazır · özgün kanıt artırılabilir |
| /polatli-kurumsal-davet-salonu | Gala, toplantı ve kurum talepleri | Hazır · özgün kanıt artırılabilir |
| Bilinmeyen URL | Özel 404 ve kurtarma bağlantıları | Ekran hazır · canlı HTTP 404 doğrulanmalı |
| /robots.txt, /sitemap.xml | Tarama işaretleri | Üretim çıktısı hazır |
| /opengraph-image, /twitter-image, /api/og | Sosyal paylaşım görselleri | Kod hazır · canlı görsel yanıtı doğrulanmalı |
| /api/contact | Teklif verisi ve bildirim | Canlıya çıkış engeli · bkz. §1 ve §8 |

**Bileşenler.** Header, Footer, Breadcrumb, FloatingContactBar ortak gezinme. CinematicHero ve SalonTour vitrin. GalleryViewManager, polaroid carousel, GalleryLightbox ve MobileStepper medya ve mobil gezinme. ServiceSelector ve EventLanding davet akışı. BookingForm, FaqAccordion ve GoogleReviewsWidget dönüşüm ve güven. ScrollRevealProvider, SalonLayoutMotion ve FaqLayoutMotion animasyonları destekliyor. Harici harita iframe’i ve Google/WhatsApp/Instagram linkleri mevcut. Google Analytics/GTM yükleyicisi kaynak taramasında görülmedi.

**Hızlı kazanımlar:** Üretim ve demo URL envanterini tek notta tut, doğrulanmamış işletme alanlarına sahip ve durum ekle.

## 3. Ekran Ekran Analiz

Her öneri aşağıdaki ekran kanıtıyla birlikte değerlendirilmiştir. Kabul kriterleri bir sonraki uygulama fazı içindir.

### Ana sayfa · /

**[Yüksek · M]** [CinematicHero](../components/CinematicHero.tsx#L43), [HomePage](../app/page.tsx#L15), [SalonTour](../components/SalonTour.tsx). 390 px’de marka, desen ve CTA ilk ekranda. Fotoğraf alt bölümde. Kapasite, tavan ve otopark bilgisi var. Üretim HTML’inde ana düğün sayfasına bağlantı mevcut. [Mevcut mobil salon turu görüntüsü](screenshots/salon-turu-mobil.jpg)

1. Gerçek panoramayı ilk ekranın alt sınırına taşı ve dekoru ona yer açacak ölçüye indir.
2. “Tarih ve teklif sor” düğmesini tek görsel öncelik olarak tut, keşif bağlantısını ikincil yap.
3. Kapasite, kolonsuz yapı ve park bilgisini mobilde kısa bir satırda birleştir.
4. Salon turunda seçili açının adını ve sonucu birlikte duyur, galeriye geçiş bağlantısını fotoğrafla hizala.
5. Ziyaret bölümüne konum bağlantısı ekle ve izinli bir davet öyküsüne içerikten erişim ver.

**Kabul:** 390 px’de marka, salonun gerçek görünümü ve teklif eylemi anlaşılır. Düğün sayfasına ve galeriye klavyeyle ulaşılır.

### Salon · /salon

**[Yüksek · M]** [Salon sayfası](../app/salon/page.tsx#L93). Masaüstünde uzun, metin ağırlıklı giriş. Mobilde kapasite, tavan ve kolonsuz mimari hızlı görülüyor. Ana fotoğraf daha aşağıda. Erişim rampası metni var, sahada doğrulanmadı.

1. Boş giriş yüksekliğini azaltıp gerçek mekân fotoğrafını başlığa yaklaştır.
2. Üç temel özelliği mobil ve masaüstünde aynı sırada göster.
3. Klima, açılabilir pencere, jeneratör ve gelin odasını kısa okunabilir özellikler halinde sun.
4. Park alanı ve giriş fotoğrafını işletmeden iste, erişim bilgisini yerinde teyit ederek fotoğrafla bağla.
5. Açılır altyapı kartlarında başlık/fokus durumlarını görünür kıl ve sonda iki eylemle “Yol tarifi” ve “Salonu gez” sun.

**Kabul:** İki ekranda aynı doğrulanmış özellikler var. Park ve giriş, fotoğraf ile harita linkinden bulunuyor.

### Galeri · /galeri

**[Yüksek · M]** [Görünüm yöneticisi](../components/GalleryViewManager.tsx#L68), [galeri penceresi](../components/GalleryLightbox.tsx#L106). 390 px’de Polaroid ilk görünüm ve bir sonraki kart kısmen görünür. Izgara açıldı, fotoğraf penceresi Escape ile kapandı. [Masaüstü Polaroid](screenshots/polaroid-vitrin-ekran-masaustu.jpg) · [Mobil pencere](screenshots/galeri-fotograf-penceresi-mobil.jpg)

1. Mobilde taraması kolay ızgarayı başlangıç görünümü olarak test et.
2. Salon, düğün, nişan ve kına filtrelerini gerçek içerik sayısı yeterliyse ekle, dış çekim için varlık doğrula.
3. Polaroid hareketini koru, kaydırma ipucu ve klavye ile alternatif kumanda sun.
4. Görünüm değişirken fotoğraf alanını sabit tut ve yükleme durumunu kısa biçimde duyur.
5. Fotoğraf penceresinde başlık, sıra sayacı ve sonraki/önceki düğmelerini arttırılmış metin boyunda da erişilebilir tut.

**Kabul:** Izgara ve Polaroid seçimi, klavye odak dönüşü, Escape ve swipe testleri geçer. Filtre sadece ilgili gerçek görselleri gösterir.

### Hizmetler · /hizmetler

**[Orta · S]** [Hizmet kartları](../app/hizmetler/page.tsx#L105), [seçici](../app/hizmetler/ServiceSelector.tsx). Masaüstünde altı etiket, mobilde tek etkin seçim ve oklar. Ayrıntı bağlantıları açılır kartlarda ilk HTML’e yazılıyor. Mobilde kına seçimi forma doğru taşındı.

1. Mobilde mevcut okların yanına altı türü açan erişilebilir bir seçim menüsü ekle.
2. Uzun “Kurumsal davet” benzeri etiketlerde satır kırılmasını kontrollü tut.
3. Teklif eylemini ve “Planlanabilecek ayrıntılar” görsel önceliğini koru.
4. Hizmet fotoğrafı farklı bir örnekse altyazıda yalnızca gerçekten görüleni tarif et.
5. Açılır bölümde ilgili tam sayfanın bağlantısına belirgin fokus ve 44 px dokunma yüksekliği ver.

**Kabul:** Tüm altı seçenek mobilde doğrudan seçilebilir. İlgili ayrıntı bağlantısı ilk HTML’de ve teklif türü formda eşleşir.

### Rehber · /rehber

**[Orta · M]** [Rehber](../app/rehber/page.tsx#L88), [Blog şeması](../app/rehber/page.tsx#L46). Yerel giriş ve arama niyetine uyan yazılar mevcut. Mobilde içindekiler yatay tarama gerektiriyor. Birkaç uzun bölüm ziyaretçinin küçük ekranda hızlı karar vermesini zorlaştırıyor.

1. Mobil içindekileri başlıkların tam göründüğü bir açılır liste yap.
2. Her yazının başına üç maddelik uygulanabilir özet ekle.
3. Onaylı masa fotoğrafı ve giriş görseliyle uzun metni böl.
4. Yerel keşif ve maliyet etkenleri içeriklerini özgün bilgi yeterliyse ayrı makaleye dönüştür.
5. Yazar/gözden geçiren, değişiklik tarihi ve konuya uygun salon bağlantısını görünür yap.

**Kabul:** Mobil içindekiler tüm başlıklara klavyeyle gider. Tarihler gerçek düzenleme ile eşleşir. Yerel iddiaların kaynağı bulunur.

### Hakkımızda · /hakkimizda

**[Orta · M]** [AboutPage ve içerik](../app/hakkimizda/page.tsx#L27), [ana görsel](../app/hakkimizda/page.tsx#L89). Marka öyküsü ve gerçek davet fotoğrafı mevcut. Kuruluş, ekip ve isimli fotoğrafın yayın izni doğrulanmadı.

1. Genel sıfat ağırlıklı H1’i salonun kimliğini ve yerini söyleyen sade bir başlığa çevir.
2. Ekip fotoğrafı veya isimli sorumluları izinle ekle.
3. Kanıtlanmış açılış yılı ve salonun gerçek dönüşüm hikâyesini paylaş.
4. Çiftin adını içeren görseli yalnızca yayın izniyle kullan veya aynı amaç için nötr gerçek salon görseli seç.
5. Salon ziyareti CTA’sını ekibin çalışma biçimini anlatan bölümün yanına al.

**Kabul:** Sayfada işletmeye özgü, doğrulanmış en az iki bilgi ve izinli görsel bulunur.

### Sıkça Sorulan Sorular · /sss

**[Orta · S]** [SSS içeriği ve şeması](../app/sss/page.tsx#L25). Mobil akordeon jeneratör sorusunu açıyor. Başlık yorumları da vaat ediyor, yorumların asıl yolu ayrı referans sayfası.

1. İlk sıraya tarih, kapasite, yemekli davet, park ve ziyaret sorularını al.
2. 360 px’de açılır satırda soru metni, ikon ve fokus için yeterli alan bırak.
3. Yanıtları önce kısa cümle, gerekiyorsa bir bağlantıyla sun.
4. Yorum çağrısını referanslar ekranına açık bir bağlantı haline getir.
5. Yeni bölümlere konu dizini ekle ve form CTA’sını yalnızca rezervasyon sorularına yakın göster.

**Kabul:** En sık beş soru ilk grupta. Klavyede tüm satırlar açılır ve odağın yeri görünür.

### Misafir yorumları · /referanslar

**[Yüksek · M]** [Referans ekranı](../app/referanslar/ReferanslarClient.tsx#L6). Görsel gözlemde Haritalar linki ve geniş teklif bandı var. Canlı puan, gerçekten yayınlanabilir alıntı ve yoklama bilgisi doğrulanmadı.

1. İlk ekranda izinli gerçek düğün hikâyesinin kısa sürümünü göster.
2. Bir düğün ve farklı bir davet türünden iki ayrı örnek kullan.
3. Alıntı varsa model yılı/ay gibi doğrulanmış bağlam ve kaynak ekle.
4. İnceleme bağlantısını gerçek Haritalar kaydına ve kaynak adıyla bağla.
5. CTA bandını kısalt, örnek içeriği ve galeriyi daha belirgin tut.

**Kabul:** İki izinli, fotoğraflı etkinlik örneği ve tek doğrulanmış yorum bağlantısı.

### İletişim · /iletisim

**[Kritik · M]** [İletişim kanalları](../app/iletisim/page.tsx#L100), [mobil şerit](../app/iletisim/page.module.css#L328), [form](../components/BookingForm.tsx#L395). 390 px’de üçlü tek çerçeve ve form başlığı bir arada. Kına ön seçimi, zorunlu alan doğrulaması ve kurgusal veriyle üçüncü adım özeti çalıştı. Gönderim yapılmadı.

1. Güncel tek çerçeveli şeridi koru. Küçük metinlerde ölçülen kontrastı ve 44 px üzeri dokunma alanını kabul koşulu yap.
2. “Bilgi/teklif” ile “salon ziyareti” beklentisini girişte kısa bir açıklamayla ayır.
3. Etkinlik tarihi kesinleşmemiş kişiler için “Tarihim belli değil” seçeneğini işletme yanıt süreciyle birlikte tanımla.
4. Form hatalarını ilk hatalı alana odak ve ekran okuyucu duyurusu ile göster. Teslim alanı ve WhatsApp alternatifini sonuç durumuna bağla.
5. Aydınlatmayı formda görülebilir yap, haritayı aşağıda tembel yükle ve erişilebilir rota linkini koru.

**Kabul:** Dar ekranda üç kanal tek sırada; form doğrulaması, sahte kayıt testi, hata ve kalıcı başarı senaryoları ayırt edilebilir.

### Düğün · /polatli-dugun-salonu

**[Yüksek · M]** [Düğün içeriği](../lib/landing-pages/dugun.ts#L5), [Etkinlik sayfası](../components/EventLanding.tsx#L30). 390 px’de başlık, teklif ve gerçek fotoğrafın üst kısmı görünür. Yemekli düğün ve teklif etkenleri HTML’de. Ana sayfa, Salon, Hizmetler ve Rehber’den bağlantı mevcut.

1. Mobil başlık ve metin arasındaki boşluğu koruyarak panoramanın daha fazla görünmesini test et.
2. Fotoğraf altına yalnızca görülen salon öğelerini anlatan kısa altyazı ekle.
3. Yüksek tavan ve otopark satırından ilgili Salon bölümüne bağlantı ver.
4. Dolaylı fiyat sorusuna tarih, seans, davetli ve yemek kapsamı üzerinden tek örnek teklif süreci ekle.
5. Yemekli bölümün sonuna “Tarih ve teklif al” bağlantısı ve onaylı etkinlik öyküsü koy.

**Kabul:** Genel Polatlı düğün niyetini tek sayfa taşır. Kapasite, gerçek fotoğraf ve teklif adımı görülebilir. Menü içerikleri ve tadım vaadi yer almaz.

### Kına · /polatli-kina-gecesi-salonu

**[Orta · M]** [Kına verisi](../lib/landing-pages/kina.ts#L5). Mor ışıklı sahne ve merasim planı mevcut. Fotoğraf bir kına kurulumunu açık biçimde belgelemiyor.

1. İzinli gerçek kına kurulumunun geniş fotoğrafını hero yap.
2. Karşılama, merasim ve eğlenceyi kısa üç adımla göster.
3. Gelin odasına gerçek görsel veya Salon linki ver.
4. İlgili galeri filtresinden kına fotoğraflarına dön.
5. Tarih ve dış organizatör notunun forma nasıl ekleneceğini kısa açıklamayla göster.

**Kabul:** Kına görseli, gerçek hizmet metni ve kına seçili teklif akışı eşleşir.

### Nişan ve söz · /polatli-nisan-soz-salonu

**[Orta · M]** [Nişan verisi](../lib/landing-pages/nisan.ts#L5). Karşılama aynası ve fotoğraf köşesi Nişan/Söz niyetini destekliyor. Mobilde prova veya plan örneği yok.

1. İlk görselin yanında hazırlanmış merasim alanından ikinci bir geniş açı göster.
2. Söz ve nişan için ortak ve farklı plan kararlarını iki kısa bilgi alanında sun.
3. Aile masalarının sahneyle ilişkisini gerçek fotoğraf altyazısıyla açıkla.
4. İkram ve süslemeyi talepte konuşulacak başlıklar olarak sun.
5. CTA’yı ilgili teklif ön seçimine bağla ve formda söz/nişan notu için ipucu ver.

**Kabul:** Her iki niyet okunabilir biçimde karşılanır ve görseller izinli, ilgili etkinlikten gelir.

### Sünnet · /polatli-sunnet-dugunu-salonu

**[Orta · M]** [Sünnet verisi](../lib/landing-pages/sunnet.ts#L5). Spot ışığı ve sahne görseli, karşılama planı var. Bir aile için somut merasim örneği görünmüyor.

1. Çocuk mahremiyetine uygun, izinli veya misafirsiz örnek kurulum fotoğrafı kullan.
2. Aile ve misafir girişinden merasim alanına geçişi kısa metinle anlat.
3. Yüksek kontrastlı sahne görseline okunur altyazı ekle.
4. Park ve rampayı yalnızca sahada doğrulanmış bilgiyle bağlantılandır.
5. Sünnet teklifi CTA’sına tarih, kişi sayısı ve ikram tercihinden oluşan kısa hazırlık listesi ekle.

**Kabul:** Örnek kurulum, doğru etkinlik türü ve teklif adımı birlikte görünür.

### Mezuniyet · /polatli-mezuniyet-balosu-mekani

**[Orta · M]** [Mezuniyet verisi](../lib/landing-pages/mezuniyet.ts#L5). Sahne, program akışı ve okul bilgisi talep ediliyor. Doğrulanmış okul etkinliği örneği sunulmuyor.

1. İlk fotoğrafta sahne ve masa düzenini birlikte göster.
2. Konuşma, takdim ve kutlama sırasını kısa bir program örneğiyle ver.
3. Okul ve organizatörün hazırlayacağı bilgi listesine ayrı bir başlık aç.
4. Teknik ihtiyaçlar için ses, görüntü ve mikrofon talebini basitçe ayır.
5. CTA’nın altına katılımcı sayısı ve program süresiyle ilgili tek satırlık hatırlatma ekle.

**Kabul:** Okul yetkilisi teklif için gereken bilgiyi bir ekran kaydırması içinde bulur.

### Kurumsal davet · /polatli-kurumsal-davet-salonu

**[Orta · M]** [Kurumsal veri](../lib/landing-pages/kurumsal.ts#L5). Sahne ve toplantı kapsamı var. Teknik imkanların ölçü, marka veya adet bilgileri teyitsiz.

1. Gerçek projeksiyon ve sahne fotoğrafını açık bir altyazıyla göster.
2. Gala, toplantı ve konuşmalı etkinlik için farklı kurulum ihtiyaçlarını kısa örneklerle yaz.
3. Sahne, projeksiyon ve ses için yalnızca işletmenin onayladığı teknik ayrıntıları ekle.
4. İrtibat kişisi ve program süresini teklif notu örneğinde göster.
5. Ulaşım ve otoparka CTA yakınından doğrudan erişim ver.

**Kabul:** Teknik iddialar doğrulanabilir, program ve kişi sayısı form beklentisinde anlaşılır.

### Bulunamayan sayfa · özel 404

**[Orta · S]** [404 arayüzü](../app/not-found.tsx#L38). Bilinmeyen yerel URL’de özel ekran ve tek H1 görüldü. Üretim HTML’i noindex içeriyor. Doğrudan HTTP durum kodu bu denetimde doğrulanmadı.

1. Uzun hata başlığını “Aradığınız sayfa bulunamadı” olarak kısalt.
2. Önce ana sayfa, sonra galeri ve iletişim bağlantılarını göster.
3. Yüksek kontrastlı birincil eylemi ilk ekrana yerleştir.
4. Hata ekranı giriş animasyonunu azaltılmış hareket tercihiyle dene.
5. Eski adreslerden gelen yüksek trafikli bağlantılara hedefli kalıcı yönlendirmeler ekle.

**Kabul:** Rastgele yol 404 HTTP döner. Anlamlı eski URL eşlemesi tek yönlendirmede doğru sayfaya ulaşır.

**Hızlı kazanımlar:** Düğün sayfası görsel altyazısını düzelt, rehber mobil içindekiler etiketlerini sadeleştir, 404 eylemlerini kısalt.

## 4. Tasarım ve UX Analizi ve Önerileri

- **[Yüksek · M] İlk ekran ve görsel kimlik.** [Hero](../components/CinematicHero.tsx#L38), [düğün hero](../components/EventLanding.tsx#L30). 390 px karşılaştırmasında ana sayfa desen ve marka, düğün sayfası gerçek panorama iletiyor. Krem zemin, serif başlık ve tanıdık koyu CTA’yı koruyarak ana sayfada panoramaya daha fazla yer ver. **Kabul:** 390 ve 1440 px’de ilk bakışta mekân, Polatlı ve ana eylem görülebilir.
- **[Orta · S] Birincil eylem dili.** [Ana sayfa](../app/page.tsx#L15), [hizmet kartları](../app/hizmetler/page.tsx#L119), [iletişim](../app/iletisim/page.tsx#L73). “Tarih ve teklif sor”, “Bu davet için teklif iste” ve “Keşif randevusu” farklı amaçlarla kullanılıyor. Aynı teklif akışında “Tarih ve teklif al”, fiziksel ziyaret için “Salonu gez” tercih et. **Kabul:** Her ekranda bir baskın eylem vardır ve hedefi link metniyle eşleşir.
- **[Orta · M] Gezinme ve klavye.** [Header](../components/Header.tsx#L63), [GalleryLightbox](../components/GalleryLightbox.tsx#L96), [Footer](../components/Footer.tsx#L42). Mobil menü açıldı, galeri penceresi Escape ile kapandı. Ekran okuyucuyla tüm menü döngüsü doğrulanmadı. Modal, menü, SSS ve form için klavye sırasını ve geri dönüşü denetle. Footer’da ziyaret bilgilerini küçük metinde gömmeyecek bir hiyerarşi kullan. **Kabul:** Menü ve modal açıldığında odak içeride, kapanınca tetikleyicide. Klavye fokusu yapışkan header/WhatsApp altında kalmaz. [Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md)
- **[Orta · M] Galeri ve sosyal kanıt.** [Galeri](../components/GalleryViewManager.tsx#L64), [Referanslar](../app/referanslar/ReferanslarClient.tsx#L6). Görsel karşılaştırma, kategori ve gerçek davet örneği karar vermeyi kolaylaştırır. Önce iki izinli etkinlik öyküsü, sonra yeterli envanter varsa filtre. Google puanı gösterilecekse doğrulanmış kaynağı ve güncellenme süreci şart olsun. **Kabul:** Bir örnek fotoğraf ve açıklaması ilgili etkinlik türüne doğru bağlanır, gerçek puan kanıtı yoksa ekranda sayısal rozet görünmez.
- **[Orta · S] Okunabilirlik.** [Global renkler](../app/globals.css#L20), [iletişim şeridi](../app/iletisim/page.module.css#L328). Açık altın ikincil metinleri, küçük mobil etiketleri ve karanlık temayı ölç. Normal metin için 4,5:1, büyük metin ve ilgili bileşen sınırları için 3:1 WCAG hedefini test et. Gövde metnini mobilde yaklaşık 16 px tut, dar üçlü şeritte kısa etiketleri 48 px dokunma yüksekliğiyle değerlendir. **Kabul:** Kritik metin ve durum renkleri AA ölçümünü geçer, erişim yalnızca renk farkına dayanmaz. [WCAG 2.1](https://www.w3.org/TR/WCAG21/)
- **[Düşük · M] Sanal tur ve kampanya.** [SalonTour](../components/SalonTour.tsx), [performans ilkeleri](../PERFORMANCE.md). Mevcut fotoğraf turu düşük sürtünmeli. Gerçek 360° çekim veya kısa video varsa tıklamayla yüklenen posterli örnek test et. Kampanya yalnızca tarih, kapsam ve fiyat koşulları işletme onaylıysa eklenmeli. **Kabul:** Varsayılan sayfa açılışında video ağ isteği yok ve kampanya bitince görünümden kaldırılıyor.

**Hızlı kazanımlar:** CTA terimlerini eşleştir, uzun hata başlığını kısalt, mobil filtre ve menü fokusunu klavyeyle dene.

## 5. SEO Analizi ve “Polatlı Düğün Salonu” Birinci Sıra Stratejisi

Organik görünürlük ve yerel paket ayrı ölçülecek. Teknik taranabilirlik ve içerik projede çözülebilir. Yerel sonuçlarda işletme profilinin alaka düzeyi, arayan kişinin işletmeye mesafesi ve işletmenin bilinirliği de etkili. Bu nedenle her konumda birincilik garanti edilemez. [Google İşletme Profili sıralama rehberi](https://support.google.com/business/answer/7091?hl=tr)

### 5.1 Teknik SEO

| Öncelik | Kanıt ve etkisi | Çözüm · efor · kabul |
|---|---|---|
| Yüksek | [Sitemap](../app/sitemap.ts#L4) ve [robots](../app/robots.ts). Üretim HTML’inde 15 sayfa, 15 farklı açıklama, tek H1 ve canonical teyit edildi. Ana adres doğru canlı alan adına gitmeli. | Tek HTTPS ana adres, varsa www ve statik kopya stratejisi. · M · Tüm canonical URL’ler mutlak, 200, dizine uygun, sitemap ve iç linklerle aynı. |
| Orta | [Sitemap](../app/sitemap.ts#L6). Ana rotaların tarihi derleme gününde güncelleniyor. Bu tarih içerik değişimini ispatlamıyor. | Gerçek içerik revizyon tarihi veya alanı boş bırakma. · S · Görünür içeriği değişmeyen sayfanın tarihi aynı. Site haritasını Google’a gönder. [Site haritası kılavuzu](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) |
| Orta | [Next yönlendirmeleri](../next.config.js#L33). Geçici yönlendirmeler var, Pages modunda kapalı. | Kalıcı URL değişiklikleri için 301/308. Tarihsel adres değerlerini canlı erişim ve trafikle doğrula. · S · Gerçek eski URL bir adımda hedefe gider, bilinmeyen URL 404. |
| Orta | [Form sınırı](../app/iletisim/page.tsx#L156), [dahili form kimliği](../components/BookingForm.tsx#L544). Statik HTML taramasında 14 teklif linki istemciyle eklenen forma işaret ediyor. Kına akışı hidratasyon sonrası çalıştı. | Bağlantıları sunucudan gelen `#randevu-formu` kapsayıcısına getir. Tür parametresi korunmalı. · S · İlk HTML ve hidratasyon sonrası hem teklif hedefi bulunur hem tür seçimi doğru görünür. |
| Orta | [Metadata](../app/layout.tsx#L42), [üretici](../lib/og.ts#L39). OG/Twitter var. Bazı iç sayfa başlıkları marka ve Polatlı’yı tekrarlıyor. `lang=tr` mevcut, ikinci dil görülmedi. | Ek bölümdeki kısa başlıklar ve sayfa bazlı açıklamalar. Hreflang yalnızca gerçek çeviri varsa. · S · Başlıklar 60, açıklamalar 155 karakter sınırında ve benzersiz. |
| Orta | [Resim bileşeni](../components/EventLanding.tsx#L43), [Next görsel ayarı](../next.config.js#L20). Düğün görseli ilk ekranda ve öncelikli. GitHub Pages modunda optimizasyon devre dışı. | Tarama için gerçek alt metin, doğru sizes, sabit oran ve AVIF/WebP’yi canlıda doğrula. · M · Altı etkinlikte optimize medya yanıtı ve kaymasız ilk yük. |
| Düşük | [Layout](../app/layout.tsx#L8) ve [ikon ayarları](../app/layout.tsx#L100). Favicon ve tema rengi var. Manifest ve offline akış tespit edilmedi. | İkonların 200 ve doğru tip döndüğünü kontrol et. PWA’yı bilinen tekrar ziyaret ihtiyacı oluşursa değerlendir. · S · Geçerli favicon, Türkçe sayfa dili ve erişilebilir viewport. |

**İç bağlantı ve ince içerik.** Üretim HTML’inde düğün sayfasına dört ayrı sayfadan, diğer beş etkinlik sayfasına ikişer sayfadan bağlantı hesaplandı. Altı sayfanın tamamı site haritasında. Hizmetler’deki açılır ayrıntı bağlantıları kullanıcıya açılıyor ve kaynak HTML’de normal `<a href>` olarak var. Galeri görünüm parametresi ve iletişim paket parametresi ayrı arama hedefleri değildir. Ortak galeri/harita bağlantılarının yanında niyete özgü etkinlik içeriği, örnek fotoğraf ve karar bilgisi artırılmalı. [Google iç bağlantı rehberi](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)

**Şema.** [Site varlığı](../app/layout.tsx#L110) ortak `EventVenue` ve `LocalBusiness`, adres, telefon, saat ve koordinat içeriyor. [İletişim](../app/iletisim/page.tsx#L30) ve [Hakkımızda](../app/hakkimizda/page.tsx#L27) yerel işletmeyi tekrar tanımlıyor. [Breadcrumb](../components/Breadcrumb.tsx#L20), [Galeri ImageObject](../app/galeri/page.tsx#L363) ve [SSS FAQPage](../app/sss/page.tsx#L66) var. Ortak işletmeyi tek kararlı `@id` ile referansla. `hasMap`, `WebSite` ve `sameAs` için yalnızca onaylı URL kullan. İşletme adı, koordinat, çalışma saati ve fiyat aralığı iş sahibi teyidi isteyebilir. Google FAQ zengin sonucunu kaldırdı. İşletmenin kendi sitesindeki, kendisi hakkındaki yorumlar LocalBusiness yıldız sonucu için uygun değildir. **Kabul:** JSON-LD doğrulama hatasız, varlık ID’leri tutarlı, sahte veya doğrulanmamış veriler yok. [LocalBusiness](https://developers.google.com/search/docs/appearance/structured-data/local-business) · [Google Search güncellemeleri](https://developers.google.com/search/updates) · [Google yorum sonuçları](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)

### 5.2 Polatlı’da yerel sıralama

**[Yüksek · M]** [Site adresi](../lib/venue-details.ts#L1), [İletişim kanalları](../app/iletisim/page.tsx#L100) ve önceki tarayıcı gözleminde açılan No: 2/2 profili doğrulanabilir başlangıç noktaları. Google profilinin yönetim erişimi, kategori ve pin sahipliği doğrulanmadı. İlçe sonuçlarında Düğün.com’un karşılaştırma sayfası ve Şölen, Nazar Elit, Hayal gibi salon listeleri bulundu. Bunların kesin güncel konum veya fiyat sıralaması ölçülmedi. Köşk’ün güçlü karşılığı işletmeye ait gerçek görsel, 1.000 kişilik salon, kolonsuz yapı, 6,5 m tavan, otopark ve yerinde görüşme. [Polatlı salonları karşılaştırması](https://dugun.com/dugun-salonlari/ankara-polatli-354)

| GBP işi | Uygulama ve kabul |
|---|---|
| Kimlik ve kategori | Mevcut profili sahiplen ve doğrula. İsim tabeladaki işletme adı olsun. Panelde mevcutsa en özgül “Düğün salonu” kategorisini seç. İkincil kategoriler gerçekten sunulan etkinlik türlerine ve panel seçeneklerine bağlı. Fiziksel konumu ve giriş pinini doğrula. |
| Bilgi ve saat | Gülveren, Kutluhan Sk. No: 2/2, 06960 Polatlı / Ankara ve 0538 296 90 79. Ziyarete açık saat, telefon yanıt saati ve özel gün saatlerini işletmeden al. Profil, site ve dizinlerde eşle. |
| Fotoğraf/video | İlk set olarak cephe/kapı, park girişi, salon panoraması, sahne, gelin odası ve yayın izni bulunan gerçek etkinlik fotoğrafları. Haftalık bir fotoğraf veya kısa etkinlik güncellemesi. Video varsa format ve yayın iznini doğrula. |
| Hizmetler ve Soru-Cevap | Düğün, yemekli düğün, söz/nişan, kına, sünnet, mezuniyet ve kurumsal davet. Rezervasyon, park ve ziyaret sorularına doğrulanmış kısa yanıtlar. Fiyatı onaysız yazma. |
| Site ve WhatsApp | Profil site bağlantısı `/?utm_source=google&utm_medium=organic&utm_campaign=gbp`. Ana açılış sayfasının canonical’ı parametresiz dursun. WhatsApp yalnızca doğrulanan profil panelinde ilgili özellik görünüyorsa resmi numarayla açılır. [Google WhatsApp özelliği](https://support.google.com/business/answer/15013580) |
| Yerel dizin ve iş birlikleri | Önce Yandex 2C/2F ayrımının hangi işletmeye ait olduğunu doğrula. Sonra Bing Places, Apple Business Connect, Düğün.com ve mevcut yerel rehberlerde tek NAP. Yayın izinli etkinlik öyküleri için Polatlı fotoğrafçı ve organizatörlerle ortak sayfa. Yerel basın ve belediye takvimi yalnızca haber değeri veya gerçek açık etkinlikle ilişkiliyse. |
| Yorum akışı | Etkinlik sonrası tüm misafirlere/çiftlere aynı gönüllü davet. Gerçek Google değerlendirme linkinden QR ve tek mesaj. İndirim veya olumlu puan şartı yok. Yanıtlarda özel rezervasyon bilgilerini paylaşma. |

**Profil açıklaması örneği, 750 karakter sınırının altında.**  
“Köşk Düğün Salonu, Ankara’nın Polatlı ilçesinde düğün, yemekli düğün, söz, nişan, kına, sünnet, mezuniyet ve kurumsal davetlere ev sahipliği yapar. 1.000 kişilik kolonsuz kapalı salonumuz 6,5 metre tavan yüksekliğine ve geniş özel otoparka sahiptir. Salonumuzu görmek, tarih müsaitliğini sormak veya davetiniz için teklif almak üzere bizi arayabilir ya da WhatsApp’tan yazabilirsiniz. Adresimiz Gülveren, Kutluhan Sk. No: 2/2, 06960 Polatlı / Ankara.”

**Mesaj örnekleri**

- İstek: “Köşk’te bizi tercih ettiğiniz için teşekkür ederiz. Deneyiminizi paylaşmak isterseniz Google Haritalar’daki yorum bağlantımız burada: [doğrulanmış bağlantı].”
- Olumlu yanıt: “Deneyiminizi paylaştığınız için teşekkür ederiz. Davetinize ev sahipliği yapmak bizim için mutluluktu.”
- Olumsuz yanıt: “Geri bildiriminizi paylaştığınız için teşekkür ederiz. Konuyu inceleyip size dönüş yapabilmemiz için işletmenin resmi telefonundan bize ulaşabilirsiniz.”

**Kabul:** Profilde doğru adres, kategori ve fotoğraf seti. Onaylı tarif linki, işletme yanıt sorumlusu ve haftalık kontrol listesi.

### 5.3 Niyet ve içerik

| Sorgu grubu | Niyet | Hedef ve karar |
|---|---|---|
| Polatlı düğün salonu, Ankara Polatlı düğün salonu, Polatlı kapalı düğün salonu | Yerel, ticari | `/polatli-dugun-salonu`. 1.000 üst kapasiteyi doğrulanmış salon bilgisiyle anlat. |
| Köşk, Köşk Düğün Salonu, Köşk Polatlı | Marka/gezinme | Ana sayfa. Tek başına “Köşk” için Polatlı bağlamlı sorgular ayrı izlenmeli. |
| Polatlı düğün salonları, Polatlı düğün mekanları, Ankara düğün salonu | Karşılaştırma, geniş yerel | Düğün hedefi ile Rehber arasında bağ kur. Ankara genel sorgusu farklı rekabet ve mesafe içerir. |
| Polatlı yemekli düğün, Polatlı düğün salonu fiyatları | Ticari/bilgi | Düğün sayfasındaki yemekli bölüm ve fiyat etkenleri. Sabit veya örnek fiyat ancak işletme yayın onayı ve geçerlilik süresiyle. |
| Polatlı nişan salonu/kına salonu/sünnet düğünü salonu | Yerel, ticari | İlgili üç ayrı etkinlik URL’si. Yeni yakın anlamlı slug açma. |
| Polatlı balo salonu/mezuniyet/kurumsal etkinlik | Yerel, ticari | Balo için Salon, mezuniyet ve kurum niyetleri için ilgili sayfalar. Hizmetler karşılaştırmalı geçiş. |
| Polatlı organizasyon, tarih seçimi, keşif, bütçe | Karma | Hizmetler ve Rehber. Teklif gerekiyorsa İletişim’e bağla. |
| Ankara Polatlı, 500 kişilik düğün, açık hava ve çevre ilçeler | Bağlama göre değişir | Ankara Polatlı yalın coğrafi sorgusunu işletme niyetiyle değerlendir. 500 kişilik aramayı kapasite/yerleşim sorusu olarak yanıtla. Açık hava veya ilçe başlıkları gerçek hizmeti ve özgün içeriği ispatlayabiliyorsa gündeme al. |

### 5.4 Ölçüm

- Search Console’da DNS ile alan adı mülkü. Sitemap gönderimi ve ana sayfa, düğün, iletişim URL canlı denetimi. Google’ın seçtiği canonical’ı, tarama ve dizin sorunlarını izleme.
- Bing Webmaster’da doğrulama ve sitemap. GA4 için tek kurulum yöntemi seç. GTM seçilirse çift etiket oluşturmadan, aydınlatma ve gerekli gizlilik tercihleriyle yükle.
- Haftalık mobil Türkiye görünümünde ana sorgu, etkinlik grupları, marka sorguları ve açılış URL’lerini izle. Haritalar için sabit ölçüm konumları ve aynı sorgu, gün, saat aralığı kullan. Teknik değişiklik ve sıralama olaylarına tarih ekle.
- Ayrıntılı dönüşüm olayları ve yayın sonrası eşikler §12’de.

**Hızlı kazanımlar:** GBP işletme adı/adresini eşleştir, Düğün URL’sini birincil hedef olarak kayda geçir, sitemap tarihlerini denetle.

## 6. Mobil Odaklı Analiz ve Geliştirmeler

| Genişlik | İncelenen ekran | Yatay taşma | O anda yüklenen kırık içerik görseli | Tek H1 |
|---|---:|---:|---:|---:|
| 360 × 800 | 16 | 0 | 0 | 16 |
| 390 × 844 | 16 | 0 | 0 | 16 |
| 412 × 915 | 16 | 0 | 0 | 16 |
| 768 × 1024 | 16 | 0 | 0 | 16 |
| 1440 × 900 | 16 | 0 | 0 | 16 |

Kırık görsel sayımı tamamlandığı bildirilen, kaynak adresi seçilmiş görselleri kapsıyor. Galerinin her gecikmeli fotoğrafına ayrı ağ isteği yapılmadı. Tarayıcıda 390 px’de tek çerçeveli iletişim şeridi, kına hizmetinin forma taşınması, boş alan hataları, galeri ızgarası/lightbox ve SSS açılması görüldü.

- **[Orta · S] Dokunma ve sabit alan.** [İletişim şeridi](../app/iletisim/page.module.css#L328), [sabit iletişim](../components/FloatingContactBar.tsx). Üç iletişim eylemi kompakt. Global sabit WhatsApp düğmesi bazı sayfalarda alt içeriğe yakın duruyor. Dört hedefli alt barı yalnızca test verisi gerektirirse dene. Önce düğmenin açık modal, klavye ve formda kritik öğeyi örtmesini engelle. **Kabul:** 44–48 px hedef, iOS safe area, 200% zoom, modallar ve ekran klavyesi ile engellenen CTA yok.
- **[Orta · S] Form klavyesi ve başparmak bölgesi.** [BookingForm](../components/BookingForm.tsx#L625). Ad, telefon ve e-posta autocomplete var. iOS/Android gerçek klavye türü doğrulanmadı. Doğru tip ve autocomplete çiftini tarayıcıda doğrula, adım değişiminde H3’e focus ver, ileri/geri eylemlerini tutarlı konumlandır. **Kabul:** Telefonda sayısal düzen, e-postada e-posta klavyesi, tek elle erişilen ileri düğmesi ve hata odağı.
- **[Orta · M] Mobil içerik bütçesi.** [Next çıktısı](../PERFORMANCE.md) ve [izleyici](../components/GalleryViewManager.tsx#L15). 105 kB ana sayfa / 106 kB iletişim değeri ilk JS karşılaştırma tabanı. Ölçülen bütçe olarak değil, yayın hedefi olarak paylaşılan JS ≤90 kB, ana giriş ≤110 kB, ilk mobil ziyaret sıkıştırılmış transfer ≤750 kB önerilir. Sabit header ve burger menünün alanını arttırmadan mobil gövde 16 px civarında olsun. **Kabul:** Temsilî mobil üretim testinde hedefler raporlanır. İlk ekranda video yüklenmez, azaltılmış hareket tercihi çalışır.
- **[Düşük · M] Mobil yardımcı özellikler.** WhatsApp hazır metni ve tarih seçici var. Galeri swipe ve küçük salon turu geliştirilebilir. “Bu hafta boş” bilgisi ancak ortak takvim ve son güncelleme zamanı varsa yayınlanmalı. Manifest ve offline PWA öncelik dışı aday. **Kabul:** Gösterilen tarih gerçek kaynakla eşleşir. İnternet yokken form başarı izlenimi vermez.

**Hızlı kazanımlar:** Menü, galeri ve formun 200% zoom kontrolünü yap, sabit düğme alt boşluğunu test et, mobil hizmet seçiminde görünür durum bilgisini sadeleştir.

## 7. İçerik ve Dönüşüm (Conversion) Stratejisi

- **[Yüksek · S] Teklif beklentisini sadeleştir.** [Düğün teklif bölümü](../lib/landing-pages/dugun.ts#L14), [İletişim](../app/iletisim/page.tsx#L73). Ziyaretçinin tarih/seans, yaklaşık kişi ve yemek tercihini paylaşması yeterli bir ilk adım. Üç aşamayı “Bilgilerinizi bırakın → tarih ve kapsamı birlikte konuşalım → gerekiyorsa ziyareti planlayalım” şeklinde özetle. **Kabul:** Başlangıç ekranı gerekli alanları ve sonraki adımı anlatır. Belirsiz cevap süresi veya rezervasyon garantisi yok.
- **[Yüksek · M] Hata/başarı metni ve aydınlatma.** [Form sonucu](../components/BookingForm.tsx#L419). Tarih seçimi talep tarihidir, gerçek takvim müsaitliği kodda doğrulanmıyor. “Talep alındı ve kontrol edilecek” metnini yalnızca kalıcı kayıttan sonra göster. API başarısızlığı, beklenen yanıt ve alternatif kanal farklı metin olsun. Sunucuda veri minimizasyonu uygula. **Kabul:** Başarısız kayıt analitikte dönüşüm değildir. Kayda alındığında kullanıcıya takip referansı gösterilir.
- **[Orta · S] İletişim biçimleri.** [İletişim linkleri](../app/iletisim/page.tsx#L100), [ortak harita URL’leri](../lib/venue-details.ts#L8). Telefon `tel:+905382969079`, WhatsApp `wa.me/905382969079`, yol tarifi Google Maps’e gidiyor. Tarih/kişi alanları WhatsApp’a taşınacaksa kullanıcı onayıyla ve kişisel veriyi analitikten çıkararak kullan. **Kabul:** Üç bağlantı doğru hedefe gider ve site üzerinde telefon/WhatsApp tıklaması ile gerçek lead ayrı sayılır.
- **[Orta · M] Güven metni ve fiyat.** [Galeri](../app/galeri/page.tsx#L363), [Düğün](../lib/landing-pages/dugun.ts#L14), [Referanslar](../app/referanslar/ReferanslarClient.tsx#L6). Fiyatı etkileyen unsurlar ve sözleşmede netleşecek kapsam yer alsın. Başlangıç fiyatı ancak tarih/seans, kişi sınırı, kapsam ve geçerliliği doğrulanınca önerilebilir. “Menü tadımı”, örnek yemek listesi ve 800 kişilik oturma şeması bu içerik kararına dahil değil. **Kabul:** İki gerçek etkinlik kanıtı, doğru kapsam ve doğrulanmış teklifle eşleşir.
- **[Düşük · S] Sezon ve kampanya.** Hafta içi ve erken rezervasyon için içerik alanı ancak gerçek kampanya, başlangıç/bitiş ve sorumlu kişiyle uygun. Görünen sabit sözde indirim veya geri sayım kullanma. **Kabul:** Kampanya tarih dolunca sistemden veya içerik editöründen kaldırılır.

**SSS taslakları**

- **Salon kaç kişilik?** Köşk 1.000 kişiye kadar kapalı ve kolonsuz bir salondur. Davetin yerleşimi kişi sayısına göre planlanır.
- **Yemekli düğün planlayabilir miyim?** Evet. Tarihi ve tahmini davetli sayısını paylaşarak yemekli düğün için kapsam ve teklif isteyebilirsiniz.
- **Tarih formda seçilince rezervasyon olur mu?** Form bir bilgi ve teklif talebidir. Tarih, salon ekibiyle görüşmede netleşir.
- **Otopark var mı?** Salonun geniş özel otoparkı vardır. İletişim sayfasından yol tarifini açabilirsiniz.
- **Salonu önceden görebilir miyim?** Telefon, WhatsApp veya teklif formuyla ziyaret için uygun zamanı sorabilirsiniz.

**Hızlı kazanımlar:** Görünür teklif süreci yaz, form başında aydınlatma bağlantısı eklemek için metin sahibini belirle, izinli iki referans iste.

## 8. Teknik Altyapı, Performans ve Güvenlik

### Yayın ve paket

- **[Kritik · M] Sunucu destekli üretim.** [Export ayrımı](../next.config.js#L7), [iş akışı](../.github/workflows/deploy.yml#L28). GitHub Pages mevcut statik yol. Önerilen üretim, Next.js dinamik API ve image optimizer destekleyen Node dağıtımı, kalıcı başvuru deposu ve CDN. Avrupa bölgesinden adaylar arasında Türkiye’den TTFB ve e-posta sağlayıcısı erişimi ölçülerek seçim yapılmalı. GitHub Pages yalnızca ayrı demo ise indekslenebilir kopya riski yönetilmeli. **Kabul:** HTTPS, HTTP/2 veya daha yeni anlaşma, Gzip/Brotli, canlı API ve optimize görseller doğrulanır.
- **[Orta · S] Cache ve boyut.** [Cache ayarı](../next.config.js#L73), [Next fontları](../app/layout.tsx#L19). Uzun immutable resim önbelleği dosya içeriği değişirken aynı isim kullanılıyorsa eski dosya gösterebilir. Hash/sürümlü medya, statik asset uzun cache, form yanıtları için uygun cache sınırı. `next/font` swap ve ağırlık sayısını koruyarak Türkçe karakter fallback ve LCP etkisini ölç. **Kabul:** Güncellenen fotoğrafın URL’si değişir, gereksiz font yüklemesi düşer, eski sayfa form yanıtı önbellekten gelmez.
- **[Orta · M] İlk yük ve görsel.** [Header logosu](../components/Header.tsx#L89), [Galeri lazy](../components/GalleryViewManager.tsx#L13), [Lightbox](../components/GalleryLightbox.tsx#L255). Yerel konsol, logoyu LCP adayı olarak işaretledi. Geliştirme uyarısını üretimde ölçmeden yalnızca logoya preload ekleme kararı verme. Galeri lightbox dinamik yükleniyor. Açılışta komşu görsellerin yükünün seçili görseli geciktirip geciktirmediğini ölç. **Kabul:** Ana LCP adayı ölçülür, optimizasyon ölçümle karşılaştırılır. [Web Vitals](https://web.dev/articles/vitals)

| Üretim derlemesi | İlk yük JS |
|---|---:|
| Ana sayfa | 105 kB |
| Salon | 102 kB |
| Galeri | 101 kB |
| Hizmetler | 104 kB |
| İletişim | 106 kB |
| Altı etkinlik sayfası | 101 kB |
| Ortak JS | 87,7 kB |

`npm run build` ve `npm run analyze` başarılı. Client bundle raporu üretildi. Edge analyzer paketi ayrıştıramadığı için yalnızca özgün modül boyutlarını gösterdi. `npm run check:assets` 0 kritik hata/0 optimizasyon uyarısı ve 413 KB PNG için WebP ipucu verdi. Bu rakamlar toplam transfer, Lighthouse puanı veya Core Web Vitals değildir.

### Güvenlik, veri ve operasyon

| Öncelik | Kanıt ve çözüm | Efor · kabul |
|---|---|---|
| Kritik | [API listesi](../app/api/contact/route.ts#L184), [kişi alanları](../lib/submissions.ts#L4). Kayıt okuma yüzeyini halka açık handler’dan ayır. Operasyon ekibinin yetkisini en az ayrıcalıkla ver. | M · Yetkisiz erişim verisiz hata verir. Yönetimli okuyucu kayıt altındadır. |
| Yüksek | [Dosya kayıt](../lib/submissions.ts#L25) ve [bildirim durumları](../app/api/contact/route.ts#L341). Yönetimli depolama, benzersiz talep kimliği, deneme kuyruğu, oluşan hatanın bildirimi ve sınırlı saklama. | M · Yedekten geri yükleme ve bildirim tekrar denemesi sentetik verilerle geçer. |
| Yüksek | [Spam doğrulama](../lib/spam-protection.ts), [POST](../app/api/contact/route.ts#L218). Honeypot, hız sınırı ve sanitizasyon var. Üretim çoklu instance dağıtımında ortak rate limit, payload boyutu, süre ve sunucu doğrulamasını test et. | M · Geçerli sentetik istek geçer, geçersiz veya aşırı istek kontrollü hata alır. |
| Yüksek | [Header konfigürasyonu](../next.config.js#L73). Uygulama başlıklarında CSP/HSTS ve clickjacking kuralı görülmedi. Platformun canlı başlıkları doğrulanmadı. CSP’yi report-only ile başlat, Google Maps iframe ve Next gereksinimlerini test et. HTTPS sonrası uygun HSTS, `frame-ancestors`, nosniff ve referrer policy. | M · Canlı başlıklar görülür. Galeri, paylaşım ve harita çalışır, üretimde istenmeyen çerçeveleme engellenir. |
| Yüksek | [Paket](../package.json) ve [sağlayıcı](../lib/email.ts#L26). Next 14 destek dışı. Audit DNS ile başarısız. Gizli değerler açılmadı. Ortam değerlerini sağlayıcı deposunda tut, izlenen JSON ve geçmişi kişisel veri açısından yetkili süreçte denetle. | L · Desteklenen sürüm, başarılı paket taraması, doğrulanmış gizli bilgi yönetimi ve veri tutma politikası. |
| Orta | [Form gizlilik metni](../components/BookingForm.tsx#L1196), [global temalama](../app/layout.tsx#L196). Form adı, telefon, isteğe bağlı e-posta ve not alır. Tema localStorage kullanır. GA4 eklenirse gerçek amaç ve çerez tercihi ayrıca tasarlanmalı. | M · Aydınlatma erişilebilir, gerekli tercihler uygulanır, ad/telefon/e-posta analitik ve URL’ye gönderilmez. [KVKK çerez rehberi](https://www.kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber) |

**Minimum test seti.** CI’da üretim build/lint, 15 canonical ve sitemap testi, 360/390/768/1440 taşma kontrolü, galeri Escape/fokus dönüşü, form geçerli/geçersiz/teslimat hatası/idempotency senaryoları. Uptime için ana sayfa, İletişim ve sitemap kontrolü. Sunucu hata oranı/teslimat başarısızlığı uyarıları kişisel veri içermeden kaydedilmeli. Yedek geri yükleme sentetik verilerle test edilmeli.

**Hızlı kazanımlar:** Halka açık yönetim işlevini kapatacak değişikliği Faz 1’e al, deploy sağlayıcısında başlıkları listele, bildirim ve kayıt hataları için kabul testleri yaz.

## 9. Eksikler Listesi (Gap List)

| # | Eksik / kanıt referansı | Kategori | Etki | Efor | Öncelik |
|---:|---|---|---|---|---|
| 1 | Başvuru listelemede yetki kontrolü · §1/8 | Güvenlik | Yüksek | M | Kritik |
| 2 | Kalıcı kayıt/teslimat başarısı ayrımı · §1/7 | Dönüşüm | Yüksek | M | Kritik |
| 3 | Tek çalışan alan adı ve sunucu yayını · §1/8 | Altyapı | Yüksek | M | Kritik |
| 4 | Kalıcı depolama, eşzamanlı yazım, yedek · §8 | Veri | Yüksek | M | Yüksek |
| 5 | Desteklenen framework ve paket denetimi · §8 | Güvenlik | Yüksek | L | Yüksek |
| 6 | NAP, doğrulanmış GBP ve harita pini · §5 | Yerel SEO | Yüksek | S | Yüksek |
| 7 | Form aydınlatması, saklama politikası · §7/8 | Güvenlik | Yüksek | M | Yüksek |
| 8 | Başarılı talep ve kanal ölçümü · §12 | Dönüşüm | Yüksek | M | Yüksek |
| 9 | Ana sayfa ve Salon’da ilk ekran mekân kanıtı · §3 | Tasarım | Yüksek | M | Yüksek |
| 10 | İzinli etkinlik öyküsü ve galeri ayrımı · §3/4 | İçerik | Yüksek | M | Yüksek |
| 11 | Sitemap değişiklik tarihi, canonical ve eski yollar · §5 | Teknik SEO | Orta | S | Orta |
| 12 | İlk HTML’de stabil randevu anchor’ı · §5 | Mobil | Orta | S | Orta |
| 13 | Kontrast, fokus ve gerçek cihaz testleri · §4/6 | Erişilebilirlik | Orta | M | Orta |
| 14 | Üretim mobil hız ölçümü ve görsel optimizasyonu · §6/8 | Performans | Yüksek | M | Yüksek |
| 15 | Doğrulanabilir müsaitlik ve PWA gerekçesi · §6/7 | Ürün | Düşük | L | Düşük |

S yaklaşık bir iş günü, M birkaç iş günü, L altyapı veya birden fazla teslimat gerektiren iş ölçeğidir.

**Hızlı kazanımlar:** #1–#3’ü açık yayın engeli olarak iş listesine al. #6, #11 ve #12 için kanıt ve sahip ata.

## 10. Önceliklendirilmiş Eylem Planı

| Faz ve iş | Sorumlu | İlgili alan | Kabul kriteri |
|---|---|---|---|
| 1 · Halka açık listeleme yüzeyini kapat | Geliştirici | [Contact API](../app/api/contact/route.ts) | Kimliksiz kullanıcı form kayıtlarını veya kişisel bilgiler görmez. |
| 1 · Başvuru kaydı ve bildirim güvenilirliği | Geliştirici + işletme | [API](../app/api/contact/route.ts), [depo](../lib/submissions.ts), [e-posta](../lib/email.ts) | Başarılı kayıt kalıcı ve tekil. E-posta hatası iş sahibine görünür ve kayıt korunur. |
| 1 · Prod barındırma ve alan adı | Geliştirici + işletme | [Next](../next.config.js), [Pages](../.github/workflows/deploy.yml) | Ana HTTPS adresi çalışır. Tek kanonik, 404 ve yönlendirmeler üretimde doğrulanır. |
| 1 · Güvenlik ve gizlilik | Geliştirici + veri sorumlusu | [Paket](../package.json), [başlıklar](../next.config.js), [form](../components/BookingForm.tsx) | Destekli sürüm, audit çıktısı, çalışan güvenlik başlıkları, erişilebilir aydınlatma. |
| 1 · SSG/SEO ve mobil yayın kontrolü | Geliştirici | [Sitemap](../app/sitemap.ts), [Layout](../app/layout.tsx), [İletişim](../app/iletisim/page.tsx) | 15 URL’de canonical ve meta uyumlu. Hedef URL canlı testte taranabilir. Form akışı ve tıklama boyutları geçer. |
| 2 · GBP, GSC, Bing ve dönüşüm olayları | İşletme + geliştirici | [İşletme verisi](../lib/venue-details.ts), [form](../components/BookingForm.tsx) | Profil doğrulanır, sitemap gönderilir ve analitik sentetik olayları tekilleştirir. |
| 2 · İlk ekran ve gerçek kanıt | Tasarım + işletme | [Hero](../components/CinematicHero.tsx), [galeri](../app/galeri/page.tsx), [Referanslar](../app/referanslar) | 390 px ilk ekran kriteri, iki izinli etkinlik örneği ve gerçek medya. |
| 2 · Yerel kayıt temizliği ve yorum süreci | İşletme | [İletişim](../app/iletisim/page.tsx), GBP/dizin hesapları | Kullanılan dizinler resmi adres ve numarayla eşleşir. QR ve cevap süreci hazır. |
| 3 · Rehber, iş birlikleri, optimizasyon | İçerik + işletme + geliştirici | [Rehber](../app/rehber/page.tsx), [Hizmetler](../app/hizmetler/page.tsx), GSC/GA4 | 12 haftalık takvimden onaylı içerikler yayınlanır. Organik URL eşleşmesi ve iletişim oranları veriyle değerlendirilir. |
| 3 · Saha performansı ve seçmeli geliştirmeler | Geliştirici | [Performans](../PERFORMANCE.md), GSC ve PageSpeed | Yeterli veri varsa p75 karşılaştırması yapılır. Müsaitlik, 360° ve mobil bar ancak gerçek ihtiyaç ve bütçeyle deneylenir. |

**Hızlı kazanımlar:** Kritik işlerin sırasını sabitle. İlk yayına çıkış ölçüm tarihini ve sorumluları kaydet.

## 11. Canlıya Alma Kontrol Listesi (Go-Live Checklist)

- [ ] Resmi alan adı, DNS ve TLS doğrulandı. HTTP, www ve eski geçerli URL’ler tek adımda doğru hedefe gidiyor.
- [ ] Sitemap yalnızca 200 dönen, dizine açık canonical üretim adresleri içeriyor. Robots normal içerik ve görselleri engellemiyor. Rastgele adres gerçek 404 dönüyor.
- [ ] Ana sayfa ve düğün hedefi Search Console canlı URL denetiminde. OG, favicon ve iki temel JSON-LD örneği doğrulandı.
- [ ] Korumasız kayıt okuma yüzeyi kapalı. Saklama süresi, erişim yetkisi, yedek ve uyarılar test edildi.
- [ ] Sentetik form talebi kalıcı kayda düştü ve bildirim test alıcısına ulaştı. Başarısız kayıt/hata senaryosu ayrı doğrulandı. SPF, DKIM ve gerekiyorsa DMARC ve teslimat logları işletme alan adı için kontrol edildi.
- [ ] Telefon, WhatsApp, konum ve yol tarifi resmi işletmeye çözülüyor. Profilde adres ve pin eşleşiyor.
- [ ] 360, 390, 412, 768 ve 1440 px ile gerçek iOS/Android testleri. Menü, modal, klavye, azaltılmış hareket, kontrast, zoom ve form doğrulaması geçiyor.
- [ ] Üretim yavaş mobil performans örneği var. İlk görsel kaymasız, video yalnızca performans sözleşmesine göre yükleniyor.
- [ ] Aydınlatma metni, görsel yayın izinleri ve analitik tercihleri teyit edildi.
- [ ] Canlı izleme, kayıt hatası uyarısı, ilk gün kontrolü ve erişilebilir geri alma yolu hazır.

**Hızlı kazanımlar:** Kurgusal verili test talebi ve iki ayrı e-posta hata senaryosunu yayın testine ekle.

## 12. Canlı Sonrası İzleme ve Ölçüm Planı

| Gösterge / olay | Kaynak | Ölçüm yaklaşımı |
|---|---|---|
| Ana sorgu ve yakın gruplar | Search Console | Haftalık, Türkiye ve mobil. Gösterim, tıklama, CTR, ortalama konum ve seçilen açılış URL’si. Marka ve hizmet kümelerini ayrı tut. |
| Google Haritalar görünürlüğü | GBP performansı ve sabit Polatlı konum kontrolü | Profil etkileşimleri ve standart konumlardaki ilk üç görünümü ayrı takip et. Tek cihaz sonucunu tüm Polatlı’ya genelleme. |
| `click_phone`, `click_whatsapp`, `click_directions` | GA4 | Genel kanal ve yüzey gönder. Tıklamayı arama veya sohbet tamamlandı olarak sayma. |
| `booking_start`, `booking_step_complete` | GA4 | Form başlangıcı ve adım numarası. Alan değeri veya serbest metin taşıma. |
| `generate_lead` | Kalıcı kayıt sonrası GA4, işletme kayıtları | Tekil, kişisel veri içermeyen referansla bir kez. Hatalı ve spam talepleri sayma. Telefon/WhatsApp için işletme tarafından doğrulanmış talebi ayrı say. |
| Başvuru sağlığı | API ve e-posta sağlayıcısı | Başarılı kayıt, başarısız kayıt, geciken bildirim, form tamamlama ve dönüş süresi. |
| Core Web Vitals | PSI/CrUX, GSC ve varsa onaylı RUM | Mobil p75 LCP ≤2,5 sn, CLS ≤0,1, INP ≤200 ms. Projenin daha sıkı CLS kaymasız ilk yük hedefi ayrıca kontrol edilir. Veri azsa numuneyi bildir. [Web Vitals](https://web.dev/articles/vitals) |

**Ritim.** İlk 48 saat: cevap kodu, API hata oranı, canlı Inbox, profil web bağlantısı. İlk dört hafta: haftalık sorgu ve görünürlük kaydı, form hataları, yayınlanan içerik ve GBP etkinlikleri. 30–90 gün: aylık teyitli talep, cihaz, sayfa ve kanal kırılımı. Dizin dışı URL veya kayıt hatası oluşursa aynı gün triage. İşletme tarafından kabul edilecek geri dönüş süresi ve dönüşüm hedefi ilk ayın başında tanımlanmalı. Örnek UTM seti `utm_source=google&utm_medium=organic&utm_campaign=gbp`, QR için `utm_source=venue_qr&utm_medium=qr&utm_campaign=visit`. Kullanıcı tarafından paylaşılan URL’lere kişisel ayrıntı ekleme.

**Hızlı kazanımlar:** Haftalık ölçüm notu için anahtar kelime, açılış URL’si, organik görünüm, yerel görünüm ve teyitli talep kolonları belirle.

## 13. Ek

### URL, metadata ve iç bağlantı haritası

Aşağıdaki başlıklar tam HTML title olarak kullanılabilir. Şablondan tekrar marka eki gelmesini engellemek için gerekli sayfalarda absolute title kullan. 404 satırı özel ekran için, indekslenebilir URL önerisi değildir. Yalnızca özgün içerik hazırlanabildiğinde önerilen yeni adresler açılmalı.

| Sayfa | Önerilen title | Önerilen meta description | Önerilen H1 | İçerik ve iç bağlantı |
|---|---|---|---|---|
| / | Köşk Düğün Salonu · Polatlı, Ankara | Ankara Polatlı’da 1.000 kişilik kolonsuz kapalı salonu keşfedin. Düğün, nişan ve diğer davetler için Köşk’e ulaşın. | Köşk Düğün Salonu | Marka, fotoğraf, üç özellik, Düğün ve İletişim |
| /salon | Salon Özellikleri ve Otopark · Köşk Polatlı | Köşk’ün Polatlı’daki kapalı salonunu, 6,5 metre tavanını, kolonsuz mimarisini ve özel otoparkını inceleyin. | Köşk’ün salonu ve olanakları | Mimari, erişim, altyapı. Galeri ve Ziyaret |
| /galeri | Salon Fotoğraf Galerisi · Köşk Polatlı | Köşk Düğün Salonu’nun panoramasını, sahnesini, dans pistini ve gerçek davetlerden fotoğrafları görün. | Köşk Düğün Salonu fotoğraf galerisi | Gerçek görsel, tür filtresi. Salon ve Ziyaret |
| /hizmetler | Düğün ve Davet Hizmetleri · Köşk Polatlı | Polatlı’da düğün, kına, nişan, sünnet, mezuniyet ve kurumsal davetleri inceleyin. Tarih ve teklif isteyin. | Davetinizi Köşk’te planlayın | Altı tür, ayrıntı sayfaları, tür seçili form |
| /rehber | Polatlı Düğün Planlama Rehberi · Köşk | Polatlı’da düğün salonu seçimi, keşif, seans ve teklif için dikkat edilecek adımları inceleyin. | Polatlı düğün planlama rehberi | Yerel karar, bütçe, tarih. Düğün ve SSS |
| /hakkimizda | Köşk Düğün Salonu Hakkında · Polatlı | Köşk Düğün Salonu’nu ve Polatlı’daki salonumuzu tanıyın. Davet planlaması ve salon ziyareti hakkında bilgi alın. | Köşk Düğün Salonu hakkında | Ekip ve tarihçe. Salon, Referanslar, İletişim |
| /sss | Köşk Düğün Salonu Sıkça Sorulan Sorular | Kapasite, park, tarih, ziyaret ve yemekli düğün hakkında Köşk Düğün Salonu’na sık sorulan soruların yanıtları. | Köşk hakkında sıkça sorulan sorular | İşletme yanıtları. Salon, Düğün, Referans |
| /referanslar | Misafir Yorumları ve Davetler · Köşk Polatlı | Köşk Düğün Salonu’ndaki davetleri inceleyin ve Polatlı’daki salonun Google Haritalar yorumlarına ulaşın. | Köşk’te misafir deneyimleri | İzinli etkinlik öyküsü. Galeri, Google, İletişim |
| /iletisim | İletişim ve Teklif · Köşk Düğün Salonu Polatlı | Köşk Düğün Salonu Polatlı adresi, telefon ve WhatsApp bilgileri. Müsait tarih sorun, teklif alın veya keşif talebi oluşturun. | İletişim ve keşif randevusu | Telefon/WA/rota, form, aydınlatma |
| /polatli-dugun-salonu | Polatlı Düğün Salonu · Köşk Düğün Salonu | Polatlı’da 1.000 kişilik kolonsuz kapalı salon, geniş özel otopark ve yemekli düğün seçeneği. Köşk’ten tarih ve teklif alın. | Polatlı’da 1.000 kişilik kolonsuz düğün salonu | Panorama, kapasite, yemekli, teklif. Salon, Rehber ve İletişim |
| /polatli-kina-gecesi-salonu | Polatlı Kına Gecesi Salonu · Köşk | Polatlı’da kına geceniz için Köşk’ün sahnesini ve dans pistini görün. Merasim, oturma düzeni ve teklif ayrıntılarını görüşün. | Polatlı kına gecesi salonu | Akış, gerçek kına görseli, kına formu |
| /polatli-nisan-soz-salonu | Polatlı Nişan ve Söz Salonu · Köşk | Polatlı’da söz ve nişan töreni için Köşk’ün merasim alanını, misafir düzenini ve fotoğraf köşesini inceleyin. | Polatlı nişan ve söz salonu | İzinli kurulum, temalar, nişan formu |
| /polatli-sunnet-dugunu-salonu | Polatlı Sünnet Düğünü Salonu · Köşk | Köşk’ün Polatlı’daki kapalı salonunda sünnet düğünü planlayın. Merasim, ikram ve davetli düzeni için teklif isteyin. | Polatlı sünnet düğünü salonu | Mahremiyete uygun görsel, merasim, sünnet formu |
| /polatli-mezuniyet-balosu-mekani | Polatlı Mezuniyet Balosu Mekânı · Köşk | Polatlı’da mezuniyet töreni ve kutlama için Köşk’ün salonunu ve sahnesini inceleyin. Okulunuz için teklif alın. | Polatlı mezuniyet balosu mekânı | Tören akışı, teknik ihtiyaç, mezuniyet formu |
| /polatli-kurumsal-davet-salonu | Polatlı Kurumsal Davet Salonu · Köşk | Polatlı’da gala, toplantı ve kurum etkinliği için Köşk’ün sahne ve oturma düzenini inceleyin. Teknik ihtiyaçlarınızla teklif alın. | Polatlı kurumsal davet salonu | Program, teknik kapsam, kurumsal form |
| Özel 404 | Sayfa Bulunamadı · Köşk | Aradığınız sayfa bulunamadı. Köşk Düğün Salonu’nun ana sayfasına, galerisine veya iletişim bölümüne dönün. | Aradığınız sayfa bulunamadı | 404, noindex. Ana Sayfa, Galeri, İletişim |
| /rehber/dugun-salonu-ziyareti | Polatlı’da Düğün Salonu Ziyaret Rehberi · Köşk | Polatlı’da salon gezmeden önce kapasite, park, sahne ve rezervasyon için kullanabileceğiniz kontrol listesini inceleyin. | Polatlı’da düğün salonu ziyaret rehberi | Onaylı giriş/seans bilgisi, kontrol listesi. Salon ve İletişim |
| /rehber/dugun-teklifi-ve-maliyet | Polatlı Düğün Teklifini Ne Belirler? · Köşk | Tarih, seans, davetli sayısı ve hizmet kapsamının Polatlı’da düğün teklifini nasıl etkilediğini öğrenin. | Polatlı’da düğün maliyetini neler etkiler? | Fiyat örneği onaylanırsa tarih ve koşul. Düğün ve Rehber |
| /rehber/dugun-tarihi-secimi | Düğün Tarihi Seçimi ve Seanslar · Köşk | Düğün tarihi seçerken hafta içi, hafta sonu, gündüz ve akşam seansları için göz önünde bulundurulacak noktalar. | Düğün tarihi ve seansı nasıl seçilir? | Gün ve saat, ulaşım, takvim belirsizliği. Rehber ve İletişim |
| /gizlilik | Kişisel Veri Aydınlatma Metni · Köşk | Köşk Düğün Salonu’nun iletişim ve teklif talebi süreçlerindeki kişisel veri işleme bilgilerini inceleyin. | Kişisel veri aydınlatma metni | Hukuki metin, veri sorumlusu ve ilgili kişi başvuru yolu. Form ve Footer |

### İlk 12 hafta için içerik takvimi

| Hafta | Yayın / güncelleme | Gerekli veri ve hedef |
|---:|---|---|
| 1 | Düğün ve ana sayfa gerçek panorama | Onaylı geniş çekim. Düğün sayfasına iç bağlantı. |
| 2 | Salon girişi, park ve yol tarifi | Kapı/pin ve özel park görseli, GBP fotoğrafı. |
| 3 | Salon ziyareti kontrol listesi | Gerçek ziyaret adımları, İletişim bağlantısı. |
| 4 | İzinli düğün öyküsü | Çift izni, gerçek fotoğraf, galeri ve Düğün bağlantısı. |
| 5 | Yemekli düğün teklif etkenleri | İşletme onayıyla kapsam ve servis akışı, yemek listesi yok. |
| 6 | Nişan/söz örnek kurulumu | İzinli merasim görseli, nişan teklifi. |
| 7 | Kına akışı ve görsel seçkisi | Gerçek kına fotoğrafı, kına teklifi. |
| 8 | Tarih ve seans kararı | İşletmenin teyit ettiği seanslar, rezervasyon farkı. |
| 9 | Sünnet hazırlığı | Çocuk mahremiyeti korunmuş salon veya düzen görseli. |
| 10 | Okul mezuniyet kontrol listesi | Program ve teknik ekip bilgisi, mezuniyet sayfası. |
| 11 | Kurumsal davet hazırlığı | Teyitli sahne ve projeksiyon bilgisi. |
| 12 | Rehber/SSS revizyonu | GSC sorguları ve işletmenin sık aldığı teyitli sorular. |

### Üretime aday JSON-LD örneği

Örnek mevcut canonical alan adına dayanır. Yayın öncesi domaine, görselin açılmasına ve harita hedefinin işletme kaydını seçmesine bak. Çalışma saatini, koordinatı ve ek sosyal profilleri teyit sonrası ekle. SSS örnekleri §7’de kullanıcı metni olarak verildi. FAQPage kullanılacaksa görünür soru ve cevaplara birebir dayanması gerekir, Google zengin sonuç hedefi değildir.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["EventVenue", "LocalBusiness"],
      "@id": "https://koskdugunsalonu.com/#venue",
      "name": "Köşk Düğün Salonu",
      "url": "https://koskdugunsalonu.com/",
      "telephone": "+905382969079",
      "maximumAttendeeCapacity": 1000,
      "logo": "https://koskdugunsalonu.com/kosk_logo.jpg",
      "image": "https://koskdugunsalonu.com/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp",
      "hasMap": "https://www.google.com/maps/search/?api=1&query=Polatl%C4%B1%20K%C3%B6%C5%9Fk%20D%C3%BC%C4%9F%C3%BCn%20Salonu%20G%C3%BClveren%20Kutluhan%202%2F2",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Gülveren, Kutluhan Sk. No: 2/2",
        "postalCode": "06960",
        "addressLocality": "Polatlı",
        "addressRegion": "Ankara",
        "addressCountry": "TR"
      }
    },
    {
      "@type": "WebSite",
      "@id": "https://koskdugunsalonu.com/#website",
      "name": "Köşk Düğün Salonu",
      "url": "https://koskdugunsalonu.com/",
      "inLanguage": "tr-TR",
      "publisher": {"@id": "https://koskdugunsalonu.com/#venue"}
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://koskdugunsalonu.com/polatli-dugun-salonu#breadcrumb",
      "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Ana sayfa", "item": "https://koskdugunsalonu.com/"},
        {"@type": "ListItem", "position": 2, "name": "Davet hizmetleri", "item": "https://koskdugunsalonu.com/hizmetler"},
        {"@type": "ListItem", "position": 3, "name": "Polatlı Düğün Salonu", "item": "https://koskdugunsalonu.com/polatli-dugun-salonu"}
      ]
    }
  ]
}
```

**Hızlı kazanımlar:** Mevcut title taslaklarını onaylat, işletme şeması saat/pin teyidini al, ilk iki haftanın fotoğraflarını seç.

## Eksik Bilgiler

- Ana alan adı sahipliği, DNS ve yayın sağlayıcısı yönetim erişimi.
- Google İşletme Profili mülkü, kısa yorum linki, kategori, giriş pini, ziyaret ve tatil saatleri. Yandex kayıtlarının aynı işletmeye ait olup olmadığı.
- Gerçek paket kapsamı ve varsa onaylanabilir fiyat bilgisi. Yemekli seçeneğin kapsamı görüşmede kalacak şekilde teyit.
- Erişilebilir giriş, rampa, tuvalet, teknik olanak ve gelin odası için yerinde doğrulama.
- Gerçek davet fotoğrafları ve yayın izni, ekibin isim ve fotoğraf izni, onaylı işletme öyküsü.
- Teklif alıcısı, teslimat sağlayıcısı, kayıt saklama ve silme süresi, veri sorumlusu ve onaylı aydınlatma metni.
- Booking takvimi sahibi ve ayrı çalışma saatleri varsa güncellenme yöntemi.
- Search Console, Bing ve varsa analitik erişimi. Mevcut gerçek dönüşüm ve ziyaret kaynaklarının başlangıç verisi.

## Ben (proje sahibi) ne yapmalıyım?

1. Alan adı ve hosting yönetim erişimini doğrula. Form bildirimlerini alacak kişiyi ve posta kutusunu belirle.
2. Google İşletme Profili’ni sahiplen. Ekran görüntüsünden kategori, adres, pin ve saatleri teyit et. Haritalar’daki gerçek yorum linkini paylaş.
3. Salon girişi, otopark, ana salon panoraması, sahne ve gerçek davetlerden yayın izinli fotoğraflar sağla. Nişan ve kınadan birer örnek seç.
4. Talep/yanıt sürecini, seansları, yemekli teklifin kamuya açık bölümünü ve erişilebilirlik bilgilerini teyit et.
5. Veri sorumlusu, başvuru saklama süresi ve müşteri aydınlatmasını belirle. Geliştirme başlayana kadar bu belgeyi yayın kontrol listesi olarak kullan.

**Hangi fazdan başlayıp uygulamaya geçelim?**
