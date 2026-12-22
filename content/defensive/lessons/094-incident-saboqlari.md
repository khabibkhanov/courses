---
n: 94
slug: incident-saboqlari
title: "Hodisadan keyin: blameless tahlil, sabablar va choralar"
summary: "Hodisa yopilgandan keyin nima o'rganiladi: qachon postmortem o'tkaziladi, blameless yondashuv, timeline, contributing factor va o'lchanadigan choralar, ularning bajarilishini kuzatish va playbook'ga qaytarish. Laboratoriyada choralar ro'yxati tekshiriladi, vaqt metrikalari hisoblanadi va timeline'dagi eng uzun bo'shliq topiladi."
duration: 45
sources:
  - id: sre-postmortem
    note: "Google SRE kitobi, 15-bob: postmortem mezonlari, blameless tamoyil va ko'rib chiqish savollari"
  - id: nist-61r3
    note: "ID.IM: jarayonlardan chiqadigan takomillashtirishlar; saboqni tiklash tugashini kutmasdan ulashish"
  - id: pagerduty-postmortem
    note: "PagerDuty postmortem hujjatlari: egasi, yig'ilish muddati va keyingi vazifalar"
quiz:
  - q: "Tahlilchi alertni 40 daqiqa e'tiborsiz qoldirdi. Blameless tahlilda eng foydali savol?"
    options:
      - "Nega tahlilchi shunchalik beparvo bo'ldi va buni ilgari ham qilganmi?"
      - "O'sha paytda navbatda nima bor edi, alert qanday ko'rindi va nima xalaqit berdi?"
      - "Takrorlanmasligi uchun unga qanday intizomiy chora beriladi?"
      - "Boshqa, tajribaliroq tahlilchi shu alertni necha daqiqada ko'rgan bo'lardi?"
    answer: 1
    explain: "Blameless yondashuv odamni emas, qaror qabul qilingan sharoitni o'rganadi: navbat, shovqin, alert matni, qo'llanma. Tuzatiladigan narsa shular."
  - q: "Qaysi chora yaxshiroq yozilgan?"
    options:
      - "\"Barcha xodimlar kelgan xatlarga, ayniqsa havolalarga, ehtiyotroq bo'lsin\""
      - "\"IT bo'limi pochta va akkaunt xavfsizligini imkon qadar tezroq yaxshilasin\""
      - "\"15-aprelgacha IT push MFA'ga raqam kiritishni yoqadi, tekshiruv: sozlama eksporti\""
      - "\"Har chorakda phishing bo'yicha o'qitish o'tkazib, jamoa diqqatini oshirib borish\""
    answer: 2
    explain: "Egasi, muddati, o'lchovi va aniq tizim o'zgarishi bor. Qolganlari bajarilganini hech kim tekshira olmaydi."
  - q: "Nega bitta \"ildiz sabab\" o'rniga bir nechta contributing factor yoziladi?"
    options:
      - "Hodisa odatda bir necha sharoit birikmasidan kelib chiqadi"
      - "Ko'p omil javobgarlikni taqsimlaydi va hech kim ayblanmaydi"
      - "Ildiz sababni topib bo'lmaydi, faqat taxminlar ro'yxati tuziladi"
      - "Sabab so'nggi odam xatosi, qolgani hujjat to'liqligi uchun yoziladi"
    answer: 0
    explain: "Parol, MFA sozlamasi, alert kechikishi va playbook bo'shlig'i birga ishladi. Har biriga alohida chora va himoya qatlami."
  - q: "Tiklash hali davom etmoqda, lekin bitta muhim kamchilik ko'rindi: log manbasi o'chiq edi. Nima qilasiz?"
    options:
      - "Postmortem yig'ilishigacha kutib, barcha saboqni bitta hujjatda birga berasiz"
      - "Faqat rahbarga aytib, tuzatishni hodisa to'liq yopilgandan keyinga rejalashtirasiz"
      - "Tiklash tugamaguncha log sozlamasiga tegmaysiz: har qanday o'zgarish tergovni buzadi"
      - "Saboqni darhol egasiga yetkazib tuzatishni boshlaysiz, hujjatga keyin kiritasiz"
    answer: 3
    explain: "NIST SP 800-61r3 saboqlarni tiklash tugashini kutmasdan ulashishni ta'kidlaydi: keyingi hujum postmortem'ni kutmaydi."
  - q: "Postmortem'dan 3 oy o'tdi, choralarning yarmi bajarilmagan. Bu nimani bildiradi?"
    options:
      - "Postmortem foyda bermayapti, keyingi hodisalarda uni o'tkazmaslik mumkin"
      - "Choralar kuzatilmayapti: egasi, muddati va qabul qilingan xavf qayta ko'riladi"
      - "Shu 3 oyda hujum takrorlanmagan bo'lsa, qolgan choralar endi kerak emas"
      - "Muddati o'tgan bandlarni ro'yxatdan o'chirib, faqat bajarilganlarini hisobotda qoldirish kerak"
    answer: 1
    explain: "Bajarilmagan chora - qabul qilingan xavf, lekin ongli ravishda qabul qilingan bo'lsin: kim, nega va qachongacha."
task:
  title: "Timeline'dagi eng uzun bo'shliq"
  prompt: |
    `longestGap(timeline)` funksiyasini yozing. Yozuvlar tartibsiz bo'lishi mumkin. Vaqt bo'yicha saralang va qo'shni yozuvlar orasidagi eng katta oraliqni `{ from, to, minutes }` ko'rinishida qaytaring (`from` va `to` - `what` qiymatlari). Teng bo'lsa birinchi uchragani. Ikkitadan kam yozuv bo'lsa `null`.
  lang: ts
  starter: |
    type Entry = { at: string; what: string };

    function longestGap(timeline: Entry[]) {
      // TODO: hozir faqat birinchi ikki yozuv olinadi va saralanmaydi
      if (timeline.length < 2) return null;
      const [a, b] = timeline;
      return { from: a.what, to: b.what, minutes: (soc.time.parse(b.at) - soc.time.parse(a.at)) / 60 };
    }

    console.log(longestGap([
      { at: "2026-03-03T18:13:00Z", what: "kirish" },
      { at: "2026-03-03T18:15:00Z", what: "alert" },
      { at: "2026-03-03T19:02:00Z", what: "triage boshlandi" },
      { at: "2026-03-03T19:20:00Z", what: "akkaunt o'chirildi" },
    ]));
  solution: |
    type Entry = { at: string; what: string };

    function longestGap(timeline: Entry[]) {
      const s = [...timeline].sort((a, b) => soc.time.parse(a.at) - soc.time.parse(b.at));
      let best: { from: string; to: string; minutes: number } | null = null;
      for (let i = 1; i < s.length; i++) {
        const minutes = (soc.time.parse(s[i].at) - soc.time.parse(s[i - 1].at)) / 60;
        if (!best || minutes > best.minutes) best = { from: s[i - 1].what, to: s[i].what, minutes };
      }
      return best;
    }

    console.log(longestGap([
      { at: "2026-03-03T18:13:00Z", what: "kirish" },
      { at: "2026-03-03T18:15:00Z", what: "alert" },
      { at: "2026-03-03T19:02:00Z", what: "triage boshlandi" },
      { at: "2026-03-03T19:20:00Z", what: "akkaunt o'chirildi" },
    ]));
  solutionNotes: |
    - Saralash majburiy: turli manbalardan yozuvlar tartibsiz keladi.
    - Eng uzun oraliq tahlil boshlanadigan joy, sabab emas.
    - Vaqt mintaqalari UTC'ga keltirilgan bo'lishi kerak.
  checklist:
    - "Tartibsiz kirish saralanadi"
    - "Daqiqada hisoblanadi"
    - "Teng bo'lsa birinchisi"
    - "Bitta yozuvda null"
---

## Muammo

Akkaunt hodisasi yopildi: parol almashtirildi, qoida o'chirildi, karta yopildi. Uch haftadan keyin boshqa xodim xuddi shu yo'l bilan buziladi. Tekshirilsa, alert 47 daqiqa navbatda turgan, push MFA raqam so'ramagan, playbook'da pochta qoidasini tekshirish yo'q edi. Bularning har biri birinchi hodisada ko'rinib turgan edi, lekin hech kim yozib, egasiga bermagan.

Hodisa javobi tizimni tiklaydi. Hodisadan keyingi tahlil esa keyingisini qiyinlashtiradi yoki arzonlashtiradi. Buning uchun aybdor qidirish emas, sharoitni tushunish va bajariladigan choralar kerak.

## Asosiy g'oya

**Blameless postmortem** - hodisaning yozma tahlili: nima bo'ldi, ta'siri nima edi, nimalar yordam berdi va xalaqit qildi, nima o'zgaradi. Google SRE kitobi blameless tahlilni hissa qo'shgan sabablarni topishga qaratadi va hech bir odam yoki jamoani yomon xulqda ayblamaydi: ishtirokchilar o'sha paytdagi ma'lumot bilan to'g'ri niyatda harakat qilgan deb qabul qilinadi. Ayblov bo'lsa, odamlar xatoni yashiradi va tashkilot eng muhim ma'lumotini yo'qotadi.

### Qachon o'tkaziladi

Mezon hodisadan oldin belgilanadi, aks holda qaror kayfiyatga bog'liq bo'ladi. SRE kitobi misollari: foydalanuvchi sezgan uzilish chegaradan oshgani, ma'lumot yo'qotilishi, navbatchi aralashuvi, hal qilish vaqti chegaradan oshgani, monitoring nosozligi. Har qanday manfaatdor tomon ham so'rashi mumkin. SOC uchun qo'shimcha mezon: eng yuqori severity, tashqi xabar berilgan, aniqlanmay qolgan yoki uzoq davom etgan hodisa, containment xatosi. Kichik hodisalar qisqa shaklda yig'ilib, oyda bir ko'riladi.

PagerDuty o'z amaliyotida SEV-1 uchun tahlil yig'ilishini 3 kalendar kun ichida, SEV-2 uchun 5 ish kuni ichida rejalashtiradi va har postmortem'ga bitta egani belgilaydi. Bu bir kompaniyaning qoidasi, muhimi - xotira yangi turganda va egasi bilan.

### Nima yoziladi

| Bo'lim | Mazmun |
|---|---|
| Qisqa xulosa | 3-4 gap: nima, ta'sir, davomiylik, holat |
| Timeline | UTC vaqt, hodisa, manba; qaror va uning sababi |
| Ta'sir | kimga, nimaga, qancha; noma'lum qismi ham |
| Contributing factors | bir nechta sharoit: texnik, jarayon, ma'lumot |
| Nima yaxshi ishladi | saqlanadigan amaliyot |
| Nima omad edi | bir xil sharoitda boshqacha tugashi mumkin bo'lgan joy |
| Choralar | egasi, muddati, o'lchovi, ustuvorligi |

## Chuqurroq: sabab, chora, ta'sir

### Ildiz sabab va contributing factor

"Foydalanuvchi parolni phishing sahifasiga kiritdi" - sabab emas, boshlang'ich nuqta. Nega xat yetib bordi, nega parol yetarli bo'ldi, nega MFA to'smadi, nega alert kechikdi? Har javob **contributing factor**: hodisani mumkin qilgan yoki og'irlashtirgan sharoit. "Nega" savolini odam xatosi bilan to'xtatmang: keyingi savol "tizim bu xatoni nega qabul qildi".

Hindsight (natijani bilgandan keyin hammasi ravshan ko'rinishi) tahlilni buzadi. Shuning uchun timeline'ga har qaror paytida tahlilchi ko'rgan ma'lumot yoziladi: alert matni, navbatdagi boshqa ishlar, qaysi dashboard ochiq edi.

### Choralar

Yaxshi chora tizimni o'zgartiradi va bajarilgani tekshiriladi. Kuchiga ko'ra tartiblash foydali: xatoni imkonsiz qiladigan (phishing'ga chidamli MFA) - avtomatik to'sadigan - tez aniqlaydigan (yangi qoida) - qo'llanma va o'qitish. Oxirgisi eng zaifi, lekin ba'zan yagona imkoniyat. "Ehtiyotroq bo'lish" chora emas.

Har chora egasi, muddati, o'lchovi va backlog'dagi yozuvi bilan yuradi. Bajarilmaydigan chora ongli xavf qabuliga aylanadi: kim, nega, qachongacha. ATT&CK bo'yicha topilgan qamrov bo'shlig'i detection backlog'iga (31-dars), playbook kamchiligi esa playbook'ga qaytadi (89-92-darslar).

### NIST ko'rinishi

SP 800-61r3 saboqlarni CSF 2.0 ning Identify funksiyasidagi takomillashtirish (`ID.IM`) toifasiga qo'yadi: jarayonlarni bajarishdan chiqqan yaxshilanishlar barcha funksiyalarga qaytadi. Hujjat saboqlarni tiklash tugashini kutmasdan ulashishni ham ta'kidlaydi.

### Hujjat maxfiyligi

Postmortem tafsilotlari (zaif joy, login, loglar) ichki va cheklangan hujjat. Tashqariga uning xulosasi 88-darsdagi qoidalar bilan chiqadi. Shaxsga doir ma'lumot kerakli doirada yoziladi.

### Yig'ilishni qanday o'tkazish

Yig'ilishdan oldin egasi loyihani tayyorlab yuboradi: faktlar va timeline yig'ilishda emas, undan oldin tekshiriladi. Yig'ilishning o'zi savollarga sarflanadi: qayerda ikkilandik, qaysi ma'lumot kech keldi, qaysi qadam kutilganidan boshqacha ishladi, yana shunday bo'lsa nimani birinchi ko'rgimiz kelardi. Moderator hodisada qatnashmagan odam bo'lsa yaxshi: u "nega" savollarini tabiiy beradi va bahsni shaxsga o'tishidan saqlaydi. Ishtirokchilarga oldindan aytiladi: maqsad baho qo'yish emas.

Ayblovsiz til mashqi foydali. "Administrator qoidani noto'g'ri yozdi" o'rniga "qoida sinovsiz ishlab chiqarishga o'tdi, chunki ko'rib chiqish qadami yo'q edi". Ikkinchi jumla tuzatiladigan narsani ko'rsatadi. Ism kerak bo'lsa rol bilan yozing ("navbatchi L1"), qaror kimniki ekani esa harakatning o'zidan ko'rinadi.

### Deyarli yuz bergan hodisalar

Zarar bo'lmagan, lekin omad bilan to'xtagan holatlar (near miss) arzon saboq manbai. Spraying muvaffaqiyatsiz tugagan, shifrlash boshlanmasdan alarm chalingan, noto'g'ri host ajratilishiga bir qadam qolgan holat qisqa shaklda yoziladi. Ularni yig'ib oyda bir ko'rish takrorlanayotgan naqshni ochadi: bitta log manbasi doim kechikadi, bitta playbook qadami doim qo'lda to'ldiriladi.

### Choralarni ulash

Har chora qaysi contributing factor'ni yopishini ko'rsatsin. Omil yonida chora bo'lmasa, uni yo qabul qiling, yo ortiqcha deb o'chiring. Chora yonida omil bo'lmasa, u hodisadan emas, eski istakdan kelgan.

| Contributing factor | Chora turi | Tekshiruv |
|---|---|---|
| Push MFA raqam so'ramaydi | to'sadigan sozlama | sozlama eksporti va sinov kirishi |
| Alert 47 daqiqa navbatda | navbat va severity qoidasi | oylik MTTA p90 |
| Playbook'da pochta qoidasi yo'q | playbook qadami | tabletop mashqida o'tkazish |
| Pochta audit logi qisqa saqlanadi | retention | eski yozuvni so'rab ko'rish |

### Saboqni boshqalarga yetkazish

Tahlil bitta papkada qolsa, foydasi ishtirokchilar bilan tugaydi. Qisqa xulosa (nima bo'ldi, nima o'zgardi, sizga nima tegishli) kengroq jamoaga yuboriladi, tafsilot esa kirishi cheklangan joyda qoladi. Hodisalarni bir xil teglar bilan saqlang (kirish yo'li, yetishmagan manba, playbook), shunda yarim yildan keyin "qaysi sharoit eng ko'p takrorlandi" degan savolga javob beriladi. Bu javob zaiflik rejasi (104-dars) va detection backlog ustuvorligiga (31-dars) kiradi. Yangi xodimlar uchun tanlangan postmortem'lar o'qitish materiali bo'lib ham xizmat qiladi.

## Misol: choralar, vaqtlar, bo'shliqlar

`soc.ir.checkActions` chora yozuvining shaklini tekshiradi.

```soc run
const items = [
  { action: "Xodimlar ehtiyotroq bo'lsin" },
  { action: "Tahlilchi xatosi uchun eslatma" },
  { action: "Push MFA'ga raqam moslashtirish yoqilsin", owner: "IT", due: "2026-04-15", measure: "identity sozlamasi eksporti" },
];
for (const p of soc.ir.checkActions(items)) console.log(p.item + 1, p.problem);
```

```text
1 egasi yo'q
1 muddati yo'q
1 o'lchovi (bajarilganini qanday bilamiz) yo'q
1 noaniq: tizim o'zgarishini yozing
2 egasi yo'q
2 muddati yo'q
2 o'lchovi (bajarilganini qanday bilamiz) yo'q
2 ayblovchi ifoda (blameless emas)
```

Birinchi yozuv noaniq va egasiz, ikkinchisi odamni ayblaydi, uchinchisi shakl talabini bajaradi. Funksiya chora haqiqatan foydali ekanini bilmaydi.

Ikkinchi blok bir nechta hodisaning vaqtlarini yig'adi. Qiymatlar namuna.

```soc run
const t = (h) => soc.time.parse(`2026-03-03T${h}:00Z`);
const list = [
  { start: t("18:00"), detected: t("18:13"), acked: t("19:00"), contained: t("19:20"), resolved: t("23:00") },
  { start: t("09:00"), detected: t("09:05"), acked: t("09:09"), contained: t("09:30"), resolved: t("12:00") },
  { start: t("02:00"), detected: t("02:30"), acked: t("02:36") },
];
const m = soc.ir.metrics(list);
for (const [k, v] of Object.entries(m)) console.log(k, "n", v.n, "median", v.median / 60, "daqiqa");
```

```text
mttd n 3 median 13 daqiqa
mtta n 3 median 6 daqiqa
mttc n 2 median 46 daqiqa
mttr n 2 median 231 daqiqa
```

`n` farqi muhim: ochiq hodisa MTTC va MTTR ga kirmaydi (7-dars). Uchta hodisadan xulosa chiqarmang, lekin birinchi hodisadagi 47 daqiqalik kutish tahlil mavzusi.

### Mashq: eng uzun bo'shliq

Tahlilni eng uzoq kutilgan joydan boshlang.

```soc run
type Entry = { at: string; what: string };

function longestGap(timeline: Entry[]) {
  // TODO: hozir faqat birinchi ikki yozuv olinadi va saralanmaydi
  if (timeline.length < 2) return null;
  const [a, b] = timeline;
  return { from: a.what, to: b.what, minutes: (soc.time.parse(b.at) - soc.time.parse(a.at)) / 60 };
}

console.log(longestGap([
  { at: "2026-03-03T18:13:00Z", what: "kirish" },
  { at: "2026-03-03T18:15:00Z", what: "alert" },
  { at: "2026-03-03T19:02:00Z", what: "triage boshlandi" },
  { at: "2026-03-03T19:20:00Z", what: "akkaunt o'chirildi" },
]));
```

```soc test
const E = (h, what) => ({ at: `2026-03-03T${h}:00Z`, what });
const tl = [E("18:13", "a"), E("18:15", "b"), E("19:02", "c"), E("19:20", "d")];
check("eng uzun oraliq", () => { const g = longestGap(tl); return g.from === "b" && g.to === "c" && g.minutes === 47; });
check("tartibsiz kirish", () => longestGap([tl[3], tl[0], tl[2], tl[1]]).minutes === 47);
check("teng bo'lsa birinchisi", () => longestGap([E("10:00", "x"), E("10:10", "y"), E("10:20", "z")]).from === "x");
check("kam yozuvda null", () => longestGap([E("10:00", "x")]) === null && longestGap([]) === null);
check("boshqa ma'lumot", () => longestGap([E("08:00", "p"), E("08:05", "q"), E("11:05", "r")]).to === "r");
```

### Timeline'ni yig'ish

Postmortem timeline'i uchta manbadan tuziladi: loglardagi vaqtlar, hodisa paytida yuritilgan jurnal va chat yozuvlari, odamlarning eslashi. Ular teng emas. Log vaqtlari aniq, lekin soat og'ishi va vaqt mintaqasi tekshirilgan bo'lishi kerak (10-dars). Jurnal qaror sababini beradi. Xotira eng zaifi: uni log bilan tasdiqlang yoki "eslashga ko'ra" deb belgilang. Har qatorda hodisaning o'zi va jamoa uni qachon ko'rgani alohida tursa, aniqlash va javob kechikishi ko'rinadi.

Ta'sir bo'limida ham xuddi shunday aniqlik kerak. "Xizmat bir oz ishlamadi" o'rniga qaysi xizmat, qancha vaqt, nechta foydalanuvchi va qaysi ma'lumot; o'lchab bo'lmagan qismi "noma'lum, chunki shu log yo'q" deb yoziladi. Bunday qator o'zi chora manbai.

Oxirida ikki savol bering: nima bizni qutqardi va u keyingi safar ham ishlaydimi; agar hodisa tunda, ta'til kuni yoki asosiy mutaxassis yo'qligida bo'lganida nima boshqacha kechar edi. Bu javoblar ko'pincha asosiy choralardan qimmatroq: ular hali yuz bermagan nosozlikni ko'rsatadi.

### Misol: akkaunt hodisasi tahlili

Muammodagi holatni yozib ko'raylik. Timeline: kirish, alert, 47 daqiqadan keyin triage, undan keyin akkauntni o'chirish. Contributing factor'lar: push tasdiqlash raqam so'ramaydi; kechki smenada navbatda shu payt boshqa ko'p alert bor edi (buni jurnaldan tekshirish kerak); alert matni muvaffaqiyatli kirishni urinishdan ajratmaydi; playbook pochta qoidasini tilga olmaydi. Choralar shu to'rttasiga mos: MFA sozlamasi (IT), "seriyadan keyingi muvaffaqiyat" uchun alohida yuqori severity (detection muhandisi), alert matniga sessiya va qurilma maydoni (SIEM egasi), playbook'ga `mailrules` qadami (IR egasi). Har biriga muddat va tekshiruv yoziladi. "Tahlilchi tezroq bo'lsin" degan band ro'yxatga kirmaydi.

## Qachon qo'llamaslik kerak

**Har yopilgan alertga to'liq postmortem yozmang.** Hujjat charchog'i haqiqiy saboqni ko'mib tashlaydi. Mezondan foydalaning.

**Intizom ishiga aylantirmang.** Agar qasddan qilingan buzilish yoki huquqiy masala chiqsa, u blameless tahlildan ajratiladi va tegishli jarayonga beriladi.

**Raqamni maqsad qilmang.** MTTA pasayishi shoshib yopish evaziga bo'lsa, zarar. Sifatni tekshiring (7-dars).

**Yigirma chora yozmang.** Eng ko'p xavfni kamaytiradigan uch-beshtasini tanlang, qolganlari ongli ravishda keyinga.

**Faqat muvaffaqiyatsizlikni yozmang.** Ishlagan narsa ham saqlanishi kerak, aks holda keyingi optimallashtirish uni olib tashlaydi.

## Amalda nima qilish kerak

- postmortem mezoni, shablon va egani IR rejaga kiriting;
- hodisa paytida yuritilgan jurnaldan timeline'ni tayyorlang, yig'ilishdan oldin yuboring;
- yig'ilishni moderator boshqarsin, "kim" emas "qanday sharoitda" deb so'rasin;
- har chorani kuzatuv tizimiga kiriting va oyda bir ko'rib chiqing;
- natijani tabletop mashqiga (83-dars) va detection backlog'iga qaytaring;
- yakuniy hujjatni ko'rib chiqing: ma'lumot to'liqmi, ta'sir baholanganmi, sabablar yetarli chuqurmi, choralar mosmi, kimga ulashildi.

## Xulosa

- Postmortem mezoni oldindan belgilanadi va blameless ruhda o'tadi.
- Bitta ildiz sabab o'rniga hodisani mumkin qilgan sharoitlar yoziladi.
- Chora egasi, muddati, o'lchovi bilan tizimni o'zgartiradi.
- Choralar kuzatiladi; bajarilmagani ongli xavf sifatida qayd etiladi.
- Keyingi modul raqamli forensikani boshlaydi: dalil va chain of custody.
