---
n: 107
slug: error-budget
title: "Error budget va burn rate alerting"
summary: "Error budget (1 - SLO) jamoa uchun qaror vositasi: budjet tugagunicha tez chiqarish, tugagach barqarorlik. Burn rate (xato ulushi / budjet ulushi), budjet qancha vaqtda tugashi va 'budjetning 2% i bir soatda ketdi' formulasi. Nega oddiy chegara alert'i yo bo'lmagan hodisada uyg'otadi, yo sekin oqishni ko'rmaydi, SRE Workbook'ning oltita yondashuvi va tavsiya etilgan multiwindow multi-burn-rate jadvali (14.4 / 6 / 1; 1h/5m, 6h/30m, 3d/6h). Laboratoriyada detection va reset vaqti, qisqa blip va sekin oqish simulyatsiya qilinadi; `and` operatorida label mos kelmasligi tufayli alert hech qachon yonmasligi laboratoriya modeli va real promtool 3.8.1 bilan ko'rsatiladi."
duration: 60
sources:
  - id: sre-alerting-slos
    note: "5-bob: oltita yondashuv (target error rate, oyna, for, bitta burn rate, multiple burn rate, multiwindow multi-burn-rate), 5-8 jadvali (14.4/6/1 va oynalar), burn rate va sarflangan budjet formulalari, qisqa oyna uzunning 1/12 qismi"
  - id: sre-implementing-slos
    note: "Error budget policy tarkibi (muallif, tasdiq, budjet tugaganda harakatlar, eskalatsiya), oyna tanlash"
quiz:
  - q: "99.9% SLO, 30 kunlik oyna. Monitoring bir soat davomida xato ulushi 1.44% ekanini ko'rsatmoqda. Burn rate qancha va bu holat davom etsa budjet qancha vaqtda tugaydi?"
    options:
      - "Burn rate 1.44, chunki xato ulushi 1.44%; budjet 3 haftada tugaydi"
      - "Burn rate 14.4, budjet taxminan 2 kun 2 soatda tugaydi"
      - "Burn rate 144, chunki 1.44 / 0.01; budjet 5 soatda tugaydi"
      - "Burn rate 0.0144, chunki bu ulush; budjet oyna ichida tugamaydi"
    answer: 1
    explain: "Burn rate = 1.44% / 0.1% = 14.4. 30 kun / 14.4 = 2.08 kun = 2 kun 2 soat. Bir soat 720 soatning 1/720 qismi, 14.4 / 720 = 2%. Burn rate 1 bo'lganda budjet aynan oyna oxirida tugaydi, shuning uchun 1.44 ham, 0.0144 ham noto'g'ri o'lchov."
  - q: "Jamoa `5xx ulushi > 1% 5 daqiqa davomida` alert'ini page qilib qo'ydi. Natija: haftada bir necha marta 3-4 daqiqalik blip'lar uchun tunda uyg'otadi, ammo noyabrda ikki hafta davom etgan 0.2% xato oqimini umuman ko'rmadi va budjetning 90% i yonib ketdi. Muammo nimada?"
    options:
      - "Chegara 1% juda past: uni 5% ga ko'tarsa, shovqin ham, o'tkazib yuborish ham yo'qoladi"
      - "Alert 5 daqiqalik oynada kechikadi: oynani 1 daqiqaga tushirsa, sekin oqish ham ko'rinadi"
      - "`for:` juda qisqa: uni 1 soatga cho'zish blip'larni ham, noyabrdagi oqimni ham to'g'ri ushlaydi"
      - "Alert budjet sarfini emas, mutlaq xato chegarasini o'lchaydi; burn rate asosidagi alert kerak"
    answer: 3
    explain: "Mutlaq chegara ikki xato qiladi: past burn rate'li uzun oqimni sezmaydi (0.2% < 1%) va budjetga kam ta'sir qiladigan blip uchun page beradi. Chegarani ko'tarish recall'ni yanada yomonlashtiradi. `for: 1h` blip'larni filtrlaydi, lekin 100% uzilishda ham bir soat kutadi va qisqa tiklanishda taymer qaytadan boshlanadi."
  - q: "SRE Workbook tavsiyasi bo'yicha 99.9% SLO uchun page: 1h oyna, 5m qisqa oyna, burn 14.4. Qisqa oynaning vazifasi nima?"
    options:
      - "Detection'ni tezlashtirish: qisqa oyna tufayli alert 5 daqiqaning o'zida yonadi"
      - "Zaxira: 1 soatlik qoida hisoblanmay qolsa, alert qisqa oyna bilan yonaveradi"
      - "Hodisa tugagach alert'ning tezda o'chishini ta'minlash, ya'ni reset time'ni qisqartirish"
      - "Alert hisobini yengillatish: Prometheus uzun oynani faqat qisqa oyna oshganda hisoblaydi"
    answer: 2
    explain: "Faqat 1 soatlik oyna hodisa tugagandan keyin ham ancha vaqt chegaradan yuqori turadi va alert yonib turaveradi. Uzun VA qisqa oyna sharti qisqa oyna tiklangach alert'ni o'chiradi. Detection uzun oyna bilan belgilanadi, qisqa oyna uni tezlashtirmaydi."
  - q: "Prometheus qoidasi: `slo:sli_error:ratio_rate1h > 0.0144 and slo:sli_error:ratio_rate5m > 0.0144`. Ikkala recording rule `slo_window` label'iga ega (`1h` va `5m`). Alert hech qachon yonmaydi, garchi ikkala qiymat ham chegaradan yuqori. Nega?"
    options:
      - "`and` barcha label'lar mosligini talab qiladi, `slo_window` esa farq qilyapti"
      - "Recording rule natijasini alert ifodasida ishlatib bo'lmaydi, asl so'rov kerak"
      - "`and` faqat nomi bir xil metrikalarni birlashtiradi, bu yerda nomlar har xil"
      - "`and` mantiqiy amal emas, ikki shart uchun `&&` operatori yozilishi kerak edi"
    answer: 0
    explain: "Vektor operatorlari (`and`, `or`, `unless`, arifmetika) default holda har ikkala tomonning to'liq label to'plamini solishtiradi. `slo_window=\"1h\"` va `slo_window=\"5m\"` farq qilgani uchun natija bo'sh. `ignoring(slo_window)` yoki `on(slo_service)` kerak. Bu gotcha promtool test bilan ham, laboratoriya modelida ham ko'rinadi."
  - q: "Sekin oqish: 3 kun normal, keyin xato ulushi doimiy 0.2% (99.9% SLO). Qaysi alert uni topadi?"
    options:
      - "14.4x page (1h/5m): 0.2% uch kun yig'ilgach uning 1 soatlik chegarasidan oshadi"
      - "Ticket qoidasi 3d/6h, burn 1: o'rtacha xato 0.1% dan oshganda yonadi"
      - "6x page (6h/30m): burn rate 2 bo'lgani uchun 6 soat ichida chegaraga yetadi"
      - "5m > 1% alert'i: qisqa oyna sekin oqishni eng birinchi bo'lib sezadi"
    answer: 1
    explain: "Burn rate 2 (0.2% / 0.1%). Page qoidalari 14.4 va 6 dan past, shuning uchun ularni qanoatlantirmaydi: 0.2% < 1.44% va < 0.6%. 5m > 1% ham yonmaydi. Faqat burn 1 qoidasi (3 kunlik oyna) uzoq davom etgan oqimni ushlaydi va bu page emas, ticket: inson kechasi uyg'otilmaydi."
  - q: "Jamoa error budget policy'siga 'budjet tugasa, yangi funksiya release'lari to'xtatilib barqarorlik ishlariga o'tiladi' deb yozdi. Mahsulot egasi budjet tugagan kuni baribir release'ni talab qilmoqda. Policy hujjatida bunga javob qaerda bo'lishi kerak?"
    options:
      - "Hech qayerda: bunday holat har safar vaziyatga qarab og'zaki muhokama qilinadi"
      - "Dasturchi ixtiyorida: release egasi xavfni baholab, o'zi yakuniy qaror qiladi"
      - "Oldindan yozilgan eskalatsiya yo'lida: bunday kelishmovchilikni kim hal qilishi"
      - "SLO bo'limida: bunday kunda maqsad vaqtincha yumshatilib, budjet tiklanadi"
    answer: 2
    explain: "SRE Workbook policy'da budjet tugagandagi harakatlar bilan birga eskalatsiya yo'li bo'lishini tavsiya qiladi: kelishmovchilikda qaror kimniki ekani oldindan ma'lum bo'lishi kerak. SLO'ni qaror kuni yumshatish budjet g'oyasini yo'qotadi."
task:
  title: "Burn rate, budjet sarfi va multiwindow qarori"
  prompt: |
    To'rtta funksiyani yozing:

    - `burnRate(errorRatio, objective)` - xato ulushi / `(1 - objective)`. Suzuvchi nuqta xatosini `toPrecision(12)` bilan olib tashlang.
    - `budgetConsumed(burn, hours, windowDays)` - `hours` soatda budjetning qancha ulushi (0 dan 1 gacha) sarflanadi: `burn * hours / (windowDays * 24)`.
    - `hoursToExhaustion(burn, windowDays)` - to'liq budjet necha soatda tugaydi.
    - `pages(rules, ratio, objective)` - qoidalardan kamida bittasida **uzun VA qisqa** oynadagi xato ulushi `burn * (1 - objective)` dan katta bo'lsa `true`. `ratio("1h")` shu oynadagi xato ulushini beradi.

    Starter burn rate'ni noto'g'ri bo'lib hisoblaydi, budjet formulalarida oyna uzunligini hisobga olmaydi va `pages` faqat uzun oynaga qaraydi. Testlar `ops.slo.multiwindow` jadvali va `ops.slo.timeToExhaustion` bilan solishtiradi.
  lang: ts
  starter: |
    type Rule = { long: string; short: string; burn: number };

    // Burn rate = xato ulushi / budjet ulushi (1 - SLO).
    function burnRate(errorRatio: number, objective: number): number {
      // TODO
      return errorRatio / objective;
    }

    // Budjetning qancha ulushi (0..1) hours soatda sarflanadi, SLO oynasi windowDays kun.
    function budgetConsumed(burn: number, hours: number, windowDays: number): number {
      // TODO
      return burn * hours;
    }

    // Budjet necha soatda tugaydi (yangi budjet, burn o'zgarmasa).
    function hoursToExhaustion(burn: number, windowDays: number): number {
      // TODO
      return windowDays / burn;
    }

    // Multiwindow: qoidalardan kamida bittasida uzun VA qisqa oynadagi xato ulushi burn * (1 - objective) dan oshsa true.
    // ratio(oyna) - shu oynadagi xato ulushi (masalan ratio("1h")).
    function pages(rules: Rule[], ratio: (w: string) => number, objective: number): boolean {
      // TODO
      return rules.some((r) => ratio(r.long) > r.burn * (1 - objective));
    }

    const page: Rule[] = [{ long: "1h", short: "5m", burn: 14.4 }, { long: "6h", short: "30m", burn: 6 }];
    console.log("burn:", burnRate(0.0144, 0.999), "sarf (1h, 14.4x):", budgetConsumed(14.4, 1, 30));
    console.log("tugash:", hoursToExhaustion(14.4, 30), "soat");
    console.log("page:", pages(page, (w) => ({ "1h": 0.02, "5m": 0.0001, "6h": 0.001, "30m": 0.0001 })[w] ?? 0, 0.999));
  solution: |
    type Rule = { long: string; short: string; burn: number };

    // Burn rate = xato ulushi / budjet ulushi (1 - SLO).
    function burnRate(errorRatio: number, objective: number): number {
      return +(errorRatio / (1 - objective)).toPrecision(12);
    }

    // Budjetning qancha ulushi (0..1) hours soatda sarflanadi, SLO oynasi windowDays kun.
    function budgetConsumed(burn: number, hours: number, windowDays: number): number {
      return (burn * hours) / (windowDays * 24);
    }

    // Budjet necha soatda tugaydi (yangi budjet, burn o'zgarmasa).
    function hoursToExhaustion(burn: number, windowDays: number): number {
      return (windowDays * 24) / burn;
    }

    // Multiwindow: qoidalardan kamida bittasida uzun VA qisqa oynadagi xato ulushi burn * (1 - objective) dan oshsa true.
    // ratio(oyna) - shu oynadagi xato ulushi (masalan ratio("1h")).
    function pages(rules: Rule[], ratio: (w: string) => number, objective: number): boolean {
      const eb = +(1 - objective).toPrecision(12);
      return rules.some((r) => ratio(r.long) > r.burn * eb && ratio(r.short) > r.burn * eb);
    }

    const page: Rule[] = [{ long: "1h", short: "5m", burn: 14.4 }, { long: "6h", short: "30m", burn: 6 }];
    console.log("burn:", burnRate(0.0144, 0.999), "sarf (1h, 14.4x):", budgetConsumed(14.4, 1, 30));
    console.log("tugash:", hoursToExhaustion(14.4, 30), "soat");
    console.log("page:", pages(page, (w) => ({ "1h": 0.02, "5m": 0.0001, "6h": 0.001, "30m": 0.0001 })[w] ?? 0, 0.999));
  solutionNotes: |
    - Burn rate xato ulushini budjet ulushiga bo'ladi, SLO'ga emas: `0.0144 / 0.001 = 14.4`. SLO 0.999 ga bo'lish deyarli 0.0144 beradi va hech narsani anglatmaydi.
    - Sarflangan budjet = `burn * alert oynasi / SLO oynasi`. 14.4x ni 1 soat ushlab tursangiz 14.4 / 720 = 2%, shuning uchun jadvaldagi sonlar tavsiyadan olingan.
    - Faqat uzun oynaga qaragan `pages` hodisa tugagandan keyin ham yonib turadi (reset time yomon). Qisqa oyna tiklanishni ushlaydi.
    - `1 - objective` dagi suzuvchi nuqta xatosi chegara yonida noto'g'ri qaror berishi mumkin, shuning uchun yaxlitlanadi.
  checklist:
    - "Burn rate (1 - objective) ga bo'linadi va yaxlitlanadi"
    - "Budjet sarfi alert oynasining SLO oynasiga nisbati bilan hisoblanadi"
    - "Tugash vaqti oyna soatlari / burn"
    - "pages uzun VA qisqa oyna shartini tekshiradi"
---

## Muammo

`ingest-api` uchun jamoa birinchi alert'ni yozdi: `5xx ulushi > 1%, 5 daqiqa davomida` va uni page qildi. Birinchi haftada u uch marta tunda uyg'otdi: har safar 3-4 daqiqalik blip (deploy paytidagi qisqa uzilish yoki Redis'ga ulanish tebranishi), tong otguncha o'zi tiklangan. Ikkinchi oyda boshqa narsa bo'ldi: yangi `worker` versiyasi har 500 yozishdan bittasini xato bilan tugatdi, ya'ni 0.2% xato. Alert yonmadi, chunki 0.2% < 1%. Ikki haftadan keyin choraklik hisobot oyning budjeti 15 kunda yonib bo'lganini ko'rsatdi.

Bir alert ikki xato qildi: budjetga deyarli ta'sir qilmaydigan qisqa hodisaga page berdi va budjetni jim yeb borgan sekin oqimni sezmadi. Chegarani ko'tarish birinchisini kamaytiradi va ikkinchisini yomonlashtiradi, pasaytirish teskarisini beradi. Muammo chegara qiymatida emas, nimani o'lchashda: alert xato ulushiga emas, budjet qanchalik tez yonayotganiga qarashi kerak. 106-darsdagi SLO shu hisobning boshlang'ich nuqtasi.

## Asosiy g'oya

### Error budget

**Error budget** = `1 - SLO`. 99.9% SLO 30 kunda 0.1% xatoga yo'l qo'yadi, ya'ni 43 daqiqa 12 soniya to'liq uzilish yoki 12 mln so'rovdan 12 000 tasi. Budjet jamoa uchun qaror vositasi: u tugamaguncha xavf olish mumkin (tez release, tajriba, migratsiya), tugagach barqarorlikka o'tiladi. Bu dasturchi (tezlik istaydi) va SRE (barqarorlik istaydi) orasidagi bahsni umumiy raqamga aylantiradi.

Qaror oldindan yoziladi. **Error budget policy** hujjati SRE Workbook'ga ko'ra muallif va tasdiqlovchilarni, tasdiq va keyingi ko'rib chiqish sanasini, budjet tugaganda ko'riladigan harakatlarni (masalan yangi funksiya release'larini to'xtatib, ishonchlilik ishlariga o'tish) va kelishmovchilik bo'lsa kim hal qilishini ko'rsatadi. Eskalatsiya yo'li yo'q policy budjet tugagan kunning bahsida bajarilmaydi.

### Burn rate

**Burn rate** budjet qanchalik tez yonayotganini ko'rsatadi: joriy xato ulushi bo'linadi budjet ulushiga (`1 - SLO`). Burn rate 1 bo'lsa budjet aynan oyna oxirida tugaydi, 2 bo'lsa oynaning yarmida, 14.4 bo'lsa 30 kunning 1/14.4 qismida, ya'ni 2 kun 2 soatda. 99.9% SLO uchun xato ulushi 0.1% da burn 1, 1.44% da 14.4, 100% (to'liq uzilish) da 1000.

Muhim formula: **sarflangan budjet ulushi = burn rate x alert oynasi / SLO oynasi**. 14.4x ni 1 soat ushlab tursangiz `14.4 x 1h / 720h = 2%`, 6x ni 6 soat ushlasangiz `6 x 6 / 720 = 5%`, 1x ni 3 kun `1 x 72 / 720 = 10%`. Alert chegarasini "budjetning necha foizi yonganda xabar beraman" deb tanlab, burn rate'ni shundan hisoblash mumkin: `burn = budjet ulushi x SLO oynasi / alert oynasi`.

### Oltita yondashuv va multiwindow multi-burn-rate

SRE Workbook "Alerting on SLOs" bobi alert'ni bosqichma-bosqich yaxshilaydi va har bosqichning kamchiligini ko'rsatadi:

1. **Xato ulushi > SLO chegarasi** (oddiy oyna): detection tez, lekin aniqlik past: kichik blip ham page beradi.
2. **Oynani uzaytirish** (masalan 36 soat): kichik blip'larni yutadi, lekin hodisa tugagandan keyin ham alert o'sha oyna davomida yonib turadi (reset juda yomon).
3. **`for:` davomiyligi** (masalan 1 soat): detection yomon (to'liq uzilishda ham bir soat kutadi) va qisqa tiklanish taymerni nolga qaytaradi.
4. **Bitta burn rate** (masalan 36x, 1 soat): detection yaxshi, lekin 35x burn hech qachon alert bermaydi (recall past).
5. **Bir nechta burn rate** (tez oqish page, sekin oqish ticket): recall yaxshi, lekin reset uzun oynalar tufayli yomonlashadi.
6. **Multiwindow, multi-burn-rate**: har burn rate uchun uzun oyna VA qisqa oyna sharti. Bu bobning tavsiyasi.

Tavsiya etilgan sozlamalar (99.9% SLO, bobning 5-8 jadvali):

| Severity | Uzun oyna | Qisqa oyna | Burn rate | Budjet sarfi |
|---|---|---|---|---|
| page | 1 soat | 5 daqiqa | 14.4 | 2% |
| page | 6 soat | 30 daqiqa | 6 | 5% |
| ticket | 3 kun | 6 soat | 1 | 10% |

Qisqa oyna uzun oynaning 1/12 qismi qilib olinadi. Alert sharti: **ikkala** oynadagi xato ulushi `burn x (1 - SLO)` dan katta. Uzun oyna hodisaning budjetga ahamiyatini ushlaydi (qisqa blip 1 soatlik o'rtachani chegaradan oshira olmaydi), qisqa oyna esa hodisa tugagach alert tez o'chishini ta'minlaydi (uzun oyna hali yuqori turadi, qisqasi allaqachon tushgan). Bobdagi baho: 15% xato oqimida page 5 daqiqa atrofida keladi, xatolar tugagach qisqa oyna 5 daqiqa atrofida, uzun oyna esa 60 daqiqa atrofida tozalanadi.

## Chuqurroq: formulalar, detection va reset

**Detection vaqti.** Uzun oyna `W` va burn `B` bilan page, xato ulushi `e` bo'lsa, alert oyna o'rtachasi `B x (1 - SLO)` dan oshganda yonadi, ya'ni `W x B x (1 - SLO) / e` atrofidagi vaqt o'tgach. 99.9% SLO, e = 5% va 1 soatlik oyna uchun 14.4 x 0.001 / 0.05 x 60 daqiqa = 17.3 daqiqa. Xato ulushi qancha katta bo'lsa detection shuncha tez; burn chegarasidan past oqim bu qoidada hech qachon yonmaydi, uni keyingi qoida (6x, keyin ticket 1x) ushlaydi.

**Reset vaqti.** Hodisa tugagach uzun oyna hali yuqori, qisqa oyna esa o'z uzunligi atrofidagi vaqtdan keyin tushadi. Shuning uchun reset qisqa oyna bilan belgilanadi (1h/5m qoidasi uchun bir necha daqiqa) va faqat uzun oynali alert'dagidek (modelda 42 daqiqa) emas.

**Burn rate va severity.** Page uchun burn katta (14.4, 6): inson darhol aralashishi kerak, aks holda budjet kunlar ichida tugaydi. Ticket uchun burn 1 va undan past: budjet oyna oxirigacha yetadi yoki yetmaydi, lekin sur'at o'zgarmasa tugaydi. Page kechasi uyg'otadi, ticket ish vaqtida ko'riladi. Bu 108-dagi alert fatigue masalasining asosi: faqat tez yonadigan budjet page bo'ladi.

**Prometheus implementatsiyasi.** Har oyna uchun xato ulushini recording rule bilan hisoblang (`slo:sli_error:ratio_rate5m`, `...ratio_rate1h`, `...`), alert'lar shu seriyalarni ishlatadi. Bunda ikkita nozik joy bor:

- Recording rule'lar oyna label'iga ega (`slo_window="1h"`). `and` va boshqa vektor operatorlari default holda ikkala tomonning **to'liq** label to'plamini solishtiradi, shuning uchun `ratio_rate1h and ratio_rate5m` hech qachon juft topmaydi. `and ignoring(slo_window)` (yoki `on(slo_service)`) shart.
- Alert natijasida label'lar chap tomondan olinadi: `slo_window="1h"` yoki `"6h"` alert'da qoladi va qaysi qoida yonganini ko'rsatadi.

**Past trafik.** Kam so'rovli servisda bitta xato oynadagi ulushni sakratadi: kechasi daqiqada 1 so'rov bo'lsa, bitta 500 bu 100% xato. Burn rate alert'lari past trafikda shovqinli yoki ko'r bo'ladi. Yechim: past trafikli servis uchun uzun oynalar yoki sintetik trafik (probe).

## Misol: burn rate, detection va reset

Avval burn rate jadvali: har xato ulushi qancha burn beradi va budjet qachon tugaydi (99.9%, 30 kun). Keyin Workbook jadvali (`ops.slo.multiwindow`) har qoida uchun mos xato ulushi va tugash vaqti bilan.

```ops run
const obj = 0.999;
const rows = [0.0005, 0.001, 0.002, 0.006, 0.0144, 0.05, 1].map((e) => {
  const b = ops.slo.burnRate(e, obj);
  return { "xato ulushi": `${e * 100}%`, "burn rate": b, "budjet tugaydi": ops.dur(ops.slo.timeToExhaustion(b, "30d")) };
});
ops.table(rows);
ops.table(ops.slo.multiwindow("30d").map((r) => ({
  qoida: r.name, severity: r.severity, "uzun/qisqa": `${r.long}/${r.short}`, burn: r.burn,
  "xato ulushi": `${+(r.burn * 0.1).toFixed(2)}%`,
  "budjet tugashi": ops.dur(ops.slo.timeToExhaustion(r.burn, "30d")),
})));
```

```text
 xato ulushi | burn rate | budjet tugaydi
-------------+-----------+----------------
 0.05%       | 0.5       | 60d
 0.1%        | 1         | 30d
 0.2%        | 2         | 15d
 0.6%        | 6         | 5d
 1.44%       | 14.4      | 2d2h
 5%          | 50        | 14h24m
 100%        | 1000      | 43m12s
 qoida           | severity | uzun/qisqa | burn | xato ulushi | budjet tugashi
-----------------+----------+------------+------+-------------+----------------
 2% budjet / 1h  | page     | 1h/5m      | 14.4 | 1.44%       | 2d2h
 5% budjet / 6h  | page     | 6h/30m     | 6    | 0.6%        | 5d
 10% budjet / 3d | ticket   | 3d/6h      | 1    | 0.1%        | 30d
```

Birinchi jadval: 0.1% xato burn 1, ya'ni budjet aynan 30 kunda tugaydi; 0.2% da 15 kunda; to'liq uzilishda 43 daqiqa 12 soniya (SLO budjetining o'zi). 0.2% oqimi (yuqoridagi muammo) hech qanday "xato ulushi" chegarasiga yaqin emas, lekin budjetni yarim oyda yeydi. Ikkinchi jadval: page qoidalari 1.44% va 0.6% xato ulushida yonadi, ticket 0.1% da. 14.4 va 6 burn'lar aynan 2% va 5% budjet sarfiga mos: bu raqamlar o'ylab topilmagan, formuladan chiqadi.

Endi ikki simulyatsiya bir blokda. Birinchisi: 10:00 dan 12:00 gacha 5% xato (burn 50), keyin tiklanadi. Uchta qoida solishtiriladi: 5 daqiqa > 1% (oddiy chegara), faqat 1 soatlik oyna va tavsiya etilgan 1h/5m. Ikkinchisi: 6 daqiqalik blip, 3% xato.

```ops run
const naive = { long: "5m", short: "5m", burn: 10, severity: "page", name: "5m xato > 1%", test: (q: any) => q("5m") > 0.01 };
const single = { long: "1h", short: "1h", burn: 14.4, severity: "page", name: "faqat 1h, 14.4x", test: (q: any) => q("1h") > 14.4 * 0.001 };
const [mw1, mw2] = ops.slo.multiwindow();
const opts = { objective: 0.999, window: "30d", duration: "1d", rps: 100 };
console.log("[2 soatlik hodisa, 5% xato]");
ops.slo.simulate({ ...opts, errorRatio: (m: number) => (m >= 600 && m < 720 ? 0.05 : 0.0002), alerts: [naive, single, mw1] }).print();
console.log("[6 daqiqalik blip, 3% xato]");
ops.slo.simulate({ ...opts, errorRatio: (m: number) => (m >= 600 && m < 606 ? 0.03 : 0.0002), alerts: [naive, mw1, mw2] }).print();
```

```text
[2 soatlik hodisa, 5% xato]
SLO 99.9% / 30d, simulyatsiya 1d (1440 qadam x 1m); incident (burn > 1): 600..720 daq; budjet sarfi: 14.5%
 rule            | severity | windows | burn | threshold | fired | first fire (min) | detection (min) | reset (min) | budget@detect
-----------------+----------+---------+------+-----------+-------+------------------+-----------------+-------------+---------------
 5m xato > 1%    | page     | 5m/5m   | 10   | 1%        | ha    | 600              | 0               | 4           | 0.4%
 faqat 1h, 14.4x | page     | 1h/1h   | 14.4 | 1.44%     | ha    | 617              | 17              | 42          | 2.4%
 2% budjet / 1h  | page     | 1h/5m   | 14.4 | 1.44%     | ha    | 617              | 17              | 3           | 2.4%
[6 daqiqalik blip, 3% xato]
SLO 99.9% / 30d, simulyatsiya 1d (1440 qadam x 1m); incident (burn > 1): 600..606 daq; budjet sarfi: 1.1%
 rule           | severity | windows | burn | threshold | fired | first fire (min) | detection (min) | reset (min) | budget@detect
----------------+----------+---------+------+-----------+-------+------------------+-----------------+-------------+---------------
 5m xato > 1%   | page     | 5m/5m   | 10   | 1%        | ha    | 601              | 1               | 3           | 0.4%
 2% budjet / 1h | page     | 1h/5m   | 14.4 | 1.44%     | yo'q  | -                | -               | -           | -
 5% budjet / 6h | page     | 6h/30m  | 6    | 0.6%      | yo'q  | -                | -               | -           | -
```

Birinchi simulyatsiya (budjetning 14.5% i yondi): oddiy chegara hodisa boshlanishi bilan (0 daqiqa) yonadi va 4 daqiqada o'chadi, tez. Faqat 1 soatlik oyna 17 daqiqada yonadi va hodisa tugagandan keyin 42 daqiqa yonib turadi. 1h/5m birikmasi ham 17 daqiqada yonadi (detection uzun oyna bilan belgilanadi), lekin 3 daqiqada o'chadi: qisqa oyna reset'ni yaxshiladi, detection'ni yomonlashtirmadi. Ikkinchi simulyatsiya (budjetning atigi 1.1% i): 5 daqiqalik chegara yonadi va inson uyg'otiladi, tavsiya etilgan qoidalarning ikkalasi jim. Budjet sarfi 1.1% bo'lganda page'ga ehtiyoj yo'q: bu aynan shu qoidalarning ishlash mantig'i. Oddiy chegara detection'da tezroq, lekin precision'da yutqazadi: har blip uchun uyg'otadi.

Endi sekin oqish: 3 kun normal, keyin doimiy 0.2% xato.

```ops run
// Sekin oqish: 3 kun normal, keyin doimiy 0.2% xato (burn 2); budjet 15 kunda tugaydi
const slow = (m: number) => (m < 3 * 1440 ? 0.0002 : 0.002);
const [mw1, mw2, mw3] = ops.slo.multiwindow();
const naive = { long: "5m", short: "5m", burn: 10, severity: "page", name: "5m xato > 1%", test: (q: any) => q("5m") > 0.01 };
const sim = ops.slo.simulate({ objective: 0.999, window: "30d", duration: "8d", step: "5m", errorRatio: slow, rps: 100, alerts: [naive, mw1, mw2, mw3] });
sim.print();
const r = sim.rules[3];
console.log(`ticket incident boshidan ${ops.dur(r.detectionMin! * 60)} keyin, budjetning ${(r.budgetAtDetection! * 100).toFixed(1)}% i sarflanganda`);
```

```text
SLO 99.9% / 30d, simulyatsiya 8d (2304 qadam x 5m); incident (burn > 1): 4320..11520 daq; budjet sarfi: 35.3%
 rule            | severity | windows | burn | threshold | fired | first fire (min) | detection (min) | reset (min) | budget@detect
-----------------+----------+---------+------+-----------+-------+------------------+-----------------+-------------+---------------
 5m xato > 1%    | page     | 5m/5m   | 10   | 1%        | yo'q  | -                | -               | -           | -
 2% budjet / 1h  | page     | 1h/5m   | 14.4 | 1.44%     | yo'q  | -                | -               | -           | -
 5% budjet / 6h  | page     | 6h/30m  | 6    | 0.6%      | yo'q  | -                | -               | -           | -
 10% budjet / 3d | ticket   | 3d/6h   | 1    | 0.1%      | ha    | 6240             | 1920            | 0           | 10.9%
ticket incident boshidan 1d8h keyin, budjetning 10.9% i sarflanganda
```

Uchta page qoidasi 8 kun davomida bir marta ham yonmadi: 0.2% ularning chegaralaridan past. Ticket qoidasi (3d/6h, burn 1) 1 kun 8 soatdan keyin yondi, budjetning 10.9% i sarflanganda. Bu aynan Workbook'ning "10% budjet" tanlovi: jamoa budjet tugashidan ancha oldin ticket oladi va ish vaqtida tuzatadi. Ticket kechasi uyg'otmaydi, page esa.

### Prometheus qoidalari: `and` va label'lar

`ops.slo.rules` recording rule'lar va alert YAML'ini hosil qiladi. Alert qismini qo'lda yozamiz, chunki bu yerda yuqoridagi `and` tuzog'i bor: ikkita variantni (oddiy `and` va `and ignoring(slo_window)`) bir xil ma'lumotda sinaymiz. Model 14 soatlik trafik hosil qiladi: 8 soatdan 10 soatgacha 5% xato.

```ops run
const db = new ops.prom.TSDB();
const inc = (t: number) => (t >= 28800 && t < 36000 ? 0.05 : 0.0002);
const END = 14 * 3600;
db.add("http_requests_total", { job: "ingest-api", code: "200" }, ops.prom.gen.counter({ start: 0, end: END, step: 15, seed: 1, rate: (t) => 100 * (1 - inc(t)) }));
db.add("http_requests_total", { job: "ingest-api", code: "500" }, ops.prom.gen.counter({ start: 0, end: END, step: 15, seed: 2, rate: (t) => 100 * inc(t) }));
const gen = ops.slo.rules({ service: "ingest-api", objective: 0.999, sli: {
  errors: 'sum(rate(http_requests_total{job="ingest-api",code=~"5.."}[$window]))',
  total: 'sum(rate(http_requests_total{job="ingest-api"}[$window]))' } });
const rec = gen.slice(0, gen.indexOf("  - name: slo-ingest-api-alerts")); // recording rule'lar
const alertYaml = (join: string) => `  - name: slo-ingest-api-alerts
    rules:
      - alert: IngestApiErrorBudgetBurn
        expr: |
          (slo:sli_error:ratio_rate1h > (14.4 * 0.001) ${join} slo:sli_error:ratio_rate5m > (14.4 * 0.001))
          or
          (slo:sli_error:ratio_rate6h > (6 * 0.001) ${join} slo:sli_error:ratio_rate30m > (6 * 0.001))
        labels:
          severity: page
`;
for (const join of ["and", "and ignoring(slo_window)"]) {
  const res = ops.prom.evaluateRules(db, ops.prom.rules(rec + alertYaml(join)), { start: 0, end: END, step: 60 });
  const fired = res.timeline.filter((e: any) => e.state === "firing");
  console.log(`${join}: ${fired.length} ta firing`);
  for (const e of fired) console.log(`  incident boshlanganidan ${ops.dur(e.at - 28800)} keyin: slo_window=${e.labels.slo_window}`);
}
```

```text
and: 0 ta firing
and ignoring(slo_window): 2 ta firing
  incident boshlanganidan 18m keyin: slo_window=1h
  incident boshlanganidan 43m keyin: slo_window=6h
```

Oddiy `and` bilan 14 soatda bir marta ham alert yonmadi, garchi 5% xato (burn 50) ikki soat davom etgan. `and ignoring(slo_window)` bilan alert 18 daqiqada (1h/5m qoidasi) va 43 daqiqada (6h/30m qoidasi) yondi; yonish momentidagi `slo_window` qaysi qoida ishlaganini ko'rsatadi. Bu laboratoriya modeli; endi aynan shu xatti-harakatni haqiqiy `promtool` (Prometheus 3.8.1) bilan tekshiramiz.

### Real promtool 3.8.1

Rule fayli qisqartirilgan: ikkita recording rule (5m va 1h) va bitta alert. Birinchi variantda `and`, ikkinchisida `and ignoring(slo_window)`.

```yaml
groups:
  - name: slo-ingest-api
    rules:
      - record: slo:sli_error:ratio_rate5m
        expr: sum(rate(http_requests_total{job="ingest-api",code=~"5.."}[5m])) / sum(rate(http_requests_total{job="ingest-api"}[5m]))
        labels: { slo_window: 5m }
      - record: slo:sli_error:ratio_rate1h
        expr: sum(rate(http_requests_total{job="ingest-api",code=~"5.."}[1h])) / sum(rate(http_requests_total{job="ingest-api"}[1h]))
        labels: { slo_window: 1h }
      - alert: IngestApiErrorBudgetBurn
        expr: slo:sli_error:ratio_rate1h > (14.4 * 0.001) and slo:sli_error:ratio_rate5m > (14.4 * 0.001)
        labels: { severity: page }
```

Unit test: 100 so'rov/soniya, shundan 5 tasi xato (5%), 120 daqiqa; 70-daqiqada alert yonishi kutiladi.

```yaml
rule_files: [slo-bad.yml]
evaluation_interval: 1m
tests:
  - interval: 1m
    input_series:
      - series: 'http_requests_total{job="ingest-api",code="200"}'
        values: '0+5700x120'
      - series: 'http_requests_total{job="ingest-api",code="500"}'
        values: '0+300x120'
    alert_rule_test:
      - eval_time: 70m
        alertname: IngestApiErrorBudgetBurn
        exp_alerts:
          - exp_labels: { severity: page, slo_window: 1h }
```

```bash
docker run --rm -v /tmp/l107:/w -w /w --entrypoint promtool mirror.gcr.io/prom/prometheus:v3.8.1 check rules slo-bad.yml
docker run --rm -v /tmp/l107:/w -w /w --entrypoint promtool mirror.gcr.io/prom/prometheus:v3.8.1 test rules t-bad.yml
# slo-bad.yml dagi "and" ni "and ignoring(slo_window)" ga almashtirib slo-good.yml va t-good.yml bilan takrorlang
docker run --rm -v /tmp/l107:/w -w /w --entrypoint promtool mirror.gcr.io/prom/prometheus:v3.8.1 test rules t-good.yml
```

```text
Checking slo-bad.yml
  SUCCESS: 3 rules found

  FAILED:
    alertname: IngestApiErrorBudgetBurn, time: 1h10m, 
        exp:[
            0:
              Labels:{alertname="IngestApiErrorBudgetBurn", severity="page", slo_window="1h"}
              Annotations:{}
            ], 
        got:[]

  SUCCESS
```

`check rules` ikkala variantni ham qabul qiladi: sintaksis to'g'ri, xato mantiqda. Faqat unit test farqni ko'rsatadi: `and` bilan alert 70-daqiqada ham yonmaydi (`got:[]`), `and ignoring(slo_window)` bilan test o'tadi. Shuning uchun SLO alert'larini `promtool test rules` bilan sinash shart: `check rules` bu xatoni ushlamaydi.

### Mashq: burn rate va multiwindow qarori

Burn rate va sarflangan budjet formulalarini, budjet tugash vaqtini va multiwindow qarorini o'zingiz yozing. Starter burn rate'ni noto'g'ri formula bilan hisoblaydi va `pages` qisqa oynani e'tiborsiz qoldiradi.

```ops run
type Rule = { long: string; short: string; burn: number };

// Burn rate = xato ulushi / budjet ulushi (1 - SLO).
function burnRate(errorRatio: number, objective: number): number {
  // TODO
  return errorRatio / objective;
}

// Budjetning qancha ulushi (0..1) hours soatda sarflanadi, SLO oynasi windowDays kun.
function budgetConsumed(burn: number, hours: number, windowDays: number): number {
  // TODO
  return burn * hours;
}

// Budjet necha soatda tugaydi (yangi budjet, burn o'zgarmasa).
function hoursToExhaustion(burn: number, windowDays: number): number {
  // TODO
  return windowDays / burn;
}

// Multiwindow: qoidalardan kamida bittasida uzun VA qisqa oynadagi xato ulushi burn * (1 - objective) dan oshsa true.
// ratio(oyna) - shu oynadagi xato ulushi (masalan ratio("1h")).
function pages(rules: Rule[], ratio: (w: string) => number, objective: number): boolean {
  // TODO
  return rules.some((r) => ratio(r.long) > r.burn * (1 - objective));
}

const page: Rule[] = [{ long: "1h", short: "5m", burn: 14.4 }, { long: "6h", short: "30m", burn: 6 }];
console.log("burn:", burnRate(0.0144, 0.999), "sarf (1h, 14.4x):", budgetConsumed(14.4, 1, 30));
console.log("tugash:", hoursToExhaustion(14.4, 30), "soat");
console.log("page:", pages(page, (w) => ({ "1h": 0.02, "5m": 0.0001, "6h": 0.001, "30m": 0.0001 })[w] ?? 0, 0.999));
```

```ops test
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const pageRules: Rule[] = ops.slo.multiwindow("30d").filter((r) => r.severity === "page").map((r) => ({ long: String(r.long), short: String(r.short), burn: r.burn }));
const at = (m: Record<string, number>) => (w: string) => m[w] ?? 0;
check("burn rate: 1.44% xato, 99.9% SLO -> 14.4", () => near(burnRate(0.0144, 0.999), 14.4));
check("burn rate boshqa SLO: 0.2% xato, 99.95% -> 4", () => near(burnRate(0.002, 0.9995), 4));
check("14.4x 1 soatda budjetning 2% i (30 kunlik oyna)", () => near(budgetConsumed(14.4, 1, 30), 0.02) && near(budgetConsumed(6, 6, 30), 0.05) && near(budgetConsumed(1, 72, 30), 0.1));
check("budjet tugash vaqti ops.slo.timeToExhaustion bilan bir xil", () => near(hoursToExhaustion(14.4, 30), ops.slo.timeToExhaustion(14.4, "30d") / 3600) && near(hoursToExhaustion(2, 7), 84));
check("uzun ham, qisqa ham yuqori bo'lsa page", () => pages(pageRules, at({ "1h": 0.02, "5m": 0.03 }), 0.999) === true);
check("qisqa oyna tiklangan bo'lsa page yo'q (reset)", () => pages(pageRules, at({ "1h": 0.02, "5m": 0.0001, "6h": 0.001, "30m": 0.0001 }), 0.999) === false);
check("boshqa SLO: 99.95% da chegara 14.4 x 0.0005 = 0.72%", () => pages(pageRules, at({ "1h": 0.01, "5m": 0.01 }), 0.9995) === true && pages(pageRules, at({ "1h": 0.006, "5m": 0.006 }), 0.9995) === false);
```

## Qachon qo'llamaslik kerak

- **Kam trafikli servis.** Daqiqada bir necha so'rovli servisda bitta xato oynadagi ulushni keskin o'zgartiradi. Burn rate alert'lari shovqinli yoki ko'r bo'ladi. Sintetik probe trafik qo'shing yoki oynalarni uzaytiring.
- **Yangi servis, tarix yo'q.** Birinchi hafta SLI'ning o'zi barqaror emas. Budjet alert'larini SLO'ni bir necha hafta kuzatib, real trafik bilan tekshirgandan keyin yoqing.
- **Budjetni jazo qilmang.** Budjet tugagani uchun jamoani ayblash policy'ni yashirin kurashga aylantiradi. Policy qarorni oldindan beradi, ayb qidirmaydi.
- **Hamma alert'ni budjetga bog'lamang.** Disk to'lib borayapti yoki sertifikat 3 kundan keyin tugaydi kabi xavflar SLI'da ko'rinmaydi, lekin hal qilishni talab qiladi. Ular alohida (sabab yoki xavf haqida) alert bo'ladi, odatda ticket sifatida (108-dars).
- **Burn rate raqamlarini ko'r-ko'rona ko'chirmang.** 14.4 / 6 / 1 jadvali 99.9% va 30 kun uchun tanlangan. Boshqa SLO oynasi uchun burn'ni `ops.slo.multiwindow(window)` yoki formuladan qayta hisoblang, chunki sarflangan budjet ulushi SLO oynasiga bog'liq.

## Production'da

- Har servis uchun SLI'ni recording rule bilan bir necha oynada hisoblang (5m, 30m, 1h, 6h, 3d) va alert'larni shu qoidalar ustiga yozing. Qimmat `rate[3d]` so'rovlarini har evaluation'da qayta ishlamang.
- Alert qoidalarini `promtool check rules` va `promtool test rules` bilan CI'da tekshiring. Test hodisa (uzun va qisqa oyna yuqori) va blip (faqat qisqa yuqori) holatlarini qamrab olsin.
- Budjet holatini dashboard'da ko'rsating: oyna davomida qolgan budjet foizi va hozirgi burn rate (100-dars). Jamoa qarorlari shu raqamga tayanadi.
- Page alert'iga runbook havolasi, ticket'ga budjet sarfi foizini yozing: alert matnida "burn 14.4x, 2% budjet yondi" kabi ma'lumot bo'lsin.
- Budjet policy hujjatini yozing va tasdiqlang: budjet tugaganda nima to'xtatiladi, kim istisno bera oladi, kelishmovchilikni kim hal qiladi.
- Chorakda bir marta burn rate qoidalari qancha page va ticket bergani, nechtasi haqiqiy hodisa bo'lgani va nechta budjet siljishi sezilmay qolgani (alert'siz yonib ketgan budjet) bo'yicha ko'rib chiqing.

## Xulosa

- Error budget = `1 - SLO` jamoa uchun qaror vositasi; budjet policy'si tugagandagi harakatlar va eskalatsiya yo'lini oldindan yozadi.
- Burn rate = xato ulushi / `(1 - SLO)`; 1 bo'lsa budjet oyna oxirida tugaydi. Sarflangan ulush = burn x alert oynasi / SLO oynasi.
- Mutlaq xato chegarasi blip uchun uyg'otadi va sekin oqishni o'tkazib yuboradi; multiwindow multi-burn-rate (14.4 / 6 / 1; 1h/5m, 6h/30m, 3d/6h) budjet sarfiga bog'langan.
- Uzun oyna detection va ahamiyatni, qisqa oyna reset vaqtini belgilaydi; sekin oqishni ticket ushlaydi, page emas.
- Prometheus'da oyna label'li recording rule'lar uchun `and ignoring(slo_window)` shart; aks holda alert hech qachon yonmaydi. `promtool test rules` bu xatoni ushlaydi, `check rules` esa yo'q.
