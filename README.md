# Köşk Düğün Salonu

## Ekran seçkisi

<table>
  <tr>
    <th scope="col">Polaroid vitrin</th>
    <th scope="col">Koyu tema</th>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshots/polaroid-vitrin-ekran-masaustu.webp"><img src="docs/screenshots/polaroid-vitrin-ekran-masaustu.webp" alt="Masaüstünde Polaroid fotoğraf vitrini" width="320"></a></td>
    <td align="center"><a href="docs/screenshots/kosk-alt-bilgi-masaustu.webp"><img src="docs/screenshots/kosk-alt-bilgi-masaustu.webp" alt="Koyu temada noktalı KÖŞK yazısı" width="320"></a></td>
  </tr>
  <tr>
    <th scope="col">Mobil salon turu</th>
    <th scope="col">Mobil fotoğraf penceresi</th>
  </tr>
  <tr>
    <td align="center"><a href="docs/screenshots/salon-turu-mobil.webp"><img src="docs/screenshots/salon-turu-mobil.webp" alt="Telefonda salon turunun seçim şeridi ve salon fotoğrafı" width="160"></a></td>
    <td align="center"><a href="docs/screenshots/galeri-fotograf-penceresi-mobil.webp"><img src="docs/screenshots/galeri-fotograf-penceresi-mobil.webp" alt="Telefonda açık galeri fotoğrafı ve gezinme okları" width="160"></a></td>
  </tr>
</table>

## Yerel kurulum

GitHub Actions dağıtımında kullanılan sürüm **Node.js 24**.

```bash
npm ci
npm run dev
```

Tarayıcıda [localhost:3000](http://localhost:3000) adresini açın. E-posta teslimatını yapılandırmak için [`.env.example`](.env.example) dosyasından yerel bir `.env.local` oluşturun.

```bash
npm run build
npm start
```

| Komut | İşlev |
| --- | --- |
| `npm run lint` | Next.js lint denetimi |
| `npm run check:assets` | Görsel ve medya varlığı denetimi |
| `npm run analyze` | Üretim derlemesi ve `.next/analyze/` altında paket raporları |

## Teknik yapı

- **Uygulama.** Next.js 14 App Router, React 18 ve TypeScript. Rotalar `app/`, ortak arayüz parçaları `components/`, salon bilgileri ve e-posta gönderimi gibi paylaşılan kod `lib/` altında yer alır.
- **Tasarım.** CSS Modules ve ortak CSS değişkenleri kullanılır. `next/font` üzerinden Fraunces ve DM Sans yüklenir. Alt bilgi tema tercihi `kosk_theme` anahtarıyla saklanır.
- **Galeri.** `/galeri?gorunum=vitrin` Polaroid vitrini, `/galeri?gorunum=klasik` fotoğraf ızgarasını açar. İki görünüm aynı fotoğraf penceresini kullanır. Geçiş sırasında fotoğraf hazır olduğunda başlık ve sayaç birlikte güncellenir. Pencere klavye oklarını, Escape’i ve yatay dokunma hareketini destekler.
- **Görseller.** Salon fotoğrafları `public/images/venue/` içinde WebP olarak saklanır. Next.js sunucu dağıtımı, ekran boyutu ve tarayıcı desteğine göre AVIF veya WebP sunabilir. Duyarlı boyutlandırma ve görsel yükleme kuralları [performans dokümanında](PERFORMANCE.md) açıklanır.
- **Yerel SEO.** Sayfa metaverileri, yapılandırılmış işletme verileri, uygun sayfalarda SSS verileri, `/sitemap.xml` ve `/robots.txt` kullanılır. Misafir yorumları için sitedeki bağlantı Google Haritalar profilini açar.

### Randevu ve e-posta

`/iletisim#randevu-formu` üzerindeki form iletişim, davet ve onay adımlarından oluşur. Form, talebi `POST /api/contact` ile Next.js sunucusuna gönderir. Sunucu alanları doğrular, istek sıklığını sınırlar ve yapılandırılan e-posta sağlayıcısı üzerinden teslimatı dener. Hizmetler sayfasından gelen `paket` parametresi davet türünü önceden seçer.

Başvurular için sunucuda `DATABASE_URL` tanımlayın ve hedef PostgreSQL veritabanında [`db/001_contact_submissions.sql`](db/001_contact_submissions.sql) dosyasını uygulayın. Bağlantıyı tablo sahibi veya gerekli asgari yetkilere sahip güvenilir bir sunucu rolüyle kurun. Tarayıcıya veya `NEXT_PUBLIC_*` değişkenlerine bağlantı bilgisi koymayın. Başvuru tablosunun doğrudan halka açık okuma politikası yoktur.

[`.env.example`](.env.example), alıcı için `CONTACT_RECEIVER_EMAIL`, gönderici için `EMAIL_FROM` ve Resend, SendGrid veya SMTP ayarlarını gösterir. Yerel posta yakalama için örnek SMTP adresi `localhost:1025` olarak verilir. E-posta sağlayıcısından bağımsız bir HTTPS uyarı uç noktası için `CONTACT_ALERT_WEBHOOK_URL` ekleyin. Uyarı yalnızca teknik olay ve takip referansı taşır. Uyarı yapılandırılmadığında veya hata verdiğinde sonuç veri tabanına ve sunucu loguna kaydedilir.

Kayıt tamamlandığında form talebin özetini gösterir. Aynı gönderim anahtarı tekrarlandığında mevcut kayıt kullanılır. Bildirim başarısızlığı, talebi silmez. İşletme, başarısız bildirimleri ve uzun süre beklemede kalan kayıtları yetkili veri tabanı erişimiyle takip etmelidir. Önceki JSON dosyasından otomatik aktarım yapılmaz.

### Dağıtım

- **Next.js sunucusu.** `npm run build` ve `npm start` ile sunulur. Randevu API’si bu ortamda çalışır ve e-posta teslimatı sağlayıcı yapılandırmasına bağlıdır.
- **GitHub Pages.** [Dağıtım iş akışı](.github/workflows/deploy.yml), `GITHUB_PAGES=true` ile `out/` dizinine statik çıktı alır ve varlık yollarını [düzeltme betiğiyle](scripts/gh-pages-fix.js) günceller. Statik barındırma `POST /api/contact` çalıştırmadığı için formdan e-posta teslimatı için ayrı bir sunucu dağıtımı gerekir.
- **Canlı alan adı.** HTTPS ve ana alan adı doğrulanınca sunucu ortamında `ENABLE_HSTS=true` kullanılabilir. GitHub Pages bir demo olarak kalırsa kopya içeriğin dizine alınmasını engellemek veya demoyu kaldırmak için ayrı yayın kararı gerekir.

### Davet açılış rotaları

- Düğün → `/polatli-dugun-salonu`
- Kına gecesi → `/polatli-kina-gecesi-salonu`
- Nişan ve söz → `/polatli-nisan-soz-salonu`
- Sünnet düğünü → `/polatli-sunnet-dugunu-salonu`
- Mezuniyet → `/polatli-mezuniyet-balosu-mekani`
- Kurumsal davet → `/polatli-kurumsal-davet-salonu`
