---
n: 102
slug: super-timeline
title: "Super timeline: manbalarni birlashtirish va pivot"
summary: "Disk, log va tarmoq yozuvlarini bitta vaqt o'qiga yig'ish: vaqt zonasi va soat og'ishini tuzatish, takrorni ehtiyotkorlik bilan yig'ish, pivot nuqta atrofini o'qish. Plaso va Timesketch nima qiladi, RFC 3339 nimani talab qiladi. Laboratoriyada noto'g'ri tartibni to'g'rilaymiz va keng dedup qanday dalilni yutib yuborishini ko'ramiz."
duration: 50
sources:
  - id: plaso
    note: "log2timeline.py manbalardan voqealarni Plaso faylga yig'adi; psort.py saralaydi, takrorlarni birlashtiradi, --slice bilan vaqt oynasi"
  - id: timesketch
    note: "Hamkorlikda timeline tahlili; JSONL/CSV importida message, datetime, timestamp_desc majburiy"
  - id: nist-800-86
    note: "6.4.3 bo'lim: tarmoq ma'lumotini boshqa manbalar bilan bog'lab hodisani to'liqroq tiklash"
  - id: rfc-3339
    note: "Ofsetli vaqt formati; bir xil shakldagi qatorlarni matn sifatida saralash sharti; -00:00 ma'nosi"
quiz:
  - q: "Web server soati 120 soniya oldinda. Timeline uchun qaysi tuzatish to'g'ri?"
    options:
      - "Web vaqtiga 120 soniya qo'shish"
      - "Web vaqtidan 120 soniya ayirib, yozib qo'yish"
      - "Xom web logdagi vaqtlarni to'g'rilab, faylni qayta saqlash va eskisini o'chirish"
      - "Farq kichik, tuzatishsiz saralash"
    answer: 1
    explain: "Soat oldinda bo'lsa, yozilgan vaqt haqiqiy vaqtdan katta. Xom log o'zgarmaydi, tuzatish alohida qadam va hujjatlanadi."
  - q: "Dedup `tolerance` 120 soniya qilinganda har 60 soniyada takrorlanadigan tashqi ulanishlar bitta qatorga tushdi. Nima yo'qoldi?"
    options:
      - "Hech narsa: tavsifi bir xil qatorlar aslida bitta ulanishning nusxalari"
      - "Faqat jadvaldagi vizual zichlik: ma'lumot `also` ustunida to'liq qoladi"
      - "Muntazam takror, ya'ni ulanishlar soni va oralig'i"
      - "Faqat qolgan qatorning manba nomi"
    answer: 2
    explain: "Bir manbaning takrori takror hodisa bo'lishi mumkin. Dedup faqat bir hodisaning turli manbalardagi nusxalari uchun."
  - q: "Vaqt maydonida zona ko'rsatilmagan `2026-03-10 09:00:00` qiymati bor. Nima qilasiz?"
    options:
      - "Manba zonasini aniqlayman, bo'lmasa noaniq deb belgilayman"
      - "RFC 3339 bo'yicha zonasiz qiymat UTC hisoblanadi, shuning uchun o'zgartirmayman"
      - "Server Toshkentda, +05:00 deb jim qabul qilaman"
      - "Zonasiz qator tartibni buzadi, shuning uchun uni timeline'dan o'chirib tashlayman"
    answer: 0
    explain: "Jim taxmin tartibni soatlarga siljitishi mumkin. Zonani isbotlang yoki cheklov sifatida yozing."
  - q: "Timeline'da `WINWORD` dan keyin `powershell` ishga tushgan. Bu nimani isbotlaydi?"
    options:
      - "Word hujjatidagi makro `powershell` ni ishga tushirganini"
      - "Ikki process o'rtasida hech qanday bog'liqlik yo'qligini"
      - "Foydalanuvchi hujjatni ochib, buyruqni ataylab o'zi ishga tushirganini"
      - "Faqat vaqt tartibini, sababni ota process maydoni ko'rsatadi"
    answer: 3
    explain: "Yaqin vaqt sabab emas. ProcessGuid yoki ota process maydoni bog'lanishni ko'rsatadi (53-dars)."
  - q: "Pivot nuqta sifatida nima eng foydali?"
    options:
      - "Timeline boshidagi eng birinchi qator"
      - "Alert yoki kirish kabi ishonchli vaqtli, aniq bir hodisa"
      - "Eng ko'p takrorlanadigan qator: takror soni uning muhimligini ko'rsatadi"
      - "Hali hech kim ko'rmagan, tasodifiy tanlangan qator: u tahlilni xolis qiladi"
    answer: 1
    explain: "Pivot ma'lum nuqtadan oldin va keyin nima bo'lganini so'raydi, shuning uchun nuqta o'zi ishonchli bo'lsin."
  - q: "Nega super timeline'dagi qatorlarda manba ustuni saqlanadi?"
    options:
      - "Har vaqtning ma'nosi va ishonchliligi uning manbasiga bog'liq"
      - "Saralashda vaqt teng chiqsa, manba nomi haqiqiy tartibni aniqlab beradi"
      - "Dedup faqat bir manbaning takrorlarini yig'ishi uchun ustun kerak bo'ladi"
      - "Manba nomi soat og'ishini o'zi tuzatib, `skew` ni keraksiz qiladi"
    answer: 0
    explain: "Bitta vaqt yaratilish, o'zgarish yoki qabul vaqti bo'lishi mumkin. Manba va vaqt turi yo'qolsa, qator talqin qilinmaydi."
task:
  title: "Vaqt zonasi, skew va ehtiyotkor dedup"
  prompt: |
    `birlashtir(inputs, tolerance)` funksiyasini yozing. `inputs`: `{ source, skew?, items }`, `skew` soniyada (musbat - soat oldinda). `items`: `{ t, host, desc }`.

    1. `t` oxirida `Z` yoki `+05:00` ko'rinishidagi ofset bo'lmasa, `t` ni `rad` ro'yxatiga qo'ying.
    2. Haqiqiy vaqt: `soc.time.parse(t) - skew`. `time` ni `soc.time.iso` bilan yozing.
    3. Vaqt, keyin `source` bo'yicha saralang.
    4. Bir xil `host` va `desc`, `tolerance` soniya ichida **boshqa manbadan** kelgan nusxa oldingi qatorning `also` ga qo'shiladi (har manba bir marta). Bir manbaning takrori alohida qoladi.
  lang: ts
  starter: |
    type Item = { t: string; host: string; desc: string };
    type Input = { source: string; skew?: number; items: Item[] };
    type Row = { time: string; source: string; host: string; desc: string; also: string[] };

    function birlashtir(inputs: Input[], tolerance: number): { rows: Row[]; rad: string[] } {
      // TODO: zonasiz vaqtni rad eting, skew ayiring, saralang, faqat turli manbalar takrorini yig'ing
      const rows = inputs.flatMap((s) => s.items.map((x) => ({ time: x.t, source: s.source, host: x.host, desc: x.desc, also: [] as string[] })));
      return { rows, rad: [] };
    }

    const kirish: Input[] = [
      { source: "auditd", items: [{ t: "2026-03-10T10:00:05Z", host: "www", desc: "execve id" }] },
      { source: "web", skew: 120, items: [{ t: "2026-03-10T15:02:01+05:00", host: "www", desc: "POST /upload" }] },
    ];
    console.log(birlashtir(kirish, 2).rows.map((r) => `${r.time} ${r.source}`).join(" | "));
  solution: |
    type Item = { t: string; host: string; desc: string };
    type Input = { source: string; skew?: number; items: Item[] };
    type Row = { time: string; source: string; host: string; desc: string; also: string[] };

    function birlashtir(inputs: Input[], tolerance: number): { rows: Row[]; rad: string[] } {
      const rad: string[] = [];
      const all: (Row & { n: number })[] = [];
      for (const s of inputs) {
        for (const x of s.items) {
          if (!/(Z|[+-]\d{2}:\d{2})$/i.test(x.t)) { rad.push(x.t); continue; }
          const n = soc.time.parse(x.t) - (s.skew ?? 0);
          all.push({ n, time: soc.time.iso(n), source: s.source, host: x.host, desc: x.desc, also: [] });
        }
      }
      all.sort((a, b) => a.n - b.n || a.source.localeCompare(b.source));
      const kept: (Row & { n: number })[] = [];
      for (const r of all) {
        const twin = kept.find((k) => k.host === r.host && k.desc === r.desc && r.n - k.n <= tolerance && k.source !== r.source && !k.also.includes(r.source));
        if (twin) twin.also.push(r.source);
        else kept.push(r);
      }
      return { rows: kept.map(({ n, ...r }) => r), rad };
    }

    const kirish: Input[] = [
      { source: "auditd", items: [{ t: "2026-03-10T10:00:05Z", host: "www", desc: "execve id" }] },
      { source: "web", skew: 120, items: [{ t: "2026-03-10T15:02:01+05:00", host: "www", desc: "POST /upload" }] },
    ];
    console.log(birlashtir(kirish, 2).rows.map((r) => `${r.time} ${r.source}`).join(" | "));
  solutionNotes: |
    - Zonasiz vaqtni taxmin qilmaymiz: `soc.time.parse` uni jim UTC deb oladi, shuning uchun tekshiruv oldin turadi.
    - `skew` ayiriladi, xom qiymat o'zgartirilmaydi.
    - Dedup faqat manbalararo: bir manbaning takrori hodisalar soni haqidagi dalil.
    - `also` da manba saqlanadi, shuning uchun yig'ilgan qatorni tekshirish mumkin.
  checklist:
    - "zonasiz vaqt rad ro'yxatida"
    - "skew ayiriladi"
    - "bir manbaning takrori o'chmaydi"
    - "boshqa host yoki uzoq vaqt birlashtirilmaydi"
---

## Muammo

Hodisaning ertasi kuni rahbar bitta savol beradi: "Ketma-ketlikda nima bo'ldi?" Tahlilchida oltita oyna ochiq: pochta shlyuzi, DNS, proxy, Sysmon, flow va disk triage natijasi. Har birining o'z vaqt formati, biri Toshkent vaqtida, biri UTC, bitta stansiya soati orqada. Qo'lda yopishtirilgan ro'yxatda jarayon xatdan oldin turib qoladi va xulosa teskari chiqadi.

Teskari xato ham bor. Kimdir "takrorlar ko'p" deb ularni keng oynada birlashtiradi va har daqiqada qaytayotgan tashqi ulanish bitta qatorga aylanadi. Timeline chiroyli, hodisaning eng muhim belgisi esa yo'q.

## Asosiy g'oya

### Super timeline nima

**Super timeline** - turli manbalardan olingan vaqtli voqealar bitta o'qqa yig'ilgan ro'yxat: fayl tizimi vaqtlari (97-dars), artefaktlar (98 va 99-darslar), tizim loglari, tarmoq yozuvlari. Ko'p manbadan tuzilgani uchun bitta manba sukut saqlagan joyni boshqasi to'ldiradi.

**Plaso** (log2timeline) shuni avtomatlashtiradi: `log2timeline.py` fayl, katalog yoki disk image'dan voqealarni ajratib Plaso saqlash fayliga yig'adi, `psort.py` uni saralaydi, takrorlarni birlashtiradi va natijani chiqaradi. **Timesketch** esa timeline'ni jamoa bo'lib o'rganish uchun ochiq kodli vosita. Unga CSV yoki JSONL yuklaganda `message`, `datetime` (ISO 8601) va `timestamp_desc` maydonlari kerak. Uchinchisi e'tiborga loyiq: har qator vaqtning **qaysi turi** ekanini aytadi (fayl yaratilishi, o'zgarishi, hodisa vaqti).

Himoyachi buyruqlari (dalil nusxasi ustida):

```bash
log2timeline.py --storage-file case.plaso /cases/ws-117/image.E01
psort.py --slice "2026-03-10T05:16:00" -w oyna.csv case.plaso
```

Vaqt zonasiz yoziladigan manbalar uchun `log2timeline.py` `--timezone` parametrini beradi; uni bo'sh qoldirsangiz, Plaso manbadan aniqlashga urinadi va aniqlay olmasa UTC deb oladi. Bu jim taxmin, shuning uchun qo'lda tekshiring.

### Bitta vaqt formati

RFC 3339 vaqtni `2026-03-10T10:00:01Z` yoki `2026-03-10T15:00:01+05:00` ko'rinishida yozadi. Ofsetsiz vaqt mahalliy vaqt bo'lib, qaysi zonaligini o'quvchi bilmaydi. RFC `-00:00` ofsetiga alohida ma'no beradi: UTC vaqti ma'lum, mahalliy ofset noma'lum. Matn sifatida saralash faqat hamma qiymat bir xil zonada, bir xil shaklda va bir xil kasr uzunligida bo'lsa to'g'ri (10-dars). Shuning uchun ichki ko'rinishda hamma vaqtni UTC soniyaga o'giring, mahalliy vaqtni faqat ko'rsatishda ishlating.

## Chuqurroq: tuzatish, dedup va pivot

### Vaqt turlari aralashadi

Bitta voqeaga bir nechta vaqt tegishli bo'lishi mumkin va ular timeline'da aralashib ketsa, xulosa buziladi:

| Vaqt turi | Ma'nosi | Xavf |
|---|---|---|
| Hodisa vaqti | manba voqea bo'lgan deb yozgan vaqt | manba soati og'gan bo'lishi mumkin |
| Qabul vaqti | kollektor yozuvni olgan vaqt | kechikish soatlab bo'lishi mumkin |
| Fayl vaqtlari | yaratilish, o'zgarish, kirish | o'zgartirilishi yoki nusxalashda yangilanishi mumkin |
| Ulanish vaqti | flow boshlanishi, tugashi uchun davomiylik | uzun ulanish oxiri boshqa oyna ichida qoladi |

Shuning uchun har qator "nima vaqti" ekanini saqlaydi. Timesketch'dagi `timestamp_desc` shu vazifani bajaradi. Kechikib kelgan loglarni qabul vaqti bo'yicha saralasangiz, hujumning oxiri boshida ko'rinadi.

### Tartib

Ishonchli timeline shu tartibda quriladi:

1. Har manbaning vaqt zonasi va soat og'ishini yozing (o'lchov bilan).
2. Hammasini UTC ga o'giring; xom qiymatni saqlab qoling.
3. Og'ishni ayiring: soat oldinda bo'lsa musbat.
4. Saralang va faqat keyin takrorlarga qarang.
5. Har qatorda manba va vaqt turini saqlang.

Har qadam natijasini saqlab, keyingisini uning ustida bajaring. Shunda xato tartib topilsa, qaysi bosqichda paydo bo'lganini ko'rasiz. Og'ish qiymatini dalilsiz tanlamang: bitta voqea ikki manbada ko'ringan nazorat juftligi (masalan DNS so'rovi va proxy ulanishi) yoki NTP holati kerak.

### Takrorni yig'ish

Takror uch xil:

| Takror | Nima qilinadi |
|---|---|
| Bir hodisaning ikki manbadagi nusxasi (host va SIEM) | bitta qator, manbalar ro'yxati saqlanadi |
| Bir manbada haqiqatan takrorlangan hodisa (har daqiqada ulanish) | o'chirilmaydi: son va interval dalil |
| Turli hostlarda bir xil matn | alohida hodisa |

Yig'ish oynasi (`tolerance`) kichik va asoslangan bo'lsin: manbalar orasidagi kechikishdan katta, hodisalarning tabiiy davridan kichik.

### Jadvalda nima bo'lishi kerak

Har qator kamida quyidagilarni bersin: UTC vaqt, vaqt turi, manba, host, akkaunt, qisqa tavsif va xom yozuvga havola (fayl va qator raqami yoki event identifikatori). Havolasiz qator tekshirib bo'lmaydigan qator. Laboratoriyaning `describe` funksiyasi tavsifni maydonlardan tanlaydi (buyruq satri, so'rov, xabar va boshqalar), shuning uchun ikki xil hodisa bir xil tavsifga tushishi mumkin; real vositada ham qisqartirilgan `message` shunday chalg'itadi. Shubhali joyda xom yozuvni oching.

### Pivot

**Pivot** - ma'lum va ishonchli nuqtadan (alert, fayl yaratilishi, kirish) oldin va keyin nima bo'lganini ko'rish. Keyin yangi ko'ringan obyekt (manzil, akkaunt, hash) keyingi pivot bo'ladi. Oynani tor boshlang, savol javobsiz qolsa kengaytiring va har kengaytirishni yozing. Scoping (85-dars) bilan bir xil g'oya, lekin bu yerda o'q vaqt.

```mermaid
flowchart LR
  A["manbalar"] --> B["UTC va og'ish tuzatish"]
  B --> C["saralash"]
  C --> D["manbalararo dedup"]
  D --> E["pivot oynasi"]
  E -->|"yangi obyekt"| E
  E --> F["xulosa: tartib va noaniqlik"]
```

### Og'ishni qanday topish mumkin

Og'ishni o'lchashning eng ishonchli yo'li soat sog'lig'i jurnali (NTP holati, 10-dars). Hodisa paytida u yo'q bo'lsa, ikki manbada ko'ringan bitta voqeadan baholanadi. Masalan, stansiyaning ulanish yozuvi (host soati) va firewall yoki flow yozuvi (sensor soati) bir xil port juftligiga ega bo'lsa, ikki vaqt farqi og'ish bilan tarmoq kechikishining yig'indisi. Kechikish millisekundlar, og'ish daqiqalar bo'lganda bu baho yetarli, bir necha soniyalik farqda esa noaniq. Bir nechta juftlikni solishtiring: farq barqaror bo'lsa og'ish, sakrayotgan bo'lsa soat o'sha kuni o'zgargan. Shu ikkinchi holatda bitta `skew` qiymati butun kunga qo'llanmaydi, oraliqlarga bo'linadi.

Baholangan og'ish hisobotda usul va xato chegarasi bilan yoziladi: "`ws-117` soati proxy bilan ikki juftlik bo'yicha 1020 soniya orqada, aniqlik bir necha soniya atrofida". Bu gap o'qiydigan odamga qaysi tartib ishonchli, qaysi biri shubhali ekanini ko'rsatadi.

### Noaniq tartib

Ikki hodisa orasidagi farq og'ish noaniqligidan kichik bo'lsa, qaysi biri oldin bo'lganini aytib bo'lmaydi. Jadvalda ular baribir bir-birining ustida turadi va o'quvchiga aniq tartibdek ko'rinadi. Bunday juftlikni belgilang va xulosada "tartib aniqlanmadi" deb yozing.

## Misol: phishing zanjiri

> **Ta'lim maqsadida.** Phishing izi bu yerda sintetik log sifatida berilgan; xodim harakati faqat vakolat doirasida yig'iladi (O'RQ-547, 10 va 19-moddalar, kurs talqini). Ruxsatsiz o'qish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Tuzatishdan oldin va keyin

`ws-117` soati 17 daqiqa orqada deb olamiz (10-darsdagi holat). `timeline` funksiyasi har manbaga `skew` qabul qiladi: musbat qiymat soat oldinda.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["phishing-endpoint"] });
const F = soc.forensics;
const mine = day.events.filter((e) => e.host === "ws-117" || e.user === "s.toirova");
const host = soc.logs.skew(mine.filter((e) => e.source === "sysmon"), { "ws-117": -1020 });
const net = mine.filter((e) => e.source !== "sysmon" && e.source !== "flow");
const flows = mine.filter((e) => e.source === "flow").slice(0, 2);
const build = (skew: number) => {
  const inputs = F.fromEvents([...net, ...flows, ...host]);
  for (const i of inputs) if (i.source === "sysmon") i.skew = skew;
  return F.timeline(inputs).map((r) => `${r.time.slice(11, 19)} ${r.source.padEnd(6)} ${r.desc.slice(0, 40)}`);
};
console.log("tuzatishsiz:\n " + build(0).join("\n "));
console.log("tuzatilgan (soat 1020 s orqada):\n " + build(-1020).join("\n "));
const rows = F.timeline(F.fromEvents([...net, ...flows, ...soc.logs.unskew(host, { "ws-117": -1020 })]));
const near = F.pivot(rows, "2026-03-10T05:16:05Z", { before: 70, after: 20, host: "ws-117" });
console.log(`pivot: ${near.length} qator, birinchisi ${near[0].source}, oxirgisi ${near[near.length - 1].source}`);
```

```text
tuzatishsiz:
 04:59:00 sysmon s.toirova "WINWORD.EXE" /n "C:\Users\s.t
 04:59:05 sysmon s.toirova powershell.exe -NoProfile -Win
 04:59:20 sysmon s.toirova HKU\S-1-5-21-1111111111-222222
 05:00:00 mail   s.toirova src=203.0.113.41
 05:15:00 dns    avtopark-hujjat.test src=10.20.10.117 ds
 05:15:00 proxy  s.toirova src=10.20.10.117 dst=203.0.113
 05:16:40 flow   src=10.20.10.117 dst=203.0.113.45
 05:17:45 flow   src=10.20.10.117 dst=203.0.113.45
tuzatilgan (soat 1020 s orqada):
 05:00:00 mail   s.toirova src=203.0.113.41
 05:15:00 dns    avtopark-hujjat.test src=10.20.10.117 ds
 05:15:00 proxy  s.toirova src=10.20.10.117 dst=203.0.113
 05:16:00 sysmon s.toirova "WINWORD.EXE" /n "C:\Users\s.t
 05:16:05 sysmon s.toirova powershell.exe -NoProfile -Win
 05:16:20 sysmon s.toirova HKU\S-1-5-21-1111111111-222222
 05:16:40 flow   src=10.20.10.117 dst=203.0.113.45
 05:17:45 flow   src=10.20.10.117 dst=203.0.113.45
pivot: 5 qator, birinchisi dns, oxirgisi sysmon
```

Tuzatishsiz ro'yxatda jarayon yozuvlari xatdan ham oldin turadi: "Word ochildi, keyin xat keldi" degan bema'ni tartib. Tuzatilgach, zanjir o'qiladi: xat, 15 daqiqadan keyin DNS va proxy, so'ng Word, PowerShell va reyestr o'zgarishi, keyin tashqariga ulanishlar. Pivot `powershell` yaratilishidan 70 soniya oldin va 20 soniya keyingi oynani `ws-117` hosti bo'yicha oldi: DNS, proxy va uchta Sysmon yozuvi, jami besh qator. Pochta yozuvi tushmadi, chunki u boshqa hostda (`mail`) va oynadan oldin. Oyna kengligi va filtr javobga ta'sir qiladi, shuning uchun ikkisini ham yozing: host filtri bilan boshlasangiz, hodisaning boshlanishini ko'rmay qolishingiz mumkin.

Tartib sababni isbotlamaydi: PowerShell Word'dan keyin ishga tushgani vaqtdan ko'rinadi, uni Word ishga tushirgani esa ota process maydonidan (53-dars).

### Keng dedup nimani yutadi

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["phishing-endpoint"] });
const F = soc.forensics;
const flows = day.of("flow").filter((e) => e.host === "ws-117");
const sysmon = day.of("sysmon").filter((e) => e.host === "ws-117");
const kirish = [...F.fromEvents([...flows, ...sysmon])];
kirish.push({ ...F.fromEvents(sysmon)[0], source: "siem-nusxa" });
console.log(`kirish: flow ${flows.length}, sysmon ${sysmon.length}, siem-nusxa ${sysmon.length}`);
for (const tolerance of [0, 30, 120]) {
  const rows = F.timeline(kirish, { tolerance });
  const f = rows.filter((r) => r.source === "flow");
  console.log(`tolerance ${tolerance}: jami ${rows.length} qator, flow ${f.length}, nusxa yig'ilgan ${rows.filter((r) => r.source !== "flow" && r.also.length).length}`);
}
```

```text
kirish: flow 90, sysmon 3, siem-nusxa 3
tolerance 0: jami 93 qator, flow 90, nusxa yig'ilgan 3
tolerance 30: jami 93 qator, flow 90, nusxa yig'ilgan 3
tolerance 120: jami 38 qator, flow 35, nusxa yig'ilgan 3
```

Vaqti aynan bir xil SIEM nusxasi `tolerance 0` da ham yig'iladi: uch Sysmon yozuvi bitta qatordan. 30 soniyada flow'lar hali alohida, 120 soniyada esa 90 ta ulanishdan 35 qator qoladi, chunki laboratoriyaning flow tavsiflari bir xil (faqat manzillar) va funksiya muntazam ulanishlarni takror deb oladi. Ulanishlar soni va oralig'i yo'qoladi, bu esa beaconing'ning (48-dars) asosiy belgisi. Laboratoriyaning `timeline` i manbalarni farqlamay yig'adi: bitta manbaning takrorini ham. Quyidagi mashqda shuni tuzatasiz.

### Mashq: o'z timeline'ingiz

```soc run
type Item = { t: string; host: string; desc: string };
type Input = { source: string; skew?: number; items: Item[] };
type Row = { time: string; source: string; host: string; desc: string; also: string[] };

function birlashtir(inputs: Input[], tolerance: number): { rows: Row[]; rad: string[] } {
  // TODO: zonasiz vaqtni rad eting, skew ayiring, saralang, faqat turli manbalar takrorini yig'ing
  const rows = inputs.flatMap((s) => s.items.map((x) => ({ time: x.t, source: s.source, host: x.host, desc: x.desc, also: [] as string[] })));
  return { rows, rad: [] };
}

const kirish: Input[] = [
  { source: "auditd", items: [{ t: "2026-03-10T10:00:05Z", host: "www", desc: "execve id" }] },
  { source: "web", skew: 120, items: [{ t: "2026-03-10T15:02:01+05:00", host: "www", desc: "POST /upload" }] },
];
console.log(birlashtir(kirish, 2).rows.map((r) => `${r.time} ${r.source}`).join(" | "));
```

```soc test
const i = (t: string, desc = "x", host = "www") => ({ t, host, desc });
check("zona va skew tuzatiladi, tartib to'g'ri", () => birlashtir(kirish, 2).rows.map((r) => r.source).join() === "web,auditd" && birlashtir(kirish, 2).rows[0].time === "2026-03-10T10:00:01Z");
check("zonasiz vaqt rad etiladi", () => { const r = birlashtir([{ source: "a", items: [i("2026-03-10 10:00:00"), i("2026-03-10T10:00:01Z")] }], 0); return r.rows.length === 1 && r.rad.length === 1; });
check("ikki manbadagi nusxa bitta qator", () => { const r = birlashtir([{ source: "host", items: [i("2026-03-10T10:00:00Z")] }, { source: "siem", items: [i("2026-03-10T10:00:01Z")] }], 2).rows; return r.length === 1 && r[0].also.join() === "siem"; });
check("bitta manbadagi takror saqlanadi", () => birlashtir([{ source: "flow", items: [i("2026-03-10T10:00:00Z"), i("2026-03-10T10:00:01Z")] }], 5).rows.length === 2);
check("boshqa host birlashtirilmaydi", () => birlashtir([{ source: "a", items: [i("2026-03-10T10:00:00Z")] }, { source: "b", items: [i("2026-03-10T10:00:00Z", "x", "app01")] }], 5).rows.length === 2);
check("tolerance'dan uzoq takror alohida", () => birlashtir([{ source: "a", items: [i("2026-03-10T10:00:00Z")] }, { source: "b", items: [i("2026-03-10T10:00:10Z")] }], 2).rows.length === 2);
```

Natijadan keyin xulosa uch ustunli bo'lsin: **vaqt va manba**, **fakt**, **talqin yoki noaniqlik**. Masalan, "05:15:00 UTC, proxy: `ws-117` `avtopark-hujjat.test` ga `CONNECT` qildi (fakt); fayl yuklangani taxmin, chunki TLS tarkibi ko'rinmaydi".

### Tayyor timeline'ni o'qish

Ro'yxat tayyor bo'lgach, uni yuqoridan pastga o'qish emas, savol bilan o'qish kerak. Uch savol ko'p hodisada ish beradi.

Birinchisi: **birinchi ishonchli iz qayerda?** Eng erta shubhali qator hodisaning boshlanishi emas, faqat siz ko'rgan eng erta iz. Undan oldingi oraliqda manbalar yozganmi, saqlash muddati yetganmi, tekshiring.

Ikkinchisi: **qayerda bo'shliq bor?** Doimiy yozib turadigan manbaning to'satdan jim qolishi ham qator sifatida qayd etiladi: agent to'xtagan, log tozalangan yoki tarmoq uzilgan bo'lishi mumkin. Bo'shliqni manbaning odatdagi ritmi bilan solishtiring (30-dars).

Uchinchisi: **qaysi o'tish isbotlangan?** Ikki qator orasidagi har bog'lanish uchun dalilni ayting: bir xil `ProcessGuid`, bir xil hash, bir xil `uid` yoki faqat vaqt yaqinligi. Oxirgisi eng zaif va shunday belgilanishi kerak. Capstone darslarida (111-115) bu savollarni butun hodisa zanjiriga qo'llaysiz.

## Qachon qo'llamaslik kerak

**Aniq savol yo'q payt hamma narsani timeline'ga yuklash.** Millionlab qator o'qilmaydi. Avval host, oraliq va savolni tanlang, keyin parser'larni cheklang.

**Zona yoki og'ish noma'lum manbani tartib daliliga aylantirish.** Unday manbani alohida belgilang yoki tartib haqida xulosa chiqarmang.

**Faqat timeline'ga tayanish.** Manbada yozilmagan hodisa ro'yxatda yo'q; bo'sh joy "hech narsa bo'lmadi" degani emas.

**Vaqt belgilari o'zgartirilgan bo'lishi mumkin.** Fayl vaqtlarini tahrirlash mumkin (97-dars), shuning uchun fayl vaqtini log bilan tasdiqlang.

**Xom faylni tahrirlash.** Tuzatish faqat ishlov nusxasida.

## Amalda nima qilish kerak

- Hodisa ochilganda manbalar jadvalini tuzing: nom, zona, og'ish, qanday o'lchangan.
- Ishlov kodini yoki Plaso buyrug'ini versiyasi bilan saqlang, natija qayta yaratilsin.
- Dedup qoidasini yozing: qaysi manbalar, qanday oyna.
- Har pivot uchun: nuqta, oyna, filtr va nima topilgani.
- Timeline'ni hisobotga to'liq emas, savolga javob beradigan parcha sifatida qo'shing, to'liq faylni ilova qiling.
- Real tizimda soat sog'lig'ini doimiy kuzating: hodisadan keyin o'lchash qiyin.

## Xulosa

- Timeline vaqtga bog'liq: zona va og'ishsiz tartib ishonchsiz.
- UTC da saqlang, xom qiymat va manbani yo'qotmang.
- Dedup faqat bir hodisaning turli manbalardagi nusxalari uchun; takror o'zi dalil bo'lishi mumkin.
- Pivot ishonchli nuqtadan boshlanadi, oyna va filtr yoziladi.
- Tartib sabab emas; bog'lanishni alohida dalil ko'rsatadi.
