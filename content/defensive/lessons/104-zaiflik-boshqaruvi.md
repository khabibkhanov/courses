---
n: 104
slug: zaiflik-boshqaruvi
title: "Zaiflik boshqaruvi SOC bilan: KEV, SSVC va kompensatsion aniqlash"
summary: "Zaiflik ro'yxatini CVSS balli bo'yicha emas, ekspluatatsiya dalili, ekspozitsiya va ta'sir bo'yicha tartiblash: KEV, EPSS, SSVC va CISA BOD 26-04 jadvali, patch bo'lmagan davrni kompensatsion nazorat va aniqlash bilan yopish."
duration: 45
sources:
  - id: cisa-bod-26-04
    note: "BOD 26-04: to'rt qaror o'zgaruvchisi, muddatlar jadvali (Table 1), forensic triage, hisob boshlanishi, BOD 22-01 va 19-02 bekor qilingani"
  - id: kev
    note: "KEV katalogi: kiritish mezonlari (CVE ID, faol ekspluatatsiya dalili, aniq chora)"
  - id: ssvc
    note: "CISA SSVC: qaror nuqtalari va to'rt natija (Track, Track*, Attend, Act)"
  - id: nist-800-40r4
    note: "Patch boshqaruvi profilaktik texnik xizmat sifatida; xavfga javob turlari (accept, mitigate, transfer, avoid)"
  - id: epss
    note: "EPSS: keyingi 30 kunda ekspluatatsiya faoliyati ehtimoli bahosi, 0 dan 1 gacha"
quiz:
  - q: "Skaner ikki topilma beradi: A - CVSS 9.8, ichki sinov serverida, KEV'da yo'q; B - CVSS 7.2, internetga ochiq API'da, KEV'da. Qaysi birinchi?"
    options:
      - "A: CVSS 9.8 eng og'ir ta'sirni va hujum ehtimolini ko'rsatadi"
      - "B: faol ekspluatatsiya dalili (KEV) va internetdan ochiqligi bor"
      - "Ikkalasi bir muddatda: 7.0 dan yuqori har bir ball shoshilinch"
      - "A: ichki sinov serveri kam kuzatiladi, shuning uchun hujumchi avval unga boradi"
    answer: 1
    explain: "CVSS bazaviy balli zaiflikning xususiyatini tavsiflaydi, u hozir ekspluatatsiya qilinayotganini yoki sizda ochiq turganini bilmaydi. KEV va ekspozitsiya aynan shu ikki faktni qo'shadi."
  - q: "Zaiflik KEV katalogida yo'q. Bu nimani bildiradi?"
    options:
      - "Zaiflik hozircha ekspluatatsiya qilinmayapti, buni CISA tekshirib tasdiqlagan"
      - "Ishlab chiqaruvchi yangilanish chiqarmagan, shuning uchun hozir chora yo'q"
      - "Faol ekspluatatsiya dalili hali kiritilmagan; bu xavfsizlik isboti emas"
      - "Zaiflikning EPSS bahosi past bo'lgani uchun katalog mezonidan o'tmagan"
    answer: 2
    explain: "Katalog dalil yetganda to'ldiriladi. Ro'yxatda yo'qligi hodisa bo'lmayotganini isbotlamaydi, o'z loglaringizni ham tekshirasiz."
  - q: "BOD 26-04 jadvalida ochiq, KEV'da, avtomatlashtiriladigan va to'liq nazorat beradigan zaiflik uchun nima talab qilinadi?"
    options:
      - "3 kalendar kun ichida tuzatish va buzilish izini forensic triage bilan tekshirish"
      - "3 kun ichida patch qo'yish; buzilish izini faqat alert chiqsa tekshirish"
      - "14 kun ichida patch qo'yish va shu davrda haftalik holat hisobotini yuborish"
      - "Navbatdagi rejali yirik yangilanishda tuzatish va istisno yozuvini ochish"
    answer: 0
    explain: "Eng shoshilinch holatda patch yetmaydi: zaiflik ochiq turgan paytda tizim buzilgan bo'lishi mumkin, shuning uchun dalil tekshiruvi ham talab qilinadi."
  - q: "Patch ishlab chiqaruvchidan hali chiqmagan, zaif tizim ishlab turishi shart. SOC'ning eng foydali qadami qaysi?"
    options:
      - "Patch chiqquncha kutish: SOC zaiflikni o'zi tuzata olmaydi, bu IT vazifasi"
      - "Shu tizimning alertlarini o'chirish: zaiflik ma'lum, navbatda takrorlanmasin"
      - "Skaner hisobotiga \"patch yo'q\" deb yozib, topilmani keyingi chorakka o'tkazish"
      - "Ekspozitsiyani kamaytirish, aniqlashni tekshirish, muddatli xavf qabuli"
    answer: 3
    explain: "Kompensatsion nazorat (tarmoq cheklovi, funksiyani o'chirish) va aniqlash xavfni kamaytiradi; qabul qilingan qoldiq xavfning egasi va muddati bo'lishi kerak."
  - q: "Laboratoriyada web server bola jarayoni qoidasi alert berdi. Jamoa \"demak patch shart emas\" deydi. Nima noto'g'ri?"
    options:
      - "Bunday qoida faqat Windows'da ishlaydi, Linux hostni ko'rmaydi"
      - "Aniqlash hujumni to'xtatmaydi va faqat o'zi kutgan yo'lni ko'radi"
      - "Laboratoriyada ishlagan qoida tizimda sinalguncha patch kechiktiriladi"
      - "Patch faqat KEV uchun, qolganini qoida bilan kuzatish yetadi"
    answer: 1
    explain: "Aniqlash hodisadan keyin ishlaydi va bitta xulqni kutadi. Boshqa ta'sir yo'li jim o'tadi. Kompensatsion aniqlash vaqt yutadi, o'rin bosmaydi."
  - q: "SSVC natijasi Track* bo'ldi. Qanday o'qiladi?"
    options:
      - "Darhol tuzatish: yulduzcha rahbariyatni shu kuni jalb qilish kerakligini bildiradi"
      - "Harakat shart emas: yulduzcha topilma skanerning yolg'on xulosasi ekanini bildiradi"
      - "Rejali muddatda tuzatiladi, lekin o'zgarishlar diqqat bilan kuzatiladi"
      - "Rejadan oldin tuzatiladi va rahbar e'tibori talab qilinadi"
    answer: 2
    explain: "Track* rejali tuzatishda qoladi, ammo ekspluatatsiya holati o'zgarsa qaror qayta ko'riladi."
task:
  title: "Zaiflik rejasi"
  prompt: |
    `vulnPlan(v, today)` funksiyasini yozing. `v`: `id`, `days` (ruxsat etilgan kalendar kun yoki `null` - rejali yangilanish), `kevAdded` (sana yoki `null`), `detected` (sana yoki `null`), `patched` (`true`/`false`), `exposed` (`true`/`false`).

    1. `due`: hisob boshlanishi `kevAdded` va `detected` ichidagi eng oldingi sana; `due` = boshlanish + `days` kun, `YYYY-MM-DD`. `days === null` yoki ikkala sana yo'q bo'lsa `null`.
    2. `overdue`: patch qo'yilmagan va `today > due` bo'lsa `true`.
    3. `compensate`: patch qo'yilmagan va tizim ochiq (`exposed`) bo'lsa `true`.

    Natija: `{ id, due, overdue, compensate }`.
  lang: ts
  starter: |
    type Vuln = { id: string; days: number | null; kevAdded: string | null; detected: string | null; patched: boolean; exposed: boolean };

    function vulnPlan(v: Vuln, today: string): { id: string; due: string | null; overdue: boolean; compensate: boolean } {
      // TODO: hozir muddat hisoblanmaydi
      return { id: v.id, due: v.kevAdded, overdue: false, compensate: false };
    }

    console.log(vulnPlan({ id: "V-01", days: 3, kevAdded: "2026-03-05", detected: "2026-03-02", patched: false, exposed: true }, "2026-03-10"));
  solution: |
    type Vuln = { id: string; days: number | null; kevAdded: string | null; detected: string | null; patched: boolean; exposed: boolean };

    function vulnPlan(v: Vuln, today: string): { id: string; due: string | null; overdue: boolean; compensate: boolean } {
      const starts = [v.kevAdded, v.detected].filter((x): x is string => x !== null).sort();
      let due: string | null = null;
      if (v.days !== null && starts.length) {
        const d = new Date(starts[0] + "T00:00:00Z");
        d.setUTCDate(d.getUTCDate() + v.days);
        due = d.toISOString().slice(0, 10);
      }
      return {
        id: v.id,
        due,
        overdue: !v.patched && due !== null && today > due,
        compensate: !v.patched && v.exposed,
      };
    }

    console.log(vulnPlan({ id: "V-01", days: 3, kevAdded: "2026-03-05", detected: "2026-03-02", patched: false, exposed: true }, "2026-03-10"));
  solutionNotes: |
    - `YYYY-MM-DD` satrlari alifbo tartibida sana tartibi bilan bir xil, shuning uchun `sort` va `>` yetadi.
    - UTC bilan hisoblash mahalliy vaqt mintaqasi muddatni bir kunga surib qo'yishining oldini oladi.
    - `due` kunining o'zi hali muddat ichida: faqat `today > due` kechikkan.
    - `compensate` muddatga bog'liq emas: ochiq va patchsiz tizim birinchi kundan vaqtinchalik himoya so'raydi.
  checklist:
    - "Hisob ikki sananing oldinrog'idan boshlanadi"
    - "Muddat yo'q holatlarda due null"
    - "Patch qo'yilgan tizim kechikkan hisoblanmaydi"
    - "Kompensatsion nazorat ekspozitsiyaga bog'liq"
---

## Muammo

Dushanba ertalab Avtopark'ning zaiflik skaneri 1400 qatorli hisobot yuboradi. IT administratori uni CVSS balli bo'yicha saralaydi va "critical" lardan boshlaydi. Ro'yxat boshida ichki sinov stansiyasidagi kutubxona turadi. Internetdan ochiq qolib ketgan `dev-panel` dagi, o'tgan haftadan beri faol ekspluatatsiya qilinayotgani e'lon qilingan zaiflik esa 7.x ball bilan uchinchi sahifada. SOC undan xabarsiz: skaner hisoboti IT pochtasiga keladi, alert navbatiga emas.

Uch xato birga ishlayapti. Ustuvorlik bitta songa bog'langan. Ekspozitsiya va ekspluatatsiya dalili hisobga olinmagan. Patch bo'lguncha o'tadigan kunlarda hech kim o'sha tizimni alohida kuzatmaydi. Bu darsda har uchalasi tuzatiladi.

## Asosiy g'oya

### Zaiflik boshqaruvi kimning ishi

Zaiflikni topish va tuzatish odatda IT va ishlab chiqish jamoasida. NIST SP 800-40 Rev. 4 patch boshqaruvini profilaktik texnik xizmat deb ko'radi: bu uzilish emas, biznes davom etishi uchun rejali xarajat. Xavfga javob to'rt xil bo'ladi: qabul qilish (accept), kamaytirish (mitigate), o'tkazish (transfer, masalan sug'urta) va chetlash (avoid, masalan tizimni o'chirish). Patch faqat kamaytirishning bir usuli.

SOC bu jarayonga to'rt narsa beradi:

| SOC hissasi | Savol |
|---|---|
| Ekspozitsiya dalili | Tizim haqiqatan internetdan ko'rinadimi (firewall va access log)? |
| Ekspluatatsiya izi | Shu zaiflik ochiq turgan davrda shubhali narsa bo'lganmi? |
| Kompensatsion aniqlash | Patch bo'lguncha qaysi qoida va log bizni ogohlantiradi? |
| Ustuvorlik signali | Qaysi topilma bugun, qaysisi rejada? |

Inventarsiz bularning hech biri ishlamaydi: nimangiz borligini bilmasangiz, qaysi topilma sizga tegishli ekanini ham bilmaysiz (3 va 4-darslar).

### To'rt ma'lumot manbasi

- **CVE va CVSS.** CVE zaiflik identifikatori. CVSS bazaviy balli zaiflikning texnik xususiyatlarini 0-10 shkalada baholaydi. U sizning muhitingizni va hozirgi hujum faolligini bilmaydi.
- **KEV.** CISA'ning Known Exploited Vulnerabilities katalogi. Kiritish uchun CVE ID, faol ekspluatatsiya dalili va aniq chora (masalan, ishlab chiqaruvchi yangilanishi) kerak. Bu "bo'lishi mumkin" emas, "bo'lyapti" ro'yxati.
- **EPSS.** FIRST'ning modeli: zaiflik bo'yicha keyingi 30 kunda ekspluatatsiya faoliyati kuzatilishi ehtimolini 0 dan 1 gacha baholaydi. Bu prognoz, KEV esa kuzatilgan fakt. EPSS past bo'lgan zaiflik ham KEV'ga tushishi mumkin.
- **SSVC.** Stakeholder-Specific Vulnerability Categorization: ball o'rniga qaror daraxti. CISA varianti ekspluatatsiya holati (yo'q, PoC, faol), avtomatlashtirilishi, texnik ta'sir (qisman yoki to'liq), missiyada tutgan o'rni (mission prevalence) va jamoat farovonligiga ta'sir (public well-being impact) asosida to'rt natijaning birini chiqaradi; laboratoriya oxirgi ikkisini bitta `mission` qiymatiga birlashtiradi.

| SSVC natijasi | Ma'nosi |
|---|---|
| Track | rejali muddatda tuzatiladi |
| Track* | rejali muddatda, lekin o'zgarishi diqqat bilan kuzatiladi |
| Attend | rejadan oldinroq, rahbar darajasida e'tibor |
| Act | darhol, rahbariyat ishtirokida |

SSVC'ning foydasi: qaror sababi yoziladi. "7.2 ball" bahs ochmaydi, "faol ekspluatatsiya bor, avtomatlashtiriladi, to'liq nazorat beradi" degan uch fakt esa har biri alohida tekshiriladi.

## Chuqurroq: BOD 26-04 va patch bo'lmagan davr

### Binding Operational Directive 26-04

BOD 26-04 ni CISA 2026-yil iyunda chiqargan va u BOD 22-01 (KEV muddatlari) hamda BOD 19-02 o'rniga keldi. Direktiva AQSh federal fuqarolik idoralari uchun majburiy; Avtopark uchun u majburiyat emas, balki ochiq e'lon qilingan namuna. Muddat to'rt ha-yo'q savoldan chiqadi: aktiv internetga ochiqmi, zaiflik KEV'dami, ekspluatatsiya avtomatlashtiriladimi, muvaffaqiyatli ekspluatatsiya to'liq nazorat beradimi.

Jadvalning 16 satridan bir nechtasi (kalendar kun):

| Ochiq | KEV | Avtomat | To'liq nazorat | Muddat |
|---|---|---|---|---|
| ha | ha | ha | ha | 3 kun va forensic triage |
| ha | ha | yo'q | yo'q | 14 kun |
| ha | yo'q | ha | ha | 3 kun |
| ha | yo'q | yo'q | yo'q | 60 kun |
| yo'q | ha | ha | ha | 3 kun va forensic triage |
| yo'q | yo'q | yo'q | yo'q | tizimning navbatdagi rejali yirik yangilanishida |

Ikki xulosa. Birinchi: CVSS balli jadvalda umuman yo'q. Ikkinchi: eng og'ir satrlarda patch yetarli emas, **forensic triage** ham talab qilinadi, ya'ni tizim allaqachon buzilmaganini tekshirish. Bu to'g'ridan-to'g'ri SOC ishi: patch eshikni yopadi, ichkariga kirib bo'lganini olib chiqmaydi.

Hisob zaiflik KEV'ga qo'shilgan yoki sizning aktivingizda aniqlangan sanadan boshlanadi (laboratoriya funksiyasi ikkisidan oldingisini oladi). "Ticket ochilgan kundan" hisoblash muddatni sun'iy uzaytiradi.

### Patch bo'lmagan davr

Har zaiflikda uch sana bor: e'lon qilingan, tuzatilgan, kuzatuv boshlangan. E'londan patchgacha bo'lgan kunlar **ekspozitsiya davri**. Shu davrning kuzatuvsiz qismi eng xavflisi: unda nima bo'lganini keyin faqat loglar saqlangan bo'lsa aniqlaysiz.

Kompensatsion nazoratlar tartibi (arzon va tez tomondan):

1. Ekspozitsiyani olib tashlash: tizimni VPN ortiga o'tkazish, IP bo'yicha cheklash, keraksiz funksiyani o'chirish.
2. Imkoniyatni cheklash: servis akkauntining huquqlari, chiquvchi tarmoq (egress) cheklovi.
3. Aniqlash: aynan shu tizim va zaiflik turi uchun qoida, log manbasi yetib kelayotganini tekshirish.
4. Orqaga qidiruv (retro hunt): e'lon sanasidan beri loglarda belgi bormi.

Har kompensatsion nazoratning egasi va tugash sanasi bo'lsin. Muddatsiz "vaqtincha" cheklov unutiladi, muddatsiz "xavf qabul qilindi" yozuvi esa doimiy teshikka aylanadi.

## Misol: Avtopark navbati

Avval to'rt topilmani BOD jadvali bo'yicha tartiblaymiz. Faktlar o'quv uchun to'qilgan.

```soc run
const vulns = [
  { id: "V-lib-ws106", exposed: false, kev: false, automatable: false, totalControl: true },
  { id: "V-api-deser", exposed: true, kev: false, automatable: true, totalControl: true },
  { id: "V-devpanel", exposed: true, kev: true, automatable: true, totalControl: true },
  { id: "V-mail-xss", exposed: true, kev: true, automatable: false, totalControl: false },
];
soc.table(soc.program.prioritize(vulns).map((v) => ({
  id: v.id, ochiq: v.exposed, kev: v.kev, muddat: v.label,
  muddat_sana: soc.program.due(v, { detected: "2026-03-09" }) ?? "-",
})));
for (const [nom, facts] of [["dev-panel", { exploitation: "active", automatable: true, technicalImpact: "total", mission: "low" }],
                            ["ws-106", { exploitation: "none", automatable: false, technicalImpact: "total", mission: "low" }]]) {
  console.log(nom, "SSVC:", soc.program.ssvc(facts));
}
```

```text
 id          | ochiq | kev   | muddat                   | muddat_sana
-------------+-------+-------+--------------------------+-------------
 V-devpanel  | true  | true  | 3 kun va forensic triage | 2026-03-12
 V-api-deser | true  | false | 3 kun                    | 2026-03-12
 V-mail-xss  | true  | true  | 14 kun                   | 2026-03-23
 V-lib-ws106 | false | false | tizim yangilanishida     | -
dev-panel SSVC: Attend
ws-106 SSVC: Track
```

`ws-106` dagi kutubxonada to'liq nazorat beradigan zaiflik bor, lekin u yopiq tarmoqda va ekspluatatsiya dalili yo'q, shuning uchun rejali yangilanishga qoladi. `V-mail-xss` KEV'da bo'lsa ham `V-api-deser` dan keyin turadi: bu modelda uning ta'siri qisman va avtomatlashtirilmaydi. SSVC `dev-panel` uchun missiya ta'siri past bo'lsa ham Attend beradi: unutilgan past muhimlikdagi host ham faol ekspluatatsiya ostida e'tibor talab qiladi. Ikki usul bir xil javob berishi shart emas, muhimi qaysi usulni ishlatishingiz va nega ekani yozilgan bo'lsin.

> **Ta'lim maqsadida.** Web shell orqali buyruq bajarish izi bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Endi ochiq davrni ko'ramiz. Faraz: `dev-panel` dagi zaiflik 2026-03-02 da e'lon qilingan, patch 2026-03-16 da qo'yilgan. Laboratoriyaning `web-shell` ssenariysi 03-10 kunidagi loglarga hujum izini qo'shadi, biz tayyor kutubxonadagi web server jarayoni qoidasini ishlatamiz.

```soc run
const d = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["web-shell"] });
const rule = soc.detect.get("Web server process");
const alerts = soc.detect.run([rule], d.events);
const attack = d.events.filter((e) => d.malicious(e));
console.log("Hujum hodisalari:", attack.length, "| birinchi iz:", attack[0].time, attack[0].host, attack[0].source);
console.log("Alert soni:", alerts.length, "| birinchi alert:", soc.time.iso(alerts[0].t));
console.log("Qoidasiz ko'r davr:", soc.program.exposure({ published: "2026-03-02", patched: "2026-03-16" }));
console.log("Qoida 03-03 dan yoqilsa:", soc.program.exposure({ published: "2026-03-02", patched: "2026-03-16", detectionFrom: "2026-03-03" }));
```

```text
Hujum hodisalari: 49 | birinchi iz: 2026-03-09T23:00:00Z dev-panel web
Alert soni: 4 | birinchi alert: 2026-03-09T23:04:20.100Z
Qoidasiz ko'r davr: {
  "unpatchedDays": 14,
  "blindDays": 14
}
Qoida 03-03 dan yoqilsa: {
  "unpatchedDays": 14,
  "blindDays": 1
}
```

Patchgacha 14 kun o'tdi. Qoida bo'lmasa hammasi ko'r davr, e'londan bir kun keyin yoqilsa bittasi. E'tibor bering: birinchi iz razvedka so'rovlari bo'lib, alert keyinroq, web server jarayoni buyruq ishga tushirganda keladi. Qoida faqat shu xulqni kutadi. Zaiflik buyruq bajarmasdan ma'lumot o'qishga imkon bersa, bu qoida jim qoladi va boshqa signal kerak: javob hajmi, noodatiy yo'llar, baza so'rovlari.

Real tizimda `auditd` bu hostda yoqilganini, `execve` yozuvlari markazga kelayotganini avval tekshirasiz (13 va 21-darslar). Modelda manba doim bor.

### Mashq: zaiflik rejasi

Har topilma uchun muddat, kechikish va kompensatsion nazorat kerakligini hisoblang.

```soc run
type Vuln = { id: string; days: number | null; kevAdded: string | null; detected: string | null; patched: boolean; exposed: boolean };

function vulnPlan(v: Vuln, today: string): { id: string; due: string | null; overdue: boolean; compensate: boolean } {
  // TODO: hozir muddat hisoblanmaydi
  return { id: v.id, due: v.kevAdded, overdue: false, compensate: false };
}

console.log(vulnPlan({ id: "V-01", days: 3, kevAdded: "2026-03-05", detected: "2026-03-02", patched: false, exposed: true }, "2026-03-10"));
```

```soc test
const base = { id: "a", days: 3, kevAdded: "2026-03-05", detected: "2026-03-02", patched: false, exposed: true };
check("hisob oldingi sanadan", () => vulnPlan(base, "2026-03-04").due === "2026-03-05");
check("muddat kunida kechikmagan, keyin kechikkan", () => !vulnPlan(base, "2026-03-05").overdue && vulnPlan(base, "2026-03-06").overdue);
check("oy chegarasi", () => vulnPlan({ ...base, days: 14, kevAdded: null, detected: "2026-02-20" }, "2026-03-01").due === "2026-03-06");
check("rejali yangilanishda muddat yo'q", () => { const r = vulnPlan({ ...base, days: null }, "2027-01-01"); return r.due === null && !r.overdue && r.compensate; });
check("patch qo'yilgan", () => { const r = vulnPlan({ ...base, patched: true }, "2026-04-01"); return !r.overdue && !r.compensate; });
check("yopiq tizimga kompensatsiya shart emas", () => vulnPlan({ ...base, exposed: false }, "2026-03-04").compensate === false);
```

### Yopilganini isbotlash va istisno

Zaiflik "yangilandi" degan xabar bilan yopilmaydi. Yopish dalili: qayta skan yoki versiya tekshiruvi, xizmat haqiqatan yangi versiyada qayta ishga tushgani va kerak bo'lsa buzilish izlari tekshirilgani. Eski kutubxona diskda qolib, process uni xotirada ushlab turgan bo'lishi mumkin, shuning uchun paket yangilangani yetarli emas.

Yangilab bo'lmaydigan holat ham bo'ladi: sotuvchi tuzatish chiqarmagan, ilova eski versiyaga bog'liq. Unda istisno yoziladi: qaysi zaiflik, qaysi host, nega, qanday vaqtinchalik choralar (kirishni cheklash, xizmatni o'chirish, qo'shimcha aniqlash qoidasi), kim tasdiqlagan va qachon qayta ko'riladi. Muddatsiz istisno yo'qolgan xavf emas, unutilgan xavfdir. SOC bunday hostlarga kuchaytirilgan monitoring qo'yadi va alert kartasida zaiflikni ko'rsatadi, shunda tahlilchi shubhali harakatni boshqacha baholaydi.

## Qachon qo'llamaslik kerak

**Jadvalni ko'r-ko'rona ko'chirmang.** BOD 26-04 federal idoralar sharoitiga yozilgan. 3 kunlik muddatni bajara olmaydigan jamoa uni e'lon qilsa, birinchi oydayoq hamma satr kechikadi va jadval e'tiborsiz qoladi. Avval o'z imkoniyatingizni o'lchang: oxirgi chorakda patch mediana necha kun olgan.

**Ball yo'qligini xavfsizlik deb o'qimang.** KEV'da yo'q, EPSS past degan topilma ham muhim aktivda bo'lsa baholanadi. Ichki ishlab chiqilgan kod zaifligida CVE umuman bo'lmaydi.

**Skanerni SOC navbatiga ulamang.** Har topilma alert bo'lsa, navbat ko'miladi. Alert uchun hodisa mezoni kerak: ochiq va KEV'dagi yangi topilma, yoki zaif hostdan kelgan ekspluatatsiya belgisi.

**Kompensatsion qoidani patch o'rniga qo'ymang.** Aniqlash hujumni to'xtatmaydi va faqat o'zi kutgan yo'lni ko'radi.

**Zaiflikni isbotlash uchun o'zingiz sinamang.** Ishlab turgan tizimga ekspluatatsiya urinishini ruxsatsiz yuborish himoya ishi emas. Tekshirish versiya, konfiguratsiya va ishlab chiqaruvchi ko'rsatmasi bo'yicha, sinov esa yozma ruxsat bilan (Offensive kursi).

### Ko'p uchraydigan xatolar

| Xato | Nega zararli | O'rniga |
|---|---|---|
| Faqat CVSS bali bo'yicha tartiblash | ekspluatatsiya va aktiv o'rni ko'rinmaydi, navbat "kritik"lar bilan to'ladi | KEV, ekspozitsiya va ta'sirni birga o'qing |
| Skaner topgan narsani to'liq ro'yxat deb bilish | skaner ko'rmagan host va dastur navbatga tushmaydi | aktiv inventarini manbalar bilan solishtiring |
| Yangilashni IT ga tashlab, yopilganini tekshirmaslik | muddat qog'ozda bajarilgan, host ochiq qoladi | qayta tekshiruv va dalilni talab qiling |
| Ekspluatatsiya bo'lgan hostni faqat yangilash | hujumchi qoldirgan narsa o'chmaydi | avval buzilishni baholash, keyin yangilash |
| Har CVE ga alohida ticket | egalar ko'mib tashlanadi | bir tuzatish yopadigan zaifliklarni guruhlang |

## Amalda nima qilish kerak

- aktiv reyestriga "internetdan ochiq" belgisini qo'shing va uni firewall qoidalari bilan har oy solishtiring;
- KEV katalogidagi yangi yozuvlarni inventar bilan avtomatik moslang, mos kelgani uchun ticket ochilsin;
- ustuvorlik qoidasini yozib qo'ying: qaysi faktlar, qaysi muddat, kim xavfni qabul qila oladi;
- eng shoshilinch topilmada patch bilan birga forensic triage ro'yxatini bajaring: yangi fayllar, yangi akkauntlar, noodatiy jarayon va chiquvchi ulanishlar;
- har patchsiz ochiq tizim uchun kompensatsion nazorat, egasi va tugash sanasi;
- o'lchang: muddatida yopilgan ulush, KEV topilmalarining mediana yopilish vaqti, qoidasiz ko'r kunlar.

## Xulosa

- Ustuvorlik bitta balldan emas, faktlardan chiqadi: ekspozitsiya, ekspluatatsiya dalili, avtomatlashtirish, ta'sir, aktiv ahamiyati.
- KEV kuzatilgan fakt, EPSS ehtimol bahosi, CVSS zaiflik xususiyati, SSVC qaror daraxti.
- BOD 26-04 da eng og'ir holat 3 kun va forensic triage; u federal idoralar uchun, boshqalarga namuna.
- Patch bo'lmagan davrda SOC ekspozitsiyani kamaytirishni so'raydi, qoida qo'yadi va orqaga qidiradi.
- Har "vaqtincha" va har "qabul qilindi" yozuvining egasi va sanasi bor.
