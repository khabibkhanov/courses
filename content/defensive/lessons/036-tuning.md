---
n: 36
slug: tuning
title: "Tuning: false positive'ni kamaytirish va istisno xavfi"
summary: "Shovqinli qoidani toraytirish tartibi va har istisnoning narxi. Katta hajm chiqishi qoidasida uch xil istisno solishtiriladi: hammasi yolg'on alertni yo'qotadi, lekin faqat torrog'i sinovdan to'liq o'tadi. Istisnoning egasi, sababi va muddati, ko'r nuqtani o'lchash, Sigma filter hujjati va uning spetsifikatsiya misoli bilan vosita xatti-harakati orasidagi farq."
duration: 55
sources:
  - id: sigma-filters
    note: "Filter hujjati tuzilishi (title, logsource, filter, rules, selection, condition), maqsadi va spetsifikatsiyadagi administrator akkaunt misoli (2.1.0). Qo'llash semantikasi qo'shimcha ravishda SigmaHQ sayt hujjati (sigmahq.github.io, docs/meta/filters.md) va pySigma sigma/filters.py manbasidan tekshirilgan"
  - id: sigma-spec
    note: "falsepositives, status va level maydonlari, filter hujjatlari haqidagi Sigma Filters bo'limi"
  - id: mitre-11-strategies
    note: "SOC strategiyalari doirasi: aniqlash sifati jamoa ishining bir qismi (1-darsdagi 11 strategiya ro'yxati)"
  - id: sigmahq-filters-docs
    note: "istisno uchun `not selection` yozilishi"
  - id: pysigma-filters
    note: "filtr sharti qoida shartiga AND bilan qo'shilishi"
quiz:
  - q: "Katta hajm qoidasiga `host: fs01` istisnosi qo'shildi: yolg'on alert 7 dan 0 ga tushdi, haqiqiy alertlar soni o'zgarmadi. Nimani aytish mumkin?"
    options:
      - "Istisno xavfsiz: haqiqiy alertlar soni o'zgarmagani buni to'liq isbotlaydi"
      - "Bu yozuvlarda TP yo'qolmadi, lekin ko'r nuqta bo'lishi mumkin"
      - "Qoida recall'ni yo'qotdi, chunki yolg'on alertlar soni noldan pastga tushmaydi"
      - "Istisno faqat zaxira oqimiga ta'sir qildi, chunki boshqa son o'zgarmadi"
    answer: 1
    explain: "TP o'zgarmagani faqat shu yozuvlarda fs01 hujumi yo'qligini bildiradi. `fs01 tashqariga` sinovi yiqilgani istisno butun hostni yashirayotganini ko'rsatdi."
  - q: "Istisnoda `owner`, `reason` va `expires` nima uchun kerak?"
    options:
      - "Sigma spetsifikatsiyasi ularsiz istisnoni o'qishga ruxsat bermaydi"
      - "Ular yordamida FP soni mantiqni o'zgartirmasdan kamayadi"
      - "Istisnoni kim, nega va qachongacha yozganini bilish va muddati kelganda qayta ko'rib chiqish uchun"
      - "Ular istisno shartini avtomatik ravishda torroq qilib, ko'r nuqtani kichraytiradi"
    answer: 2
    explain: "Bu maydonlar mantiqni o'zgartirmaydi, hisobdorlikni beradi. Muddat tugaganda istisno o'z-o'zidan o'chadi yoki ongli ravishda uzaytiriladi."
  - q: "Sigma filter qoidaga qo'shilganda zararsiz zaxira oqimini chiqarib tashlash uchun `condition` qanday bo'lishi kerak (pySigma xatti-harakati)?"
    options:
      - "`not selection`, ya'ni filtrga tushmagan hodisalar qoladi"
      - "`selection`, chunki filter so'zining o'zi inkorni bildiradi"
      - "`selection or not selection`, shunda qoida ikkala holatni ham qamraydi"
      - "`condition` yozilmaydi, chunki filter standart holda chiqarib tashlaydi"
    answer: 0
    explain: "Natija `(qoida sharti) and (filter sharti)`. `selection` bilan qoida faqat zaxira oqimiga toraytiriladi, ya'ni teskari natija chiqadi. pySigma'da `condition` majburiy."
  - q: "Bitta qoidada bir oyda 200 ta FP bitta rejalashtirilgan skanerdan keldi. Eng yaxshi birinchi qadam?"
    options:
      - "Skaner alertlari tugaguncha qoidani butunlay o'chirib, keyinroq qayta yoqish"
      - "Skaner turgan butun subnetni muddatsiz istisno qilib, shovqinni darhol yopish"
      - "Skanerdan kelgan alertlarni ko'rmasdan avtomatik yopadigan qoida yozish"
      - "Manba, nishon va ish vaqtini aniqlab, shu uch belgiga birga bog'langan muddatli istisno yozish"
    answer: 3
    explain: "Istisno qancha ko'p maydonga bog'lansa, shuncha kam narsani yashiradi. Subnet yoki qoidani o'chirish ko'r nuqtani keraksiz kengaytiradi."
  - q: "Istisno ichki tarmoqqa (`10.0.0.0/8`) ketadigan hamma oqimni chiqarib tashlaydi. Qanday ko'r nuqta paydo bo'ladi?"
    options:
      - "Ichki hostlardan internetdagi tashqi manzilga chiqadigan katta oqim"
      - "Ma'lumotni tashqariga chiqarishdan oldin ichki hostga yig'ish"
      - "Hech qanday, chunki ichki tarmoqdagi manzillar ta'rifan ishonchli"
      - "Faqat ichki DNS server orqali o'tadigan so'rovlar va ularning javoblari"
    answer: 1
    explain: "Ma'lumot tashqariga chiqishdan oldin ichki hostga yig'ilishi mumkin. Ichki manzil ishonchli degani emas."
  - q: "`blindSpot` natijasida `hiddenMalicious` bo'sh. Bu nimani isbotlaydi?"
    options:
      - "Istisno hech qanday ma'lumotda hujumni yashira olmasligini"
      - "Qoida shu texnikaning barcha shakllarini to'liq qamrashini"
      - "Faqat tekshirilgan ma'lumotdagi ma'lum hujum hodisalari yashirilmaganini"
      - "Istisnoga muddat va egani belgilash endi shart emasligini"
    answer: 2
    explain: "O'lchov qo'lingizdagi ma'lumot bilan chegaralanadi. Ma'lumotda bo'lmagan hujum shakli uchun sinov hodisasini o'zingiz yozasiz."
task:
  title: "Tor istisno"
  prompt: |
    `istisno()` funksiyasi Sigma selection ko'rinishidagi obyekt qaytaradi: maydonlar AND bilan bog'lanadi. Katta hajm qoidasiga shu obyekt istisno sifatida qo'shiladi.

    Shunday obyekt yozingki, tungi zaxira oqimi (`fs01` dan `10.20.20.40` ga, port `22`) alert bermasin, qolgan hamma holat alert bersin: fs01 tashqariga chiqsa, fs01 boshqa ichki hostga yoki boshqa portda yuborsa, boshqa host zaxira manziliga yuborsa.
  lang: ts
  starter: |
    function istisno(): Record<string, unknown> {
      // TODO: hozirgi istisno juda keng: fs01 ning har qanday chiqishini yashiradi
      return { host: "fs01" };
    }

    const day = soc.day({ days: 7, scenarios: ["exfiltration"] });
    const rule = soc.detect.rule(`title: Katta hajm chiqishi
    logsource:
      category: flow
    detection:
      selection:
        orig_bytes|gte: 500000000
      condition: selection`);
    const r = soc.detect.except(rule, { name: "zaxira", where: istisno(), reason: "tungi zaxira", owner: "a.karimov", expires: "2026-06-01T00:00:00Z" });
    console.log(soc.detect.blindSpot(r, day).fpAfter);
  solution: |
    function istisno(): Record<string, unknown> {
      return { host: "fs01", dst: "10.20.20.40", id_resp_p: 22 };
    }

    const day = soc.day({ days: 7, scenarios: ["exfiltration"] });
    const rule = soc.detect.rule(`title: Katta hajm chiqishi
    logsource:
      category: flow
    detection:
      selection:
        orig_bytes|gte: 500000000
      condition: selection`);
    const r = soc.detect.except(rule, { name: "zaxira", where: istisno(), reason: "tungi zaxira", owner: "a.karimov", expires: "2026-06-01T00:00:00Z" });
    console.log(soc.detect.blindSpot(r, day).fpAfter);
  solutionNotes: |
    - Uchta shart birga: manba host, manzil va port. Bittasi mos kelmasa, hodisa baholanadi.
    - Hajm chegarasi ham qo'shilishi mumkin (masalan zaxiraning odatiy hajmidan ancha katta oqim alert bersin), bu keyingi toraytirish.
    - Manba host buzilsa, hujumchi aynan shu juftlikdan foydalanishi mumkin: bu qoldiq ko'r nuqta, uni backup serveri tomonidagi nazorat yopadi.
  checklist:
    - "tungi zaxira alert bermaydi"
    - "fs01 ning tashqariga chiqishi alert beradi"
    - "boshqa portga yoki boshqa hostga yuborish alert beradi"
    - "boshqa hostning zaxira manziliga yuborishi alert beradi"
---

## Muammo

Avtopark MChJ SOC'ida yangi qoida yoqildi: bitta ulanishda 500 MB dan ko'p ma'lumot chiqsa alert. Uni yozgan tahlilchi ma'lumot sizib chiqishini o'ylagan edi. Birinchi haftada alert har kecha soat 02:00 atrofida keladi: `fs01` fayl serveri `10.20.20.40` ga bir necha o'n gigabayt yuboryapti. Bu zaxira nusxa. Navbatchi uchinchi kuni alertni o'qimasdan yopadi, beshinchi kuni hamkasbiga "bu fs01, e'tibor berma" deydi.

Yettinchi kuni kimdir `ws-118` dan tashqi manzilga fayllarni yuklaydi. Alert keladi, lekin u zaxira alertlari bilan bir xil nom va bir xil rangda. Muammo qoida yo'qligida emas: qoida ishladi, jamoa unga ishonmay qoldi. Ikkinchi xavf teskari tomonda: shovqindan charchagan tahlilchi `host: fs01` deb istisno yozadi va fayl serverining istalgan chiqishi abadiy ko'rinmay qoladi. Ko'pincha o'sha server hujumchi uchun eng qiziq joy.

Savol shunday: shovqinni qanday kamaytiramizki, ko'rish qobiliyati yo'qolmasin va buni keyin kim tekshirib bera olsin?

## Asosiy g'oya

**Tuning** - qoidaning natijasini muhitga moslash: mantiqni toraytirish, chegarani o'zgartirish, kontekst qo'shish yoki ma'lum zararsiz faoliyatni chiqarib tashlash. Oxirgisi **istisno** (exception) deyiladi.

Har istisno ikki narsani bir vaqtda qiladi: yolg'on alertni olib tashlaydi va shu shartga tushadigan haqiqiy hujumni ham yashiradi. Shu ikkinchi qism **ko'r nuqta**. Istisnoni baholash degani "FP necha taga kamaydi" emas, "nimani endi ko'rmaymiz" degan savolga javob berish.

Amalda tuning quyidagi tartibda boradi, chunki yuqoridagi qadam pastdagisidan kamroq ko'r nuqta ochadi:

| Qadam | Nima qilinadi | Ko'r nuqta |
|---|---|---|
| 1. Sababni topish | FP'lar kimdan, qachon, qayerga kelayotganini guruhlash | yo'q |
| 2. Manbani tuzatish | Keraksiz jarayonni o'chirish, log maydonini to'g'rilash | yo'q |
| 3. Mantiqni aniqlashtirish | Qoida niyatini yaxshiroq ifodalash (masalan faqat tashqi manzil) | qoida niyatidan tashqari qism |
| 4. Tor istisno | Bir necha maydonga bog'langan, egali va muddatli filtr | shu kombinatsiya |
| 5. Keng istisno | Host, akkaunt yoki subnet bo'yicha | katta |
| 6. Qoidani o'chirish | | hammasi |

Sigma'da qoidaning `falsepositives` maydoni ma'lum zararsiz holatlarni yozib qo'yish uchun. U hech narsani filtrlamaydi, tahlilchiga eslatma beradi. `status` esa (`experimental`, `test`, `stable`) qoida hali sozlanayotganini yoki ishlab turganini bildiradi: tuning tugamagan qoidani `stable` deb belgilamang.

### Istisnoning to'rt majburiy belgisi

Har istisno yozuvida kamida quyidagilar bo'lsin:

- **Nima**: aniq shart, iloji boricha ikki-uch maydon bilan (manba, manzil, port, jarayon, akkaunt);
- **Nega**: qaysi ish bu faoliyatni qiladi va qayerda tasdiqlangan (ticket, o'zgarish so'rovi);
- **Kim**: egasi, ya'ni shu ish to'xtasa yoki o'zgarsa biladigan odam;
- **Qachongacha**: muddat. Muddatsiz istisno tizim o'zgargandan keyin ham yashab qoladi: zaxira serveri almashadi, eski IP boshqa mashinaga beriladi va istisno endi begona hostni himoya qiladi.

Laboratoriyadagi `soc.detect.except` `name`, `reason` va `owner` siz xato beradi, bo'sh shartni qabul qilmaydi. `expires` ixtiyoriy, lekin uni har doim yozing. Real SIEM'larda bu maydonlar turlicha ataladi yoki umuman bo'lmaydi; unda ular qoidalar repozitoriyasidagi fayl va review tarixida saqlanadi (35-dars).

## Chuqurroq: Sigma filter va bitta muhim farq

Sigma 2.1.0 da istisnoni qoida faylini o'zgartirmasdan alohida hujjatga yozish mumkin: **filter** hujjati. Unda `title`, `logsource` va `filter` bo'limi bor; `filter.rules` qaysi qoidalarga (`id` yoki `name` bo'yicha) qo'llanishini, `selection` va `condition` shartni beradi. Maqsadi bir xil sozlashni bir nechta qoidaga qo'llash. Tashqaridan olingan qoida paketini yangilashda bu qulay: o'z istisnolaringiz asl faylga aralashmaydi.

`condition` qanday yozilishi kerak? Bu yerda manbalar orasida nomuvofiqlik bor:

- Filter spetsifikatsiyasidagi "Filter Administrator account" misoli `adm_` bilan boshlanadigan akkauntlar uchun `condition: selection` deb yozadi.
- pySigma (Sigma qoidalarini SIEM so'roviga aylantiradigan kutubxona) filtrni qoida shartiga AND bilan qo'shadi: natija `(qoida sharti) and (filter sharti)`.
- SigmaHQ saytidagi Filters sahifasi chiqarib tashlash uchun `condition: not selection` yozadi va `condition: selection` qoidani faqat shu hodisalarga toraytiradi deb tushuntiradi.

Demak spetsifikatsiya misolini so'zma-so'z ko'chirsangiz va uni pySigma orqali konvertatsiya qilsangiz, `adm_` akkauntlari chiqarib tashlanmaydi: aksincha, qoida **faqat** ularga qoladi. Xato xabari chiqmaydi, so'rov ishlaydi, alertlar kamayadi va hamma xursand. Bu eng xavfli tuning xatosi turi. Shuning uchun: ishlatayotgan konvertatsiya vositangiz filtrni qanday qo'llashini sinov hodisalari bilan tekshiring va chiqqan so'rovni o'qing. Laboratoriya ham pySigma kabi AND qiladi; quyida ikkala variantni ko'rasiz.

pySigma manbasidan yana ikki tafsilot: filter `logsource` qoidaning log manbasini qamrashi kerak, va correlation qoidasining o'ziga filter qo'llanmaydi, u tayanadigan bazaviy qoidalarga qo'llanadi. Ya'ni correlation'dagi istisno hodisalarni sanashdan **oldin** ta'sir qiladi va chegaraga yetish-yetmaslikni o'zgartiradi.

## Misol: shovqinli qoidani sozlash

> **Ta'lim maqsadida.** Ma'lumotni tashqariga olib chiqish bu yerda faqat sintetik flow loglari sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Bir haftalik oddiy trafik va oxirgi kunda bitta exfiltration izi. Avval qoidani o'zicha o'lchaymiz va FP'larni guruhlaymiz.

```soc run
const day = soc.day({ days: 7, scenarios: ["exfiltration"] });
const rule = soc.detect.rule(`title: Katta hajm chiqishi
logsource:
  category: flow
detection:
  selection:
    orig_bytes|gte: 500000000
  condition: selection`);
const r = soc.detect.evaluate(rule, day);
console.log(`alert ${r.alerts.total}, TP ${r.alerts.tp}, FP ${r.alerts.fp}, precision ${r.alerts.precision}`);
const juft = soc.groupBy(soc.detect.match(rule, day.events), ["host", "dst", "id_resp_p"]);
for (const [k, g] of juft) console.log(k.padEnd(26), g.length, "marta, zararli:", g.filter((e) => day.malicious(e)).length);
```
```text
alert 13, TP 6, FP 7, precision 0.462
fs01 | 10.20.20.40 | 22    7 marta, zararli: 0
ws-118 | 203.0.113.67 | 443 6 marta, zararli: 6
```

Guruhlash birinchi qadam va eng foydalisi. Yetti yolg'on alertning hammasi bitta juftlik: `fs01` dan `10.20.20.40` ga, port `22`. Bu real jamoada ham shunday boradi: shovqin odatda bir necha manbada to'plangan. Endi a.karimov (fayl serveri egasi) bilan tasdiqlaymiz: bu tungi zaxiramisiz? Javobni logdan emas, odamdan yoki o'zgarish yozuvidan olasiz. Log faqat takrorlanishni ko'rsatadi, maqsadni ko'rsatmaydi.

### Uch xil istisno

Endi uch variantni solishtiramiz. Har biri uchun ikki o'lchov: mavjud ma'lumotda alertlar qanday o'zgardi (`blindSpot`) va qo'lda yozilgan uchta sinov hodisasi qanday o'tdi.

```soc run
const day = soc.day({ days: 7, scenarios: ["exfiltration"] });
const rule = soc.detect.rule(`title: Katta hajm chiqishi
logsource:
  category: flow
detection:
  selection:
    orig_bytes|gte: 500000000
  condition: selection`);
const variantlar = [
  ["butun fs01", { host: "fs01" }],
  ["ichki tarmoqning hammasi", { "dst|cidr": "10.0.0.0/8" }],
  ["fs01 + backup manzili + port", { host: "fs01", dst: "10.20.20.40", id_resp_p: 22 }],
];
const T = soc.time.parse("2026-03-09T01:00:00Z");
const sinov = [
  { name: "tungi zaxira", kind: "negative", events: [soc.make.flow(T, "10.20.10.20", "10.20.20.40", 22, { out: 38e9 })] },
  { name: "fs01 tashqariga", kind: "positive", events: [soc.make.flow(T, "10.20.10.20", "203.0.113.67", 443, { out: 2e9 })] },
  { name: "fs01 boshqa ichki hostga", kind: "positive", events: [soc.make.flow(T, "10.20.10.20", "10.20.10.118", 445, { out: 2e9 })] },
];
for (const [nom, where] of variantlar) {
  const r = soc.detect.except(rule, { name: nom, where, reason: "tungi zaxira", owner: "a.karimov", expires: "2026-06-01T00:00:00Z" });
  const k = soc.detect.blindSpot(r, day);
  const t = soc.detect.test(r, sinov);
  console.log(`${nom}: FP ${k.fpBefore}->${k.fpAfter}, TP ${k.tpBefore}->${k.tpAfter}, sinov ${t.passed}/3`);
  for (const x of t.results.filter((x) => !x.pass)) console.log("   yiqildi:", x.name);
}
```
```text
butun fs01: FP 7->0, TP 6->6, sinov 1/3
   yiqildi: fs01 tashqariga
   yiqildi: fs01 boshqa ichki hostga
ichki tarmoqning hammasi: FP 7->0, TP 6->6, sinov 2/3
   yiqildi: fs01 boshqa ichki hostga
fs01 + backup manzili + port: FP 7->0, TP 6->6, sinov 3/3
```

FP va TP ko'rsatkichlari uchala variantda aynan bir xil: FP 7 dan 0 ga, TP 6 dan 6 ga. Faqat shu ko'rsatkichlarga qaragan jamoa birinchi variantni tanlashi ham mumkin edi. Farqni sinov hodisalari ko'rsatdi: `butun fs01` fayl serveridan internetga chiqishni ham yashiradi, `ichki tarmoqning hammasi` esa ma'lumot ichki hostga yig'ilishini. Uchinchi variant ham ko'r nuqtasiz emas: fs01 buzilsa, hujumchi aynan shu manzil va portdan foydalanishi mumkin. Buni zaxira serveri tomonidagi nazorat yoki hajm chegarasi bilan yopasiz va istisno yozuvida shu qoldiq xavfni yozib qo'yasiz.

E'tibor bering: paketdagi tayyor exfiltration qoidasi ichki manzillarni mantiqning o'zida chiqarib tashlaydi. Bu 3-qadamga misol: qoida niyati "tashqariga chiqish" bo'lsa, ichki yo'nalish uning doirasi emas. Unda ichki yig'ishni boshqa qoida ko'rishi kerak va bu qamrov xaritasida yoziladi (39-dars).

### Sigma filter: ikki shart, ikki natija

```soc run
const day = soc.day({ days: 7, scenarios: ["exfiltration"] });
const asos = `title: Katta hajm
name: katta_hajm
logsource:
  category: flow
detection:
  s:
    orig_bytes|gte: 500000000
  condition: s`;
for (const shart of ["selection", "not selection"]) {
  const r = soc.detect.rule(`${asos}
---
title: Zaxira filtri
logsource:
  category: flow
filter:
  rules: [katta_hajm]
  selection:
    host: fs01
    dst: 10.20.20.40
    id_resp_p: 22
  condition: ${shart}`);
  const topildi = soc.detect.match(r, day.events);
  const s = day.score(topildi);
  console.log(`condition: ${shart.padEnd(13)} mos ${topildi.length}, TP ${s.tp}, FP ${s.fp}`);
}
```
```text
condition: selection     mos 7, TP 0, FP 7
condition: not selection mos 6, TP 6, FP 0
```

`selection` bilan qoida faqat zaxira oqimini ko'radi: hamma haqiqiy alert yo'qoldi, hamma yolg'oni qoldi. `not selection` bilan teskari. Bu natijani ko'rish uchun TP va FP'ni alohida hisoblash shart; faqat "alertlar soni 13 dan 7 ga tushdi" degan xabar ikkala holatda ham "yaxshilandi" kabi eshitiladi.

### Mashq: tor istisno

```soc run
function istisno(): Record<string, unknown> {
  // TODO: hozirgi istisno juda keng: fs01 ning har qanday chiqishini yashiradi
  return { host: "fs01" };
}

const day = soc.day({ days: 7, scenarios: ["exfiltration"] });
const rule = soc.detect.rule(`title: Katta hajm chiqishi
logsource:
  category: flow
detection:
  selection:
    orig_bytes|gte: 500000000
  condition: selection`);
const r = soc.detect.except(rule, { name: "zaxira", where: istisno(), reason: "tungi zaxira", owner: "a.karimov", expires: "2026-06-01T00:00:00Z" });
console.log(soc.detect.blindSpot(r, day).fpAfter);
```
```soc test
const chiqish = (host: string, src: string, dst: string, port: number) => soc.make.flow(soc.time.parse("2026-03-09T01:00:00Z"), src, dst, port, { out: 38e9 });
const rule2 = soc.detect.rule(`title: k\nlogsource:\n  category: flow\ndetection:\n  s:\n    orig_bytes|gte: 500000000\n  condition: s`);
const alert = (d: ReturnType<typeof chiqish>) => {
  const e = soc.detect.except(rule2, { name: "z", where: istisno(), reason: "r", owner: "o" });
  return soc.detect.test(e, [{ name: "t", kind: "positive", events: [d] }]).results[0].alerts > 0;
};
check("tungi zaxira alert bermaydi", () => !alert(chiqish("fs01", "10.20.10.20", "10.20.20.40", 22)));
check("fs01 tashqariga chiqsa alert", () => alert(chiqish("fs01", "10.20.10.20", "203.0.113.67", 443)));
check("fs01 boshqa ichki hostga yuborsa alert", () => alert(chiqish("fs01", "10.20.10.20", "10.20.10.118", 22)));
check("boshqa portda alert", () => alert(chiqish("fs01", "10.20.10.20", "10.20.20.40", 445)));
check("boshqa host zaxira manziliga yuborsa alert", () => alert(chiqish("ws-118", "10.20.10.118", "10.20.20.40", 22)));
check("haftalik ma'lumotda hujum yashirilmaydi", () => soc.detect.blindSpot(soc.detect.except(rule, { name: "z", where: istisno(), reason: "r", owner: "o" }), day).hiddenMalicious.length === 0);
```

### Tuning yozuvi: kim keyin o'qiydi

Istisno olti oydan keyin savol tug'diradi: "nega fs01 bu qoidadan chiqarilgan?" O'sha paytda uni yozgan odam boshqa vazifada bo'lishi mumkin. Shuning uchun har o'zgarish qisqa, lekin to'liq yozuv bilan yursin. Avtoparkdagi holat uchun u shunday ko'rinadi:

| Maydon | Qiymat |
|---|---|
| Qoida | Katta hajm chiqishi |
| Kuzatuv | 7 kunda 7 yolg'on alert, hammasi `fs01` dan `10.20.20.40:22` ga |
| Tasdiq | fayl serveri egasi bilan: tungi zaxira jadvali |
| O'zgarish | uch maydonli istisno: host, manzil, port |
| Qoldiq xavf | shu manzil va port orqali chiqarilgan ma'lumot bu qoidada ko'rinmaydi |
| Qoplovchi nazorat | zaxira serverida kirish va hajm kuzatuvi |
| Egasi va muddat | a.karimov, 2026-06-01 |

"Qoldiq xavf" va "qoplovchi nazorat" qatorlari eng ko'p tushirib qoldiriladi, holbuki rahbar yoki auditorga aynan shular kerak. Qoplovchi nazorat yo'q bo'lsa, buni ham ochiq yozing: "yo'q, xavf qabul qilindi" degan yozuv bo'sh katakdan halolroq, va uni kim qabul qilgani ko'rinadi.

Yozuv muddati kelganda uch savol beriladi. Shu faoliyat hali ham bormi (istisno hech narsani filtrlamayotgan bo'lsa, o'chiring)? U hali ham shu shaklda keladimi (hajm yoki manzil o'zgarganmi)? Qoidani o'zini yaxshilab, istisnosiz qilish imkoni paydo bo'ldimi? Uch javob ham yozuvga qo'shiladi.

## Qachon qo'llamaslik kerak

**Sababi noma'lum FP'ni istisno qilmang.** "Nima ekanini bilmaymiz, lekin har kuni keladi" degan faoliyat - tergov qilinadigan narsa. Uzoq davom etayotgan haqiqiy buzilish ham aynan shunday ko'rinadi.

**Hujumchi boshqaradigan maydonga istisno bog'lamang.** Jarayon nomi, fayl nomi, User-Agent yoki izoh matnini so'rov yuboruvchi o'zi tanlashi mumkin. Istisnoni o'zgartirish qiyinroq belgilarga bog'lang: host identifikatori, imzo, autentifikatsiyalangan akkaunt, manzil va port birga. Bittasi ham mutlaq emas, shuning uchun bir nechtasi birga.

**Juda muhim qoidani istisno bilan emas, jarayon bilan boshqaring.** Log o'chirish yoki honeytoken qoidasida yiliga bir-ikki zararsiz alertni qo'lda tekshirish istisno yozishdan arzon.

**FP'ni yo'qotish yagona maqsad emas.** Alert foydali bo'lmasa ham signal foydali bo'lishi mumkin: uni alert navbatidan chiqarib, risk yig'indisiga o'tkazish (38-dars) hodisani saqlab qoladi.

**Bostirish (suppression) istisno emas.** Takroriy alertni vaqtincha yashirish qoida nimani ko'rishini o'zgartirmaydi, faqat bildirishnomani kamaytiradi (37-dars). Muammo takrorlanishda bo'lsa bostiring, faoliyat rostdan zararsiz bo'lsa istisno qiling.

## Amalda nima qilish kerak

- Har oy eng ko'p FP bergan besh qoidani oling va har birining FP'larini manba, manzil va akkaunt bo'yicha guruhlang.
- Har istisno uchun shart, sabab, ticket, egasi va muddatni yozing; o'zgarishni review'dan o'tkazing.
- Istisno bilan birga ikki sinov hodisasi qo'shing: chiqarilishi kerak bo'lgani va alert berishi kerak bo'lgan qo'shni holat.
- Muddati tugaydigan istisnolar ro'yxatini haftalik ko'ring. Uzaytirish ham yangi qaror.
- Istisnolar soni va ular yashirgan hodisalar sonini o'lchang. Yashirilgan oqimdan vaqti-vaqti bilan namuna olib qarang.
- Konvertatsiya vositangizda filter qanday qo'llanishini bir marta sinab, jamoa hujjatiga yozing.

## Xulosa

- Har istisno ko'r nuqta ochadi; savol FP qancha kamayganida emas, nima ko'rinmay qolganida.
- Uch istisno bir xil FP va TP berdi, farqni faqat qo'shni holatlar uchun yozilgan sinov ko'rsatdi.
- Istisno tor (bir necha maydon), egali, sababli va muddatli bo'ladi.
- Sigma filter sharti qoidaga AND bilan qo'shiladi: chiqarib tashlash uchun `not selection`; spetsifikatsiya misoli boshqacha yozilgani uchun vositangizni sinang.
- Keyingi dars takroriy alertlarni istisnosiz kamaytirish usullarini ko'radi: chegara, bostirish va guruhlash.
