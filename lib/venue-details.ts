export const siteUrl = 'https://koskdugunsalonu.com';
export const venueSchemaId = `${siteUrl}/#venue`;
export const instagramHandle = 'koskdugundavet';
export const venueInstagram = `https://www.instagram.com/${instagramHandle}/`;
export const venueName = 'Köşk Düğün Salonu';
export const venueTelephone = '+905382969079';
export const venuePostalAddress = {
  streetAddress: 'Gülveren, Kutluhan Sk. No: 2/2',
  postalCode: '06960',
  addressLocality: 'Polatlı',
  addressRegion: 'Ankara',
  addressCountry: 'TR',
};
export const venueAddress = `${venuePostalAddress.streetAddress}, ${venuePostalAddress.postalCode} ${venuePostalAddress.addressLocality} / ${venuePostalAddress.addressRegion}`;
export const venueParking = 'Salonun önünde araç park etmeye uygun geniş bir alan bulunur.';
export const venueAir = 'Salonda klimalar ve geniş, açılabilir pencereler bulunur. Tavan yüksekliği 6,5 metredir.';
export const venueGenerator = 'Salonda elektrik kesintileri için jeneratör bulunur.';
export const venueBridalRoom = 'Salonda düğün öncesi hazırlıklar için gelin odası bulunur.';
export const outsideServices = 'Dışarıdan yemek, fotoğraf veya organizasyon hizmeti almak için önceden bizimle görüşmeniz ve çalışma koşullarında anlaşmamız gerekir.';
export const venueSeating = 'Salonda 8 kişilik yuvarlak masalar ve aileler için büyük dikdörtgen masalar bulunur.';
const venueMapsQuery = encodeURIComponent(`Köşk Düğün Salonu, ${venueAddress}`);
export const venueLocationUrl = `https://www.google.com/maps/search/?api=1&query=${venueMapsQuery}`;
export const venueDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${venueMapsQuery}`;
