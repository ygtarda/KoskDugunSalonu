import Breadcrumb from '@/components/Breadcrumb';
import { PrivacyButton } from '@/components/Privacy';
import styles from '../gizlilik/page.module.css';

export const metadata = { title: { absolute: 'Çerez Politikası | Köşk Düğün Salonu' }, description: 'Köşk Düğün Salonu sitesinde kullanılan çerezleri inceleyin ve harita tercihlerinizi yönetin.', alternates: { canonical: '/cerez-politikasi' } };

export default function CookiePolicy() {
  return (
    <>
      <Breadcrumb items={[{ label: 'Çerez politikası', href: '/cerez-politikasi' }]} />
      <article className={`container ${styles.notice}`}>
        <h1>Çerez politikası</h1>
        <section>
          <h2>Tarayıcınızda neler saklanıyor?</h2>
          <p>Seçtiğiniz açık veya koyu temayı (kosk_theme) ve harita izninizi (kosk_maps_v1) tarayıcınızın yerel depolama alanında tutuyoruz. Bu kayıtlar siz değiştirene veya site verilerini temizleyene kadar bu tarayıcıda kalır.</p>
        </section>
        <section>
          <h2>İsteğe bağlı Google Haritalar</h2>
          <p>İzin verdiğinizde iletişim sayfasındaki harita yüklenir. Google bu sırada IP adresinizi ve tarayıcı bilgilerinizi alabilir ve çerez kullanabilir. Ayrıntılar için <a href="https://policies.google.com/privacy?hl=tr"><u>Google Gizlilik Politikası</u></a> sayfasına bakabilirsiniz.</p>
          <p>Yalnızca zorunluları seçerseniz harita yüklenmez. Adrese ve yol tarifi bağlantısına erişmeye devam edebilirsiniz.</p>
        </section>
        <section>
          <h2>Tercihinizi değiştirme</h2>
          <p>İzninizi aşağıdan veya sayfa altından geri çekebilirsiniz. Bu işlem haritayı kapatır. Daha önce kaydedilmiş çerezleri tarayıcı ayarlarından silebilirsiniz.</p>
          <PrivacyButton />
        </section>
      </article>
    </>
  );
}
