# BİLGİ TAHTI – TikTok LIVE Köprüsü

Bu servis Android telefondaki Termux üzerinde çalışır. TikTok'un resmi API'si değildir; açık LIVE yayınlarını dinleyen üçüncü taraf `tiktok-live-connector` paketini kullanır. TikTok protokolü değişirse bağlantı kesilebilir.

## Android / Termux kurulumu
1. Termux'u güvenilir F-Droid veya Termux GitHub sürümünden kurun.
2. Termux'u açıp sırayla çalıştırın:

```sh
pkg update -y && pkg upgrade -y
pkg install nodejs-lts git -y
git clone https://github.com/hesapgojo-sketch/SONER-LIVE-ARENA.git
cd SONER-LIVE-ARENA/bridge
npm install
npm start
```

3. Termux açık kalsın. Sunucu yalnızca telefonda çalıştığı sürece aktiftir.
4. Chrome'da **http://127.0.0.1:8787** adresini açın (GitHub Pages adresini değil). Bu yerel adres, Android Chrome'un ağ izinleri ve CORS engellerini önlemek için kullanılır.\n5. Oyundaki TikTok LIVE bağlantı paneline kendi yayın hesabınızın kullanıcı adını yazın.

## Güvenlik / sınırlar
- TikTok şifresi veya oturum çerezi istenmez.
- Yalnızca herkese açık LIVE yayını dinlenebilir; yayın hesabı LIVE olmalıdır.
- Bu servis yalnızca `127.0.0.1:8787` üzerinde dinler; internetten erişime açılmaz.
- Beğeni olayları TikTok tarafından toplu veya eksik gelebilir; 200 hedefi tam sayım garantisi değildir.
- Hediye değeri paket olayındaki diamondCount üzerinden hesaplanır; TikTok'un resmi mutabakat verisi değildir.
- Tarayıcıdaki anons sesi, tek başına TikTok yayın sesine karışmaz. Yayına ses vermek için ayrıca ses yönlendirmesi gerekir.
