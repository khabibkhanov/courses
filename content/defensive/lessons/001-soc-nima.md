---
n: 1
slug: soc-nima
title: "Kurs, laboratoriya va SOC nima: blue team rollari va ish kuni"
summary: "Kurs tuzilishi va brauzerdagi `soc` laboratoriyasi: o'ylab topilgan Avtopark MChJ'ning sintetik loglari va ularga yashirilgan hujum ssenariylari. SOC nima qiladi, kimlar ishlaydi va ish kuni qanday o'tadi (MITRE va NICE bo'yicha). Event, alert va incident farqi bitta kunlik logda ko'rsatiladi: 3283 ta hodisadan bitta alertga, undan haqiqiy incidentga."
duration: 50
sources:
  - id: mitre-11-strategies
    note: "SOC ta'rifi (0-bob, 0.1.1), SOC va NOC farqi (0.1.3), incident va event nisbati, 11 strategiya nomlari"
  - id: nist-gloss-soc
    note: "Glossariy yozuvi: SOC qisqartmasini ishlatadigan NIST nashrlari ro'yxati; sahifada alohida ta'rif matni yo'q"
  - id: nist-nice
    note: "NICE Framework ish rollari: Defensive Cybersecurity, Incident Response, Digital Forensics, Threat Analysis, Vulnerability Analysis"
  - id: nist-csf2
    note: "Oltita funksiya: Govern, Identify, Protect, Detect, Respond, Recover (3-darsda batafsil)"
  - id: nist-61r3
    note: "Event, adverse cybersecurity event va cybersecurity incident atamalari"
quiz:
  - q: "Firewall bir kunda 40 000 ta rad etilgan ulanishni yozdi. SOC tilida bu nima?"
    options:
      - "40 000 ta incident: har bir rad etilgan ulanish alohida hujum urinishi"
      - "40 000 ta event: alert yoki incident ekani qoida va tahlildan keyin ma'lum bo'ladi"
      - "40 000 ta alert: firewall rad etilganlarni shubhali deb o'zi belgilaydi"
      - "Event ham emas: ulanish bloklangani uchun tizimda hech narsa bo'lmagan"
    answer: 1
    explain: "Event kuzatilgan har qanday hodisa. Rad etilgan ulanish ham event, u keyin tergovda kerak bo'ladi. Alert qoida yoki modelning \"bunga odam qarasin\" degan signali, incident esa tahlil tasdiqlagan, xavfsizlikka haqiqatan tahdid soladigan holat."
  - q: "Laboratoriyada `Failed password` satrlarini manba bo'yicha sanaydigan qoida 140 ta hodisaning hammasini topdi, lekin ssenariyning ikki hodisasi o'tib ketdi. Ular nega eng muhimi?"
    options:
      - "Ular fon shovqini: 140 ta urinish topilgach, qolgan ikki satr xulosani o'zgartirmaydi"
      - "Ular boshqa ssenariy hodisalari va bu qoidaning recall'iga kirmasligi kerak edi"
      - "Ular chegaradan past manbadan: chegara 1 ga tushsa, qoida ikkalasini ham topadi"
      - "Ular muvaffaqiyatli kirish va `sudo`: urinishlar natija berganini ko'rsatadi"
    answer: 3
    explain: "Muvaffaqiyatsiz urinishlar internetga ochiq SSH uchun odatiy manzara. Qaror o'zgaradigan joy shu manbadan `Accepted password` va undan keyingi buyruq. Recall 0.986 yaxshi ko'rinadi, lekin yo'qolgan 0.014 aynan hodisaning og'irligini belgilaydi."
  - q: "SOC va NOC (network operations center) farqi nimada?"
    options:
      - "SOC asosan hujumni qidiradi, NOC tarmoq va uskunaning ishlashini ta'minlaydi"
      - "SOC bulut va ilovalarni himoya qiladi, NOC esa ofis tarmog'i bilan serverlarni"
      - "NOC hamma alertni birinchi bo'lib ko'radi, SOC faqat u yuborganini tergaydi"
      - "Vazifasi bir xil: NOC tarmoq loglarini, SOC endpoint loglarini kuzatadi"
    answer: 0
    explain: "MITRE kitobi shu farqni beradi: ikkalasi ham doimiy kuzatadi, lekin savol boshqa. Server javob bermayapti degan signal NOC uchun nosozlik, SOC uchun esa balki hujum belgisi. Shuning uchun ular aloqada ishlaydi, ammo vazifasi bir xil emas."
  - q: "Yangi SOC tahlilchisi birinchi kuni 60 ta alert ko'rdi va hammasini \"false positive\" deb yopdi, sabab yozmadi. Asosiy muammo nima?"
    options:
      - "U har bir alertda avval hostni tarmoqdan uzib, keyin tekshirishi kerak edi"
      - "False positive alertni faqat shu qoidaning muallifi yopishi mumkin"
      - "Sabab va dalil yozilmagan: xatoni topib ham, qoidani tuzatib ham bo'lmaydi"
      - "Bir kunda 60 ta alert yopish juda tez: har biriga minimal vaqt shart"
    answer: 2
    explain: "Alertni yopish qaror, qaror esa dalil bilan yoziladi. Sababsiz yopilgan alert keyin hodisa bo'lib chiqsa, nima ko'rilganini hech kim bilmaydi; qoida egasi ham nimani sozlashni bilmaydi. Hostni uzish esa tahlildan keyingi, narxi bor qaror."
  - q: "`dataset.truth` laboratoriyada qaysi hodisa hujumga tegishli ekanini aytadi. Real SOC'da uning o'rnini nima bosadi?"
    options:
      - "SIEM korrelyatsiyasi har bir hodisaga hujum yoki oddiy ish degan belgini o'zi qo'yadi"
      - "To'liq o'rinbosar yo'q: tergov, sinov va kech topilgan holatlar qisman ko'rsatadi"
      - "ATT&CK bazasi: logdagi hodisa biror texnikaga mos kelsa hujum, aks holda oddiy ish"
      - "EDR va firewall verdikti: ular bloklamagan har qanday hodisa oddiy ish hisoblanadi"
    answer: 1
    explain: "Real muhitda recall'ni aniq bilib bo'lmaydi, chunki ko'rilmagan hujum ro'yxatda yo'q. Shuning uchun nazoratli sinov (purple team, 106-dars) va hunting (78-81 darslar) kerak bo'ladi."
  - q: "Kompaniyada hali aktivlar ro'yxati va markaziy log yo'q. Rahbar SOC uchun birinchi navbatda qimmat SIEM olmoqchi. Eng asosli maslahat qaysi?"
    options:
      - "Eng keng imkoniyatli SIEM olish: log manbalari va mas'ullar ulash paytida aniqlanadi"
      - "Avval 24/7 smena yollash: qaysi aktiv muhimligini odamlar ish jarayonida topib oladi"
      - "Hamma tizimdan hamma logni yig'ib, himoya maqsadiga keyin o'tish"
      - "Avval nimani himoya qilish, kim javob berishi va qaysi loglar borligini aniqlash"
    answer: 3
    explain: "MITRE strategiyalarining birinchisi nimani va nega himoya qilayotganini bilish, ikkinchisi SOC'ga vakolat berish; ma'lumot va vosita tanlash 7 va 8-strategiyalarda keladi. Bo'sh SIEM yoki nima qilishni bilmaydigan smena himoya bermaydi."
task:
  title: "Hodisa, alert yoki incident nomzodi"
  prompt: |
    `triage(events)` funksiyasini yozing. U **bitta manba** IP'sidan kelgan SSH hodisalari ro'yxatini (vaqt bo'yicha tartiblangan) oladi va uchta qiymatdan birini qaytaradi:

    1. `"incident-nomzodi"`: kamida 10 ta `Failed password` bor va ularning o'ninchisidan **keyin** shu ro'yxatda `Accepted` bilan boshlanadigan xabar uchraydi.
    2. `"alert"`: kamida 10 ta `Failed password` bor, lekin undan keyin muvaffaqiyatli kirish yo'q.
    3. `"hodisa"`: qolgan hamma holat (masalan parolini ikki marta xato terib, keyin kirgan xodim).

    Xabar matni `ev.data.message` da. Starter faqat umumiy sonni ko'radi. Testlar laboratoriyadagi haqiqiy ssenariyni va qo'lda yasalgan holatlarni tekshiradi.
  lang: ts
  starter: |
    const text = (ev: { data: Record<string, unknown> }) => String(ev.data.message);

    function triage(events: { data: Record<string, unknown> }[]): string {
      // TODO: urinish va muvaffaqiyatni ajrating, tartibni hisobga oling
      return events.length >= 10 ? "alert" : "hodisa";
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
    const ssh = day.of("linux").filter((ev) => ev.data.program === "sshd");
    console.log(triage(ssh.filter((ev) => ev.src === "203.0.113.20")));
  solution: |
    const text = (ev: { data: Record<string, unknown> }) => String(ev.data.message);

    function triage(events: { data: Record<string, unknown> }[]): string {
      let failed = 0;
      let success = false;
      for (const ev of events) {
        if (text(ev).startsWith("Failed password")) failed++;
        else if (text(ev).startsWith("Accepted") && failed >= 10) success = true;
      }
      if (failed < 10) return "hodisa";
      return success ? "incident-nomzodi" : "alert";
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
    const ssh = day.of("linux").filter((ev) => ev.data.program === "sshd");
    console.log(triage(ssh.filter((ev) => ev.src === "203.0.113.20")));
  solutionNotes: |
    - Sanoq faqat `Failed password` satrlarida oshadi: `Accepted` va boshqa xabarlar urinish emas.
    - Tartib muhim: xodim avval kirib, keyin boshqa oynada xato qilsa, bu "tanlash muvaffaqiyatli bo'ldi" degani emas.
    - Natija "nomzod" deb ataladi: funksiya dalil topadi, incident deb e'lon qilish esa kontekstni ko'rgan tahlilchi qarori.
    - 10 soni kursning o'quv chegarasi, standart emas. Chegarani tanlash 34 va 37-darslarda.
  checklist:
    - "faqat Failed password satrlari sanaladi"
    - "muvaffaqiyatli kirish o'ninchi urinishdan keyin bo'lsa hisobga olinadi"
    - "10 dan kam urinishda natija har doim \"hodisa\""
    - "bo'sh ro'yxatda xato yo'q"
---

## Muammo

Dushanba ertalab. Avtopark MChJ'ning saytini yuritadigan dasturchi serverga kiradi va `/var/log/auth.log` da minglab satr ko'radi: `Failed password for invalid user admin`, yana, yana. U qo'rqadi va serverni o'chirmoqchi bo'ladi. Hamkasbi kuladi: "Internetga ochiq har SSH'da shunday, e'tibor berma". Ikkalasi ham yarmi haq. Urinishlarning ko'pi haqiqatan shovqin. Lekin o'sha minglab satr orasida bittasi `Accepted password` bo'lsa va undan 26 soniya keyin kimdir `sudo` ishlatgan bo'lsa, "e'tibor berma" degan maslahat kompaniyaga qimmatga tushadi.

Savol texnik emas, tashkiliy: loglarga **kim** qaraydi, **nimani** qidiradi, topsa **kimga** aytadi va soat 3:07 da buni kim qiladi? Javobi yo'q kompaniyada hodisa odatda tashqaridan ma'lum bo'ladi: mijoz shikoyat qiladi, bank qo'ng'iroq qiladi yoki fayllar ochilmay qoladi.

Offensive kursida siz hujumchi qanday ishlashini va har faol amali iz qoldirishini ko'rgansiz. Bu kurs o'sha izning narigi tomonida turadi: uni yig'ish, ko'rish, tushunish va unga javob berish.

## Asosiy g'oya

### SOC nima

SOC (security operations center) ko'pincha katta ekranli xona deb tasavvur qilinadi. MITRE'ning "11 Strategies of a World-Class Cybersecurity Operations Center" kitobi uni xona orqali emas, vazifa orqali ta'riflaydi: asosan kiberxavfsizlik mutaxassislaridan tuzilgan va kiberhodisalarning oldini olish, ularni aniqlash, tahlil qilish, javob berish va hisobot berish uchun tashkil etilgan **jamoa**. Demak uch kishilik jamoa ham SOC bo'lishi mumkin, qimmat ekranli xona esa javob beradigan odamsiz SOC emas.

Kitob SOC'ni o'xshash jamoalardan ham ajratadi. NOC (network operations center) tarmoq va uskunaning ishlashini ta'minlaydi, SOC esa asosan hujumni qidiradi. Bitta signal, masalan serverning javob bermay qolishi, NOC uchun nosozlik, SOC uchun esa tekshiriladigan gipoteza.

**Blue team** kengroq so'z: tashkilotni himoya qiladigan hamma, jumladan tizimni mustahkamlaydigan muhandis va qoida yozadigan dasturchi. SOC uning kuzatuvchi va javob beruvchi yadrosi.

### Event, alert, incident

Kundalik nutqda bu uch so'z aralashib ketadi, SOC'da esa har biri alohida qaror darajasi:

| Atama | Ma'nosi | Kim hal qiladi | Misol |
|---|---|---|---|
| Event (hodisa) | Tizim yoki tarmoqda kuzatilgan har qanday voqea | Tizim yozadi | Bitta `Failed password` satri |
| Alert | Qoida yoki model "bunga qarang" deb bergan signal | Qoida muallifi oldindan | "Bitta IP'dan 10 dan ortiq xato urinish" |
| Incident | Axborot yoki tizimning maxfiylik, yaxlitlik yoki ochiqligiga haqiqatan yoki yaqin orada tahdid soladigan holat | Tahlilchi, dalil bilan | Tanlangan parol bilan kirilgan va `sudo` ishlatilgan |

NIST SP 800-61r3 event bilan incident orasiga yana bir bosqich qo'yadi: adverse cybersecurity event, ya'ni kiberxavfsizlikka salbiy ta'siri bo'lishi mumkin bo'lgan hodisa. Alert odatda aynan shunday nomzodlarni ko'taradi. Tilga oid eslatma: o'zbekchada "hodisa" event uchun ham, incident uchun ham ishlatiladi. Kursda aniqlik kerak bo'lgan joyda inglizcha atama yoziladi.

Pastga tushgan sari son keskin kamayadi va har qadamda ish narxi oshadi. Eventni kompyuter arzon saqlaydi, alertga odam daqiqalar sarflaydi, incident esa jamoani soatlab band qiladi. SOC muhandisligining katta qismi shu voronkani to'g'ri sozlash haqida.

```mermaid
flowchart LR
  A["Event: minglab yoki millionlab yozuv"] -->|"qoida"| B["Alert: navbatdagi signal"]
  B -->|"triage"| C["Incident: tasdiqlangan holat"]
  B -->|"false positive"| D["Qoidani sozlash"]
  C -->|"javob va saboq"| D
  D --> A
```

### Kurs qanday tuzilgan

Kurs 12 modul va 115 darsdan iborat:

| Modul | Darslar | Mavzu |
|---|---|---|
| 1 | 1-8 | SOC asoslari, huquq, freymvorklar, aktivlar, jarayon, metrika, analitik fikrlash |
| 2 | 9-21 | Log va telemetriya: manbalar, vaqt, yetkazish, butunlik, narx |
| 3 | 22-30 | SIEM: parsing, normalizatsiya, qidiruv, oynalar, korrelyatsiya, baseline |
| 4 | 31-41 | Detection engineering: Sigma, test, tuning, base rate, qamrov, YARA |
| 5 | 42-51 | Tarmoq himoyasi va monitoringi |
| 6 | 52-61 | Endpoint himoyasi |
| 7 | 62-72 | Identity, email va cloud himoyasi |
| 8 | 73-81 | Threat intelligence va hunting |
| 9 | 82-94 | Incident response va playbook'lar |
| 10 | 95-103 | Digital forensics asoslari |
| 11 | 104-110 | SOC dasturini boshqarish, AI, karyera |
| 12 | 111-115 | Capstone: bitta hodisa boshidan oxirigacha |

Sizdan AppSec, Networking, Linux, DevOps va Offensive kurslaridagi asoslar kutiladi; kerak joyda havola beriladi. Kurs himoyani o'rgatadi: hujum faqat himoyachi ko'radigan iz sifatida ko'rsatiladi, ishlaydigan exploit yoki zararli kod yo'q.

## Chuqurroq: rollar, ish kuni va strategiyalar

### Kim nima qiladi

NIST'ning NICE Framework'i kiberxavfsizlik ishlarini rollarga ajratadi. SOC atrofidagilari:

| NICE roli | Mas'uliyati (qisqacha) | Kursdagi modul |
|---|---|---|
| Defensive Cybersecurity | Himoya vositalaridan yig'ilgan ma'lumotni xavfni kamaytirish uchun tahlil qilish | 2-7 |
| Incident Response | Tarmoqdagi kiberhodisalarni tergov qilish, tahlil qilish va javob berish | 9 |
| Digital Forensics | Hodisadagi raqamli dalilni tahlil qilish | 10 |
| Threat Analysis | Tahdid ma'lumotini yig'ish, tahlil qilish va tarqatish | 8 |
| Vulnerability Analysis | Tizimlarning qabul qilingan konfiguratsiyadan chetlanishini topish | 11 |

Ish e'lonlarida bu rollar boshqacha nomlanadi: "SOC analyst L1/L2/L3", "detection engineer", "incident responder", "threat hunter". L1, L2, L3 daraja standart emas, tashkilot ichidagi kelishuv: odatda birinchi daraja alertni ko'radi, ikkinchisi tergov qiladi, uchinchisi murakkab holat va qoidalar bilan ishlaydi. Kichik jamoada bitta odam hammasini qiladi. Daraja o'rniga kim qaysi qarorni qabul qila olishini yozib qo'yish foydaliroq (6-dars).

Rol egasi qanday fikrlashi ham farq qiladi. Tahlilchi "bu alert haqiqiymi" deb so'raydi, detection engineer "nega bu qoida kuniga 50 marta yolg'on ishlayapti", hunter "qaysi hujumni hozir ko'rmayapmiz", incident responder esa "hozir nimani to'xtatsak, zarar eng kam bo'ladi" deb so'raydi.

### Oddiy ish kuni

Avtopark MChJ'dagi kichik SOC smenasi shunday ko'rinishi mumkin (o'quv misoli):

1. **Smenani qabul qilish.** Ochiq holatlar, kutilayotgan javoblar, kechagi o'zgarishlar (deploy, yangi server).
2. **Telemetriya sog'lig'i.** Hamma manbadan log kelyaptimi? Jim qolgan manba alertsiz tun degani emas (30-dars).
3. **Navbat.** Alertlar muhimligi bo'yicha ko'riladi: kontekst, dalil, qaror, yozuv.
4. **Eskalatsiya.** Haqiqiy holat topilsa, runbook bo'yicha mas'ulga uzatiladi yoki javob boshlanadi.
5. **Yaxshilash.** Shovqinli qoida sozlanadi, kam yozilgan runbook to'ldiriladi, bitta hunting gipotezasi tekshiriladi.
6. **Topshirish.** Keyingi smenaga yozma xulosa.

Beshinchi band ko'p jamoada birinchi bo'lib qurbon qilinadi: navbat bosadi, yaxshilashga vaqt qolmaydi, qoidalar shovqinligicha qoladi va navbat yana o'sadi. Bu aylanani 7-darsda hisoblab ko'ramiz.

### 11 strategiyadan nimani olamiz

MITRE kitobining o'n bir strategiyasi tartibi ham saboq. Birinchisi vosita emas: nimani va nega himoya qilayotganingizni biling. Ikkinchisi SOC'ga ishini qilish uchun vakolat bering. Keyin tuzilma va odamlar keladi, incident response ustuvor qilinadi, tahdid ma'lumoti qo'shiladi. To'g'ri ma'lumotni tanlash yettinchi, vositalar sakkizinchi o'rinda. Oxirgi uchtasi muloqot, o'lchov va funksiyalarni kengaytirish haqida.

Ko'p kompaniya buni teskari bajaradi: avval SIEM sotib oladi, keyin unga qanday log yuborishni, oxirida esa alertga kim javob berishini o'ylaydi.

NIST CSF 2.0 ning oltita funksiyasida (Govern, Identify, Protect, Detect, Respond, Recover) SOC'ning asosiy ishi Detect va Respond'ga to'g'ri keladi, lekin qolganlarisiz bu ikkisi ishlamaydi (3-dars).

## Misol: laboratoriya bilan tanishuv

`soc run` bloklar brauzerda ishlaydigan TypeScript kod. Oldiga `soc` kutubxonasi qo'shiladi (Offensive kursidagi `pt` ham mavjud). U Avtopark MChJ'ning sintetik loglarini yasaydi: oddiy ish shovqini va siz tanlagan hujum ssenariysi. Hech qanday haqiqiy tizimga ulanmaydi, manzillar hujjatlar uchun ajratilgan bloklardan. Bir xil `seed` har doim bir xil logni beradi, shuning uchun natijangiz darsdagi bilan mos keladi.

### Bir kunlik loglar

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
console.log(`Jami hodisa: ${day.events.length}`);
day.printSummary();
const ev = day.of("linux").find((x) => x.host === "www")!;
console.log(`UTC:      ${ev.time}`);
console.log(`Toshkent: ${soc.time.local(ev.t)}`);
console.log(`${ev.host} | ${ev.user} | ${ev.src} | ${ev.data.message}`);
```

```text
Jami hodisa: 3283
 source     | events
------------+--------
 windows    | 245
 sysmon     | 258
 linux      | 212
 auditd     | 4
 web        | 445
 dns        | 369
 flow       | 1109
 proxy      | 360
 fw         | 80
 cloudtrail | 25
 k8s        | 34
 idp        | 52
 mail       | 90
UTC:      2026-03-09T19:26:50.029Z
Toshkent: 2026-03-10 00:26:50
www | ubuntu | 203.0.113.133 | Failed password for invalid user ubuntu from 203.0.113.133 port 27164 ssh2
```

Kichik kompaniyaning tinch kunida ham o'n uch xil manba va uch mingdan ortiq yozuv bor. Bu ataylab kichraytirilgan model: real tashkilotda son bir necha tartibga kattaroq bo'ladi. Vaqtga e'tibor bering: loglar UTC'da saqlanadi, Toshkent esa UTC+5, shuning uchun 10-mart boshidagi hodisa UTC bo'yicha hali 9-mart. Ikki manba turli mintaqada yozsa, voqealar tartibi chalkashadi (10-dars).

### Hodisadan alertga

Endi eng sodda aniqlash g'oyasini sinaymiz: SSH'dagi muvaffaqiyatsiz urinishlarni manba IP bo'yicha sanash.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const failed = day.of("linux").filter((ev) => String(ev.data.message).startsWith("Failed password"));
const bySrc = [...soc.groupBy(failed, "src")]
  .map(([src, group]) => ({ src, urinish: group.length, davlat: soc.geo(src)?.country }))
  .sort((a, b) => b.urinish - a.urinish);
console.log(`${failed.length} ta urinish, ${bySrc.length} ta manba`);
soc.table(bySrc.slice(0, 4));
for (const limit of [1, 3, 10]) {
  const noisy = bySrc.filter((row) => row.urinish >= limit).map((row) => row.src);
  const flagged = failed.filter((ev) => noisy.includes(ev.src!));
  const { precision, recall } = day.score(flagged);
  console.log(`chegara ${limit}: ${noisy.length} alert, precision ${precision}, recall ${recall}`);
}
```

```text
200 ta urinish, 38 ta manba
 src           | urinish | davlat
---------------+---------+--------
 203.0.113.20  | 140     | NL
 203.0.113.145 | 3       | BR
 203.0.113.168 | 3       | BR
 203.0.113.182 | 3       | BR
chegara 1: 38 alert, precision 0.7, recall 0.986
chegara 3: 9 alert, precision 0.854, recall 0.986
chegara 10: 1 alert, precision 1, recall 0.986
```

Chegara 1 bo'lsa, 38 ta manbaning har biri alert beradi va tahlilchi 37 marta behuda ishlaydi. Chegara 10 da bitta alert qoladi va u haqiqiy. `precision` belgilanganlarning qancha qismi haqiqatan hujumga tegishli ekanini, `recall` esa hujum hodisalarining qancha qismi topilganini aytadi. Baho uchun kutubxona `truth` javob kalitidan foydalanadi. Real SOC'da bunday kalit yo'q: qaysi hujumni o'tkazib yuborganingizni aniq bilmaysiz.

Bu yerda chegara juda oson tanlandi, chunki ssenariy shovqindan keskin ajraladi. Sekin yoki ko'p manbadan kelgan urinishda bitta sanoq yetmaydi, bunga 33 va 62-darslarda qaytamiz.

### Alertdan incidentga

`recall` 1 emas, 0.986. Demak ssenariyning bir qismi qoidaga tushmadi. Aynan nima?

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const failed = new Set(day.of("linux").filter((ev) => String(ev.data.message).startsWith("Failed password")));
const missed = day.events.filter((ev) => day.malicious(ev) && !failed.has(ev));
for (const ev of missed) console.log(soc.time.local(ev.t), ev.host, ev.data.program, "|", String(ev.data.message).trim());
console.log("Oddiy kunda deploy qayerdan kiradi:");
const usual = day.of("linux").filter((ev) => ev.user === "deploy" && String(ev.data.message).startsWith("Accepted publickey"));
for (const [src, group] of soc.groupBy(usual, "src")) console.log(" ", src, "publickey", group.length, "marta");
```

```text
2026-03-10 03:07:23 www sshd | Accepted password for deploy from 203.0.113.20 port 51514 ssh2
2026-03-10 03:07:49 www sudo | deploy : PWD=/home/deploy ; USER=root ; COMMAND=/usr/bin/id
Oddiy kunda deploy qayerdan kiradi:
  10.20.20.40 publickey 4 marta
```

O'tib ketgan ikki hodisa butun voqeaning ma'nosini o'zgartiradi: soat 03:07 da 140 ta xato urinishdan keyin o'sha manbadan parol qabul qilindi va 26 soniyadan so'ng `deploy` nomidan `sudo` ishga tushdi. Kontekst xulosani kuchaytiradi: `deploy` xizmat akkaunti oddiy kunda faqat ichki 10.20.20.40 dan va kalit bilan kiradi, parol bilan va tashqaridan emas.

Endi bu incident nomzodi. Tahlilchi yozadigan xulosa shunday bo'ladi: nima ko'rildi (vaqt, host, akkaunt, manba), nega xavfli (tanlashdan keyingi muvaffaqiyat, odatdan chetlanish, root buyrug'i), nima hali noma'lum (kirgandan keyin yana nima qilingan) va keyingi qadam (eskalatsiya, runbook). Diqqat qiling: "hujumchi serverni egalladi" deb yozilmaydi. Log bitta buyruqni ko'rsatadi, qolgani tekshiriladi.

### Mashq: hodisa, alert yoki incident nomzodi

Yuqorida qo'lda qilgan mulohazani funksiyaga aylantiring: bitta manbaning SSH hodisalari bo'yicha daraja qaytarsin. Starter faqat umumiy sonni ko'radi, shuning uchun muvaffaqiyatli kirishni sezmaydi.

```soc run
const text = (ev: { data: Record<string, unknown> }) => String(ev.data.message);

function triage(events: { data: Record<string, unknown> }[]): string {
  // TODO: urinish va muvaffaqiyatni ajrating, tartibni hisobga oling
  return events.length >= 10 ? "alert" : "hodisa";
}

const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const ssh = day.of("linux").filter((ev) => ev.data.program === "sshd");
console.log(triage(ssh.filter((ev) => ev.src === "203.0.113.20")));
```

```soc test
const msg = (...lines: string[]) => lines.map((message) => ({ data: { program: "sshd", message } }));
const fails = (n: number) => Array.from({ length: n }, () => "Failed password for deploy from 203.0.113.20 port 4022 ssh2");
const ok = "Accepted password for deploy from 203.0.113.20 port 51514 ssh2";
check("ssenariydagi manba incident nomzodi", () => triage(ssh.filter((ev) => ev.src === "203.0.113.20")) === "incident-nomzodi");
check("muvaffaqiyatsiz qolgan ko'p urinish alert", () => triage(msg(...fails(25))) === "alert");
check("ikki marta xato qilib kirgan xodim oddiy hodisa", () => triage(msg(...fails(2), ok)) === "hodisa");
check("avval kirib, keyin xato urinish: nomzod emas", () => triage(msg(ok, ...fails(12))) === "alert");
check("ko'p muvaffaqiyatli kirish alert emas", () => triage(msg(...Array.from({ length: 15 }, () => ok))) === "hodisa");
check("bo'sh ro'yxat", () => triage([]) === "hodisa");
```

## Qachon qo'llamaslik kerak

**O'z SOC'ingizni qurish har kompaniyaga kerak emas.** Yigirma kishilik kompaniya kechayu kunduz smena ushlay olmaydi. Tashqi xizmat (managed SOC yoki MDR), yaxshi sozlangan bulut himoyasi va bitta mas'ul odam ko'proq foyda beradi. Lekin mas'uliyat tashqariga chiqmaydi: provayder "deploy tashqaridan parol bilan kiradimi" degan savolga sizsiz javob bera olmaydi. Hisobini 107-darsda ko'ramiz.

**SOC gigiena o'rnini bosmaydi.** Laboratoriyadagi hodisaning ildizi SSH'da parol bilan kirish yoqiq qolganida. Faqat kalit bilan kirish va cheklangan manba bu hujumni imkonsiz qilardi. Aniqlash himoyaning ikkinchi qatlami, birinchisini almashtirmaydi.

**Alert soni ish natijasi emas.** "Bu oy 12 000 alert ko'rdik" degan hisobot SOC yaxshi ishlayotganini isbotlamaydi, aksincha qoidalar yomon ekanini bildirishi mumkin. O'lchash masalasi 7-darsda.

**Hamma narsani yig'ish strategiya emas.** Kuzatuvning narxi, chegarasi va shaxsga doir ma'lumotga ta'siri bor. Xodim faoliyatini kuzatishning huquqiy tomoni 2-darsda, log tanlash 21-darsda.

**Vosita bilan boshlamang.** SIEM, EDR va SOAR faqat savol, ma'lumot va javob beradigan odam bor joyda ishlaydi.

## Amalda nima qilish kerak

Agar jamoangizda hali SOC yo'q bo'lsa, shu haftada bajarsa bo'ladigan beshta ish:

- eng muhim beshta tizimni va har birining egasini yozing;
- ular loglarini hozir qayerga yozayotganini va necha kun saqlanishini tekshiring;
- internetga ochiq SSH, VPN va admin panellarida oxirgi muvaffaqiyatli kirishlar ro'yxatini ko'ring: har manbani taniysizmi;
- hodisa bo'lsa kimga qo'ng'iroq qilinishini, tungi vaqtni ham qo'shib, bitta sahifaga yozing;
- har ko'rilgan shubhali holat uchun uch satr qoldiring: nima ko'rildi, nima tekshirildi, qanday qaror qilindi.

## Xulosa

- SOC xona yoki vosita emas: kiberhodisalarning oldini oladigan, ularni aniqlaydigan, tahlil qiladigan, javob va hisobot beradigan jamoa.
- Event yozuv, alert qoidaning signali, incident esa dalil bilan tasdiqlangan holat. Har qadamda son kamayadi, odam vaqti qimmatlashadi.
- Laboratoriyada muvaffaqiyatsiz urinishlarni sanash bitta aniq alert berdi, lekin eng muhim ikki hodisani (kirish va `sudo`) faqat kontekst ko'rsatdi.
- Tahlilchi ko'rilgan faktni, xulosani va noma'lum joyni alohida yozadi.
- Avval nimani himoya qilish va kim javob berishi, keyin ma'lumot, vosita esa oxirida. Keyingi dars kuzatuvning huquqiy chegarasini belgilaydi.
