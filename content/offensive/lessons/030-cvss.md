---
n: 30
slug: cvss
title: "CVSS 3.1 va 4.0: metrikalar va hisoblash"
summary: "CVSS jiddiylik o'lchovi, xavf emas. 3.1 formulalari (Impact, Exploitability, Scope, Roundup) qo'lda hisoblanadi, 4.0 ning metrikalari, Threat va Environmental guruhlari, CVSS-B/BT/BE/BTE nomlanishi va MacroVector. Laboratoriyada bitta vektor turli sharoitda 7.7 dan 9.7 gacha o'zgaradi va bitta sudo zaifligiga ikki manba 9.3 va 7.8 beradi."
duration: 70
sources:
  - id: cvss31
    note: "2-bo'lim: Base, Temporal, Environmental metrikalari; 5-bo'lim: sifat shkalasi; 7-bo'lim: formulalar va Roundup"
  - id: cvss4
    note: "Nomenclature, metrika guruhlari, AT va UI qiymatlari, vulnerable va subsequent system, 22-jadval: sifat shkalasi, MacroVector va interpolatsiya"
  - id: cvss4-calculator
    note: "Rasmiy kalkulyator algoritmi (macrovector jadvali va interpolatsiya); laboratoriya shu algoritmni takrorlaydi"
  - id: cvss4-faq
    note: "Supplemental metrikalar ballni o'zgartirmaydi va Vulnerable System chegarasi bo'yicha savol-javoblar"
quiz:
  - q: "Hisobotda `CVSS 9.2` yozilgan, vektor yo'q. Asosiy kamchilik nima?"
    options:
      - "9.2 noto'g'ri qiymat, chunki CVSS 4.0 shkalasida maksimal ball 9 ga teng"
      - "Qaysi versiya va metrikalar bilan hisoblangani noma'lum, tekshirib bo'lmaydi"
      - "CVSS natijasi raqam bilan emas, faqat Critical kabi daraja bilan beriladi"
      - "Jiddiy kamchilik yo'q: vektor faqat 3.1 ballari uchun talab qilinadi, 4.0 da emas"
    answer: 1
    explain: "3.1 va 4.0 ballari bir xil shkalada bo'lsa ham boshqacha hisoblanadi. Vektor va versiya (4.0 da nomenklatura, masalan CVSS-BT) bo'lmasa, raqam izohsiz."
  - q: "CVSS-B 9.8 bo'lgan zaiflik ichki, izolyatsiyalangan laboratoriya serverida. To'g'ri talqin?"
    options:
      - "Xavf 9.8 ga teng: Base ball xavfning o'zi, shu sabab hozir tuzatish shart"
      - "Ball 0 ga tushadi: internetdan ko'rinmaydigan serverda zaiflik xavf tug'dirmaydi"
      - "Base jiddiylik; xavf uchun muhit, tahdid va aktiv qiymati kerak"
      - "CVSS ichki serverlarga qo'llanmaydi, u faqat internetga ochiq tizimlar uchun"
    answer: 2
    explain: "FIRST hujjati CVSS-B xavfni o'lchamasligini va yakka o'zi xavf bahosiga ishlatilmasligi kerakligini ta'kidlaydi. Muhit metrikalari ballni o'zgartirishi mumkin, lekin avtomatik nolga tushirmaydi."
  - q: "3.1 da Scope Changed nimani bildiradi?"
    options:
      - "Ta'sir zaif komponentdan boshqa xavfsizlik chegarasiga o'tadi"
      - "Zaiflik kelishilgan engagement scope'idan tashqaridagi hostda topilgan"
      - "Mijoz test davomida scope'ni o'zgartirgan va ball shunga qarab qayta hisoblangan"
      - "Hujum tarmoq orqali bajariladi, lokal kirish talab etilmaydi"
    answer: 0
    explain: "CVSS'dagi Scope engagement scope'i emas. Changed bo'lsa formulada Impact boshqacha hisoblanadi, umumiy ko'paytuvchi 1.08 qo'llanadi va PR vaznlari o'zgaradi."
  - q: "4.0 da `AT:P` qachon qo'yiladi?"
    options:
      - "Hujumchi exploit'ni ishga tushirishdan oldin parol bilan kirishi kerak bo'lganda"
      - "Hujum ishlashi uchun foydalanuvchi yuborilgan faylni ochishi kerak bo'lganda"
      - "Zaiflik faqat hali patch o'rnatilmagan eski versiyada mavjud bo'lib qolganda"
      - "Tizim joylashuvi yoki ishlash holatiga bog'liq tashqi shart talab qilinganda"
    answer: 3
    explain: "AT (Attack Requirements) himoya mexanizmi emas, ishlash sharoitidan kelib chiqqan shartlar. Parol PR ga, foydalanuvchi ishtiroki UI ga tegishli."
  - q: "`E` metrikasi berilmasa (X), 4.0 hisobida nima bo'ladi?"
    options:
      - "Ball nolga tushadi, chunki tahdid ma'lumoti kiritilmagan"
      - "Eng yomon qiymat (Attacked) olinadi, ya'ni ball pasaymaydi"
      - "Proof-of-Concept bor deb olinadi va ball biroz pasayadi"
      - "Ball hisoblanmaydi, chunki `E` majburiy metrika sanaladi"
    answer: 1
    explain: "Threat ma'lumoti yo'q bo'lsa, 4.0 eng yomon holatni faraz qiladi. Ballni pasaytirish uchun dalil kerak."
  - q: "Ikki manba bitta CVE ga 9.3 va 7.8 ball berdi. Nima qilasiz?"
    options:
      - "Yuqorisini olaman va boshqasini o'chiraman: xavfsizlikda kattasi ishonchliroq"
      - "Ikkalasining o'rtachasi 8.55 ni yozaman: shunda har ikki manba hisobga olinadi"
      - "Vektorlarni solishtirib, farqni topaman va tanlov sababini yozaman"
      - "Ball yozmayman: manbalar kelishmagan bo'lsa, CVSS'ga ishonib bo'lmaydi"
    answer: 2
    explain: "Ballar o'rtacha qilinmaydi. Farq metrikalarda ko'rinadi; muhitga mos vektor tanlanadi va qaysi manbadan olingani yoziladi."
task:
  title: "Nomenklatura va sifat bahosi"
  prompt: |
    Ikki funksiya yozing. `rating(score)`: 0 `None`, 0.1-3.9 `Low`, 4.0-6.9 `Medium`, 7.0-8.9 `High`, 9.0-10 `Critical`. `label(vector)`: CVSS 4.0 vektoridan `"CVSS-B"`, `"CVSS-BT"`, `"CVSS-BE"` yoki `"CVSS-BTE"` qaytaradi. `T` - `E` metrikasi berilgan va `X` emas; `E` harfi - `CR`, `IR`, `AR` yoki `M` bilan boshlanadigan metrikadan kamida biri berilgan va `X` emas. `describe(vector)` tayyor: u `pt.cvss.score` ballini va sizning funksiyalaringizni birlashtiradi.
  lang: ts
  starter: |
    function rating(score: number): string {
      // TODO: beshta sinf chegaralari
      return score > 7 ? "High" : "Low";
    }

    function label(vector: string): string {
      // TODO: E va muhit metrikalarini aniqlang
      return "CVSS-B";
    }

    function describe(vector: string): string {
      const s = pt.cvss.score(vector);
      return `${label(vector)} ${s.score} ${rating(s.score)}`;
    }

    console.log(describe("CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:N/SA:N/E:P"));
  solution: |
    function rating(score: number): string {
      if (score === 0) return "None";
      if (score < 4) return "Low";
      if (score < 7) return "Medium";
      if (score < 9) return "High";
      return "Critical";
    }

    function label(vector: string): string {
      const parts = vector.split("/").slice(1).map((p) => p.split(":"));
      const threat = parts.some(([k, v]) => k === "E" && v !== "X");
      const env = parts.some(([k, v]) => v !== "X" && (k === "CR" || k === "IR" || k === "AR" || k.startsWith("M")));
      return "CVSS-B" + (threat ? "T" : "") + (env ? "E" : "");
    }

    function describe(vector: string): string {
      const s = pt.cvss.score(vector);
      return `${label(vector)} ${s.score} ${rating(s.score)}`;
    }

    console.log(describe("CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:N/SA:N/E:P"));
  solutionNotes: |
    - Chegaralar `<` bilan yozilsa 3.9 va 4.0 orasida bo'shliq qolmaydi.
    - Nomenklaturaga faqat Threat va Environmental metrikalari ta'sir qiladi; supplemental (masalan `AU`, `S`) harf qo'shmaydi.
    - `M` bilan boshlanadigan base metrikalar yo'q (`AV`, `AC` va h.k.), shuning uchun prefiks tekshiruvi yetarli.
  checklist:
    - "0 uchun None"
    - "chegara qiymatlari to'g'ri sinfda"
    - "X qiymatli metrika harf qo'shmaydi"
    - "supplemental metrikalar nomga ta'sir qilmaydi"
---

## Muammo

Hisobotda uch topilma: 9.3, 8.8 va 9.2. Mijoz eng katta raqamdan boshlaydi. 9.3 lokal sudo zaifligi: hujumchi avval serverda shell'ga ega bo'lishi kerak. 9.2 esa internetdan ochiq VPN portalida va uni hozir faol ekspluatatsiya qilishmoqda (o'quv dunyosida). Raqam tartibi ish tartibini bermaydi.

Ikkinchi holat: bir zaiflikka ikki manba ikki xil ball qo'ygan va jamoa kimga ishonishni bilmaydi. Uchinchisi: tahlilchi "muhitimizda ta'siri kam" deb ballni qo'lda 9.8 dan 4.0 ga tushirdi, lekin nimaga asoslanganini hech kim tekshira olmaydi. CVSS'ni bilish shu uch xatoning oldini oladi: ball nima o'lchaydi, nimadan yig'iladi va qanday o'zgartiriladi.

## Asosiy g'oya

CVSS (Common Vulnerability Scoring System) zaiflikning texnik jiddiyligini 0.0-10.0 ballda ifodalash uchun FIRST standarti. Muhim cheklov: CVSS-B (Base) jiddiylikni o'lchaydi, xavfni emas. FIRST buni 4.0 hujjatlarida ochiq aytadi: Base ball zaiflikning o'ziga xos xususiyatlarini bildiradi, tahdid va muhitdan mustaqil, va yakka o'zi xavf bahosiga ishlatilmasligi kerak.

Natija uch qismdan iborat: **vektor** (qiymatlar), **ball** va **sifat sinfi**.

| Sinf | Ball |
|---|---|
| None | 0.0 |
| Low | 0.1 - 3.9 |
| Medium | 4.0 - 6.9 |
| High | 7.0 - 8.9 |
| Critical | 9.0 - 10.0 |

CWE, CVE va CVSS farqi AppSec kursining 7-darsida ko'rilgan; bu yerda hisoblashning o'ziga kiramiz. Bu shkala 3.1 va 4.0 da bir xil. Vektor matni `CVSS:3.1/...` yoki `CVSS:4.0/...` bilan boshlanadi, shuning uchun versiya hech qachon taxmin qilinmaydi.

### 3.1 metrikalari

| Metrika | Qiymatlar | Savol |
|---|---|---|
| `AV` | N, A, L, P | hujum qayerdan? |
| `AC` | L, H | hujumchi nazoratidan tashqari shart bormi? |
| `PR` | N, L, H | qanday huquq oldindan kerak? |
| `UI` | N, R | foydalanuvchi ishtiroki kerakmi? |
| `S` | U, C | ta'sir boshqa xavfsizlik chegarasiga o'tadimi? |
| `C`, `I`, `A` | H, L, N | maxfiylik, yaxlitlik, mavjudlik |

`S` (Scope) engagement scope'i emas. U zaif komponent va ta'sirlanadigan komponent bir xavfsizlik chegarasidami degan savol.

### Metrikani tanlashda savollar

Ball xatosi ko'pincha formulada emas, qiymat tanlashda. Har metrikaga bitta savol bering va eng ko'p uchraydigan chalkashlikni eslang:

- `AV`: hujumchi paketni qayerdan yuboradi? Internetdagi host'ga VPN orqali yetilsa ham, zaif komponent tarmoq protokoli bilan ishlasa, base qiymat odatda `N`; muhitdagi cheklov Environmental'ga yoziladi.
- `PR`: hujumdan oldin qanday hisob kerak? O'z-o'zidan ro'yxatdan o'tish mumkin bo'lsa ham, bu oddiy foydalanuvchi huquqi, ya'ni `L`.
- `UI`: ekspluatatsiya uchun boshqa odam biror narsa qilishi shartmi? Hujumchining o'z harakati `UI` emas.
- `AC`: hujumchi ma'lum himoya mexanizmini yengishi yoki nazoratidan tashqari shartga bog'liqmi?
- `C`, `I`, `A`: aynan shu zaiflik bera oladigan eng katta ta'sir. Zanjirning keyingi qadamidagi ta'sirni bu yerga qo'shmang.

Vendor tavsifida "autentifikatsiyasiz", "lokal", "foydalanuvchi aralashuvisiz" kabi so'zlar bor bo'lsa, vektorni ular bilan solishtiring. Zid kelsa, dalilni toping.

### 4.0 da nima o'zgardi

- `AT` (Attack Requirements) qo'shildi: ekspluatatsiya uchun tizimning joylashuvi yoki holatidan kelib chiqqan shart. `AC` endi himoya mexanizmini aylanib o'tish murakkabligiga qaratilgan.
- `UI` uch qiymatli: N, P (foydalanuvchi odatiy ishini qilayotganda, beixtiyor), A (ataylab biror amal).
- `S` o'rniga ikki ta'sir guruhi: zaif tizim (`VC`, `VI`, `VA`) va keyingi tizimlar (`SC`, `SI`, `SA`).
- Temporal guruhi o'rniga Threat: bitta `E` (Exploit Maturity).
- Supplemental guruh (masalan `AU` avtomatlashtirish mumkinligi, `S` Safety) qo'shimcha kontekst beradi, ballga ta'sir qilmaydi.

## Chuqurroq: formulalar va ball ko'tarilishi

### 3.1 formulasi

Har qiymatga spetsifikatsiya vazn beradi (masalan `AV:N` 0.85, `AC:H` 0.44, `C:H` 0.56). Uch ta'sirdan:

```text
ISS = 1 - (1 - C) * (1 - I) * (1 - A)
S:U  ->  Impact = 6.42 * ISS
S:C  ->  Impact = 7.52 * (ISS - 0.029) - 3.25 * (ISS - 0.02)^15
Exploitability = 8.22 * AV * AC * PR * UI
S:U  ->  Base = Roundup(min(Impact + Exploitability, 10))
S:C  ->  Base = Roundup(min(1.08 * (Impact + Exploitability), 10))
```

Impact nol yoki manfiy bo'lsa ball 0. `Roundup` kirishdan katta yoki teng eng kichik bir xonali sonni beradi: `Roundup(4.02) = 4.1`. Spetsifikatsiya suzuvchi nuqta xatosiga qarshi aniq algoritm taklif qiladi.

`CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H` (CVE-2024-6387 uchun Ubuntu va NVD bergan vektor) ni qo'lda hisoblaymiz. `ISS = 1 - 0.44^3 = 0.9148`. `Impact = 6.42 * 0.9148 = 5.873`. `Exploitability = 8.22 * 0.85 * 0.44 * 0.85 * 0.85 = 2.221`. Yig'indi 8.094, `Roundup` 8.1 ni beradi: High. `AC:H` bo'lmaganida ball ancha yuqori chiqardi; poyga holati aynan shu metrikada aks etgan.

### 3.1 Temporal va Environmental

Base ballni vaqt o'zgartiradi. Temporal guruhida uch metrika bor: `E` (ekspluatatsiya kodi yetukligi), `RL` (tuzatish holati) va `RC` (xabarning ishonchliligi). Ular faqat ko'paytuvchi sifatida ishlaydi va ballni ko'tarmaydi. Masalan `.../AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H` base 9.8 bo'lsa, `E:P/RL:O/RC:C` qo'shilganda temporal 8.8 bo'ladi: PoC bor, rasmiy tuzatish mavjud, xabar tasdiqlangan. Environmental guruhi esa aktiv talablari (`CR`, `IR`, `AR`) va modified metrikalar bilan ballni muhitga moslaydi.

Yangi ishda 4.0 afzal bo'lsa ham, ko'p bazalar 3.1 vektor beradi. Ikkalasini o'qiy olish shart; 3.1 vektorini 4.0 ga avtomatik "tarjima" qilish mumkin emas, chunki yangi metrikalar uchun ma'lumot yo'q.

### 4.0: MacroVector

4.0 da bunday yopiq formula yo'q. Vektorlar ekspertlar bahosi asosida o'xshash jiddiylikdagi guruhlarga (MacroVector) bo'lingan, har guruhga jadvaldan ball berilgan va guruh ichidagi farq interpolatsiya bilan hisoblanadi. Qo'lda hisoblash amaliy emas; rasmiy FIRST kalkulyatori yoki uni takrorlaydigan tekshirilgan kutubxona ishlatiladi. Laboratoriyadagi `pt.cvss` shu algoritmni takrorlaydi va test vektorlari bilan solishtirilgan.

Guruhni belgilaydigan o'lchovlar EQ deb ataladi va oltita: kirish qulayligi (`AV`, `PR`, `UI`), murakkablik (`AC`, `AT`), zaif tizim ta'siri, keyingi tizim ta'siri, ekspluatatsiya yetukligi va talablar bilan ta'sirning birga kelishi. Explain natijasidagi `001100` kabi olti raqam shu EQ darajalari: 0 eng og'ir holat. Shu sabab bitta metrika o'zgarishi ba'zan ballni keskin, ba'zan umuman o'zgartirmaydi.

### Nomenklatura

4.0 ball qaysi metrikalar bilan hisoblanganini nomda ko'rsatadi:

| Nom | Ishlatilgan |
|---|---|
| CVSS-B | faqat Base |
| CVSS-BT | Base va Threat |
| CVSS-BE | Base va Environmental |
| CVSS-BTE | uchalasi |

Vendor va NVD odatda faqat CVSS-B beradi. Threat va Environmental ballni hisoblash iste'molchining, ya'ni sizning va mijozning ishi. `E` berilmasa eng yomon qiymat faraz qilinadi, `CR`, `IR`, `AR` berilmasa yuqori deb olinadi. Shuning uchun yo'q ma'lumot ballni pasaytirmaydi.

### Muhit metrikalari

`CR`, `IR`, `AR` aktivning maxfiylik, yaxlitlik va mavjudlikka talabi. `MAV`, `MPR`, `MVC` kabi Modified metrikalar muhitda haqiqiy holat boshqacha bo'lsa base qiymatini almashtiradi: masalan port faqat ichki tarmoqqa ochiq bo'lsa `MAV` `A` yoki `L`. Har bunday o'zgarish dalil talab qiladi. "Ichkarida, demak xavfsiz" degan gap dalil emas, firewall qoidasi esa dalil.

## Misol: laboratoriyada hisoblash

Bu dars hisoblash darsi: hech qanday nishonga so'rov yuborilmaydi.

### Vektorni o'qish

```pt run
pt.cvss.explain("CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:N/SA:N").print();
```

```text
 metrika | nomi                                                  | qiymat | ma'nosi
---------+-------------------------------------------------------+--------+---------------------------
 AV      | Attack Vector (hujum yo'li)                           | N      | tarmoq orqali, masofadan
 AC      | Attack Complexity (himoya mexanizmini aylanib o'tish) | L      | maxsus harakat kerak emas
 AT      | Attack Requirements (tashqi shartlar)                 | N      | shart yo'q
 PR      | Privileges Required (kerakli huquq)                   | N      | autentifikatsiyasiz
 UI      | User Interaction (foydalanuvchi ishtiroki)            | N      | kerak emas
 VC      | Vulnerable System Confidentiality                     | H      | barcha ma'lumot ochiladi
 VI      | Vulnerable System Integrity                           | N      | ta'sir yo'q
 VA      | Vulnerable System Availability                        | N      | ta'sir yo'q
 SC      | Subsequent System Confidentiality (keyingi tizimlar)  | H      | barcha ma'lumot ochiladi
 SI      | Subsequent System Integrity (keyingi tizimlar)        | N      | ta'sir yo'q
 SA      | Subsequent System Availability (keyingi tizimlar)     | N      | ta'sir yo'q
CVSS 4.0: 9.2 (Critical), macrovector 001100, CVSS-B
```

Bu o'quv advisory'si `LAB-2026-0001` (TunnelGate) vektori. Tarmoqdan, autentifikatsiyasiz, zaif tizimda va keyingi tizimlarda maxfiylik ta'siri. Yaxlitlik va mavjudlik ta'sirlanmaydi, lekin ball baribir Critical: maxfiylikning o'zi (VPN sessiya ma'lumoti) keyingi tizimlarni ochadi.

### Threat va Environmental bilan

```pt run
const base = "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:N/SA:N";
const rows = ["", "/E:P", "/E:U", "/CR:L", "/MAV:A", "/S:P/AU:Y", "/MSI:S"].map((add) => {
  const s = pt.cvss.score(base + add);
  return { "qo'shimcha": add || "-", nom: "nomenclature" in s ? s.nomenclature : "", ball: s.score, sinf: s.severity };
});
pt.table(rows);
```

```text
 qo'shimcha | nom     | ball | sinf
------------+---------+------+----------
 -          | CVSS-B  | 9.2  | Critical
 /E:P       | CVSS-BT | 8.7  | High
 /E:U       | CVSS-BT | 7.7  | High
 /CR:L      | CVSS-BE | 8.9  | High
 /MAV:A     | CVSS-BE | 8.3  | High
 /S:P/AU:Y  | CVSS-B  | 9.2  | Critical
 /MSI:S     | CVSS-BE | 9.7  | Critical
```

`E:P` (PoC bor, hujum kuzatilmagan) ballni 8.7 ga, `E:U` 7.7 ga tushiradi. `CR:L` maxfiylik talabi past bo'lsa 8.9. `MAV:A` faqat qo'shni tarmoqdan yetilsa 8.3. `S` va `AU` supplemental, ball o'zgarmaydi. `MSI:S` esa keyingi tizimlarda inson xavfsizligiga ta'sir bor deydi va ball 9.7 ga chiqadi. Bitta zaiflik, yetti qatorda olti xil ball: shuning uchun raqamni vektorsiz bermang.

### Ikki manba, ikki ball

CVE-2025-32463 (sudo) uchun NVD yozuvida ikki 3.1 vektor turibdi: CNA (MITRE) va NVD'niki.

```pt run
for (const [manba, v] of [["CNA", "CVSS:3.1/AV:L/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H"], ["NVD", "CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H"]]) {
  const s = pt.cvss.score(v);
  if (s.version === "3.1") console.log(manba, s.score, s.severity, "impact", s.impact, "exploitability", s.exploitability);
}
```

```text
CNA 9.3 Critical impact 6.048 exploitability 2.515
NVD 7.8 High impact 5.873 exploitability 1.835
```

Farq ikki metrikada: CNA `PR:N` va `S:C` deb, NVD `PR:L` va `S:U` deb baholagan. Ikkalasi ham asoslanishi mumkin: hujumchiga baribir lokal hisob kerak bo'ladi, sudo esa huquq chegarasini boshqaradi. Laboratoriyadagi advisory CNA (MITRE) vektorini ishlatadi; Ubuntu sahifasi ham shu 9.3 ni ko'rsatadi. Hisobotda qaysi manbaning vektori olingani va nega yoziladi. O'rtacha chiqarish mantiqsiz.

### Mashq: nom va sinf

```pt run
function rating(score: number): string {
  // TODO: beshta sinf chegaralari
  return score > 7 ? "High" : "Low";
}

function label(vector: string): string {
  // TODO: E va muhit metrikalarini aniqlang
  return "CVSS-B";
}

function describe(vector: string): string {
  const s = pt.cvss.score(vector);
  return `${label(vector)} ${s.score} ${rating(s.score)}`;
}

console.log(describe("CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:N/SA:N/E:P"));
```

```pt test
const b = "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:N/VA:N/SC:H/SI:N/SA:N";
check("chegaralar", () => rating(0) === "None" && rating(3.9) === "Low" && rating(4) === "Medium" && rating(8.9) === "High" && rating(9) === "Critical");
check("faqat base", () => label(b) === "CVSS-B");
check("threat", () => label(b + "/E:P") === "CVSS-BT");
check("environmental va threat birga", () => label(b + "/E:U/CR:L") === "CVSS-BTE" && label(b + "/MAV:A") === "CVSS-BE");
check("X va supplemental harf qo'shmaydi", () => label(b + "/E:X/S:P/AU:Y") === "CVSS-B");
check("describe to'liq", () => describe(b + "/CR:L") === "CVSS-BE 8.9 High");
```

## Qachon qo'llamaslik kerak

**Yakka prioritet sifatida.** Ball ta'sir va ekspluatatsiya sharoitini bildiradi, ehtimollik va biznes qiymatini emas. 31 va 36-darslar shu bo'shliqni to'ldiradi.

**Sozlama xatolariga majburlab.** Directory listing yoki SNMP `public` uchun CVE yo'q; unga qo'lda vektor qo'yish mumkin, lekin buni "tahlilchi bahosi" deb belgilang. Qiymati vektorning o'zida emas, dalil va ta'sirda.

**Zanjirlar uchun bitta ball bilan.** Uchta medium birga kritik yo'l hosil qilishi mumkin. CVSS 4.0 hujjati zanjir (vulnerability chaining) haqida gapiradi, ammo ballarni qo'shib bo'lmaydi: yo'lni alohida tasvirlang.

**Ballni natijaga moslash uchun.** Muddatni kechiktirish maqsadida metrikani o'zgartirish keng tarqalgan suiiste'mol. Har modified qiymatga dalil va ma'qullovchi shaxs yozilsin.

**Versiyalarni aralashtirish.** 3.1 va 4.0 ballari to'g'ridan-to'g'ri taqqoslanmaydi.

**Muloqot vositasi sifatida yolg'iz.** Rahbarga "9.2" deyish hech narsani tushuntirmaydi. Raqam yonida bir gaplik ssenariy bering: kim, qayerdan, qanday huquq bilan va nimaga ega bo'ladi. Masalan "internetdagi autentifikatsiyasiz foydalanuvchi VPN sessiya ma'lumotini o'qiy oladi". Shunda jiddiylik muhokamasi vektor harflaridan biznes qaroriga o'tadi, vektor esa mutaxassislar uchun ilovada qoladi.

**Nol ballni noto'g'ri o'qish.** Ta'sir metrikalarining hammasi `N` bo'lsa ball 0.0 chiqadi. Bu hisoblangan vektorga nisbatan ta'sir yo'qligini bildiradi, tizim xavfsizligini emas. Muhit metrikalari bilan nolga tushirilgan topilma ayniqsa sinchiklab ko'rilsin: bunday o'zgarishning dalili va muddati bo'lishi shart.

## Himoyachi nuqtai nazaridan

1. Zaiflik bazasida vektor, versiya, manba va sanani saqlang, faqat raqamni emas.
2. Aktiv reyestrida `CR`, `IR`, `AR` qiymatlarini oldindan belgilang: har topilmada bahslashilmaydi.
3. Environmental o'zgarishlar kompensatsion chora (segmentatsiya, ACL) bilan bog'lansin; chora olib tashlansa ball qayta hisoblanadi. Masalan firewall qoidasi o'zgarishi haqidagi ogohlantirish zaiflik reyestriga ulanadi.
4. `E` qiymatini tahdid ma'lumoti manbasiga bog'lang va davriy yangilang.
5. Muddat siyosati ball sinfidan tashqari KEV va ekspozitsiyani ham hisobga olsin.

Hisobotga namuna: "`CVSS-BE 8.9 High`, vektor ..., `CR:L` asosi: portal saqlaydigan ma'lumot sinfi, mas'ul shaxs tasdiqlagan."

## Xulosa

- CVSS-B jiddiylik, xavf emas; vektor va versiyasiz raqam yozilmaydi.
- 3.1 formulasi qo'lda tekshiriladi; 4.0 MacroVector va interpolatsiyaga tayanadi.
- Threat va Environmental ma'lumoti yo'q bo'lsa eng yomon faraz qilinadi.
- Manbalar farq qilsa, metrikalarni solishtiring va tanlovni asoslang.
- Supplemental metrikalar ballni o'zgartirmaydi.
