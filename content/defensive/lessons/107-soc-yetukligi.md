---
n: 107
slug: soc-yetukligi
title: "SOC yetukligi: SOC-CMM, kadrlar, charchoq va budjet"
summary: "24/7 post uchun odam soni, alert yuklamasi va navbat bandligi, charchoqni kamaytirish, tashqi SOC bilan mas'uliyat bo'linishi, SOC-CMM domenlari va darajalari, budjetni bo'shliqdan asoslash."
duration: 45
sources:
  - id: soc-cmm
    note: "SOC-CMM modeli: besh domen (business, people, process, technology, services), yetuklik va imkoniyat darajalari"
  - id: mitre-11-strategies
    note: "11 strategiya, jumladan tuzilmani ehtiyojga moslash, xodimlarni yollash va o'stirish, samaradorlikni o'lchash; xodim almashinuviga oldindan tayyorlanish"
  - id: nist-nice
    note: "NICE Framework: ish rollari va ko'nikmalar uchun umumiy til"
quiz:
  - q: "Rahbar \"bitta tungi post uchun bitta odam yollaymiz\" deydi. Nima noto'g'ri?"
    options:
      - "Haftada 168 soatlik bitta postni yopishga 5 kishidan ko'p kerak"
      - "Tungi postda qonunan ikki kishi kerak, bitta birlik ochib bo'lmaydi"
      - "Post haftada 40 soat, shuning uchun 2 kishi ta'til bilan ham yetadi"
      - "Tunda alert kam, telefondagi navbatchi yetarli, post shart emas"
    answer: 0
    explain: "168 / 40 = 4.2 faqat ta'tilsiz hisob. Mavjudlik 0.8 bo'lsa 5.25, yuqoriga yaxlitlansa 6 kishi."
  - q: "Bandlik 1.19 chiqdi. Bu nimani bildiradi?"
    options:
      - "Tahlilchilar alertni rejadagidan 19 foiz tezroq yopmoqda"
      - "Navbatdagi alertlarning 19 foizi false positive bo'lib, qayta ochilmoqda"
      - "Kelayotgan ish mavjud vaqtdan ko'p, shuning uchun navbat o'sadi"
      - "Jamoada 19 foiz zaxira bor, kutilmagan to'lqin shunga sig'adi"
    answer: 2
    explain: "1 dan katta bandlikda barqaror holat yo'q. Yo alert kamaytiriladi, yo vaqt qisqartiriladi, yo odam qo'shiladi."
  - q: "Bandlik yuqori. Eng avval nima qilinadi?"
    options:
      - "Darhol ikki kishi yollanadi, chunki bandlik faqat shtat soniga bog'liq"
      - "Shovqinli qoida va qo'l ishi tahlil qilinib, shtat qayta hisoblanadi"
      - "Past darajali alertlar o'chiriladi, chunki ular hodisaga aylanmaydi"
      - "Har alertga 2 daqiqalik chegara qo'yilib, undan oshgani avtomatik yopiladi"
    answer: 1
    explain: "Yuklama sifatini tuzatish arzon va tez. Ko'r-ko'rona o'chirish ko'r nuqta ochadi, vaqt chegarasi esa yuzaki yopishga olib keladi."
  - q: "Tashqi SOC (MSSP) bilan shartnomada eng muhim band qaysi?"
    options:
      - "Provayder dashboard'i va oylik hisobot shablonining tafsiloti"
      - "Hodisa oqibatigacha barcha mas'uliyat provayderga o'tishi"
      - "Provayder ishlatadigan SIEM brendi va uning litsenziya qilingan hajmi"
      - "Qaror va containment huquqi, javob vaqti, loglar egaligi va chiqish tartibi"
    answer: 3
    explain: "Monitoringni topshirish mas'uliyatni topshirmaydi. Aktiv egasi, ajratish ruxsati va dalil kimda qolishi yozilmasa hodisada vaqt yo'qoladi."
  - q: "SOC-CMM o'z-o'zini baholashda o'rtacha ball o'sdi, lekin tungi alertlar 6 soat kutmoqda. Qaysi xulosa to'g'ri?"
    options:
      - "Yetuklik o'sgan, demak tungi kutish ham o'zi kamayib boradi"
      - "O'rtacha zaif joyni yashiradi; domen va navbat vaqti bilan o'qiladi"
      - "SOC-CMM operatsion natijani o'lchamaydi, shuning uchun undan voz kechish kerak"
      - "Kutishni kamaytirish uchun eng yuqori ball olgan domenga yana sarmoya kiritiladi"
    answer: 1
    explain: "Yetuklik bahosi jarayon va imkoniyatni tasvirlaydi, natijani emas. Eng past domen va navbat vaqti qarorni belgilaydi."
  - q: "Yangi vosita uchun budjet so'raysiz. Eng kuchli asos qaysi?"
    options:
      - "Vosita bozorda eng ko'p tanilgan va yirik tashkilotlar tomonidan ishlatilishi"
      - "Qo'shni tashkilot shu vositani sotib olgani va undan mamnun ekani"
      - "Aniq bo'shliq, tegishli aktiv, hozirgi o'lchov va kutilayotgan o'zgarish"
      - "Yetuklik balli pastligi va vositaning uni ko'tarishi"
    answer: 2
    explain: "Rahbar xavf va natijani baholaydi. O'lchanadigan oldin va keyin bo'lmasa, xarid foydasi keyin ham isbotlanmaydi."
task:
  title: "Shtat rejasi"
  prompt: |
    `plan(o)` funksiyasini yozing. Kirish: `alertsPerDay`, `minutesPerAlert`, `productive` (ish vaqtining alertga ketadigan ulushi), `availability` (ta'til va kasallikdan keyin qoladigan ulush).

    1. Kuniga kerakli soat: `alertsPerDay * minutesPerAlert / 60`.
    2. `seats`: bandlik 0.8 dan oshmaydigan eng kichik butun post soni (bitta post kuniga `24 * productive` soat beradi), kamida 1.
    3. `people`: `seats * 168 / (40 * availability)` ni yuqoriga yaxlitlang.

    Natija: `{ seats, people }`.
  lang: ts
  starter: |
    type Load = { alertsPerDay: number; minutesPerAlert: number; productive: number; availability: number };

    function plan(o: Load): { seats: number; people: number } {
      // TODO: hozir ta'til, tungi smena va zaxira bandlik hisobga olinmaydi
      const seats = Math.ceil((o.alertsPerDay * o.minutesPerAlert) / 60 / 8);
      return { seats, people: seats };
    }

    console.log(plan({ alertsPerDay: 120, minutesPerAlert: 20, productive: 0.7, availability: 0.8 }));
  solution: |
    type Load = { alertsPerDay: number; minutesPerAlert: number; productive: number; availability: number };

    function plan(o: Load): { seats: number; people: number } {
      const need = (o.alertsPerDay * o.minutesPerAlert) / 60;
      const seats = Math.max(1, Math.ceil(need / (24 * o.productive * 0.8) - 1e-9));
      const people = Math.ceil((seats * 168) / (40 * o.availability) - 1e-9);
      return { seats, people };
    }

    console.log(plan({ alertsPerDay: 120, minutesPerAlert: 20, productive: 0.7, availability: 0.8 }));
  solutionNotes: |
    - 0.8 chegarasi zaxira: tasodifiy to'lqin va hodisa ishi uchun. Bu kurs qiymati, standart emas.
    - `seats` - bir vaqtda o'tiradigan odam, `people` - shu postlarni 24/7 to'ldiradigan shtat.
    - Alert kam bo'lsa ham bitta post kerak: 24/7 qamrov hajmdan emas, va'dadan kelib chiqadi.
    - `1e-9` suzuvchi nuqta xatosi butun sonni bittaga oshirib yubormasligi uchun.
  checklist:
    - "Post soni bandlik chegarasi bilan"
    - "Kamida bitta post"
    - "Shtat 168 soat va mavjudlikdan hisoblanadi"
---

## Muammo

Avtopark rahbariyati "bizda 24/7 SOC bo'lsin" deb qaror qiladi va ikki tahlilchi yollaydi. Uch oydan keyin manzara shunday: tunda telefon navbatchida, navbatchi uxlamaydi, navbatda yuzlab yopilmagan alert, bittasi ishdan ketish arizasini yozgan. Vosita bor, qoidalar bor, yetishmagani odam soati va ularni to'g'ri taqsimlash.

SOC yetukligi vosita sonida emas. U savolga javob: va'da qilingan ishni shu odamlar bilan, charchamasdan va takrorlanadigan sifatda bajara olamizmi?

## Asosiy g'oya

### Post va odam

**Post** (seat) bir vaqtda ishlayotgan bitta o'rin. Uzluksiz bitta post haftada 168 soat. Bitta xodim 40 soat ishlaydi, uning bir qismi ta'til, kasallik va o'qishga ketadi. Shuning uchun (kurs hisobi, standart talabi emas):

```text
kerakli odam = post x 168 / (haftalik soat x mavjudlik)
```

Mavjudlik 0.8 bo'lsa bitta post 5.25, ya'ni 6 kishi. Bu hisobda smena topshirish, ikkinchi fikr va ta'til ustma-ust tushishi hali yo'q. Tanho tungi tahlilchi uchun dam olish, xato tekshiruvi va favqulodda holatda yordam ham o'ylanadi.

### Yuklama va bandlik

Ikkinchi hisob ish hajmi:

```text
bandlik = (kuniga alert x bitta alertga daqiqa / 60) / (post x 24 x unumli ulush)
```

Unumli ulush 1 emas: yig'ilish, hujjat, qoida ishi va tanaffus bor. Bandlik 1 dan oshsa navbat o'sishdan to'xtamaydi. 1 ga yaqinlashganda ham kutish keskin uzayadi (7-darsdagi Little qonuni va M/M/c). Zaxira kerak, chunki alert bir tekis kelmaydi va haqiqiy hodisa tahlilchini soatlab band qiladi.

### Charchoq

Alert charchog'i irodaning emas, tizimning belgisi: bir xil shovqinli alert yuzinchi marta kelsa, odam uni o'qimasdan yopadi. Kamaytirish yo'llari tartib bilan:

1. eng ko'p alert beradigan qoidalarni tuzatish yoki birlashtirish (36 va 37-darslar);
2. enrichment va takroriy qadamlarni avtomatlashtirish (93-dars);
3. smena jadvalini ketma-ket tunlarsiz tuzish, hodisadan keyin dam;
4. tahlilchiga faqat navbat emas, qoida, hunting va mashq vaqti;
5. xatoni ayblamasdan tahlil qilish (94-dars).

MITRE "11 Strategies of a World-Class Cybersecurity Operations Center" xodimlarni yollash bilan birga o'stirishni va almashinuvga oldindan tayyorlanishni alohida strategiya qismi qiladi: bilim bitta odamning boshida qolmasin. Bu runbook, qaror jurnali va juft ishlash degani.

## Chuqurroq: model, tashqi SOC va budjet

### SOC-CMM

**SOC-CMM** (Rob van Os) SOC uchun yetuklik modeli va o'z-o'zini baholash vositasi. U besh domenga bo'linadi:

| Domen | Savol misoli (kurs talqini) |
|---|---|
| Business | SOC nimaga xizmat qiladi, kim buyurtmachi |
| People | rollar, ko'nikmalar, o'qish, ushlab qolish |
| Process | triage, eskalatsiya, hisobot, o'zgarish |
| Technology | SIEM, endpoint va avtomatlashtirish imkoniyatlari |
| Services | monitoring, hodisaga javob, hunting va boshqa xizmatlar |

Yetuklik hamma besh domenda 0 dan 5 gacha baholanadi (Non-existent, Initial, Managed, Defined, Quantitatively Managed, Optimizing); technology va services domenlarida qo'shimcha imkoniyat (capability) darajasi 0 dan 3 gacha. Laboratoriyadagi `soc.program.maturity` bundan farqli, kursning 0-4 shkalasi: u g'oyani ko'rsatadi, SOC-CMM bahosini bermaydi.

Ball maqsad emas. Har domen uchun maqsad darajasi SOC xizmatidan kelib chiqadi: uch kishilik jamoaga hamma joyda 5 kerak emas.

### O'z jamoamizmi yoki tashqi

| Model | Kuchli tomoni | Xavfi |
|---|---|---|
| Ichki | aktiv va biznesni biladi | 24/7 uchun shtat qimmat |
| Tashqi (MSSP yoki MDR) | tez boshlanadi, tungi qamrov | kontekst kam, ko'p alert qaytib keladi |
| Aralash | tunni tashqi, tergov va qarorni ichki oladi | chegarada ish tushib qolishi mumkin |

Tashqi provayderga kuzatuv topshiriladi, mas'uliyat emas. Shartnomada yozilsin: qaysi manbalar, qaysi alert kimga, javob vaqti va uning o'lchovi, hostni ajratish yoki akkauntni bloklash huquqi, loglar qayerda saqlanadi va kimniki, hodisada dalil, shartnoma tugaganda ma'lumot qaytishi. Loglarda shaxsga doir ma'lumot bor, shuning uchun uchinchi tomonga uzatish asoslari 2-darsdagi tartibda tekshiriladi.

### Budjet

Budjet uch qatordan iborat: odam (eng katta va eng sekin o'zgaradigan), ma'lumot va vosita (hajmga bog'liq, 21 va 22-darslar), o'qish va mashq (birinchi qisqartiriladigan, natijasi kech ko'rinadigan). So'rovni bo'shliqdan boshlang: nima ko'rinmaydi yoki kechikadi, qaysi aktivga tegadi, hozirgi o'lchov qancha, xarajatdan keyin qancha bo'ladi. NICE Framework ish rollari va vazifalarni umumiy tilda nomlaydi; vakansiya va o'qish rejasini shu rollar asosida yozish "universal xavfsizlikchi" izlashdan aniqroq.

### Darajalar va navbat tuzilmasi

Kichik jamoada "1, 2, 3-daraja" bo'linishi qat'iy bo'lishi shart emas. Muhimi har alert uchun kim birinchi ko'radi, qachon yuqoriga beriladi va qaror huquqi kimda. Darajalar orasidagi topshirishda kontekst yo'qolmasin: alert kartasida ko'rilgan dalil, sinalgan taxmin va ochiq savol yozilsin. Smena topshirig'i ham shu: ochiq hodisalar, kutilayotgan javoblar, vaqtincha o'chirilgan qoida va uni kim qaytaradi.

### Nimani o'lchash

SOC ishini bitta son bilan o'lchab bo'lmaydi. Kichik to'plam yetadi (kurs tavsiyasi):

| O'lchov | Nima ko'rsatadi | Tuzoq |
|---|---|---|
| Kuniga alert va false positive ulushi | shovqin | qoidani o'chirib "yaxshilash" |
| MTTD va MTTR (7-dars) | tezlik | o'rtacha dumni yashiradi |
| Qoplangan manbalar ulushi | ko'rlik | manba bor, maydon yo'q |
| Smenadagi band soat va tungi chaqiruv soni | charchoq xavfi | yashirin qo'shimcha ish yozilmaydi |
| Xodim almashinuvi va o'qish soati | barqarorlik | natija kech ko'rinadi |

O'lchovni jamoaga qarshi ishlatmang: odam baholanishini sezgan zahoti son yaxshilanadi, ish emas.

### FTE va capability

Hisobda **FTE** (full-time equivalent) to'liq stavkaga keltirilgan birlik: ikkita yarim stavka bitta FTE, lekin bitta uzluksiz postni ikki yarim stavka hech qachon yopmaydi. SOC-CMM dagi **capability level** esa texnologiya va xizmat nima qila olishini o'lchaydi, yetuklik darajasi esa bu ish qanchalik tartibli va takrorlanadigan ekanini. Ikkisi ajraladi: imkoniyati keng SIEM hech kim yozib qo'ymagan tartibda ishlatilishi mumkin.

## Misol: Avtopark hisobi

Avval 24/7 uchun shtat.

```soc run
for (const seats of [1, 2]) {
  for (const availability of [1, 0.8]) {
    const r = soc.program.fte({ seats, availability });
    console.log(`post=${seats} mavjudlik=${availability}: ${r.exact} -> ${r.people} kishi`);
  }
}
```

```text
post=1 mavjudlik=1: 4.2 -> 5 kishi
post=1 mavjudlik=0.8: 5.25 -> 6 kishi
post=2 mavjudlik=1: 8.4 -> 9 kishi
post=2 mavjudlik=0.8: 10.5 -> 11 kishi
```

Endi yuklama. Faraz: kuniga 120 alert, har biriga 20 daqiqa, ikki post. Keyin qoidalarni tozalab alertni 70 ga tushiramiz.

```soc run
for (const [nom, alertsPerDay, minutesPerAlert] of [["hozir", 120, 20], ["qoida tozalangan", 70, 20], ["va enrichment", 70, 12]]) {
  const r = soc.program.load({ alertsPerDay, minutesPerAlert, seats: 2 });
  console.log(nom.padEnd(17), "bandlik:", r.utilization, "| kuniga ortib qoladi:", r.backlogPerDay, "|", r.status);
}
for (const c of [3, 4, 5]) {
  const q = soc.ir.mmc(12, 4, c);
  console.log(`soatiga 12 alert, ${c} tahlilchi: barqaror=${q.stable} rho=${q.rho}` + (q.stable ? ` kutish=${Math.round(q.wq * 60)} daqiqa` : ""));
}
```

```text
hozir             bandlik: 1.19 | kuniga ortib qoladi: 19 | yetishmaydi
qoida tozalangan  bandlik: 0.694 | kuniga ortib qoladi: 0 | yetarli
va enrichment     bandlik: 0.417 | kuniga ortib qoladi: 0 | yetarli
soatiga 12 alert, 3 tahlilchi: barqaror=false rho=1
soatiga 12 alert, 4 tahlilchi: barqaror=true rho=0.75 kutish=8 daqiqa
soatiga 12 alert, 5 tahlilchi: barqaror=true rho=0.6 kutish=2 daqiqa
```

Birinchi qatorda ikki post yetmaydi va har kuni 19 alert ortib qoladi: bir oyda bir necha yuz. Qoida va enrichment ishi odam qo'shmasdan bandlikni chegaradan pastga tushiradi. Ikkinchi qism: bandlik 1 ga teng bo'lganda (3 tahlilchi) navbat barqaror emas, bitta qo'shimcha odam kutishni bir necha daqiqaga tushiradi. M/M/c tasodifiy kelish va xizmat vaqti farazi bilan ishlaydi, real navbat to'lqinli va ustuvorlikli, shuning uchun raqam yo'nalish beradi, jadval emas.

Yetuklik bahosi:

```soc run
const m = soc.program.maturity({ business: 2, people: 1, process: 2, technology: 3, services: 1 }, 3);
console.log("o'rtacha:", m.average, "| eng zaif:", m.weakest.join(", "));
soc.table(m.rows);
```

```text
o'rtacha: 1.8 | eng zaif: people, services
 area       | level | name               | gap
------------+-------+--------------------+-----
 people     | 1     | tartibsiz          | 2
 services   | 1     | tartibsiz          | 2
 business   | 2     | hujjatlashtirilgan | 1
 process    | 2     | hujjatlashtirilgan | 1
 technology | 3     | o'lchanadigan      | 0
```

O'rtacha 1.8 "o'rtacha yaxshi" deb eshitiladi, lekin odamlar va xizmatlar 1 darajada. Texnologiya maqsadga yetgan: yana bir vosita eng zaif joyni yopmaydi.

### Mashq: shtat rejasi

```soc run
type Load = { alertsPerDay: number; minutesPerAlert: number; productive: number; availability: number };

function plan(o: Load): { seats: number; people: number } {
  // TODO: hozir ta'til, tungi smena va zaxira bandlik hisobga olinmaydi
  const seats = Math.ceil((o.alertsPerDay * o.minutesPerAlert) / 60 / 8);
  return { seats, people: seats };
}

console.log(plan({ alertsPerDay: 120, minutesPerAlert: 20, productive: 0.7, availability: 0.8 }));
```

```soc test
const o = (alertsPerDay, minutesPerAlert, productive = 0.7, availability = 0.8) => ({ alertsPerDay, minutesPerAlert, productive, availability });
check("asosiy misol: 3 post", () => plan(o(120, 20)).seats === 3);
check("asosiy misol: 16 kishi", () => plan(o(120, 20)).people === 16);
check("alert kam bo'lsa ham bitta post", () => plan(o(3, 10)).seats === 1 && plan(o(3, 10)).people === 6);
check("zaxira bandlik 0.8", () => plan(o(100, 8.5, 0.7)).seats === 2);
check("mavjudlik past bo'lsa shtat ko'p", () => plan(o(120, 20, 0.7, 0.6)).people === 21);
```

### Yetuklikni bir yilda ko'tarish

Baholash bitta slaydga aylanib qolmasin. Undan qisqa reja chiqaring: eng zaif domendan bitta yoki ikkita ish, egasi, muddati va tayyor bo'lganini ko'rsatadigan belgi. Masalan people domenida: har alert turi uchun yozilgan runbook, yangi xodim uchun kirish rejasi, oylik juft tahlil. Services domenida: hodisaga javob xizmatining chegarasi va javob vaqti yozilgan, rahbariyat tasdiqlagan.

Keyingi baholashda xuddi shu savollarni bir xil odam yoki bir xil mezon bilan so'rang, aks holda ballning o'sishi kayfiyatni o'lchaydi. O'z-o'zini baholash optimistik bo'lishga moyil, shuning uchun har javobga dalil so'rang: hujjat, yozuv yoki namoyish. "Qilamiz" va "qilganimizni ko'rsata olamiz" orasidagi farq aynan auditda so'raladigan farq (108-dars).

## Qachon qo'llamaslik kerak

**24/7 ni odat bo'yicha va'da qilmang.** Tunda javob beradigan odam va vakolat bo'lmasa, kecha kelgan alert baribir ertalab ko'riladi. Ish vaqtida monitoring va tunda faqat kritik alert uchun chaqiruv halolroq tanlov bo'lishi mumkin.

**Yetuklik ballini KPI qilmang.** Ball uchun yozilgan hujjat ko'payadi, navbat o'zgarmaydi.

**Tahlilchini alert soni bilan baholamang.** Tez va ko'p yopish mukofotlansa, sifat tushadi va haqiqiy hodisa false deb yopiladi.

**Formulani va'da sifatida ko'rsatmang.** Bir yillik hodisa to'lqini, ketgan xodim va yangi manba hisobni o'zgartiradi. Raqamni farazlari bilan bering.

**Muammoni faqat yollash bilan yechmang.** Shovqinli qoidalar o'zgarmasa, yangi odam ham o'sha navbatda charchaydi.

### Ko'p uchraydigan xatolar

| Xato | Nega zararli | O'rniga |
|---|---|---|
| Ikki tahlilchi bilan 24/7 va'da qilish | dam olish, ta'til va kasallik yopilmaydi | formula bo'yicha shtat yoki qamrovni toraytirish |
| Alertni tez yopishni maqtash | haqiqiy hodisa o'qilmay yopiladi | yopish sababi sifatidan namuna tekshiring |
| Vosita sotib olib, odam va jarayonni unutish | yangi navbat, o'sha jamoa | avval eng zaif domen |
| Tashqi provayderga o'tib, o'z javobgarligini unutish | alert keladi, qaror beradigan yo'q | ichki egasi va eskalatsiya kelishuvi |

### Rahbariyatga bir sahifa

Avtopark misoli bo'yicha bir sahifalik taklif shunday yoziladi: hozir bandlik 1.19 va har kuni alert ortib qoladi; birinchi qadam eng shovqinli qoidalarni tozalash va enrichment (model bo'yicha bandlik 0.417 gacha tushadi, buni bir oydan keyin o'lchab tekshiramiz); uzluksiz qamrov kerak bo'lsa bitta post uchun 6 kishi yoki tungi vaqt uchun tashqi provayder; qaysi variant tanlansa, nima qamralmay qolishi ochiq yozilgan. Qaror rahbariyatniki, faraz va cheklovlar sizniki.

## Amalda nima qilish kerak

- va'da qilingan qamrovni yozing: qaysi soatlar, qaysi alert, qancha vaqtda javob;
- kuniga alert, mediana ishlov vaqti va bandlikni oyda bir o'lchang;
- har oy eng shovqinli beshta qoidaga egasi va tuzatish muddati;
- smena jadvali, zaxira navbatchi va hodisadan keyin dam olish qoidasi;
- yiliga bir marta domenlar bo'yicha baholash, har domenga maqsad darajasi va bitta ish;
- budjet so'rovida oldin va keyin o'lchovi.

## Xulosa

- Uzluksiz bitta post ta'til hisobiga 6 kishi atrofida shtat talab qiladi.
- Bandlik 1 dan oshsa navbat o'sadi; zaxirasiz jadval to'lqinga chidamaydi.
- Charchoqni avval shovqin va qo'l ishini kamaytirib davolang, keyin shtat qo'shing.
- SOC-CMM besh domenni baholaydi; o'rtacha ball zaif domenni yashiradi.
- Tashqi SOC kuzatuvni oladi, mas'uliyat va qaror huquqi shartnomada aniq qoladi.
