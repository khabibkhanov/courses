---
n: 80
slug: hunting-ssenariylari
title: "Hunting amaliyoti: noodatiy login, yangi juftlik va yashirin kanal"
summary: "Uch gipoteza boshidan oxirigacha: to'g'ri parol bilan noodatiy kirish (T1078), ichki tarmoqda yangi manba-manzil juftligi (T1021) va DNS orqali yashirin kanal (T1071.004). Har birida doira, so'rov, shovqinni kamaytirish, o'tkazib yuborilgan holat va yozma xulosa."
duration: 55
sources:
  - id: attack-t1078
    note: "Valid Accounts: haqiqiy hisob ma'lumotlari bilan kirish va uning taktikalari"
  - id: attack-t1021
    note: "Remote Services va T1021.002 SMB/Windows Admin Shares: haqiqiy akkaunt bilan ichki harakat"
  - id: attack-t1071-004
    note: "DNS orqali command and control, tunneling va kam chastotali beacon"
  - id: mitre-ttp-hunting
    note: "Ov bosqichlari: shovqinni kamaytirish, zararsiz sabablarni tekshirish, atrofdagi vaqt va boshqa hostlarga qarash, hisobot"
quiz:
  - q: "Yangi (foydalanuvchi, IP) juftligi bo'yicha 22 ta natija chiqdi, 21 tasi mobil provayder manzillari. Eng to'g'ri yaxshilash?"
    options:
      - "Barcha 22 natijaga incident ochish: har yangi manba xavf"
      - "Mamlakat, ASN yoki qurilma kabi barqaror belgi bilan solishtirib, ko'r nuqtani yozish"
      - "Mobil qurilmadan kiradiganlarni ov va detection'dan doimiy chiqarish"
      - "Kalitga soat va daqiqani qo'shib, har kirishni alohida juftlik qilish"
    answer: 1
    explain: "IP tez o'zgaradi, shuning uchun kalit juda nozik. Barqarorroq kalit shovqinni kamaytiradi, lekin o'sha mamlakat ichidagi hujumchini ko'rmaydi; bu chegara hisobotga yoziladi."
  - q: "Lateral movement ovida beshta SMB ulanishdan to'rttasi yangi juftlik, beshinchisi (ws-103 dan fs01) baseline'da bor. Nimadan xulosa qilinadi?"
    options:
      - "Beshinchi ulanish xavfsiz: baseline'da bor juftlikni hujumchi ishlata olmaydi"
      - "Yangi juftlik usuli foydasiz, chunki bitta tanish yo'l butun natijani bekor qiladi"
      - "Usul tanish yo'ldagi harakatni ko'rmaydi; fan-out va servis yozuvi bilan to'ldiriladi"
      - "fs01'ni baseline'dan o'chirib tashlash kerak, shunda usul har qanday harakatni ko'radi"
    answer: 2
    explain: "Tanish yo'l orqali harakat yangilik belgisi bermaydi. Boshqa o'lchov (qisqa vaqtda manzillar soni) va endpoint dalili shu bo'shliqni yopadi."
  - q: "Ota domen bo'yicha noyob subdomen soni yuqori. Bu qaysi holatda ham bo'ladi?"
    options:
      - "Faqat DNS tunnel paytida: qonuniy xizmatlar bir domen ostida ko'p noyob nom yaratmaydi"
      - "Faqat rezolverda DNSSEC tekshiruvi yoqilganda, imzo yozuvlari yangi nom hisoblanganda"
      - "Faqat phishing kampaniyasida, har qurbonga alohida havola subdomeni yuborilganda"
      - "CDN kabi xizmat tasodifiy nomlar berganda; uzunlik va manba soni bilan o'qiladi"
    answer: 3
    explain: "Ko'p noyob nom qonuniy xizmatlarda ham uchraydi. Birikma belgisi aniqroq, lekin u ham isbot emas."
  - q: "`m.ergasheva` akkaunti bilan boshqa mamlakatdan muvaffaqiyatli kirish topildi, MFA talab qilinmagan, qurilma boshqarilmagan. Birinchi to'g'ri xulosa?"
    options:
      - "Shubhali: foydalanuvchi, manba va oldingi urinishlar tekshirilib, eskalatsiya qilinadi"
      - "Qonuniy: parol to'g'ri kiritilgan va sessiya ochilgan, demak egasining o'zi kirgan"
      - "Akkaunt buzilgani isbotlangan: foydalanuvchidan so'ramasdan uning hosti qayta o'rnatiladi"
      - "Faqat MFA sozlamasi xatosi: nazorat jamoasiga beriladi, kirishning o'zi tekshirilmaydi"
    answer: 0
    explain: "T1078 aynan haqiqiy ma'lumot bilan kirishni anglatadi, parolning to'g'riligi hech narsani oqlamaydi. Lekin safar yoki yangi qurilma ham mumkin, tekshiruv shart."
  - q: "Sekin DNS kanali soatiga bir necha qisqa so'rov yuborsa, nima uchun hajm va uzunlik chegaralari ko'rmaydi?"
    options:
      - "DNS so'rovlari shifrlangani uchun SIEM nom uzunligi va sonini umuman hisoblay olmaydi"
      - "Har o'lchov oddiy darajada qoladi; davriylik va uzoq muddatli nom soni o'lchanadi"
      - "Sysmon va rezolver qisqa nomli so'rovlarni yozmaydi, shuning uchun ma'lumot yetib kelmaydi"
      - "DNS kanali faqat katta hajmda ishlaydi, soatiga bir necha so'rov ma'lumot tashimaydi"
    answer: 1
    explain: "ATT&CK DNS beacon'lari kam muloqot qilishi mumkinligini aytadi. Hajm chegarasi tez kanalni ushlaydi, sekinini emas."
  - q: "Ov natijasida hech narsa topilmadi. Nima yozilmaydi?"
    options:
      - "Gipoteza, ATT&CK texnikasi, baseline davri va tekshirilgan vaqt"
      - "Ishlatilgan so'rov va shovqinni kamaytirishda nima yo'qotilgani"
      - "Butun tarmoqda hech qanday hujum yo'q degan umumiy xulosa"
      - "Qaysi manba yetishmagani va qaysi savol ochiq qolgani"
    answer: 2
    explain: "Xulosa faqat tekshirilgan xulq, doira va ma'lumotga tegishli. Umumiy tozalik haqida da'vo asossiz."
task:
  title: "Noodatiy muvaffaqiyatli kirishlarni ajratish"
  prompt: |
    `unusualLogins(baseline, current)` funksiyasini yozing. Har yozuvda `user`, `src` va `data` (`result`, `country`, `device`) bor.

    `current` dagi faqat `data.result === "success"` yozuvlarni ko'ring va shubhalilarini tartib saqlagan holda qaytaring. Yozuv shubhali, agar:

    1. shu foydalanuvchi `baseline` dagi muvaffaqiyatli kirishlarida bu mamlakat (`country`) uchramagan bo'lsa, yoki
    2. `device` `"unmanaged"` bo'lsa va shu (`user`, `src`) juftligi muvaffaqiyatli baseline'da bo'lmasa.

    Baseline'da umuman yozuvi yo'q foydalanuvchining kirishlari 1-qoida bo'yicha shubhali hisoblanadi.
  lang: ts
  starter: |
    type Login = { user?: string; src?: string; data: Record<string, unknown> };

    function unusualLogins(baseline: Login[], current: Login[]): Login[] {
      // TODO: faqat yangi IP emas, mamlakat va qurilmani ham hisobga oling
      const known = new Set(baseline.map((e) => `${e.user} ${e.src}`));
      return current.filter((e) => !known.has(`${e.user} ${e.src}`));
    }

    const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray"] });
    const cut = soc.time.parse("2026-03-04T00:00:00Z");
    const idp = d.of("idp");
    console.log(unusualLogins(idp.filter((e) => e.t < cut), idp.filter((e) => e.t >= cut)).length);
  solution: |
    type Login = { user?: string; src?: string; data: Record<string, unknown> };

    function unusualLogins(baseline: Login[], current: Login[]): Login[] {
      const good = baseline.filter((e) => e.data.result === "success");
      const countries = new Set(good.map((e) => `${e.user} ${e.data.country}`));
      const sources = new Set(good.map((e) => `${e.user} ${e.src}`));
      return current.filter(
        (e) =>
          e.data.result === "success" &&
          (!countries.has(`${e.user} ${e.data.country}`) || (e.data.device === "unmanaged" && !sources.has(`${e.user} ${e.src}`))),
      );
    }

    const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray"] });
    const cut = soc.time.parse("2026-03-04T00:00:00Z");
    const idp = d.of("idp");
    console.log(unusualLogins(idp.filter((e) => e.t < cut), idp.filter((e) => e.t >= cut)).length);
  solutionNotes: |
    - Baseline faqat muvaffaqiyatli kirishlardan tuziladi: aks holda hujumchining xato urinishlari uning mamlakatini "tanish" qilib qo'yadi.
    - Mamlakat IP'ga qaraganda barqaror, shuning uchun mobil IP almashishi shovqin bermaydi.
    - Ikkinchi shart o'sha mamlakatdan boshqarilmagan qurilma bilan kirishni ham ushlaydi.
    - Geolokatsiya taxminiy; VPN va mobil roaming xato beradi. Bu nomzodlar ro'yxati, hukm emas.
  checklist:
    - "faqat muvaffaqiyatli kirishlar ko'riladi"
    - "baseline muvaffaqiyatsiz urinishlarni olmaydi"
    - "mamlakat bo'yicha yangilik"
    - "unmanaged va yangi manba sharti"
---

## Muammo

Avtopark MChJ'ning uch xil signali jim. Parol hujumi bo'yicha qoida "ko'p xato" uchun sozlangan, lekin bitta to'g'ri parol bilan kirgan odam xato qilmaydi. Ichki tarmoqda qoida "yangi zararli fayl" uchun, lekin admin vositasi bilan yurgan harakat fayl ham, imzo ham bermasligi mumkin. DNS'da esa hech qanday qoida yo'q: so'rovlar "oddiy trafik" hisoblanadi.

Bu uch bo'shliq uchta ov mavzusi. Har biri alohida gipoteza, alohida ma'lumot va alohida shovqin manbai. Bu darsda ularni boshidan oxirigacha yuritamiz.

## Asosiy g'oya

### Uch gipoteza

| Gipoteza | ATT&CK | Ma'lumot | Belgi |
|---|---|---|---|
| Kimdir haqiqiy parol bilan tashqaridan kirgan | T1078 Valid Accounts | IdP kirish yozuvlari | Foydalanuvchi uchun yangi manba yoki mamlakat |
| Ichki tarmoqda bir hostdan boshqalariga o'tilyapti | T1021 Remote Services, T1021.002 SMB | Flow, Windows kirish | Yangi manba-manzil juftligi, fan-out |
| Host DNS orqali tashqi server bilan gaplashyapti | T1071.004 DNS | DNS so'rovlari | Bitta ota domenda ko'p uzun noyob nom |

ATT&CK'da T1078 hisob ma'lumotlarini qo'lga kiritib ishlatishni anglatadi, va bu dastlabki kirish, persistence, imtiyozni oshirish va Stealth taktikalariga tegishli. T1021 haqiqiy akkaunt bilan masofaviy xizmatga (SSH, RDP, SMB va boshqalar) kirishdir. T1071.004 esa buyruq va natijalarni DNS protokoli ichiga joylashtirish, ya'ni DNS tunneling va kam chastotali beacon.

### Umumiy tartib

Har uch ov bir xil yuradi:

1. Baseline davri va tekshiriladigan davrni ajrating (bu yerda 2-3 mart va 4-5 mart).
2. Keng so'rov bilan nomzodlarni oling.
3. Shovqinni kamaytiring va nimani yo'qotganingizni yozing.
4. Nomzod atrofida vaqt va boshqa hostlarga qarang (MITRE usulida oldinga va orqaga tergov).
5. Yakun: tasdiqlandi, rad etildi yoki aniqlab bo'lmadi.

```mermaid
flowchart TD
  G["Gipoteza"] --> B["Baseline davri"]
  B --> Q["Keng so'rov"]
  Q --> N["Shovqinni kamaytirish"]
  N --> C["Kontekst: oldin, keyin, boshqa hostlar"]
  C --> X{"Dalil yetarlimi"}
  X -->|"ha"| I["Eskalatsiya va qoida"]
  X -->|"yo'q"| R["Hisobot: qoldiq savol va bo'shliq"]
```

## Chuqurroq: har ovning zaif joyi

| Ov | Shovqin manbai | Ko'rmaydigan holat | To'ldiruvchi dalil |
|---|---|---|---|
| Noodatiy login | Mobil IP, VPN, safar, yangi qurilma | O'sha mamlakatdan, boshqarilgan qurilmaga o'xshash kirish | MFA holati, sessiya, kirishdan keyingi amallar |
| Yangi juftlik | Yangi server, migratsiya, yangi xodim, patching | Avval ham bo'lgan yo'l bo'ylab harakat | Fan-out, servis va jarayon yozuvlari |
| DNS kanali | CDN, antivirus reputatsiya so'rovlari, telemetriya | Sekin va qisqa nomli kanal | Davriylik, uzoq muddatli noyob nom soni, endpoint jarayoni |

Baseline davri ham dalil: agar hujumchi baseline ichida allaqachon ishlayotgan bo'lsa, uning xulqi "tanish" bo'ladi. Shuning uchun baseline davri uchun ham ma'lum hodisalar tekshiriladi va muhim juftliklarga egasi sabab yozadi.

`soc.intel.hunt.newPairs(oldin, keyin, kalitlar)` keyingi davrda bor, oldingi davrda umuman bo'lmagan qiymat birikmalarini qaytaradi. Kalit tanlash natijani belgilaydi, buni birinchi ovda ko'ramiz.

### Nomzodni tekshirish savollari

Yangilik ovidan chiqqan har nomzodga bir xil savollar beriladi. Login uchun: foydalanuvchi safardami yoki yangi qurilma oldimi, MFA qanday o'tdi, shu sessiya bilan nima qilindi, shu manbadan boshqa akkauntlarga urinish bo'lganmi. Ulanish uchun: manba hostda qaysi jarayon ochgan, qaysi akkaunt bilan, manzilda shu vaqtda nima yaratilgan, o'zgarish ticketi bormi. DNS uchun: ota domen kimga tegishli, qachon ro'yxatdan o'tgan, qaysi jarayon so'raydi, javoblar hajmi va turi qanday, boshqa hostlar ham so'rayaptimi.

Javob foydalanuvchining o'zidan so'ralsa, so'rov shubhali akkauntning pochtasi orqali emas, boshqa kanaldan yuboriladi: akkaunt egallangan bo'lsa, xabarni hujumchi o'qiydi.

### Qaysi o'lchov nimani anglatadi

**Fan-out** - bir manbaning qisqa vaqt oynasida ulangan turli manzillari soni. U yangilikka bog'liq emas, shuning uchun tanish manzillar ham sanaladi. Kamchiligi: monitoring, inventar skaneri, zaxira va patching serverlari ham ko'p manzilga ulanadi. Ularni rol bo'yicha alohida baseline qiling; bu istisnoning o'zi ham nazorat talab qiladi, chunki aynan shunday server egallansa, u "ruxsatli" fan-out ortida qoladi.

DNS uchun to'rt o'lchov birga o'qiladi. **Noyob nom soni** ota domen ostida nechta turli so'rov bo'lganini aytadi. **Nom uzunligi** (yoki entropiyasi, ya'ni belgilarning tasodifiylik darajasi) ma'lumot nom ichiga joylanganiga ishora qiladi. **So'rov turi** (`TXT` kabi) javobga ko'proq ma'lumot sig'adigan turlarning g'ayrioddiy ulushini ko'rsatadi. **Manba soni** esa domenni butun kompaniya ishlatadimi yoki bitta hostmi ekanini ajratadi. Ota domenni oxirgi ikki yorliq deb olish soddalashtirish: `co.uz` yoki `com.uz` kabi qo'shma suffikslarda u noto'g'ri guruhlaydi, real tizimda Public Suffix List ishlatiladi.

## Misol: uch ov

> **Ta'lim maqsadida.** Parol hujumi, lateral movement va DNS tunnel faqat sintetik log sifatida berilgan; ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Xodim kirish loglarini faqat vakolat va belgilangan maqsad doirasida ko'ring. Batafsil: 2-dars.

### Ov 1: noodatiy kirish

```soc run
const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray", "lateral-ransomware", "dns-tunnel"] });
const H = soc.intel.hunt;
const cut = soc.time.parse("2026-03-04T00:00:00Z");
const ok = d.of("idp").filter((e) => e.data.event === "signin" && e.data.result === "success");
const before = ok.filter((e) => e.t < cut), after = ok.filter((e) => e.t >= cut);
for (const keys of [["user", "src"], ["user", "country"]]) {
  const found = H.newPairs(before, after, keys);
  console.log(`${keys.join(" + ")}: ${found.length} yangi, shundan hujumga tegishli ${found.filter((x) => d.malicious(x.sample)).length}`);
}
```

```text
user + src: 22 yangi, shundan hujumga tegishli 1
user + country: 1 yangi, shundan hujumga tegishli 1
```

(foydalanuvchi, IP) kaliti bo'yicha 22 ta yangi qiymat chiqdi va faqat bittasi hujum. Qolganlari mobil qurilmalardan pochtaga kirishlar: IP har safar boshqa. (foydalanuvchi, mamlakat) kaliti esa bitta natija beradi. Bu yaxshiroq, lekin bepul emas: Toshkentdan turib o'g'irlangan parol bilan kirilsa, bu kalit uni ko'rmaydi.

Topilmaning atrofiga qaraymiz:

```soc run
const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray", "lateral-ransomware", "dns-tunnel"] });
const H = soc.intel.hunt;
const cut = soc.time.parse("2026-03-04T00:00:00Z");
for (const e of d.of("idp").filter((x) => x.t >= cut && x.user === "m.ergasheva" && x.data.result === "success" && x.data.country !== "UZ"))
  console.log(e.time.slice(11, 19), e.src, e.data.app, e.data.country, `mfa=${e.data.mfa}`, `device=${e.data.device}`);
const from = d.of("idp").filter((e) => e.src === "203.0.113.11" && e.data.result === "failure");
console.log(`shu manbadan muvaffaqiyatsiz: ${from.length}, turli akkaunt: ${new Set(from.map((e) => e.user)).size}`);
```

```text
01:57:18 203.0.113.11 vpn NL mfa=not-required device=unmanaged
01:58:48 203.0.113.11 pochta NL mfa=not-required device=unmanaged
shu manbadan muvaffaqiyatsiz: 26, turli akkaunt: 22
```

Parol VPN'da qabul qilingan, MFA talab qilinmagan, qurilma boshqarilmagan, keyin shu sessiya bilan pochtaga kirilgan. Shu manbadan oldin ko'p akkauntga muvaffaqiyatsiz urinish bo'lgan: bu password spraying (62-dars). Ov tasdiqlandi. Keyingi ish triage: sessiyani bekor qilish va parolni almashtirish qarori IR egasida (89-dars). Qo'shimcha topilma: VPN'da MFA majburiy emasligi - bu nazorat bo'shlig'i.

### Ov 1 yozuvi: qanday ko'rinadi

```text
Gipoteza:  kimdir haqiqiy parol bilan tashqaridan kirgan (T1078)
Doira:     IdP kirishlari; baseline 2-3 mart, tekshiruv 4-5 mart (UTC)
So'rov:    muvaffaqiyatli signin, (user, country) bo'yicha yangi qiymat
Ko'rildi:  m.ergasheva, 203.0.113.11 (NL), VPN va pochta, MFA talab qilinmagan
Atrofda:   shu manbadan 26 muvaffaqiyatsiz urinish, 22 akkaunt
Qaror:     tasdiqlandi, IR egasiga eskalatsiya
Noma'lum:  kirishdan keyin pochtada va VPN tarmog'ida nima qilingan
Cheklov:   mamlakat ichidan kirish bu so'rovda ko'rinmaydi
```

Oxirgi ikki qator eng foydalisi. "Noma'lum" keyingi tergovning savoli, "Cheklov" esa o'quvchiga bu ov nimani tasdiqlamaganini aytadi. Boshqa mamlakatdan kirish topilmagan bo'lsa ham, shu ikki qator yoziladi.

### Ov 2: yangi manba-manzil juftligi

```soc run
const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray", "lateral-ransomware", "dns-tunnel"] });
const H = soc.intel.hunt;
const cut = soc.time.parse("2026-03-04T00:00:00Z");
const flows = d.of("flow").filter((e) => [22, 445, 3389].includes(Number(e.data.id_resp_p)));
const fresh = H.newPairs(flows.filter((e) => e.t < cut), flows.filter((e) => e.t >= cut), ["src", "dst"]);
for (const x of fresh) console.log("yangi:", x.value);
const rows = flows.map((e) => ({ src: e.src, dst: e.dst, soat: e.time.slice(0, 13), davr: e.t < cut ? "oldin" : "keyin" }));
soc.table(soc.q(rows, "stats dc(dst) as manzil by davr, src, soat | sort -manzil | head 3"));
soc.table(soc.q(rows, "stats dc(dst) as manzil by davr, src, soat | stats max(manzil) as eng_kop by davr"));
```

```text
yangi: 10.20.10.103 -> 10.20.10.101
yangi: 10.20.10.103 -> 10.20.10.102
yangi: 10.20.10.103 -> 10.20.10.110
yangi: 10.20.10.103 -> 10.20.10.115
 davr  | src          | soat          | manzil
-------+--------------+---------------+--------
 keyin | 10.20.10.103 | 2026-03-04T20 | 5
 keyin | 10.20.10.101 | 2026-03-04T06 | 1
 keyin | 10.20.10.101 | 2026-03-04T08 | 1
 davr  | eng_kop
-------+---------
 keyin | 5
 oldin | 1
```

`ws-103` (IT administrator ish stansiyasi) to'rtta yangi ish stansiyasiga SMB ochdi. Lekin `ws-103` dan `fs01` (`10.20.10.20`) ga ulanish ro'yxatda yo'q: administrator fayl serveriga oldin ham ulangan, shuning uchun u "tanish". Fan-out jadvali bo'shliqni yopadi: bir soatda `ws-103` beshta turli manzilga ulandi, baseline davrida esa shu portlarda hech bir host soatiga bir manzildan oshmagan. Beshinchi manzil aynan fayl serveri.

Tasdiqlash uchun Windows yozuvlari kerak: shu vaqtda o'sha hostlarda `4624` (`LogonType` 3) va `4697` (servis o'rnatish) bor-yo'qligi, `a.karimov` o'sha kuni ishlagan-ishlamaganligi. Administratorning o'z ishi ham shunday ko'rinishi mumkin, farqni o'zgarish ticketi va egasi bilan suhbat hal qiladi.

### Ov 3: yashirin kanal

```soc run
const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray", "lateral-ransomware", "dns-tunnel"] });
const H = soc.intel.hunt;
const cut = soc.time.parse("2026-03-04T00:00:00Z");
const rng = soc.rng(3);
const cdn = Array.from({ length: 60 }, () => ({ src: "10.20.10.108", data: { query: `d${rng.hex(12)}.static.example.net` } }));
const rows = [...d.of("dns"), ...cdn].map((e) => {
  const p = String(e.data.query).split(".");
  return { src: e.src, parent: p.slice(-2).join("."), q: e.data.query, len: p.slice(0, -2).join(".").length };
});
soc.table(soc.q(rows, "stats count, dc(q) as noyob, avg(len) as uzunlik, dc(src) as manba by parent | sort -noyob | head 4"));
```

```text
 parent            | count | noyob | uzunlik | manba
-------------------+-------+-------+---------+-------
 sinov-tunnel.test | 400   | 400   | 62      | 1
 example.net       | 290   | 62    | 10.421  | 30
 avtopark.test     | 631   | 8     | 4.139   | 30
 example.com       | 355   | 3     | 5.023   | 30
```

Jadvalda ikkita "ko'p noyob nom" bor: `sinov-tunnel.test` va `example.net`. Ikkinchisida blokda qo'shilgan CDN'ga o'xshash nomlar ham sanalgan. Farq uzunlik va manba sonida: tunnelda 400 so'rovning 400 tasi noyob, o'rtacha uzunlik 62 belgi va hammasi bitta manbadan; CDN'da nomlar qisqa va boshqa so'rovlar ko'p hostdan keladi. Ko'rsatilgan uch belgi birga kuchli, lekin baribir isbot emas: qaysi jarayon so'rov yuborayotganini endpointdan so'rash kerak (46-dars).

Modeldagi tunnel juda shovqinli, shuning uchun ajralish oson. Sekin kanal soatiga bir necha so'rov yuborsa, bu jadvalda oddiy domenlar orasida qoladi. Uni davriylik va uzoq muddatli noyob nom soni bilan qidirasiz, ko'p haftalik ma'lumot esa shart.

### Uch ov bo'yicha yakun

| Ov | Natija | Qoldiq savol | Bo'shliq |
|---|---|---|---|
| Login | Tasdiqlandi | Kirgandan keyin pochtada nima qilindi | VPN'da MFA |
| SMB | Tasdiqlandi (nomzod) | `a.karimov` akkaunti qanday olingan | Server jarayon yozuvi |
| DNS | Tasdiqlandi (nomzod) | Qaysi jarayon, qanday ma'lumot | Uzoq DNS saqlash |

"Nomzod" yozilgan joyda dalil xulqni ko'rsatadi, niyatni emas. Uch ov natijasi bitta hodisaning uch bo'lagi bo'lishi ham, bog'liq bo'lmagan uch hodisa bo'lishi ham mumkin. Bog'lash uchun umumiy akkaunt, host yoki vaqt kerak; ularsiz hisobotda alohida yoziladi (77-darsdagi guruhlash xavfi).

### Mashq: noodatiy kirishlar

```soc run
type Login = { user?: string; src?: string; data: Record<string, unknown> };

function unusualLogins(baseline: Login[], current: Login[]): Login[] {
  // TODO: faqat yangi IP emas, mamlakat va qurilmani ham hisobga oling
  const known = new Set(baseline.map((e) => `${e.user} ${e.src}`));
  return current.filter((e) => !known.has(`${e.user} ${e.src}`));
}

const d = soc.day({ date: "2026-03-02", days: 4, seed: 7, scenarios: ["password-spray"] });
const cut = soc.time.parse("2026-03-04T00:00:00Z");
const idp = d.of("idp");
console.log(unusualLogins(idp.filter((e) => e.t < cut), idp.filter((e) => e.t >= cut)).length);
```

```soc test
const l = (user: string, src: string, country: string, device = "managed", result = "success") => ({ user, src, data: { result, country, device } });
const base = [l("a", "198.51.100.1", "UZ"), l("b", "198.51.100.2", "UZ", "mobile"), l("a", "203.0.113.9", "NL", "unmanaged", "failure")];
check("o'sha mamlakatdagi yangi mobil IP shubhali emas", () => unusualLogins(base, [l("b", "198.51.100.77", "UZ", "mobile")]).length === 0);
check("yangi mamlakat shubhali, muvaffaqiyatsiz baseline hisobga olinmaydi", () => unusualLogins(base, [l("a", "203.0.113.9", "NL")]).length === 1);
check("boshqarilmagan qurilma va yangi manba shubhali", () => unusualLogins(base, [l("a", "198.51.100.50", "UZ", "unmanaged")]).length === 1);
check("muvaffaqiyatsiz urinish natijaga kirmaydi", () => unusualLogins(base, [l("a", "203.0.113.9", "NL", "unmanaged", "failure")]).length === 0);
check("noma'lum foydalanuvchi shubhali", () => unusualLogins(base, [l("z", "198.51.100.1", "UZ")]).length === 1);
check("laboratoriyada faqat spraying'dan keyingi ikki kirish", () => { const r = unusualLogins(idp.filter((e) => e.t < cut), idp.filter((e) => e.t >= cut)); return r.length === 2 && r.every((e) => d.malicious(e as never)); });
```

## Qachon qo'llamaslik kerak

**Baseline bo'lmasa yangilik ovi ma'nosiz.** Ikki kunlik tarixda hamma narsa yangi. Haftalik ritm (dam olish kunlari, oy oxiri) ham baseline'ga kirishi kerak.

**Geolokatsiyani dalil deb olmang.** IP joylashuvi taxminiy, VPN va mobil roaming adashtiradi. Faqat mamlakat asosida akkaunt bloklash qonuniy xodimni ishdan qoldiradi.

**Rejalangan o'zgarish kunida.** Migratsiya, yangi ofis yoki ommaviy patching kunlari juftlik ovi yuzlab natija beradi. O'zgarish kalendarini solishtiring yoki kunni alohida ko'ring.

**DNS ko'rinmasa.** Hostlar tashqi rezolverga to'g'ridan-to'g'ri yoki shifrlangan DNS (DoH) orqali chiqsa, ichki rezolver logi bo'sh qoladi va ov "toza" ko'rinadi. Avval DNS yo'lini nazoratga oling (46-dars).

**Ortiqcha kuzatuv.** Ov natijasida xodimning qayerdan va qachon kirgani ko'rinadi. Faqat xavfsizlik savoliga kerakli ustunlarni chiqaring, jadvalni tarqatmang.

## Amalda nima qilish kerak

- Har ovda baseline davri va tekshiruv davrini hisobotga yozing.
- Login ovida mamlakat, ASN, qurilma holati va MFA ni birga oling.
- Ichki harakat ovida yangi juftlikni fan-out va servis yoki jarayon yozuvi bilan birga ishlating.
- DNS ovida ota domen bo'yicha noyob nom, uzunlik, so'rov turi va manba sonini chiqaring; ruxsat etilgan CDN ro'yxatini egasi bilan yuriting.
- Har topilmadan keyin "nega bu avtomatik ushlanmadi" deb so'rang: javob qoida, log yoki nazorat talabiga aylanadi.
- Topilma faol bo'lsa, hisobotni kutmasdan eskalatsiya qiling.

## Xulosa

- To'g'ri parol bilan kirish xato sanog'ida ko'rinmaydi; yangilik ovi mamlakat va qurilma bilan shovqinni kamaytiradi, lekin o'sha mamlakatdagini yashiradi.
- Yangi juftlik tanish yo'ldagi harakatni ko'rmaydi: fan-out va endpoint dalili kerak.
- DNS kanali uzunlik, noyoblik va manba soni birikmasi bilan ajraladi; CDN va sekin kanal ikki tomonlama xato manbai.
- Har ov yakuni: natija, qoldiq savol va bo'shliq.
- Keyingi dars: bu natijalarni doimiy detection, log talabi va hisobotga aylantirish.
