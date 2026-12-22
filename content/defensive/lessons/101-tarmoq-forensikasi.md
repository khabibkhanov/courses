---
n: 101
slug: tarmoq-forensikasi
title: "Tarmoq forensikasi: sessiyani tiklash va fayl ajratish"
summary: "Paket yozuvidan to'liq sessiyani tiklash: bitta ulanishdagi bir nechta obyekt, o'rtasidan boshlangan va teshikli oqim, ustma-ust kelgan segmentlar. Ajratilgan faylni hash bilan host dalillariga bog'lash, files.log maydonlari va NIST SP 800-86 yondashuvi. Laboratoriyada ikki faylni ajratamiz, buzilgan capture xulosani qanday o'zgartirishini ko'ramiz."
duration: 50
sources:
  - id: nist-800-86
    note: "6.4 bo'lim: hodisani aniqlash, manbalarni tekshirish, to'liq bo'lmagan ma'lumot asosida xulosa; NAT yozuvlari; hujumchi shaxsini aniqlash birinchi darajali emas"
  - id: rfc-9293
    note: "Har oktetning sequence raqami, kumulyativ ACK, takrorni aniqlash"
  - id: zeek-files
    note: "files.log: fuid, uid, source, depth, mime_type, filename, seen_bytes, total_bytes, missing_bytes; hash va EXTRACT analizatorlari"
  - id: wireshark-guide
    note: "Follow Stream va Export Objects: protokol oqimlaridan yig'ilgan obyektlarni eksport qilish"
quiz:
  - q: "`files.log` da `seen_bytes` 3000, `total_bytes` 4000, `missing_bytes` 1000. SHA-256 bor. Nima qilasiz?"
    options:
      - "Hash'ni reputatsiya bazasida qidiraman va topilmasa faylni toza deb yozaman"
      - "Fayl to'liq emas deb yozib, uning to'liq nusxasini izlayman"
      - "Faylni ish kompyuterimda ochib, o'qilsa to'liq deb hisoblayman"
      - "Yetishmagan baytlarni nol bilan to'ldirib, hash'ni qayta olaman"
    answer: 1
    explain: "Yetishmagan baytlar bor faylning hash'i asl faylnikiga teng bo'lmaydi. To'liq nusxa diskdan, proxy keshidan yoki boshqa sensordan olinishi mumkin."
  - q: "Ajratilgan faylning SHA-256 i `ws-117` diskidagi fayl hash'iga teng, lekin diskdagi fayl yuklashdan ikki kun oldin yaratilgan. Qaysi xulosa to'g'ri?"
    options:
      - "Fayl aynan shu yuklash orqali keldi: hash'larning tengligi yo'lni ham isbotlaydi"
      - "Hash'lar tasodifan teng chiqqan"
      - "Tarkib bir xil, lekin shu yuklash keltirgani isbotlanmadi"
      - "Disk dalili soxtalashtirilgan: yuklashdan oldin bunday fayl bo'lishi mumkin emas"
    answer: 2
    explain: "Hash tarkib tengligini isbotlaydi, yo'lni emas. Sabab-oqibat uchun vaqt tartibi ham kerak."
  - q: "Capture ulanish o'rtasidan boshlangan: `SYN` yo'q. Nimaga ehtiyot bo'lasiz?"
    options:
      - "Hech narsaga: oqim baribir to'liq tiklanadi"
      - "Faqat checksum'ga: `SYN` paketi oqim yig'ishda boshqa ahamiyatga ega emas"
      - "Ulanish soxta: haqiqiy TCP suhbati yozuvda har doim `SYN` bilan ko'rinadi"
      - "Oqim boshi yo'q, boshlovchi tomon esa taxmin ekaniga"
    answer: 3
    explain: "SYN'siz boshlanish va yo'nalishni aniqlash mumkin emas, birinchi bayt raqami ma'lum emas. Hisobotda cheklov sifatida yoziladi."
  - q: "Ikki segment bir xil sequence oralig'ini turli baytlar bilan egalladi. To'g'ri yondashuv?"
    options:
      - "Ziddiyatni yozib, qaysi nusxa olinganini tekshirish"
      - "Keyin kelgan nusxani doim to'g'ri deb olish, chunki u oldingisini almashtirish uchun yuborilgan"
      - "Bu oddiy retransmit: raqamlar bir xil, demak farqli baytlarni e'tiborsiz qoldirsa bo'ladi"
      - "Capture'ni yaroqsiz deb o'chirish"
    answer: 0
    explain: "Qabul qiluvchi steklar va vositalar ziddiyatni turlicha hal qilishi mumkin. Jim tanlash xulosani vositaga bog'lab qo'yadi."
  - q: "Shifrlangan HTTPS ulanishidan fayl ajratishga harakat qilmoqdasiz. Nima kutasiz?"
    options:
      - "Wireshark TLS oqimidan ham fayllarni avtomatik yig'ib, eksport ro'yxatida ko'rsatadi"
      - "Tarkib ko'rinmaydi: hajm, vaqt, server nomi va host dalili qoladi"
      - "Zeek faylni ochmasdan ham uning SHA-256 ini hisoblab, `files.log` ga yozadi"
      - "Faqat fayl nomi ko'rinadi"
    answer: 1
    explain: "Kalitsiz tarkib o'qilmaydi. Fayl ajratish shifrlanmagan yoki tizim egasi qonuniy tarzda ochib beradigan trafikda ishlaydi."
  - q: "Ajratilgan `.docm` fayl bilan birinchi qadam?"
    options:
      - "Izolyatsiyasiz stansiyada ochib, makro ishini ko'zdan kechirish"
      - "Xatga biriktirib, tajribaliroq hamkasbga baholash uchun yuborish"
      - "Hash olib custody yozish, keyin ochmasdan triage qilish"
      - "Kengaytmasi `.docm` bo'lgani uchun zararli deb e'lon qilib, faylni o'chirish"
    answer: 2
    explain: "Ajratilgan baytlar ishonchsiz ma'lumot. Statik tekshiruv va izolyatsiya (60-dars), ochish esa yo'q."
task:
  title: "Tarmoqdagi faylni host dalili bilan bog'lash"
  prompt: |
    `bogla(net, disk)` funksiyasini yozing. `net` trafikdan ajratilgan fayllar, `disk` hostlardagi fayllar ro'yxati. Har `net` fayli uchun `holat`:

    1. `complete` `false` bo'lsa `"isbotlanmaydi"`.
    2. `client` IP'sidagi host'da shu `sha256` yo'q bo'lsa `"topilmadi"`.
    3. Bor va kamida bittasi `ts` dan keyin (yoki teng) yaratilgan bo'lsa `"diskda bor"`.
    4. Bor, lekin hammasi oldinroq yaratilgan bo'lsa `"oldin bor edi"`.

    Natija `{ name, holat }` ro'yxati, kirish tartibida.
  lang: ts
  starter: |
    type NetFile = { name: string; sha256: string; complete: boolean; ts: number; client: string };
    type DiskFile = { host: string; ip: string; path: string; sha256: string; created: number };

    function bogla(net: NetFile[], disk: DiskFile[]): { name: string; holat: string }[] {
      // TODO: to'liqlik, hash, host va vaqt tartibini tekshiring
      return net.map((f) => ({ name: f.name, holat: disk.some((d) => d.sha256 === f.sha256) ? "diskda bor" : "topilmadi" }));
    }

    const T = soc.time.parse("2026-03-10T05:15:00Z");
    const net = [{ name: "varaqa.docm", sha256: "aa11", complete: true, ts: T, client: "10.20.10.117" }];
    const disk = [{ host: "ws-117", ip: "10.20.10.117", path: "C:\\Users\\s.toirova\\Downloads\\varaqa.docm", sha256: "aa11", created: T + 2 }];
    console.log(bogla(net, disk)[0].holat);
  solution: |
    type NetFile = { name: string; sha256: string; complete: boolean; ts: number; client: string };
    type DiskFile = { host: string; ip: string; path: string; sha256: string; created: number };

    function bogla(net: NetFile[], disk: DiskFile[]): { name: string; holat: string }[] {
      return net.map((f) => {
        if (!f.complete) return { name: f.name, holat: "isbotlanmaydi" };
        const same = disk.filter((d) => d.sha256 === f.sha256 && d.ip === f.client);
        if (!same.length) return { name: f.name, holat: "topilmadi" };
        return { name: f.name, holat: same.some((d) => d.created >= f.ts) ? "diskda bor" : "oldin bor edi" };
      });
    }

    const T = soc.time.parse("2026-03-10T05:15:00Z");
    const net = [{ name: "varaqa.docm", sha256: "aa11", complete: true, ts: T, client: "10.20.10.117" }];
    const disk = [{ host: "ws-117", ip: "10.20.10.117", path: "C:\\Users\\s.toirova\\Downloads\\varaqa.docm", sha256: "aa11", created: T + 2 }];
    console.log(bogla(net, disk)[0].holat);
  solutionNotes: |
    - Avval to'liqlik: to'liq bo'lmagan hash bilan solishtirish ma'nosiz.
    - Host mosligi shart: bir xil fayl boshqa stansiyada bo'lishi bu hodisani isbotlamaydi.
    - Vaqt tartibi sabab-oqibat uchun zarur, lekin yetarli emas: soatlar sinxronligini tekshiring (10-dars).
    - "topilmadi" fayl ishga tushmadi degani emas: o'chirilgan yoki boshqa joyga yozilgan bo'lishi mumkin.
  checklist:
    - "to'liq bo'lmagan fayl hash bilan solishtirilmaydi"
    - "faqat klient hostidagi fayllar hisoblanadi"
    - "vaqt tartibi tekshiriladi"
    - "eski va yangi nusxa birga bo'lsa \"diskda bor\""
---

## Muammo

Seshanba, soat 10:40. `ws-117` dan `avtopark-hujjat.test` ga ulanish bo'lgani aniq: proxy logida yozuv bor. Rahbar savol beradi: "Stansiyaga nima tushdi?" Proxy javobi "184000 bayt keldi" deydi, xolos. Agar o'sha paytning paket yozuvi saqlangan va trafik shifrlanmagan bo'lsa, javobni tiklash mumkin: qaysi obyektlar so'ralgan, qaysi baytlar qaytgan, hash'i nima va u keyin host'da paydo bo'lganmi.

Xato ham shu yerda yashirin. Tahlilchi vosita ko'rsatgan faylni oladi, hash'ini reputatsiya bazasida qidiradi, "topilmadi" degan javobni ko'rib "toza" deb yozadi. Fayl esa yarim edi: sensor uchta paketni tashlab ketgan.

## Asosiy g'oya

### 43-darsdan farqi

43-darsda oqim sequence raqami bo'yicha yig'ilishini ko'rdik. Forensikada savol kengroq: tiklangan narsa **dalil** bo'ladi. Demak uning manbasi, to'liqligi, boshqa dalillar bilan bog'lanishi va nimani isbotlamasligi yozilishi kerak. NIST SP 800-86 (6.4) tartibni uch qadamda beradi: e'tiborga loyiq hodisani aniqlash, ma'lumot manbalarini tekshirish, xulosa chiqarish. U muhim ogohlantirish ham beradi: tarmoq ma'lumoti ko'pincha to'liq emas, ba'zi trafik yozilmagan va yo'qolgan bo'ladi, shuning uchun xulosa mavjud ma'lumotga va yetishmayotgan qism haqidagi asoslangan taxminlarga tayanadi.

### Qaysi manba nimani beradi

| Manba | Beradi | Bermaydi |
|---|---|---|
| To'liq paket yozuvi | baytlar, sarlavhalar, fayl tarkibi | shifrlangan qism ichi |
| Zeek loglari (`conn`, `http`, `files`) | ulanish, so'rov, fayl metadata va hash | xom baytlar (ajratish yoqilmagan bo'lsa) |
| Flow (17-dars) | kim, kimga, qancha | mazmun |
| Proxy logi | URL, hajm, holat | paket darajasidagi yo'qotish |
| Host telemetriyasi | fayl diskka yozilgani va ishga tushgani | tarmoqda nima o'tgani |

Fayl ajratish faqat tarmoqda ochiq ko'ringan trafikda ishlaydi. TLS ichidan kalitsiz hech narsa chiqmaydi (47-dars). NIST hujumchining shaxsini aniqlash ko'pincha birinchi darajali vazifa emasligini ham aytadi: avval hujumni to'xtatish va tiklash.

### Ulanishni tanlash

Yozuvni boshidan oxirigacha o'qimang. Hodisani belgilang (NIST ko'pincha alert yoki foydalanuvchi shikoyatidan boshlanishini aytadi), keyin toraytiring:

1. vaqt oralig'i: alert vaqtidan oldin va keyin bir necha daqiqa, soat og'ishini hisobga olib;
2. manzillar: ichki host va proxy yoki DNS logida ko'ringan tashqi manzil;
3. ulanishlar ro'yxati: holat va hajm bo'yicha, eng katta javoblardan boshlab, lekin kichiklarini tashlamang;
4. tanlangan ulanishni yig'ish va obyektlarni ajratish;
5. boshqa ulanishlarda shu manzil yoki shu hash yo'qligini tekshirish.

Har qadamda qo'llagan filtringizni yozib boring. Boshqa tahlilchi xuddi shu yozuvdan xuddi shu natijaga kela olishi kerak (103-dars).

### Vositalar

Wireshark'da **Follow Stream** tanlangan suhbatning ilova ko'rinishini yig'ib beradi, **Export Objects** esa tanlangan protokol (masalan HTTP) oqimlaridan yig'ilgan obyektlarni diskka saqlaydi. Zeek'ning `files.log` i fayl haqidagi yozuv: `fuid` (fayl identifikatori), `uid` (ulanish bilan bog'), `source`, `depth`, `mime_type`, `filename`, `seen_bytes`, `total_bytes`, `missing_bytes`. `md5`, `sha1`, `sha256` hash analizatorlari yoqilganda paydo bo'ladi.

Himoyachi buyruqlari (yozuvning nusxasida):

```bash
sha256sum capture.pcap
zeek -r capture.pcap frameworks/files/hash-all-files
```

Ajratilgan fayl ishonchsiz baytlar: ochilmaydi, ishga tushirilmaydi, alohida katalogga yoziladi va 60-darsdagi statik triage'ga beriladi. Vosita fayl nomini trafikdan oladi, ya'ni nomni yuboruvchi tanlagan: nomga ishonib saqlash yo'lini yasamang.

## Chuqurroq: sessiyani tiklashning nozik joylari

### Bitta ulanishda bir nechta obyekt

HTTP/1.1 da mijoz bitta ulanishda ketma-ket bir nechta so'rov yuborishi mumkin. Har javobning chegarasi `Content-Length` yoki boshqa uzunlik mexanizmidan aniqlanadi. Shuning uchun "bitta ulanish, bitta fayl" degan taxmin noto'g'ri. Zeek'ning `depth` maydoni HTTP uchun so'rovning ulanish ichidagi tartibini beradi.

### Boshi va oxiri yo'q oqim

Sensor kech ishga tushgan yoki aylanma bufer eski paketlarni o'chirgan bo'lsa, `SYN` yo'q bo'ladi. Unda birinchi ko'rilgan bayt oqim boshi emas. Sarlavhalar yo'qolsa, obyekt qayerdan boshlanganini aniqlab bo'lmaydi. Oxiri yo'q oqimda (FIN yoki RST ko'rilmagan) fayl to'liqmi degan savolga faqat e'lon qilingan uzunlik javob beradi.

### Ustma-ust kelgan baytlar

RFC 9293 bo'yicha har oktet o'z raqamiga ega, shuning uchun takrorni aniqlash mumkin. Lekin ikki segment bir xil raqamlarda **turli** baytlar tashisa, vosita va qabul qiluvchi qaysi birini tanlashi farq qilishi mumkin. Bu buzilish ham, sensor xatosi ham, ataylab chalg'itish urinishi ham bo'lishi mumkin. Laboratoriyaning modeli birinchi kelgan baytni qoldiradi va `conflicts` sonini beradi. Hisobotda ziddiyatni yashirmang.

### Hash bilan bog'lash

Tarmoqdan ajratilgan faylning SHA-256 i diskdagi fayl hash'iga teng bo'lsa, ikkalasining tarkibi bir xil. Bu kuchli dalil, lekin chegaralari bor:

- tenglik yo'lni isbotlamaydi: diskda shu tarkib boshqa yo'l bilan kelgan bo'lishi mumkin, vaqt tartibini tekshiring;
- farq aloqa yo'qligini isbotlamaydi: fayl diskda o'zgartirilgan, ochilgan arxivdan chiqqan yoki uni antivirus karantinga olgan bo'lishi mumkin;
- to'liq bo'lmagan fayl hash'i solishtirishga yaramaydi.

### Zeek hisoblagichlari

`seen_bytes` fayl tahliliga berilgan baytlar, `total_bytes` fayl to'liq hajmi (ma'lum bo'lsa), `missing_bytes` tahlil paytida butunlay o'tkazib yuborilgan baytlar, masalan paket tashlanishi tufayli. `timedout` tahlil kutish vaqtidan oshganini, `parent_fuid` fayl boshqa konteyner fayldan ajratilganini bildiradi. Hash'ni ishlatishdan oldin `missing_bytes` nol ekanini, `total_bytes` berilgan bo'lsa `seen_bytes` bilan tengligini tekshiring. `total_bytes` yo'q bo'lsa, to'liqlik e'lon qilingan uzunlikdan emas, ulanishning yopilishidan baholanadi va bu zaifroq dalil.

### Shifrlangan trafikdan nima qoladi

TLS ulanishida tarkib yopiq, lekin forensik ma'lumot yo'qolmaydi: boshlanish va davomiylik, har yo'nalishdagi hajm, `ClientHello` dagi server nomi va mijoz xususiyatlari (47-dars), DNS so'rovi va proxy'dagi `CONNECT` yozuvi. Ulardan "shu vaqtda shu stansiya shu nomli serverdan shu hajmda ma'lumot oldi" deb yozish mumkin. "Shu fayl yuklandi" deb yozish mumkin emas: buni host dalili isbotlaydi.

### NAT xaritasi

Capture NAT tashqarisida olingan bo'lsa, ichki manzil ko'rinmaydi. NIST SP 800-86 NAT qurilmasi har manzil va port moslashuvini odatda yozib borishini aytadi: shu jurnal va aniq vaqt ichki hostni beradi (43-darsdagi `natLookup`). Jurnal saqlanmasa, ko'rsatkich faqat "kompaniya tashqi manzili" bo'lib qoladi.

```mermaid
flowchart LR
  A["capture.pcap + SHA-256"] --> B["ulanishni tanlash"]
  B --> C["oqimni yig'ish: teshik, ziddiyat"]
  C --> D["obyektlarni ajratish + hash"]
  D --> E["host dalili: disk, EDR"]
  D --> F["DNS, proxy, NAT"]
  E --> G["xulosa va cheklovlar"]
  F --> G
```

## Misol: yuklangan narsani tiklash

> **Ta'lim maqsadida.** Phishing yuklab olish izi bu yerda sintetik paketlar sifatida berilgan; trafikni faqat vakolat doirasida yozing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Uni ruxsatsiz o'qish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Ikki obyekt bitta ulanishda

Bu yerda yuklash ochiq HTTP (80-port) orqali modellashtirilgan, shuning uchun tarkib ko'rinadi. Trafik TLS ichida bo'lsa (102-darsdagi proxy yozuvi `CONNECT`), bu qadam ishlamaydi va javobni host dalili beradi.

```soc run
const N = soc.net, me = "10.20.10.117", srv = "203.0.113.45";
const T = soc.time.parse("2026-03-10T05:15:00Z");
const javob = (body: string) => N.http.build("HTTP/1.1 200 OK", { "Content-Type": "application/octet-stream" }, body);
const pk = N.packet.conversation({ t: T, src: me, dst: srv, sport: 50100, dport: 80, mss: 40, messages: [
  { from: "c", data: N.http.build("GET /varaqa.docm HTTP/1.1", { Host: "avtopark-hujjat.test" }) },
  { from: "s", data: javob("O'QUV NAMUNA 1: zararsiz matn, hujjat o'rnida. ".repeat(4)) },
  { from: "c", data: N.http.build("GET /logo.bin HTTP/1.1", { Host: "avtopark-hujjat.test" }) },
  { from: "s", data: javob("O'QUV NAMUNA 2: zararsiz rasm o'rnida.") },
] });
const z = N.zeek(pk);
console.log(`paket ${pk.length}, ulanish ${z.conn.length}, so'rov ${z.http.length}, fayl ${z.files.length}`);
soc.table(z.files.map((f) => ({ name: f.name, size: f.size, toliq: f.complete, sha256: f.sha256.slice(0, 16) + "..." })), ["name", "size", "toliq", "sha256"]);
console.log("uid bir xil:", z.files.every((f) => f.uid === z.conn[0].uid));
```

```text
paket 24, ulanish 1, so'rov 2, fayl 2
 name        | size | toliq | sha256
-------------+------+-------+---------------------
 varaqa.docm | 188  | true  | c31fbc3c55389e10...
 logo.bin    | 38   | true  | b4f4035e542c9b21...
uid bir xil: true
```

Bitta ulanish, ikki so'rov, ikki fayl: ikkalasi ham `complete` va bitta `uid` ga bog'langan. Hisobotda har biri alohida qator: nom, hajm, SHA-256, qaysi so'rov. Tahlilchi faqat birinchi obyektni olsa, ikkinchisini ko'rmaydi.

Real tarmoqda keyingi qadam: `uid` orqali `conn` va `http` yozuvlarini, vaqt orqali DNS so'rovini (45-dars) bog'lash. Laboratoriya modeli faqat HTTP javobidagi tanani fayl sifatida ajratadi; so'rov tanasi (yuklash, upload) `http` logida `request_body_len` sifatida qoladi. Real Zeek har ikki yo'nalishdagi fayllarni tahlil qila oladi.

### Capture buzilsa

Endi bitta yozuvning besh nusxasini solishtiramiz: to'liq, o'rtasi teshik, birinchi segmenti yo'q va ikki xil tartibdagi ziddiyatli.

```soc run
const N = soc.net, me = "10.20.10.117", srv = "203.0.113.45";
const T = soc.time.parse("2026-03-10T05:15:00Z");
const tana = "O'QUV NAMUNA: zararsiz matn. ".repeat(6);
const pk = N.packet.conversation({ t: T, src: me, dst: srv, sport: 50100, dport: 80, mss: 50, messages: [
  { from: "c", data: N.http.build("GET /varaqa.docm HTTP/1.1", { Host: "avtopark-hujjat.test" }) },
  { from: "s", data: N.http.build("HTTP/1.1 200 OK", {}, tana) },
] });
const data = pk.filter((p) => N.packet.decode(p)!.src === srv && N.packet.decode(p)!.payload.length);
const show = (label: string, list: typeof pk) => {
  const s = N.streams(list)[0].s2c, f = N.zeek(list).files[0];
  console.log(`${label}: ${s.data.length} bayt, teshik ${s.gaps.length}, ziddiyat ${s.conflicts}, fayl ${f ? (f.complete ? "to'liq " + f.sha256.slice(0, 8) : "to'liq emas") : "ajratilmadi"}`);
};
show("to'liq capture", pk);
show("bitta segment yo'q", pk.filter((p) => p !== data[2]));
show("birinchi segment yo'q", pk.filter((p) => p !== data[0]));
const d = N.packet.decode(data[2])!;
const begona = d.payload.slice().fill(88);
const soxta = N.packet.tcp({ t: d.t + 0.0001, src: srv, dst: me, sport: 80, dport: 50100, flags: "PA", seq: d.seq, ack: d.ack, payload: begona });
show("zid nusxa keyin kelgan", [...pk, soxta]);
show("zid nusxa oldin kelgan", [...pk, { ...soxta, t: d.t - 0.0001 }]);
```

```text
to'liq capture: 214 bayt, teshik 0, ziddiyat 0, fayl to'liq ad703cd8
bitta segment yo'q: 214 bayt, teshik 1, ziddiyat 0, fayl to'liq emas
birinchi segment yo'q: 214 bayt, teshik 1, ziddiyat 0, fayl ajratilmadi
zid nusxa keyin kelgan: 214 bayt, teshik 0, ziddiyat 1, fayl to'liq ad703cd8
zid nusxa oldin kelgan: 214 bayt, teshik 0, ziddiyat 1, fayl to'liq 730d4874
```

Uchta saboq. Birinchi: bitta segment yo'qolganda uzunlik o'zgarmaydi (teshik nol bilan to'ladi), shuning uchun faqat hajmga qarab to'liqlikni bilib bo'lmaydi. Ikkinchi: birinchi ma'lumot segmenti yo'q bo'lsa, HTTP sarlavhasi topilmaydi va fayl umuman ajratilmaydi; "fayl topilmadi" degani "fayl bo'lmagan" degani emas. Uchinchi: zid nusxa natijani kelish tartibiga bog'lab qo'ydi. Ikki hol ham `ziddiyat 1` beradi, lekin qaysi baytlar qolgani boshqa: hash farq qiladi. Vosita jim tanlagan narsani tahlilchi ochiq yozadi.

### Mashq: diskdagi faylga bog'lash

Tarmoqdan ajratilgan faylni host ro'yxatiga bog'lang. Starter faqat hash'ga qaraydi.

```soc run
type NetFile = { name: string; sha256: string; complete: boolean; ts: number; client: string };
type DiskFile = { host: string; ip: string; path: string; sha256: string; created: number };

function bogla(net: NetFile[], disk: DiskFile[]): { name: string; holat: string }[] {
  // TODO: to'liqlik, hash, host va vaqt tartibini tekshiring
  return net.map((f) => ({ name: f.name, holat: disk.some((d) => d.sha256 === f.sha256) ? "diskda bor" : "topilmadi" }));
}

const T = soc.time.parse("2026-03-10T05:15:00Z");
const net = [{ name: "varaqa.docm", sha256: "aa11", complete: true, ts: T, client: "10.20.10.117" }];
const disk = [{ host: "ws-117", ip: "10.20.10.117", path: "C:\\Users\\s.toirova\\Downloads\\varaqa.docm", sha256: "aa11", created: T + 2 }];
console.log(bogla(net, disk)[0].holat);
```

```soc test
const f = (over: object) => ({ name: "a", sha256: "h1", complete: true, ts: 1000, client: "10.20.10.117", ...over });
const d = (over: object) => ({ host: "ws-117", ip: "10.20.10.117", path: "p", sha256: "h1", created: 1005, ...over });
const holat = (n: object, ds: object[]) => bogla([f(n)], ds as ReturnType<typeof d>[])[0].holat;
check("mos hash va keyingi vaqt", () => holat({}, [d({})]) === "diskda bor");
check("to'liq bo'lmagan fayl hech narsani isbotlamaydi", () => holat({ complete: false }, [d({})]) === "isbotlanmaydi");
check("boshqa stansiyadagi nusxa hisobga olinmaydi", () => holat({}, [d({ host: "ws-101", ip: "10.20.10.101" })]) === "topilmadi");
check("yuklashdan oldin mavjud nusxa", () => holat({}, [d({ created: 500 })]) === "oldin bor edi");
check("eski va yangi nusxa bo'lsa yangisi yetarli", () => holat({}, [d({ created: 500 }), d({ created: 1001 })]) === "diskda bor");
check("boshqa hash", () => holat({}, [d({ sha256: "h2" })]) === "topilmadi");
```

Xulosa matni shunday tuziladi: "05:15 UTC da `ws-117` `avtopark-hujjat.test` dan `varaqa.docm` olgan (fayl to'liq, SHA-256 ...). Shu hash'li fayl stansiyaning `Downloads` katalogida 05:15 dan keyin yaratilgan. Fayl ochilgani host telemetriyasi bilan alohida tekshiriladi." Tarmoq dalili yuklashni, disk dalili mavjudlikni, process telemetriyasi ishga tushishni ko'rsatadi: har biri faqat o'z qismiga javob beradi.

### Manfiy natija

"Boshqa stansiyalar bu manzilga ulanmagan" degan gap faqat ko'rgan nuqtangiz uchun to'g'ri. Sensor qaysi segmentlarni ko'radi, mobil va uydagi qurilmalar trafigi undan o'tadimi, saqlash muddati hodisa boshini qoplaydimi, shularni tekshiring. Qoplamagan joy bo'lsa, gapni "tekshirilgan manbalarda ko'rinmadi" deb yozing va manbalarni sanang. Bir xil savolni DNS va flow loglariga ham bering: ular odatda paket yozuvidan uzoqroq saqlanadi va kengroq nuqtani qoplaydi.

### Hisobot qatori qanday bo'ladi

| Maydon | Namuna |
|---|---|
| Manba | `capture.pcap`, SHA-256, sensor va interfeys |
| Ulanish | vaqt (UTC), ikkala uch, `uid` |
| Obyekt | so'rov, nom, hajm, SHA-256, `complete` holati |
| Usul | vosita va versiya, qo'llangan filtr |
| Cheklov | teshik soni, ziddiyat, shifrlangan yoki yozilmagan qism |

Bu jadval qayta tekshirish uchun yetarli bo'lsin: fayl nomini yozib, hash'ini va vositani yozmaslik keyingi tahlilchini noldan boshlashga majbur qiladi.

## Qachon qo'llamaslik kerak

**Har hodisada to'liq paketdan boshlash.** Ko'p savolga flow, DNS va proxy loglari yetadi. To'liq capture hajmi katta va ichida begona odamlarning ma'lumoti ko'p.

**Shifrlangan trafikni ochishga urinish.** Kalitsiz tarkib yo'q. Trafikni ochadigan inspeksiya alohida qaror: huquqiy asos, xabardor qilish va kalitlarni himoyalash kerak.

**Ajratilgan faylni "tekshirib ko'rish" uchun ochish.** Bu yangi hodisa yaratadi.

**Bitta sensor yo'qotishini e'tiborsiz qoldirish.** Teshik soni va sensor drop statistikasisiz "boshqa hech narsa yuklanmagan" degan manfiy xulosa asossiz.

**Tarmoqdan hujumchi shaxsini chiqarish.** Manzil soxta yoki oraliq server bo'lishi mumkin. Atributsiya alohida, uzoq va ko'pincha keraksiz ish.

## Amalda nima qilish kerak

- Capture nuqtalari, saqlash muddati va aylanma buferni hodisadan oldin belgilang; qayerdan o'tmaydigan trafikni ham yozing.
- Faylni olishdan oldin yozuvning SHA-256 ini hisoblang va custody oching (95-dars).
- Har ajratilgan obyekt uchun: `uid`, so'rov, hajm, hash, to'liqlik, ajratgan vosita va versiyasi.
- Hash'ni host bilan bog'lashda vaqt tartibini va soat og'ishini tekshiring.
- NAT, DHCP va proxy jurnallarini tarmoq dalili bilan bir xil muddat saqlang.
- Xulosaga "ko'rilmagan" bo'limini qo'shing: shifrlangan qism, teshik, yozilmagan yo'nalish.

## Xulosa

- Sessiyani tiklash sequence raqamiga tayanadi; teshik, o'rtadan boshlanish va ziddiyat alohida qayd etiladi.
- Bitta ulanishda bir nechta obyekt bo'lishi mumkin; hammasini hash bilan ro'yxatga oling.
- To'liq bo'lmagan fayl hash'i hech narsani solishtirmaydi.
- Hash tenglik tarkibni isbotlaydi, yo'lni va ishga tushishni emas.
- Shifrlangan va yozilmagan trafik haqida xulosa chiqarmang, cheklov sifatida yozing.
