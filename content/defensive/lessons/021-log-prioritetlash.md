---
n: 21
slug: log-prioritetlash
title: "Log manbalarini tanlash: narx, qiymat va qamrov"
summary: "EPS va GB/kun hisobi, issiq va sovuq saqlash narxi, qaysi manba avval ulanadi: aniqlashlardan orqaga qarab tanlash, byudjet ichida qamrov va ochiq qolgan bo'shliqni yozib qo'yish. Laboratoriyada hajmni o'lchab, tarif bo'yicha narx va tanlovni hisoblaysiz."
duration: 55
sources:
  - id: cisa-log-priority
    note: "ASD ACSC va hamkorlar (CISA, NSA, FBI va boshqalar) e'lon qilgan event logging va threat detection bo'yicha bazaviy tavsiya, 2024; resurs cheklovlarini hisobga oladi"
  - id: nist-800-92
    note: "Log boshqaruvi infratuzilmasi va jarayonlari bo'yicha umumiy qo'llanma (2006)"
  - id: attack-detection-strategies
    note: "Har detection strategy uchun analytics va kerakli log manbalari (data component) ko'rsatiladi"
quiz:
  - q: "Manba sekundiga 50 hodisa, har biri o'rtacha 800 bayt yozadi. Bir kunlik hajm qancha (1 GB = 1e9 bayt)?"
    options:
      - "3.5 GB atrofida"
      - "35 MB atrofida"
      - "35 GB atrofida"
      - "350 GB atrofida"
    answer: 0
    explain: "50 * 800 * 86400 = 3 456 000 000 bayt, ya'ni 3.46 GB. EPS va hodisa hajmi birga hisoblanadi: faqat EPS yetmaydi."
  - q: "Byudjet yetmayapti. Hamkasbingiz eng katta manbani (DNS) butunlay o'chirishni taklif qildi. Birinchi savol?"
    options:
      - "DNS loglarini oxirgi marta kim va qachon qidiruvda ochib ko'rgan?"
      - "Unga qaysi aniqlash va savollar bog'liq, boshqa manba qoplaydimi?"
      - "DNS loglarini ixchamroq formatga o'tkazib, hajmini qancha qisqartirsa bo'ladi?"
      - "Issiq qatlam diski yiliga qancha turadi va arxivga o'tkazish arzonroqmi?"
    answer: 1
    explain: "Manba faqat hajmi bilan baholanmaydi: u qaysi savolga javob berishi muhim. O'chirishdan oldin filtrlash, qisqa issiq muddat yoki arzon qatlam ham ko'riladi."
  - q: "Aniqlash loyihasi orqaga qarab tanlanadi. To'g'ri tartib?"
    options:
      - "Hamma logni yig'ib, keyin qoida o'ylash"
      - "Eng arzon manbadan boshlab, byudjet tugaguncha navbatdagisini qo'shib borish"
      - "Aniqlashni tanlash, kerakli maydonlarni yozish, keyin manbani ulash"
      - "Vendor tavsiya qilgan manbalar ro'yxatini ulab, qoidalarini standart holda yoqish"
    answer: 2
    explain: "ATT&CK detection strategy sahifalari har analytics uchun log manbalarini ko'rsatadi. Bu 'nega yig'amiz' savoliga javob beradi."
  - q: "`soc.logs.choose` kabi ochko'z (greedy) usul natijasi haqida nima to'g'ri?"
    options:
      - "Har doim optimal: hamma kombinatsiyani solishtirib chiqadi"
      - "Manba qiymatini alertlar tarixidan o'zi o'lchab, bahoni yangilaydi"
      - "Byudjetga qaramay, qiymati eng yuqori manbalarning hammasini oladi"
      - "Foydali taxmin, ammo optimal emas; qiymat bahosi esa sizniki"
    answer: 3
    explain: "Usul qiymat/hajm nisbati bo'yicha tanlaydi. Manbalar bir-birini qoplashi va qiymat bahosi noaniqligini odam hisobga oladi."
  - q: "Manba byudjetdan tashqarida qoldi. Keyingi eng muhim qadam?"
    options:
      - "Manbani jadvaldan olib tashlash"
      - "Ko'rinmay qoladigan aniqlashlar, qaror egasi va sanasini yozish"
      - "Byudjet qarorini keyingi yilgacha rahbarga aytmaslik"
      - "Loglarni har kuni qo'lda nusxalash"
    answer: 1
    explain: "Ochiq bo'shliq yozilmasa, hamma uni yopilgan deb o'ylaydi. Qaror egasi va muddati bo'lishi shart."
  - q: "Issiq qatlam 30 kun, jami saqlash 365 kun. Hajmni yarimga kamaytirish (filtrlash) oylik xarajatga qanday ta'sir qiladi?"
    options:
      - "Faqat ingest narxi kamayadi"
      - "Oylik xarajat o'zgarmaydi, chunki qatlamlar muddati 30 va 365 kunligicha qoladi"
      - "Ingest, issiq va sovuq xarajatning hammasi proporsional kamayadi"
      - "Faqat sovuq qatlam kamayadi, chunki filtr arxivga o'tishda qo'llanadi"
    answer: 2
    explain: "Model bo'yicha uch xarajat ham GB ga bog'liq. Amalda litsenziya, minimal to'lov va qidiruv narxi boshqacha bo'lishi mumkin."
task:
  title: "Byudjet ichida qamrovni tanlash"
  prompt: |
    `pick(sources, budgetGb)` funksiyasini yozing. Har manbada `name`, `gb` (GB/kun) va `detects` (shu manba yopadigan aniqlashlar ro'yxati) bor. Har qadamda byudjetga sig'adigan manbalar ichidan **hali yopilmagan yangi aniqlashlar soni / gb** eng katta bo'lganini oling. Yangi aniqlash qo'shmaydigan manba olinmaydi. Nisbat teng bo'lsa, ro'yxatda oldin turgan manba olinadi. Natija: tanlangan nomlar ro'yxati, tanlash tartibida.

    Starter faqat eng kichik manbalardan boshlaydi.
  lang: ts
  starter: |
    type Src = { name: string; gb: number; detects: string[] };

    function pick(sources: Src[], budgetGb: number): string[] {
      // TODO: yangi qamrov / GB bo'yicha tanlang
      let used = 0;
      return [...sources].sort((a, b) => a.gb - b.gb).filter((s) => (used += s.gb) <= budgetGb).map((s) => s.name);
    }

    const sources: Src[] = [
      { name: "fw", gb: 4, detects: ["scan"] },
      { name: "idp", gb: 1, detects: ["spray", "mfa-fatigue"] },
      { name: "edr", gb: 6, detects: ["proc", "persistence", "ransomware"] },
      { name: "vpn", gb: 0.5, detects: ["spray"] },
    ];
    console.log(pick(sources, 8));
  solution: |
    type Src = { name: string; gb: number; detects: string[] };

    function pick(sources: Src[], budgetGb: number): string[] {
      const covered = new Set<string>(), chosen: string[] = [];
      let used = 0;
      for (;;) {
        let best: Src | undefined, bestRate = 0;
        for (const s of sources) {
          if (chosen.includes(s.name) || used + s.gb > budgetGb) continue;
          const rate = s.detects.filter((d) => !covered.has(d)).length / s.gb;
          if (rate > bestRate) { best = s; bestRate = rate; }
        }
        if (!best) return chosen;
        chosen.push(best.name);
        used += best.gb;
        best.detects.forEach((d) => covered.add(d));
      }
    }

    const sources: Src[] = [
      { name: "fw", gb: 4, detects: ["scan"] },
      { name: "idp", gb: 1, detects: ["spray", "mfa-fatigue"] },
      { name: "edr", gb: 6, detects: ["proc", "persistence", "ransomware"] },
      { name: "vpn", gb: 0.5, detects: ["spray"] },
    ];
    console.log(pick(sources, 8));
  solutionNotes: |
    - Har tanlovdan keyin qamrov o'zgaradi, shuning uchun nisbat har qadamda qayta hisoblanadi.
    - Byudjetga sig'maydigan manba o'tkazib yuboriladi, lekin qidiruv to'xtamaydi.
    - Yangi aniqlash qo'shmaydigan manba olinmaydi, hatto joy bo'lsa ham.
    - Ochko'z usul optimal yechimni kafolatlamaydi; natijani qo'lda ko'rib chiqing.
  checklist:
    - "nisbat har qadamda qayta hisoblanadi"
    - "byudjet oshmaydi"
    - "ortiqcha (qamrov qo'shmaydigan) manba olinmaydi"
    - "tanlash tartibi saqlanadi"
---

## Muammo

Avtopark MChJ rahbari SIEM uchun yillik byudjet ajratdi. Ro'yxatda: endpoint telemetriyasi, Windows va Linux loglari, DNS, proxy, firewall, netflow, cloud audit, IdP, Kubernetes. "Hammasini yig'aylik" degan javob ikki oydan keyin kvota tugashi, indeks to'lishi va eng kerakli logning tashlab yuborilishi bilan tugaydi. "Arzonlarini yig'aylik" degani esa hujum paytida hech kim qaramaydigan joyda bo'lgan voqeani ko'rmaslik.

Har manba ikkita raqam bilan keladi: **qancha turadi** va **qaysi savolga javob beradi**. Qaror shu ikkisining nisbati.

## Asosiy g'oya

Manba tanlash quyidagi zanjirdan orqaga qarab boradi:

```mermaid
flowchart LR
  A[Tahdid va aktiv] --> B[Aniqlash va tergov savoli]
  B --> C[Kerakli maydonlar]
  C --> D[Manba]
  D --> E[Hajm va narx]
  E --> F{Byudjetga sig'adimi}
  F -->|yo'q| G[Filtr, qisqa muddat, bo'shliqni yozish]
```

Avval "nima yig'sak bo'ladi" emas, "nimani aniqlashimiz va keyin tergov qilishimiz kerak" deyiladi. Aks holda yillar davomida hech kim so'ramagan loglar uchun pul to'lanadi.

### Birinchi manbalar

Umumiy boshlanish tartibi (kurs tavsiyasi, har tashkilotda aktivlarga qarab o'zgaradi):

1. **Identity**: IdP va domen autentifikatsiyasi, MFA natijalari, imtiyoz o'zgarishlari.
2. **Cloud boshqaruv loglari**: kim nima yaratdi, o'chirdi, ruxsat berdi.
3. **Endpoint va server**: process yaratilishi (15-dars), servislar, rejalashtirilgan vazifalar.
4. **Internetga ochiq nuqtalar**: web server, VPN, pochta.
5. **Tarmoq va DNS**: ko'rinmaydigan qurilmalar va chiqish trafigi uchun.

Plus bitta shart: **pipeline sog'ligi** (19-dars) va **vaqt sinxronizatsiyasi** (10-dars). Ularsiz boshqa manbaning qiymati past.

### Tur emas, qamrov

"Windows logini yig'amiz" degan qaror hali hech narsa bermaydi. Uchta alohida savol bor:

- **qaysi hostlar** yuboryapti (aktivlar reyestrining necha foizi);
- **qaysi hodisa turlari** yoqilgan (audit siyosati va agent filtri);
- **qaysi maydonlar** yetib kelyapti (masalan command line bo'sh emasmi).

Har biri alohida o'lchanadi. 200 hostdan 120 tasi jo'natsa, endpoint qoidalari qolgan 80 tasida umuman ishlamaydi, va aynan o'sha qarovsiz serverlar ko'pincha eng zaif. Shuning uchun manba jadvalida "necha aktivdan nechtasi" ustuni bo'lsin va u har hafta avtomatik hisoblansin (30-dars).

## Chuqurroq: hisob, qatlamlar va bo'shliq

### EPS va GB/kun

`GB/kun = EPS * o'rtacha hodisa hajmi * 86400 / 1e9`

O'rtacha EPS yetmaydi: cho'qqi qiymatlari bufer va litsenziyani belgilaydi, hodisa paytida hajm keskin oshadi. Hajmni taxmin qilmang: bir hafta o'lchang, so'ng o'sishni qo'shing. Hodisa hajmi formatga bog'liq: XML va ko'p maydonli JSON matnli syslog'dan ancha katta bo'ladi; siqish saqlashni kamaytiradi, lekin ko'pincha litsenziya siqilmagan hajmdan hisoblanadi (o'z shartnomangizni o'qing).

### Saqlash qatlamlari

| Qatlam | Nima uchun | Narx |
|---|---|---|
| Issiq | Kundalik qidiruv, qoidalar | Qimmat |
| Sovuq | Kechikib topilgan hodisa, tekshiruv | Arzon, qidiruv sekin |
| Arxiv | Majburiy saqlash | Juda arzon, tiklash vaqt oladi |

Muddatlar 20-darsdagidek asoslanadi. "Issiq" muddatni qoidalarning eng uzun oynasi va odatiy tergov chuqurligi belgilaydi.

### Hajmni kamaytirish

Butun manbani o'chirishdan oldin: kerak bo'lmagan hodisa turlarini manbada filtrlash, takroriy maydonlarni qisqartirish, DNS kabi manbada ichki ishonchli domenlar bo'yicha yig'ma hisob qoldirish, sovuq qatlamga to'g'ridan yuborish. Har filtr o'zi xavf: tashlangan hodisa tergovga qaytmaydi. Shuning uchun har filtrning egasi, sababi va sinovi bo'lsin, va uni detection-as-code kabi ko'rib chiqing (35-dars).

### Qiymatni baholash

Ikki amaliy o'lchov: manba yopadigan aniqlashlar soni va tergovda javob beradigan savollar. ATT&CK detection strategy sahifalari har analytics uchun kerakli log manbalarini sanaydi: masalan PowerShell suiiste'moli strategiyasi process yaratilishi (Sysmon EventCode 1), script block (4104) va modul yuklanishi manbalarini ko'rsatadi. Bu o'z qamrovingizni tekshirish uchun tayyor tayanch: "bizda shu maydon bormi?" 39-darsda qamrov xaritasi shunday tuziladi.

ASD ACSC, CISA va hamkorlar 2024 yil avgustida e'lon qilgan event logging qo'llanmasi aynan shu vazifaga bazaviy nuqta beradi va resurs cheklovlarini hisobga oladi; aniq manba ro'yxati va ustuvorliklar uchun hujjatning to'liq matnini o'qing. NIST SP 800-92 esa manba tanlovini bir martalik sozlama emas, saqlab boriladigan log boshqaruvi jarayoni sifatida ko'rish uchun umumiy doira beradi.

### Aniqlash va manba matritsasi

Qiymat bahosini tasodifiy raqamdan jadvalga aylantirish uchun qatorga aniqlashlarni, ustunga manbalarni qo'ying. Katakda: asosiy manba (usiz aniqlash yo'q), yordamchi manba (kontekst beradi) yoki bo'sh. Avtopark MChJ uchun parcha:

| Aniqlash | IdP | Endpoint | DNS | Cloud audit |
|---|---|---|---|---|
| Parol spraying | asosiy | yordamchi | | |
| Sizgan cloud kaliti | yordamchi | | yordamchi | asosiy |
| Shubhali process zanjiri | | asosiy | yordamchi | |
| DNS orqali ma'lumot chiqishi | | yordamchi | asosiy | |

Matritsa ikki narsani darhol ko'rsatadi. Birinchisi, bitta manbaga "asosiy" bo'lib osilgan aniqlashlar ko'p bo'lsa, o'sha manbaning jim qolishi eng og'ir hodisa va uning sog'ligi birinchi kuzatiladi. Ikkinchisi, faqat "yordamchi" kataklari bor manba qisqa issiq muddat yoki sovuq qatlamga nomzod.

### Cho'qqi va zaxira

Litsenziya va bufer o'rtacha EPS bo'yicha olinsa, hodisa kuni yetmay qoladi. Hisob tartibi: bir necha hafta o'lchang, soatlik eng katta qiymatni oling, unga o'sish (yangi serverlar, yangi ilova) va hodisa portlashi uchun zaxira qo'shing, zaxira koeffitsiyentini yozib qo'ying. Kvotaga yaqinlashganda nima tashlanishini oldindan belgilang: avval past qiymatli debug hodisalari, hech qachon autentifikatsiya va admin amallari. Bu qaror tizim default'iga qoldirilsa, tashlanadigan narsani tasodif tanlaydi.

### Ochiq qolgan bo'shliq

Har "olmadik" qarori yoziladi: manba, sabab, qaysi aniqlash yoki tergov savoli javobsiz qoladi, vaqtincha chora (masalan faqat xato loglari), qaror egasi, qayta ko'rish sanasi. Bu hujjat keyingi byudjet suhbatida dalil (107-dars). Bo'shliqni yashirish esa eng qimmat xato: hammaga "ko'rinib turibdi" degan noto'g'ri ishonch beradi.

### Bepul va arzon qiymat

Byudjet kichik bo'lsa ham boshlasa bo'ladi. Ko'p platformada ba'zi loglar allaqachon mavjud va faqat yoqilishi yoki yuborilishi kerak: cloud akkauntning boshqaruv hodisalari tarixi (18-dars), operatsion tizimning o'z xavfsizlik jurnali, web server access logi, IdP'ning kirish jurnali. Ularning narxi ko'proq ombor va odam vaqtida. Aksincha, "bepul" manba ham parsing, qoidalar va tahlilchi vaqtini talab qiladi: hech kim qaramaydigan log qiymat bermaydi.

### Qarorni rahbarga tushuntirish

Byudjet so'rovi "bizga yana 5 GB kerak" shaklida rad etiladi. Uni qamrov tilida yozing: "shu manba bo'lmasa, sizgan cloud kaliti bilan qilingan amallarni ko'ra olmaymiz; hozirgi holatda buni tekshirish uchun hech qanday yozuv yo'q". Uch variant bering: to'liq yig'ish, filtrlangan yig'ish yoki qisqa muddat, umuman yig'maslik; har birining narxi va qoladigan xavfi yonida tursin. Tanlov rahbarniki, lekin u nimani tanlayotganini bilishi shart.

### Qayta ko'rish

Manbalar ro'yxati bir martalik ish emas. Uch holatda jadval qayta ochiladi: yangi tizim yoki ilova ishga tushganda, hodisa yoki mashq yetishmagan logni ko'rsatganda va har chorakda. Hodisadan keyingi eng foydali savol: "Qaysi yozuv bo'lganida tezroq tushunardik?" Javob jadvalga yangi qator yoki muddatni uzaytirish sifatida kiradi. Teskari savol ham kerak: bir yilda hech bir qoida va hech bir tergov ishlatmagan manba bormi? Bor bo'lsa, uni arzon qatlamga o'tkazish yoki filtrlash muhokama qilinadi, lekin qaror yozma asos bilan va majburiy talablarni tekshirib qabul qilinadi.

### Birinchi oy rejasi

Noldan boshlayotgan jamoa uchun ishlaydigan ketma-ketlik. Birinchi hafta: aktivlar va ularning egalari ro'yxati, vaqt sinxronizatsiyasini tekshirish. Ikkinchi hafta: identity va cloud boshqaruv loglarini ulash, "manba jim" alerti. Uchinchi hafta: eng muhim serverlarda endpoint va autentifikatsiya loglari, parsing to'g'riligini namunada tekshirish. To'rtinchi hafta: hajm o'lchovi, birinchi uch-besh aniqlash va ularning sinovi, bo'shliqlar ro'yxatini rahbarga ko'rsatish. Har qadamda "yozuv kelyaptimi va o'qiladimi" degan savolga sinov hodisasi bilan javob oling: ruxsat etilgan sinov akkaunti bilan bitta noto'g'ri parol kiriting va u omborda paydo bo'lishini kuting. Bu eng arzon va eng ishonchli tekshiruv.

## Misol: o'lchash, narx, tanlov

### Laboratoriya kunining hajmi

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7 });
for (const r of soc.logs.measure(day.events).sort((a, b) => b.gbPerDay - a.gbPerDay).slice(0, 6))
  console.log(r.source, r.events, r.bytesPerEvent, (r.gbPerDay * 1000).toFixed(2) + " MB/kun");
```

```text
sysmon 258 821 0.21 MB/kun
windows 245 618 0.15 MB/kun
flow 1109 103 0.11 MB/kun
proxy 360 281 0.10 MB/kun
web 445 136 0.06 MB/kun
dns 369 117 0.04 MB/kun
```

Dataset sintetik va kichik, mutlaq hajm real tashkilotnikidan juda uzoq. Lekin usul o'sha: hajm = hodisalar soni va hajmi. E'tibor bering, hodisasi kam manba (Sysmon, Windows) baytlari ko'pligi uchun birinchi o'rinda, ko'p hodisali flow esa pastroq.

### Tarif bilan oylik hisob

Narxlar o'ylab topilgan va faqat hisob usulini ko'rsatadi: o'z tarifingizni qo'ying.

```soc run
const sources = [
  { name: "idp", eps: 5, bytesPerEvent: 800 },
  { name: "endpoint", eps: 120, bytesPerEvent: 900 },
  { name: "dns", eps: 300, bytesPerEvent: 120 },
];
const c = soc.logs.cost(sources, { hotDays: 30, totalDays: 365, compression: 5, price: { ingest: 0.5, hot: 0.1, cold: 0.004 } });
for (const r of c.rows) console.log(r.name, `${r.gbPerDay} GB/kun, issiq ${r.hotGb} GB, sovuq ${r.coldGb} GB, oyiga ${r.monthly}`);
console.log(`jami ${c.gbPerDay} GB/kun, ${c.eps} EPS, oyiga ${c.monthly} (shartli birlik)`);
```

```text
idp 0.346 GB/kun, issiq 2.074 GB, sovuq 23.155 GB, oyiga 5.484
endpoint 9.331 GB/kun, issiq 55.987 GB, sovuq 625.19 GB, oyiga 148.067
dns 3.11 GB/kun, issiq 18.662 GB, sovuq 208.397 GB, oyiga 49.356
jami 12.787 GB/kun, 425 EPS, oyiga 202.907 (shartli birlik)
```

Endpoint telemetriyasi asosiy xarajat. Undagi shovqinli hodisa turlarini tanlab yig'ish (15-dars) narxga eng kuchli ta'sir qiladi. Bu yerda DNS EPS bo'yicha eng ko'p, lekin hodisasi kichik.

### Byudjet bilan tanlov

```soc run
const list = [
  { name: "idp", gbPerDay: 0.35, value: 9, required: true },
  { name: "cloudtrail", gbPerDay: 0.5, value: 8 },
  { name: "endpoint", gbPerDay: 9.3, value: 10 },
  { name: "dns", gbPerDay: 3.1, value: 6 },
  { name: "netflow", gbPerDay: 8, value: 4 },
];
const r = soc.logs.choose(list, 14);
console.log("tanlandi:", r.chosen.map((s) => s.name).join(", "), `(${r.gbPerDay} GB/kun)`);
console.log("qoldi:", r.skipped.map((s) => s.name).join(", "));
```

```text
tanlandi: idp, cloudtrail, dns, endpoint (13.25 GB/kun)
qoldi: netflow
```

`netflow` qoldi. Bu yozilishi kerak bo'lgan bo'shliq: lateral harakat va chiqish trafigini ko'rish endpoint va DNS'ga tayanadi, agentsiz qurilmalar esa ko'rinmaydi. `value` bahosi sizniki, algoritm uni tekshirmaydi; `required` manba byudjetdan tashqarida ham olinadi.

### Mashq: qamrov bo'yicha tanlash

```soc run
type Src = { name: string; gb: number; detects: string[] };

function pick(sources: Src[], budgetGb: number): string[] {
  // TODO: yangi qamrov / GB bo'yicha tanlang
  let used = 0;
  return [...sources].sort((a, b) => a.gb - b.gb).filter((s) => (used += s.gb) <= budgetGb).map((s) => s.name);
}

const sources: Src[] = [
  { name: "fw", gb: 4, detects: ["scan"] },
  { name: "idp", gb: 1, detects: ["spray", "mfa-fatigue"] },
  { name: "edr", gb: 6, detects: ["proc", "persistence", "ransomware"] },
  { name: "vpn", gb: 0.5, detects: ["spray"] },
];
console.log(pick(sources, 8));
```

```soc test
check("avval eng yaxshi nisbatli manbalar", () => pick(sources, 8).join(",") === "idp,edr");
check("byudjet oshmaydi", () => pick(sources, 8).reduce((a, n) => a + sources.find((s) => s.name === n)!.gb, 0) <= 8);
check("qamrov qo'shmaydigan manba olinmaydi", () => !pick(sources, 100).includes("vpn"));
check("sig'maydigan manba qidiruvni to'xtatmaydi", () => pick(sources, 5).join(",") === "idp,fw");
check("boshqa ro'yxatda ham nisbat qayta hisoblanadi", () => pick([{ name: "a", gb: 1, detects: ["x", "y"] }, { name: "b", gb: 1, detects: ["x", "y"] }, { name: "c", gb: 2, detects: ["z"] }], 4).join(",") === "a,c");
```

## Qachon qo'llamaslik kerak

**Formula siyosat o'rnini bosmaydi.** Majburiy talab qo'yilgan log narxidan qat'i nazar yig'iladi.

**Qiymatni aniq raqam deb ko'rsatmang.** `value` bahosi qo'pol, natijani qayta ko'ring.

**Faqat narxni kamaytirish maqsadida identity va cloud loglarini qisqartirmang.** Ularsiz tergov ko'pincha boshlanmaydi.

**Kichik tashkilotda haddan tashqari model qurmang.** Besh manba uchun jadval va bir oylik o'lchov yetadi.

## Amalda nima qilish kerak

- Har manba uchun jadval: egasi, EPS, hodisa hajmi, GB/kun, qaysi aniqlash va tergov savoli, issiq va jami muddat.
- Bir hafta o'lchang, cho'qqi va o'sishni yozing.
- Birinchi navbatda identity, cloud va endpointni ulang, keyin qolganlarini aniqlashga qarab.
- Har filtrni ko'rib chiqing va sinovdan o'tkazing.
- Ulanmagan manbalarni bo'shliq sifatida egasi va sanasi bilan yozing.
- Jadvalni har chorakda va katta o'zgarishdan keyin qayta ko'ring.

## Xulosa

- Manba aniqlash va tergov savolidan orqaga qarab tanlanadi.
- GB/kun EPS va hodisa hajmidan hisoblanadi, cho'qqini ham o'lchang.
- Issiq, sovuq va arxiv qatlamlari narxni boshqaradi.
- Ochko'z tanlov yordamchi, qaror odamniki.
- Yig'ilmagan narsa yozilgan bo'shliq bo'lsin.
