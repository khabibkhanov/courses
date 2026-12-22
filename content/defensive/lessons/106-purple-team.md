---
n: 106
slug: purple-team
title: "Purple team va detection validatsiyasi"
summary: "Aniqlash zanjirini nazoratli sinov bilan tekshirish: yozma qoidalar, qadam bo'yicha telemetriya va alert matritsasi, bo'shliq turini aniqlash va regressiya sinovi."
duration: 45
sources:
  - id: ctid-emulation
    note: "Adversary Emulation Library: to'liq va micro emulation rejalari, himoyani sinash maqsadi"
  - id: attack-detection-strategies
    note: "ATT&CK detection strategies: texnika uchun aniqlash yondashuvi va analytics"
  - id: nist-800-115
    note: "SP 800-115: Rules of Engagement, sinov rejasida manba manzillari va xabardor qilinadiganlar, hodisa yuz bersa to'xtash"
quiz:
  - q: "Sinovdan keyin hisobot: \"ssenariy aniqlandi\". Nega bu yetarli emas?"
    options:
      - "Aniqlash natijasi har doim qoidalar qamrovi foizida yozilishi shart"
      - "Bitta qadamdagi alert qolgan qadamlar ko'rinmasligini yashiradi"
      - "Ssenariy aniqlangan bo'lsa, har qadam uchun kamida bitta qoida ishlagan demakdir"
      - "Ssenariy kamida uch xil alert bergandagina aniqlangan deb hisoblanadi"
    answer: 1
    explain: "Bitta kech qadamdagi alert bilan ham ssenariy \"ushlangan\" bo'ladi. Qaysi qadam ko'rinmagani va nega ko'rinmagani yaxshilash rejasini beradi."
  - q: "Qadam hodisasi manbada bor, markazga kelgan, lekin alert yo'q. Bo'shliq turi qaysi?"
    options:
      - "Telemetriya bo'shlig'i: hostda audit sozlamasi hodisani yozmayapti"
      - "Yig'ish bo'shlig'i: agent hodisani yetkazmayapti yoki parse qilmayapti"
      - "Javob bo'shlig'i: navbatchi alertni ko'rib, runbook'ni bajarmagan"
      - "Aniqlash bo'shlig'i: mos qoida yo'q yoki uning sharti hodisaga to'g'ri kelmaydi"
    answer: 3
    explain: "Ma'lumot bor va kelgan, uni tanlaydigan mantiq yo'q yoki sharti mos emas. Yangi log emas, qoida ishlanadi."
  - q: "Sinov oldidan nima yozma kelishiladi?"
    options:
      - "Doira, vaqt, manbalar, to'xtatish sharti, xabar beriladiganlar va vakolat"
      - "Ishlatiladigan vosita va uning versiyasi; qolgani sinov davomida kelishiladi"
      - "Hisobot formati va balli; hostlar ro'yxati sinovdan keyin yoziladi"
      - "Og'zaki kelishuv, chunki yozma reja SOC'ni oldindan tayyorlaydi"
    answer: 0
    explain: "Yozma Rules of Engagement jamoaga vakolat beradi va haqiqiy hodisani sinovdan ajratishga yordam beradi. Kimlar oldindan bilmasligi ham aynan shu hujjatda tanlanadi."
  - q: "Sinov paytida sinov rejasida yo'q manzildan shu hostga ulanish ko'rindi. Nima qilasiz?"
    options:
      - "Sinovning kutilmagan qismi deb belgilab, matritsaga qo'shasiz"
      - "Sinov oynasi tugashini kutib, keyin shu manzilni alohida tekshirasiz"
      - "Sinovni to'xtatib, incident tartibini darhol boshlaysiz"
      - "Manzilni sinov allowlist'iga qo'shib, alert shovqinini kamaytirasiz"
    answer: 2
    explain: "Sinov oynasi hujumchi uchun ham parda bo'lishi mumkin. Rejada yo'q manba sinov emas, deb qaraladi."
  - q: "Parser yangilandi, qoidalar o'zgarmadi. Eski sinovni qayta ishga tushirish nima uchun?"
    options:
      - "Hisobot sanasini yangilab, auditorga qoidalar tekshirilganini ko'rsatish uchun"
      - "Regressiya tekshiruvi: maydon o'zgarib, qoida jim o'lgan bo'lishi mumkin"
      - "Shart emas: qoida matni o'zgarmagan bo'lsa, natijasi ham o'zgarmaydi"
      - "Parser yangilangach alert soni kamaymasligini, ko'payishini ta'minlash uchun"
    answer: 1
    explain: "Qoida matni o'zgarmasa ham unga keladigan ma'lumot o'zgaradi. Saqlangan namunalar va davriy sinov buzilishni hodisadan oldin topadi."
  - q: "Hamma sinov o'tdi. Qaysi xulosa halol?"
    options:
      - "Tizim shu aktyorning hujumlariga to'liq chidamli ekani isbotlandi"
      - "Sinalgan texnikalar yopildi, endi ularni qayta sinash shart emas"
      - "Qoidalar shu texnikalarning barcha bajarilish yo'llarini ko'radi"
      - "Faqat sinalgan namuna shu muhitda, shu sanada aniqlangani ko'rsatildi"
    answer: 3
    explain: "Bitta texnikaning ko'p bajarilish yo'li bor. Natija sinalgan namuna va sana bilan cheklanadi."
task:
  title: "Bo'shliq turini aniqlash"
  prompt: |
    `gap(step)` funksiyasini yozing. `step`: `generated` (hostda hodisa yozildimi), `collected` (markazga keldimi), `alerted` (alert chiqdimi), `handled` (odam mezon bo'yicha javob berdimi).

    Zanjirdagi **birinchi** uzilgan bo'g'inni qaytaring: `"telemetry"`, `"collection"`, `"detection"`, `"response"` yoki hammasi bor bo'lsa `"passed"`.
  lang: ts
  starter: |
    type Step = { generated: boolean; collected: boolean; alerted: boolean; handled: boolean };

    function gap(step: Step): "telemetry" | "collection" | "detection" | "response" | "passed" {
      // TODO: hozir faqat alert bor-yo'qligiga qaraydi
      return step.alerted ? "passed" : "detection";
    }

    console.log(gap({ generated: true, collected: false, alerted: false, handled: false }));
  solution: |
    type Step = { generated: boolean; collected: boolean; alerted: boolean; handled: boolean };

    function gap(step: Step): "telemetry" | "collection" | "detection" | "response" | "passed" {
      if (!step.generated) return "telemetry";
      if (!step.collected) return "collection";
      if (!step.alerted) return "detection";
      if (!step.handled) return "response";
      return "passed";
    }

    console.log(gap({ generated: true, collected: false, alerted: false, handled: false }));
  solutionNotes: |
    - Tartib muhim: log yozilmagan joyda qoida yozish foydasiz.
    - Alert chiqishi yakun emas: javobsiz alert ham uzilish.
    - Har turning egasi boshqa: host sozlamasi, pipeline, qoida muallifi, SOC jarayoni.
    - Real sinovda har maydon dalil bilan to'ldiriladi (hodisa ID, alert ID, ticket).
  checklist:
    - "Birinchi uzilgan bo'g'in qaytadi"
    - "Alert bor, javob yo'q holati alohida"
    - "Hammasi bor bo'lsa passed"
---

## Muammo

Avtopark'da qoidalar kutubxonasi bor, qamrov jadvali yashil. Uch oy oldin kimdir `ws` stansiyalarida Sysmon konfiguratsiyasini yangiladi va process hodisalarining bir qismi kelmay qoldi. Hech kim sezmadi: qoida xato bermaydi, u shunchaki jim turadi. Buni birinchi bo'lib haqiqiy hodisa ko'rsatdi.

"Bizda qoida bor" degan gap aniqlash ishlashini isbotlamaydi. Zanjir uzun: hostda hodisa yozilishi, markazga kelishi, parse bo'lishi, qoida ishlashi, alert navbatga tushishi va odamning javob berishi. Zanjirni faqat oxirigacha sinab tekshirish mumkin.

## Asosiy g'oya

### Purple team

Purple team alohida jamoa emas, ish usuli: hujum xatti-harakatini modellovchi tomon (red) va himoya (blue) birga o'tiradi, har qadamdan keyin "ko'rdingmi, qayerda uzildi" deb so'raydi va darhol tuzatadi. Maqsad yashirinib o'tish emas, himoyani yaxshilash. Offensive kursining 85 va 86-darslari shu ishni hujum tomondan ko'rsatadi; bu dars SOC tomondan: nimani kutish, nimani yozib olish va natijani qanday o'qish.

Sinov rejasi uchun tayyor asos bor. MITRE Center for Threat-Informed Defense Adversary Emulation Library'da ikki xil reja e'lon qiladi: **full emulation** (bitta tahdid aktyorining boshidan oxirigacha yo'li) va **micro emulation** (ko'p aktyorda uchraydigan tor xatti-harakat). Kichik jamoa uchun ikkinchisidan boshlash oson: bir texnika, bir host, bir kunda natija. ATT&CK'ning detection strategies bo'limi esa texnikani qaysi ma'lumot va mantiq bilan izlash haqida boshlang'ich yo'nalish beradi.

### Sinovdan oldin yoziladigan qoidalar

NIST SP 800-115 sinov boshlanishidan oldin **Rules of Engagement** (ROE) tuzishni aytadi: ruxsat etilgan amallar va cheklovlar, ular jamoaga vakolat beradi. SOC nuqtai nazaridan kamida shular yozilsin:

| Band | Nega |
|---|---|
| Vakolat beruvchi (tizim egasi) va imzo | ruxsatsiz sinov hujumdan farq qilmaydi |
| Doira: hostlar, akkauntlar, texnikalar, taqiqlanganlar | ishlab turgan xizmatga zarar yetmasin |
| Vaqt oynasi va sinov manba manzillari | alertni sinovdan ajratish mumkin bo'lsin |
| Kim oldindan biladi | javobni ham sinamoqchi bo'lsangiz, navbatchi bilmasligi mumkin, lekin kimdir bilishi shart |
| To'xtatish sharti va aloqa | haqiqiy hodisa yoki kutilmagan ta'sir bo'lsa darhol |
| Tozalash | sinov akkaunti, fayl, qoida istisnolari olib tashlanadi |

SP 800-115 ga ko'ra sinov paytida hodisa yuz bersa, u hal qilinib davom etishga ruxsat berilguncha faoliyat to'xtatiladi. Sinov oynasi haqiqiy hujumchi uchun parda bo'lmasligi kerak: rejada yo'q manba yoki akkaunt haqiqiy hodisa deb ko'riladi.

## Chuqurroq: qadam matritsasi va bo'shliq turlari

Natija "ssenariy ushlandi" emas, qadamlar matritsasi:

| Ustun | Savol | Dalil |
|---|---|---|
| Qadam va texnika | nima bajarildi, qachon | sinov jurnali |
| Telemetriya | hostda hodisa yozildimi | manba logi |
| Yig'ish | markazga keldimi, parse bo'ldimi | SIEM qidiruvi, hodisa ID |
| Aniqlash | qaysi qoida alert berdi | alert ID |
| Javob | kim, qancha vaqtda, nima qildi | ticket |

Birinchi uzilgan bo'g'in bo'shliq turini beradi. **Telemetriya** bo'shlig'i host sozlamasi bilan, **yig'ish** bo'shlig'i pipeline bilan, **aniqlash** bo'shlig'i qoida bilan, **javob** bo'shlig'i runbook va navbat bilan yopiladi. Aralashtirilsa jamoa yo'q logga qoida yozib vaqt yo'qotadi.

### Regressiya

Bir marta o'tgan sinov doim o'tmaydi: agent yangilanadi, maydon nomi o'zgaradi, istisno qo'shiladi, manba o'chadi. Shuning uchun har tuzatilgan bo'shliqdan **regressiya namunasi** qoladi (35-dars) va ikki darajada takrorlanadi. Arzon daraja: saqlangan hodisalarni qoidadan o'tkazish (har o'zgarishda). Qimmat daraja: hostda nazoratli qayta bajarish (chorakda yoki agent, parser yangilanganda), chunki faqat u telemetriya va yig'ishni ham tekshiradi.

### Sinov jurnali

Sinovning eng arzon va eng ko'p unutiladigan qismi aniq jurnal. Har amal uchun kamida: boshlanish va tugash vaqti (UTC), host, akkaunt, manba manzili, texnika identifikatori, kutilgan log manbasi va kutilgan alert. Jurnalsiz "alert kelmadi" degan xulosa shubhali: amal umuman bajarilmagan, boshqa hostda bajarilgan yoki vaqt farqi sabab qidiruv oynasidan tashqarida qolgan bo'lishi mumkin. Soat sinxronligi shu yerda ham muhim (10-dars).

Kutilgan natijani sinovdan **oldin** yozing. Keyin yozilgan "bu baribir ko'rinmasligi kerak edi" degan izoh bo'shliqni yo'qqa chiqaradi. Kutilgan va kuzatilgan ikki alohida ustun bo'lsin.

### Uchrashuv tartibi

Purple mashq qisqa sikllar bilan boradi: bitta qadam bajariladi, ikki tomon birga qidiradi, uzilish joyi nomlanadi, tuzatish egasi yoziladi, keyingisiga o'tiladi. Tuzatishni o'sha zahoti qilish mumkin bo'lsa qiling va qadamni qayta bajaring. Katta tuzatish (yangi manba, parser) uchun ticket ochiladi.

Natijani ayblov sifatida ishlatmang: bo'shliq topish mashqning maqsadi. Kimningdir qoidasi ishlamadi degan xulosa odamlarni keyingi safar xavfsiz, ya'ni oson qadamlarni tanlashga undaydi (94-darsdagi blameless tamoyil). Hisobotda raqamlar faraz va chegaralari bilan beriladi: nechta texnika tanlandi, nima uchun aynan shular, nimalar qamralmadi.

### Texnikani tanlash

Ro'yxatdagi hamma texnikani sinab bo'lmaydi. Tanlov uch savoldan chiqadi: tahdid modelingizda qaysi aktyor va yo'l bor (4 va 73-darslar), qaysi aktivga tegadi va qaysi aniqlash yangi yoki yaqinda o'zgargan. Allaqachon har hafta haqiqiy alert beradigan qoidani sinashdan ko'ra, hech qachon ishlamagan jim qoidani sinash ko'proq ma'lumot beradi.

## Misol: sinov natijasini qadamlarga yoyish

> **Ta'lim maqsadida.** Phishing xati, endpoint persistence va web shell izlari bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Modelda "nazoratli sinov" o'rnida tayyor ikki ssenariy. `truth` har hodisaning qadamini biladi; real sinovda bu vazifani sinov jurnali bajaradi. Kutubxonadagi qoidalarni ishlatib, har qadam alertga kirganini tekshiramiz.

```soc run
const d = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint", "web-shell"] });
const alerts = soc.detect.run(soc.detect.library(), d.events);
const hit = new Set(alerts.flatMap((a) => a.events.map((e) => e.id)));
const rows = {};
for (const e of d.events) {
  const t = d.truth.get(e.id);
  if (!t) continue;
  const r = (rows[t.step] ??= { qadam: t.step, texnika: t.technique, manba: new Set(), alert: false });
  r.manba.add(e.source);
  if (hit.has(e.id)) r.alert = true;
}
soc.table(Object.values(rows).map((r) => ({ ...r, manba: [...r.manba].join(",") })));
for (const s of soc.detect.evaluate(soc.detect.library(), d).scenarios) console.log(s.scenario, "ushlandi:", s.caught, "| qoidalar:", s.rules.length);
```

```text
 qadam               | texnika   | manba     | alert
---------------------+-----------+-----------+-------
 razvedka            | T1595.003 | web       | true
 fayl yuklash        | T1190     | web       | false
 web shell           | T1505.003 | web       | false
 buyruqlar           | T1059.004 | auditd    | true
 phishing xati       | T1566.002 | mail      | true
 havola bosildi      | T1204.001 | dns,proxy | false
 fayl ochildi        | T1204.002 | sysmon    | false
 skript ishga tushdi | T1059.001 | sysmon    | true
 persistence         | T1547.001 | sysmon    | true
 beacon              | T1071.001 | flow      | true
web-shell ushlandi: true | qoidalar: 2
phishing-endpoint ushlandi: true | qoidalar: 4
```

Ikkala ssenariy "ushlangan", lekin jadvalda alertsiz qadamlar bor. Har biri uchun savol: bu qadamni alohida ko'rishimiz kerakmi? Ba'zan javob "yo'q": keyingi qadam ishonchli ushlanadi va oldingisiga qoida yozish shovqin beradi. Bu qaror ham yoziladi.

Endi regressiya: Sysmon hodisalari markazga kelmay qoldi deb faraz qilamiz va aynan shu sinovni takrorlaymiz.

```soc run
const run = (sources) => {
  const d = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint", "web-shell"], sources });
  return soc.detect.evaluate(soc.detect.library(), d).scenarios;
};
const all = ["mail", "dns", "proxy", "sysmon", "flow", "web", "auditd"];
const before = run(all);
const after = run(all.filter((s) => s !== "sysmon"));
for (const b of before) {
  const a = after.find((x) => x.scenario === b.scenario);
  console.log(b.scenario, "| ushlandi:", b.caught, "->", a.caught, "| qoida:", b.rules.length, "->", a.rules.length);
  for (const r of b.rules.filter((r) => !a.rules.includes(r))) console.log("   yo'qoldi:", r);
}
```

```text
web-shell | ushlandi: true -> true | qoida: 2 -> 2
phishing-endpoint | ushlandi: true -> true | qoida: 4 -> 2
   yo'qoldi: Office ilovasi skript interpretatorini ishga tushirdi
   yo'qoldi: Run kalitiga AppData'dan dastur yozildi
```

Eng muhim qator: `ushlandi` ustuni o'zgarmadi, qoidalar soni esa kamaydi. Faqat ssenariy darajasida o'lchaydigan jamoa Sysmon yo'qolganini sezmaydi. Regressiya mezoni "biror alert bor" emas, "kutilgan qoidalar ro'yxati to'liq". Manba uzilishini esa sinovni kutmasdan heartbeat va hajm kuzatuvi ko'rsatishi kerak (19 va 30-darslar).

Model cheklovi: bu yerda `sources` ro'yxatidan manba olib tashlash uzilishni toza ko'rsatadi. Real tizimda uzilish qisman bo'ladi: bir necha host, bir necha maydon, kechikish.

### Mashq: bo'shliq turini aniqlash

```soc run
type Step = { generated: boolean; collected: boolean; alerted: boolean; handled: boolean };

function gap(step: Step): "telemetry" | "collection" | "detection" | "response" | "passed" {
  // TODO: hozir faqat alert bor-yo'qligiga qaraydi
  return step.alerted ? "passed" : "detection";
}

console.log(gap({ generated: true, collected: false, alerted: false, handled: false }));
```

```soc test
const s = (generated, collected, alerted, handled) => ({ generated, collected, alerted, handled });
check("log yozilmagan", () => gap(s(false, false, false, false)) === "telemetry");
check("log markazga kelmagan", () => gap(s(true, false, false, false)) === "collection");
check("qoida ko'rmagan", () => gap(s(true, true, false, false)) === "detection");
check("alert javobsiz qolgan", () => gap(s(true, true, true, false)) === "response");
check("to'liq yo'l o'tgan", () => gap(s(true, true, true, true)) === "passed");
check("yozilmagan hodisa uchun eski alert hisobga olinmaydi", () => gap(s(false, true, true, true)) === "telemetry");
```

### Sinov va javob: odamlarni ham o'lchash

Alert chiqishi yarim yo'l. Sinovning ikkinchi qismida navbatchi alertni qanday ochganini, qaysi savolni berganini, runbook qayerda yordam bermaganini kuzating. Ko'p uchraydigan bo'shliqlar: alert matnida host egasi yo'q, keyingi qidiruv uchun so'rov tayyor emas, hostni ajratish huquqi kimdaligi noma'lum, tunda aloqa ro'yxati eskirgan. Ularning hech biri qoida bilan yopilmaydi, hammasi runbook, ruxsat va aloqa ishi.

Javob vaqtini o'lchashda boshlanish nuqtasini oldindan kelishing: hodisa bajarilgan paytmi, alert chiqqan paytmi yoki navbatchi ochgan paytmi. Har xil nuqta bilan o'lchangan ikki sinovni solishtirib bo'lmaydi. Natijani keyingi sinovda shu ta'rif bilan takrorlang va faqat o'zgarishni ko'rsating, bitta yaxshi natijani "tizim tayyor" deb e'lon qilmang.

Oxirida tozalashni tasdiqlang: yaratilgan akkaunt, fayl, rejalashtirilgan vazifa va vaqtincha istisnolar olib tashlandi, buni kim tekshirgani yozildi.

## Qachon qo'llamaslik kerak

**Asos yo'q bo'lsa sinov erta.** Loglar yig'ilmagan, navbatni hech kim o'qimaydigan muhitda sinov bitta narsani aytadi: hech narsa ko'rinmaydi. Buni inventar ham aytadi, arzonroq.

**Yozma ruxsatsiz bajarmang.** "O'zimizning server" degani ruxsat emas: tizim egasi, doira va vaqt yozilmagan sinov qonun va shartnoma savolini ochadi.

**Ishlab turgan muhitda zarar beradigan qadamni sinamang.** Shifrlash, o'chirish, ommaviy bloklash kabi ta'sir alohida sinov muhitida yoki faqat izini xavfsiz modellab tekshiriladi.

**Ball musobaqasiga aylantirmang.** "90% qamrov" texnikalar ro'yxatidan tanlangan namunalarga bog'liq. Bitta texnikaning boshqa bajarilish yo'li sinalmagan qoladi.

**Sinov uchun istisno qoldirmang.** Shovqinni kamaytirish uchun sinov manzilini allowlist'ga qo'yish va unutish doimiy ko'r nuqta ochadi: har istisnoda egasi va tugash sanasi bo'lsin.

### Ko'p uchraydigan xatolar

| Xato | Nega zararli | O'rniga |
|---|---|---|
| Sinovni faqat alert chiqqaniga qarab baholash | telemetriya, yig'ish va javob bo'shliqlari yashirinadi | qadam matritsasi |
| Sinov vaqtida qoidani yashirincha yozib, "o'tdi" deyish | umumiylik tekshirilmaydi | tuzatishdan keyin o'zgartirilgan sharoitda qayta bajaring |
| Faqat ommabop texnikalarni tanlash | o'z xavfingiz qoplanmaydi | tahdid modelidan tanlang |
| Sinovdan keyin tozalamaslik | sinov akkaunti va istisno haqiqiy eshikka aylanadi | tozalash ro'yxati va tekshiruvchi |
| Natijani odamlarni baholashga ishlatish | jamoa oson sinov tanlaydi | bo'shliqni tizim xatosi deb yozing |

### Avtopark uchun birinchi mashq qanday ko'rinadi

Birinchi urinish kichik bo'lsin. Maqsad: "`ws` stansiyasida Office ilovasidan skript interpretatori ishga tushsa, o'n besh daqiqada navbatchi alertni ko'radi". Doira: bitta sinov stansiyasi va sinov akkaunti, ish kuni kunduzi, tizim egasining yozma ruxsati. Kutilgan dalil: process yaratilishi hodisasi, markazda parse qilingan yozuv, bitta nomlangan qoida alerti va ticket. Muvaffaqiyat mezoni shu to'rt narsaning hammasi. Birortasi yo'q bo'lsa mashq muvaffaqiyatsiz emas, u aniq bo'shliqni topgan bo'ladi.

## Amalda nima qilish kerak

- chorakda bitta tor micro emulation: eng muhim aktivga tegadigan 2-3 texnika;
- ROE shablonini bir marta tuzing va har sinovda sanasi, doirasi, vakolat beruvchisi bilan to'ldiring;
- natijani qadam matritsasi sifatida saqlang, har bo'shliqqa tur, egasi va muddat bering;
- tuzatishdan keyin o'sha qadamni qayta bajaring, "tuzatildi" degan so'z bilan yopmang;
- kutilgan qoidalar ro'yxatini regressiya sinovi qiling va parser, agent, qoida o'zgarganda ishga tushiring;
- o'lchang: sinalgan texnikalar soni, o'tgan qadamlar ulushi, bo'shliqni yopish muddati, birinchi alertgacha vaqt.

## Xulosa

- Purple team aniqlash zanjirini hodisadan javobgacha nazoratli tekshiradi.
- Yozma ROE vakolat, doira, to'xtatish sharti va sinovni hujumdan ajratish yo'lini beradi.
- Natija qadam bo'yicha yoziladi: telemetriya, yig'ish, aniqlash yoki javob bo'shlig'i.
- Modelda bitta manba yo'qolganda ssenariylar "ushlangan" qoldi, ammo qoidalar kamaydi.
- O'tgan sinov sana va namuna bilan cheklangan; regressiya uni tirik saqlaydi.
