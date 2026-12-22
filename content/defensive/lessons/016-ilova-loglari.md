---
n: 16
slug: ilova-loglari
title: "Web server va ilova loglari: access log, strukturali JSON va log injection"
summary: "nginx access log nimani yozadi va nimani yozmaydi, ilova darajasidagi strukturali JSON log, proxy ortida haqiqiy mijoz IP'si, log injection (CWE-117) va sirlarni maskalash. Laboratoriyada web server buzilishi izini o'qib, bitta xavfsiz log yozuvini yasaysiz."
duration: 55
sources:
  - id: nginx-log
    note: "combined formati, log_format, default va json escape, buferlash va shartli yozish"
  - id: cs-logging
    note: "Logga yozilmaydigan ma'lumotlar (token, parol, session id, karta) va CR, LF hamda ajratgich belgilarni zararsizlantirish"
  - id: cwe-117
    note: "Log uchun chiqishni zararsizlantirmaslik zaifligi va log forging"
  - id: rfc-9110
    note: "User-Agent, Referer va Via sarlavhalarining ma'nosi: ularni mijoz yoki vositachi yozadi"
  - id: nginx-realip
    note: "set_real_ip_from, real_ip_recursive, $realip_remote_addr va modul default yig'ilmasligi"
  - id: rfc-7239
    note: "Forwarded sarlavhasi va 8.1-bo'lim: uni yo'ldagi har kim, jumladan mijoz o'zgartirishi mumkin"
quiz:
  - q: "Access logda `10.20.20.5` dan minglab `POST /api/v1/login` 401 bor. Bu manzil ichki reverse proxy. Nima xato?"
    options:
      - "Logda xato yo'q: hujumchi ichki tarmoqqa kirib, proxy'ning o'zidan parol sinayapti"
      - "Hujum yo'q: bu servislararo oddiy shovqin"
      - "nginx mijozni emas, proxy manzilini yozyapti: real IP sozlanmagan"
      - "401 yozuvlarini proxy o'zi yaratgan, so'rovlar ilovaga umuman yetib bormagan"
    answer: 2
    explain: "`$remote_addr` TCP ulanishning narigi uchi. Proxy ortida u proxy manzili bo'ladi. Manzil bo'yicha qoida hammani bitta mijoz deb ko'radi yoki hech kimni ajratmaydi. Ichki manzil hujumni inkor qilmaydi."
  - q: "Ilova `X-Forwarded-For` ro'yxatining eng chap elementini mijoz IP'si deb yozadi. Nega bu xavfli?"
    options:
      - "Chap element har doim eng yaqin proxy manzili, mijozniki esa o'ng chetda turadi"
      - "Chap qismni mijoz o'zi yozishi mumkin, ro'yxat o'ngdan chapga o'qiladi"
      - "Sarlavha shifrlanmagani uchun yo'lda bo'shab qoladi va mijoz IP'si yo'qoladi"
      - "Har proxy ro'yxatni qaytadan yozadi, shuning uchun chapda eskirgan manzil qoladi"
    answer: 1
    explain: "Har proxy o'zi ko'rgan manzilni ro'yxat oxiriga qo'shadi. Mijoz so'rovga oldindan yozgan qiymat chapda qoladi. Ishonch faqat o'zingiz boshqaradigan proxy qo'shgan qismga beriladi."
  - q: "Logda `user=ali` satridan keyin mustaqil ko'ringan `login ok user=admin` satri paydo bo'ldi. Ilova username'ni tekshirmasdan matn logiga yozadi. Birinchi xulosa qaysi?"
    options:
      - "`admin` haqiqatan kirgan: satrda vaqt va natija bor, bu yetarli dalil"
      - "Log fayli buzilgan: soxta satrni o'chirib, faylni toza holatga qaytarish kerak"
      - "Satr kiritilgan qiymatdagi yangi satrdan chiqqan bo'lishi mumkin, tekshiriladi"
      - "Ilova ikki parallel so'rovni aralashtirib yozgan, bu buferlashning odatiy natijasi"
    answer: 2
    explain: "Matnli logda yangi satr yangi yozuv deb o'qiladi, shuning uchun qiymat soxta yozuv yasay oladi (CWE-117). Shuning uchun avval boshqa manbada (IdP, sessiya) tasdiqlanadi. Yozuvni o'chirish dalilni yo'qotadi. JSON to'g'ri serializatsiya qilinsa satr bo'linmaydi."
  - q: "Ilova loglari JSON bo'ldi. Qaysi xavf qoladi?"
    options:
      - "Yo'q: JSON serializator sirlarni yashiradi"
      - "Parol va token baribir yoziladi, serializatsiya sirni yashirmaydi"
      - "Qiymat ichidagi yangi satr JSON'da soxta yozuv yasaydi"
      - "Qiymat kalit nomiga aylanib qoladi"
    answer: 1
    explain: "Strukturali format yozuv chegarasini saqlaydi, lekin mazmunni filtrlamaydi. Sirni logga yozmaslik va maskalash alohida ish. JSON serializatsiya `\\n` ni ekranlaydi, ammo ayrim belgilar (masalan U+2028) escape qilinmaydi."
  - q: "Web logda noma'lum manba `/uploads/avatar-81.php` ga to'rt marta `POST` yubordi, hammasi 200. Access log nimani isbotlaydi?"
    options:
      - "Shu yo'lga so'rov kelgani va server 200 qaytargani, ichki amal esa emas"
      - "Serverda buyruqlar bajarilgani"
      - "Fayl zararli ekani, chunki noma'lum manbadan kelgan `POST` qabul qilingan"
      - "Ma'lumot chiqib ketgani, chunki to'rtta javobning hammasi muvaffaqiyatli bo'lgan"
    answer: 0
    explain: "Access log so'rov satri, holat kodi, hajm va sarlavhalarni beradi, so'rov tanasini odatda yozmaydi. Buyruq bajarilgani auditd kabi host manbasidan ko'rinadi, ikkalasi vaqt bo'yicha bog'lanadi."
  - q: "nginx `access_log` buferlash bilan yozilmoqda va SIEM'da hodisa kechikyapti. Buni qanday tushuntirasiz?"
    options:
      - "Buferlash eski yozuvlarni tashlaydi"
      - "nginx har so'rovni darhol yozadi, kechikish faqat SIEM indekslashidan kelib chiqadi"
      - "Yozuv faqat log rotatsiyasida diskka tushadi"
      - "Bufer to'lmasa va `flush` belgilanmasa, yozuv xotirada kutib turadi"
    answer: 3
    explain: "nginx hujjati bo'yicha buferdagi yozuv satr sig'may qolganda, `flush` muddati o'tganda yoki worker faylni qayta ochganda (yoki to'xtaganda) diskka tushadi. Aniqlash vaqtiga ta'siri bo'lgani uchun `flush` qiymati ongli tanlanadi (19 va 30-darslar)."
task:
  title: "Bitta xavfsiz log yozuvi"
  prompt: |
    `record(req, trusted)` funksiyasini yozing. U HTTP so'rovi haqida **bitta qatorli JSON matn** qaytaradi, maydonlari: `ip`, `user`, `url`, `status`.

    - `ip`: haqiqiy mijoz manzili. `req.xff` faqat ulanish (`req.remoteAddr`) ishonchli proxy'dan kelgan bo'lsa e'tiborga olinadi, ro'yxat o'ngdan chapga o'qiladi;
    - `user` va `url`: boshqaruv belgilari zararsizlantirilgan, sirlar (parol, token) maskalangan;
    - natija har doim `JSON.parse` bo'ladigan va ichida xom yangi satr yoki U+2028 bo'lmagan matn.

    `soc.logs.clientIp`, `soc.logs.neutralize` va `soc.logs.mask` funksiyalaridan foydalanishingiz mumkin. Starter shablon satr bilan yig'adi va testlardan yiqiladi.
  lang: ts
  starter: |
    type Req = { remoteAddr: string; xff?: string; user: string; url: string; status: number };

    function record(req: Req, trusted: string[]): string {
      // TODO: manzil, zararsizlantirish, maskalash va to'g'ri serializatsiya
      const ip = req.xff ? req.xff.split(",")[0].trim() : req.remoteAddr;
      return `{"ip":"${ip}","user":"${req.user}","url":"${req.url}","status":${req.status}}`;
    }

    console.log(record({ remoteAddr: "10.20.20.5", xff: "203.0.113.9", user: "s.toirova", url: "/api/v1/trips", status: 200 }, ["10.20.20.5"]));
  solution: |
    type Req = { remoteAddr: string; xff?: string; user: string; url: string; status: number };

    function record(req: Req, trusted: string[]): string {
      const clean = (s: string) => soc.logs.neutralize(soc.logs.mask(s).text);
      return JSON.stringify({
        ip: soc.logs.clientIp(req.remoteAddr, req.xff, trusted),
        user: clean(req.user),
        url: clean(req.url),
        status: req.status,
      });
    }

    console.log(record({ remoteAddr: "10.20.20.5", xff: "203.0.113.9", user: "s.toirova", url: "/api/v1/trips", status: 200 }, ["10.20.20.5"]));
  solutionNotes: |
    - `clientIp` ulanish ishonchli proxy'dan kelmasa sarlavhani butunlay e'tiborsiz qoldiradi.
    - `JSON.stringify` qo'shtirnoq va yangi satrni ekranlaydi, lekin U+2028 ni qoldiradi: shuning uchun `neutralize` ham kerak.
    - Avval maskalash, keyin zararsizlantirish: ikkalasi ham qiymatning o'ziga qo'llanadi, tayyor JSON matniga emas.
    - `mask` faqat ro'yxatdagi naqshlarni taniydi. Email va boshqa shaxsiy ma'lumot qoladi: asosiy himoya sirni va ortiqcha maydonni logga umuman bermaslik.
  checklist:
    - "natija JSON.parse bo'ladi"
    - "chiqishda xom yangi satr va U+2028 yo'q"
    - "ishonchsiz manbadan kelgan XFF e'tiborga olinmaydi"
    - "parol va token maskalangan"
---

## Muammo

Payshanba ertalab. Tahlilchi `api.avtopark.test` logida bir xil IP'dan minglab xato login ko'radi: `10.20.20.5`. U "ichki host buzilgan" deb IT'ga qo'ng'iroq qiladi. Aslida bu reverse proxy manzili: barcha mijozlar shu proxy orqali keladi va haqiqiy manzil logga yozilmagan. Ikkinchi holat: ilova logida "admin muvaffaqiyatli kirdi" degan satr bor, lekin IdP'da bunday kirish yo'q. Uchinchisi: tergov paytida logdan mijozlarning parol tiklash tokenlari chiqadi.

Uchalasi ham bitta ildizdan: log yozayotgan kod "nima ko'rilsa shuni yozaman" deb ishlagan. Web va ilova loglari SOC uchun eng boy manbalardan biri, lekin ularning mazmuni mijoz yuborgan ma'lumotdan tashkil topadi.

## Asosiy g'oya

### Ikki qatlam: access log va ilova log

**Access log** web server (masalan nginx) yozadi: kim ulandi, qachon, qaysi so'rov satri, qanday holat kodi, necha bayt, `Referer` va `User-Agent`. nginx'ning oldindan belgilangan `combined` formati aynan shu maydonlardan iborat:

```text
log_format combined '$remote_addr - $remote_user [$time_local] '
                    '"$request" $status $body_bytes_sent '
                    '"$http_referer" "$http_user_agent"';
```

**Ilova log** kodning o'zi yozadi va faqat u biladigan narsani qo'shadi: qaysi akkaunt, qaysi tenant, avtorizatsiya qarori, biznes amali (buyurtma bekor qilindi, rekvizit o'zgardi). Access log "200 qaytdi" deydi, ilova log esa "bu foydalanuvchi boshqa mijozning mashinasini o'qidi" deya oladi.

| Savol | Access log | Ilova log |
|---|---|---|
| So'rov bo'lganmi, qachon, qaysi yo'lga | Ha | Ixtiyoriy |
| Kim (akkaunt, tenant) | Cheklangan (`$remote_user` faqat HTTP autentifikatsiyada) | Ha |
| Nega rad etildi | Faqat kod | Ha |
| So'rov tanasi | Odatda yozilmaydi | Faqat ongli ravishda |
| Statik fayl, noto'g'ri yo'l, skaner | Ha | Ko'pincha yo'q |

Ikkalasini bog'lash uchun har so'rovga korrelyatsiya identifikatori (request ID) beriladi va ikkala logga yoziladi (28-dars).

### Strukturali log

Erkin matn ("User ali failed to login from ...") odam uchun qulay, mashina uchun esa regex talab qiladi va foydalanuvchi qiymati regexni adashtiradi. Strukturali log (bitta yozuv, bitta JSON obyekti) maydonlarni nomi bilan beradi: `ts`, `event`, `user`, `src_ip`, `outcome`. nginx'da buning uchun `log_format` ichida `escape=json` ishlatiladi: u JSON matnida ruxsat etilmagan belgilarni ekranlaydi. Default `escape` esa `"`, `\` va 32 dan kichik hamda 126 dan katta baytlarni `\xXX` ko'rinishida yozadi.

```text
log_format main_json escape=json
  '{"ts":"$time_iso8601","src":"$remote_addr","request":"$request",'
  '"status":$status,"bytes":$body_bytes_sent,"rt":$request_time,'
  '"ua":"$http_user_agent"}';
```

`$time_iso8601` mahalliy vaqtni ISO 8601 ko'rinishida beradi (ichida UTC farqi bor), `$time_local` esa umumiy log formati ko'rinishida. Markazda vaqtlar bitta mintaqaga keltiriladi (10-dars).

## Chuqurroq: manzil, injection va sirlar

### Proxy ortidagi haqiqiy manzil

`$remote_addr` TCP ulanishning narigi uchi. Orada load balancer, CDN yoki reverse proxy bo'lsa, u proxy manzili. Proxy'lar haqiqiy manzilni odatda `X-Forwarded-For` sarlavhasi oxiriga qo'shib uzatadi. Bu sarlavha HTTP semantikasi standartida (RFC 9110) yo'q, amaliy kelishuv; standartlashgan `Forwarded` sarlavhasi (RFC 7239) ham o'zi ishonchli emasligini ochiq aytadi: yo'ldagi har kim, jumladan mijoz, uni o'zgartirishi mumkin.

Ishonch qoidasi: sarlavhaga faqat ulanish siz boshqaradigan proxy'dan kelgan bo'lsa qaraladi, ro'yxat o'ngdan chapga o'qiladi va ishonchli manzillar tashlanadi. Birinchi ishonchsiz manzil mijoz hisoblanadi. nginx'da buni `ngx_http_realip_module` bajaradi:

```text
set_real_ip_from 10.20.20.0/24;
real_ip_header   X-Forwarded-For;
real_ip_recursive on;
```

`set_real_ip_from` ga keng diapazon (yoki `0.0.0.0/0`) yozilsa, istalgan mijoz o'z manzilini o'zi tanlaydi va IP bo'yicha qoidalar, bloklash hamda tergov noto'g'ri bo'ladi. Modul default yig'ilmagan bo'lishi mumkin, tekshiring. Asl ulanish manzili `$realip_remote_addr` da qoladi: ikkalasini yozish foydali.

`User-Agent` va `Referer` ham mijoz yozadigan sarlavhalar. Ular ko'rsatma beradi (skaner yoki mobil ilova), lekin dalil sifatida yolg'iz ishlatilmaydi.

### Log injection (CWE-117)

Ilova tashqi qiymatni (login nomi, sarlavha, yo'l) tekshirmasdan matnli logga yozsa, qiymat ichidagi yangi satr belgisi yangi "yozuv" boshlaydi. Natijada tahlilchi va qoidalar hech qachon bo'lmagan hodisani ko'radi yoki haqiqiy satr kesiladi. OWASP tavsiyasi: CR, LF va ajratgich belgilarni zararsizlantirish hamda chiqish formatiga mos kodlash.

Himoya uch qatlamdan: strukturali serializatsiya (qo'lda satr yig'ilmaydi), boshqaruv belgilarini ko'rinadigan matnga aylantirish va log ko'rsatadigan interfeyslarda ham qiymatni matn sifatida chiqarish (brauzerda ochiladigan log paneli HTML'ni bajarmasligi kerak).

### Nima yozilmaydi

OWASP ro'yxati bo'yicha parollar, access token'lar, sessiya identifikatorlari (kuzatish kerak bo'lsa xeshi), shifrlash kalitlari, ulanish satrlari, karta va bank ma'lumoti logga to'g'ridan-to'g'ri yozilmaydi, o'chiriladi, maskalanadi yoki xeshlanadi. Eng ko'p uchraydigan sizish: URL so'rov parametridagi token (`/reset?token=...`), chunki `$request` butun satrni yozadi. Shuning uchun sirlar URL'ga qo'yilmaydi, bo'lsa log yozilishidan oldin kesiladi.

### Buferlash va shartli yozish

nginx `access_log` buffer yoki gzip bilan yozsa, ma'lumot satr buferga sig'may qolganda, `flush` muddati o'tganda yoki worker log faylini qayta ochganda diskka tushadi. `if=` sharti bilan 2xx va 3xx yozuvlarni tashlab yuborish hajmni kamaytiradi, lekin muvaffaqiyatli so'rovlarni, ya'ni aynan buzilishdan keyingi amallarni, ko'rinmas qiladi.

### Web logdan qanday signal olinadi

Bitta so'rov kamdan-kam narsani isbotlaydi, shuning uchun qoida odatda naqshga qaraydi. Foydali savollar:

- **Holat kodlari taqsimoti.** Bitta manbadan qisqa vaqtda ko'p 404 yo'q yo'llarni qidirishga, ko'p 401 yoki 403 esa parol yoki huquqni sinashga o'xshaydi. 403 server so'rovni tushungani, lekin bajarishdan bosh tortganini bildiradi.
- **Rad etishdan keyingi muvaffaqiyat.** Ko'p 401 dan keyin o'sha manbadan 200 alohida ko'riladi: urinishlar emas, natija muhim (1-darsdagi SSH misoli kabi).
- **Javob hajmi.** `$body_bytes_sent` bir endpoint uchun odatdagidan keskin katta bo'lsa, bu eksport yoki sahifalash xatosi, ba'zan ma'lumotni ommaviy o'qish.
- **Noodatiy juftlik.** Faqat `GET` bo'lishi kerak bo'lgan statik yoki yuklash yo'liga `POST`, admin yo'liga tashqaridan muvaffaqiyatli so'rov.
- **Vaqt.** `$request_time` keskin uzaygan so'rovlar ishlash muammosi ham, og'ir so'rov bilan resursni band qilish urinishi ham bo'lishi mumkin.

Har bir naqshning oddiy sababi ham bor: buzilgan havola ko'p 404 beradi, eski mobil ilova versiyasi ko'p 401 yozadi, tungi hisobot katta javob qaytaradi. Shuning uchun qoida yozishdan oldin bir necha kunlik oddiy trafik ko'riladi va kontekst (qaysi akkaunt, qaysi ilova versiyasi) qo'shiladi. Aynan shu kontekst ilova logidan keladi: access logda `401` turgan joyda ilova log "token muddati o'tgan" yoki "parol xato" deb farqlaydi.

Ilova logida kamida shu hodisalar bo'lishi foydali: kirish va chiqish (muvaffaqiyatli va muvaffaqiyatsiz), parol va MFA o'zgarishi, avtorizatsiya rad etilishi, rol yoki rekvizit o'zgarishi, ommaviy eksport, kirish ma'lumotining validatsiyadan o'tmasligi. Har biriga barqaror `event` nomi bering: matn o'zgarsa ham qoida ishlayveradi.

## Misol: access log nimani ko'rsatadi

> **Ta'lim maqsadida.** Web server buzilishi bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan; bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Real access logda IP kabi shaxsga doir ma'lumot bo'ladi: vakolat doirasida o'qing. Batafsil: 2-dars.

### Unutilgan paneldagi iz

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["web-shell"] });
const rows = day.of("web").filter((ev) => ev.host === "dev-panel").map((ev) => soc.logs.parseCombined(soc.logs.render(ev)));
const by = new Map<string, number>();
for (const r of rows) {
  const key = `${r.src} ${r.method} ${r.status}`;
  by.set(key, (by.get(key) ?? 0) + 1);
}
for (const [key, n] of by) console.log(key, n);
for (const r of rows.filter((r) => r.status < 400)) console.log(soc.time.local(r.t), r.method, r.path, r.status);
console.log(rows[0].userAgent);
```

```text
203.0.113.33 GET 404 40
203.0.113.33 POST 201 1
203.0.113.33 POST 200 4
2026-03-10 04:03:20 POST /upload/avatar 201
2026-03-10 04:04:20 POST /uploads/avatar-81.php 200
2026-03-10 04:04:45 POST /uploads/avatar-81.php 200
2026-03-10 04:05:10 POST /uploads/avatar-81.php 200
2026-03-10 04:05:35 POST /uploads/avatar-81.php 200
python-requests/2.32
```

Manzara ketma-ketlikda o'qiladi: avval 40 ta 404 (yo'q yo'llarni qidirish), keyin bitta `POST /upload/avatar` 201, so'ng yuklash papkasidagi `.php` fayliga takroriy `POST` va 200. Rasm yuklash papkasidan dastur bajarilmasligi kerak, shuning uchun aynan shu belgi alert beradi: **yuklash papkasidagi skript fayliga muvaffaqiyatli so'rov**. Lekin access log so'rov tanasini ko'rsatmaydi. Serverda nima bo'lganini `auditd` yozuvlari tasdiqlaydi:

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["web-shell"] });
const web = day.of("web").filter((ev) => ev.host === "dev-panel" && String(ev.data.path).endsWith(".php"));
for (const w of web) {
  const exec = day.of("auditd").find((a) => a.host === w.host && a.t >= w.t && a.t - w.t < 1);
  console.log(soc.time.local(w.t), w.data.path, "->", exec ? `uid=${exec.data.uid} ${exec.data.ppidExe} -> ${(exec.data.argv as string[]).join(" ")}` : "hech narsa");
}
```

```text
2026-03-10 04:04:20 /uploads/avatar-81.php -> uid=33 /usr/sbin/php-fpm8.1 -> id
2026-03-10 04:04:45 /uploads/avatar-81.php -> uid=33 /usr/sbin/php-fpm8.1 -> uname
2026-03-10 04:05:10 /uploads/avatar-81.php -> uid=33 /usr/sbin/php-fpm8.1 -> cat /etc/passwd
2026-03-10 04:05:35 /uploads/avatar-81.php -> uid=33 /usr/sbin/php-fpm8.1 -> ps
```

Har bir so'rovdan keyin bir soniya ichida `uid=33` (`www-data`) ostida `php-fpm` bolasi sifatida buyruq ishga tushgan. Ikki manba birga "web server nomidan buyruq bajarilmoqda" degan xulosani beradi. Tahlilchi xulosaga nimani yozadi: yuklash vaqti, manba IP, fayl yo'li, bajarilgan buyruqlar. Yozmaydigani: "ma'lumot o'g'irlandi". `cat /etc/passwd` ko'rindi, lekin javob mazmuni logda yo'q. Keyingi qadam playbook'da (91-dars). Modelda `ppidExe` maydoni qulaylik uchun qo'shilgan; haqiqiy audit yozuvida ota process `ppid` orqali topiladi (13-dars).

### Injection va zararsizlantirish

Zararsiz sinov qiymati bilan matnli va strukturali yozuvni solishtiramiz.

```soc run
const user = "ali\n2026-03-10T09:00:01Z login ok user=admin";
const plain = `2026-03-10T09:00:00Z login failed user=${user}`;
console.log(`matnli logdagi satrlar: ${plain.split("\n").length}`);
console.log(plain);
console.log("zararsizlantirilgan:", soc.logs.neutralize(plain));
console.log("JSON:", JSON.stringify({ event: "login", outcome: "failure", user }));
```

```text
matnli logdagi satrlar: 2
2026-03-10T09:00:00Z login failed user=ali
2026-03-10T09:00:01Z login ok user=admin
zararsizlantirilgan: 2026-03-10T09:00:00Z login failed user=ali\n2026-03-10T09:00:01Z login ok user=admin
JSON: {"event":"login","outcome":"failure","user":"ali\n2026-03-10T09:00:01Z login ok user=admin"}
```

Birinchi variantda bitta urinishdan ikkita satr chiqdi va ikkinchisi muvaffaqiyatli `admin` kirishiga o'xshaydi. `neutralize` yangi satrni ko'rinadigan `\n` ga aylantiradi, JSON serializatsiya ham satrni bo'lmaydi. Himoyachi uchun belgi: qiymat ichida ko'rinadigan `\n` topilsa, bu kimdir login maydoniga yangi satr yuborganining izi.

### Proxy ortidagi manzil va maskalash

```soc run
const trusted = ["10.20.20.0/24"];
const cases: [string, string, string | undefined][] = [
  ["proxy orqali", "10.20.20.5", "203.0.113.9"],
  ["mijoz oldindan qiymat yozgan", "10.20.20.5", "198.51.100.7, 203.0.113.9"],
  ["proxy'siz to'g'ridan", "203.0.113.9", "10.0.0.1"],
];
for (const [name, remote, xff] of cases) console.log(`${name}: ${soc.logs.clientIp(remote, xff, trusted)}`);
const dirty = "POST /login password=Qwerty!9 token=abc123def456 user=s.toirova@avtopark.test";
console.log(soc.logs.mask(dirty));
```

```text
proxy orqali: 203.0.113.9
mijoz oldindan qiymat yozgan: 203.0.113.9
proxy'siz to'g'ridan: 203.0.113.9
{
  "text": "POST /login password=*** token=*** user=s.toirova@avtopark.test",
  "found": [
    "password",
    "password"
  ]
}
```

Uch holatda ham natija `203.0.113.9`: mijoz oldindan yozgan `198.51.100.7` e'tiborga olinmadi, proxy'siz ulanishda esa sarlavha umuman o'qilmadi. Maskalash parol va tokenni topdi (`found` da ikkalasi ham `password` toifasida), lekin email qoldi: `mask` qoidalar ro'yxati, u ro'yxatda yo'q sirni yoki shaxsiy ma'lumotni ko'rmaydi. Bu model; real pipeline'da maskalash ham agentda, ham ilovada qo'yiladi va namuna yozuvlar muntazam qidirib tekshiriladi.

### Mashq: bitta xavfsiz yozuv

```soc run
type Req = { remoteAddr: string; xff?: string; user: string; url: string; status: number };

function record(req: Req, trusted: string[]): string {
  // TODO: manzil, zararsizlantirish, maskalash va to'g'ri serializatsiya
  const ip = req.xff ? req.xff.split(",")[0].trim() : req.remoteAddr;
  return `{"ip":"${ip}","user":"${req.user}","url":"${req.url}","status":${req.status}}`;
}

console.log(record({ remoteAddr: "10.20.20.5", xff: "203.0.113.9", user: "s.toirova", url: "/api/v1/trips", status: 200 }, ["10.20.20.5"]));
```

```soc test
const T = ["10.20.20.5"];
const base = { remoteAddr: "10.20.20.5", xff: "203.0.113.9", user: "s.toirova", url: "/api/v1/trips", status: 200 };
const run = (patch: object) => record({ ...base, ...patch }, T);
check("oddiy so'rov JSON bo'ladi", () => JSON.parse(run({})).ip === "203.0.113.9");
check("qo'shtirnoq va yangi satr yozuvni buzmaydi", () => { const s = run({ user: 'x"\nlogin ok\u2028y' }); return !/[\n\r\u2028]/.test(s) && JSON.parse(s).user.includes("login ok"); });
check("mijoz yozgan XFF qiymati olinmaydi", () => JSON.parse(run({ xff: "198.51.100.7, 203.0.113.40" })).ip === "203.0.113.40");
check("ishonchsiz ulanishda XFF e'tiborsiz", () => JSON.parse(run({ remoteAddr: "203.0.113.77", xff: "10.20.10.1" })).ip === "203.0.113.77");
check("token URL'da maskalanadi", () => { const s = run({ url: "/reset?token=Zx81kQpLm9", status: 302 }); return !s.includes("Zx81kQpLm9") && JSON.parse(s).status === 302; });
```

## Qachon qo'llamaslik kerak

**Hamma so'rov tanasini yozmang.** "Tergovda kerak bo'ladi" degan niyat parol, hujjat va shaxsiy ma'lumotni log omboriga ko'chiradi, ombor esa ko'p odamga ochiq. Kerakli maydonni tanlab yozing.

**Access logga yolg'iz suyanmang.** U hujumni ko'rsatmasligi mumkin: tanadagi muammo, 200 qaytaradigan suiiste'mol (boshqa odamning obyektini o'qish), sekin urinishlar. Biznes mantiqi ilova logida aniqlanadi.

**Maskalash ro'yxatini himoya deb hisoblamang.** U faqat tanigan naqshni yopadi. Asosiy qaror sirni logga bermaslik.

**XFF'ni proxy'siz yoki keng ishonch bilan ishlatmang.** Noto'g'ri sozlangan real IP qidiruvni va bloklashni mijoz tanlagan manzilga yo'naltiradi: begona (masalan hamkor) manzilni bloklab qo'yish xavfi paydo bo'ladi.

**Shovqinni yozmaslik bilan yechishda ehtiyot bo'ling.** 404 va skaner trafigini tashlash qulay, lekin buzilishdan oldingi qidiruvni ham yo'qotadi. Tashlash o'rniga arzon saqlash qatlamiga yuborish mumkin (21-dars).

## Amalda nima qilish kerak

- nginx'da JSON formatli log yoqing: `escape=json`, `$request_time`, asl va real manzil.
- `set_real_ip_from` ga faqat o'z proxy manzillaringizni yozing va buni sinov so'rovi bilan tekshiring.
- Ilovada har xavfsizlik hodisasiga `event`, `user`, `src_ip`, `outcome`, request ID yozing, qiymatlarni serializator orqali.
- Log omborida `token=`, `password=`, `Bearer` bo'yicha qidiruvni muntazam bajaring; topilsa manbani tuzating va sirni almashtiring.
- Yuklash papkasida dastur bajarilishini server darajasida o'chiring va u yerga 200 qaytgan so'rovlarga alert yozing.
- Qaysi hostda `flush`, qayta ochish va jim qolish nazorati borligini yozib qo'ying.

## Xulosa

- Access log so'rov, kod va hajmni, ilova log akkaunt va biznes amalini beradi; ikkalasi request ID bilan bog'lanadi.
- Proxy ortida `$remote_addr` yetarli emas; `X-Forwarded-For` faqat ishonchli proxy qo'shgan qismida ishonchli.
- Tashqi qiymat logni soxtalashtirishi mumkin: strukturali serializatsiya va boshqaruv belgilarini zararsizlantirish kerak.
- Token, parol va sessiya identifikatori logga yozilmaydi; maskalash yordamchi qatlam xolos.
- Access log "so'rov bo'ldi" deydi; serverda nima bo'lganini host manbasi tasdiqlaydi.
