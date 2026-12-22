---
n: 19
slug: log-pipeline
title: "Log yig'ish pipeline'i: agent, bufer, backpressure va yo'qotish"
summary: "Agentdan omborgacha yo'l: at-most-once va at-least-once, xotira va disk buferi, backpressure yoki tashlab yuborish, dublikatlar va bufer hajmini hisoblash. Laboratoriyada uzilishni modellashtirib, nima yo'qolishini va nima ikki marta kelishini o'lchaysiz."
duration: 55
sources:
  - id: fluent-bit-buffer
    note: "Buferlash rejimlari: xotira, fayl tizimi, ring buffer; mem_buf_limit inputni to'xtatadi, storage.total_limit_size eng eski chunk'ni tashlaydi"
  - id: vector-docs
    note: "Xotira va disk buferi, when_full: block yoki drop_newest, end-to-end acknowledgements"
  - id: syslog-ng-docs
    note: "Flow-control oynasi, normal va reliable disk-buffer"
  - id: nist-800-92
    note: "Log boshqaruvi infratuzilmasi: yig'ish, saqlash va ko'rib chiqish bosqichlari haqidagi umumiy qo'llanma (2006)"
quiz:
  - q: "Markaziy server 30 daqiqa ishlamadi. Agentda faqat xotira buferi bor, u to'lganda yangi hodisa tashlanadi. Natija?"
    options:
      - "Agent hammasini manbadan qayta o'qiydi"
      - "Sig'imdan oshgani yo'qoladi va o'lchovsiz bu bilinmaydi"
      - "Bufer to'lishi bilan manba to'xtab, qabul qiluvchi qaytgach davom etadi"
      - "Yo'qotish bo'lmaydi, lekin qayta yuborilgan dublikatlar ko'payib ketadi"
    answer: 1
    explain: "Tashlab yuborish siyosatida sig'imdan ortig'i qaytmaydi. Shuning uchun yo'qotilgan hodisalar soni metrikasi va 'manba jim' alerti kerak."
  - q: "At-least-once yetkazishda qabul qiluvchi oldi, lekin tasdiq (ack) yo'qoldi. Nima bo'ladi?"
    options:
      - "Paket qayta yuboriladi va omborda dublikat paydo bo'ladi"
      - "Jo'natuvchi o'chirgani uchun paket yo'qoladi"
      - "Qabul qiluvchi ack'ni qayta yuboradi, jo'natuvchi esa paketni takrorlamaydi"
      - "Navbat operator tasdig'igacha to'xtaydi"
    answer: 0
    explain: "Jo'natuvchi tasdiqsiz paket yetib borganini bilmaydi. Qayta yuborish yo'qotishdan himoya qiladi, narxi dublikat. Dublikat kalit bo'yicha olib tashlanadi."
  - q: "UDP syslog ishlatilyapti va qabul qiluvchi to'lib qoldi. Jo'natuvchi nimani biladi?"
    options:
      - "Qabul qiluvchidan xato kodini olib, yuborishni sekinlatadi"
      - "Ack kelmaganini sezib, yo'qolgan datagrammalarni qayta yuboradi"
      - "Hech narsani: UDP'da tasdiq yo'q, ortig'i jim yo'qoladi"
      - "Syslog protokoli bo'yicha ortig'ini o'zi disk buferiga yozib qo'yadi"
    answer: 2
    explain: "UDP'da tasdiq va qayta yuborish yo'q. Muhim manbalar uchun TCP yoki TLS va agent buferi kerak."
  - q: "Fluent Bit'da output uchun `storage.total_limit_size` to'ldi. Hujjatga ko'ra nima bo'ladi?"
    options:
      - "Input qayta ishga tushirilguncha to'xtaydi"
      - "Fluent Bit chiqish xatosi bilan to'xtaydi va navbatdagi hamma chunk diskda qoladi"
      - "Yangi kelgan chunk tashlanadi, navbatdagi eski ma'lumot esa saqlanib qoladi"
      - "Navbatdagi eng eski chunk o'chirilib, yangisiga joy ochiladi"
    answer: 3
    explain: "Chegara navbat hajmini cheklaydi va eng eski ma'lumot yo'qoladi. Uzoq uzilishda aynan hodisaning boshlanishi ketishi mumkin, shuning uchun chegara uzilish davomiyligidan hisoblanadi."
  - q: "Dublikatlarni faqat xabar matni bo'yicha olib tashlash taklif qilindi. Xavfi?"
    options:
      - "Xavfi yo'q: bir xil matn doim bitta hodisa"
      - "Haqiqiy takrorlar (ketma-ket xato kirishlar) ham o'chib ketadi"
      - "Faqat UDP'dan kelgan nusxalar o'chadi"
      - "Matnlarni solishtirish indeksni to'ldirib yuboradi"
    answer: 1
    explain: "Bir xil matnli alohida hodisalar aynan hujum signali bo'lishi mumkin. Kalit manba, hodisaning manba bergan raqami va boshqa noyob maydonlardan tuziladi."
  - q: "`block` (backpressure) siyosati qachon muammo tug'diradi?"
    options:
      - "Har doim: `block` hodisani yo'qotadi, shuning uchun u amalda ishlatilmaydi"
      - "Faqat agent diski bo'sh bo'lsa, chunki kutish uchun yozadigan joy qolmaydi"
      - "Manba kutolmasa: ilova sekinlashishi yoki UDP yo'qotishi mumkin"
      - "Qayta yuborishlar ko'payib, qabul qiluvchida dublikatlar to'planib qolganda"
    answer: 2
    explain: "Backpressure yuqoriga tarqaladi. Fayldan o'qiydigan agent kutib tura oladi, ilovaga sinxron yozadigan yoki UDP yuboradigan manba esa yo'q."
task:
  title: "Dublikatni to'g'ri kalit bilan olib tashlash"
  prompt: |
    Agent qayta ulanganda oldingi paketni yana yubordi. `uniqueEvents(list)` funksiyasini yozing: faqat **bir hodisaning qayta yuborilgan nusxalarini** olib tashlang, birinchi nusxa qolsin.

    Har yozuvda `host`, `boot` (mashina yuklanishi id'si), `seq` (shu yuklanish ichidagi tartib raqami) va `msg` bor. Bir hodisa `host`, `boot` va `seq` uchligi bir xil bo'lgan yozuvdir. Starter `msg` bo'yicha solishtiradi va haqiqiy takrorlarni ham o'chiradi.
  lang: ts
  starter: |
    type Rec = { host: string; boot: string; seq: number; msg: string };

    function uniqueEvents(list: Rec[]): Rec[] {
      // TODO: kalitni to'g'rilang
      return soc.logs.dedup(list, (r) => r.msg);
    }

    const fail = "Failed password for root from 203.0.113.50";
    const batch: Rec[] = [
      { host: "www", boot: "b1", seq: 1, msg: fail },
      { host: "www", boot: "b1", seq: 2, msg: fail },
      { host: "www", boot: "b1", seq: 2, msg: fail },
    ];
    console.log(uniqueEvents(batch).length);
  solution: |
    type Rec = { host: string; boot: string; seq: number; msg: string };

    function uniqueEvents(list: Rec[]): Rec[] {
      return soc.logs.dedup(list, (r) => JSON.stringify([r.host, r.boot, r.seq]));
    }

    const fail = "Failed password for root from 203.0.113.50";
    const batch: Rec[] = [
      { host: "www", boot: "b1", seq: 1, msg: fail },
      { host: "www", boot: "b1", seq: 2, msg: fail },
      { host: "www", boot: "b1", seq: 2, msg: fail },
    ];
    console.log(uniqueEvents(batch).length);
  solutionNotes: |
    - Kalitga hodisaning manbasi bergan identifikator kiradi, matn emas.
    - `boot` bo'lmasa qayta yuklangan mashinada `seq` yana 1 dan boshlanib, yangi hodisa dublikat deb o'chadi.
    - `JSON.stringify` bilan yig'ilgan kalitda maydonlar aralashib ketmaydi.
    - Real manbada bunday raqam bo'lmasa, kalit vaqt, manba va matn xeshidan tuziladi va xato ehtimoli yozib qo'yiladi.
  checklist:
    - "qayta yuborilgan nusxa olib tashlanadi"
    - "bir xil matnli alohida hodisalar qoladi"
    - "boshqa host yoki boot alohida"
    - "birinchi nusxa saqlanadi"
---

## Muammo

Dushanba kuni ertalab tergovchi shanba kechasidagi SSH urinishlarini qidiryapti. SIEM'da 23:10 dan 23:40 gacha bitta ham yozuv yo'q. Hujum bo'lmaganmi? Yo'q: o'sha vaqtda markaziy qabul qiluvchi yangilanayotgan edi, agentning xotira buferi to'ldi va ortig'i tashlab yuborildi. Hech kim buni ko'rmadi, chunki yo'qolgan hodisa o'zi haqida xabar bermaydi.

Log yig'ish oddiy "fayldan o'qib, serverga yuborish" emas. Bu uzilishlar, sekin qabul qiluvchi va to'lgan disk bilan yashaydigan pipeline. Undagi har bir sozlama "nima yo'qoladi va qachon" savoliga javob beradi.

## Asosiy g'oya

```mermaid
flowchart LR
  A[Manba: fayl, journal, API] --> B[Agent: o'qish va parsing]
  B --> C[Bufer: xotira yoki disk]
  C --> D[Transport: TLS]
  D --> E[Qabul qiluvchi]
  E --> F[Ombor va indeks]
  E -. ack .-> C
```

Har bosqichda bitta savol: **keyingisi qabul qila olmasa, nima bo'ladi?** Javob to'rtta: kutish, diskka yozish, tashlab yuborish yoki qulash.

### Yetkazish kafolati

| Kafolat | Qanday ishlaydi | Narxi |
|---|---|---|
| At-most-once | Yubor va unut (UDP syslog) | Yo'qotish mumkin, jim |
| At-least-once | Ack kelmaguncha saqlab, qayta yubor | Dublikatlar |
| Exactly-once | Amalda tor doirada va qabul qiluvchi yordamida | Murakkab |

Xavfsizlik loglari uchun odatiy tanlov at-least-once va keyin dublikatni olib tashlash. Yo'qolgan hodisani qaytarib bo'lmaydi, ortiqcha nusxani esa o'chirsa bo'ladi.

### Backpressure

Backpressure - qabul qiluvchi ulgurmaganini yuqoriga signal qilish. Uni yuqoriga uzatsangiz manba sekinlashadi yoki o'zida ushlab turadi. Uzatmasangiz, bufer to'lgach nimanidir tashlaysiz. Ikkalasi ham qaror, lekin yashirin qaror eng yomoni.

Manba turi muhim. Fayldan o'qiydigan agent kutib tura oladi: fayl joyida, faqat rotatsiya undan oldin o'tib ketmasin. UDP yuboradigan qurilma yoki push qiluvchi ilova kutolmaydi.

## Chuqurroq: bufer turlari va sozlamalar

### Xotira va disk

Xotira buferi tez, lekin process yoki mashina qulasa ichidagi hodisalar yo'qoladi. Vector hujjati disk buferini yozuv avval diskka tushib, keyin o'qiladigan write-ahead log kabi ta'riflaydi: agent qayta ishga tushganda qolgan joyidan davom etadi. Default holatda disk har yozuvda emas, 500 ms oraliqda sinxronlanadi, demak juda qisqa oyna qoladi.

Vector'da bufer to'lganda ikki tanlov muhim:

- `block` (default) - joy bo'shaguncha kutadi va backpressure hosil qiladi;
- `drop_newest` - yangi hodisani tashlaydi; hujjat uni kam qiymatli ma'lumot uchun mos deydi.

```yaml
sinks:
  siem:
    type: http
    buffer:
      type: disk
      max_size: 1073741824
      when_full: block
```

(Bu parcha: `inputs`, `uri` va boshqa majburiy kalitlar ko'rsatilmagan.) `end-to-end acknowledgements` yoqilsa, qo'llaydigan manba hodisani qabul qiluvchi tasdiqlagunicha "o'qildi" deb belgilamaydi.

Fluent Bit'da ham uch rejim bor: faqat xotira, fayl tizimi va xotiradagi ring buffer (`memrb`). Ring buffer to'lsa input to'xtamaydi, **eng eski** chunk tashlanadi. Xotira rejimida `mem_buf_limit` to'lganda input pauza qilinadi; hujjat ba'zi input pluginlarda bu ma'lumot yo'qotishga olib kelishini ogohlantiradi. Fayl rejimida output uchun `storage.total_limit_size` to'lsa, eng eski chunk o'chiriladi.

syslog-ng flow-control oynasi to'lganda manbadan o'qishni to'xtatadi. Uning diskli buferi ikki xil: `reliable(yes)` sekinroq, lekin qulashda ham yo'qotmaslikka mo'ljallangan; `reliable(no)` tezroq, ammo hujjat qulashda yo'qotish mumkinligini aytadi.

```conf
destination d_siem {
    network("siem.avtopark.test" port(6514) transport("tls")
        disk-buffer(reliable(yes) capacity-bytes(1073741824))
    );
};
```

Bu ham parcha: TLS sertifikat sozlamalari alohida beriladi (11-dars).

### Hajmni hisoblash

Uzilishni yo'qotishsiz o'tkazish uchun:

`bufer = kirish EPS * uzilish soniyasi * bitta hodisa hajmi`

EPS o'rtacha emas, **cho'qqi** qiymatda olinadi. Hodisa paytida log ko'payadi: parol urinishlari yoki skanerlash EPS'ni bir necha barobar oshiradi, ya'ni bufer eng kerak paytda tezroq to'ladi. Uzilishdan keyin yana bir vaqt kerak: navbatni bo'shatish. Qabul qiluvchi tezligi kirishdan katta bo'lmasa, navbat hech qachon tugamaydi.

### Kuzatilishi shart bo'lgan o'lchovlar

Pipeline'ning o'zi log manbasi: tashlangan hodisalar, qayta urinishlar, bufer to'ldirilishi, eng eski yuborilmagan yozuv yoshi, manbadan oxirgi hodisa vaqti. Oxirgisi eng foydalisi: agent o'chirilsa yoki tarmoq uzilsa, boshqa hech qanday metrika yuborilmaydi, faqat "bu host 15 daqiqadan beri jim" degan alert ishlaydi (30-dars).

NIST SP 800-92 log boshqaruvini infratuzilma va butun tashkilot bo'ylab jarayon sifatida ko'radi. Amaliy xulosa (kurs tavsiyasi): manbadan omborgacha har qismning egasi bo'lsin. Hujjat 2006 yildagi, asboblar o'zgargan.

### Agent, agentsiz va oraliq qabul qiluvchi

Yig'ish usuli yo'qotish joyini belgilaydi. **Agent** manba mashinasida turadi: faylni yoki journal'ni o'qiydi, qayerga yetganini (offset, cursor) eslab qoladi va uzilishdan keyin davom ettiradi. **Agentsiz** usulda qurilma o'zi syslog yuboradi (tarmoq uskunalari odatda shunday): o'rnatish oson, lekin bufer va qayta yuborish imkoniyati qurilmaga bog'liq, ko'pincha juda kichik. Uchinchi usul - **API orqali tortish** (cloud va SaaS loglari): yo'qotish ko'pincha API'ning saqlash muddati va so'rov chegarasiga bog'liq bo'ladi, shuning uchun yig'uvchi qayerda to'xtaganini saqlashi va orqada qolganini o'lchashi kerak.

Uzoq filialda yoki agentsiz qurilmalar ko'p joyda **oraliq qabul qiluvchi** (relay) qo'yiladi: qurilma yaqindagi relayga yuboradi, relay diskli bufer bilan markazga uzatadi. Aloqa uzilsa, yo'qotish o'rniga kechikish olasiz. Relay ham nazorat ostidagi server: uning diski, patchlari va kirish huquqlari bor.

### Rotatsiya va offset

Fayldan o'qiydigan agent uchun klassik yo'qotish joyi - log rotatsiyasi. Agent orqada qolsa va fayl siqilib yoki o'chirilib ketsa, o'qilmagan qator qaytmaydi. Ikki amaliy qoida: rotatsiyada saqlanadigan eski fayllar soni agentning eng uzun kutilgan uzilishidan katta bo'lsin, va agent `copytruncate` kabi fayl qisqartiradigan usulni qanday ko'tarishini sinovda tekshiring. Offset fayli yo'qolsa agent hammasini boshidan yuboradi (dublikat) yoki faqat oxiridan boshlaydi (yo'qotish): qaysi biri ekanini sozlamadan bilib oling.

### Tartib va vaqt

Pipeline tartibni kafolatlamasligi mumkin: qayta urinishlar, bir necha parallel ulanish va overflow buferi yangi hodisani eskisidan oldin yetkazadi. Vector hujjati overflow rejimida tartib kafolati yo'qligini aytadi. Shuning uchun har yozuvda ikki vaqt saqlansin: **hodisa vaqti** (manbada) va **qabul vaqti** (omborda). Ularning farqi pipeline kechikishining tayyor o'lchovi, katta yoki manfiy farq esa soat muammosi yoki orqada qolgan agent belgisi (10-dars).

### Transport xavfsizligi

Loglarda login, IP manzil, ba'zan shaxsiy ma'lumot bo'ladi, shuning uchun tarmoqda shifrlanishi kerak. Qabul qiluvchi ham jo'natuvchini tanishi kerak: ochiq portga istalgan kishi soxta yozuv yuborsa, tergov noto'g'ri yo'lga ketadi. Mijoz sertifikati yoki tokenli autentifikatsiya va qabul qiluvchida tezlik chegarasi ikkalasini ham yopadi. Bitta manbaning portlashi boshqalarning navbatini siqib chiqarmasligi uchun muhim manbalar alohida navbatga qo'yiladi: ilovaning debug toshqini autentifikatsiya loglarini yo'qotmasin.

### Qayerda parsing qilinadi

Agentda parsing qilish trafikni kamaytiradi, lekin parser xatosi hodisani o'sha joyda buzadi yoki tashlaydi. Xavfsiz tartib: asl qator (raw) saqlansin, ajratilgan maydonlar unga qo'shilsin va parse bo'lmagan yozuv tashlanmasdan alohida belgilansin (23-dars). Filtrlash ham shunday: agentda tashlangan hodisa tergovga hech qachon yetib bormaydi.

### Manba pasporti

Yuqoridagi qarorlarni bir joyda saqlash uchun har manbaga qisqa pasport yuriting. Avtopark MChJ uchun namuna:

| Manba | Usul | Bufer | To'lganda | Yo'qotishni qanday bilamiz |
|---|---|---|---|---|
| `www` auth loglari | agent, TLS | disk, 24 soat cho'qqi | kutish | host jim alerti, offset orqada qolishi |
| chegara router | syslog, relay orqali | relay diski | eng eskisini o'chirish | relay hisoblagichlari |
| ilova debug loglari | agent | xotira | yangisini tashlash | tashlangan hodisalar soni |
| cloud audit | API orqali tortish | yig'uvchi holati | kutish | oxirgi olingan hodisa vaqti |

Pasport hodisa paytida ham ishlaydi: tahlilchi "bu oraliqda yozuv yo'q" degan joyda yo'qotish mumkin bo'lganmi yoki manba haqiqatan jim turganmi, shuni ajrata oladi. Xulosa hisobotida bu farq aniq yozilsin: "shu vaqt oralig'ida router loglari yo'q, sababi relay uzilishi" degan jumla "trafik bo'lmagan" degan taxmindan butunlay boshqa narsa.

Pasportni o'zgarishlar bilan birga yangilang. Yangi server, yangi ilova yoki agent versiyasi yangilanishi buferning default sozlamasini o'zgartirishi mumkin, shuning uchun yangilanishdan keyin uzilish mashqini qisqa variantda takrorlash foydali.

## Misol: uzilishni o'lchash

> **Ta'lim maqsadida.** Parol urinishlari bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan; ruxsatsiz kirishga urinish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Tashlash yoki kutish

Model: sekundiga 200 hodisa keladi, qabul qiluvchi 500 tasini oladi, lekin 10-daqiqada 30 daqiqalik uzilish bo'ladi. Bufer 100 000 hodisalik.

```soc run
const base = { inEps: 200, outEps: 500, buffer: 100_000, seconds: 3600, outages: [[600, 2400]] as [number, number][] };
for (const onFull of ["drop", "block"] as const) {
  const r = soc.logs.simulate({ ...base, onFull });
  console.log(`${onFull}: keldi ${r.received}, yetdi ${r.delivered}, yo'qoldi ${r.lost}, manbada ${r.atSource}, eng katta kechikish ${r.maxDelaySec} s`);
}
const need = soc.logs.bufferNeeded({ eps: 200, outageSec: 1800, bytesPerEvent: 600, outEps: 500 });
console.log(`kerak: ${need.events} hodisa, ${(need.bytes / 1e6).toFixed(0)} MB, bo'shatish ${need.drainSec} s`);
```

```text
drop: keldi 720000, yetdi 460000, yo'qoldi 260000, manbada 0, eng katta kechikish 1800 s
block: keldi 720000, yetdi 720000, yo'qoldi 0, manbada 0, eng katta kechikish 1800 s
kerak: 360000 hodisa, 216 MB, bo'shatish 1200 s
```

`drop` siyosatida uzilishning birinchi 8 daqiqasidan keyin bufer to'ladi va qolgani yo'qoladi. `block` da hech narsa yo'qolmaydi, lekin manba ushlab turishi kerak va hodisalar o'nlab daqiqa kechikadi: oyna bo'yicha ishlaydigan qoidalar bu kechikishni hisobga olishi shart (27-dars). Model soddalashtirilgan: real agentlarda paketlar, qayta urinish oraliqlari va siqish bor.

### Dublikat va uni olib tashlash

```soc run
const r = soc.logs.simulate({ inEps: 200, outEps: 500, buffer: 100_000, seconds: 600, ackLoss: 0.05, batch: 100, seed: 3 });
console.log(`yetkazildi ${r.delivered}, qayta yuborilgan ${r.duplicates}`);
const sent = [
  { host: "www", seq: 7, msg: "Failed password for admin" },
  { host: "www", seq: 8, msg: "Failed password for admin" },
  { host: "www", seq: 7, msg: "Failed password for admin" },
];
console.log("kalit bo'yicha:", soc.logs.dedup(sent, (e) => `${e.host}#${e.seq}`).length);
console.log("matn bo'yicha:", soc.logs.dedup(sent, (e) => e.msg).length);
```

```text
yetkazildi 120000, qayta yuborilgan 4800
kalit bo'yicha: 2
matn bo'yicha: 1
```

Uch yozuvdan bittasi qayta yuborilgan, ikkitasi haqiqiy. Kalit bo'yicha javob 2, matn bo'yicha 1: parol urinishlarini sanaydigan qoida noto'g'ri sonni oladi.

### Mashq: to'g'ri kalit

```soc run
type Rec = { host: string; boot: string; seq: number; msg: string };

function uniqueEvents(list: Rec[]): Rec[] {
  // TODO: kalitni to'g'rilang
  return soc.logs.dedup(list, (r) => r.msg);
}

const fail = "Failed password for root from 203.0.113.50";
const batch: Rec[] = [
  { host: "www", boot: "b1", seq: 1, msg: fail },
  { host: "www", boot: "b1", seq: 2, msg: fail },
  { host: "www", boot: "b1", seq: 2, msg: fail },
];
console.log(uniqueEvents(batch).length);
```

```soc test
check("qayta yuborilgan nusxa olib tashlanadi, haqiqiy takror qoladi", () => uniqueEvents(batch).length === 2);
check("boshqa host alohida", () => uniqueEvents([{ host: "www", boot: "b1", seq: 1, msg: "a" }, { host: "api", boot: "b1", seq: 1, msg: "a" }]).length === 2);
check("qayta yuklanishdan keyin seq takrorlanishi mumkin", () => uniqueEvents([{ host: "db01", boot: "b1", seq: 1, msg: "start" }, { host: "db01", boot: "b2", seq: 1, msg: "start" }]).length === 2);
check("birinchi nusxa saqlanadi", () => uniqueEvents([{ host: "h", boot: "b", seq: 1, msg: "birinchi" }, { host: "h", boot: "b", seq: 1, msg: "ikkinchi" }])[0].msg === "birinchi");
check("maydonlar chegarasi aralashmaydi", () => uniqueEvents([{ host: "a", boot: "b1", seq: 1, msg: "x" }, { host: "ab", boot: "1", seq: 1, msg: "x" }]).length === 2);
```

## Qachon qo'llamaslik kerak

**Hamma manbaga disk buferi shart emas.** Kam qiymatli debug loglar uchun xotira buferi va tashlash siyosati yetadi; bu qaror yozib qo'yilsin.

**Ishlab chiqarish ilovasini log uchun bloklamang.** Sinxron yozuv backpressure olsa, foydalanuvchi so'rovlari to'xtaydi. Ilova faylga yozsin, agent o'qisin.

**Cheksiz bufer yo'q.** Chegarasiz disk buferi diskni to'ldirib, shu serverdagi boshqa xizmatlarni ham yiqitadi. Vector hujjatiga ko'ra disk buferga yozib bo'lmasa Vector o'zini to'xtatadi.

**Dublikatni agressiv kalit bilan o'chirmang.** Shubha bo'lsa ikkala yozuvni saqlang, sanashda kalitni hisobga oling.

## Amalda nima qilish kerak

- Har manba uchun yetkazish kafolatini va bufer to'lganda nima bo'lishini bitta jadvalda yozing.
- Muhim manbalarda TCP yoki TLS va disk buferi; hajmni cho'qqi EPS va maqbul uzilishdan hisoblang.
- Tashlangan hodisalar, bufer to'ldirilishi va "manba jim" alertlarini yoqing.
- Disk bufer katalogi uchun alohida joy va monitoring ajrating.
- Uzilish mashqi o'tkazing: qabul qiluvchini sinov muhitida o'chiring va hisobni solishtiring.
- Asl qatorni saqlang, parse bo'lmaganini alohida belgilang.

## Xulosa

- At-most-once jim yo'qotadi, at-least-once dublikat beradi.
- To'lgan bufer qarori: kutish, tashlash yoki eng eskisini o'chirish; default va hujjatni tekshiring.
- Bufer hajmi = cho'qqi EPS, uzilish va hodisa hajmi.
- Dublikat kaliti manba identifikatoridan tuziladi, matndan emas.
- Yo'qotishni faqat alohida o'lchov va "jim manba" alerti ko'rsatadi.
