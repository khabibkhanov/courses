---
n: 34
slug: base-rate
title: "Base rate: precision, recall va nega 99% aniqlik yetmaydi"
summary: "Hujum kam uchraydigan hodisa bo'lgani uchun juda yaxshi detector ham asosan yolg'on alert berishi mumkin. Confusion matrix, precision, recall va FPR, Bayes hisobi, Axelsson (2000) xulosasi, kunlik alert soni va tahlilchi sig'imi. Laboratoriyada shovqin hajmi o'sganda precision qanday tushishi o'lchanadi."
duration: 55
sources:
  - id: axelsson-base-rate
    note: "Base-rate fallacy intrusion detection'ga qo'llanishi, faraziy o'rnatma hisobi va false alarm rate xulosasi"
  - id: nist-gloss-fp
    note: "False positive atamasining NIST nashrlaridagi ta'riflari"
quiz:
  - q: "Precision nimani bildiradi?"
    options:
      - "Hujumlarning qancha qismi ushlandi"
      - "Berilgan alertlarning qancha qismi haqiqatan hujum"
      - "Zararsiz hodisalarning qancha qismi alert berdi"
      - "Barcha javoblarning qancha qismi to'g'ri"
    answer: 1
    explain: "Precision = TP / (TP + FP). Hujumlarning ushlangan ulushi recall, zararsizlarning alert bergan ulushi FPR."
  - q: "Hech qachon alert bermaydigan detector: 1 000 000 hodisadan 100 tasi hujum. Uning accuracy'si qancha?"
    options:
      - "0.00%"
      - "50.00%"
      - "99.00%"
      - "99.99%"
    answer: 3
    explain: "999 900 hodisada to'g'ri javob. Accuracy kam uchraydigan hodisa uchun deyarli hech narsa demaydi."
  - q: "Precision juda past, asosiy sabab hujumlarning kamligi. Qaysi o'zgarish eng katta ta'sir qiladi?"
    options:
      - "Zararsiz hodisalardagi false positive rate'ni bir tartibga kamaytirish"
      - "Recall'ni 99% dan 100% ga chiqarib, o'tib ketayotgan hujumlarni yopish"
      - "Loglarni uzoqroq saqlab, hisobga kiradigan hodisalar sonini oshirish"
      - "Alertlarni daraja bo'yicha saralab, muhimlarini navbat tepasiga chiqarish"
    answer: 0
    explain: "Zararsiz hodisalar ulkan bo'lgani uchun FP soni FPR ga to'g'ri proporsional. Recall'ni 1% oshirish TP sonini deyarli o'zgartirmaydi."
  - q: "Laboratoriyada bitta xato parol qoidasining precision'i 1 kunda 0.952, 30 kunda 0.517 bo'ldi. Nega?"
    options:
      - "30 kunlik o'lchovda qoida matni yoki chegarasi o'zgarib, u kengroq bo'lib qolgan"
      - "30 kun ichida hujum kuchaygan va yangi urinishlar FP deb hisoblangan"
      - "Hujum hodisalari o'shaligicha qolgan, zararsiz xatolar esa vaqt o'tishi bilan ko'payib borgan"
      - "Uzun davrda recall tushgan, precision esa recall bilan birga pasayib boradi"
    answer: 2
    explain: "O'lchovda hujum bitta va o'zgarmas. Zararsiz trafik ko'paygan sari FP to'planadi, ya'ni base rate tushadi."
  - q: "Kuniga 300 alert, har biriga 8 daqiqa, tahlilchi smenada sof 6 soat ishlaydi. Kamida nechta tahlilchi-smena kerak?"
    options:
      - "3"
      - "7"
      - "40"
      - "1"
    answer: 1
    explain: "300 * 8 = 2400 daqiqa; 2400 / 360 = 6.67, yuqoriga yaxlitlanadi: 7."
  - q: "Correlation qoidasining precision'i 1, recall'i 0.726. Bu nimani anglatadi?"
    options:
      - "Qoida mukammal: precision 1 bo'lsa, recall faqat ikkinchi darajali yordamchi son"
      - "Alertlarning 27% i yolg'on bo'lib, ularni tahlilchi qo'lda yopishi kerak"
      - "Zararsiz hodisalarning 27% i alertga kirib, navbatni keraksiz to'ldirgan"
      - "Alertlar to'g'ri, lekin yomon hodisalarning bir qismi alertga kirmagan"
    answer: 3
    explain: "Precision 1 jim qolgan hujum haqida hech narsa demaydi. Ikkala ko'rsatkich birga o'qiladi."
task:
  title: "Alert yuklamasini hisoblash"
  prompt: |
    `hisob(o)` funksiyasini yozing. Kirish: `tpr`, `fpr`, `prevalence`, `events` (kunlik hodisalar), `daqiqa` (bitta alertga vaqt), `smena` (bitta tahlilchining smenadagi sof daqiqalari). Chiqish: `alerts` (kunlik alert soni), `precision`, `tahlilchi` (kerakli tahlilchi-smenalar, yuqoriga yaxlitlangan).

    Alert bo'lmasa precision 0, tahlilchi 0. Starter keng tarqalgan xatoni qiladi: precision o'rniga tpr ni qaytaradi va zararsiz hodisalardagi alertlarni unutadi.
  lang: ts
  starter: |
    type Kirish = { tpr: number; fpr: number; prevalence: number; events: number; daqiqa: number; smena: number };
    function hisob(o: Kirish) {
      const alerts = o.events * o.prevalence * o.tpr; // TODO: yolg'on alertlar qani?
      return { alerts, precision: o.tpr, tahlilchi: Math.ceil((alerts * o.daqiqa) / o.smena) };
    }

    console.log(hisob({ tpr: 0.99, fpr: 0.01, prevalence: 0.0001, events: 100000, daqiqa: 8, smena: 360 }));
  solution: |
    type Kirish = { tpr: number; fpr: number; prevalence: number; events: number; daqiqa: number; smena: number };
    function hisob(o: Kirish) {
      const yomon = o.events * o.prevalence;
      const tp = yomon * o.tpr;
      const fp = (o.events - yomon) * o.fpr;
      const alerts = tp + fp;
      return { alerts, precision: alerts ? tp / alerts : 0, tahlilchi: Math.ceil((alerts * o.daqiqa) / o.smena) };
    }

    console.log(hisob({ tpr: 0.99, fpr: 0.01, prevalence: 0.0001, events: 100000, daqiqa: 8, smena: 360 }));
  solutionNotes: |
    - `yomon` va zararsiz hodisalar alohida: tpr faqat birinchisiga, fpr faqat ikkinchisiga qo'llanadi.
    - Precision TP ning barcha alertlarga nisbati; u tpr dan butunlay boshqa son.
    - Alert sonini nolga bo'lishdan oldin tekshirish kerak.
  checklist:
    - "tpr va fpr turli to'plamlarga qo'llanganmi?"
    - "Precision maxraji TP + FP mi?"
    - "Tahlilchi soni yuqoriga yaxlitlanganmi?"
    - "Alert yo'q holat xatosiz ishlaydimi?"
---

## Muammo

Avtopark MChJ'ga yangi aniqlash vositasi taklif qilinyapti. Sotuvchi "99% aniqlik" deydi. Direktor mamnun, tahlilchi D. Rahimov esa so'raydi: nimaning 99% i? Hujumlarning 99% i ushlanadimi, alertlarning 99% i to'g'rimi yoki barcha hodisalarning 99% iga to'g'ri javob beriladimi?

Bu uch savolning javobi juda uzoq sonlar bo'lishi mumkin. Vosita hujumlarning 99% ini ushlashi va shu bilan birga alertlarining 99% i yolg'on bo'lishi mumkin. Bu ziddiyat emas, arifmetika: hujum kam uchraydi, zararsiz hodisalar esa ko'p. Ushbu dars shu arifmetikani qo'lda hisoblashni o'rgatadi, chunki qoida yozish, chegara tanlash va jamoa hajmini rejalash shunga tayanadi (7-dars metrikalari).

## Asosiy g'oya

Har hodisa uchun ikki fakt bor: u haqiqatan yomonmi va detector alert berdimi. To'rt kombinatsiya **confusion matrix** hosil qiladi:

| | alert berildi | alert yo'q |
|---|---|---|
| hujum | TP (true positive) | FN (false negative) |
| zararsiz | FP (false positive) | TN (true negative) |

Shundan asosiy ko'rsatkichlar chiqadi:

- **Recall** (TPR, detection rate) = TP / (TP + FN): hujumlarning qancha qismi ushlandi.
- **FPR** (false positive rate) = FP / (FP + TN): zararsiz hodisalarning qancha qismi alert berdi.
- **Precision** = TP / (TP + FP): alertlarning qancha qismi haqiqiy. Tahlilchi aynan shuni his qiladi.
- **Accuracy** = (TP + TN) / jami: barcha javoblarning to'g'ri ulushi.

**Base rate** (prevalence) - baholanayotgan hodisalar ichida hujumning ulushi. TPR va FPR detectorning xossasi deb o'lchansa, precision detectorga ham, base rate'ga ham bog'liq. Bir xil qoida bir muhitda yaxshi, boshqasida foydasiz bo'lishi shundan. Buni e'tiborsiz qoldirib, TPR ni precision o'rniga qo'yish **base-rate fallacy** deyiladi.

```mermaid
flowchart LR
  E[Barcha hodisalar] --> H[Hujum: juda kam]
  E --> Z[Zararsiz: juda ko'p]
  H -->|TPR| TP[TP]
  Z -->|FPR| FP[FP]
  TP --> A[Alert navbati]
  FP --> A
```

## Chuqurroq: Bayes hisobi

Bir million hodisa, shulardan 100 tasi hujum (base rate 0.0001). Detector: TPR 99%, FPR 1%. Laboratoriyada `soc.detect.bayes` shu to'rt sonni hisoblaydi:

```soc run
const jim = 999900 / 1000000;
console.log(`hech qachon alert bermaydigan detector accuracy: ${(jim * 100).toFixed(2)}%`);
for (const fpr of [0.01, 0.001, 0.0001, 0.00001]) {
  const r = soc.detect.bayes({ tpr: 0.99, fpr, prevalence: 0.0001, events: 1000000 });
  const acc = (r.tp + r.tn) / 1000000;
  console.log(`fpr ${String(fpr).padEnd(7)} TP ${r.tp}  FP ${Math.round(r.fp)}  precision ${(r.precision * 100).toFixed(1)}%  accuracy ${(acc * 100).toFixed(3)}%`);
}
console.log("precision 50% uchun eng katta FPR:", soc.detect.maxFpr({ precision: 0.5, tpr: 0.99, prevalence: 0.0001 }).toFixed(6));
```

```text
hech qachon alert bermaydigan detector accuracy: 99.99%
fpr 0.01    TP 99  FP 9999  precision 1.0%  accuracy 99.000%
fpr 0.001   TP 99  FP 1000  precision 9.0%  accuracy 99.900%
fpr 0.0001  TP 99  FP 100  precision 49.8%  accuracy 99.990%
fpr 0.00001 TP 99  FP 10  precision 90.8%  accuracy 99.999%
precision 50% uchun eng katta FPR: 0.000099
```

Birinchi satrlarga qarang. FPR 1% bo'lganda 99 ta to'g'ri alertga qariyb 10 000 ta yolg'on alert to'g'ri keladi va precision 1% atrofida. Accuracy esa 99% - hech narsa qilmaydigan detectornikidan past, lekin ikkalasi ham "99%" ko'rinishida. Accuracy kam uchraydigan hodisa uchun yaroqsiz o'lchov.

Precision'ni 50% ga yetkazish uchun FPR o'n mingdan bir atrofigacha tushishi kerak. Formula oddiy: ruxsat etiladigan `FPR = TPR * p * (1 - P) / (P * (1 - p))`, bu yerda `p` - base rate, `P` - istalgan precision. `P` 50% va TPR 1 ga yaqin bo'lsa, chegara `p` ning o'ziga teng atrofida: FPR base rate'dan oshmasligi kerak.

Recall'ni oshirishga urinish esa bu yerda kam yordam beradi. TPR 99% dan 100% ga chiqsa, TP 99 dan 100 ga o'tadi, 9999 ta FP joyida qoladi.

## Chuqurroq: Axelsson xulosasi

Stefan Axelsson 2000-yilda ACM TISSEC jurnalida "The Base-Rate Fallacy and the Difficulty of Intrusion Detection" maqolasini e'lon qildi. U faraziy o'rnatmani ko'rib chiqadi: bir necha o'n ish stansiyasi, kuniga 1 000 000 ga yaqin audit yozuvi, kuniga bir-ikki hujum va har hujumga o'n atrofida yozuv. Bundan hujum yozuvi ehtimoli 2e-5 chiqadi.

Uning xulosasi: hatto detection rate 1.0 bo'lsa ham, alertlarning uchdan ikkisi haqiqiy bo'lishi uchun false alarm rate 1e-5 atrofida bo'lishi kerak. Muallif alertlarning yarmi yolg'on bo'lishini ham saxiy bardosh chegarasi deb baholaydi. Demak, hal qiluvchi omil hujumni tanib olish qobiliyatidan ko'ra yolg'on alertni bostira olishdir. Sonlarni `soc.detect.bayes` bilan qayta hisoblasangiz (tpr 1, fpr 1e-5, prevalence 2e-5), precision 0.667 atrofida chiqadi.

Ikki ogohlantirish. Birinchidan, bu faraziy model: sizning muhitingizda hodisa birligi, base rate va FPR boshqa. Ikkinchidan, hisob birligi muhim: yozuv darajasida, alert darajasida yoki incident darajasida o'lchash turli sonlar beradi. Hisobotda qaysi birlik ekanini yozing. Correlation qoidasi minglab yozuvni bitta alertga yig'ib (33-dars), baholanadigan birliklar sonini o'zgartiradi va shu orqali vaziyatni yaxshilaydi.

## Chuqurroq: "false positive" ta'rifi

NIST CSRC lug'atida atama bir nechta nashrdan olingan ta'riflar bilan beriladi: SP 800-115 zaiflik borligini noto'g'ri ko'rsatgan alert deydi, SP 800-83 Rev. 1 xavfsizlik vositasi zararsiz tarkibni zararli deb tasniflashi, SP 800-86 esa zararsiz faoliyatni zararli deb tasniflash deb ta'riflaydi. Umumiy mag'iz bir: vosita "yomon" dedi, aslida yomon emas.

Amalda uchinchi holat ham bor: qoida aynan o'zi yozilgan narsani ushladi, lekin u ruxsat etilgan ish, masalan administrator rejalangan skanerlash qildi. Ko'p jamoalar buni alohida yorliq bilan belgilaydi (ko'pincha "benign true positive"), chunki davosi boshqa: qoida logikasini emas, istisno yoki jarayonni tuzatish kerak (36-dars). Bu jamoa kelishuvi: yorliqlar ro'yxatini oldindan yozib qo'ying, aks holda ikki tahlilchi bir alertni turlicha sanaydi va precision solishtirib bo'lmaydi.

## Chuqurroq: alert soni va odam sig'imi

Precision foizda, navbat esa soatda o'lchanadi. Rejalash formulasi:

`kerakli tahlilchi-smena = kunlik alert * bitta alertga o'rtacha daqiqa / smenadagi sof daqiqa`

Masalan, kuniga 300 alert, har biri 8 daqiqa, sof ish 360 daqiqa bo'lsa, 6.7, ya'ni 7 tahlilchi-smena kerak. Bu son jamoada yo'q bo'lsa, alertlarning bir qismi ko'rilmaydi va amaliy recall qoidadagi recall'dan past bo'ladi: ko'rilmagan TP o'tkazib yuborilgan hujum bilan teng. O'rtacha vaqt ham aldaydi: qiyin alert soatlab ketishi mumkin, shuning uchun median va taqsimot bilan birga qarang.

## Chuqurroq: base rate'ni qayerdan olish

Haqiqiy base rate'ni hech kim aniq bilmaydi: aniqlanmagan hujumlar sanalmaydi. Shunga qaramay uni chegaralash mumkin. Birinchidan, birlikni tanlang: log yozuvi, login urinishi yoki kunlik "foydalanuvchi-kun". Ikkinchidan, maxrajni o'lchang: bir kunda shu birlikdan nechta bor. Uchinchidan, suratga o'tgan yil tasdiqlangan incidentlar sonidan boshlang va uni 10 baravar ko'p hamda 10 baravar kam deb ham hisoblab ko'ring.

Agar uchala ssenariyda ham precision past chiqsa, xulosa ishonchli: FPR'ni kamaytirmasdan qoida yoqilmaydi. Agar xulosa ssenariyga qarab o'zgarsa, buni yashirmang va qoidani avval sinov rejimida ishlatib, alertlarni yorliqlab, haqiqiy precision'ni o'lchang. Teskari yo'l ham foydali: jamoa ko'ra oladigan alert sonidan kelib chiqib, ruxsat etiladigan FPR ni hisoblang. Kuniga 20 ta yolg'on alertga chidaydigan jamoa uchun 1 000 000 zararsiz hodisada FPR 2e-5 dan oshmasligi kerak.

## Misol: shovqin o'sganda precision

> **Ta'lim maqsadida.** Password spraying bu yerda faqat sintetik IdP loglari sifatida ko'rsatiladi. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Login loglarini esa faqat berilgan vakolat doirasida kuzating. Batafsil: 2-dars.

Bitta ssenariy (uch manbadan spraying va ikki muvaffaqiyatli kirish), atrofida 1, 7 va 30 kunlik oddiy faoliyat. Ikki qoida: "har xato parol - alert" va paketdagi correlation qoidasi.

```soc run
const sodda = soc.detect.rule(`title: Bitta xato parol
logsource:
  product: idp
detection:
  selection:
    result: failure
    reason: bad-password
  condition: selection`);
const corr = soc.detect.get("SSO: password spraying");
for (const days of [1, 7, 30]) {
  const d = soc.day({ scenarios: ["password-spray"], days, seed: 3 });
  for (const r of [sodda, corr]) {
    const x = soc.detect.evaluate(r, d);
    console.log(`${String(days).padStart(2)} kun | ${r.title.padEnd(22)} alert ${String(x.alerts.total).padStart(3)} | FP ${String(x.alerts.fp).padStart(2)} | precision ${x.alerts.precision} | recall ${x.events.recall}`);
  }
}
```

```text
 1 kun | Bitta xato parol       alert  63 | FP  3 | precision 0.952 | recall 0.968
 1 kun | SSO: password spraying alert   2 | FP  0 | precision 1 | recall 0.726
 7 kun | Bitta xato parol       alert  69 | FP  9 | precision 0.87 | recall 0.968
 7 kun | SSO: password spraying alert   2 | FP  0 | precision 1 | recall 0.726
30 kun | Bitta xato parol       alert 116 | FP 56 | precision 0.517 | recall 0.968
30 kun | SSO: password spraying alert   2 | FP  0 | precision 1 | recall 0.726
```

Sodda qoidaning hujum alertlari o'zgarmaydi, FP esa oddiy foydalanuvchilar parolni xato tergan sari ko'payadi va precision tushadi. Correlation qoidasi alertlar sonini o'nlabdan bir nechtaga tushirdi va FP bermadi, ammo recall 1 emas. Sababi ikki qavatli. Qoida faqat xato parol hodisalarini yig'adi, ikki muvaffaqiyatli kirish unga kirmaydi. Bu seed'da esa uch manbadan biri bir soatlik oynada 10 ta turli akkauntga yetmadi va butunlay jim qoldi.

Muhim cheklov: laboratoriyaning oddiy trafigi sintetik va bir xil. Unda bitta IP'dan ko'p akkauntga xato hech qachon chiqmaydi, shuning uchun correlation qoidasining FP 0 bo'lishi real tarmoqda takrorlanadi deb o'ylamang. Umumiy NAT, VPN chiqishi yoki nosoz sinxronizatsiya real muhitda FP beradi.

### Chegara: precision va recall savdosi

```soc run
const d = soc.day({ scenarios: ["password-spray"], days: 7, seed: 3 });
for (const gte of [3, 5, 8, 10, 15]) {
  const r = soc.detect.rule(`title: s
correlation:
  type: value_count
  rules: [bad_pw]
  group-by: [src]
  timespan: 1h
  condition:
    field: user
    gte: ${gte}
---
title: Xato parol
name: bad_pw
logsource:
  product: idp
detection:
  selection:
    result: failure
    reason: bad-password
  condition: selection`);
  const x = soc.detect.evaluate(r, d);
  console.log(`gte ${String(gte).padStart(2)} | alert ${x.alerts.total} | FP ${x.alerts.fp} | recall ${x.events.recall}`);
}
```

```text
gte  3 | alert 3 | FP 0 | recall 0.968
gte  5 | alert 3 | FP 0 | recall 0.968
gte  8 | alert 3 | FP 0 | recall 0.968
gte 10 | alert 2 | FP 0 | recall 0.726
gte 15 | alert 0 | FP 0 | recall 0
```

Bu ma'lumotda 10 dan 8 ga tushish o'tkazib yuborilgan manbani qaytaradi va narxi ko'rinmaydi, chunki sintetik shovqin juda toza. 15 da esa qoida butunlay ko'r. Real muhitda xuddi shu jadvalga o'z loglaringizdagi FP ustuni qo'shiladi va tanlov aynan o'sha ustunga qarab qilinadi. Bitta seed yoki bitta hafta natijasiga qarab chegara qotirmang: tasodif bir manbani chegaradan bir pog'ona pastda qoldirishi mumkin.

### Mashq: yuklama hisobi

```soc run
type Kirish = { tpr: number; fpr: number; prevalence: number; events: number; daqiqa: number; smena: number };
function hisob(o: Kirish) {
  const alerts = o.events * o.prevalence * o.tpr; // TODO: yolg'on alertlar qani?
  return { alerts, precision: o.tpr, tahlilchi: Math.ceil((alerts * o.daqiqa) / o.smena) };
}

console.log(hisob({ tpr: 0.99, fpr: 0.01, prevalence: 0.0001, events: 100000, daqiqa: 8, smena: 360 }));
```

```soc test
const asos = { tpr: 0.99, fpr: 0.01, prevalence: 0.0001, events: 100000, daqiqa: 8, smena: 360 };
const yaqin = (a: number, b: number) => Math.abs(a - b) < 0.01;
check("alert soni yolg'on alertlarni ham o'z ichiga oladi", () => yaqin(hisob(asos).alerts, soc.detect.bayes(asos).alerts));
check("precision Bayes hisobiga teng", () => Math.abs(hisob(asos).precision - soc.detect.bayes(asos).precision) < 0.0001);
check("tahlilchi yuqoriga yaxlitlanadi", () => hisob(asos).tahlilchi === 23);
check("boshqa sonlar bilan ham to'g'ri", () => {
  const o = { tpr: 0.8, fpr: 0.001, prevalence: 0.001, events: 50000, daqiqa: 12, smena: 300 };
  const r = hisob(o);
  return yaqin(r.alerts, 89.95) && Math.abs(r.precision - 40 / 89.95) < 0.0001 && r.tahlilchi === 4;
});
check("alert bo'lmasa precision 0", () => {
  const r = hisob({ ...asos, tpr: 0, fpr: 0 });
  return r.alerts === 0 && r.precision === 0 && r.tahlilchi === 0;
});
```

## Qachon qo'llamaslik kerak

- **Base rate noma'lum bo'lsa, aniq son da'vo qilmang.** Uni taxmin qilsangiz, bir necha tartibli oraliq bilan hisoblang va natija qayerda o'zgarishini ko'rsating.
- **Past precision'li signalni o'chirishga shoshilmang.** Alert sifatida yaroqsiz bo'lsa ham, risk yig'indisiga kirishi (38-dars) yoki hunting uchun saqlanishi mumkin.
- **Juda qimmat hodisada precision birinchi mezon emas.** Honeytoken yoki log tozalashda kam sonli FP maqbul, chunki FN narxi katta. Honeytoken'da zararsiz foydalanish deyarli yo'qligi uchun precision ham odatda yuqori (40-dars).
- **Kam namunali o'lchovni qoida sifatida o'qimang.** Ikki alertdan ikkitasi to'g'ri bo'lsa, "precision 1" hali barqaror son emas.

## Amalda nima qilish kerak

- Har qoida uchun alertlarni yopishda bir xil yorliq qo'ying va oyma-oy precision'ni hisoblang.
- Recall'ni alohida o'lchang: nazorat ostidagi sinov hodisalari va purple team mashqlari (106-dars) bilan. Alert navbatining o'zidan FN ko'rinmaydi.
- Yangi qoidani yoqishdan oldin tarixiy loglarda ishga tushirib, kunlik alert sonini sanang.
- Sotuvchidan "aniqlik" o'rniga TPR, FPR, o'lchov birligi va sinov ma'lumotining base rate'ini so'rang.
- Jamoa sig'imini hisoblab, yangi qoida shu sig'imga sig'ishini tekshiring.
- FPR'ni kamaytirishda avval korrelyatsiya va kontekst (asset, akkaunt turi) qo'shing, keyin istisno.

## Xulosa

- Precision base rate'ga bog'liq; hujum kam bo'lsa, kichik FPR ham navbatni to'ldiradi.
- Accuracy bu vazifada aldaydi: jim detector ham 99.99% oladi.
- Recall va precision birga o'qiladi; biri 1 bo'lishi ikkinchisi haqida hech narsa demaydi.
- Axelsson xulosasi: asosiy qiyinchilik yolg'on alertni juda past darajada ushlash.
- Alert soni tahlilchi vaqtiga aylantirilsa, qoida rejasi haqiqiy bo'ladi.
