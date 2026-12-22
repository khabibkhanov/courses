---
n: 38
slug: risk-asosida-alert
title: "Risk asosida alerting: kichik signallarni yig'ish"
summary: "Har zaif signalga alert berish o'rniga uni obyekt (akkaunt, host) bo'yicha ball qilib yig'ish. Obyekt tanlash, ball va so'nish, qoidalar xilma-xilligi talabi, bitta shovqinli qoida hissasini cheklash va qarshi tomoni: spraying nishoni bo'lgan akkauntlar ham yuqori ball oladi. Laboratoriyada 46 alertdan risk alertlar hosil qilinadi."
duration: 55
sources:
  - id: splunk-rba
    note: "RBA ta'rifi (past aniqlikdagi hodisalarni yig'ib kam sonli sifatli alert olish), bitta manbaning ball hissasini cheklash (eng yuqori ballning 2 yoki 3 baravari), manba turlari va ATT&CK taktikalari bo'yicha meta-scoring, risk notable takrorlanishi"
  - id: attack
    note: "Texnika va taktika tushunchasi: signalni taktikaga bog'lab, zanjir xilma-xilligini o'lchash"
  - id: mitre-11-strategies
    note: "SOC strategiyalari doirasi (1-darsdagi ro'yxat)"
quiz:
  - q: "Risk asosida alerting qaysi muammoni hal qiladi?"
    options:
      - "Zaif signallar birgalikda jiddiy bo'lishini obyekt darajasida ko'rsatish"
      - "Past precision'li qoidalarni butunlay o'chirib, ularning logini ham saqlamaslik"
      - "Har zaif qoidaning precision'ini chegarani ko'tarib alohida-alohida oshirish"
      - "Bir xil alert takrorlarini vaqt oynasida bostirib, navbatni sezilarli kamaytirish"
    answer: 0
    explain: "Har signal obyektga ball qo'shadi va chegara obyekt bo'yicha qo'yiladi. Log yetkazish, sintaksis va javob boshqa muammolar."
  - q: "`ws-118` bitta qoidaning 6 signalidan eng yuqori ball oldi, `fs01` to'rt xil qoidadan. `minRules: 2` qo'yilsa nima bo'ladi?"
    options:
      - "Ikkalasi ham alert bo'ladi, chunki balli 100 chegarasidan yuqori"
      - "`ws-118` qoladi, chunki eng yuqori ball qoidalar sonidan ustun turadi"
      - "`fs01` qoladi; `ws-118` bitta qoida bilan risk alert bo'lmaydi"
      - "Ikkalasi chiqadi, chunki `minRules` takroriy signalni ham sanaydi"
    answer: 2
    explain: "Xilma-xillik talabi takroriy shovqinni kesadi, lekin bitta qoida ko'radigan haqiqiy hujumni ham kesadi. Shunday jiddiy qoida o'zi alohida alert berishi kerak."
  - q: "Ball `R(t) = sum ball_i * 0.5^((t - t_i)/halfLife)` bo'yicha so'nadi. Yarim yemirilish juda qisqa bo'lsa nima bo'ladi?"
    options:
      - "Sekin faoliyat yig'ilmaydi: keyingi signalgacha eski ball deyarli yo'qoladi"
      - "Ballar kamaymay qoladi va eski shovqin cheksiz to'planaveradi"
      - "Faqat birinchi signal hisobda qoladi, keyingilarining balli nolga tushadi"
      - "Sekin hujum osonroq ushlanadi, chunki har signal to'liq ball beradi"
    answer: 0
    explain: "Signallar 12 soat oralatib kelsa va yarim yemirilish 1 soat bo'lsa, eng yuqori ball bitta signal balli atrofida qoladi."
  - q: "User bo'yicha risk hisobida spraying nishoni bo'lgan 16 akkaunt risk alert oldi. To'g'ri talqin?"
    options:
      - "16 akkauntning hammasi egallangan, ularni darhol bloklash kerak"
      - "Nishon bo'lish egallanish emas: muvaffaqiyatli kirish alohida tekshiriladi"
      - "Risk hisobi yaroqsiz: spraying ko'rgan akkauntlarga ball yozilmasligi kerak"
      - "Chegarani eng yuqori nishon ballidan balandga ko'tarish kifoya"
    answer: 1
    explain: "Signal nishonga yozilgan. Obyekt sifatida manba tanlansa yoki signal turi 'nishon' va 'aktor' deb ajratilsa, navbat bitta voqeaga qisqaradi."
  - q: "Bitta shovqinli qoida bir akkauntga kuniga 200 marta ball qo'shadi. Eng maqsadli yechim?"
    options:
      - "Barcha obyektlar uchun risk chegarasini ikki baravar ko'tarish"
      - "Shu akkauntni risk hisobidan butunlay istisno qilib, navbatni bo'shatish"
      - "Yarim yemirilishni bir necha daqiqaga tushirib, takrorlarni tez so'ndirish"
      - "Har obyektda shu qoidaning hissasini cheklash va qoidani tuzatish"
    answer: 3
    explain: "Cheklov takrorni ta'sirsiz qiladi, lekin boshqa qoidalar signalini saqlaydi. Chegarani oshirish haqiqiy zanjirlarni ham yo'qotadi."
  - q: "Risk alert chiqdi. Tahlilchiga qaysi ma'lumot albatta kerak?"
    options:
      - "Yakuniy ball va uning boshqa obyektlar ballari orasidagi o'rni"
      - "Obyekt nomi, bo'limi va xodimning o'tgan oylardagi o'rtacha risk balli"
      - "Qaysi qoida qachon qancha ball qo'shgani va asl hodisalarga havola"
      - "Chegara qiymati, yarim yemirilish va ball shkalasining joriy versiyasi"
    answer: 2
    explain: "Ball xulosa emas, saralash vositasi. Dalilni ko'rmasdan qaror qabul qilib bo'lmaydi."
task:
  title: "Qoida hissasini cheklash"
  prompt: |
    `ball(signals)` funksiyasini to'ldiring. Har signal `{ entity, rule, score }`. Har obyekt uchun bitta qoidaning umumiy hissasi shu qoidaning eng katta yakka ballining **2 baravaridan** oshmasin. Obyekt balli - qoidalar hissalarining yig'indisi. Natija `{ entity, score }` ro'yxati, ball kamayish tartibida.

    Starter hamma signalni shunchaki qo'shadi: o'nta zaif takror uch bosqichli zanjirdan ustun chiqadi.
  lang: ts
  starter: |
    type S = { entity: string; rule: string; score: number };
    function ball(signals: S[]) {
      const jami = new Map<string, number>();
      for (const s of signals) jami.set(s.entity, (jami.get(s.entity) ?? 0) + s.score); // TODO: bitta qoida hissasini cheklang
      return [...jami].map(([entity, score]) => ({ entity, score })).sort((a, b) => b.score - a.score);
    }

    const shovqin: S[] = Array.from({ length: 10 }, () => ({ entity: "backup-agent", rule: "shovqinli", score: 25 }));
    const zanjir: S[] = ["kirish", "yangi-qoida", "tashqi-manzil"].map((rule) => ({ entity: "b.aliyev", rule, score: 40 }));
    console.log(ball([...shovqin, ...zanjir]));
  solution: |
    type S = { entity: string; rule: string; score: number };
    function ball(signals: S[]) {
      const juft = new Map<string, { entity: string; sum: number; max: number }>();
      for (const s of signals) {
        const k = JSON.stringify([s.entity, s.rule]);
        const x = juft.get(k) ?? { entity: s.entity, sum: 0, max: 0 };
        x.sum += s.score;
        x.max = Math.max(x.max, s.score);
        juft.set(k, x);
      }
      const jami = new Map<string, number>();
      for (const x of juft.values()) jami.set(x.entity, (jami.get(x.entity) ?? 0) + Math.min(x.sum, 2 * x.max));
      return [...jami].map(([entity, score]) => ({ entity, score })).sort((a, b) => b.score - a.score);
    }

    const shovqin: S[] = Array.from({ length: 10 }, () => ({ entity: "backup-agent", rule: "shovqinli", score: 25 }));
    const zanjir: S[] = ["kirish", "yangi-qoida", "tashqi-manzil"].map((rule) => ({ entity: "b.aliyev", rule, score: 40 }));
    console.log(ball([...shovqin, ...zanjir]));
  solutionNotes: |
    - Cheklov (obyekt, qoida) juftligi bo'yicha: bir obyektdagi shovqin boshqasiga ta'sir qilmaydi.
    - 2 baravar koeffitsienti Splunk RBA hamjamiyati hujjatidagi variantlardan biri; 3 baravar ham uchraydi. Bu standart emas, sozlanadigan qiymat.
    - Cheklov dalilni o'chirmaydi: kesilgan signallar tergovda ko'rinib turishi kerak.
  checklist:
    - "bitta qoidaning takrori 2 x eng katta balldan oshmaydi"
    - "turli qoidalar hissasi qo'shiladi"
    - "obyektlar aralashmaydi"
    - "natija kamayish tartibida"
---

## Muammo

Avtopark SOC'ida uchta qoida bor va uchalasi ham shovqinli: "yangi qurilmadan kirish", "pochtada yangi yo'naltirish qoidasi", "ofisdan tashqaridan API chaqiruvi". Har biri yolg'iz o'zi kuniga o'nlab zararsiz holat beradi, shuning uchun jamoa ularni `low` qilib, amalda ko'rmay qo'ygan. Bir kuni uchalasi bitta buxgalter akkauntida ikki soat ichida ketma-ket ishlaydi. Har alert navbatda alohida turadi va har biri "yana o'sha shovqin" deb yopiladi.

Qoidalarning har biri to'g'ri ishladi. Yo'qolgani **bog'lanish**: uch zaif signal bir obyektda. 33-darsdagi correlation buni oldindan ma'lum tartib uchun yozadi (xato, keyin kirish). Lekin har kombinatsiyani oldindan sanab chiqib bo'lmaydi. Risk asosida alerting (risk-based alerting, RBA) boshqa yo'ldan boradi: signallarni ball qiladi, ballni obyekt bo'yicha yig'adi va chegarani obyektga qo'yadi.

## Asosiy g'oya

Splunk'ning RBA hujjati g'oyani shunday ta'riflaydi: past aniqlikdagi xavfsizlik hodisalari qo'shimcha ma'lumot bilan belgilangan kuzatuvlar sifatida yig'iladi va ulardan kam sonli, ishonchliroq alert olinadi. Tushunchalar:

- **Risk obyekti** - ball yoziladigan narsa: akkaunt, host, xizmat akkaunti, ba'zan IP.
- **Risk signali** - qoida topgan holat: obyekt, vaqt, ball, qoida nomi, texnika tegi. O'zi alert yubormaydi.
- **Risk alert** - obyektning yig'ilgan balli yoki signal xilma-xilligi chegaraga yetganda chiqadigan bitta alert.

```mermaid
flowchart LR
  R1[Qoida A: ball 25] --> S[(Risk signallari)]
  R2[Qoida B: ball 50] --> S
  R3[Qoida C: ball 25] --> S
  S --> O[Obyekt bo'yicha yig'indi va so'nish]
  O -->|chegara| A[Bitta risk alert: dalillar bilan]
```

Bu 34-darsdagi muammoga javobning bir qismi. Past precision'li qoida alert navbatida yaroqsiz, lekin uni o'chirmaysiz: u dalil beradi. Alert soni esa obyektlar soniga bog'lanadi, hodisalar soniga emas.

### To'rtta qaror

| Qaror | Variantlar | Noto'g'ri tanlov natijasi |
|---|---|---|
| Obyekt | akkaunt, host, manba IP, nishon | bitta voqea o'nlab obyektga sochiladi yoki hammasi bittaga qo'shiladi |
| Ball | qoida darajasi, ishonch, aktiv muhimligi | shovqinli qoida hamma narsani belgilaydi |
| Vaqt | sirg'aluvchi oyna (masalan 24 soat, 7 kun) yoki so'nish | sekin hujum yig'ilmaydi yoki eski signallar abadiy qoladi |
| Shart | ball chegarasi, turli qoidalar yoki taktikalar soni | takror bilan chegaraga yetish |

Ball standart emas. Laboratoriyada `informational` 5, `low` 10, `medium` 25, `high` 50, `critical` 80 (`soc.detect.SCORES`); bu o'quv shkalasi. Real muhitda ball qoidaning o'lchangan precision'i va obyektning muhimligi (4-darsdagi aktivlar, 25-darsdagi enrichment) bilan tuzatiladi.

### Qo'lda hisoblab ko'ramiz

Mexanizmni bir marta qog'ozda o'tkazsangiz, keyingi natijalar sirli ko'rinmaydi. Buxgalter akkauntiga soat 09:00 da "yangi qurilmadan kirish" (25 ball), 10:00 da "yangi yo'naltirish qoidasi" (50 ball), 11:00 da "tashqi manzildan API chaqiruvi" (25 ball) yozildi. So'nish bo'lmasa yig'indi 100. Yarim yemirilish 24 soat bo'lsa, 11:00 paytida birinchi signal ikki soatlik, ikkinchisi bir soatlik. Ularning qiymati mos ravishda 25 x 0.5^(2/24), ya'ni 23.6 atrofida va 50 x 0.5^(1/24), 48.6 atrofida. Uchinchisi to'liq 25. Jami 97 atrofida. Chegara 100 bo'lsa, bu zanjir alert bermaydi, chegara 80 bo'lsa beradi.

Bu misol ikki narsani ko'rsatadi. Chegara qaysi kombinatsiya "yetarli" ekanini belgilaydi, shuning uchun uni ball jadvalidan kelib chiqib tanlang: qaysi ikki yoki uch signal birga kelsa tahlilchi qarashi kerak, deb so'rang va javobni chegaraga aylantiring. Ikkinchidan, ball shkalasini o'zgartirsangiz, chegaralar ham eskiradi. Shkala va chegara birga versiyalanadi (35-darsdagi detection-as-code) va o'zgarish tarix ustida qayta sinaladi.

## Chuqurroq: so'nish, xilma-xillik va cheklov

**So'nish.** Ko'p tizimlar "oxirgi N soatdagi yig'indi" ko'rinishidagi oynani ishlatadi (masalan 24 soat yoki 7 kun). Laboratoriya boshqa usulni modellaydi: har ball vaqt o'tishi bilan yarim yemirilish bo'yicha kamayadi. `R(t) = sum ball_i * 0.5^((t - t_i) / halfLife)`. Oynadan farqi: signal chegarada birdan yo'qolmaydi, asta-sekin zaiflashadi.

**Xilma-xillik.** Bitta qoida o'n marta ishlashi bilan uch xil bosqichdagi uch qoida ishlashi teng emas. Shuning uchun shartga "kamida N xil qoida" yoki "kamida N xil ATT&CK taktikasi" qo'shiladi. Taktika (hujumchi maqsadi) texnikadan yuqori daraja: uch xil taktika signali zanjirga o'xshaydi, bitta taktikadagi uch texnika esa bir urinishning turli ko'rinishi bo'lishi mumkin. RBA hujjatidagi meta-scoring misollari ham turli manba turlari va taktikalar sonini alohida hisoblaydi.

**Cheklov.** Bitta manbadan keladigan ball hissasi cheklanadi, masalan shu manbaning eng yuqori yakka ballining ikki yoki uch baravarigacha. RBA hujjati ikkala koeffitsientli variantni ham ko'rsatadi.

**Takroriy risk alert.** Yig'indi oyna bo'yicha hisoblansa, bir obyekt har ijroda yana chegaradan o'tib turadi. RBA hujjati buni ma'lum muammo sifatida tavsiflaydi: ko'rib chiqilgan obyekt qaytib keladi. Yechim 37-darsdagi bostirish: yangi turdagi signal qo'shilgandagina qayta ochish.

### Risk alert tergovga nima beradi

Oddiy alert bitta hodisani ko'rsatadi. Risk alert esa kichik xronologiya bo'lishi kerak. Tahlilchi birinchi ekranda quyidagilarni ko'rishi lozim:

- obyekt va uning konteksti: kimning akkaunti, qaysi bo'lim, host qanchalik muhim;
- signallar vaqt tartibida: qoida nomi, ball, texnika tegi, asosiy maydonlar (manba IP, jarayon, manzil);
- yig'indining qaysi qismi takror, qaysi qismi yangi turdagi signal;
- shu obyekt ilgari ochilganmi va qanday yopilgan.

Shunda alert "ball 143" emas, "bir soat ichida kirish, qoida o'zgarishi va tashqi chaqiruv" degan voqea bo'lib o'qiladi. Signalning o'zi qisqa bo'lgani uchun uni yozayotgan qoida ham sifat talablaridan ozod emas: maydonlari to'liq, nomi aniq, testlari bor bo'lishi kerak. Yomon qoida RBA ichida yomonligicha qoladi, faqat ko'rinmasroq bo'ladi.

### O'lchov

Risk qatlamini joriy etgach ikki narsani alohida o'lchang. Birinchisi risk alertlarning precision'i: nechtasi haqiqatan tekshirishga arzidi. Ikkinchisi qamrov: ilgari alohida alert bilan topilgan hodisalar yangi tartibda ham topiladimi. Shuning uchun o'tishni bosqichma-bosqich qiling. Avval risk hisobini parallel, alert yubormasdan yuriting, natijani mavjud navbat bilan solishtiring. Keyin faqat eng shovqinli `low` qoidalarni to'g'ridan-to'g'ri alertdan signalga o'tkazing. Har bir o'tkazishdan oldin savol bering: bu qoida yolg'iz ishlasa, uni ko'rmay qolish qimmatga tushadimi? Javob "ha" bo'lsa, qoida o'z alertida qoladi va shu bilan birga ball ham beradi.

## Misol: risk hisobini tekshirish

> **Ta'lim maqsadida.** Bu bloklar barcha ssenariylarning sintetik izlarini (login hujumi, lateral movement, exfiltration va boshqalar) birga ko'rsatadi. Bunday amallarni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Host bo'yicha yig'ish

```soc run
const day = soc.day({ scenarios: soc.scenarios().map((s) => s.id) });
const alerts = soc.detect.run(soc.detect.library(), day.events);
const sig = soc.detect.signals(alerts, { entity: "host" });
console.log(`${alerts.length} alert -> ${sig.length} signal (host bo'yicha)`);
for (const minRules of [1, 2, 3]) {
  const r = soc.detect.risk(sig, { threshold: 100, minRules });
  const a = r.filter((x) => x.alert);
  console.log(`minRules ${minRules}: ${a.length} risk alert: ${a.map((x) => x.entity).join(", ")}`);
}
soc.table(soc.detect.risk(sig, { threshold: 100 }).slice(0, 6).map((x) => ({ obyekt: x.entity, ball: x.peak, signal: x.signals, qoida: x.rules.length })));
```
```text
46 alert -> 36 signal (host bo'yicha)
minRules 1: 4 risk alert: ws-118, fs01, dev-panel, app01
minRules 2: 2 risk alert: fs01, dev-panel
minRules 3: 1 risk alert: fs01
 obyekt    | ball    | signal | qoida
-----------+---------+--------+-------
 ws-118    | 297.607 | 6      | 1
 fs01      | 259.453 | 4      | 4
 dev-panel | 209.916 | 5      | 2
 app01     | 149.94  | 3      | 1
 mail      | 99.999  | 4      | 1
 ws-110    | 99.998  | 2      | 2
```

46 alertdan 36 signal hosil bo'ldi: host maydoni yo'q alertlar (masalan IdP) bu kesimga kirmaydi. Bu o'z-o'zidan ko'r nuqta: obyekt maydoni bo'lmagan hodisa hech kimning balliga qo'shilmaydi, buni sanang.

Jadvalda uchta narsaga qarang. Birinchidan, eng yuqori ball `ws-118` da, lekin u bitta qoidaning 6 marta takrori. `fs01` to'rt xil qoidadan ball yig'di (lateral movement, servis o'rnatish, soya nusxalarini o'chirish, ommaviy shifrlash): bu zanjir. Ikkinchidan, `minRules 2` `ws-118` ni risk alertdan chiqaradi, garchi u haqiqiy exfiltration. Xulosa: risk yig'indisi **qo'shimcha** kanal. Yolg'iz o'zi jiddiy qoida o'z alertini berishda davom etadi. Uchinchidan, `ws-110` 99.998 ball bilan 100 chegarasi ostida qoldi: ikkita 50 ballik signal orasidagi 6 soniyalik so'nish yetdi. Chegarani ballar yig'indisiga teng qo'ymang.

### Vaqt: so'nish tanlovi

To'rtta zaif signal, orasi 12 soatdan.

```soc run
const T = soc.time.parse("2026-03-03T08:00:00Z");
const sig = [0, 12, 24, 36].map((h, i) => ({ entity: "s.toirova", t: T + h * 3600, score: 30, rule: `zaif-${i + 1}` }));
for (const [nom, halfLife] of [["1 soat", 3600], ["24 soat", 86400], ["7 kun", 7 * 86400]] as const) {
  const r = soc.detect.risk(sig, { threshold: 80, halfLife })[0];
  const qachon = r.crossedAt ? `${(r.crossedAt - T) / 3600}-soatda` : "yetmadi";
  console.log(`yarim yemirilish ${nom.padEnd(7)}: eng yuqori ${String(r.peak).padStart(7)}, oxirgi ${String(r.score).padStart(7)}, chegara 80: ${qachon}`);
}
```
```text
yarim yemirilish 1 soat : eng yuqori  30.007, oxirgi  30.007, chegara 80: yetmadi
yarim yemirilish 24 soat: eng yuqori   76.82, oxirgi   76.82, chegara 80: yetmadi
yarim yemirilish 7 kun  : eng yuqori 111.582, oxirgi 111.582, chegara 80: 24-soatda
```

Signallar bir xil, natija uch xil. 1 soatlik yarim yemirilish bilan yig'indi deyarli bitta signal ballida qoladi. 7 kunlik bilan uchinchi signaldayoq chegara kesiladi. Uzoq xotira sekin faoliyatni ushlaydi, lekin zararsiz shovqin ham shunchalik uzoq yig'iladi.

### Obyekt tanlash: nishon va aktor

```soc run
const day = soc.day({ scenarios: soc.scenarios().map((s) => s.id) });
const alerts = soc.detect.run(soc.detect.library(), day.events);
const sig = soc.detect.signals(alerts, { entity: "user" });
const r = soc.detect.risk(sig, { threshold: 100, minRules: 2 }).filter((x) => x.alert);
console.log(`user bo'yicha ${r.length} risk alert`);
const bir = new Map<string, string[]>();
for (const x of r) {
  const k = `ball ${x.peak}, qoidalar: ${x.rules.length}`;
  bir.set(k, [...(bir.get(k) ?? []), x.entity]);
}
for (const [k, list] of bir) console.log(`${k}: ${list.length} obyekt (${list.slice(0, 3).join(", ")}${list.length > 3 ? ", ..." : ""})`);
```
```text
user bo'yicha 24 risk alert
ball 428.428, qoidalar: 4: 1 obyekt (a.karimov)
ball 249.816, qoidalar: 2: 1 obyekt (system:serviceaccount:fleet-prod:api-sa)
ball 213.017, qoidalar: 4: 1 obyekt (b.aliyev)
ball 195.324, qoidalar: 2: 1 obyekt (deploy)
ball 175.292, qoidalar: 2: 9 obyekt (m.ergasheva, j.nazarov, b.boboyev, ...)
ball 159.974, qoidalar: 2: 1 obyekt (SYSTEM)
ball 143.072, qoidalar: 4: 1 obyekt (s.toirova)
ball 141.828, qoidalar: 3: 1 obyekt (u.sobirov)
ball 127.641, qoidalar: 2: 7 obyekt (f.vohidov, d.xoliqova, u.ziyodov, ...)
ball 124.899, qoidalar: 3: 1 obyekt (ci-deployer)
```

24 risk alert 46 alertdan unchalik kam emas. Sababini jadval ko'rsatadi: 9 va 7 obyektli ikki qatorda ballar aynan teng. Bular spraying nishonlari: bitta hujum alerti undagi har akkauntga ball yozgan. Akkauntga urinilgani uning egallanganini anglatmaydi. Yechimlar: signalda obyekt rolini ajratish (aktor, nishon, qurbon), ko'p nishonli alertda ballni manbaga yozish yoki faqat muvaffaqiyatli kirish bo'lgan akkauntga yozish. `SYSTEM` kabi umumiy akkaunt ham yaxshi obyekt emas: turli hostlardagi `SYSTEM` bitta subyekt emas, kalit `host` bilan birga bo'lishi kerak. RBA hujjatlarida ham umumiy nomlar uchun alohida yondashuv bor.

### Mashq: qoida hissasini cheklash

```soc run
type S = { entity: string; rule: string; score: number };
function ball(signals: S[]) {
  const jami = new Map<string, number>();
  for (const s of signals) jami.set(s.entity, (jami.get(s.entity) ?? 0) + s.score); // TODO: bitta qoida hissasini cheklang
  return [...jami].map(([entity, score]) => ({ entity, score })).sort((a, b) => b.score - a.score);
}

const shovqin: S[] = Array.from({ length: 10 }, () => ({ entity: "backup-agent", rule: "shovqinli", score: 25 }));
const zanjir: S[] = ["kirish", "yangi-qoida", "tashqi-manzil"].map((rule) => ({ entity: "b.aliyev", rule, score: 40 }));
console.log(ball([...shovqin, ...zanjir]));
```
```soc test
const S = (entity: string, rule: string, score: number) => ({ entity, rule, score });
const top = (x: { entity: string; score: number }[], e: string) => x.find((a) => a.entity === e)?.score;
check("o'nta takror 2 x balldan oshmaydi", () => top(ball(shovqin), "backup-agent") === 50);
check("uch xil qoida to'liq qo'shiladi", () => top(ball(zanjir), "b.aliyev") === 120);
check("zanjir shovqindan ustun", () => ball([...shovqin, ...zanjir])[0].entity === "b.aliyev");
check("turli ballda chegara eng katta balldan olinadi", () => top(ball([S("x", "r", 10), S("x", "r", 50), S("x", "r", 50), S("x", "r", 50)]), "x") === 100);
check("cheklovdan past yig'indi o'zgarmaydi", () => top(ball([S("y", "r", 40), S("y", "r", 10)]), "y") === 50);
check("obyektlar aralashmaydi", () => {
  const r = ball([S("a", "r", 30), S("a", "r", 30), S("a", "r", 30), S("b", "r", 30)]);
  return top(r, "a") === 60 && top(r, "b") === 30;
});
```

### Misoldagi buxgalter nima ko'radi

Boshidagi holatga qaytaylik. Uchta `low` qoida endi alert yubormaydi, signal yozadi. Ikki soat ichida akkauntning balli chegaradan o'tsa, tahlilchi bitta alert oladi va unda uch qadam vaqt tartibida turadi. U birinchi savolni darhol bera oladi: kirishni xodimning o'zi qilganmi? Javob "ha" bo'lsa, alert izoh bilan yopiladi va keyingi o'xshash holat uchun kontekst qoladi. "Yo'q" bo'lsa, akkaunt bilan ishlash boshlanadi. Farq shundaki, qaror uchta uzilgan xabar ustida emas, bitta voqea ustida qabul qilinadi.

## Qachon qo'llamaslik kerak

**Yakka o'zi yetarli signalni ballga aylantirmang.** Honeytoken, log tozalash, spraying'dan keyin muvaffaqiyatli kirish darhol alert bo'ladi; ball yig'ilishini kutish javobni kechiktiradi.

**Qoidalar kam bo'lsa erta.** O'nta qoidadan yig'indi deyarli har doim bitta qoidaning takrori bo'ladi. Avval asosiy qoidalar va obyekt maydonlarining sifati.

**Obyekt ishonchli aniqlanmasa.** IP'lar DHCP bilan almashadi, NAT ko'p odamni bitta manzilga yig'adi, akkaunt nomi manbalarda turlicha yoziladi. Normalizatsiyasiz (24-dars) yig'indi noto'g'ri odamni ko'rsatadi.

**Ballni odam bahosi deb ishlatmang.** Xodimning risk balli xavfli xatti-harakat reytingi emas, tekshirish navbati. Uni kadr qarorida ishlatish kuzatuv maqsadidan chiqish bo'ladi (2-dars).

**Tushuntirib bo'lmaydigan ball zararli.** Tahlilchi nega 143 chiqqanini ko'rolmasa, alertni yopadi.

## Amalda nima qilish kerak

- Har qoidaga obyekt maydonini belgilang; maydoni yo'q signallar sonini kuzating.
- Risk alertda qoidalar ro'yxati, vaqtlar, ballar va asl hodisalarga havola bo'lsin.
- Chegarani o'rnatishdan oldin o'tgan bir oy ustida hisoblab, kuniga nechta risk alert chiqishini sanang.
- Bitta qoidaning hissasini cheklang va qaysi qoidalar eng ko'p ball berayotganini oylik ko'ring: ular tuning navbati.
- Umumiy akkauntlar (`SYSTEM`, `root`, xizmat akkauntlari) uchun kalitga host qo'shing.
- Yopilgan risk alert yangi turdagi signal kelmaguncha qayta ochilmasin.

## Xulosa

- RBA zaif signallarni o'chirmaydi ham, alert ham qilmaydi: ularni obyekt bo'yicha yig'adi.
- Obyekt tanlovi natijani hal qiladi: user kesimida spraying nishonlari navbatni to'ldirdi.
- So'nish vaqti qisqa bo'lsa sekin faoliyat yig'ilmaydi, uzun bo'lsa shovqin yig'iladi.
- Xilma-xillik sharti va qoida hissasini cheklash takroriy shovqinni kesadi; yakka jiddiy qoida o'z alertida qoladi.
- Keyingi dars qoidalarimiz ATT&CK'ning qaysi qismini qamrayotganini halol o'lchaydi.
