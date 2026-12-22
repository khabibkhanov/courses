---
n: 5
slug: tahdid-modeli
title: "Tahdid modeliga asoslangan baholash: qaysi hujumchini taqlid qilamiz"
summary: "Sinov vaqti cheklangan, shuning uchun qaysi hujumchi va qaysi aktiv degan savol rejani belgilaydi. PTES threat modeling (aktivlar, tahdid agentlari, imkoniyat, motivatsiya), OWASP to'rt savoli, MITRE ATT&CK'dan texnika tanlash va TIBER-EU kabi threat intelligence asosidagi red teaming tuzilmasi. Avtopark uchun ssenariylarni ustuvorlashning o'quv modeli."
duration: 55
sources:
  - id: ptes-threat
    note: "Yuqori darajadagi jarayon (hujjat yig'ish, birlamchi va ikkilamchi aktivlar, tahdid jamoalari va ularni aktivlarga bog'lash), Threat Agents/Community Analysis, Threat Capability Analysis, Motivation Modeling; model hisobot bilan beriladi"
  - id: owasp-threat-modeling
    note: "To'rt savol (nima ustida ishlayapmiz, nima noto'g'ri ketishi mumkin, nima qilamiz, yetarlicha yaxshi qildikmi), data flow diagram, trust boundary"
  - id: attack
    note: "Groups sahifasi: guruh - umumiy nom bilan kuzatiladigan faoliyat klasteri, texnikalar ochiq manbalardagi xabarlar asosida bog'langan; texnika id'lari laboratoriyadagi v20.1 ma'lumoti bilan"
  - id: tiber-eu
    note: "Threat intelligence asosidagi ethical red-teaming; blue team, threat intelligence provider, red-team testers, control team, TIBER cyber team; scoping, threat intelligence, red-team testing, remediation; ECB va milliy markaziy banklar, 2018, 2025-yil fevralda yangilangan"
quiz:
  - q: "Avtopark'ning eng katta xavfi GPS telemetriyasining to'xtashi. Pentester hammasini teng sinamoqchi. Tahdid modeli nima beradi?"
    options:
      - "Kritik aktivga olib boradigan yo'llarni birinchi sinashni ko'rsatadi"
      - "Barcha nishonlarni teng sinab, hisobotga tahdidlar bo'limini qo'shadi"
      - "Kritik aktivga aloqador tizimlarni ruxsatsiz scope'ga qo'shib beradi"
      - "Har bir zaiflikka CVSS o'rniga yangi jiddiylik bahosini beradi"
    answer: 0
    explain: "Model vaqtni aktiv qiymati va haqiqiy tahdidga mos taqsimlaydi. U scope yoki ruxsat bermaydi va CVSS kabi zaiflik bahosi emas."
  - q: "PTES bo'yicha \"ikkilamchi aktiv\" nimani anglatadi?"
    options:
      - "Asosiy serverdan arzonroq bo'lgan va ikkinchi navbatda sinaladigan server"
      - "Asosiy aktivning tiklash uchun alohida saqlanadigan zaxira nusxasi"
      - "Scope tashqarisida qoldirilgan va shuning uchun sinalmaydigan tizim"
      - "Sinalayotgan tizim orqali yetiladigan, unga bog'langan boshqa qiymat"
    answer: 3
    explain: "PTES misolida CRM orqali bir xil serverdagi HR bazasiga o'tish mumkin: u ikkilamchi aktiv. Bu tahdid manzarasini o'zgartiradi."
  - q: "ATT&CK guruhi sahifasida ma'lum texnika ko'rsatilmagan. Qaysi xulosa to'g'ri?"
    options:
      - "Guruh bu texnikani ishlatmaydi, chunki sahifada uning barcha usullari sanab chiqiladi"
      - "Ochiq xabarlar cheklangan: texnikaning yo'qligi ishlatilmasligini isbotlamaydi"
      - "Bu texnikani aniqlash shart emas, himoya faqat sanalganlarga qurilsa bo'ladi"
      - "ATT&CK sahifasi xato, chunki har bir guruh barcha texnikalarni ishlatadi"
    answer: 1
    explain: "ATT&CK guruh sahifalari o'zi ham faqat ochiq xabarlardan olingan qism ekanini aytadi. Yo'qlik dalil emas."
  - q: "TIBER-EU testida testning o'tishidan xabardor kichik guruh qaysi?"
    options:
      - "Blue team"
      - "Threat intelligence provider"
      - "Control team"
      - "Butun IT bo'limi"
    answer: 2
    explain: "Control team tashkilot ichida testni biladigan va boshqaradigan yagona kichik jamoa; blue team'ning aniqlash va javob qobiliyati oldindan xabarsiz sinaladi."
  - q: "Mijoz: \"bizni faqat davlat darajasidagi hujumchi sifatida sinang\". Kompaniya kichik, patch jarayoni yo'q. Eng to'g'ri javob?"
    options:
      - "Rozi bo'lish, chunki eng kuchli model qolgan hammasini qamraydi"
      - "Ehtimoliy tahdidlardan boshlashni taklif qilib, sababini hujjatlashtirish"
      - "Tahdid modelini chetga qo'yib, barcha tizimlarni bir xil chuqurlikda sinash"
      - "Davlat hujumchisi odatda ichkaridan kiradi deb, faqat fizik kirishni sinash"
    answer: 1
    explain: "Eng kuchli hujumchi modeli qimmat va ko'pincha asosiy teshiklarni yashiradi. Model ehtimollik, imkoniyat va motivatsiyaga asoslanadi va mijoz bilan kelishiladi."
  - q: "OWASP bo'yicha tahdid modellashning to'rtinchi savoli qaysi?"
    options:
      - "Zaiflik uchun kim javobgar bo'ladi?"
      - "Himoya qancha turadi?"
      - "Qaysi vosita ishlatiladi?"
      - "Yetarlicha yaxshi ish qildikmi?"
    answer: 3
    explain: "To'rt savol: nima ustida ishlayapmiz, nima noto'g'ri ketishi mumkin, bu haqda nima qilamiz, yetarlicha yaxshi ish qildikmi."
task:
  title: "Tahdid ssenariylarini ustuvorlash"
  prompt: |
    `rank(scenarios, profile)` funksiyasini yozing. Ssenariy: `{ id, value, exposure, techniques }` (`value` va `exposure` 1-5). Profil: `{ capability }` - hujumchi ishlatadigan ATT&CK texnika id'lari ro'yxati.

    Qoidalar (kursning o'quv modeli, standart emas):
    - `match` = profilda bor ssenariy texnikalari soni / ssenariy texnikalari soni;
    - `score` = `value * exposure * match`, ikki xonagacha yaxlitlangan;
    - `match` 0 bo'lgan ssenariy natijaga kirmaydi;
    - natija `score` bo'yicha kamayish tartibida, teng bo'lsa `id` bo'yicha o'sish tartibida: `[{ id, score }]`.
  lang: ts
  starter: |
    type Scenario = { id: string; value: number; exposure: number; techniques: string[] };
    type Profile = { capability: string[] };

    function rank(scenarios: Scenario[], profile: Profile) {
      // TODO: match, filtr va tartiblash
      return scenarios.map((s) => ({ id: s.id, score: s.value * s.exposure }));
    }

    console.log(rank(
      [{ id: "vpn", value: 4, exposure: 5, techniques: ["T1133", "T1078"] },
       { id: "cloud", value: 5, exposure: 2, techniques: ["T1530"] }],
      { capability: ["T1078", "T1566"] },
    ));
  solution: |
    type Scenario = { id: string; value: number; exposure: number; techniques: string[] };
    type Profile = { capability: string[] };

    function rank(scenarios: Scenario[], profile: Profile) {
      return scenarios
        .map((s) => {
          const hit = s.techniques.filter((t) => profile.capability.includes(t)).length;
          const match = s.techniques.length === 0 ? 0 : hit / s.techniques.length;
          return { id: s.id, score: Math.round(s.value * s.exposure * match * 100) / 100 };
        })
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    }

    console.log(rank(
      [{ id: "vpn", value: 4, exposure: 5, techniques: ["T1133", "T1078"] },
       { id: "cloud", value: 5, exposure: 2, techniques: ["T1530"] }],
      { capability: ["T1078", "T1566"] },
    ));
  solutionNotes: |
    - `value` va `exposure` musbat, shuning uchun `score > 0` sharti `match` 0 ni chiqarib tashlaydi.
    - Teng ball uchun `id` bo'yicha tartib natijani deterministik qiladi.
    - Ko'paytma qulay, lekin taxminiy: chiqarilgan ssenariy "xavfsiz" degani emas, faqat bu profil uchun rejadan tashqarida. Uni hisobotda yozing.
  checklist:
    - "match texnikalar ulushi sifatida hisoblanadi"
    - "match 0 bo'lsa ssenariy chiqariladi"
    - "tartib: ball kamayishi, keyin id"
    - "bo'sh texnika ro'yxati xato bermaydi"
---

## Muammo

Besh kunlik pentest. Avtopark'da tashqi web sayt, mijozlar API'si, VPN, unutilgan admin panel, ofis AD domeni, telemetriya serveri, PostgreSQL va cloud akkaunt bor. Hammasini chuqur sinashga vaqt yetmaydi. Tester odatda eng qiziqarli yoki eng tanish joyga boradi. Mijoz esa boshqa narsadan qo'rqadi: yuk mashinalari xaritadan yo'qolishi, mijozlar ma'lumoti sizishi, dispetcherlik to'xtashi.

**Tahdid modeli** shu bo'shliqni yopadi: qaysi aktiv qadrli, kim unga hujum qilishi mumkin, unda qanday imkoniyat va sabab bor, qaysi yo'llar ehtimolli. Natija - sinov rejasi: nima birinchi, nima keyin, nima chiqarib qo'yiladi va nega.

## Asosiy g'oya

### To'rt savol

OWASP Threat Modeling Cheat Sheet modellashni to'rt savolga tayanadi: nima ustida ishlayapmiz, nima noto'g'ri ketishi mumkin, bu haqda nima qilamiz, yetarlicha yaxshi ish qildikmi. Birinchi savol uchun tizim sxemasi, odatda data flow diagram va ishonch chegaralari (trust boundary) chiziladi. AppSec kursida bu dasturchi nuqtai nazaridan ko'rilgan; pentestda savollar o'sha, lekin javob hujumchi taqlidini rejalashtirishga ishlatiladi.

### PTES threat modeling

PTES jarayoni to'rt qadam: tegishli hujjatlarni yig'ish, birlamchi va ikkilamchi aktivlarni ajratish, tahdidlar va tahdid jamoalarini aniqlash, ularni aktivlarga bog'lash. Model mijoz bilan birga tuziladi; black box holatida tester OSINT asosida hujumchi nuqtai nazaridan tuzadi. Model hisobot bilan topshiriladi, chunki topilma ahamiyati unga nisbatan baholanadi.

Ikkilamchi aktiv - scope'dagi tizim orqali yetiladigan boshqa qiymat. PTES misoli: sinalayotgan CRM'ning ma'lumot bazasi serverida HR bazasi ham turadi, demak CRM HR ma'lumotiga qadam bo'lishi mumkin.

**Tahdid agenti** (yoki jamoa) joylashuvi (ichki yoki tashqi), kimligi, imkoniyati va motivatsiyasi bilan yoziladi. PTES misol qilib xodimlar, rahbariyat, administratorlar, dasturchilar, pudratchilar, raqobatchilar, uyushgan jinoyatchilik, davlatlar, haktivistlar va "script kiddie" larni sanaydi. Motivatsiya: foyda, haktivizm, shaxsiy adovat, qiziqish va obro', sheriklar tizimiga yo'l. Imkoniyat tahlili vositalar, ekspluatatsiyaga kirish va aloqa usullarini baholaydi. PTES o'xshash sohadagi tashkilotlar bilan bo'lgan hodisalar xabarlarini modelni tekshirish uchun ishlatishni ham tavsiya qiladi.

### Aktivdan hujum yo'liga

Aktiv ro'yxati yetarli emas: har qimmatli aktivga qaysi yo'l bilan borish mumkinligi ham yoziladi. Avtopark misolida:

| Aktiv | Biznes zarari | Mumkin bo'lgan kirish | Ikkilamchi qiymat |
|---|---|---|---|
| Mijozlar API'si | mijoz ma'lumoti sizishi | internetdan, ilova zaifligi | ortidagi baza |
| Telemetriya ingest (app01) | mashinalar xaritadan yo'qolishi | server segmenti | baza va kesh |
| Domain controller | butun ofis to'xtashi | ish stolidan ichki yo'l | deyarli hamma narsa |
| Cloud akkaunt | zaxira va fayllar sizishi | sizgan kalit, o'g'irlangan akkaunt | boshqa muhitlar |

Bu jadval "nima bo'lsa eng yomon" savoliga javob beradi va mijoz tilida yoziladi. Texnik jamoa bilan bir qatorda biznes egalari ham so'raladi: tester server nomidan uning qiymatini bila olmaydi.

### Avtopark uchun profillar

| Profil | Joylashuv | Motivatsiya | Imkoniyat | Ehtimoliy yo'l |
|---|---|---|---|---|
| Moliyaviy motivli tashqi guruh | tashqi | pul, tovlamachilik | o'rta-yuqori | ochiq xizmat, o'g'irlangan parol, phishing |
| Norozi sobiq pudratchi | tashqi, ichki bilim bor | adovat | o'rta | qolib ketgan akkaunt, VPN |
| Ichki xodimning xatosi | ichki | yo'q | past | noto'g'ri konfiguratsiya, ochiq ulashilgan fayl |
| Raqobatchi | tashqi | ma'lumot | past-o'rta | ochiq ma'lumot, ochiq API |

Bu profillar misol: real loyihada mijozning tarixi va sohasidan kelib chiqiladi. Raqamlar o'rniga "past/o'rta/yuqori" halolroq, chunki aniqlik yo'q.

## Chuqurroq: ATT&CK va threat intelligence

### Imkoniyatni texnikaga aylantirish

"O'g'irlangan parol bilan kiradi" degan jumla sinov rejasi uchun yetarli emas. MITRE ATT&CK tilida bu `T1078` (Valid Accounts); phishing `T1566`; ochiq ilovadagi zaiflik `T1190` (Exploit Public-Facing Application); masofaviy xizmatlar `T1133` (External Remote Services); parol spraying `T1110.003`; cloud saqlash `T1530`. Texnika id'lari sinov bandini, himoyachining aniqlash qoidasini va hisobotdagi topilmani bir tilga soladi (6-dars batafsil).

ATT&CK Groups sahifalari umumiy nom bilan kuzatiladigan faoliyat klasterlarini va ularga ochiq xabarlar asosida bog'langan texnikalarni beradi. Muhim cheklov: bu faqat ochiq manbalarda ko'ringan qism. Guruh sahifasida texnika yo'qligi uni ishlatmasligini anglatmaydi, mavjudligi esa sizning mijozingizga hujum qilinishini isbotlamaydi. Kursda real guruhni taqlid qilmaymiz: profil va texnika ro'yxati yetadi.

### Threat intelligence asosidagi red teaming

TIBER-EU - ECB va Yevropa milliy markaziy banklari ishlab chiqqan (2018-yilda e'lon qilingan, 2025-yil fevralida yangilangan) threat intelligence asosidagi ethical red teaming karkasi. U maxsus tuzilgan tahdid ma'lumoti bo'yicha real hujumchi taktikalarini taqlid qiladi va tashkilotning kritik funksiyalarini sinaydi. Rollar:

| Rol | Vazifa |
|---|---|
| Blue team | Sinalayotgan tashkilot xodimlari: aniqlash va javob qobiliyati oldindan xabarsiz sinaladi |
| Threat intelligence provider | Tahdid manzarasi va tashkilot bo'yicha razvedka |
| Red team testers | Hujumni taqlid qiladi |
| Control team | Testdan xabardor yagona kichik ichki guruh, boshqaradi |
| TIBER cyber team | Nazorat organi jamoasi, talablarga muvofiqlikni kuzatadi |

Natija "o'tdi yoki yiqildi" emas, kuchli va zaif tomonlar va saboq. Avtopark darajasidagi kompaniyaga bu karkasni to'liq ko'chirish ortiqcha, lekin uchta g'oya foydali: tahdid ma'lumoti sinovdan oldin yoziladi, hujumni biladigan odamlar doirasi ongli tanlanadi va natija o'rganishga qaratiladi.

### Modelda ko'p uchraydigan xatolar

- **Hamma narsani tahdid deb yozish.** 60 qatorli ro'yxat ustuvorlik bermaydi.
- **Hujumchini o'zingizga moslash.** Tester yaxshi biladigan texnika ehtimoliy tahdid emas.
- **Eng kuchli hujumchi.** Davlat darajasidagi model qimmat va asosiy teshiklarni yashiradi.
- **Motivatsiyasiz model.** Hujumchiga nima kerakligi bilinmasa, qaysi yo'l muhimligi ham bilinmaydi.
- **Bir marta chizib unutish.** Yangi xizmat yoki integratsiya modelni eskirtiradi.

### Modeldan rejaga

Ustuvorlikdan keyin model ish rejasiga aylanadi. Har tanlangan ssenariy uchun to'rt narsa yoziladi: boshlang'ich holat (masalan, hech qanday akkauntsiz yoki oddiy xodim akkaunti bilan), maqsad (qaysi aktivga yetilganini nima isbotlaydi), RoE'da kerakli ruxsat va to'xtash nuqtasi. Maqsad isboti oldindan kelishiladi, shunda tester "qanchalik chuqur kirish kerak" degan savolni sinov o'rtasida hal qilmaydi: masalan, bazaga yetilganini jadval nomlari va yozuvlar soni ko'rsatadi, yozuvlarning o'zi olinmaydi.

Boshlang'ich holat tanlovi ham modeldan chiqadi. Agar asosiy xavf xodim akkauntining o'g'irlanishi bo'lsa, tester tashqaridan kirishni kutmaydi va mijozdan oddiy akkaunt oladi (assumed breach yondashuvi). Bu vaqtni keyingi, qimmatroq savolga sarflaydi: shu akkaunt qayergacha olib boradi va buni kim ko'radi.

### Mijoz bilan model suhbati

Modelni tester yolg'iz yozsa, u tester tasavvurini aks ettiradi. Bir soatlik suhbat ko'pincha eng ko'p ma'lumot beradi. So'raladigan savollar:

- Qaysi jarayon to'xtasa, kompaniya bir kunda eng ko'p zarar ko'radi?
- Qaysi ma'lumot tashqariga chiqsa, mijozlar yoki qonun oldida muammo bo'ladi?
- Oxirgi yillarda qanday hodisa yoki shubhali holat bo'lgan?
- Kimlarda keng huquq bor va ular ishdan ketsa akkauntlari qanday yopiladi?
- Qaysi tashqi provayderlar ichki tizimlarga kira oladi?

Oxirgi savol ayniqsa muhim: pudratchi yoki provayder orqali yo'l (ATT&CK'da `T1199`, Trusted Relationship) modelda bo'lishi mumkin, lekin provayder tizimining o'zini sinash uchun uning alohida ruxsati kerak (3-dars). Demak sinovda faqat mijoz tomonidagi nazorat tekshiriladi: provayder akkauntiga qanday huquq berilgan, u qanday autentifikatsiya qiladi va faoliyati logda ko'rinadimi.

## Misol: Avtopark ssenariylari

Aktivlar ro'yxati laboratoriyadagi host'lardan boshlanadi. Bu yerda hech qanday so'rov yuborilmaydi: model o'zimiz bilgan inventardan o'qiydi. Uchinchi tomon host'lari tahdidga ta'sir qilishi mumkin, lekin sinov nishoni emas.

```pt run
const lab = pt.lab();
const zones: Record<string, string[]> = {};
for (const h of lab.hosts) {
  if (h.owner === "third-party") continue;
  (zones[h.zone] ??= []).push(h.name.split(".")[0]);
}
pt.table(Object.entries(zones).map(([zona, hs]) => ({ zona, soni: hs.length, hostlar: hs.join(" ") })));
```

```text
 zona    | soni | hostlar
---------+------+--------------------------------
 dmz     | 6    | www api mail vpn dev-panel ns1
 corp    | 5    | dc01 fs01 ws-101 ws-102 ws-103
 servers | 4    | app01 db01 cache01 mon01
```

Endi ssenariylarni profil bo'yicha ustuvorlaymiz. `value` aktivning biznesdagi qiymati, `exposure` uning hujumchiga qanchalik ochiqligi (1-5). Bu baholar mijoz bilan suhbatdan olinadi, ball formulasi esa kursning o'quv modeli, standart emas. `pt.attack.technique` id'ning haqiqiyligini tekshiradi.

```pt run
const scenarios = [
  { id: "vpn-parol", value: 4, exposure: 5, techniques: ["T1133", "T1078", "T1110.003"] },
  { id: "api-zaiflik", value: 5, exposure: 5, techniques: ["T1190"] },
  { id: "phishing-ofis", value: 4, exposure: 3, techniques: ["T1566", "T1078"] },
  { id: "cloud-saqlash", value: 5, exposure: 2, techniques: ["T1530", "T1552"] },
];
const profile = ["T1133", "T1078", "T1190", "T1566"];
const rows = scenarios.map((s) => {
  const hit = s.techniques.filter((t) => profile.includes(t));
  return { ssenariy: s.id, mos: hit.length + "/" + s.techniques.length, ball: +(s.value * s.exposure * hit.length / s.techniques.length).toFixed(2) };
}).sort((a, b) => b.ball - a.ball);
pt.table(rows);
for (const t of ["T1190", "T1133", "T1078"]) console.log(t, pt.attack.technique(t).name);
```

```text
 ssenariy      | mos | ball
---------------+-----+-------
 api-zaiflik   | 1/1 | 25
 vpn-parol     | 2/3 | 13.33
 phishing-ofis | 2/2 | 12
 cloud-saqlash | 0/2 | 0
T1190 Exploit Public-Facing Application
T1133 External Remote Services
T1078 Valid Accounts
```

API birinchi: qimmatli, internetga ochiq va profil imkoniyatiga mos. Cloud saqlash bu profil uchun nol ball oldi, lekin bu "xavfsiz" degani emas: boshqa profil (masalan, ochiq repo'dan kalit topadigan hujumchi) uni yuqoriga chiqaradi. Shuning uchun chiqarib qo'yilgan ssenariylar va sababi hisobotga yoziladi.

Ssenariy rejaga kirgani ruxsat emas. `phishing-ofis` kabi odamlarga qaratilgan sinov RoE'da alohida ruxsat etilishi kerak (3-dars), aks holda u faqat modelda qoladi.

### Mashq: ssenariylarni ustuvorlash

Profilga mos ssenariylarni ballaydigan va tartiblaydigan funksiya yozing.

```pt run
type Scenario = { id: string; value: number; exposure: number; techniques: string[] };
type Profile = { capability: string[] };

function rank(scenarios: Scenario[], profile: Profile) {
  // TODO: match, filtr va tartiblash
  return scenarios.map((s) => ({ id: s.id, score: s.value * s.exposure }));
}

console.log(rank(
  [{ id: "vpn", value: 4, exposure: 5, techniques: ["T1133", "T1078"] },
   { id: "cloud", value: 5, exposure: 2, techniques: ["T1530"] }],
  { capability: ["T1078", "T1566"] },
));
```

```pt test
const sc = (id: string, value: number, exposure: number, techniques: string[]) => ({ id, value, exposure, techniques });
const p = { capability: ["T1078", "T1190"] };
check("mos ulush ballni kamaytiradi", () => rank([sc("a", 4, 5, ["T1133", "T1078"])], p)[0].score === 10);
check("mos kelmaydigan ssenariy chiqariladi", () => rank([sc("c", 5, 5, ["T1530"])], p).length === 0);
check("ball bo'yicha kamayish", () => rank([sc("x", 2, 2, ["T1078"]), sc("y", 5, 5, ["T1190"])], p).map((r) => r.id).join() === "y,x");
check("teng ballda id tartibi", () => rank([sc("b", 3, 4, ["T1078"]), sc("a", 4, 3, ["T1190"])], p).map((r) => r.id).join() === "a,b");
check("ikki xonagacha yaxlitlash", () => rank([sc("z", 5, 4, ["T1078", "T1133", "T1566"])], p)[0].score === 6.67);
check("bo'sh texnika ro'yxati", () => rank([sc("e", 5, 5, [])], p).length === 0);
```

## Qachon qo'llamaslik kerak

**Tahdid modeli qamrovni torin qilishning bahonasi emas.** Compliance yoki shartnoma keng qamrov talab qilsa, model tartibni belgilaydi, nishonlarni olib tashlamaydi.

**Ma'lumotsiz aniqlik ko'rsatmang.** "Hujum ehtimoli 37%" kabi raqam asossiz bo'lsa, qarorni chalg'itadi.

**Ssenariy ruxsat bermaydi.** Ijtimoiy muhandislik, fizik kirish yoki uchinchi tomon orqali yo'l modelda qimmatli bo'lsa ham, RoE'da yozilmaguncha bajarilmaydi.

**Real shaxslarni nishonga aylantirmang.** Profil "buxgalter roli" darajasida yoziladi; aniq odamning shaxsiy hayotini yig'ish 13-darsdagi maxfiylik chegarasiga to'qnashadi.

## Himoyachi nuqtai nazaridan

Tahdid modeli himoyachi uchun ham reja: ustuvor ssenariyning har texnikasi bo'yicha "buni qayerda ko'ramiz?" savoli beriladi (autentifikatsiya logi, web access log, CloudTrail, EDR). Ko'rish imkoni yo'q bo'lsa, bu topilma: hujum bo'lmasa ham aniqlash bo'shlig'i. Keyin modelni hisobot bilan birga saqlang va yangi xizmat qo'shilganda, muhim hodisadan keyin yoki yiliga kamida bir marta qayta ko'ring. 10-modulda bu ssenariylarni aniqlash qoidalari va purple team mashqlariga aylantiramiz.

## Xulosa

- Tahdid modeli cheklangan vaqtni aktiv qiymati va haqiqiy hujumchi imkoniyatiga mos taqsimlaydi.
- PTES: hujjat yig'ish, birlamchi va ikkilamchi aktivlar, tahdid agentlari (joylashuv, imkoniyat, motivatsiya), bog'lash.
- ATT&CK texnika id'lari ssenariyni sinov va aniqlash bilan bog'laydi; guruh sahifalari ochiq xabarlarning faqat bir qismi.
- TIBER-EU tahdid ma'lumotiga asoslangan red teaming uchun rollar va bosqichlar beradi; kichik tashkilot uning g'oyalarini soddalashtirib oladi.
- Chiqarib qo'yilgan ssenariylar sababi bilan yoziladi. Keyingi dars texnikalarni kill chain va ATT&CK tuzilmasida ko'radi.
