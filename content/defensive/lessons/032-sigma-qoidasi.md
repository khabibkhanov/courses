---
n: 32
slug: sigma-qoidasi
title: "Sigma qoidasi: logsource, detection va condition"
summary: "Sigma formatining tuzilishi: logsource, qidiruv bloklari, condition mantiqi, value modifier'lar, filter va metadata. RC4 ticket qoidasi bosqichma-bosqich toraytiriladi, modifier'lar o'quv hodisalarida solishtiriladi, keng istisno ochadigan ko'r nuqta o'lchanadi."
duration: 55
sources:
  - id: sigma-spec
    note: "Qoida tuzilishi: title, logsource, detection; map va list mantiqi, katta-kichik harf, condition operatorlari, status, level, tags; filter hujjati"
  - id: sigma-modifiers
    note: "contains, all, startswith, endswith, exists, cased, neq, re, cidr va boshqa modifier'lar ta'rifi"
  - id: sigma-rules
    note: "SigmaHQ asosiy qoida ombori: qoida turlari va konvensiyalar"
  - id: ms-event-4697
    note: "4697: tizimga servis o'rnatildi; ServiceName va ServiceFileName maydonlari"
  - id: ms-event-4769
    note: "4769 maydonlari: ServiceName, TicketEncryptionType, IpAddress; 0x17 qiymati RC4-HMAC"
quiz:
  - q: "Selection ichida `EventID: 4769` va `TicketEncryptionType: '0x17'` yozilgan. Ular qanday bog'lanadi?"
    options:
      - "OR: map ichidagi juftliklardan bittasi mos kelsa, blok rost hisoblanadi"
      - "AND: bitta map ichidagi barcha juftliklar bitta hodisada birga bajarilishi shart"
      - "Tartib bilan: avval `EventID`, keyin boshqa hodisada ikkinchi maydon tekshiriladi"
      - "Bog'lanish `condition` da `and` yoki `or` yozilmaguncha aniqlanmay turadi"
    answer: 1
    explain: "Sigma'da map ichidagi juftliklar AND, ro'yxat ichidagi qiymatlar yoki map'lar OR bilan bog'lanadi."
  - q: "`CommandLine|contains: [delete, shadows]` nimaga mos keladi?"
    options:
      - "Faqat ikkala so'z birga bo'lsa, chunki bitta maydonga berilgan ro'yxat AND bo'ladi"
      - "Faqat `delete shadows` ketma-ketligiga, so'zlar orasi ham aynan mos bo'lishi shart"
      - "Ikkalasidan biriga, lekin katta-kichik harf qoidadagidek aynan yozilgan bo'lsa"
      - "Ikkalasidan istalgan biriga, chunki qiymatlar ro'yxati standart holatda OR bilan bog'lanadi"
    answer: 3
    explain: "Ro'yxat standart holatda OR. `all` modifier'i uni AND'ga aylantiradi. Qiymatlar standartda registrga sezgir emas."
  - q: "Qoidaga `filter` qo'shildi: `ServiceName: InventarAgent` va `not`. Qanday ko'r nuqta paydo bo'ldi?"
    options:
      - "Ko'r nuqta yo'q: servis nomi aniq yozilgani uchun faqat o'sha bitta fayl chiqariladi"
      - "Qoida butunlay jim bo'ladi, chunki `not` butun `selection` natijasini inkor qiladi"
      - "Shu nomli har qanday servis, fayli qayerda bo'lsa ham, o'tib ketadi"
      - "`InventarAgent` o'rnatilgan hostlardagi boshqa barcha servislar ham ko'rinmay qoladi"
    answer: 2
    explain: "Istisno faqat nomga tayanadi. Yo'l, imzo yoki host sharti qo'shilmasa, nomni bir xil qo'ygan har qanday fayl yopiladi."
  - q: "`logsource` nima uchun kerak?"
    options:
      - "Qaysi turdagi logga qo'llanishini, konverter indeks va maydonni shunga qarab tanlaydi"
      - "Alert qaysi navbatga va qaysi jamoaga yo'naltirilishini hamda kim javobgar ekanini"
      - "Qaysi indeks va serverdan o'qishni qat'iy belgilaydi, konverter uni o'zgartira olmaydi"
      - "Qoidaga mos kelgan loglar qancha muddat saqlanishi va kimga ochiq bo'lishini"
    answer: 0
    explain: "category, product va service mantiqiy manbani tasvirlaydi. Real indeks va maydon nomlariga o'tkazish konvertatsiya sozlamasida qilinadi."
  - q: "Qoida real muhitda bir marta ham alert bermadi, lab'da esa ishlaydi. Eng ehtimolli texnik sabab qaysi?"
    options:
      - "Sigma formati `EventID` kabi sonli qiymatli shartlarni real SIEM'ga o'gira olmaydi"
      - "`condition` dagi `and` real backend'da OR ga aylanib, qidiruv bo'sh natija beradi"
      - "`level` past qo'yilgani uchun SIEM mos hodisalarni natijaga umuman chiqarmaydi"
      - "Maydon nomlari yoki logsource moslamasi o'sha muhit ma'lumotiga mos emas"
    answer: 3
    explain: "Qidirilayotgan maydon boshqacha nomlansa, shart jim yolg'on bo'ladi: xato xabari chiqmaydi. Shuning uchun maydon xaritasi haqiqiy namunada sinaladi."
  - q: "`condition: selection and not filter_machine` da `not` nimaga tegishli?"
    options:
      - "Butun `selection and filter_machine` ifodasiga, chunki `not` eng oxirida qo'llanadi"
      - "Faqat `filter_machine` blokiga, chunki `not` operatori `and` operatoridan kuchliroq bog'lanadi"
      - "Ikkala blokka alohida, ya'ni `not selection and not filter_machine` deb o'qiladi"
      - "`selection` ga, chunki `not` o'zidan oldin turgan operandga tegishli bo'ladi"
    answer: 1
    explain: "Spetsifikatsiya ustuvorligi: or, and, not, x of, qavs (eng kuchsizdan eng kuchliga)."
task:
  title: "MFA so'ralmagan tashqi kirish qoidasi"
  prompt: |
    `qoida()` funksiyasi Sigma qoidasining YAML matnini qaytaradi. `logsource: product: idp`, maydonlar: `result` (`success` yoki `failure`), `mfa` (`push-approved`, `push-denied`, `not-required`), `src` (manba IP).

    Qoida **muvaffaqiyatli** va **MFA so'ralmagan** (`not-required`) kirishda ishlasin, lekin ofis NAT manzili `198.51.100.2` dan kelgani istisno bo'lsin. Testlar muvaffaqiyatsiz urinish, push tasdiqlangan kirish, ofis kirishi va laboratoriya ssenariysini tekshiradi. Starter hamma muvaffaqiyatli kirishga ishlaydi.
  lang: ts
  starter: |
    function qoida(): string {
      return `
    title: MFA so'ralmagan tashqi kirish
    logsource:
      product: idp
    detection:
      selection:
        result: success
      condition: selection
    `; // TODO: mfa sharti va ofis istisnosi
    }

    const d = soc.day({ scenarios: ["password-spray"] });
    console.log(soc.detect.match(soc.detect.rule(qoida()), d.events).length);
  solution: |
    function qoida(): string {
      return `
    title: MFA so'ralmagan tashqi kirish
    logsource:
      product: idp
    detection:
      selection:
        result: success
        mfa: not-required
      office:
        src: '198.51.100.2'
      condition: selection and not office
    `;
    }

    const d = soc.day({ scenarios: ["password-spray"] });
    console.log(soc.detect.match(soc.detect.rule(qoida()), d.events).length);
  solutionNotes: |
    - Ikki shart bitta `selection` map'ida, demak AND.
    - Istisno alohida blok va `not`: uni o'qiydigan odam nima chiqarilganini ko'radi.
    - `src` ni IP bo'yicha istisno qilish ofis ichidagi buzilgan hostni ko'rmaydi; bu ko'r nuqta qoida hujjatiga yoziladi.
    - Maydon nomlari laboratoriya taksonomiyasi; real IdP'da boshqacha.
  checklist:
    - "faqat success va not-required birga"
    - "ofis NAT'i alohida filtr blokida"
    - "push tasdiqlangan kirish alert bermaydi"
    - "ssenariydagi ikki kirish topiladi"
---

## Muammo

Avtopark SOC bir SIEM'dan boshqasiga o'tyapti. 90 ta saqlangan qidiruv eski tizim tilida yozilgan: qaysi biri nimani aniqlashi, qaysi logga tayanishi va nega bitta istisno qo'shilgani hech qayerda yozilmagan. Ko'chirish uch haftaga cho'zildi va yarmi noto'g'ri ko'chdi.

Ikkinchi holat: tahlilchi hamkor jamoadan "mana bizning qoidamiz" deb so'rov matni oladi. U boshqa maydon nomlarini ishlatadi va sizda ishlamaydi. Xato xabari ham yo'q: so'rov shunchaki bo'sh natija qaytaradi.

Kerak narsa - aniqlash g'oyasini vosita tilidan ajratib yozadigan format. **Sigma** shu vazifani bajaradi: YAML hujjat, uni konverter SIEM so'roviga aylantiradi.

## Asosiy g'oya

### Tuzilma

Sigma spetsifikatsiyasining so'nggi relizi v2.1.0 (2025-08-02). Qoidada faqat uch qism majburiy: `title`, `logsource` va `detection`. Qolganlari (`id`, `status`, `description`, `author`, `date`, `modified`, `falsepositives`, `level`, `tags`, `fields`) ixtiyoriy, lekin jamoa ularni talab qiladi.

```yaml
title: RC4 bilan servis ticket so'rovi
id: 2f1c8a4e-6c1b-4b3a-9a64-1d2e7c0b5f10
status: experimental
description: Servis akkaunti uchun RC4 shifrli Kerberos ticket so'ralgan
author: Avtopark SOC
date: 2026-12-22
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4769
    TicketEncryptionType: '0x17'
  filter_machine:
    ServiceName|endswith: '$'
  condition: selection and not filter_machine
falsepositives:
  - RC4'ga bog'liq eski ilova
level: medium
tags:
  - attack.t1558.003
```

### logsource

`logsource` qoida **qaysi turdagi** ma'lumot ustida yozilganini aytadi. `category` mantiqiy guruh (`process_creation`, `firewall`, `webserver`), `product` mahsulot yoki platforma (`windows`, `linux`), `service` aniqroq qism (`security`, `sshd`). Ular birga yoki alohida ishlatiladi. Qiymat vosita indeksiga moslamada o'giriladi: bir tashkilotda `product: windows` bir indeks, boshqasida boshqa.

Maydon nomlari ham taksonomiyaga bog'liq. Masalan `process_creation` toifasida standart taksonomiya Sysmon maydon nomlarini (`Image`, `CommandLine`, `ParentImage`) oladi. Windows Security `4688` boshqa nomlar beradi, shuning uchun moslama ularni almashtiradi.

### detection va condition

`detection` ichida ixtiyoriy nomli qidiruv bloklari va bitta `condition` bor. Qoidalar:

- **Map** ichidagi `maydon: qiymat` juftliklari AND.
- **Ro'yxat** ichidagi qiymatlar yoki map'lar OR.
- Qiymatlar standartda katta-kichik harfga sezgir emas. `re` (regex) esa sezgir.
- `*` va `?` wildcard sifatida ishlaydi.
- Bo'sh qiymat `''`, yo'qlik `null`; `null` ro'yxatga aralashtirilmaydi.

`condition` `and`, `or`, `not`, qavs va `1 of selection*`, `all of filter*` kabi shablonlarni qo'llaydi. Ustuvorlik eng kuchsizidan: `or`, `and`, `not`, `x of`, qavs. `all of them` ni spetsifikatsiya tavsiya qilmaydi: keyin qo'shiladigan filtrni ajratib bo'lmaydi.

## Chuqurroq: modifier'lar va filtr

Maydon nomidan keyin `|` bilan modifier yoziladi:

| Modifier | Ta'siri |
|---|---|
| `contains`, `startswith`, `endswith` | Qiymat ichida, boshida, oxirida |
| `all` | Ro'yxatni OR'dan AND'ga o'tkazadi (bitta qiymatga ishlatilmaydi) |
| `cidr` | IP tarmoq oralig'i |
| `re` | Regex (PCRE'ning cheklangan qismi) |
| `gt`, `gte`, `lt`, `lte` | Sonli taqqoslash |
| `exists` | Maydon borligini tekshiradi |
| `cased` | Katta-kichik harfni hisobga oladi |
| `neq` | Berilgan qiymatlardan farqli |

`windash`, `base64offset`, `utf16le` kabi modifier'lar ham bor; ular buyruq satridagi yozilish farqlarini qamrab oladi (56-dars).

### Filtr ikki xil joyda

Istisnoni qoida ichida (`filter_...` blok va `not`) yoki alohida **Sigma filter** hujjatida yozish mumkin. Alohida filtr bir necha qoidaga bir xil muhit sozlamasini qo'yish uchun: `filter.rules` qoidalarni nomlaydi, `selection` va `condition` nimani qoldirishni aytadi. Laboratoriyada filtr qoidaga AND bo'lib qo'shiladi, shuning uchun chiqarib tashlash `condition: not selection` deb yoziladi. Spetsifikatsiya misolida esa `condition: selection` ko'rsatilgan va ma'nosi noaniq qolishi mumkin: ishlatadigan konverteringiz filtrni qanday o'qishini sinovda tekshiring.

### Metadata kim uchun

Metadata qoida mantiqiga ta'sir qilmaydi, lekin uch oydan keyin qoidani tushunish shunga bog'liq. `description` qanday xatti-harakat va nega muhimligini yozadi. `falsepositives` tahlilchiga birinchi tekshiriladigan narsani beradi: "RC4'ga bog'liq eski ilova" degan qator javob beruvchini akkaunt egasi va ilova ro'yxatiga yo'naltiradi. `fields` alertda ko'rsatilishi foydali maydonlarni sanaydi. `references` qoida qaysi hujjat yoki tergovdan chiqqanini saqlaydi. "Noma'lum" deb yozilgan `falsepositives` esa odatda qoida kundalik ma'lumotda sinalmaganini bildiradi.

Fayl nomiga ham spetsifikatsiya tavsiya beradi: kichik harf, raqam va pastki chiziq, `.yml` kengaytmasi, 10-70 belgi. Bu mayda narsa, ammo omborda yuzlab qoida bo'lganda qidiruv va ko'rib chiqishni osonlashtiradi.

### level va tags

`level` besh qiymatli: `informational`, `low`, `medium`, `high`, `critical`. Spetsifikatsiya `high` va `critical` alertlar darhol ko'rib chiqilishini kutadi, `critical` esa deyarli aniq hodisa uchun. Teg `attack.t1558.003` kabi nom maydoni bilan yoziladi (5-dars).

### Logsource va hodisa turi

SigmaHQ taksonomiyasida umumiy toifalar aniq manbaga shunday bog'lanadi:

| logsource | Odatiy manba |
|---|---|
| `category: process_creation`, `product: windows` | Sysmon Event ID 1 |
| `category: file_event`, `product: windows` | Sysmon Event ID 11 |
| `category: registry_set`, `product: windows` | Sysmon Event ID 13 |
| `category: webserver` | Web server access log |
| `category: firewall`, `category: proxy` | Tarmoq qurilmasi loglari |

Laboratoriya ham shu moslikka amal qiladi, lekin u soddalashtirilgan: Linux uchun `process_creation` auditd'ga o'giriladi. Sizning muhitingizda `process_creation` manbasi EDR bo'lishi mumkin va maydon nomlari butunlay boshqa. Bunday holatda qoida matni o'zgarmaydi, moslama o'zgaradi.

### Jim xato: maydon topilmasa

Sigma qidiruvida mavjud bo'lmagan maydon xato bermaydi, shunchaki mos kelmaydi. `TicketEncryptionType` o'rniga parser `ticket_encryption` deb saqlagan bo'lsa, qoida hech qachon alert chiqarmaydi va hamma xotirjam bo'ladi. Buni topishning ikki usuli bor. Birinchisi: qoidaga mos kelishi shart bo'lgan haqiqiy namunani saqlash va har o'zgarishdan keyin uni o'tkazish. Ikkinchisi: qoida ishlatadigan har maydonning manbada necha foiz hodisada to'ldirilganini vaqti-vaqti bilan sanash. Maydon to'ldirilishi keskin tushsa, muammo qoidada emas, yig'ish yo'lida (23 va 30-darslar).

### Qoidani o'qish tartibi

Begona qoidani olganda shu tartibda o'qing: `logsource` (bizda shu ma'lumot bormi), keyin `condition` (mantiq skeleti), keyin har blok va undagi modifier'lar, so'ng `falsepositives` va filtrlar, oxirida `level`. `condition` `selection and not 1 of filter*` bo'lsa, har filtr blokini alohida savol bilan tekshiring: u nimani yashiradi va shu yashirilgan narsa hujumchi qo'lidami. Nom, foydalanuvchi satri va fayl yo'li kabi qiymatlar ko'pincha boshqarilishi mumkin, shuning uchun faqat ularga tayangan istisno zaif.

### Nima yo'q

Bitta Sigma qoidasi bitta hodisani baholaydi. "O'n marta takrorlandi" yoki "xatodan keyin muvaffaqiyat" uchun correlation qoidasi kerak (33-dars).

## Misol: qoidani toraytirish

> **Ta'lim maqsadida.** Kerberoasting, shubhali PowerShell va servis o'rnatish izlari bu yerda faqat sintetik Windows loglari. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Bir shartdan ikkinchisiga

`4769` - Kerberos servis ticket'i so'ralganini bildiruvchi Windows hodisasi. Oddiy kunda ular ko'p. `TicketEncryptionType` qiymati `0x17` esa RC4-HMAC.

```soc run
const day = soc.day({ scenarios: ["kerberoasting"] });
const rule = (det: string) => soc.detect.rule(`title: k\nlogsource:\n  product: windows\n  service: security\ndetection:\n${det}`);
const bosqich = [
  ["faqat EventID", "  selection:\n    EventID: 4769\n  condition: selection"],
  ["+ RC4", "  selection:\n    EventID: 4769\n    TicketEncryptionType: '0x17'\n  condition: selection"],
];
for (const [nom, det] of bosqich) {
  const topildi = soc.detect.match(rule(det), day.events);
  const s = day.score(topildi);
  console.log(`${nom}: ${topildi.length} mos, haqiqiy ${s.tp}, yolg'on ${s.fp}, precision ${s.precision}, recall ${s.recall}`);
}
```

```text
faqat EventID: 96 mos, haqiqiy 6, yolg'on 90, precision 0.063, recall 1
+ RC4: 6 mos, haqiqiy 6, yolg'on 0, precision 1, recall 1
```

Bitta shart qo'shilishi bilan yolg'on moslik yo'qoldi va hech bir haqiqiy hodisa o'tib ketmadi. Bu natija modelniki: generatorda oddiy ticket'larning hammasi AES. Real domenda eski ilova yoki sozlanmagan akkaunt RC4 so'rashi mumkin, shuning uchun `falsepositives` bo'limi yoziladi va qoida avval kuzatuv rejimida o'tadi. Teskari ko'r nuqta ham bor: so'rov AES bilan bo'lsa, bu qoida ko'rmaydi. Buni ticket sonini sanaydigan correlation va servis akkauntlarini mustahkamlash (63-dars) yopadi.

### Modifier'larni solishtirish

To'rtta o'quv jarayon hodisasi va uch variant shart. Qidirilayotgan narsa yashirin oynada ishga tushgan PowerShell (laboratoriya ssenariysidagi phishing izi, buyruq tanasi olib tashlangan).

```soc run
const t = soc.time.parse("2026-03-03T10:00:00Z");
const PS = "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe";
const proc = (image: string, cmd: string) => soc.make.proc(t, "ws-102", "b.aliyev", "C:\\Windows\\explorer.exe", image, cmd, soc.rng(1));
const hodisalar = [
  proc(PS, "powershell.exe -NoProfile -WindowStyle Hidden [namuna]"),
  proc(PS, "POWERSHELL.EXE -noprofile -windowstyle hidden [namuna]"),
  proc(PS, "powershell.exe -NoProfile -File C:\\it\\inventory.ps1"),
  proc("C:\\Tools\\hisobot.exe", "hisobot.exe --title NoProfile-Hidden"),
];
const variant = [
  ["contains (OR)", "    CommandLine|contains: [NoProfile, Hidden]"],
  ["contains|all (AND)", "    CommandLine|contains|all: [NoProfile, Hidden]"],
  ["+ Image|endswith", "    Image|endswith: '\\powershell.exe'\n    CommandLine|contains|all: [NoProfile, Hidden]"],
];
for (const [nom, sel] of variant) {
  const r = soc.detect.rule(`title: m\nlogsource:\n  product: windows\n  category: process_creation\ndetection:\n  selection:\n${sel}\n  condition: selection`);
  console.log(`${nom.padEnd(20)} ${hodisalar.map((e) => (soc.detect.test(r, [{ name: "n", kind: "positive", events: [e] }]).results[0].alerts ? "ha  " : "yo'q")).join(" | ")}`);
}
```

```text
contains (OR)        ha   | ha   | ha   | ha  
contains|all (AND)   ha   | ha   | yo'q | ha  
+ Image|endswith     ha   | ha   | yo'q | yo'q
```

Uchinchi hodisa IT inventar skripti: birinchi variant uni ham belgilaydi. To'rtinchisi boshqa dasturning tasodifiy mos so'zlari. Ikkinchi hodisada harflar boshqacha: standart moslik registrga sezgir bo'lmagani uchun u ushlandi. `Image` sharti to'rtinchisini chiqaradi, lekin nomi o'zgartirilgan nusxani ham ko'rmaydi; bu ko'r nuqta fayl hash'i yoki imzo tekshiruvi bilan yopiladi (57-dars). Uchta variantdan hech biri argumentning qisqartirilgan yozilishini qamramaydi, shuning uchun buyruq satri qoidasi yagona himoya bo'lmaydi: ota-bola process juftligi qoidasi bilan birga ishlatiladi (53 va 56-darslar).

### Keng istisno

```soc run
const t = soc.time.parse("2026-03-03T10:00:00Z");
const servis = (nom: string, yol: string) => soc.make.win(t, "fs01", 4697, { ServiceName: nom, ServiceFileName: yol }, "a.karimov");
const qoida = (filtr: string) => soc.detect.rule(`
title: Temp papkasidan servis
name: temp_service
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4697
    ServiceFileName|contains: '\\Temp\\'
  condition: selection
---
title: Inventar agenti istisnosi
logsource:
  product: windows
  service: security
filter:
  rules: [temp_service]
  selection:
${filtr}
  condition: not selection
`);
const hodisalar = [
  servis("WinHelpSvc", "C:\\Windows\\Temp\\whsvc.exe"),
  servis("InventarAgent", "C:\\Windows\\Temp\\inventar.exe"),
  servis("InventarAgent", "C:\\Windows\\Temp\\boshqa.exe"),
];
for (const [nom, filtr] of [["faqat nom", "    ServiceName: InventarAgent"], ["nom va yo'l", "    ServiceName: InventarAgent\n    ServiceFileName|endswith: '\\Temp\\inventar.exe'"]]) {
  const r = qoida(filtr);
  console.log(`${nom.padEnd(12)} ${hodisalar.map((e) => (soc.detect.test(r, [{ name: "n", kind: "positive", events: [e] }]).results[0].alerts ? "alert" : "jim")).join(" | ")}`);
}
```

```text
faqat nom    alert | jim | jim
nom va yo'l  alert | jim | alert
```

Birinchi istisno uchinchi hodisani ham yopib qo'ydi: nom bir xil, fayl boshqa. Ikkinchisi ikki maydonni birga talab qiladi va faqat ma'lum holatni chiqaradi. `4697` ("tizimga servis o'rnatildi") uchun audit yoqilgan bo'lishi kerak (14-dars).

### Mashq: tashqi kirish qoidasi

```soc run
function qoida(): string {
  return `
title: MFA so'ralmagan tashqi kirish
logsource:
  product: idp
detection:
  selection:
    result: success
  condition: selection
`; // TODO: mfa sharti va ofis istisnosi
}

const d = soc.day({ scenarios: ["password-spray"] });
console.log(soc.detect.match(soc.detect.rule(qoida()), d.events).length);
```

```soc test
const t = soc.time.parse("2026-03-03T10:00:00Z");
const kirish = (src: string, result: "success" | "failure", mfa: string) => soc.make.idp(t, "b.aliyev", src, "vpn", result, { mfa });
const soni = (e: ReturnType<typeof kirish>) => soc.detect.test(soc.detect.rule(qoida()), [{ name: "n", kind: "positive", events: [e] }]).results[0].alerts;
check("tashqaridan MFA'siz kirish topiladi", () => soni(kirish("203.0.113.77", "success", "not-required")) === 1);
check("ofis NAT'idan kirish istisno", () => soni(kirish("198.51.100.2", "success", "not-required")) === 0);
check("push tasdiqlangan kirish alert emas", () => soni(kirish("203.0.113.77", "success", "push-approved")) === 0);
check("muvaffaqiyatsiz urinish alert emas", () => soni(kirish("203.0.113.77", "failure", "not-required")) === 0);
check("ssenariyda ikki haqiqiy kirish topiladi", () => {
  const d = soc.day({ scenarios: ["password-spray"] });
  const m = soc.detect.match(soc.detect.rule(qoida()), d.events);
  return m.length === 2 && m.every((e) => d.malicious(e));
});
```

## Qachon qo'llamaslik kerak

- **Konvertatsiyani sinovsiz ishonish.** Sigma vositalar orasida ko'chadi, lekin hamma backend hamma modifier va correlation'ni qo'llamaydi. Natija so'rovni o'qing va namunada sinang.
- **Ko'chirib olingan qoidani o'zgarishsiz yoqish.** SigmaHQ omborida minglab qoida bor; ularning logsource va maydonlari sizda bo'lmasligi, shovqin darajasi esa boshqacha bo'lishi mumkin.
- **Sigma'ga sig'maydigan mantiqni majburlash.** Statistik baseline, ko'p manbali boyitish yoki graf tahlili SIEM tilida yoki alohida kodda osonroq.
- **Keng istisno.** `user: admin*` kabi filtr butun sinfni ko'rinmas qiladi.

## Amalda nima qilish kerak

- Har qoidaga `id` (UUIDv4), `status`, `falsepositives`, `level` va ATT&CK tegini talab qiling.
- Maydon nomlarini qoidani yozishdan oldin haqiqiy hodisada tekshiring.
- Istisnoni kamida ikki maydonga bog'lang va nega qo'shilganini yozing (36-dars).
- Konvertatsiya moslamasini (field mapping) qoida bilan bir omborda, versiya nazoratida saqlang.
- Yangi qoidani `experimental` holatda boshlang va ijobiy, salbiy namuna bilan sinang.

Ko'chirish loyihasida tartib shunday bo'lsin: avval eng muhim o'nta qidiruvni Sigma'ga yozing, har biriga bitta ijobiy namuna qo'shing, keyin konverter natijasini eski tizim natijasi bilan bir xil ma'lumotda solishtiring. Farq chiqqan joy odatda maydon nomi, registr yoki vaqt filtri bo'ladi. Qolgan qidiruvlarning bir qismi shu jarayonda keraksiz bo'lib chiqadi: hech kim natijasini o'qimayotgan qidiruvni ko'chirmang, o'chirish sababini yozing (31-dars).

## Xulosa

- Sigma aniqlash g'oyasini vosita tilidan ajratadi: `logsource`, `detection`, `condition`.
- Map - AND, ro'yxat - OR, `all` - AND; qiymatlar standartda registrga sezgir emas.
- Filtr qoidani toraytiradi va ko'r nuqta ochadi: toraytirilgan shartni sinang.
- Konvertatsiya va maydon moslamasi qoidaning bir qismi; jim bo'sh natija xato bermaydi.
- Takrorlanish va tartib uchun correlation kerak.
