---
n: 51
slug: ddos-va-waf
title: "DDoS va WAF: aniqlash, cheklash va tiklanish"
summary: "DDoS turlari (hajmiy, protokol, ilova), SYN flood va SYN cookie, rate limiting va token bucket, WAF rejimlari, anomaly scoring va false positive. Laboratoriyada SYN backlog modelini, so'rovlarni cheklashni va o'quv WAF qoidalarini sinab, ular nimani to'xtatib, nimani o'tkazib yuborishini o'lchaymiz."
duration: 60
sources:
  - id: cisa-ddos
    note: "DDoS turlari (hajmiy, protokol, ilova), tayyorgarlik, javob va tiklanish bo'yicha qo'shma qo'llanma"
  - id: rfc-4987
    note: "SYN flooding mexanizmi va himoyalar: filtrlash, backlog, taymer, SYN cache, SYN cookie va ularning cheklovlari"
  - id: owasp-crs
    note: "Anomaly scoring: qoidalar ball yig'adi, chegaraga yetganda bloklash, paranoia level"
  - id: modsecurity-rules
    note: "SecRuleEngine On, Off, DetectionOnly va qoidani istisno qilish direktivalari"
quiz:
  - q: "Kanalingiz 1 Gbit/s, hujum trafigi 20 Gbit/s. Ofisdagi WAF yordam beradimi?"
    options:
      - "Ha, WAF hujum so'rovlarini bloklasa, ular kanalda joy egallamay qo'yadi"
      - "Ha, WAF'dagi rate limit'ni keskin qattiqlashtirsak, kirish kanali yana bo'shaydi"
      - "Yo'q, trafik kanalni WAF'ga yetmasdan to'ldiradi: tozalash provayder darajasida kerak"
      - "Yo'q, WAF faqat DNS so'rovlarini tekshiradi va bu trafikni umuman ko'rmaydi"
    answer: 2
    explain: "Hajmiy hujum o'tkazish qobiliyatini tugatadi. Undan keyin turgan qurilma faqat kanal o'tkazgan qismni ko'radi."
  - q: "SYN cookie nima uchun backlog tugashini yengadi?"
    options:
      - "Server yarim ochiq ulanish uchun holat saqlamay, kerakli ma'lumotni SYN-ACK raqamiga kodlaydi"
      - "Server SYN yuborgan har manbani tekshirib, javob bermaganlarini firewall'da bloklaydi"
      - "Backlog chegarasi olib tashlanadi va yarim ochiq ulanishlar diskda navbatda saqlanadi"
      - "Server ulanish o'rnatishni UDP orqali bajaradi, UDP'da esa yarim ochiq holat bo'lmaydi"
    answer: 0
    explain: "RFC 4987 bo'yicha SYN cookie SYN-RECEIVED holati uchun holat ajratmaydi. Buning narxi: ayrim TCP opsiyalarini saqlash qiyinlashadi."
  - q: "WAF `DetectionOnly` rejimida. Nimani kutish kerak?"
    options:
      - "Mos so'rovlar bloklanadi, ammo audit logga hech narsa yozilmaydi"
      - "Qoidalar ishlab, yozib boradi, lekin hech narsani to'xtatmaydi"
      - "Qoidalar umuman baholanmaydi, logga faqat o'tgan so'rovlarning o'zi tushadi"
      - "Faqat CRITICAL qoidalar bloklaydi, qolgan mosliklar shunchaki logga yoziladi"
    answer: 1
    explain: "Bu sozlash davri: false positive'larni ko'rish mumkin. Uni blok rejimi deb hisoblash xavfli."
  - q: "Qidiruv sahifasidagi qonuniy so'rov SQL qoidasiga tushib, bloklanmoqda. Eng yaxshi tuzatish?"
    options:
      - "Shu yo'ldagi hamma so'rovlar uchun WAF'ni o'chirib, faqat loglashni saqlab qolish"
      - "Hamma yo'llarda SQL qoidalarini o'chirish, chunki ilovaning o'zi himoya qilishi kerak"
      - "Umumiy anomaly chegarasini 100 ga ko'tarib, qonuniy qidiruvlarni bloklamaslik"
      - "Shu yo'l va qoidaga tor istisno, ilovada parametrlangan so'rovni tasdiqlash"
    answer: 3
    explain: "Tor istisno ko'r nuqtani minimal saqlaydi. WAF ilovadagi himoyaning o'rnini bosmaydi, shuning uchun ilovada parametrlangan so'rov tasdiqlanadi. Qolgan variantlar himoyani keragidan keng o'chiradi."
  - q: "Manba IP bo'yicha rate limit qo'yildi. Minglab turli manzildan kam-kam so'rov keladi. Natija?"
    options:
      - "Har manba chegaradan past qolib, server baribir bosiladi: global va endpoint cheklovi ham kerak"
      - "Rate limit jami so'rovni ham sanaydi va server sig'imiga yetganda ortig'ini to'xtatadi"
      - "Cheklov manzillar sonidan qat'i nazar ishlaydi, chunki chelak hamma manbaga umumiy"
      - "Manba uchun chegarani juda pasaytirsak, hujum to'xtaydi va mijozlar buni sezmaydi"
    answer: 0
    explain: "Kalit tanlovi qoidaning ko'r nuqtasi. Bir nechta kalit (manba, akkaunt, endpoint, jami) birga ishlatiladi."
  - q: "Trafik keskin oshdi. Birinchi qadam?"
    options:
      - "Manbalar orasida xorijiylar ko'p bo'lsa, barcha xorij manzillarini darhol bloklash"
      - "Serverni qayta ishga tushirib, yig'ilgan ulanishlarni tozalash va keyin kuzatish"
      - "Baseline, manba va yo'l taqsimoti bo'yicha hujum yoki qonuniy yukligini tasdiqlash"
      - "Loglashni vaqtincha o'chirib, bo'shagan resursni so'rovlarga xizmat qilishga berish"
    answer: 2
    explain: "Noto'g'ri tashxis qonuniy mijozlarni uzadi. Ayni paytda provayderga oldindan xabar berish va playbook'ni faollashtirish kechiktirilmaydi."
task:
  title: "Token bucket cheklovchisi"
  prompt: |
    `cheklov(events, o)` funksiyasini yozing. `events` `{ t, key }` qatorlari (vaqt bo'yicha tartiblanmagan bo'lishi mumkin), `o` = `{ rate, burst }`.

    Har `key` uchun chelak `burst` token bilan boshlanadi, sekundiga `rate` token to'ladi, lekin `burst` dan oshmaydi. So'rov kelganda kamida 1 token bo'lsa o'tadi va 1 token olinadi, aks holda cheklanadi. Natija: cheklangan so'rovlar soni, `key` bo'yicha obyekt (cheklanganlari yo'q kalitlar kirmaydi).

    Starter har kalitdan faqat birinchi `burst` ta so'rovni o'tkazadi va vaqt o'tishini hisobga olmaydi.
  lang: ts
  starter: |
    type Req = { t: number; key: string };

    function cheklov(events: Req[], o: { rate: number; burst: number }): Record<string, number> {
      // TODO: vaqt o'tishi bilan token to'ldiring
      const seen: Record<string, number> = {};
      const out: Record<string, number> = {};
      for (const e of events) {
        seen[e.key] = (seen[e.key] ?? 0) + 1;
        if (seen[e.key] > o.burst) out[e.key] = (out[e.key] ?? 0) + 1;
      }
      return out;
    }

    const web = soc.day({ scenarios: ["web-shell"] }).of("web").map((e) => ({ t: e.t, key: e.src! }));
    console.log(cheklov(web, { rate: 0.2, burst: 5 }));
  solution: |
    type Req = { t: number; key: string };

    function cheklov(events: Req[], o: { rate: number; burst: number }): Record<string, number> {
      const state = new Map<string, { tokens: number; t: number }>();
      const out: Record<string, number> = {};
      for (const e of [...events].sort((a, b) => a.t - b.t)) {
        const s = state.get(e.key) ?? { tokens: o.burst, t: e.t };
        s.tokens = Math.min(o.burst, s.tokens + (e.t - s.t) * o.rate);
        s.t = e.t;
        if (s.tokens >= 1) s.tokens -= 1;
        else out[e.key] = (out[e.key] ?? 0) + 1;
        state.set(e.key, s);
      }
      return out;
    }

    const web = soc.day({ scenarios: ["web-shell"] }).of("web").map((e) => ({ t: e.t, key: e.src! }));
    console.log(cheklov(web, { rate: 0.2, burst: 5 }));
  solutionNotes: |
    - To'ldirish vaqt farqiga proporsional va `burst` bilan cheklanadi.
    - Saralash shart: log yozuvlari tartibsiz kelsa, vaqt farqi manfiy bo'lib qoladi.
    - Cheklangan so'rov token olmaydi.
    - Real tizimda holat bir nechta server orasida bo'lishilishi va eski kalitlar tozalanishi kerak.
  checklist:
    - "burst qadar so'rov darhol o'tadi"
    - "vaqt o'tgach token tiklanadi"
    - "token burst dan oshmaydi"
    - "kalitlar mustaqil"
---

## Muammo

Juma kuni soat 11:00 da `api.avtopark.test` sekinlashdi, dispetcher ilovasi xarita nuqtalarini yuklamayapti. Monitoring so'rovlar sonining bir necha barobar oshganini ko'rsatadi. Bu hujummi, mobil ilovaning xato yangilanishi (cheksiz qayta urinish) mi yoki oylik hisobot kunimi? Noto'g'ri javob ikki tomondan zarar: hujumni "yuk" deb bilish xizmatni yiqitadi, qonuniy trafikni "hujum" deb bloklash esa mijozlarni o'zingiz uzib qo'yishingiz. Shuning uchun himoya oldindan quriladi va javob tartibi oldindan yoziladi.

## Asosiy g'oya

**DDoS** (Distributed Denial of Service) - ko'p manbadan xizmatni ishlamaydigan darajaga yetkazish. CISA, FBI va MS-ISAC'ning qo'shma qo'llanmasi uch turni ajratadi:

| Tur | Nima tugaydi | Qayerda ko'rinadi | Kim to'xtata oladi |
|---|---|---|---|
| Hajmiy (volumetric) | o'tkazish qobiliyati | interfeys va flow hajmi | provayder, DDoS himoya xizmati, CDN |
| Protokol | ulanish holati, qurilma resurslari | `SYN` soni, yarim ochiq ulanishlar | OS sozlamasi, firewall, load balancer |
| Ilova (L7) | CPU, ulanishlar pooli, ma'lumot bazasi | so'rov soni, javob vaqti, xato ulushi | rate limit, WAF, kesh, ilova |

Umumiy qoida: **to'xtatish nuqtasi tugaydigan resursdan oldinda** bo'lishi kerak. Kanal to'lgan bo'lsa, ichkaridagi qurilmaning sozlamasi yordam bermaydi.

## Chuqurroq: protokol va ilova

### SYN flood

TCP ulanishi uch qadamli: `SYN`, `SYN-ACK`, `ACK`. Server `SYN` ni olgach, yakunlanmagan ulanish uchun joy ajratadi va `ACK` ni kutadi. RFC 4987 tasvirlaganidek, hujumchi javob bermaydigan (ko'pincha soxta) manbalardan ko'p `SYN` yuborib, shu **backlog** ni to'ldiradi va qonuniy so'rovlar rad etiladi. RFC sanagan himoyalar va ularning narxi:

- **filtrlash** - soxta manba manzilli paketlarni tarmoq chegarasida to'sish; butun internetda joriy etilganiga tayanib bo'lmaydi;
- **backlog'ni kattalashtirish** - vaqtinchalik yordam, lekin katta qiymatlar ayrim implementatsiyalarda yomon ishlaydi;
- **kutish taymerini qisqartirish** - bog'liqsiz joyni tezroq bo'shatadi, sekin tarmoqdagi qonuniy mijozni uzishi mumkin;
- **SYN cache** - to'liq holat o'rniga kichik yozuv saqlash;
- **SYN cookie** - holat saqlamaslik: kerakli ma'lumot javobdagi boshlang'ich sequence raqamiga kodlanadi. Cheklovi: ayrim TCP opsiyalari bilan mos kelmasligi mumkin;
- **firewall yoki proxy** - ulanishni o'zi qabul qilib, yakunlanganini server tomonga uzatadi.

### Rate limiting va token bucket

**Token bucket** modeli: har kalit uchun chelak; sekundiga `rate` token to'ladi, sig'imi `burst`. So'rov token oladi; token bo'lmasa cheklanadi (HTTP'da odatda `429 Too Many Requests`). `burst` qisqa to'lqinni kechiradi, `rate` o'rtacha tezlikni belgilaydi.

Kalit tanlovi qoidaning xarakterini belgilaydi:

| Kalit | Yaxshi ishlaydi | Muammosi |
|---|---|---|
| manba IP | bitta manbali ortiqcha so'rov | NAT ortidagi ko'p foydalanuvchi bitta kalit; taqsimlangan manbalar ko'rinmaydi |
| akkaunt yoki API kalit | autentifikatsiyalangan API | login endpoint'ida hali akkaunt yo'q |
| endpoint | qimmat so'rov (hisobot, qidiruv) | hamma mijozni birga cheklaydi |
| jami (global) | orqadagi resursni asrash | kim cheklanishini tanlamaydi |

Kalit va chegara hujumni emas, **xizmat sig'imini** aks ettirishi kerak: qimmat endpoint uchun past, arzon uchun yuqori.

### WAF

**Web Application Firewall** HTTP so'rov va javoblarni qoidalar bilan tekshiradi. ModSecurity qoida mexanizmi, OWASP CRS esa umumiy qoidalar to'plami. CRS anomaly scoring ishlatadi: har mos qoida ball qo'shadi (`CRITICAL` 5, `ERROR` 4, `WARNING` 3, `NOTICE` 2), jami chegaraga yetsa bloklanadi; standart kiruvchi chegara 5. **Paranoia level** qancha qat'iy qoida yoqilishini belgilaydi (standart 1): yuqori daraja ko'proq narsani tutadi va ko'proq false positive beradi.

ModSecurity'da `SecRuleEngine` uch qiymat oladi: `On`, `Off`, `DetectionOnly`. `DetectionOnly` qoidalarni ishlatadi, lekin to'xtatuvchi amalni bajarmaydi. Istisnolar `SecRuleRemoveById` yoki `SecRuleUpdateTargetById` kabi direktivalar bilan yoziladi.

WAF chegarasi: u so'rov matnini ko'radi, ilova mantiqini emas. Ruxsat tekshiruvi (bir mijoz boshqasining reysini ko'rishi) yoki qonuniy ko'rinishdagi so'rov ketma-ketligi uning uchun oddiy trafik. Asosiy himoya ilovada (AppSec kursi), WAF esa qo'shimcha qatlam.

## Misol: model bilan o'lchash

> **Ta'lim maqsadida.** Bu yerda SYN flood va shubhali web so'rovlar faqat himoyachi ko'radigan model va sintetik log sifatida berilgan. Xizmat ishini buzish Jinoyat kodeksining 278-5-moddasi (Kompyuter sabotaji) doirasiga tushishi mumkin (kurs talqini), web loglar esa shaxsga doir ma'lumot saqlaydi (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

### SYN backlog

```soc run
for (const cookies of [false, true]) {
  const f = soc.net.synFlood({ cookies });
  const fail = f.reduce((a, x) => a + x.legit_failed, 0);
  console.log(`cookies=${cookies}: eng ko'p yarim ochiq ${Math.max(...f.map((x) => x.half_open))}, rad etilgan qonuniy ${fail}`);
}
for (const o of [{ backlog: 2048 }, { timeout: 5 }]) {
  const fail = soc.net.synFlood(o).reduce((a, x) => a + x.legit_failed, 0);
  console.log(JSON.stringify(o), "rad etilgan:", fail);
}
```

```text
cookies=false: eng ko'p yarim ochiq 512, rad etilgan qonuniy 2745
cookies=true: eng ko'p yarim ochiq 0, rad etilgan qonuniy 0
{"backlog":2048} rad etilgan: 1976
{"timeout":5} rad etilgan: 1251
```

Modelda 90 soniyaning 10-60 oralig'ida hujum keladi. Cookie'siz backlog (512) to'ladi va qonuniy ulanishlar rad etiladi; backlog'ni to'rt barobar oshirish yoki taymerni 5 soniyaga tushirish yo'qotishni kamaytiradi, lekin yo'q qilmaydi. Cookie yoqilganda holat saqlanmagani uchun backlog muammosi yo'qoladi. Model faqat shu mexanizmni ko'rsatadi: unda paket yo'qotish, CPU narxi va kanal to'lishi yo'q, shuning uchun raqamlarni real sig'im deb olmang.

### Rate limit va WAF

`web-shell` ssenariysi bor kunning web loglarida ikki nazoratni sinaymiz:

```soc run
const day = soc.day({ scenarios: ["web-shell"] });
const web = day.of("web");
const r = soc.net.rateLimit(web, { rate: 0.2, burst: 5 });
console.log(`so'rov ${web.length}, cheklangan ${r.limited.length}, ssenariynikidan ${r.limited.filter((e) => day.malicious(e)).length}/${web.filter((e) => day.malicious(e)).length}`);
const w = soc.net.waf();
const flagged = web.filter((e) => w.check(e).flagged);
console.log(`WAF belgiladi ${flagged.length}, ssenariynikidan ${flagged.filter((e) => day.malicious(e)).length}`);
for (const p of ["/api/v1/search?q=student+union+select+committee", "/api/v1/search?q=Toshkent+--+Samarqand"]) {
  const v = w.check({ method: "GET", path: p, userAgent: "AvtoparkMobile/4.2" });
  console.log(p.split("q=")[1], `ball ${v.score}, qoida ${v.matched}, blok ${v.blocked}`);
}
```

```text
so'rov 490, cheklangan 20, ssenariynikidan 20/45
WAF belgiladi 18, ssenariynikidan 0
student+union+select+committee ball 5, qoida 1001, blok true
Toshkent+--+Samarqand ball 3, qoida 1006, blok false
```

Natija ikki nazoratning chegarasini aniq ko'rsatadi. Rate limit ssenariydagi 45 so'rovdan 20 tasini, ya'ni tez ketma-ket razvedkani kesdi; qolganlari, jumladan sekin yuborilgan yuklash va keyingi so'rovlar o'tdi. WAF 18 so'rovni belgiladi, lekin ssenariydan **birortasini ham emas**: ular internetdagi skanerlarning `/.env` kabi yo'llarga urinishlari, ssenariydagi fayl yuklash va yuklangan faylga so'rovlar esa hech bir qoidaga o'xshamaydi. Shuning uchun upload'ni himoya qilish WAF'da emas: fayl turini serverda tekshirish, yuklash papkasida bajarishni o'chirish va web server jarayonidan ishga tushgan buyruqlarni auditd yoki EDR bilan kuzatish (13 va 53-darslar).

Oxirgi ikki qator false positive'ni ko'rsatadi: talaba uyushmasi haqidagi oddiy qidiruv ball 5 olib bloklandi. Bunday holda butun qoidani o'chirish emas, shu yo'l uchun tor istisno (laboratoriyada `exclude: [{ id: 1001, path: "/api/v1/search" }]`) va ilova parametrlangan so'rov ishlatishini tasdiqlash. Laboratoriyaning qoidalari ataylab sodda va raqamlari o'zimizniki, ular CRS qoidalari emas.

### Kalit tanlovi

Qimmat hisobot endpoint'iga 200 ta manbadan bir daqiqada 600 ta so'rov keladi, shu vaqtda 20 ta mijoz xaritani odatdagidek so'raydi. Bir xil trafikni ikki kalit bilan cheklaymiz:

```soc run
const T = soc.time.parse("2026-03-06T06:00:00Z");
const sorov = (t: number, n: number, path: string) => ({ d: soc.make.web(t, `198.51.100.${n}`, "GET", path, 200, 900, "AvtoparkMobile/4.2") });
const web = soc.dataset([
  ...Array.from({ length: 600 }, (_, i) => sorov(T + i / 10, 1 + (i % 200), "/api/v1/report")),
  ...Array.from({ length: 60 }, (_, i) => sorov(T + i, 201 + (i % 20), "/api/v1/track")),
]).events;
const yol = (e: { data: Record<string, unknown> }) => String(e.data.path);
for (const [nom, o] of [["manba IP", { rate: 0.2, burst: 5 }], ["endpoint", { rate: 2, burst: 20, key: yol }]] as const) {
  const { limited } = soc.net.rateLimit(web, o);
  const soni = (p: string) => limited.filter((e) => yol(e) === p).length;
  console.log(`${nom}: hisobot ${soni("/api/v1/report")}/600, xarita ${soni("/api/v1/track")}/60 cheklandi`);
}
```

```text
manba IP: hisobot 0/600, xarita 0/60 cheklandi
endpoint: hisobot 461/600, xarita 0/60 cheklandi
```

Manba bo'yicha cheklov hech narsani kesmadi: har manzil daqiqada atigi 3 ta so'rov yubordi. Endpoint kaliti hisobot yukini uning sig'imiga tushirdi va xaritaga tegmadi. Narxi ham ko'rinadi: endpoint kaliti hisobotni so'ragan qonuniy mijozni hujumchidan ajratmaydi, u faqat orqadagi resursni asraydi. Shuning uchun akkaunt yoki API kalit bo'yicha cheklov va kesh bilan birga ishlatiladi.

### Mashq: cheklovchini yozing

```soc run
type Req = { t: number; key: string };

function cheklov(events: Req[], o: { rate: number; burst: number }): Record<string, number> {
  // TODO: vaqt o'tishi bilan token to'ldiring
  const seen: Record<string, number> = {};
  const out: Record<string, number> = {};
  for (const e of events) {
    seen[e.key] = (seen[e.key] ?? 0) + 1;
    if (seen[e.key] > o.burst) out[e.key] = (out[e.key] ?? 0) + 1;
  }
  return out;
}

const web = soc.day({ scenarios: ["web-shell"] }).of("web").map((e) => ({ t: e.t, key: e.src! }));
console.log(cheklov(web, { rate: 0.2, burst: 5 }));
```

```soc test
const q = (key: string, ...ts: number[]) => ts.map((t) => ({ t, key }));
const o = { rate: 1, burst: 3 };
check("burst qadar o'tadi, keyingisi cheklanadi", () => cheklov(q("a", 0, 0, 0, 0), o).a === 1);
check("vaqt o'tgach token tiklanadi", () => cheklov(q("a", 0, 0, 0, 2, 2), o).a === undefined);
check("token burst dan oshmaydi", () => cheklov(q("a", 0, 100, 100, 100, 100), o).a === 1);
check("kalitlar mustaqil", () => { const r = cheklov([...q("a", 0, 0, 0, 0, 0), ...q("b", 0)], o); return r.a === 2 && r.b === undefined; });
check("tartibsiz kelgan yozuvlar", () => JSON.stringify(cheklov(q("a", 10, 0, 0, 0, 10), o)) === "{}");
check("web loglarda etalon bilan bir xil", () => {
  const web = soc.day({ scenarios: ["web-shell"] }).of("web");
  const ref = soc.net.rateLimit(web, { rate: 0.2, burst: 5 }).limited.length;
  const mine = cheklov(web.map((e) => ({ t: e.t, key: e.src! })), { rate: 0.2, burst: 5 });
  return Object.values(mine).reduce((a, b) => a + b, 0) === ref;
});
```

## Javob va tiklanish

Qo'llanmaning tavsiyalari (tasdiqlash, reja, provayder, cheklash, tiklash va tahlil) asosida ish tartibi:

1. **Tasdiqlash** - monitoring va trafik tahlili bilan hujumni qonuniy yukdan ajrating: manbalar taqsimoti, so'ralayotgan yo'llar, javob kodlari, baseline bilan farq.
2. **Rejani faollashtirish** - rollar, aloqa kanali va qaror qabul qiluvchi oldindan belgilangan.
3. **Provayderni xabardor qilish** - internet yoki hosting provayderi va DDoS himoya xizmati trafikni tozalashi yoki qayta yo'naltirishi mumkin.
4. **Cheklash** - turga qarab: CDN, rate limit, WAF qoidasi, qimmat funksiyani vaqtincha o'chirish.
5. **Kuzatish** - hujum shakli o'zgaradi; shu paytda boshqa alertlar e'tiborsiz qolmasin: auth va data loglarini kuzatishda davom eting.
6. **Tiklash va tahlil** - xizmat holatini tekshirib qayta ochish, keyin saboqlar va rejani yangilash.

```mermaid
flowchart TD
  A["Trafik keskin oshdi"] --> B{"Qonuniy yukmi"}
  B -->|"Ha"| C["Sig'imni kengaytirish, sababni tuzatish"]
  B -->|"Yo'q yoki noma'lum"| D["Reja va provayder"]
  D --> E{"Qaysi resurs tugayapti"}
  E -->|"Kanal"| F["Provayder yoki DDoS xizmati"]
  E -->|"Ulanish holati"| G["SYN cookie, firewall, load balancer"]
  E -->|"Ilova"| H["Rate limit, WAF, kesh"]
```

Vaqtinchalik qoidalarni (geografik blok, qattiq rate limit) hodisadan keyin olib tashlash sanasi bilan yozing; aks holda ular oylab qolib, qonuniy mijozlarni uzadi.

### Hodisa paytida nima yoziladi

Javob davomida kamida quyidagilar vaqt belgisi bilan qayd etiladi: hujum boshlanishi va aniqlanishi, qaysi resurs tugagani, so'ralgan yo'llar va manbalar taqsimoti, qo'llangan har bir cheklov va uning ta'siri, provayder bilan yozishma. Cheklov qo'ygandan keyin doim ikki sonni o'lchang: to'xtatilgan so'rovlar va zarar ko'rgan qonuniy so'rovlar. Ikkinchisi oshib ketsa, qoida torroq qilinadi. Bu yozuv hodisadan keyingi tahlilning asosi bo'ladi va keyingi safar qaysi chora birinchi bo'lib ishlashi kerakligini ko'rsatadi.

### WAF'ni sozlash tsikli

Yangi qoida to'plami uch bosqichdan o'tadi. Avval `DetectionOnly`: bir necha ish haftasi trafik yig'iladi va eng ko'p ishlagan qoidalar yo'l bo'yicha guruhlanadi. Keyin har guruhga qaror: haqiqiy urinish (qoida qoladi), qonuniy so'rov (tor istisno yoki ilovani tuzatish), noma'lum (ilova egasiga savol). Oxirida blok rejimi, avval kam xavfli yo'llarda. Ilova yangi versiyasi chiqqanda tsikl qisqa ko'rinishda takrorlanadi, chunki yangi parametr yangi false positive beradi.

## Tayyorgarlik

DDoS kuni yangi narsa sozlash kech. Oldindan: xizmat va uning bog'liqliklari ro'yxati (DNS, to'lov, xarita), odatdagi trafik baseline'i, provayder va himoya xizmati bilan aloqa raqamlari, origin server IP'sini CDN ortida yashirish va faqat CDN'dan qabul qilish, statik sahifa rejimi va mashq. O'lchov: aniqlashgacha va cheklashgacha vaqt, qonuniy so'rovlarning muvaffaqiyat ulushi, noto'g'ri bloklanganlar.

## Qachon qo'llamaslik kerak

**WAF'ni ilova zaifligining davosi deb bilmang.** U ba'zi ko'rinishlarni to'sadi; ildiz sabab kodda qoladi. Vaqtinchalik virtual patch'ga tuzatish muddati qo'ying.

**WAF'ni sinovsiz blok rejimida yoqmang.** Avval `DetectionOnly` da false positive'larni yig'ib, istisnolarni yozing.

**Faqat manba IP bo'yicha cheklamang.** Mobil operator NAT'i ortida minglab haydovchi bitta manzil bo'lishi mumkin.

**Katta geografik blokni birinchi javob qilmang.** U o'z mijozlaringizni uzadi va taqsimlangan hujumga yordam bermaydi.

**Hujumga hujum bilan javob bermang.** Manbalar ko'pincha begona, buzilgan qurilmalar.

## Amalda nima qilish kerak

- Har ommaviy endpoint uchun sig'im va rate limit kalitini yozing.
- WAF loglarini SIEM'ga yuboring; qoida bo'yicha bloklar va istisnolarni haftalik ko'rib chiqing.
- Server OS'ida SYN flood himoyasi yoqilganini tekshiring va load balancer imkoniyatini bilib oling.
- DDoS playbook va provayder aloqasini yiliga kamida bir marta mashq qiling.
- Trafik o'sishi alertini manba sog'lig'i va javob vaqti bilan birga ko'ring.

## Xulosa

- DDoS turi qaysi resurs tugashini aytadi va himoya shu resursdan oldinda bo'lishi kerak.
- SYN cookie holat saqlamay backlog muammosini yechadi, lekin TCP opsiyalari bo'yicha narxi bor.
- Token bucket `rate` va `burst` bilan ishlaydi; kalit tanlovi uning ko'r nuqtasini belgilaydi.
- Laboratoriyada WAF 18 skaner so'rovini belgiladi, lekin fayl yuklash ssenariysini ko'rmadi; oddiy qidiruvni esa bloklab qo'ydi.
- Javob tasdiqlash, reja, provayder, tor cheklov va hodisadan keyin qoidalarni yig'ishtirishdan iborat.
