# Köşk Düğün Salonu · Faz 1 sonuçları

**7 Aralık 2026.** Bu rapor, analizdeki Faz 1 için yerel kod ve doğrulama sonuçlarını içerir. **Canlı yayına hazır durumu henüz sağlanmadı.** Hosting ile Next.js sürüm geçişi işletme sahibi kararıyla ertelendi. Canlı e-posta, uyarı kanalı, TLS, DNS ve indekslenme canlı ortamda açık kalıyor. Gerçek başvuru verileri incelenmedi veya taşınmadı.

## Adım 1 · Başvuru kayıtlarına erişim

- **Kanıt:** Önceki GET dalında başvuru listesi kimlik veya yetki kontrolü yapılmadan depodan okunup yanıta ekleniyordu. Bu bulgu kaynak kodundan doğrulandı. Eski sürüme, gerçek dosyayı okuyabilecek bir istek gönderilmedi.
- **Değişen dosyalar:** [Contact API](../app/api/contact/route.ts), [depolama](../lib/submissions.ts), [PostgreSQL şeması](../db/001_contact_submissions.sql). Halka açık listeleme kaldırıldı. Örnek e-posta önizlemesi yalnız geliştirme ortamında ve önizleme amacıyla erişilebilir. Yönetim ekranı eklenmedi. PostgreSQL tablosunda halka açık yetkiler kaldırıldı ve satır düzeyinde güvenlik etkin.
- **Test:** Geçici yerel üretim sunucusunda eski listeleme isteği **HTTP 404 ve boş gövde** döndürdü. İzole kurgusal veri tabanı testinde yetkisiz rol kayıt okuyamadı. Geliştirme önizlemesinin yalnızca örnek veriyle açıldığı doğrulandı.
- **Kabul:** Geçti. Git’te izlenen `data/submissions.json` dosyasında kişisel veri olabilir. İçerik açılmadı. Veri sorumlusu incelemeden sonra yerel dosyayı koruyarak Git takibinden çıkarmayı ve ignore kuralını değerlendirmeli. Geçmiş temizliği gerekiyorsa yedek, ekip koordinasyonu ve açık onayla ayrı işlem yapılmalı. Dosyanın Git takibinden çıkarılması önceki commit’leri temizlemez.

## Adım 2 · Form teslimatı

- **Değişen dosyalar:** [Form](../components/BookingForm.tsx), [API](../app/api/contact/route.ts), [form sözleşmesi](../lib/contact-contract.ts), [e-posta](../lib/email.ts), [bağımsız uyarı işlevi](../lib/contact-alert.ts).
- **Davranış:** Form ancak veri tabanının onayladığı bir kayda karşılık gelen takip referansını alınca başarı gösterir. Kayıt doğrulanamazsa tekrar deneme ve telefon seçeneği sunulur. Kayıt başarılı ancak e-posta başarısızsa ekranda kayıt başarı durumu ve iletişim alternatifi görünür. Sunucu, yapılandırılmış bağımsız HTTPS kanalına yalnızca teknik olay ve referans gönderir. Uyarı kanalı yoksa veya hata verirse durum depoda ve sunucu logunda kaydedilir.
- **Tekrar gönderim:** Aynı form verisiyle yeniden denemede istemci aynı anahtarı kullanır. Veri tabanındaki benzersiz anahtar kopyayı önler. Anahtarla farklı içerik gelirse 409 döner. E-posta işlemi atomik olarak yalnız bir istek tarafından devralınabilir. Bu fazda zamanlanmış gönderim tekrarları yoktur. İşletme başarısız ve uzun süre bekleyen kayıtları yetkili veri tabanı erişiminden izlemelidir.
- **Test:** İzole PostgreSQL motorunda başarısız kayıt 503 verdi. Başarısız e-posta simülasyonunda kayıt korundu ve kurgusal HTTPS webhook uyarıyı aldı. Aynı anahtarla eşzamanlı istekler aynı referansı döndürdü, tek e-posta denemesi oldu. Kurgusal başarılı bildirim sonucu da doğrulandı. Gerçek e-posta/harici webhook gönderilmedi. Analitik eklenmedi. Başarı sözleşmesindeki `accepted: true` ve takip referansı Faz 2 tüketimine hazır.
- **Kabul:** Yerelde geçti. Canlı işletme uyarısı için `CONTACT_ALERT_WEBHOOK_URL` ve e-posta sağlayıcısı ayarları gerekiyor.

## Adım 3 · Kalıcı depolama

Önceki JSON akışı tüm dosyayı okuyup yeniden yazıyordu. İki yazım aynı kopyayı okuyunca son yazım diğer kaydı kaybedebiliyordu. Kalıcı diski olmayan dağıtımda dosyanın sonraki çalıştırmada korunması da güvence altında değildi.

| Alternatif | Maliyet/kurulum | Türkiye erişimi ve yedek | Karar |
|---|---|---|---|
| Yönetilen PostgreSQL | Neon ve Supabase ücretsiz başlangıç planı sunuyor. Servis, bağlantı ve migration ayarı gerekir. Kota ve uyku koşulları canlı hesapta teyit edilir. | Aday Avrupa bölgesinden Türkiye bağlantı süresi ölçülmeli. Yedekleme ve geri dönüş planı seçilen katmana göre doğrulanmalı. | PostgreSQL arayüzü uygulandı. Sağlayıcı seçilmedi. |
| SQLite ve kalıcı disk | Ayrı veri tabanı servisi gerektirmez. Sunucu veya kalıcı disk maliyeti olabilir. Tek sunucuda kurulum basit. | Sunucunun Türkiye gecikmesine bağlı. Düzenli çevrimdışı yedek ve geri yükleme testi işletmeye kalır. | Kalıcı diskli tek sunucuya bağlanma gerektirir. |
| Yönetilen Redis | Başlangıç kotası sağlayıcıya bağlı. Atomik koşullu yazım mümkün. | Bölge ve gecikme ölçülmeli. Disk kalıcılığı, kayıt saklama ve geri yükleme katman bazında kontrol edilmeli. | Başvuru/yedek ve kuyruk davranışını ayrı yapılandırma yükü var. |

[Neon planları](https://neon.com/pricing) · [Supabase planları](https://supabase.com/pricing) · [PostgreSQL benzersiz kısıtlar](https://www.postgresql.org/docs/current/ddl-constraints.html)

- **Değişen dosyalar:** [depolama](../lib/submissions.ts), [SQL kurulumu](../db/001_contact_submissions.sql), [paket](../package.json), [kilit dosyası](../package-lock.json), [örnek ortam](../.env.example), [kurulum notları](../README.md).
- **Test:** Yalnız sentetik kayıtlarla ve ayrı PostgreSQL uyumlu test motoruyla aynı anahtarda iki paralel istek bir kayıt üretti. İki farklı anahtarda paralel iki istek iki ayrı kayıt üretti. Yeniden gönderilen farklı içerik 409 verdi.
- **Kabul:** Yerelde geçti. Üretimde ayrı depo, `DATABASE_URL`, SQL kurulumu, yedek ve geri yükleme testi gerekiyor. Eski JSON için otomatik içe aktarma yok.

## Adım 4 · Hosting ve alan adı

- **Değişen dosyalar:** [kurulum notları](../README.md) ve [ortam örneği](../.env.example). [.github/workflows/deploy.yml](../.github/workflows/deploy.yml) ve DNS değiştirilmedi. Hosting kararı ertelendi.
- **Seçenekler:** Vercel Pro veya uygun ticari Node/serverless sağlayıcısı API ve görsel pipeline’ı sunar, kalıcı veritabanı dışarıda tutulur. Vercel Hobby ticari kullanıma uygun değildir. VPS, süreç ve TLS kontrolü sağlar, güncelleme ve izleme sorumluluğu işletmeye kalır. GitHub Pages statik sürümü API çalıştırmaz ve mevcut export ayarı `next/image` optimizasyonunu kapatır. Statik demo kalırsa noindex veya kaldırma ayrıca kararlaştırılmalı. [Vercel Hobby kuralları](https://vercel.com/docs/limits/fair-use-guidelines) · [Next ayarları](../next.config.js)
- **Test:** Geçici yerel üretimde ana adres 200, rastgele URL gerçek 404, optimize resim isteği 200 ve `image/avif`. API davranışı ayrı sentetik testte geçti.
- **Kabul:** Yerel üretim geçti. Canlı ortam bekliyor. Alan adı, www/non-www ve HTTP→HTTPS için ana canonical hedefe tek adımlı 301/308 ancak sağlayıcı seçildikten sonra ayarlanıp ölçülebilir.

## Adım 5 · Başlıklar ve bağımlılıklar

- **Değişen dosyalar:** [Next ayarları](../next.config.js), [istek sınırları](../lib/contact-request.ts), [API](../app/api/contact/route.ts), [ortam örneği](../.env.example). Üretim sunucusunda nosniff, strict-origin-when-cross-origin, X-Frame-Options DENY ve Content-Security-Policy-Report-Only var. Report-Only politikasında frame-ancestors ve Google Maps iframe kaynağı tanımlı. HSTS, yalnızca HTTPS doğrulanıp `ENABLE_HSTS=true` verildiğinde eklenir.
- **Test:** Yerel üretim HTTP başlıkları doğrulandı. Tarayıcıda next/font Fraunces yükü, Google Haritalar iframe’i, galeri ve Salon açılır etkileşimi çalıştı. İncelenen konsolda CSP uyarısı görünmedi. Zorlayıcı CSP moduna geçilmedi. Kurgusal API testinde 8 KiB üzeri gövde 413, üç saniye içinde tamamlanmayan gövde 408 döndürdü.
- **Rate limit:** [mevcut sayaç](../lib/spam-protection.ts) Node sürecinin belleğinde. Instance’lar arasında paylaşılmaz. Hosting seçildiğinde platformun ortak hız sınırı veya PostgreSQL’de süreli/atomik sayaç önerilir. İstemci IP’si yalnızca seçilen platformun doğruladığı proxy başlığından alınmalı.
- **Audit:** Tam ağaçta **19** paket bulgusu: 2 kritik, 5 yüksek, 12 orta. Üretim ağacında **3**: 1 kritik, 1 yüksek, 1 orta. Next üretim kritik kaydı nedeniyle canlı yayın engeli açık. Audit düzeltmesi çalıştırılmadı.
- **Sürüm seçenekleri:** 16 LTS kalıcı hedef. Yaklaşık 2–4 iş günü, Node 20.9+ mevcut Node 24 ile uyumlu; async App Router istek API’leri, ESLint CLI, React eş bağımlılıkları, bundler ve statik/dinamik çıktı kontrolü gerekli. 15 LTS yaklaşık 1–2 iş günlük ara geçiş olabilir, sonraki yükseltme de gerekir. Sürüm değişikliği ayrı onaylı dal/commit ve regresyonlarla yürütülmeli. Mevcut 14.2.15 için ertelenen karar doğrultusunda sürüm değiştirilmedi. [Next.js destek politikası](https://nextjs.org/support-policy) · [Next.js 16 yükseltme rehberi](https://nextjs.org/docs/app/guides/upgrading/version-16)
- **Kabul:** Yerel başlıklar, CSP raporlama modu ve gövde sınırları geçti. Canlı HSTS, dağıtık rate limit ve güvenlik denetiminin temizlenmesi açık.

## Adım 6 · KVKK aydınlatma taslağı

- **Değişen dosyalar:** [Gizlilik sayfası](../app/gizlilik/page.tsx), [stil](../app/gizlilik/page.module.css), [form](../components/BookingForm.tsx), [footer](../components/Footer.tsx), [sitemap](../app/sitemap.ts). Unvan, iletişim, işleme şartı ve saklama süresi alanları `[DOLDURULACAK]`. Sayfa altı nihai hukuki metin olmadığı bilgisini taşır.
- **Test:** Üretim tarayıcısında ilk adımdan önce form bağlantısı, açılan taslak sayfası ve boş alanlar doğrulandı. Footer linki, title/description ve sitemap kaydı üretim HTML’inde kontrol edildi.
- **Kabul:** Form doldurulmadan önce erişim geçti. Taslak istek doğrultusunda sitemap’te bulunuyor ve inceleme tamamlanana kadar noindex taşıyor. Bu geçici kombinasyon Search Console’da dizine alınma istisnası gösterebilir. İşletme onayı alındığında noindex ve sitemap kararı birlikte güncellenmeli. Bu metin hukuki onay yerine geçmez. [KVKK aydınlatma yükümlülüğü](https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-)

## Adım 7 · SEO ve mobil bağlantılar

- **Değişen dosyalar:** [layout](../app/layout.tsx), [ortak işletme verisi](../lib/venue-details.ts), [metadata üretici](../lib/og.ts), [etkinlik verileri](../lib/landing-pages), [etkinlik şablonu](../components/EventLanding.tsx), [404](../app/not-found.tsx), [sitemap](../app/sitemap.ts), [form hedefi](../app/iletisim/page.tsx). Mevcut sayfa metadata’ları rapor tablosuyla eşlendi. Hakkımızda, İletişim, Rehber ve etkinlikler aynı işletme `@id` değerini referanslıyor. Teyitsiz saat, koordinat ve fiyat aralığı şemadan çıkarıldı. Derleme zamanını kullanan lastModified değerleri kaldırıldı, bilinen içerik tarihleri tutuldu.
- **Test:** 15 mevcut sayfa, gizlilik ve 404 HTML’i karşılaştırıldı. Title, açıklama uzunlukları ve benzersizlik, canonical, tek JSON-LD işletme tanımı, sitemap, noindex ve ilk HTML’de teklif anchor’ı geçti. Yerel üretim tarayıcısında kına türü korundu ve `#randevu-formu` açıldı.
- **Kabul:** Yerelde geçti. Sitemap keşfi ve Google dizin seçimi canlı Search Console erişimiyle doğrulanmalı.

## Son doğrulama

- `npm run build`, `npm run analyze`, `npm run lint`, `npm run check:assets` ve `git diff --check` geçti. İlk kısıtlı derleme Google Fonts DNS erişiminden başarısız oldu, ağ erişimli tekrar geçti. Derleme isteğe bağlı sharp önerisi gösterdi. Yerel AVIF yanıtı çalıştı.
- Projede mevcut `test` betiği yok. `npm run test --if-present` tamamlandı. Ayrı sentetik entegrasyon testleri erişim, SQL eşzamanlılığı, bildirim, gövde sınırı, takip referansı ve HTML koşullarını doğruladı.
- `npm audit` çalıştı ve açık bulgular nedeniyle sıfırdan farklı çıkış verdi. Canlı deploy, gerçek başvuru verisi, canlı bildirim ve Search Console bu çalışmada işlenmedi.

## Bana sorulacaklar

1. Ücretsiz veya düşük maliyetli ticari kullanım için hangi hosting/alan adı yönetimi kullanılacak? Sonra PostgreSQL bölgesi, kota ve yedekleme planı seçilecek.
2. Hangi gönderici posta alan adı, bildirim alıcısı ve e-postadan bağımsız HTTPS uyarı kanalı kullanılacak? Gizli değerleri chat yerine hosting ortamına girin.
3. Resmi veri sorumlusu unvanı, tebligat adresi, başvuru kanalı, hukuki işleme şartı, saklama süresi ve varsa yurt dışı aktarım koşulları nedir?
4. Yayınlanabilecek ziyaret saatleri, teyitli harita noktası/koordinatı ve isteniyorsa doğrulanmış fiyat aralığı nedir? Bunlar şimdilik şemada boş.
5. İzlenen eski JSON’un veri sorumlusu kim ve saklama/geçmiş temizliği kararını kim onaylayacak?

## Faz 2 öncesi işletme sahibi kontrolü

Hosting ve desteklenen Next.js geçişini ayrı onayla, canlı PostgreSQL ve uyarı kanalını kur, aydınlatma alanlarını doldur ve canlı TLS/redirect/teslimat kontrolünü tamamla. Kritik üretim audit bulgusu kapanmadan siteyi yayına hazır kabul etme.

**Faz 2’ye geçelim mi?**
