---
n: 46
slug: dns-himoyasi
title: "DNS himoyasi: tunnel, DGA, sinkhole va RPZ"
summary: "DNS orqali boshqaruv kanali va DGA izlarini aniqlash: subdomen soni va uzunligi, entropiya, NXDOMAIN ulushi, TXT ulushi va nega yakka belgi aldaydi. Protective DNS va RPZ bilan bloklash hamda sinkhole. Laboratoriyada tunnel ssenariysi topiladi, CDN false positive ko'riladi va RPZ zonasi qo'llanadi."
duration: 60
sources:
  - id: attack-t1071-004
    note: "DNS orqali boshqaruv kanali tushunchasi va aniqlash strategiyasi"
  - id: attack-t1568-002
    note: "Domain Generation Algorithms: tasodifiy ko'rinishli va so'zli DGA, M1031 mitigation"
  - id: isc-rpz
    note: "RPZ: DNS firewall g'oyasi"
  - id: bind-arm
    note: "response-policy: trigger turlari (client IP, QNAME, IP, NSDNAME, NSIP) va siyosat amallari (NXDOMAIN, NODATA, PASSTHRU, local data)"
  - id: rfc-1035
    note: "Label 63 oktet, nom 255 oktet chegarasi va RCODE qiymatlari"
  - id: cisa-pdns
    note: "Protective DNS: siyosat asosida javob, sinkhole, IP orqali chetlab o'tish cheklovi va DNS portlarini bloklash"
quiz:
  - q: "Bitta mijoz soatiga `d4f0a9.static.example.net` kabi 100 ta noyob subdomen so'radi. Tunnel deyishdan oldin nimani tekshirasiz?"
    options:
      - "Hech narsani: 100 ta noyob nom tunnel uchun yetarli"
      - "Faqat entropiyani: yuqori chiqsa, tunnel deb hostni ajratish"
      - "Nom uzunligi, TXT ulushi, domen egasi va so'rov manbasini"
      - "Nom lug'at so'ziga o'xshaydimi: o'xshasa zararsiz deb yopish"
    answer: 2
    explain: "CDN va antivirus xizmatlari ham noyob nom ishlab chiqaradi. Hukm bir nechta belgi va kontekstdan chiqadi, istisno esa egasi aniqlangan domenlar uchun yoziladi."
  - q: "Nega DGA'ni (ro'yxatdan o'tgan) domen bo'yicha guruhlab, subdomen sonini sanaydigan qoida ko'rmaydi?"
    options:
      - "DGA so'rovlari shifrlangan bo'lib, resolver logida nom ko'rinmaydi"
      - "DGA nomlari 63 oktetdan uzun bo'lgani uchun parser ularni tashlaydi"
      - "DGA javoblari muvaffaqiyatsiz, ular DNS logiga umuman yozilmaydi"
      - "Har nom alohida ro'yxatdan o'tgan domen: har guruhda bitta nom qoladi"
    answer: 3
    explain: "Tunnel bitta domen ostida ko'p nom beradi, DGA esa ko'p domen. Shuning uchun DGA uchun hisob mijoz bo'yicha, NXDOMAIN bo'lgan noyob domenlar ustida olib boriladi."
  - q: "`NXDOMAIN` va javobsiz so'rov (`rcode` yo'q) farqi?"
    options:
      - "`NXDOMAIN` - \"nom yo'q\" degan javob, ikkinchisida javob kelmagan"
      - "Farqi yo'q: ikkalasi ham nom mavjud emasligini tasdiqlaydi"
      - "`NXDOMAIN` resolver nosozligi, javobsizlik esa domen yo'qligi"
      - "`NXDOMAIN` RPZ bloki, javobsizlik esa har doim hujum belgisi"
    answer: 0
    explain: "RFC 1035 RCODE 3 nom mavjud emasligini bildiradi. Javobsizlik esa tarmoq, filtr yoki sensor bilan bog'liq bo'lishi mumkin."
  - q: "RPZ orqali domen bloklandi. RPZ logi quyidagilardan qaysi birini ko'rsata olmaydi?"
    options:
      - "Shu nomni qaysi mijoz va qachon so'raganini"
      - "IP bilan ulangan yoki boshqa resolver ishlatgan qurilmani"
      - "So'ralgan nomga siyosatdagi qaysi trigger va qaysi qoida mos kelganini"
      - "Mijozga qaytarilgan javob turini (`NXDOMAIN` yoki boshqa)"
    answer: 1
    explain: "Protective DNS faqat o'zidan o'tgan so'rovni ko'radi. CISA hujjati ham IP bilan bevosita yuradigan trafik uni chetlab o'tishini aytadi, shuning uchun firewall va egress nazorati kerak."
  - q: "Sinkhole nima beradi, `NXDOMAIN` dan farqli?"
    options:
      - "Hostdagi zararli jarayonni to'xtatib, faylini o'chirib beradi"
      - "Authoritative serverga so'rov yuborib, domenni tortib oladi"
      - "Keyingi ulanishlarni himoyachi boshqaradigan manzilda ko'rsatadi"
      - "Faqat mijozdagi xato matni farq qiladi, yangi yozuv hosil bo'lmaydi"
    answer: 2
    explain: "Sinkhole javobi boshqariladigan manzil bo'ladi, unga kelgan ulanishlar qaysi host va qaysi port bilan urinayotganini ko'rsatadi."
  - q: "Bir mijozda 30 daqiqada `wpad.corp.avtopark.test` va `printer.corp.avtopark.test` uchun `NXDOMAIN` ko'p. Eng ehtimolli izoh?"
    options:
      - "DGA: `NXDOMAIN` ko'pligi algoritm yasagan domenni bildiradi"
      - "DNS orqali sizib chiqish: nomlarga fayl bo'laklari kodlangan"
      - "Resolver buzilgan va ichki nomlarga ataylab xato javob beradi"
      - "Ichki nomlarni avtomatik qidirish yoki noto'g'ri sozlash"
    answer: 3
    explain: "Hisob mijoz bo'yicha **noyob ro'yxatdan o'tgan domenlar** ustida bo'lsa, bu nomlar bitta domenga tegishli va chegaradan o'tmaydi. Lekin sozlash xatosi sababi yozib qo'yiladi."
task:
  title: "DGA nomzodlari: mijoz bo'yicha NXDOMAIN domenlar"
  prompt: |
    `dgaNomzod(rows, chegara)` DNS yozuvlarini (`src`, `query`, `rcode`) olib, **kamida `chegara` ta turli ro'yxatdan o'tgan domen** uchun `NXDOMAIN` olgan mijoz IP'larini alifbo tartibida qaytarsin. Ro'yxatdan o'tgan domen - oxirgi ikki label (registrni e'tiborsiz qoldiring, oxirgi nuqtani olib tashlang).

    Bitta domenning turli subdomenlari va takror so'rovlar bitta sanaladi.

    Starter barcha `NXDOMAIN` javoblarni sanaydi va shuning uchun ichki sozlash xatosini ham nomzod qiladi.
  lang: ts
  starter: |
    type Q = { src: string; query: string; rcode: string };

    function dgaNomzod(rows: Q[], chegara: number): string[] {
      // TODO: mijoz bo'yicha noyob ro'yxatdan o'tgan domenlarni sanang
      const n = new Map<string, number>();
      for (const r of rows) if (r.rcode === "NXDOMAIN") n.set(r.src, (n.get(r.src) ?? 0) + 1);
      return [...n].filter(([, k]) => k >= chegara).map(([ip]) => ip).sort();
    }

    const names = soc.net.dns.samples(7, 40).dga.map((query) => ({ src: "10.20.10.118", query, rcode: "NXDOMAIN" }));
    console.log(dgaNomzod(names, 20));
  solution: |
    type Q = { src: string; query: string; rcode: string };

    function dgaNomzod(rows: Q[], chegara: number): string[] {
      const domen = new Map<string, Set<string>>();
      for (const r of rows) {
        if (r.rcode !== "NXDOMAIN") continue;
        const d = r.query.toLowerCase().replace(/\.$/, "").split(".").slice(-2).join(".");
        const s = domen.get(r.src) ?? new Set<string>();
        s.add(d);
        domen.set(r.src, s);
      }
      return [...domen].filter(([, s]) => s.size >= chegara).map(([ip]) => ip).sort();
    }

    const names = soc.net.dns.samples(7, 40).dga.map((query) => ({ src: "10.20.10.118", query, rcode: "NXDOMAIN" }));
    console.log(dgaNomzod(names, 20));
  solutionNotes: |
    - Hisob birligi so'rov emas, noyob ro'yxatdan o'tgan domen: takror urinish va ichki nom xatolari shishmaydi.
    - `slice(-2)` soddalashtirish: `co.uz` kabi suffikslarda real tizim Public Suffix List ishlatadi.
    - `NOERROR` javoblar sanalmaydi: DGA ko'p nomni sinaydi, ko'pi mavjud emas.
    - Natija nomzod. So'zlardan yasalgan DGA yoki juda sekin so'rov chegaradan o'tmasligi mumkin, shuning uchun bu yagona qoida emas.
  checklist:
    - "faqat NXDOMAIN sanaladi"
    - "noyob domen mijoz bo'yicha sanaladi"
    - "subdomen va registr farqi bitta domenni ikkiga bo'lmaydi"
    - "natija tartiblangan"
---

## Muammo

SOC tong paytida bitta stansiyadan bitta domen ostidagi yuzlab g'alati uzun nomlarni ko'radi. Firewall jim: stansiya tashqariga to'g'ridan-to'g'ri hech narsa ochmagan. U faqat DNS so'ragan, DNS esa deyarli har tarmoqda ruxsat etilgan. Kimdir "DNS'ni bloklab bo'lmaydi-ku" deydi va alertni yopadi. Ikkinchi holat teskarisi: tahlilchi CDN domenining yuzlab noyob nomini "tunnel" deb e'lon qilib, stansiyani tarmoqdan uzadi.

DNS himoyasi ikki savolga javob beradi: **qaysi so'rov oqimi g'alati** va **kerak bo'lsa uni qanday to'xtatamiz**. Bittasini yakka belgi bilan hal qilib bo'lmaydi.

## Asosiy g'oya

### Nega DNS

MITRE ATT&CK T1071.004 (Application Layer Protocol: DNS) hujumchi buyruq va natijalarni mijoz-server orasidagi DNS trafigi ichiga joylashtirishi mumkinligini ta'riflaydi (DNS tunneling). Sabab: DNS ko'p joyda ochiq, ba'zan autentifikatsiyadan oldin ham, va rekursiv resolver tashqi authoritative serverga so'rovni **o'zi** uzatadi. Stansiya internetga chiqmasa ham, nomdagi ma'lumot domen egasining serveriga yetib boradi.

### DGA

**DGA** (domain generation algorithm) zararli dastur boshqaruv domenini ro'yxatdan emas, algoritm bilan yasaydi (T1568.002). Har kun minglab nomzod bo'lishi mumkin, shuning uchun bitta manzilni bloklash yetmaydi. ATT&CK ikki ko'rinishni aytadi: tasodifiy harflar ketma-ketligi va so'zlarni ulab yasalgan nomlar. Ikkinchisi entropiya bilan sezilmaydi.

### Chegaralar

RFC 1035: bitta label ko'pi bilan 63 oktet, butun nom 255 oktet. Shuning uchun ko'p ma'lumot uzatadigan tunnel uzun label va ko'p so'rov beradi: bu belgilar tasodifiy emas. `RCODE` 3 (`NXDOMAIN`) "bunday nom yo'q" degan javob.

## Chuqurroq: belgilar va ularning tuzog'i

| Belgi | Nimani ko'rsatadi | Aldanadigan holat |
|---|---|---|
| Bir domen ostida noyob subdomen soni | ma'lumot nomga kodlanayotgan bo'lishi mumkin | CDN, antivirus, telemetriya |
| Subdomen uzunligi | katta yuk | ba'zi xizmat nomlari uzun |
| Entropiya (bit/belgi) | tasodifiylik | xash ko'rinishli CDN nomlari ham yuqori |
| `NXDOMAIN` bo'lgan noyob domenlar | DGA urinishlari | noto'g'ri sozlash, kengaytma |
| `TXT`/noodatiy tur ulushi | javobda ma'lumot olish | email tekshiruvlari TXT so'raydi |
| Yangi ko'rilgan domen | kam uchrashi | yangi SaaS va reklama |

Entropiya `H = -sum(p * log2 p)`: nomdagi belgilar taqsimoti qanchalik tekisligi. `aaaa` uchun 0, `abab` uchun 1. U faqat xom ashyo, hukm emas.

Ro'yxatdan o'tgan domenni ajratish ham nozik: `example.co.uz` kabi holatda oxirgi ikki label noto'g'ri guruh beradi. Real tizim **Public Suffix List** ishlatadi; laboratoriya esa oxirgi ikki labelni oladi.

### Aniqlash yondashuvlari

- **Hajm va shakl** (tunnel): mijoz va domen juftligi bo'yicha noyob nomlar soni, uzunlik va so'rov turlari.
- **Mijoz xulqi** (DGA): bitta mijozning noyob `NXDOMAIN` domenlari, qisqa oynada.
- **Reputatsiya va yangilik**: tahdid ma'lumoti va domen yoshi (73-76 darslar).
- **Jarayon konteksti**: so'rovni brauzer emas, odatda DNS so'ramaydigan jarayon berayotgani (ATT&CK aniqlash strategiyasi ham shunga tayanadi; process telemetriyasi 53-darsda).

### Chegarani o'z muhitingizdan oling

Tayyor raqam yo'q. Avval bir-ikki haftalik DNS logidan baseline yig'ing: mijoz va domen juftligi bo'yicha noyob nomlar soni, uzunlik taqsimoti, har mijozning kunlik `NXDOMAIN` domenlari. Keyin chegarani shunday qo'yingki, odatdagi eng katta qonuniy qiymatlar (antivirus, CDN, monitoring) istisno ro'yxatida aniq nom bilan tursin, qoida esa qolganiga qarasin. Baseline yig'ilgan davrda zararlanish bo'lgan bo'lishi mumkinligini unutmang: eng katta qiymatlarni qo'lda ko'rib chiqing.

Bitta oyna ham yetarli emas. Qisqa oyna keskin portlashni, uzun oyna (kun, hafta) esa sekin va oz hajmli kanalni ko'rsatadi: ikkalasi alohida qoida. So'zlardan yasalgan DGA nomlari harf tasodifiyligi bilan ajralmaydi, shuning uchun unda `NXDOMAIN` portlashi, yangi domen va tahdid ma'lumoti asosiy belgilar bo'ladi. Qoidaning bunday ko'r nuqtalari qoida tavsifida yozib qo'yilsin: keyingi tahlilchi "toza" natijani noto'g'ri talqin qilmasin.

```mermaid
flowchart LR
  H["ws-121"] -->|"uzun nom"| R["Ichki resolver (siyosat, RPZ)"]
  R -->|"ruxsat"| A["Domenning authoritative serveri"]
  R -->|"bloklandi: NXDOMAIN yoki sinkhole"| H
  R --> L["DNS log: kim, nima, javob"]
```

Resolver'ni o'tkazib yuboradigan so'rov logda ham, RPZ'da ham ko'rinmaydi.

### Resolver joylashuvi va shifrlangan DNS

Aniqlash va bloklash resolver nuqtasida ishlaydi. Agar stansiya ofis resolver'ini chetlab, to'g'ridan-to'g'ri tashqi serverga so'rasa, ichki log bo'sh qoladi. Shifrlangan DNS (DoH, DoT) esa so'rov mazmunini tarmoq sensoridan yashiradi: sensor faqat resolver manziliga shifrlangan ulanishni ko'radi. CISA va NSA qo'llanmasi shu sababli zarur bo'lmasa chiquvchi 53 (DNS) va 853 (DoT) portlarini, ruxsatsiz DoH serverlariga trafikni bloklashni va brauzerlarni korporativ sozlash bilan boshqarishni tavsiya qiladi. Aks holda eng yaxshi siyosat faqat unga bo'ysungan qurilmalarga ta'sir qiladi.

Protective DNS shu g'oyaning xizmat ko'rinishi: resolver so'ralgan nom va qaytgan IP'ni tahdid ma'lumoti bilan solishtiradi va shubhali javobni o'zgartiradi. U DNSSEC yoki shifrlashni almashtirmaydi va IP orqali yuradigan trafikni ko'rmaydi.

## Misol: tunnel, CDN va DGA

> **Ta'lim maqsadida.** DNS tunnel va DGA bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday kanal bilan ma'lumotni ruxsatsiz olib chiqish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini), DNS logi esa xodim qaysi saytga kirganini ko'rsatadi: uni faqat berilgan vakolat doirasida o'qing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

### Bir kunlik DNS

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["dns-tunnel"] });
const st = soc.net.dns.stats(day.of("dns"));
soc.table(st.slice(0, 3), ["src", "domain", "queries", "unique_sub", "avg_sub_len", "avg_entropy", "txt_ratio", "nxdomain_ratio"]);
const t = soc.net.dns.tunnels(day.of("dns"));
console.log(t.map((x) => `${x.src} ${x.domain}`));
const belgilangan = day.of("dns").filter((e) => t.some((x) => e.src === x.src && String(e.data.query).endsWith(x.domain)));
const s = day.score(belgilangan);
console.log(`precision ${s.precision}, recall ${s.recall}`);
```

```text
 src          | domain            | queries | unique_sub | avg_sub_len | avg_entropy | txt_ratio | nxdomain_ratio
--------------+-------------------+---------+------------+-------------+-------------+-----------+----------------
 10.20.10.121 | sinov-tunnel.test | 400     | 400        | 60          | 3.859       | 1         | 0
 10.20.10.111 | avtopark.test     | 6       | 6          | 5           | 1.728       | 0         | 0.167
 10.20.10.119 | avtopark.test     | 8       | 5          | 3.8         | 1.418       | 0         | 0
[
  "10.20.10.121 sinov-tunnel.test"
]
precision 1, recall 1
```

Tunnel qatori boshqalaridan keskin ajraladi: 400 ta noyob nom, o'rtacha 60 belgili subdomen, hammasi `TXT`. Precision va recall 1 faqat shu sintetik kunda: real trafikda uzun nomli qonuniy xizmatlar bor va chegaralar baseline bilan tanlanadi. Qoida shartlari: `unique_sub >= 50` va `avg_sub_len >= 30`, ya'ni kurs qiymatlari. Sekin va kam hajmli kanal bu chegaradan past qoladi; uni topish uchun uzunroq oyna (bir hafta) va domen bo'yicha umumiy hajm ham kuzatiladi.

### CDN tuzog'i va DGA

```soc run
const N = soc.net;
const n = N.dns.samples(7, 100);
const orta = (xs: number[]) => (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2);
for (const [nomi, ro] of Object.entries(n)) {
  const f = ro.map(N.dns.features);
  console.log(`${nomi.padEnd(7)} entropiya ${orta(f.map((x) => x.entropy))}, subdomen ${orta(f.map((x) => x.sub_len))}`);
}
const rows = (xs: string[]) => xs.map((query) => ({ query, src: "10.20.10.101" }));
for (const minSubLen of [0, 30]) console.log(`CDN, minSubLen ${minSubLen}: ${N.dns.tunnels(rows(n.cdn), { minSubLen }).length} nomzod`);
console.log(`DGA domenlari soni: ${N.dns.stats(rows(n.dga)).length}`);
```

```text
benign  entropiya 2.19, subdomen 7.32
cdn     entropiya 3.57, subdomen 19.00
dga     entropiya 3.72, subdomen 0.00
tunnel  entropiya 3.87, subdomen 60.00
CDN, minSubLen 0: 1 nomzod
CDN, minSubLen 30: 0 nomzod
DGA domenlari soni: 100
```

CDN nomlarining entropiyasi (3.57) DGA nomlarinikiga (3.72) yaqin: entropiya ularni ajratmaydi. DGA nomlari ikki labeldan iborat, subdomeni yo'q (uzunligi 0), shuning uchun tunnel qoidasi ularni ko'rmaydi. Uzunlik shartisiz CDN tunnel nomzodi bo'lib chiqadi, `minSubLen` 30 bilan esa yo'q. DGA domenlari esa 100 ta alohida guruhga tarqaladi, ya'ni domen bo'yicha sanash uni ko'rmaydi. DGA uchun mijoz bo'yicha hisoblanadi (mashqda).

### RPZ va sinkhole

**RPZ** (response policy zone) resolver'ga "bu nomga qanday javob berish" siyosatini DNS zonasi ko'rinishida beradi; ISC uni DNS firewall sifatida ta'riflaydi. BIND'da `CNAME .` `NXDOMAIN` ni, `CNAME *.` bo'sh javobni (`NODATA`), `rpz-passthru` istisnoni bildiradi, oddiy yozuv esa o'z manzilingizni qaytaradi (sinkhole). Trigger nom bilan cheklanmaydi (IP va nom server bo'yicha ham bo'ladi), laboratoriya faqat nom triggerini biladi.

```soc run
const zona = soc.net.dns.rpz(`
  sinov-tunnel.test      CNAME .
  *.sinov-tunnel.test    CNAME .
  ok.sinov-tunnel.test   CNAME rpz-passthru.
  avtopark-hujjat.test   A 10.20.20.99   ; sinkhole
`);
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["dns-tunnel"] });
const tushgan = zona.apply(day.of("dns"));
const kim = [...new Set(tushgan.map((x) => `${x.src} ${x.action}`))];
console.log(`${tushgan.length} so'rov siyosatga tushdi:`, kim);
for (const nom of ["a.b.sinov-tunnel.test", "ok.sinov-tunnel.test", "avtopark-hujjat.test", "avtopark.test"]) {
  console.log(nom, "->", zona.lookup(nom)?.action ?? "o'zgarishsiz");
}
```

```text
400 so'rov siyosatga tushdi: [
  "10.20.10.121 NXDOMAIN"
]
a.b.sinov-tunnel.test -> NXDOMAIN
ok.sinov-tunnel.test -> PASSTHRU
avtopark-hujjat.test -> LOCAL
avtopark.test -> o'zgarishsiz
```

400 so'rov `NXDOMAIN` bilan javoblangan bo'lardi, bu yerda siyosatga tushgan bitta manba. Aniq nom (`ok...`) wildcard'dan ustun chiqdi. Siyosat yoqilgach ham DNS logidagi so'rovlar **yo'qolmaydi**: ular zararlangan host ro'yxati. CISA'ning protective DNS qo'llanmasi javobning uch turini aytadi: `NXDOMAIN`, ogohlantirish sahifasiga yo'naltirish yoki sinkhole. Bloklash sababni yo'qotmaydi: host baribir tekshiriladi va tozalanadi.

### Alert tushganda

Tunnel nomzodi uchun tahlilchi yozadigan tartib:

1. **Domen kimniki.** Egasi, ro'yxatdan o'tgan sana, kompaniyaning tanish xizmatimi. Tanish antivirus yoki CDN bo'lsa, istisno egasi bilan tasdiqlanadi.
2. **Kim so'rayapti.** Host va foydalanuvchi, so'rovni qaysi jarayon bergani (EDR), qachon boshlangan.
3. **Hajm.** So'rovlar soni va nom uzunligidan yuk hajmining yuqori chegarasi chamalanadi. Bu chama, o'lchov emas.
4. **Javob.** `TXT` javoblarda nima qaytgani: tahlil ham ma'lumotni **ochmasdan** faqat hajm va vaqtni qayd etadi.
5. **Qaror.** Domenni RPZ'ga qo'shish, hostni ajratish, qayerdan boshlanganini orqaga qarab izlash.

Domenni bloklash faqat kanalni uzadi. Sabab hostda qoladi: o'sha jarayon boshqa domenga o'tishi mumkin, shuning uchun host tekshirilmaguncha hodisa yopilmaydi.

### Mashq: DGA nomzodlari

```soc run
type Q = { src: string; query: string; rcode: string };

function dgaNomzod(rows: Q[], chegara: number): string[] {
  // TODO: mijoz bo'yicha noyob ro'yxatdan o'tgan domenlarni sanang
  const n = new Map<string, number>();
  for (const r of rows) if (r.rcode === "NXDOMAIN") n.set(r.src, (n.get(r.src) ?? 0) + 1);
  return [...n].filter(([, k]) => k >= chegara).map(([ip]) => ip).sort();
}

const names = soc.net.dns.samples(7, 40).dga.map((query) => ({ src: "10.20.10.118", query, rcode: "NXDOMAIN" }));
console.log(dgaNomzod(names, 20));
```

```soc test
const q = (src: string, query: string, rcode = "NXDOMAIN") => ({ src, query, rcode });
const dga = soc.net.dns.samples(3, 40).dga.map((x) => q("10.20.10.118", x));
check("tasodifiy domenli mijoz topiladi", () => dgaNomzod(dga, 20).join() === "10.20.10.118");
check("bitta ichki domendagi ko'p xato nomzod emas", () => dgaNomzod(Array.from({ length: 60 }, (_, i) => q("10.20.10.111", `host${i}.corp.avtopark.test`)), 20).length === 0);
check("registr va oxirgi nuqta bitta domen", () => dgaNomzod([q("10.20.10.1", "A.Example.org."), q("10.20.10.1", "b.example.ORG")], 2).length === 0);
check("NOERROR sanalmaydi", () => dgaNomzod(dga.map((x) => ({ ...x, rcode: "NOERROR" })), 1).length === 0);
check("chegara aynan noyob domen soni bo'yicha", () => { const r = [1, 2, 3].map((i) => q("10.20.10.2", `x${i}.test`)); return dgaNomzod(r, 3).join() === "10.20.10.2" && dgaNomzod(r, 4).length === 0; });
check("ikki mijoz tartiblangan", () => dgaNomzod([...dga, ...dga.map((x) => ({ ...x, src: "10.20.10.104" }))], 10).join() === "10.20.10.104,10.20.10.118");
```

## Nimani o'lchash

RPZ ishlayaptimi degan savolga zona yuklangani javob bermaydi. Kuzating: siyosatga tushgan so'rovlar soni, nechta mijoz, yolg'on bloklash murojaatlari va istisnolar soni. Sinov domeni (zonangizda ataylab qo'yilgan, zararsiz nom) davriy so'ralib, `NXDOMAIN` qaytgani tekshirilsa, siyosat jimgina o'chib qolgani darhol bilinadi.

## Joriy etish tartibi

RPZ'ni ishga tushirishda shoshilmang. Avval zonani `passthru` yoki faqat log rejimida yuklang va kimning so'rovlari tushayotganini ko'ring. Ro'yxat manbasini bilib oling: o'zingiz yozgan bloklar, tahdid ma'lumoti xizmati yoki protective DNS provayderi. Har manba uchun egasi, yangilanish tezligi va xato bloklashni qaytarish yo'li bo'lsin. Muhim xizmatlar (bank, mijozlar API'si, yangilanish serverlari) alohida ro'yxatda `passthru` bilan turadi, chunki tashqi manbadagi xato ular ustiga tushishi mumkin. Sinkhole manzili alohida ajratilgan host bo'lib, faqat ulanishni yozadi va boshqa hech narsa qilmaydi: u internetga chiqmaydi, xizmat bermaydi va unga faqat ichki tarmoqdan yetiladi.

### Alert kelganda birinchi savollar

DNS signali o'zi hukm emas, saralash boshlanishi. Tahlilchi shu tartibda so'raydi: nomni qaysi host so'ragan (resolver logida forwarder emas, asl mijoz ko'rinyaptimi), javob nima bo'lgan (`NOERROR`, `NXDOMAIN`, RPZ ushlagani), so'rovdan keyin o'sha host javobdagi manzilga ulanganmi (`conn.log` yoki flow), shu domenni yana kim so'ragan. Bloklangan so'rov "hujum to'xtadi" degani emas: host nega bu nomni so'raganini topmaguncha ish yopilmaydi. Aksincha, noyob va uzun nomlar qonuniy xizmatda ham uchraydi, shuning uchun istisnoni egasi va muddati bilan yozing.

Qoidani yoqishdan oldin uni o'tgan davr loglarida sinab ko'ring: nechta nom va nechta host ushlanadi, ulardan qanchasi ma'lum qonuniy xizmat. Natija sizning muhitingizga tegishli bo'ladi, boshqa tashkilot chegarasini ko'chirib bo'lmaydi.

## Qachon qo'llamaslik kerak

**Entropiya bo'yicha avtomatik bloklamang.** CDN, antivirus va elektron pochta xizmatlari yuqori entropiyali nom ishlatadi; yopilsa ish to'xtaydi.

**CDN istisnosini keng yozmang.** Butun `*.example.net` ni ishonchli deb belgilash hujumchi shu xizmatdan foydalangan holatni yashiradi. Istisno egasi, sababi va muddati bilan yozilsin.

**RPZ'ga tayanib, boshqasini o'chirmang.** IP orqali to'g'ridan-to'g'ri trafik va boshqa resolver (jumladan DoH) siyosatdan o'tmaydi.

**DNS loglarini nazoratsiz saqlamang.** Ular xodimning ko'rgan saytlari; maqsad, kirish va muddatni belgilang.

## Amalda nima qilish kerak

- Hamma mijoz faqat ichki resolver orqali so'rasin; chiquvchi 53 va 853 portlar va ruxsatsiz DoH serverlari bloklansin (CISA tavsiyasi).
- DNS so'rov va javob logini (`rcode`, tur, javob) SIEM'ga yuboring.
- Ikki qoida boshlang'ich to'plam: domen bo'yicha noyob uzun subdomen va mijoz bo'yicha noyob `NXDOMAIN` domen. Chegarani baseline'dan oling.
- Bloklashni avval `passthru` bilan kuzatib tekshiring, keyin yoqing, FP uchun tez istisno yo'li bo'lsin.
- Alert bo'lganda: hostni, so'rov bergan jarayonni, domen yoshi va egasini tekshiring; tasdiqlansa hostni ajrating (86-dars) va domenni RPZ'ga qo'shing.

## Xulosa

- DNS tunnel bir domen ostida ko'p va uzun nom, DGA ko'p domen va `NXDOMAIN` bilan ko'rinadi: hisob birligi turlicha.
- Entropiya, uzunlik va noyoblik yakka holda aldaydi; CDN FP eng ko'p uchraydigani.
- RPZ va protective DNS to'xtatadi va log beradi, sinkhole zararlangan hostlarni ko'rsatadi.
- IP bilan to'g'ridan-to'g'ri trafik va begona resolver DNS himoyasidan tashqarida qoladi.
