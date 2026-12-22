---
n: 103
slug: forensik-hisobot
title: "Forensik hisobot: fakt, xulosa va ishonch darajasi"
summary: "Tahlil natijasi hisobotga aylanadi: fakt va xulosani ajratish, har da'voni dalilga bog'lash, muqobil izoh va cheklovlarni yozish, boshqa tahlilchi qayta tekshira olishi. NIST SP 800-86 va SWGDE talablari, tahlil xatolaridan saqlanish. Laboratoriyada hisobotni tekshiramiz, sonni dalildan qayta sanaymiz va o'zgargan dalilni hash bilan ushlaymiz."
duration: 50
sources:
  - id: nist-800-86
    note: "3.4 bo'lim: hisobot bosqichi, muqobil izohlar, auditoriya, amaliy ma'lumot"
  - id: swgde-reports
    note: "Hisobotning minimal elementlari: maqsad, so'rov va vakolat, dalillarni noyob identifikatsiya (hash), jarayon va natija, xulosaning asosi, dalil taqdiri, tasdiq"
  - id: cia-tradecraft
    note: "Key Assumptions Check va Analysis of Competing Hypotheses: erta yopilgan xulosadan saqlanish"
quiz:
  - q: "Qaysi gap forensik hisobotda fakt sifatida yozilishi mumkin?"
    options:
      - "Hujumchi parolni tanlab topib, `www` serverini to'liq egallab oldi"
      - "`auth.log` da 03:07:23 (Toshkent) da 203.0.113.20 dan `Accepted password for deploy` bor"
      - "`deploy` egasi o'z parolini 203.0.113.20 dagi begona odamga atayin bergan"
      - "203.0.113.20 manzilidagi odam kirgandan keyin mijozlar ma'lumotini ko'chirib olgan"
    answer: 1
    explain: "Fakt - manbada kuzatilgan narsa, manba bilan. Qolganlari talqin yoki niyat haqida da'vo."
  - q: "Hisobotda \"140 ta urinish bo'lgan\" deyilgan. Boshqa tahlilchi 141 sanadi. Birinchi qadam?"
    options:
      - "Kattaroq 141 ni yozish, chunki unda hech bir satr tashlanmagan"
      - "Yaxlitlash farqi deb, hisobotda \"140 atrofida\" deb yozish"
      - "Hisobot muallifi dalilni birinchi ko'rgani uchun uning 140 sonini qoldirish"
      - "Filtr, manba va vaqt oralig'ini solishtirib, ortiqcha satrni topish"
    answer: 3
    explain: "Son qanday olinganini yozgan hisobot qayta tekshiriladi. Farq muhim: qo'shimcha satr muvaffaqiyatli kirish bo'lishi mumkin."
  - q: "Kuzatuvga bitta izoh mos keladi. Nega muqobil izohlar ham yoziladi?"
    options:
      - "Rad etilmagan muqobil bor ekan, xulosa tekshirilmagan taxmin bo'lib qoladi"
      - "Muqobillar ro'yxati hisobotni hajmli va ishonarli ko'rsatib, savollarni kamaytiradi"
      - "Muqobil izohlar yozilsa, asosiy xulosaga ishonch darajasini ko'rsatish shart bo'lmaydi"
      - "Muqobil izoh faqat sud ekspertizasida kerak, ichki hisobotda esa yo'q"
    answer: 0
    explain: "NIST SP 800-86 bir nechta asosli izoh bo'lsa, har birini ko'rib chiqishni va isbotlash yoki rad etishga urinishni aytadi."
  - q: "Xotira dumpi olinmagan. Bu hisobotda qanday yoziladi?"
    options:
      - "Yozilmaydi: hisobot faqat yig'ilgan va tahlil qilingan dalillarni sanaydi"
      - "\"Xotirada zararli process topilmadi\", chunki boshqa dalillarda ham u ko'rinmagan"
      - "Cheklovlarda: olinmagani, sababi va shu tufayli ochiq qolgan savollar"
      - "\"Disk va loglar toza bo'lgani uchun xotirada ham iz yo'q deb hisoblandi\""
    answer: 2
    explain: "Olinmagan dalil haqida manfiy xulosa chiqarib bo'lmaydi. Cheklov o'quvchiga xulosaning chegarasini ko'rsatadi."
  - q: "Rahbariyat uchun hisobot va texnik ilova farqi?"
    options:
      - "Farq faqat uzunlikda: rahbariyat matni ilovaning dastlabki ikki sahifasidan nusxa olinadi"
      - "Rahbariyatga sodda tilda xulosa, ta'sir va qaror; ilovada dalil va usul"
      - "Rahbariyat matnida ishonch darajasi olib tashlanib, xulosa qat'iy qilinadi"
      - "Bular ikki alohida tergov: xulosa ilovadagi topilmalarga bog'lanmaydi"
    answer: 1
    explain: "NIST auditoriyani hisobot omillari qatorida sanaydi; SWGDE natijani mutaxassis bo'lmagan odam ham tushunadigan qilishni talab qiladi."
  - q: "Yakuniy hisobot chiqqandan keyin yangi log topildi va xulosa o'zgardi. To'g'ri harakat?"
    options:
      - "Eski faylni shu nom bilan almashtirib, ikki versiya chalkashligining oldini olish"
      - "Yakuniy hisobot o'zgarmaydi: yangi log keyingi hodisa hisobotiga qoldiriladi"
      - "Nima va nega o'zgargani yozilgan yangi versiya chiqarib, oluvchilarga yuborish"
      - "Yangi log'ni eski ilovaga sanasiz qo'shib, xulosani o'zgarishsiz qoldirish"
    answer: 2
    explain: "Oldingi hisobot bo'yicha qarorlar qabul qilingan bo'lishi mumkin. O'zgarish ko'rinadigan bo'lishi kerak."
task:
  title: "Hisobot xulosalarini dalilga qarab tekshirish"
  prompt: |
    `audit(findings, evidence)` funksiyasini yozing. Har xulosa uchun muammo kodlarini `"ID:kod"` ko'rinishida, tekshiruvlar tartibida qaytaring:

    1. `dalil-yoq`: `evidence` bo'sh yoki ro'yxatda yo'q identifikator bor.
    2. `hash-buzilgan`: havola qilingan dalilning `lines` hash'i `sha256` ga teng emas (hash yordamchisi starter'da).
    3. `son-mos-emas`: `count` bor va `prefix` bilan boshlanadigan satrlar soni `expected` ga teng emas.
    4. `taxmin-fakt`: `kind` `fact`, matnda `ehtimol`, `balki` yoki `aftidan` bor.
    5. `xulosa-toliq-emas`: `kind` `inference`, `confidence` yoki `alternative` yo'q.
  lang: ts
  starter: |
    type Ev = { id: string; lines: string[]; sha256: string };
    type Finding = {
      id: string; statement: string; kind: "fact" | "inference"; evidence: string[];
      count?: { prefix: string; expected: number }; confidence?: string; alternative?: string;
    };

    function audit(findings: Finding[], evidence: Ev[]): string[] {
      // TODO: har xulosani dalilga, hash'ga, songa va so'zlarga qarab tekshiring
      return findings.filter((f) => !f.evidence.length).map((f) => `${f.id}:dalil-yoq`);
    }

    const hash = (lines: string[]) => soc.forensics.acquire(new TextEncoder().encode(lines.join("\n"))).sha256;
    const lines = ["Failed password for deploy", "Accepted password for deploy"];
    const dalil: Ev[] = [{ id: "E1", lines, sha256: hash(lines) }];
    console.log(audit([{ id: "F1", statement: "deploy kirgan", kind: "fact", evidence: ["E1"] }], dalil));
  solution: |
    type Ev = { id: string; lines: string[]; sha256: string };
    type Finding = {
      id: string; statement: string; kind: "fact" | "inference"; evidence: string[];
      count?: { prefix: string; expected: number }; confidence?: string; alternative?: string;
    };

    function audit(findings: Finding[], evidence: Ev[]): string[] {
      const out: string[] = [];
      const byId = new Map(evidence.map((e) => [e.id, e]));
      for (const f of findings) {
        const add = (code: string) => out.push(`${f.id}:${code}`);
        const used = f.evidence.map((id) => byId.get(id));
        if (!f.evidence.length || used.some((e) => !e)) add("dalil-yoq");
        const found = used.filter((e): e is Ev => !!e);
        if (found.some((e) => hash(e.lines) !== e.sha256)) add("hash-buzilgan");
        if (f.count) {
          const n = found.flatMap((e) => e.lines).filter((l) => l.startsWith(f.count!.prefix)).length;
          if (n !== f.count.expected) add("son-mos-emas");
        }
        if (f.kind === "fact" && /ehtimol|balki|aftidan/i.test(f.statement)) add("taxmin-fakt");
        if (f.kind === "inference" && (!f.confidence || !f.alternative)) add("xulosa-toliq-emas");
      }
      return out;
    }

    const hash = (lines: string[]) => soc.forensics.acquire(new TextEncoder().encode(lines.join("\n"))).sha256;
    const lines = ["Failed password for deploy", "Accepted password for deploy"];
    const dalil: Ev[] = [{ id: "E1", lines, sha256: hash(lines) }];
    console.log(audit([{ id: "F1", statement: "deploy kirgan", kind: "fact", evidence: ["E1"] }], dalil));
  solutionNotes: |
    - Avval havola tekshiriladi: yo'q dalil ustida hash va son tekshirilmaydi.
    - Hash dalil o'zgarmaganini ko'rsatadi, uning to'g'riligini emas.
    - Son dalildan qayta sanaladi: hisobotdagi raqamga ishonilmaydi.
    - So'z filtri yordamchi vosita; "balki" bo'lmagan taxminni ham odam ushlashi kerak.
  checklist:
    - "yo'q dalil aniqlanadi"
    - "o'zgargan dalil hash bilan ushlanadi"
    - "son dalildan qayta sanaladi"
    - "taxmin fakt sifatida belgilanadi"
---

## Muammo

Tergov tugadi. Tahlilchi ikki sahifa yozdi: "Hujumchi serverni egallab, ma'lumot o'g'irlagan bo'lishi kerak, hammasini tiklash shart". Yurist so'raydi: qaysi ma'lumot, qayerda ko'ringan? Rahbar so'raydi: mijozlarga xabar berishimiz kerakmi? Boshqa tahlilchi so'raydi: bu son qayerdan? Javob yo'q: matnda dalil, usul va noaniqlik ajratilmagan.

Hisobot tergovning oxirgi qog'ozi emas, u qarorlarning asosi. Yomon hisobot to'g'ri tahlilni ham foydasiz qiladi: o'qiydigan odam nimaga ishonishni, nimani tekshirishni va nima ma'lum emasligini bilmaydi.

## Asosiy g'oya

### Fakt, xulosa, noaniqlik

| Tur | Ta'rif | Misol |
|---|---|---|
| Fakt | dalilda bevosita kuzatilgan narsa | `auth.log` da 03:07:23 (Toshkent) `Accepted password for deploy from 203.0.113.20` |
| Xulosa (inference) | faktlardan chiqarilgan talqin, asosi va ishonch darajasi bilan | parol tanlash muvaffaqiyatli bo'lgan (o'rta ishonch) |
| Noma'lum | dalil javob bermaydigan savol | kirgandan keyin qaysi fayllar o'qilgan |

Fakt ham manbaga bog'liq: "log'da yozilgan" va "haqiqatan bo'lgan" orasida log ishonchliligi turadi. Xulosaning ishonch darajasi 8-darsdagi kabi (kursning uch darajali kelishuvi): nechta mustaqil manba, ularning ishonchliligi va muqobil izoh rad etilganmi. Daraja so'zi (past, o'rta, yuqori) tashkilotda bir xil ma'noda ishlatilishi uchun oldindan ta'riflansin.

### Minimal tarkib

SWGDE'ning forensik hisobot talablari (18-Q-002) minimal elementlarni sanaydi: sarlavha va ish identifikatori, so'rovchi, maqsad, qamrov va **vakolat**, topshirilgan yoki yig'ilgan narsalarning noyob belgisi (masalan hash), o'tkazilgan jarayonlar va natijalar, xulosa bo'lsa uning asosi, dalilning keyingi taqdiri va hisobotni tasdiqlagan shaxs. Natija mutaxassis bo'lmagan odam ham tushunadigan qilib yozilishi, standart tartibdan chetlanish bo'lsa ochiq aytilishi kerak. Bu hujjat laboratoriya ekspertizasi uchun yozilgan; kompaniyaning ichki hodisa hisobotida ham uning skeleti foydali, lekin u huquqiy ekspertiza o'rnini bosmaydi.

NIST SP 800-86 (3.4) hisobotga ta'sir qiluvchi omillarni beradi: **muqobil izohlar** (bir nechta asosli izoh bo'lsa, har birini ko'rib chiqish va isbotlash yoki rad etishga urinish), **auditoriya** (huquqni muhofaza qiluvchi organ uchun batafsil, rahbariyat uchun umumiy ko'rinish) va **amaliy ma'lumot** (yangi manba yoki oldini olish choralari, jumladan siyosat va jarayon kamchiliklari).

### Tuzilma

```text
1. Qisqacha xulosa: nima bo'lgan, ta'sir, ishonch, hozirgi holat
2. So'rov, maqsad, vakolat, qamrov va vaqt oralig'i
3. Dalillar ro'yxati: ID, manba, olingan vaqt, SHA-256, kim
4. Usul: vositalar va versiyalar, filtrlar
5. Topilmalar: fakt, dalil havolasi
6. Talqin: xulosa, ishonch, muqobil izohlar
7. Cheklovlar va noma'lum qism
8. Tavsiyalar va egalari
9. Ilova: timeline, so'rovlar, xom namunalar
```

### Topilmadan paragrafgacha

Bir topilma hisobotda to'rt qismda turadi: nima ko'rildi, qayerdan, nimani anglatishi mumkin va nima ma'lum emas. Misol:

> **Topilma 2.** 2026-03-09 22:07:23 UTC da `www` hostining `auth.log` ida (E1, SHA-256 ilovada) `deploy` akkaunti uchun 203.0.113.20 manzilidan parol qabul qilingani yozilgan. Shu manzildan undan oldin 140 ta `Failed password` satri bor. **Talqin:** parol tanlash muvaffaqiyatli bo'lgan (ishonch: o'rta). **Muqobil:** parol boshqa yo'l bilan oshkor bo'lgan va urinishlar unga aloqasiz. **Ochiq savol:** kirgandan keyin qilingan amallar, `sudo` yozuvidan tashqari.

Paragraf o'qiydigan odamga uch narsani beradi: tekshirish yo'li, qaror uchun talqin va uning chegarasi. "Hujumchi" so'zi ishlatilmaydi, chunki log manzilni ko'rsatadi, odamni emas.

### Auditoriya uchun ikki qatlam

Bir xil faktlar ikki xil matnda yoziladi. Rahbariyat qisqacha bo'limida savollari quyidagicha: nima bo'ldi, biznesga ta'siri qanday, hozir to'xtatilganmi, nima qaror kerak. Texnik ilovada esa dalil ID, so'rov, vaqt va vosita versiyasi turadi. Ikkala qatlam bir xil xulosaga olib borsin: qisqacha matndagi har da'vo ilovadagi topilma raqamiga ko'rsatsin.

| O'quvchi | Kerak bo'ladi | Ortiqcha |
|---|---|---|
| Rahbariyat | ta'sir, holat, qarorlar, ochiq xavf | xom log satrlari |
| Yurist va maxfiylik mas'uli | qaysi ma'lumot, kimga tegishli, qachon, dalil | vosita ichki sozlamalari |
| IT va ishlab chiqish | host, akkaunt, konfiguratsiya, tuzatish egasi | huquqiy baholash |
| Keyingi tahlilchi | filtr, hash, ochiq savollar | umumiy gaplar |

Mijozlar yoki regulyatorga xabar berish matni hisobotning o'zi emas: u alohida jarayon bilan tayyorlanadi (88-dars) va huquqiy chegaralar 2-darsda.

### Dalillar ro'yxati

Hisobotning dalil jadvali custody yozuvining (95-dars) qisqa ko'rinishi:

| ID | Manba | Qanday olingan | Vaqt (UTC) | SHA-256 |
|---|---|---|---|---|
| E1 | `www` `auth.log` eksporti | SIEM so'rovi, filtr va oraliq yozilgan | olingan payt | to'liq 64 belgi |
| E2 | `ws-117` disk triage to'plami | triage vositasi va versiyasi | olingan payt | to'liq 64 belgi |
| E3 | tarmoq yozuvi | sensor, interfeys, capture filtri | boshlanish va tugash | to'liq 64 belgi |

Jadvalda hash qisqartirilmaydi: qisqa ko'rinish faqat ekranda qulaylik uchun. Kim, qachon va qaerda saqlayotgani custody'da turadi, hisobot unga havola qiladi. Dalil hisobotga biriktirilmasligi ham mumkin (maxfiylik yoki hajm sababli), unda qayerda va kim orqali olinishi yoziladi.

## Chuqurroq: ishonchli yozish

### Har da'vo dalilga bog'lanadi

Topilma qatorida dalil identifikatori va ichidagi joyi bo'lsin: `E1, satr 141` yoki `E3, uid CxJ...`. Havolasi yo'q gap ilovasiz ayblov. Havola ikki yo'nalishda ishlaydi: o'quvchi gapni tekshiradi, keyingi tahlilchi shu dalilda boshqa narsani ham ko'radi.

### Takrorlanuvchanlik

Son yozsangiz, qanday olinganini ham yozing: manba, filtr, oraliq, vosita versiyasi. Boshqa tahlilchi xuddi shu dalilda xuddi shu sonni olishi kerak. Dalil faylining SHA-256 i tahlildan keyin o'zgarmaganini ko'rsatadi (95-dars); u dalil **to'g'ri** ekanini emas, **o'sha** ekanini isbotlaydi.

### Erta yopilgan xulosa

Tahlilchi birinchi ishonarli izohni topib, qolganiga unga mos dalil sifatida qaray boshlaydi. CIA'ning tahlil usullari qo'llanmasi ikki yo'l beradi. **Key Assumptions Check**: xulosa suyangan farazlarni yozib, har birini tekshirish (masalan, "`203.0.113.20` hujumchi manzili" farazi: bu VPN yoki hamkor tarmog'i bo'lishi mumkinmi). **ACH**: bir nechta gipotezani dalillar bo'yicha solishtirib, qaysi dalil ularni ajratishini topish (8-darsdagi matritsa).

```mermaid
flowchart LR
  A["Dalil (hash)"] --> B["Fakt + havola"]
  B --> C["Xulosa + ishonch"]
  C --> D{"Muqobil izoh rad etildimi?"}
  D -->|"ha"| E["Hisobotga"]
  D -->|"yo'q"| F["Noaniq deb yozish yoki qo'shimcha dalil"]
  F --> B
```

### Ikkinchi ko'z

Yuborishdan oldin boshqa tahlilchi hisobotni faqat matn va ilova bilan o'qib, quyidagilarni tekshiradi:

1. Har topilma dalil ID va joyiga ega, havola haqiqatan shu faktni ko'rsatadi.
2. Sonlarni ilovadagi filtr bilan qayta sanash bir xil natija beradi.
3. Har xulosaning muqobili ko'rib chiqilgan yoki nega ko'rilmagani yozilgan.
4. Qisqacha matn ilovadan kuchliroq gapirmaydi (masalan, ilovada "o'rta ishonch", tepada "aniq" emas).
5. Cheklovlar bo'limi o'qilgach, o'quvchi qaysi savol ochiq qolganini ayta oladi.

To'rtinchi band eng ko'p buziladi: qisqartirish paytida shart so'zlari tushib qoladi.

### Uslub qoidalari

- Vaqt hamma joyda UTC; mahalliy vaqt kerak bo'lsa qavsda va zonasi bilan.
- Qisqartma va texnik atama birinchi uchraganda izohlanadi (SWGDE talablarida ham bor).
- Faol gap va aniq ega: "akkaunt kirgan", "tahlilchi yig'gan". "Aniqlandi" deb kim aniqlaganini yashirmang.
- Vosita chiqishini butunicha yopishtirmang: kerakli qatorni bering, qolganini ilovaga qo'ying. Vositaning avtomatik hisoboti yordamchi material, sizning hisobotingiz emas.
- Skrinshot dalil o'rnini bosmaydi: undan qidirib ham, hash bilan tekshirib ham bo'lmaydi. Matn yoki eksport fayli afzal.
- Baholash so'zlari ("juda", "dahshatli", "oddiy") o'rniga son va chegara yozing.

### Tilni tekshirish

| Yozmang | Yozing |
|---|---|
| Hujumchi serverni egallab oldi | `deploy` akkaunti tashqi manzildan parol bilan kirgan va `sudo` ishlatgan |
| Hech narsa o'g'irlanmagan | Mavjud loglarda ma'lumot chiqishi ko'rinmadi; `www` da fayl kirish logi yo'q |
| Xodim aybdor | Akkaunt shu vaqtda ishlatilgan; kim ishlatgani aniqlanmagan |
| 100% aniq | Yuqori ishonch: ikki mustaqil manba mos |

Shaxs va niyat haqidagi gaplar ayniqsa xavfli: log akkauntni ko'rsatadi, klaviatura oldidagi odamni emas. Huquqiy baholash (qaysi modda, kim javobgar) hisobotning ishi emas, uni yurist qiladi.

## Misol: hisobotni tekshirish

> **Ta'lim maqsadida.** Parol tanlash izi bu yerda sintetik log sifatida berilgan; hisobotdagi akkaunt ma'lumoti faqat vakolat doirasida yoziladi (O'RQ-547, 10 va 19-moddalar). Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Avtomatik tekshiruv nimani ushlaydi

Laboratoriyaning `checkReport` funksiyasi shaklni tekshiradi: qamrov, zona, cheklovlar, hash, havola va so'zlar.

```soc run
const F = soc.forensics;
const sha = F.acquire(new TextEncoder().encode("auth.log nusxasi")).sha256;
const zaif = {
  evidence: [{ id: "E1" }],
  findings: [
    { statement: "Ehtimol parol tanlangan", kind: "fact" as const, evidence: ["E1"] },
    { statement: "Server shubhasiz egallangan", kind: "inference" as const, evidence: ["E2"] },
  ],
};
const yaxshi = {
  scope: "www, 2026-03-09 22:00 dan 23:00 UTC gacha", timezone: "UTC",
  limitations: ["xotira nusxasi olinmagan", "bitta hostning auth.log i"],
  evidence: [{ id: "E1", sha256: sha }],
  findings: [
    { statement: "auth.log da 22:07:23 da deploy uchun Accepted password bor", kind: "fact" as const, evidence: ["E1"] },
    { statement: "Parol tanlash muvaffaqiyatli bo'lgan", kind: "inference" as const, evidence: ["E1"], confidence: "moderate" as const, alternative: "deploy paroli boshqa yo'l bilan oshkor bo'lgan" },
  ],
};
console.log("zaif hisobot:");
for (const p of F.checkReport(zaif)) console.log(" -", p);
console.log("tuzatilgan hisobot muammolari:", F.checkReport(yaxshi).length);
```

```text
zaif hisobot:
 - qamrov (scope) yo'q
 - vaqt mintaqasi ko'rsatilmagan
 - cheklovlar yo'q
 - E1: sha256 yo'q yoki noto'g'ri
 - xulosa 1: taxmin so'zi bor, "inference" deb belgilang
 - xulosa 2: ro'yxatda yo'q dalil E2
 - xulosa 2: ishonch darajasi yo'q
 - xulosa 2: muqobil izoh ko'rib chiqilmagan
 - xulosa 2: ortiqcha qat'iy ifoda
tuzatilgan hisobot muammolari: 0
```

To'qqizta muammo bitta zaif matnda. Lekin tuzatilgan hisobot "nol muammo" degani "to'g'ri hisobot" degani emas: funksiya xulosa haqiqatligini, muqobil izoh mantiqiyligini va cheklovning yetarliligini bilmaydi. Uni yuborishdan oldingi ro'yxat deb tushuning.

### Son va dalil

```soc run
const F = soc.forensics;
const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["ssh-bruteforce"] });
const rows = day.of("linux").filter((e) => e.src === "203.0.113.20").map((e) => `${e.time} ${e.host} ${e.data.message}`);
const fp = (x: string[]) => F.acquire(new TextEncoder().encode(x.join("\n"))).sha256;
const sha = fp(rows);
console.log(`dalil E1: ${rows.length} satr, sha256 ${sha.slice(0, 16)}...`);
const son = (prefix: string) => rows.filter((r) => r.split(" ").slice(2).join(" ").startsWith(prefix)).length;
console.log(`Failed password: ${son("Failed password")}, Accepted: ${son("Accepted")}`);
const tahrir = rows.map((r) => r.replace("Accepted password", "Failed password"));
console.log(`tahrirlangan nusxa: satr ${tahrir.length}, hash mos: ${fp(tahrir) === sha}`);
```

```text
dalil E1: 141 satr, sha256 fcf523effa28798e...
Failed password: 140, Accepted: 1
tahrirlangan nusxa: satr 141, hash mos: false
```

Ssenariyda 141 ta satr ichida 140 ta `Failed password` va bitta `Accepted` bor: aynan bitta satr xulosani o'zgartiradi. Tahrirlangan nusxada satrlar soni o'sha, lekin hash mos kelmaydi. Shuning uchun dalil ro'yxatida hash, usulda esa sanash filtri turadi.

### Mashq: xulosalarni audit qilish

```soc run
type Ev = { id: string; lines: string[]; sha256: string };
type Finding = {
  id: string; statement: string; kind: "fact" | "inference"; evidence: string[];
  count?: { prefix: string; expected: number }; confidence?: string; alternative?: string;
};

function audit(findings: Finding[], evidence: Ev[]): string[] {
  // TODO: har xulosani dalilga, hash'ga, songa va so'zlarga qarab tekshiring
  return findings.filter((f) => !f.evidence.length).map((f) => `${f.id}:dalil-yoq`);
}

const hash = (lines: string[]) => soc.forensics.acquire(new TextEncoder().encode(lines.join("\n"))).sha256;
const lines = ["Failed password for deploy", "Accepted password for deploy"];
const dalil: Ev[] = [{ id: "E1", lines, sha256: hash(lines) }];
console.log(audit([{ id: "F1", statement: "deploy kirgan", kind: "fact", evidence: ["E1"] }], dalil));
```

```soc test
const base = (over: object): Finding => ({ id: "F", statement: "kirish qayd etilgan", kind: "fact", evidence: ["E1"], ...over });
const codes = (f: Finding, d = dalil) => audit([f], d).join();
check("to'g'ri fakt muammosiz", () => codes(base({ count: { prefix: "Failed", expected: 1 } })) === "");
check("yo'q dalilga havola", () => codes(base({ evidence: ["E9"] })) === "F:dalil-yoq" && codes(base({ evidence: [] })) === "F:dalil-yoq");
check("o'zgartirilgan dalil hash'i", () => codes(base({}), [{ ...dalil[0], lines: ["boshqa"] }]) === "F:hash-buzilgan");
check("son qayta sanalganda mos emas", () => codes(base({ count: { prefix: "Failed", expected: 2 } })) === "F:son-mos-emas");
check("taxmin fakt sifatida", () => codes(base({ statement: "ehtimol parol tanlangan" })) === "F:taxmin-fakt");
check("muqobilsiz inference", () => codes(base({ kind: "inference", confidence: "moderate" })) === "F:xulosa-toliq-emas" && codes(base({ kind: "inference", confidence: "low", alternative: "o'z parolini unutgan" })) === "");
```

### Manfiy natijani yozish

"Topilmadi" gapi uch xil ma'noga ega va ular alohida yoziladi: qidirildi va yo'q; qidirildi, lekin manba to'liq emas (saqlash muddati, teshik, o'chirilgan log); qidirilmadi. Birinchi holda ham so'rov, manbalar va oraliq ko'rsatiladi: "E1-E3 da 22:00-23:00 UTC oralig'ida `deploy` uchun boshqa kirish qayd etilmagan". Bu gap "boshqa kirish bo'lmagan" dan kuchsizroq va halolroq. Mijozga xabar berish qarori shu farqqa bog'liq bo'lishi mumkin, shuning uchun yurist aynan qaysi manbalar tekshirilganini ko'rishi kerak.

## Qachon qo'llamaslik kerak

**To'liq forensik shaklni har alertga qo'llash.** Benign holatga uch satr yetadi (nima ko'rildi, nima tekshirildi, qaror). Og'ir shakl kerak joyga vaqt qolsin.

**Avtomatik tekshiruvni sifat kafolati deb olish.** U bo'sh maydonni topadi, noto'g'ri fikrni emas. Boshqa odam o'qib chiqsin.

**Ortiqcha shaxsiy ma'lumot.** Hisobot tarqaladi: keraksiz login, xat matni va parol qo'shilmaydi yoki maskalanadi.

**Xavfli tafsilotlarni keng tarqatish.** Ta'sir ko'rsatkichlari va zaif joylar TLP belgisi bilan kerakli doiraga beriladi (76-darsda batafsil).

**Noma'lumni jimlik bilan yopish.** Ochiq savol yozilmasa, o'quvchi uni javob berilgan deb o'ylaydi.

## Amalda nima qilish kerak

- Hodisa boshida shablon oching va tergov davomida to'ldiring, oxirida xotiradan yozmang.
- Har topilmaga: dalil ID, joyi, vaqt (UTC), usul.
- Xulosaga: ishonch darajasi va rad etilgan yoki rad etilmagan muqobil izoh.
- Cheklovlar bo'limiga: olinmagan dalil, buzilgan yoki muddati o'tgan loglar, tekshirilmagan hostlar.
- Ikkinchi tahlilchi dalildan bir nechta sonni va xulosani qayta tekshirsin.
- Qisqacha xulosani alohida, texnik bo'lmagan tilda yozing va uni 94-darsdagi saboqlar va choralarga bog'lang.
- Yakuniy hisobot o'zgarsa, yangi versiya va o'zgarish sababini yozing.

## Xulosa

- Fakt, xulosa va noma'lum alohida yoziladi; xulosaga ishonch darajasi va muqobil izoh.
- Har da'vo dalil ID va hash'ga bog'lanadi; son qayta sanaladigan usul bilan.
- Cheklovlar hisobotning kuchsizligi emas, chegarasi.
- Auditoriya turlicha: qisqacha qaror matni va texnik ilova.
- 10-modul shu bilan yakunlanadi: dalil yig'ildi, tahlil qilindi, yozildi. Keyingi dars SOC dasturini boshqarishga, zaifliklar bilan ishlashga o'tadi.
