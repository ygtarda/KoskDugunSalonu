import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import { buildPageMetadata } from '@/lib/og';
import styles from './page.module.css';

const title = 'Kişisel Veri Aydınlatma Metni · Köşk';
const description = 'Köşk Düğün Salonu’nun iletişim ve teklif talebi süreçlerindeki kişisel veri işleme bilgilerini inceleyin.';

export const metadata: Metadata = {
  ...buildPageMetadata({
    title,
    description,
    canonicalPath: '/gizlilik',
    ogTitle: title,
    ogSubtitle: description,
    ogTag: 'Köşk Düğün Salonu',
  }),
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
};

export default function GizlilikPage() {
  return (
    <>
      <Breadcrumb items={[{ label: 'Kişisel veri aydınlatma metni', href: '/gizlilik' }]} />
      <article className={`container ${styles.notice}`}>
        <h1>Kişisel veri aydınlatma metni</h1>
        <p className={styles.draft}>Taslak. Veri sorumlusuna ait bilgiler ve işleme koşulları onay bekliyor.</p>

        <section>
          <h2>Veri sorumlusu</h2>
          <dl>
            <div><dt>Adı veya ticaret unvanı</dt><dd>[DOLDURULACAK]</dd></div>
            <div><dt>Tebligat adresi</dt><dd>[DOLDURULACAK]</dd></div>
            <div><dt>Başvuru ve iletişim kanalı</dt><dd>[DOLDURULACAK]</dd></div>
          </dl>
        </section>

        <section>
          <h2>Toplama yöntemi ve işleme amacı</h2>
          <p>İletişim ve teklif formu üzerinden ad, telefon, isteğe bağlı e-posta, etkinlik tarihi, seans, davetli sayısı ve varsa ek not alınır. Bu alanlar salon ziyareti ve teklif taleplerinin değerlendirilmesi, talep sahibine dönüş yapılması ve sürecin takibi için kullanılır.</p>
          <p>Yarım kalan teklif formuna dönebilmeniz için taslak, tarayıcınızın oturum alanında saklanır. Taslağı formdan silebilirsiniz. Talebiniz kaydedildiğinde taslak silinir. Son değişiklikten 30 dakika sonra süresi dolar.</p>
          <p>Form güvenliği için teknik istek verileri işlenebilir.</p>
          <dl>
            <div><dt>İşleme şartı</dt><dd>[DOLDURULACAK]</dd></div>
            <div><dt>Saklama süresi</dt><dd>[DOLDURULACAK]</dd></div>
          </dl>
        </section>
        <section>
          <h2>Tarayıcı tercihleri ve harita</h2>
          <p>Tema ve harita tercihlerinizi tarayıcınızda saklıyoruz. İzin verirseniz Google Haritalar yüklenir ve tarayıcınız Google’a bağlanır. Ayrıntılar için <Link href="/cerez-politikasi"><u>Çerez Politikası</u></Link> sayfasını inceleyebilirsiniz.</p>
        </section>
        <section>
          <h2>Aktarım ve bildirimler</h2>
          <p>Başvuru kaydının tutulması ve işletmeye bildirim iletilmesi için kullanılan sağlayıcılar, alıcı grupları ve varsa yurt dışına aktarım koşulları bu metin onaylanırken belirtilecektir.</p>
        </section>

        <section>
          <h2>İlgili kişinin hakları</h2>
          <p>6698 sayılı Kanun’un 11. maddesi kapsamında verilerin işlenip işlenmediğini öğrenme, bilgi talep etme, işleme amacını ve aktarım alıcılarını öğrenme, şartları oluştuğunda düzeltme veya silme isteme, kanunda belirtilen kararlara itiraz etme ve zararın giderilmesini talep etme hakları bulunur. Başvuru yolu veri sorumlusu bilgileri tamamlandığında bu sayfada yer alacaktır.</p>
        </section>
        <p className={styles.draft}>Bu taslak, işletme tarafından onaylanmış nihai aydınlatma veya hukuki metin değildir.</p>
      </article>
    </>
  );
}
