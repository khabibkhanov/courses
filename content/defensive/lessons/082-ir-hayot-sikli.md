---
n: 82
slug: ir-hayot-sikli
title: "Incident response hayot sikli: NIST SP 800-61 r3 va CSF 2.0"
summary: "NIST SP 800-61r3 eski to'rt bosqichli siklni nega almashtirdi va uning o'rniga nimani qo'ydi: CSF 2.0 funksiyalari asosidagi Community Profile, uzluksiz takomillashish va hodisani boshqarish kategoriyalari. Laboratoriyada bitta hodisa kartasi boshidan oxirigacha yuradi, orqaga qaytadi va bosqich vaqtlari hisoblanadi."
duration: 45
sources:
  - id: nist-61r3
    note: "2-bo'lim: eski va yangi life cycle modeli, 1-jadval (r2 bosqichlari va CSF funksiyalari), rollar; 3-bo'lim: Community Profile, RS.MA, RS.AN, RS.MI, RC.RP va ID.IM tavsiyalari"
  - id: nist-csf2
    note: "Oltita funksiya (Govern, Identify, Protect, Detect, Respond, Recover) va kategoriya identifikatorlari"
  - id: sans-ir-handbook
    note: "Hodisani boshqarishni olti bosqichga bo'ladigan amaliy qo'llanma (nashr sahifasidagi tavsif)"
quiz:
  - q: "800-61r3 eski to'rt bosqichli doiraviy modelni o'zgartirishining asosiy sababi qaysi?"
    options:
      - "Eski modelda containment va eradication bosqichlari yo'q edi, r3 ularni qo'shib berdi"
      - "Hodisalar tez-tez, tiklanish uzun; saboqni tiklanish tugashini kutmasdan ulashish kerak"
      - "CSF 2.0 qonun bilan majburiy bo'lgani uchun eski modeldan foydalanish taqiqlandi"
      - "Yangi model eski doiradagi umumiy so'zlar o'rniga aniq buyruqlar va vositalarni beradi"
    answer: 1
    explain: "Hujjat eski modelni hodisalar kam va tor bo'lgan davrga mos deb tushuntiradi. Yangisida takomillashish doimiy. Eski modelda containment bor edi, r3 esa texnik tafsilotlarni ataylab bermaydi, CSF ham qonun emas."
  - q: "Yangi modelda Govern, Identify va Protect qayerda turadi?"
    options:
      - "Incident response'ning o'zi: hodisa e'lon qilingach bajariladigan birinchi uch qadam"
      - "Tiklanishdan keyin bajariladigan post-incident ishi, r2 dagi oxirgi katakning o'rni"
      - "Javobdan tashqaridagi keng xavf boshqaruvi; javobning o'zi Detect, Respond, Recover"
      - "Modelda yo'q: r3 faqat Respond funksiyasining kategoriyalarini qamrab oladi"
    answer: 2
    explain: "Hujjatning 2-rasmida pastki qatlam tayyorgarlik (GV, ID, PR), yuqori qatlam esa incident response (DE, RS, RC). O'rtada ID.IM orqali takomillashish turadi."
  - q: "Karta `contained` holatida. Serverda begona SSH kaliti topildi. To'g'ri qadam qaysi?"
    options:
      - "Sababi bilan investigating'ga qaytarish: qamrov noto'g'ri baholangan"
      - "Kartani yopib qo'yish va kalitni bog'lanmagan yangi hodisa sifatida keyinroq ko'rib chiqish"
      - "Kalitni darhol o'chirib, tergovga qaytmasdan kartani eradicated deb belgilash"
      - "Kartani contained holatida qoldirish: containment tugagach orqaga qaytib bo'lmaydi"
    answer: 0
    explain: "Yangi iz chiqsa qamrov qayta aniqlanadi. Jimgina o'chirish dalilni va boshqa joylardagi shunga o'xshash kalitlarni ko'rmay qolishga olib keladi. Orqaga qaytish xato emas, halol yozuv."
  - q: "`RS.MA` bo'yicha navbatda bir nechta hodisa bo'lsa, ularni qaysi tartibda boshlash kerak?"
    options:
      - "Kelgan tartibida: birinchi kelgan hodisa birinchi ko'riladi, shunda hech biri unutilmaydi"
      - "Eng yangi yoki murakkab ATT&CK texnikasi ko'ringan hodisadan, chunki u eng xavfli"
      - "Eng ko'p event va alert chiqargan hodisadan, chunki hajm ta'sir kattaligini ko'rsatadi"
      - "Xavf omillari bo'yicha: aktiv muhimligi, ta'sir, faollik va tiklanish imkoni"
    answer: 3
    explain: "Hujjat resurs cheklanganligi uchun birinchi kelganga birinchi xizmat qilmaslikni tavsiya qiladi va shunday omillarni misol qiladi."
  - q: "Kichik kompaniya SANS uslubidagi olti bosqichli checklist bilan ishlaydi. r3 nuqtai nazaridan u nima qilishi kerak?"
    options:
      - "Checklist'ni darhol tashlab, r3 jadvalidagi har qatorni o'z playbook'iga nusxalashi"
      - "Modelini saqlab, javobni xavf boshqaruvida hisobga olishi va saboqni kutmay qaytarishi"
      - "Hech narsani o'zgartirmasligi: r3 faqat AQSH federal idoralariga tegishli hujjat"
      - "Olti bosqichni r2 dagi to'rt bosqichga qaytarishi, chunki NIST faqat o'sha doirani tan oladi"
    answer: 1
    explain: "r3 tashkilot o'ziga mos modelni ishlatishini aytadi. O'z modeli CSF asosida, lekin u yagona to'g'ri model deb da'vo qilmaydi."
  - q: "`ID.IM-03` ga ko'ra saboqlar qayerdan keladi?"
    options:
      - "Faqat yillik mustaqil audit va baholashlardan, chunki jamoa o'zini xolis baholay olmaydi"
      - "Faqat katta hodisa tiklangach o'tkaziladigan lessons learned majlisining bayonidan"
      - "Jarayonlarni bajarishning o'zidan, shu jumladan javob va tiklash ishlaridan"
      - "Faqat tashqi pentest va red team topilmalaridan, ichki ish jurnali manba hisoblanmaydi"
    answer: 2
    explain: "Hujjat barcha javob va tiklash ishlarini takomillashish manbai deb sanaydi. Majlis va audit ham manba, lekin yagona emas."
task:
  title: "Karta tarixidan bosqich vaqti va qayta ochilishlar"
  prompt: |
    `review(history)` funksiyasini yozing. `history` hodisa kartasining vaqt bo'yicha tartiblangan yozuvlari: `{ at, state }`. Holatlar `new`, `triage`, `investigating`, `contained`, `eradicated`, `recovered`, `closed`.

    Natija obyekti:

    1. `toContain`: birinchi yozuvdan **birinchi** `contained` yozuvigacha daqiqada; `contained` bo'lmasa `null`.
    2. `reopened`: `contained`, `eradicated` yoki `recovered` holatidan `investigating` ga qaytishlar soni.
    3. `closed`: oxirgi holat `closed` bo'lsa `true`.

    Vaqtni `soc.time.parse(iso)` soniyaga aylantiradi.
  lang: ts
  starter: |
    type Entry = { at: string; state: string };

    function review(history: Entry[]) {
      const min = (a: string, b: string) => (soc.time.parse(b) - soc.time.parse(a)) / 60;
      // TODO: birinchi containment, orqaga qaytishlar va yopilganlik
      return { toContain: min(history[0].at, history[history.length - 1].at), reopened: 0, closed: true };
    }

    const h = [
      { at: "2026-03-10T08:00:00Z", state: "new" },
      { at: "2026-03-10T08:05:00Z", state: "triage" },
      { at: "2026-03-10T08:20:00Z", state: "investigating" },
      { at: "2026-03-10T08:50:00Z", state: "contained" },
      { at: "2026-03-10T10:00:00Z", state: "investigating" },
      { at: "2026-03-10T10:15:00Z", state: "contained" },
    ];
    console.log(review(h));
  solution: |
    type Entry = { at: string; state: string };

    function review(history: Entry[]) {
      const min = (a: string, b: string) => (soc.time.parse(b) - soc.time.parse(a)) / 60;
      const first = history.find((h) => h.state === "contained");
      const back = ["contained", "eradicated", "recovered"];
      const reopened = history.filter((h, i) => i > 0 && h.state === "investigating" && back.includes(history[i - 1].state)).length;
      return {
        toContain: first ? min(history[0].at, first.at) : null,
        reopened,
        closed: history.length > 0 && history[history.length - 1].state === "closed",
      };
    }

    const h = [
      { at: "2026-03-10T08:00:00Z", state: "new" },
      { at: "2026-03-10T08:05:00Z", state: "triage" },
      { at: "2026-03-10T08:20:00Z", state: "investigating" },
      { at: "2026-03-10T08:50:00Z", state: "contained" },
      { at: "2026-03-10T10:00:00Z", state: "investigating" },
      { at: "2026-03-10T10:15:00Z", state: "contained" },
    ];
    console.log(review(h));
  solutionNotes: |
    - `find` birinchi moslikni beradi: containment ikki marta bo'lsa, vaqt birinchisidan olinadi.
    - Qayta ochilish oldingi holatga bog'liq: `triage -> investigating` qaytish emas.
    - Containment bo'lmagan karta (masalan benign true positive bilan yopilgan) uchun `0` emas, `null`: nol "darhol ushlandi" degani bo'lib qoladi.
  checklist:
    - "toContain birinchi contained yozuvidan olinadi"
    - "containment bo'lmasa null"
    - "faqat ushlangandan keyingi holatlardan qaytish sanaladi"
    - "closed oxirgi yozuvga qarab"
---

## Muammo

Seshanba tongida Avtopark MChJ'ning `www` serverida tashqaridan parol bilan kirilgani aniqlandi. Jamoa "IR jarayoni bor" deydi: devorda to'rt katakli doira osilgan, Preparation, Detection and Analysis, Containment Eradication and Recovery, Post-Incident Activity. Yarim soatcha ichida manba bloklandi va kartaga "containment bajarildi" deb yozildi. Bir soatdan keyin serverda begona SSH kaliti topildi. Doiraga qarasak, endi qayerdamiz: orqaga qaytdikmi yoki jarayon buzildimi?

Ikkinchi savol bundan muhimroq. Tergov uch hafta davom etsa, birinchi kuni ko'rilgan kamchilik (SSH'da parol bilan kirish yoqiq) qachon tuzatiladi: uch haftadan keyingi "saboqlar" majlisidami? Modelni chiziq yoki doira deb o'ylash shu xatoga olib keladi.

## Asosiy g'oya

### Eski model va yangi model

NIST SP 800-61 ning uchinchi tahriri (2025-yil aprel) 2-tahrirni almashtiradi. Eski hujjat hodisani to'rt bosqichli doira bilan tasvirlagan. r3 nega bu endi yetmasligini shunday tushuntiradi: o'sha davrda hodisalar nisbatan kam, tor va aniq chegarali edi, javob bir-ikki kunda tugardi, shuning uchun uni alohida jamoaning alohida ishi deb qarash mumkin edi. Hozir hodisalar tez-tez bo'ladi, zarari katta, tiklanish haftalab va oylab cho'ziladi. Saboqni tiklanish tugashini kutmasdan, aniqlanishi bilan ulashish kerak.

Yangi model CSF 2.0 ning oltita funksiyasiga (3-darsda ko'rganmiz) tayanadi va uch qatlamdan iborat:

```mermaid
flowchart TB
  subgraph R["Incident response"]
    DE["Detect"] --> RS["Respond"] --> RC["Recover"]
  end
  IM["ID.IM: Improvement, saboqlar"]
  subgraph P["Tayyorgarlik: kengroq xavf boshqaruvi"]
    GV["Govern"]
    ID["Identify"]
    PR["Protect"]
  end
  R -.-> IM
  P -.-> IM
  IM -.-> P
  IM -.-> R
  P --> R
```

Pastki qatlam (Govern, Identify, Protect) incident response'ning o'zi emas. Bu kengroq xavf boshqaruvi ishlari, lekin javobni qo'llab-quvvatlaydi: aktivlar ro'yxati bo'lmasa ta'sirni baholab bo'lmaydi, loglar yoqilmagan bo'lsa tahlil qiladigan narsa yo'q. Yuqori qatlam (Detect, Respond, Recover) hodisani topish, boshqarish, cheklash, tozalash, tiklash va xabar berishni o'z ichiga oladi. O'rtada Identify funksiyasining Improvement kategoriyasi (`ID.IM`) turadi: har funksiyada olingan saboq shu yerga tushadi, tahlil qilinadi va yana hamma funksiyaga qaytadi.

### r2 bosqichlari qayerga ko'chdi

Hujjatning 1-jadvali ikki modelni bog'laydi:

| r2 bosqichi | CSF 2.0 funksiyasi |
|---|---|
| Preparation | Govern, Identify (barcha kategoriyalar), Protect |
| Detection and Analysis | Detect, Identify (Improvement) |
| Containment, Eradication and Recovery | Respond, Recover, Identify (Improvement) |
| Post-Incident Activity | Identify (Improvement) |

Diqqat qiling: Improvement uch qatorda qatnashadi. "Post-incident" endi oxirgi bosqich emas, butun ish davomida ochiq turadigan kanal. `www` hodisasidagi parol bilan kirish muammosi tergov tugashini kutmaydi.

### r3 qanday hujjat

r3 qadam-baqadam texnik qo'llanma emas. U CSF 2.0 **Community Profile**: CSF natijalarining hodisaga javob nuqtai nazaridan ajratib, ustuvorlik va izohlar bilan boyitilgan to'plami. Hujjat buni ochiq aytadi: javobning "qanday bajarilishi" texnologiya va muhitga qarab tez o'zgaradi, shuning uchun uni bitta statik nashrda saqlash endi real emas. Amaliy natija: host'ni qanday ajratishni EDR hujjatingizdan, playbook namunalarini CISA kabi manbalardan olasiz, r3 esa **qaysi natijalarga erishish kerakligini** aytadi.

Har qatorga High, Medium yoki Low ustuvorlik berilgan. Izohlar harf bilan belgilanadi: `R` tavsiya, `C` ko'rib chiqishga arziydigan narsa, `N` eslatma. Masalan `RS.MA-02.R1` degan yozuv `RS.MA-02` natijasining birinchi tavsiyasi. Ustuvorliklar boshlang'ich nuqta: hujjat har tashkilotni profilni o'ziga moslashga chaqiradi.

Yana bir muhim jumla: tashkilot o'ziga eng mos life cycle modelini ishlatishi mumkin. Olti bosqichli SANS uslubi yoki r2 doirasi "noqonuniy" bo'lib qolmadi. SANS'ning "Incident Handler's Handbook" nashri hodisani boshqarishni olti bosqichda tasvirlaydi va har bosqich uchun checklist beradi; kichik jamoa uchun bunday ro'yxat CSF jadvalidan qulayroq ishlashi mumkin. Modeldan qat'i nazar r3 bitta talabni saqlaydi: incident response butun xavf boshqaruvi ishlarida hisobga olinsin.

## Chuqurroq: javob kategoriyalari va rollar

### Respond va Recover ichida nima bor

Hodisa e'lon qilingandan keyingi ish asosan quyidagi kategoriyalarda yuradi:

| Kategoriya | Mazmuni | Misol (Avtopark) | Batafsil |
|---|---|---|---|
| `RS.MA` | hodisani boshqarish: rejani ishga tushirish, triage, toifalash, ustuvorlik, eskalatsiya, tiklashni boshlash mezoni | severity qo'yish, incident lead tayinlash | 84-85 darslar |
| `RS.AN` | tahlil: nima bo'lgan va ildiz sabab, amallarni va dalilni yozib borish, ko'lamni baholash | kirishdan keyingi buyruqlar, boshqa hostlar | 85 va 95-darslar |
| `RS.CO` | xabar berish va muvofiqlashtirish | rahbariyat, mijoz, vakolatli organ | 88-dars |
| `RS.MI` | containment va eradication | manbani bloklash, hostni ajratish, kalitni o'chirish | 86-87 darslar |
| `RC.RP`, `RC.CO` | tiklash rejasi va tiklanish haqida aloqa | toza nusxadan qayta deploy | 87-dars |

`RS.MA` da bir nechta aniq tavsiya bor. Resurs cheklangani uchun hodisalar birinchi kelgan tartibida ko'rilmaydi. Triage, ustuvorlik, eskalatsiya va tiklashni boshlash qarori bir xil xavf omillari to'plamiga tayanadi. Har hodisa uchun holat, ko'rsatkichlar, har ishning kutilayotgan muddati va keyingi qadam yozib boriladi. `RS.MA-04` eskalatsiya (resurs yoki muddatni oshirish) bilan elevation'ni (rahbariyatning yuqori darajasini jalb qilish) ajratadi.

`RS.MA-03` dagi bitta tavsiya alohida e'tiborga loyiq: javob strategiyasi tez tiklash bilan hujumchini kuzatish yoki chuqurroq tergov qilish orasidagi muvozanat bilan tanlanadi. Har tanlovning narxi bor, bunga 86-darsda qaytamiz.

### Ikki chegara: e'lon qilish va tiklashni boshlash

Uzluksiz model ikki qaror nuqtasini aniq ajratadi, chunki doira chizmasida ular ko'rinmas edi. Birinchisi hodisani **e'lon qilish**: `DE.AE-08` salbiy hodisalar belgilangan mezonga mos kelganda incident e'lon qilinishini kutadi. Ikkinchisi **tiklashni boshlash**: `RS.MA-05` tiklash boshlanishi uchun mezonlar qo'llanishini va tiklash amallari keltiradigan uzilishni ham hisobga olishni tavsiya qiladi. Ikkala mezon ham oldindan yoziladi.

Avtopark uchun o'quv misoli:

| Qaror | Mezon namunasi | Kim qaror qiladi |
|---|---|---|
| Incident e'lon qilish | tasdiqlanmagan muvaffaqiyatli kirish yoki crown jewel'da ruxsatsiz o'zgarish | navbatchi tahlilchi, incident lead tasdiqlaydi |
| Tiklashni boshlash | yangi iz chiqmay qoldi, kirish yo'li aniqlandi, toza manba bor | incident lead va tizim egasi |

Mezonsiz jamoada ikkala qaror ham eng baland ovozli odamniki bo'lib qoladi: biri har alertni incident deydi, boshqasi serverni tergovdan oldin qayta o'rnatadi.

### Saboq qayerdan keladi va qayerga boradi

`ID.IM` to'rt natijadan iborat va har biri boshqa manbani ko'rsatadi: baholashlar (`ID.IM-01`), mashq va sinovlar (`ID.IM-02`), jarayonlarni bajarishning o'zi (`ID.IM-03`) va rejalarni yuritib yaxshilash (`ID.IM-04`). `ID.IM-03` eslatmasi yaxshilanish javob dasturining o'ziga (reja, siyosat, protsedura) ham, boshqa xavf boshqaruvi ishlariga ham tegishi mumkinligini aytadi. Masalan hozirgi himoya to'smayotgan yoki aniqlash vositasi ko'rsatmayotgan usul topilsa, bu detection backlog'iga ish (31-dars).

Katta hodisadan keyingi "lessons learned" majlisi yo'qolgani yo'q: hujjat tiklash tugayotganda bunday majlis o'tkazishni foydali deb biladi. O'zgargani shuki, u yagona kanal emas. Majlisning o'tkazilish usuli 94-darsda.

### Kim qatnashadi

r2 davrida javobni asosan maxsus jamoa bajargan. r3 ko'p ichki va tashqi tomonni sanaydi: rahbariyat (katta ta'sirli qarorlar, masalan muhim xizmatni to'xtatish), incident handlerlar (tekshirish, dalil yig'ish, zararni cheklash), texnik mutaxassislar, huquqshunos, jamoatchilik bilan aloqa, HR, jismoniy xavfsizlik, aktiv egalari va uchinchi tomonlar (MSSP, cloud yoki internet provayder). Provayderga topshirilgan ish bilan javobgarlikning bir qismi ko'chadi, shuning uchun kim nimaga vakolatli ekani shartnomada yoziladi. 6-darsdagi incident lead shu odamlarni bitta holat atrofida yig'adi.

### Holat mashinasi modelning o'rnini bosmaydi

Laboratoriyadagi `soc.ir` kartasi `new -> triage -> investigating -> contained -> eradicated -> recovered -> closed` holatlaridan o'tadi. Bu kursning o'quv modeli, NIST standarti emas. Unda ataylab orqaga yo'l bor: `contained`, `eradicated` va `recovered` dan `investigating` ga qaytish mumkin, sababini yozish shart. Doira chizmasidagi "bosqich tugadi" degan tasavvur o'rniga shu to'g'riroq: containment tugagani hodisaning tugagani emas.

## Misol: bitta hodisa boshidan oxirigacha

> **Ta'lim maqsadida.** SSH orqali parol tanlash va kirish izi bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Karta vaqti logdagi muvaffaqiyatli kirishdan boshlanadi. Keyingi vaqtlar ssenariy sifatida qo'lda berilgan:

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const hit = day.of("linux").find((e) => e.src === "203.0.113.20" && String(e.data.message).startsWith("Accepted"))!;
let c = soc.ir.incident("INC-7", "www: tashqaridan parol bilan kirish", hit.time);
const at = (min: number) => hit.t + min * 60;
c = soc.ir.move(c, "triage", at(4), "l1");
c = soc.ir.move(c, "investigating", at(12), "l2", "kirish tasdiqlanmagan");
c = soc.ir.move(c, "contained", at(35), "incident lead", "manba bloklandi");
c = soc.ir.move(c, "investigating", at(90), "l2", "serverda begona SSH kaliti topildi");
c = soc.ir.move(c, "contained", at(105), "incident lead", "host ajratildi");
c = soc.ir.move(c, "eradicated", at(240), "platforma", "kalit va parol kirishi olib tashlandi");
c = soc.ir.move(c, "recovered", at(330), "platforma", "xizmat qaytdi");
c = soc.ir.move(c, "closed", at(3210), "incident lead", "tahlil yozildi");
for (const h of c.history) console.log(soc.time.local(soc.time.parse(h.at)), h.state.padEnd(13), h.by.padEnd(13), h.note);
for (const [from, to] of [["new", "recovered"], ["contained", "closed"]] as const) {
  console.log(`${from} holatidan ${to} ga o'tish:`, soc.ir.TRANSITIONS[from].includes(to) ? "mumkin" : "mumkin emas");
}
```

```text
2026-03-10 03:07:23 new           siem          ochildi
2026-03-10 03:11:23 triage        l1            
2026-03-10 03:19:23 investigating l2            kirish tasdiqlanmagan
2026-03-10 03:42:23 contained     incident lead manba bloklandi
2026-03-10 04:37:23 investigating l2            serverda begona SSH kaliti topildi
2026-03-10 04:52:23 contained     incident lead host ajratildi
2026-03-10 07:07:23 eradicated    platforma     kalit va parol kirishi olib tashlandi
2026-03-10 08:37:23 recovered     platforma     xizmat qaytdi
2026-03-12 08:37:23 closed        incident lead tahlil yozildi
new holatidan recovered ga o'tish: mumkin emas
contained holatidan closed ga o'tish: mumkin emas
```

Kartada `investigating` ikki marta paydo bo'ldi: kalit topilganda containment bekor bo'lmadi, lekin qamrov noto'g'ri baholangani ko'rindi. Ikkinchi containment endi kengroq. Oxirgi ikki satr holat sakrab o'tib bo'lmasligini ko'rsatadi: ushlanmagan hodisa tiklangan deb, tozalanmagan hodisa yopilgan deb belgilanmaydi.

Yopilish sanasi ikki kundan keyin. Real hodisada bu oraliq haftalar bo'lishi mumkin, shuning uchun `ID.IM` ni yopilishga bog'lamang: parol bilan kirishni o'chirish vazifasi 04:37 atrofida, kalit topilgan paytdayoq egasi bilan yozilishi mumkin.

Endi shu hodisada bajarilgan ishlarni CSF kategoriyalariga joylaymiz. Moslashtirish kursniki, hujjat bunday tayyor ro'yxat bermaydi:

```soc run
// Bir hodisada bajarilgan ishlar va ular qaysi CSF 2.0 funksiyasiga tushadi (kurs moslashtirishi).
const work = [
  { task: "SSH kirish alertini ko'rib chiqish", category: "DE.AE" },
  { task: "serverda EDR va log oqimini kuzatish", category: "DE.CM" },
  { task: "hodisani e'lon qilish va incident lead tayinlash", category: "RS.MA" },
  { task: "kirish yo'lini va ta'sirni tahlil qilish", category: "RS.AN" },
  { task: "rahbariyatga holat xabari", category: "RS.CO" },
  { task: "hostni ajratish", category: "RS.MI" },
  { task: "xizmatni nusxadan tiklash", category: "RC.RP" },
  { task: "mijozlarga tiklanish xabari", category: "RC.CO" },
  { task: "SSH'da parol bilan kirishni o'chirish", category: "PR.AA" },
  { task: "playbook'ni saboqqa ko'ra yangilash", category: "ID.IM" },
];
const names: Record<string, string> = { DE: "Detect", RS: "Respond", RC: "Recover", PR: "Protect", ID: "Identify" };
for (const [fn, list] of soc.groupBy(work.map((w) => ({ ...w, fn: names[w.category.slice(0, 2)] })), "fn")) {
  console.log(fn.padEnd(9), list.map((w) => w.category).join(" "));
}
```

```text
Detect    DE.AE DE.CM
Respond   RS.MA RS.AN RS.CO RS.MI
Recover   RC.RP RC.CO
Protect   PR.AA
Identify  ID.IM
```

Bitta hodisa beshta funksiyaga tegdi. `PR.AA` qatori javob paytida bajarilgan himoya ishi, `ID.IM` qatori esa playbook'ni yangilash. "IR jamoasi" faqat Respond bilan shug'ullansa, qolgan ikki qator egasiz qoladi.

### Mashq: karta tarixidan bosqich vaqti va qayta ochilishlar

Karta tarixi metrika manbai (7-dars). Funksiya uch narsani qaytarsin: birinchi containmentgacha daqiqa, ushlangandan keyin necha marta tergovga qaytilgani va karta yopilganmi. Starter oxirgi yozuvgacha hisoblaydi va qaytishlarni ko'rmaydi.

```soc run
type Entry = { at: string; state: string };

function review(history: Entry[]) {
  const min = (a: string, b: string) => (soc.time.parse(b) - soc.time.parse(a)) / 60;
  // TODO: birinchi containment, orqaga qaytishlar va yopilganlik
  return { toContain: min(history[0].at, history[history.length - 1].at), reopened: 0, closed: true };
}

const h = [
  { at: "2026-03-10T08:00:00Z", state: "new" },
  { at: "2026-03-10T08:05:00Z", state: "triage" },
  { at: "2026-03-10T08:20:00Z", state: "investigating" },
  { at: "2026-03-10T08:50:00Z", state: "contained" },
  { at: "2026-03-10T10:00:00Z", state: "investigating" },
  { at: "2026-03-10T10:15:00Z", state: "contained" },
];
console.log(review(h));
```

```soc test
const mk = (...list: [string, string][]) => list.map(([t, state]) => ({ at: `2026-04-01T${t}:00Z`, state }));
check("birinchi containment vaqti olinadi, oxirgisi emas", () => review(h).toContain === 50);
check("containmentdan keyin qaytish bir marta sanaladi", () => review(h).reopened === 1);
check("yopilmagan karta closed emas", () => review(h).closed === false);
check("triage'dan tergovga o'tish qayta ochilish emas", () => review(mk(["09:00", "new"], ["09:01", "triage"], ["09:02", "investigating"], ["09:40", "closed"])).reopened === 0);
check("containment bo'lmagan yopilgan karta", () => { const r = review(mk(["09:00", "new"], ["09:01", "triage"], ["09:10", "closed"])); return r.toContain === null && r.closed === true; });
check("eradicated va recovered'dan qaytishlar ham sanaladi", () => review(mk(["01:00", "new"], ["01:05", "triage"], ["01:10", "investigating"], ["01:30", "contained"], ["02:00", "eradicated"], ["02:10", "investigating"], ["02:20", "contained"], ["02:30", "eradicated"], ["02:40", "recovered"], ["03:00", "investigating"])).reopened === 2);
```

## Qachon qo'llamaslik kerak

**CSF jadvalini hodisa paytidagi checklist qilib ishlatmang.** Tun yarmida tahlilchiga `RS.AN-03.R2` emas, "shu hostda oxirgi soatda qaysi process ishga tushgan" kerak. Profil rejani va playbook'larni tekshirish uchun, ijro paytida esa playbook ishlaydi.

**Modelni almashtirishni maqsad qilmang.** Ishlab turgan olti bosqichli jarayonni faqat diagrammani yangilash uchun qayta yozish natija bermaydi. Tekshiradigan savol boshqa: saboq hodisa davomida kimga tushadi va qachon bajariladi.

**Uzluksiz takomillashishni "hozir hammasini tuzatamiz" deb tushunmang.** Hodisa o'rtasida keng konfiguratsiya o'zgarishi dalilni buzishi va ikkinchi nosozlikni qo'shishi mumkin. Saboq darhol yoziladi va baholanadi, bajarilish vaqti esa xavfga qarab tanlanadi.

**Qayta ochilishlar sonini sifat bahosi qilmang.** Jamoa "nol qaytish" ni maqsad qilsa, yangi izlar yozilmaydi yoki yangi karta ochiladi. Yuqori son ko'pincha erta "contained" deyilganini, nol son esa hech kim qayta qaramaganini ham bildirishi mumkin.

**Model qonuniy majburiyatni almashtirmaydi.** NIST AQSH hujjati. O'zbekistondagi tashkilot uchun kimga va qachon xabar berish 2-darsdagi normalar va shartnomalar bilan belgilanadi.

## Amalda nima qilish kerak

- IR hujjatingizdagi bosqichlarni 1-jadval bilan solishtiring: qaysi CSF funksiyasining egasi yo'q?
- Saboq uchun hodisa davomida ochiq turadigan bitta joy qiling: kartaga "topilgan kamchilik" maydoni, egasi va muddati bilan.
- Holatlar va ularning kirish mezonini yozing: `contained` deyish uchun qanday dalil kerak.
- Orqaga qaytishga ruxsat bering va sababini majburiy qiling.
- Har hodisa uchun holat, ochiq ishlar, kutilayotgan muddat va keyingi qadamni bitta yozuvda saqlang (`RS.MA` tavsiyasi).
- Rollar ro'yxatiga jamoadan tashqaridagilarni ham kiriting: huquqshunos, aktiv egasi, provayder.

## Xulosa

- 800-61r3 r2 ni almashtiradi va CSF 2.0 Community Profile sifatida qaysi natijalar kerakligini aytadi, texnik qadamlarni emas.
- Tayyorgarlik (Govern, Identify, Protect) javobdan tashqaridagi keng ish, javobning o'zi Detect, Respond, Recover.
- Takomillashish (`ID.IM`) alohida oxirgi bosqich emas: saboq aniqlanishi bilan uzatiladi.
- Boshqa life cycle modelini ishlatish mumkin, muhimi javob butun xavf boshqaruvida hisobga olinishi.
- Containment tugagani hodisa tugagani emas: karta orqaga qaytishi va bu yozilishi normal. Keyingi dars shu javobni boshlashdan oldin nima tayyor turishi kerakligini ko'rsatadi: reja, rollar, kontaktlar va mashq.
