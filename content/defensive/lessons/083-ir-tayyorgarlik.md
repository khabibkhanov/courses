---
n: 83
slug: ir-tayyorgarlik
title: "Tayyorgarlik: IR reja, rollar, kontaktlar va tabletop mashqi"
summary: "Hodisadan oldin nima tayyor turishi kerak: incident response siyosati va rejasi, rol va vakolatlar, zaxira kishi, korporativ tizimga bog'liq bo'lmagan aloqa, playbook va mashqlar. Laboratoriyada rejadagi bo'shliqlar tekshiriladi, tabletop injectlari tahlil qilinadi va buzilgan tizimlar bilan kimga yetib bo'lmasligi hisoblanadi."
duration: 45
sources:
  - id: nist-61r3
    note: "2.2 rollar, 2.3 siyosat, jarayon va playbook; GV.PO, GV.RR, ID.IM-02, ID.IM-04 tavsiyalari"
  - id: nist-800-84
    note: "Tabletop va functional exercise ta'riflari, mashqni loyihalash, o'tkazish va baholash"
  - id: cisa-ctep
    note: "Moslashtiriladigan tabletop paketlari: maqsadlar, ssenariy va muhokama savollari"
  - id: pagerduty-response
    note: "Incident Commander vazifalari, rollar tuzilmasi va xavfsizlik hodisasida aloqa qoidalari"
quiz:
  - q: "IR rejasida `tech-lead` uchun bitta ism va ish pochtasi yozilgan. Eng jiddiy ikki bo'shliq qaysi?"
    options:
      - "Rol uchun lavozim nomi, ish stoli raqami va rahbarning imzosi ko'rsatilmagan"
      - "Zaxira kishi va korporativ tizimga bog'liq bo'lmagan aloqa kanali yo'q"
      - "Ish pochtasi yozilgani uchun kontakt ro'yxati maxfiy hujjat darajasidan chiqib ketgan"
      - "tech-lead incident commander vazifasini ham olishi kerak, alohida rol ortiqcha"
    answer: 1
    explain: "Odam ta'tilda yoki uxlayotgan bo'lishi mumkin, pochta esa aynan buzilgan tizim bo'lishi mumkin. Qolganlari hodisaga javobni to'xtatmaydi."
  - q: "Tabletop mashqining to'g'ri tavsifi qaysi?"
    options:
      - "Ishlab turgan tizimda kelishilgan hujum o'tkazib, jamoaning real javob vaqtini o'lchash"
      - "Qatnashchilar vazifalarini simulyatsiya qilingan muhitda uskunada bajarib ko'radi"
      - "Fasilitator ssenariy beradi, qatnashchilar qarorni muhokama qiladi; uskuna ishlamaydi"
      - "Har xodim IR rejasidan yozma imtihon topshiradi va olgan bali reja sifatini ko'rsatadi"
    answer: 2
    explain: "800-84 tabletop'ni muhokamaga asoslangan mashq deb ta'riflaydi. Vazifani simulyatsiya muhitida bajarib ko'rish functional exercise."
  - q: "SSO buzilgan deb gumon qilinyapti. Jamoa korporativ chatda muhokama boshlamoqchi. Nega bu xavfli?"
    options:
      - "Korporativ chat hodisa paytida sekinlashib, katta dalil fayllarini sig'dirmaydi"
      - "Hujumchi SSO orqali rejani o'qishi, kanal esa o'chib qolishi ham mumkin"
      - "Chat yozuvlari dalil emas, shuning uchun timeline tuzib bo'lmaydi"
      - "Chat faqat texnik jamoaga ochiq, rahbariyat xabarsiz qoladi"
    answer: 1
    explain: "Buzilgan tizim orqali javobni muvofiqlashtirish ham maxfiylikni, ham ochiqlikni xavf ostiga qo'yadi. Oldindan kelishilgan mustaqil kanal kerak."
  - q: "PagerDuty hujjatidagi Incident Commander haqida qaysi gap to'g'ri?"
    options:
      - "Eng tajribali muhandis sifatida muammoni o'zi tuzatadi"
      - "Mijozlarga xabar yozadi, ish taqsimlash esa tech lead'da"
      - "Holatning yagona manbai: ishni taqsimlaydi va texnik ishni o'zi bajarmaydi"
      - "Vaqt va qarorlarni yozib boradi, lekin hech kimga ish bermaydi"
    answer: 2
    explain: "IC muvofiqlashtiradi. Qo'li tuzatish bilan band bo'lsa, umumiy manzarani hech kim ushlab turmaydi."
  - q: "Mashqdan keyin eng foydali natija qaysi?"
    options:
      - "Hamma ssenariyni tugatgani haqida sertifikat va to'liq davomat ro'yxati"
      - "Har injectga javob berilgani va rejaga o'zgartirish kerak emasligi haqida hisobot"
      - "Eng sekin javob bergan xodimlar ismi va bahosi"
      - "Topilgan bo'shliqlar ro'yxati, har biriga egasi va muddati bilan"
    answer: 3
    explain: "`ID.IM-02` mashqlarni takomillashish manbai deb ko'radi. Bo'shliqsiz o'tgan mashq ko'pincha juda oson ssenariyni bildiradi."
  - q: "IR siyosatida `hostni tarmoqdan uzish vakolati` nega oldindan yoziladi?"
    options:
      - "Tunda ruxsat izlab vaqt ketmasligi va harakat vakolatsiz deb qaralmasligi uchun"
      - "Har qanday uzish faqat rahbarning yozma buyrug'idan keyin bajarilishini belgilash uchun"
      - "Auditor bandni ko'rsa bas, amalda qaror tunda vaziyatga qarab topiladi"
      - "Tahlilchi istalgan serverni hech kimga aytmay uza olishi uchun"
    answer: 0
    explain: "800-61r3 siyosat elementlari qatorida rollar va vakolatlarni, jumladan texnik aktivni uzish yoki o'chirish huquqini sanaydi."
task:
  title: "Buzilgan tizimlar bilan kimga yetib bo'lmaydi"
  prompt: |
    `unreachable(contacts, down)` funksiyasini yozing. Har kontaktda `channels` ro'yxati bor, har kanal `needs` maydonida ishlashi uchun kerak bo'lgan tizimlarni sanaydi. `down` - ishlamaydigan yoki ishonib bo'lmaydigan tizimlar.

    Kanal ishlaydi, agar uning `needs` ro'yxatidagi **hech bir** tizim `down` ichida bo'lmasa. Funksiya birorta ishlaydigan kanali yo'q rollarni `contacts` tartibida qaytarsin.
  lang: ts
  starter: |
    type Channel = { name: string; needs: string[] };
    type Contact = { role: string; person: string; channels: Channel[] };

    function unreachable(contacts: Contact[], down: string[]): string[] {
      // TODO: hodisada ishlamaydigan yoki ishonib bo'lmaydigan tizimlarni hisobga oling
      return contacts.filter((c) => c.channels.length === 0).map((c) => c.role);
    }

    const chat = { name: "korporativ chat", needs: ["sso"] };
    const mail = { name: "ish pochtasi", needs: ["mail", "sso"] };
    const phone = { name: "shaxsiy telefon", needs: [] };
    const plan = [
      { role: "incident-commander", person: "a.karimov", channels: [chat, phone] },
      { role: "tech-lead", person: "s.tursunov", channels: [chat, mail] },
      { role: "communications", person: "n.yusupova", channels: [mail] },
    ];
    console.log(unreachable(plan, ["sso"]));
  solution: |
    type Channel = { name: string; needs: string[] };
    type Contact = { role: string; person: string; channels: Channel[] };

    function unreachable(contacts: Contact[], down: string[]): string[] {
      const works = (ch: Channel) => ch.needs.every((n) => !down.includes(n));
      return contacts.filter((c) => !c.channels.some(works)).map((c) => c.role);
    }

    const chat = { name: "korporativ chat", needs: ["sso"] };
    const mail = { name: "ish pochtasi", needs: ["mail", "sso"] };
    const phone = { name: "shaxsiy telefon", needs: [] };
    const plan = [
      { role: "incident-commander", person: "a.karimov", channels: [chat, phone] },
      { role: "tech-lead", person: "s.tursunov", channels: [chat, mail] },
      { role: "communications", person: "n.yusupova", channels: [mail] },
    ];
    console.log(unreachable(plan, ["sso"]));
  solutionNotes: |
    - `every` bo'sh `needs` uchun `true` qaytaradi: hech narsaga bog'liq bo'lmagan telefon doim ishlaydi.
    - Kanal uchun hamma bog'liqlik kerak (`every`), rol uchun bitta ishlaydigan kanal yetadi (`some`).
    - Natija bo'sh bo'lsa ham reja yaxshi degani emas: kanallar ro'yxati eskirgan bo'lishi mumkin, uni mashqda sinang.
  checklist:
    - "bitta bog'liqlik ishlamasa kanal ishlamaydi"
    - "bitta ishlaydigan kanal yetarli"
    - "kanali yo'q rol ro'yxatga tushadi"
    - "natija contacts tartibida"
---

## Muammo

Shanba kuni soat 02:40 da Avtopark'ning fayl serverida fayllar nomi o'zgara boshladi. Navbatchi tahlilchi buni ko'rdi va uchta savolga javob topa olmadi. Serverni tarmoqdan uzishga haqqi bormi? IT administratori javob bermasa, kimga qo'ng'iroq qiladi? Va jamoa qayerda gaplashadi: korporativ chat ham, pochta ham o'sha domen akkauntiga bog'liq, akkaunt esa balki allaqachon begonaning qo'lida.

Bu savollarning hech biri texnik tahlil emas va hech birini soat 02:40 da hal qilib bo'lmaydi. Javob hodisadan oldin yozilgan, kelishilgan va sinab ko'rilgan bo'lishi kerak. Tayyorgarliksiz jamoa birinchi soatni tuzatishga emas, tashkiliy savollarga sarflaydi.

## Asosiy g'oya

### Siyosat, reja, playbook

800-61r3 uch qatlamni ajratadi. **Siyosat** (policy) boshqaruv hujjati: rahbariyat majburiyati, maqsad va qamrov, event va incident ta'riflari, rollar va vakolatlar, jumladan qaysi rol texnik aktivni olib qo'yishi, uzishi yoki o'chirishi mumkinligi, hodisalarni ustuvorlashtirish va og'irligini baholash tartibi, tiklashni boshlash qoidalari va o'lchovlar. `GV.PO` tavsiyasiga ko'ra tashkilot kiberxavfsizlik siyosatlari orasida incident response siyosati bo'lishi kerak.

**Reja** (IR reja) imkoniyatni joriy qilish yo'l xaritasi. `ID.IM-04` rejani tuzish, e'lon qilish, yuritib borish va davriy yangilashni, har reja tashkilotning o'ziga xos talabi va hajmiga tayanishini, uning uchun zarur resurs va rahbariyat yordami ko'rsatilishini tavsiya qiladi. Shu yerda yana bir tavsiya bor: biznes uzluksizligi (BCP) rejasi IR rejasi bilan moslashtirilsin, chunki hodisa ish uzluksizligini ham buzadi.

**Procedure** va **playbook** aniq qadamlar. r3 har holat uchun batafsil tartib yozib bo'lmasligini, lekin eng ko'p uchraydigan hodisa turlarini hujjatlashtirishni tavsiya qiladi. Alohida misol ham beradi: favqulodda paytda kerak bo'ladigan muhim jarayonlar, masalan asosiy autentifikatsiya platformasini qayta o'rnatish, oldindan yozib qo'yilsin. AD yoki identity provider buzilganda bu qadamlarni ichki wiki'dan topib bo'lmasligi mumkin.

### Rollar

r3 rollar ro'yxati keng: rahbariyat, incident handlerlar, texnik mutaxassislar, huquqshunos, jamoatchilik bilan aloqa, HR, jismoniy xavfsizlik, aktiv egalari va uchinchi tomonlar. `GV.RR-02` javobga oid barcha rol va mas'uliyat siyosatda yozilishini va har birida vazifasini bajarish uchun yetarli vakolat bo'lishini tavsiya qiladi. `PR.AT-02` rolga xos o'qitishga hodisa vazifalari kirishini aytadi.

Kichik jamoa uchun muvofiqlashtirish rollari shunday (PagerDuty hujjatiga tayangan, kurs moslashtirgan):

| Rol | Vazifasi | Qilmaydigani |
|---|---|---|
| Incident Commander (incident lead) | holatni bitta manbadan boshqaradi, ishni taqsimlaydi, qaror qabul qiladi yoki qabul qildiradi | o'zi tuzatmaydi |
| Tech lead | tergov va texnik choralarni boshqaradi | tashqi xabar yubormaydi |
| Scribe | vaqt, fakt, qaror va amalni yozib boradi | xulosa to'qimaydi |
| Communications | ichki va tashqi xabarlarni tayyorlaydi | tasdiqlanmagan gapni yubormaydi |
| Huquqshunos va rahbariyat | xabar berish majburiyati, katta ta'sirli qarorlar | tergovni boshqarmaydi |

PagerDuty hujjati tuzilma moslashuvchan bo'lishini, kichik hodisada bir odam bir nechta rolni olishi mumkinligini aytadi. Muhimi: har rolni kim bajarayotgani har lahzada ma'lum bo'lsin.

## Chuqurroq: aloqa, kontaktlar va mashq

### Kontaktlar va out-of-band aloqa

Kontakt ro'yxati telefon daftari emas. Har rol uchun uch narsa kerak: asosiy kishi, zaxira kishi va **out-of-band** aloqa, ya'ni tekshirilayotgan infratuzilmaga bog'liq bo'lmagan kanal. Korporativ chat SSO'ga, ish pochtasi pochta serveri va katalogga, ofis telefoniyasi ba'zan ichki tarmoqqa bog'liq. Hodisa aynan shu tizimlarda bo'lsa, kanal yo ishlamaydi, yo uni hujumchi ham o'qiydi.

PagerDuty xavfsizlik hodisasi tartibi tafsilotlarni, hatto hodisa bo'lganini ham, javob jamoasidan tashqariga chiqarmaslikni va oldindan alohida yozishma xonasi va ovozli qo'ng'iroqni ochishni maslahat beradi, SMS orqali hodisa mazmunini yozmaslikni aytadi. Bu kompaniyaning ichki tartibi, standart emas, lekin g'oya umumiy: kanal va unga nima yozilishi oldindan kelishiladi.

Ro'yxatning o'zi qayerda turishi ham savol: faqat ichki wiki'da turgan ro'yxat wiki bilan birga yo'qoladi. Chop etilgan yoki mustaqil joyda saqlangan nusxa kerak, va u shaxsiy telefon raqamlari bo'lgani uchun cheklangan doirada tarqatiladi.

### Tashqi tomonlar

Ro'yxatda ichki odamlardan tashqari: internet provayder, cloud provayder yordam kanali, MSSP yoki IR xizmati, bank, sug'urta, huquqiy maslahat, vakolatli organ. Kimga qachon xabar berish 2-darsdagi normalar va shartnomalarga bog'liq. r3 provayder bilan shartnomada vazifa taqsimoti, ma'lumot oqimi va nomingizdan harakat qilish vakolati aniq yozilishini aytadi.

### Mashq turlari

800-84 bitta tashkilot keng qo'llaydigan ikki turni ajratadi:

| Tur | Qanday o'tadi | Nimani sinaydi |
|---|---|---|
| Tabletop | xonada muhokama: fasilitator ssenariy va savollar beradi; uskuna ishga tushirilmaydi | rollar, muvofiqlashtirish, qarorlar |
| Functional | qatnashchilar vazifasini simulyatsiya qilingan muhitda bajaradi | tayyorlik: xabar berish, aloqa, IT uskunasini sozlash kabi funksiyalar |

CISA Tabletop Exercise Packages (CTEP) tayyor, moslashtiriladigan paketlar beradi: mashq maqsadlari, ssenariy va muhokama savollari, jumladan ransomware, ichki tahdid va phishing mavzulari. Uni ko'chirib emas, o'z aktivlaringiz bilan to'ldirib ishlating.

Yaxshi tabletop'da **inject** bor: mashq davomida fasilitator beradigan yangi ma'lumot ("zaxira serveri ham domenga ulangan ekan"). Inject jamoani rejadagi taxminlarni tekshirishga majbur qiladi. `ID.IM-02` mashq va sinovlarni, jumladan yetkazib beruvchilar bilan birga o'tkazilganlarini, takomillashish manbai deb ko'radi va ularga yuqori ustuvorlik beradi.

### Rejaning bir betlik skeleti

Quyidagi shakl o'quv namunasi: har qatorga aniq qiymat yoziladi, "kerak bo'lganda" degan javob bo'shliq hisoblanadi.

```text
1. E'lon qilish mezoni: ...
2. Navbatchi kim va unga qanday yetiladi: ...
3. Incident lead va zaxirasi: ...
4. Muvofiqlashtirish kanali (asosiy va mustaqil): ...
5. So'roqsiz bajariladigan amallar: hostni EDR orqali ajratish, ...
6. Tasdiq talab qiladigan amallar va kim tasdiqlaydi: ...
7. Dalil qayerga saqlanadi va kim ko'radi: ...
8. Xabar berish majburiyatlari va egasi: ...
9. Playbook'lar joyi (mustaqil nusxa bilan): ...
10. Keyingi mashq sanasi va reja egasi: ...
```

Beshinchi va oltinchi qatorlar eng ko'p bahs tug'diradi, shuning uchun ular tinch paytda hal qilinadi. Masalan "tahlilchi ish stansiyasini o'zi ajrata oladi, `dc01` yoki `db01` ni ajratish uchun incident lead va tizim egasi kerak" degan qoida tunda bir necha daqiqani tejaydi va 86-darsdagi qarorga tayyor chegara beradi.

### Mashqni qanday tuzish

Foydali tabletop oldindan yozilgan to'rt narsaga tayanadi: maqsad (nimani tekshiramiz), ssenariy, injectlar va muhokama savollari. Maqsad tor bo'lsin: "ransomware'ga tayyormizmi" emas, "zaxira tizimini ajratish qarorini kim qabul qiladi va qancha vaqtda". Scribe har javobni yozadi, oxirida esa mashqdan keyingi qisqa hisobot (after action report) chiqadi: nima ishladi, nima ishlamadi, qaysi taxmin noto'g'ri chiqdi, kim nimani qachongacha tuzatadi.

Qatnashchilarni texnik jamoa bilan cheklamang. Rahbar, huquqshunos va aloqa mas'uli xonada bo'lmasa, ularga oid savollarga kimdir ularning o'rniga javob beradi va mashq aynan shu taxminlarni yashiradi.

### Tayyorgarlikning texnik yarmi

Reja odamlar haqida, lekin javob imkoniyati texnik tayyorgarlikka tayanadi. Mashqdan oldin quyidagilarni tekshirish mumkin. Kerakli loglar yig'ilyaptimi va qancha saqlanadi: saqlash muddati tergov boshlanishigacha tugasa, reja yordam bermaydi. EDR orqali ajratish amali haqiqatan ishlaydimi va kimda huquqi bor: buni bitta sinov ish stansiyasida, egasi bilan kelishib ko'rish mumkin. Zaxiradan tiklash sinalganmi: `PR.DS-11` zaxira nusxalar yaratilishi, himoyalanishi va **sinalishi** kerakligini natija sifatida yozadi. Break-glass akkaunt (64-dars) saqlanadigan joy asosiy identity tizimiga bog'liq emasmi.

Har biriga javob "ha, falon sanada tekshirilgan" bo'lishi kerak. "Ha, bo'lsa kerak" degan javob mashqda eng foydali topilmalardan biri.

## Misol: rejani tekshirish va mashq tahlili

> **Ta'lim maqsadida.** Ransomware izi va jamoaning shaxsiy aloqa ma'lumotlari bu yerda sintetik o'quv modeli sifatida berilgan. Zararli dasturni ishlatish Jinoyat kodeksining 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin, haqiqiy kontaktlarni esa faqat zarur hajmda saqlang (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

### Rejadagi bo'shliqlar

`soc.ir.checkPlan` olti rol uchun asosiy kishi, zaxira va out-of-band aloqani, oxirgi mashq sanasini tekshiradi. Bu rollar ro'yxati va bir yillik chegara modelniki, standart talabi emas:

```soc run
const plan = {
  contacts: [
    { role: "incident-commander", primary: "a.karimov", backup: "s.tursunov", outOfBand: "shaxsiy telefon" },
    { role: "tech-lead", primary: "s.tursunov", backup: "z.hamidova", outOfBand: "shaxsiy telefon" },
    { role: "communications", primary: "n.yusupova" },
    { role: "scribe", primary: "m.davronova", backup: "b.juraeva", outOfBand: "shaxsiy telefon" },
    { role: "management", primary: "d.rahimov", backup: "n.yusupova", outOfBand: "shaxsiy telefon" },
  ],
  lastExercise: "2024-11-20T00:00:00Z",
};
for (const gap of soc.ir.checkPlan(plan, "2026-03-10T00:00:00Z")) console.log("-", gap);
```

```text
- communications: zaxira kishi yo'q
- communications: out-of-band aloqa yo'q
- legal: mas'ul yo'q
- tabletop mashqi 1 yildan beri o'tkazilmagan
```

To'rtta bo'shliq. `legal` rolining umuman egasi yo'q: hodisa shaxsga doir ma'lumotga tegsa, xabar berish muddati yurist izlash bilan o'tadi. Oxirgi mashq bir yildan eski, demak rejadagi hech bir raqam yaqinda sinalmagan.

Tekshiruv nimani ko'rmasligini ham biling: u `shaxsiy telefon` deb yozilgan qiymat haqiqiy raqammi, odam uni ko'taradimi, zaxira kishi shu vazifani uddalay oladimi, bilmaydi. Buni faqat sinov qo'ng'irog'i va mashq ko'rsatadi.

### Tabletop natijasini o'qish

Mashqda har inject uchun qaror egasi va javob vaqti yozib borilsa, natijani hisoblash mumkin. Quyidagi 10 daqiqalik chegara shu mashq uchun tanlangan:

```soc run
// Tabletop mashqi: injectlar, kutilgan qaror va jamoa javobi (model).
const injects = [
  { min: 0, event: "fs01 da fayllar .qulf kengaytmasi bilan paydo bo'ldi", role: "tech-lead", expected: "hostni ajratish", answered: 6 },
  { min: 10, event: "pochta serveri ham shu akkauntdan foydalanadi", role: "incident-commander", expected: "out-of-band kanalga o'tish", answered: 25 },
  { min: 20, event: "zaxira serveri domenga ulangan", role: "tech-lead", expected: "zaxirani ajratish", answered: null },
  { min: 30, event: "mijoz qo'ng'iroq qilib holatni so'radi", role: "communications", expected: "tasdiqlangan faktni aytish", answered: 41 },
  { min: 40, event: "rahbar to'lov haqida so'radi", role: "management", expected: "qaror egasi va huquqshunos", answered: 55 },
];
const rows = injects.map((i) => ({ min: i.min, role: i.role, kutish: i.answered === null ? "javobsiz" : `${i.answered - i.min} daqiqa` }));
soc.table(rows);
const gaps = injects.filter((i) => i.answered === null || i.answered - i.min > 10);
console.log(`Harakat talab qiladigan inject: ${gaps.length}/${injects.length}`);
for (const g of gaps) console.log(" -", g.event, "->", g.expected);
```

```text
 min | role               | kutish
-----+--------------------+-----------
 0   | tech-lead          | 6 daqiqa
 10  | incident-commander | 15 daqiqa
 20  | tech-lead          | javobsiz
 30  | communications     | 11 daqiqa
 40  | management         | 15 daqiqa
Harakat talab qiladigan inject: 4/5
 - pochta serveri ham shu akkauntdan foydalanadi -> out-of-band kanalga o'tish
 - zaxira serveri domenga ulangan -> zaxirani ajratish
 - mijoz qo'ng'iroq qilib holatni so'radi -> tasdiqlangan faktni aytish
 - rahbar to'lov haqida so'radi -> qaror egasi va huquqshunos
```

Besh injectdan to'rttasi ish talab qiladi. Javobsiz qolgani eng muhimi: zaxira serveri domenga ulangan, lekin uni kim ajratishini hech kim aytmadi. Bu playbook'dagi bo'shliq (90-darsda ransomware tartibi). Ikkinchi topilma, out-of-band kanalga o'tish 15 daqiqa olgani, rejaga bitta qator qo'shadi: qaysi belgida kanal almashtiriladi va uni kim e'lon qiladi.

Bu raqamlar o'quv ssenariysining kiritilgan qiymatlari. Real mashqda ham vaqt aniqligi emas, qaysi qaror egasiz qolgani qimmatli.

### Mashq: buzilgan tizimlar bilan kimga yetib bo'lmaydi

Kontakt ro'yxatini bog'liqliklar bo'yicha tekshiring: berilgan tizimlar ishlamasa, qaysi rollarga birorta ham kanal qolmaydi. Starter faqat kanali umuman yo'q rolni topadi.

```soc run
type Channel = { name: string; needs: string[] };
type Contact = { role: string; person: string; channels: Channel[] };

function unreachable(contacts: Contact[], down: string[]): string[] {
  // TODO: hodisada ishlamaydigan yoki ishonib bo'lmaydigan tizimlarni hisobga oling
  return contacts.filter((c) => c.channels.length === 0).map((c) => c.role);
}

const chat = { name: "korporativ chat", needs: ["sso"] };
const mail = { name: "ish pochtasi", needs: ["mail", "sso"] };
const phone = { name: "shaxsiy telefon", needs: [] };
const plan = [
  { role: "incident-commander", person: "a.karimov", channels: [chat, phone] },
  { role: "tech-lead", person: "s.tursunov", channels: [chat, mail] },
  { role: "communications", person: "n.yusupova", channels: [mail] },
];
console.log(unreachable(plan, ["sso"]));
```

```soc test
const same = (a: string[], b: string[]) => JSON.stringify(a) === JSON.stringify(b);
check("SSO ishlamasa ikki rol bilan aloqa yo'q", () => same(unreachable(plan, ["sso"]), ["tech-lead", "communications"]));
check("hech narsa buzilmaganda hamma topiladi", () => unreachable(plan, []).length === 0);
check("faqat pochta buzilsa chat qoladi", () => same(unreachable(plan, ["mail"]), ["communications"]));
check("kanali yo'q rol har doim ro'yxatda", () => same(unreachable([{ role: "legal", person: "x", channels: [] }], []), ["legal"]));
check("boshqa bog'liqlik: telefoniya AD'ga bog'liq bo'lsa", () => same(unreachable([{ role: "scribe", person: "m.davronova", channels: [{ name: "ofis telefoni", needs: ["ad"] }] }], ["ad"]), ["scribe"]));
```

## Qachon qo'llamaslik kerak

**Javonda turadigan katta reja yozmang.** Ellik betli hujjatni tunda hech kim o'qimaydi. Asosiy narsalar (kim, qanday aloqa, qaysi vakolat, birinchi qadamlar) bir-ikki betga sig'sin, tafsilot playbook'da.

**Tabletop imtihon emas.** Qatnashchi ayblanishdan qo'rqsa, bo'shliqni yashiradi. Maqsad rejaning zaif joyini topish, odamni baholash emas.

**Real tizimda ruxsatsiz "mashq" qilmang.** Ishlab turgan serverni ogohlantirishsiz uzish yoki xodimga kutilmagan phishing yuborish mashq emas, hodisa yoki huquqiy muammo. Amaliy sinov oldindan yozma ruxsat, qamrov va to'xtatish sharti bilan o'tadi.

**Kontaktlarni hamma narsaga qo'shmang.** Shaxsiy raqamlar keng ochiq sahifada tursa, bu alohida xavf. Ko'rish huquqi va saqlash muddati belgilanadi.

**Rejani mashqsiz tayyor demang.** Xodim ketadi, telefon almashadi, tizim ko'chadi. Reja o'zgarish bilan birga yangilanadi, aks holda u ishonch beradi, lekin yordam bermaydi.

**Kichik jamoaga katta tuzilmani majburlamang.** Uch kishilik jamoada besh rol bir-ikki odamga tushadi. Bu normal, faqat qaror egasi yozilgan bo'lsin.

## Amalda nima qilish kerak

- IR siyosatiga event va incident ta'rifi, e'lon qilish mezoni va uzish yoki o'chirish vakolatini yozing.
- Har rol uchun asosiy, zaxira va mustaqil kanalni belgilang; chorakda bir sinov qo'ng'irog'i qiling (davr tashkilot tanlovi).
- Ro'yxatning korporativ tizimdan tashqaridagi nusxasini saqlang.
- Provayderlar bilan kim nima qilishini shartnomadan chiqarib, ro'yxatga kiriting.
- Eng ko'p ehtimolli ikki-uch hodisa uchun playbook yozing: akkaunt, ransomware, web server.
- Yiliga kamida bir tabletop o'tkazing, har bo'shliqni egasi va muddati bilan kartaga yozing.

## Xulosa

- Tayyorgarlikning asosi qaror va aloqa: siyosat vakolat beradi, reja yo'lni, playbook qadamni ko'rsatadi.
- Har rolda asosiy, zaxira va tekshirilayotgan infratuzilmaga bog'liq bo'lmagan kanal bo'lsin.
- Tabletop muhokama mashqi, functional exercise bajarib ko'rish; ikkisining natijasi bo'shliqlar ro'yxati.
- Reja tekshiruvi maydon borligini ko'radi, ishlashini emas: buni mashq va sinov qo'ng'irog'i ko'rsatadi.
- Keyingi dars tayyorlangan jamoaning birinchi ishiga o'tadi: alert kelganda birinchi o'n besh daqiqa.
