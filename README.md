# ASKAI — ilk sürüm

ASKAI, mobil uyumlu ve ana ekrana kurulabilen bir web uygulaması (PWA) başlangıç projesidir.

## Neler çalışıyor?
- Mobil uyumlu arayüz ve PWA kurulumu
- OpenAI-uyumlu API üzerinden sohbet ve kod asistanı
- Fotoğraf/video sağlayıcısına bağlanmak için sunucu tarafı adaptör noktaları
- API anahtarları tarayıcıya gönderilmez; sunucuda `.env` içinde tutulur

## Önemli: Ücretsiz kullanım
Bu proje kendi başına bir yapay zekâ modeli içermez. Sohbet, görsel ve video üretimi için bir sağlayıcı gerekir. Bazı sağlayıcılar ücretsiz deneme/kota sunabilir; kota, fiyat ve kullanım şartları değişir. Bu nedenle hiçbir üretim servisinin sınırsız ve ücretsiz olduğu varsayılmamalıdır.

## Bilgisayarda çalıştırma
1. Node.js 18 veya üzerini kur.
2. Proje klasöründe terminal aç.
3. `npm install` çalıştır.
4. `.env.example` dosyasını `.env` olarak kopyala.
5. Sohbet için `AI_BASE_URL`, `AI_API_KEY`, `CHAT_MODEL` değerlerini doldur.
6. `npm start` çalıştır.
7. Tarayıcıda `http://localhost:3000` aç.

## Android telefondan kurulum
En kolay yöntem projeyi GitHub'a yükleyip Node destekleyen bir barındırma servisine dağıtmaktır:
1. GitHub'da yeni bir repository oluştur.
2. ZIP içeriğini açıp dosyaları repository'ye yükle.
3. Node.js web service destekleyen bir hostta repository'yi bağla.
4. Build komutu `npm install`, start komutu `npm start` olsun.
5. Host panelinin Environment/Variables bölümünde `.env.example` içindeki gerekli değişkenleri ekle.
6. Dağıtım tamamlanınca verilen HTTPS adresini Android Chrome'da aç.
7. Chrome menüsü → "Ana ekrana ekle" veya "Uygulamayı yükle".

> Telefon üzerinde yalnızca dosyaları düzenlemek/ yüklemek için Acode veya benzeri bir editör kullanılabilir. Sunucu tarafı Node.js uygulamasını internete açmak için bir hosting ortamı gerekir.

## Sohbet sağlayıcısı
`AI_BASE_URL` OpenAI-uyumlu `/chat/completions` endpoint'inin kök adresidir. Sağlayıcının model adı `CHAT_MODEL` alanına yazılır.

## Görsel sağlayıcı sözleşmesi
`IMAGE_API_URL` adresine sunucudan şu JSON gönderilir:
`{ "prompt": "..." }`
Yanıt JSON'u `{ "url": "https://..." }` veya `{ "b64_json": "..." }` içermelidir.

## Video sağlayıcı sözleşmesi
`VIDEO_API_URL` adresine şu JSON gönderilir:
`{ "prompt": "...", "image_url": "optional" }`
Yanıt JSON'u `{ "url": "https://..." }` içermelidir. Video sağlayıcısının asenkron iş akışı varsa bu ilk sürümde ayrıca adaptör yazılması gerekir.

## Güvenlik ve üretim öncesi yapılacaklar
- Kimlik doğrulama ve kullanıcı bazlı hız sınırı ekle.
- Harcama/ kredi limitleri koy.
- Sağlayıcıların çıktı URL'lerini ve hata yanıtlarını doğrula.
- Gizli anahtarları asla `public/` içine koyma.
- Kullanıcı verileri ve gizlilik metni ekle.
- Gerçek kullanıcıya açmadan önce HTTPS, log maskeleme ve kötüye kullanım koruması ekle.
