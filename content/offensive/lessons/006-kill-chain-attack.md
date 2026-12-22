---
n: 6
slug: kill-chain-attack
title: "Kill chain va MITRE ATT&CK: taktika, texnika va protsedura"
summary: "Hujumni tasvirlashning ikki tili: Lockheed Martin'ning yetti bosqichli intrusion kill chain modeli va MITRE ATT&CK (v20.1, Enterprise, 15 taktika). Taktika, texnika, sub-technique va protsedura farqi, bitta texnikaning bir nechta taktikaga tegishliligi, eskirgan id'lar, qamrov xaritasini to'g'ri o'qish. Laboratoriyada ramziy emulyatsiya telemetriyasi asosida har protsedura detected, logged yoki missed deb baholanadi."
duration: 55
sources:
  - id: kill-chain
    note: "Yetti bosqich, himoya choralari matritsasi (detect, deny, disrupt, degrade, deceive, destroy) va bitta chora zanjirni uzishi haqidagi g'oya"
  - id: attack
    note: "FAQ: taktika, texnika, sub-technique va protsedura ta'riflari; taktikalar tartiblanmagan; Kill Chain bilan bir-birini to'ldiradi"
  - id: attack-enterprise
    note: "Enterprise matritsasi; texnika sahifalaridagi Mitigations va Detection Strategy bo'limlari"
  - id: attack-tactics
    note: "v20.1: 15 ta Enterprise taktikasi, jumladan Stealth (TA0005) va Defense Impairment (TA0112)"
quiz:
  - q: "Hisobotda \"hujumchi bir nechta akkauntga bitta keng tarqalgan parolni sinadi\" deb yozilgan. ATT&CK tilida bu qaysi daraja: taktika, texnika yoki protsedura?"
    options:
      - "Taktika: bitta parolni ko'p akkauntga sinash hujumchining pirovard maqsadini bildiradi"
      - "Kill chain bosqichi: ATT&CK'da bunday parol hujumiga mos keladigan yozuv mavjud emas"
      - "Sub-technique (T1110.003) tavsifi; aniq vosita, akkauntlar va vaqt esa protsedura bo'ladi"
      - "Mitigation: hujum keng tarqalgan parolga tayangani uchun bu parol siyosatiga tegishli band"
    answer: 2
    explain: "Taktika (Credential Access) maqsad, ya'ni nima uchun. Texnika va sub-technique usul, ya'ni qanday. Protsedura shu usulning aniq bajarilishi: kim, qaysi vosita, qaysi akkauntlar, qaysi oraliqda. Mitigation esa himoya chorasi, hujumchi xatti-harakati emas."
  - q: "Qamrov xaritasida T1078 Valid Accounts faqat Initial Access ustuniga qo'yilgan. Bu nima uchun noto'liq?"
    options:
      - "T1078 v20.1 da to'rt taktikaga bog'langan, Initial Access ulardan biri"
      - "T1078 faqat sub-technique'lari orqali yozilishi kerak, asosiy id ishlatilmaydi"
      - "T1078 aslida Kill Chain bosqichi, shuning uchun ATT&CK ustuniga qo'yilmaydi"
      - "T1078 bekor qilingan eski id, uni xaritada yangi texnikaga almashtirish kerak"
    answer: 0
    explain: "Bitta texnika turli maqsadlarga xizmat qiladi: o'g'irlangan hisob bilan kirish, qolib ketish, yuqori huquq olish va oddiy foydalanuvchi kabi ko'rinish. Aniqlash qoidasi birinchi kirishni qamrasa, qolgan uch holatni qamrashi shart emas."
  - q: "SOC rahbari \"matritsada 80 foiz katak yashil, demak himoyamiz 80 foiz\" deydi. Eng to'g'ri javob qaysi?"
    options:
      - "To'g'ri: ATT&CK barcha hujumlarning to'liq ro'yxati, katak ulushi himoya ulushidir"
      - "Noto'g'ri: himoya foizi kataklar bo'yicha emas, qamralgan taktikalar soni bo'yicha hisoblanadi"
      - "Yashil katak faqat bitta protseduraga qoida borligini ko'rsatishi mumkin"
      - "To'g'ri, agar yashil kataklarda kamida bitta aniqlash qoidasi bo'lsa"
    answer: 2
    explain: "Texnika ko'p protsedurani o'z ichiga oladi. Qoida bittasini ko'rsa, qolganini ko'rishi noma'lum. Manba yig'ilmasa, yozilgan qoida ham hech qachon ishlamaydi. ATT&CK ochiq hisobotlarga tayanadi va to'liq ekanini da'vo qilmaydi."
  - q: "Laboratoriyada T1071.004 `missed`, DNS logi yig'ilgach `logged` bo'ldi. Keyingi ish nima?"
    options:
      - "Hech narsa: hodisa logga tushgan, demak texnika aniqlandi"
      - "Aniqlash qoidasi yozib, uni emulyatsiya bilan qayta sinash"
      - "DNS logini o'chirish, chunki u hali hech qanday alert bermadi"
      - "Texnikani matritsadan olib tashlash, chunki u endi qamralgan"
    answer: 1
    explain: "`logged` dalil bor, lekin hech kim xabar olmaydi degani. Qoida yozilib, o'sha protsedura qayta bajarilgach `detected` bo'lishi kerak. Qoidani sinamasdan yashil deb belgilash qog'ozdagi qamrov."
  - q: "Eski hisobotda `T1562.001` turibdi. Laboratoriya v20.1 ga nima deydi va siz nima qilasiz?"
    options:
      - "Id xato yozilgan deydi: eski hisobotni yaroqsiz deb topib, texnikani xaritadan chiqarasiz"
      - "Id o'zgarmagan deydi: ATT&CK id'lari doimiy, shuning uchun yangi hisobotda ham uni yozasiz"
      - "T1562.001 endi Privilege Escalation ostida deydi: uni o'sha ustunga ko'chirib qo'yasiz"
      - "Id bekor qilinib T1685 ga o'tgan: yangi hisobotda T1685 va versiyani yozasiz"
    answer: 3
    explain: "ATT&CK versiyalari orasida texnikalar bekor qilinadi va ko'chiriladi. Shuning uchun har xaritada versiya yozilishi shart, aks holda ikki hisobotdagi qamrovni solishtirib bo'lmaydi."
  - q: "Kill chain modelining himoyachi uchun asosiy fikri qaysi?"
    options:
      - "Bitta samarali chora ham zanjirni uzib, hujumni to'xtatishi mumkin"
      - "Himoya asosan Exploitation bosqichida foyda beradi, qolgani kuzatuv xolos"
      - "Har bir hujum yetti bosqichni aynan shu tartibda va to'liq takrorlaydi"
      - "Reconnaissance to'xtatilmasa, keyingi bosqichlardagi choralar ma'nosiz"
    answer: 0
    explain: "Hutchins va hammualliflar zanjirni uzish imkoniyati har bosqichda borligini ta'kidlaydi. Ammo model malware yetkazishga asoslangan: o'g'irlangan parol yoki cloud kaliti bilan kirishda ba'zi bosqichlar umuman bo'lmaydi."
task:
  title: "Protsedurani baholash: detected, logged yoki missed"
  prompt: |
    `summarize(items, collected)` funksiyasini yozing. `items` - emulyatsiya qilingan protseduralar: `technique`, `source` (qaysi log manbasida iz qoladi), `hasRule` (qoida bormi), `fired` (qoida shu hodisada ishlaganmi). `collected` - SIEM yig'adigan manbalar ro'yxati.

    Har protsedura uchun:

    1. `source` `collected` ichida bo'lmasa: `missed` (qoida bo'lsa ham).
    2. Manba yig'ilsa, `hasRule` va `fired` ikkalasi true bo'lsa: `detected`.
    3. Aks holda: `logged`.

    Natija: `{ detected: string[], logged: string[], missed: string[] }`, har ro'yxat texnika id'si bo'yicha saralangan. Starter manbani tekshirmaydi.
  lang: ts
  starter: |
    type Item = { technique: string; source: string; hasRule: boolean; fired: boolean };

    function summarize(items: Item[], collected: string[]) {
      const out = { detected: [] as string[], logged: [] as string[], missed: [] as string[] };
      for (const i of items) {
        // TODO: avval manba yig'iladimi, keyin qoida ishladimi
        if (i.hasRule) out.detected.push(i.technique);
        else out.logged.push(i.technique);
      }
      return out;
    }

    console.log(summarize([{ technique: "T1071.004", source: "dns", hasRule: false, fired: false }], ["dc"]));
  solution: |
    type Item = { technique: string; source: string; hasRule: boolean; fired: boolean };

    function summarize(items: Item[], collected: string[]) {
      const out = { detected: [] as string[], logged: [] as string[], missed: [] as string[] };
      for (const i of items) {
        if (!collected.includes(i.source)) out.missed.push(i.technique);
        else if (i.hasRule && i.fired) out.detected.push(i.technique);
        else out.logged.push(i.technique);
      }
      out.detected.sort();
      out.logged.sort();
      out.missed.sort();
      return out;
    }

    console.log(summarize([{ technique: "T1071.004", source: "dns", hasRule: false, fired: false }], ["dc"]));
  solutionNotes: |
    - Manba tekshiruvi birinchi: yig'ilmagan log ustidagi qoida hech qachon ishlamaydi.
    - `hasRule` yetarli emas: qoida bor, lekin ishlamagan bo'lsa natija `logged`. Aynan shu holat qog'ozdagi qamrovni ochadi.
    - Saralash hisobotlarni ikki o'tkazish orasida solishtirishni osonlashtiradi.
  checklist:
    - "yig'ilmaydigan manba har doim missed"
    - "detected uchun hasRule va fired ikkalasi shart"
    - "har ro'yxat saralangan"
    - "bo'sh kirish uchta bo'sh ro'yxat beradi"
---

## Muammo

Avtopark MChJ xavfsizlik bo'limi engagement oxirida shunday savol beradi: "Siz parol sinadingiz, cloud resurslarini sanadingiz. Biz shulardan qaysi birini ko'rdik va yana nimalarni ko'rmaymiz?" Pentester "tizimga kirish mumkin edi, VPN zaif edi" deb javob bersa, SOC bundan ish chiqara olmaydi: qaysi log, qaysi qoida, qaysi bo'shliq haqida gap ketayotgani noma'lum. Keyingi yili boshqa provayder keladi, boshqacha so'zlar bilan yozadi va ikki hisobotni solishtirib bo'lmaydi.

Teskari xato ham uchraydi. Rahbariyatga rang-barang matritsa ko'rsatiladi: "katakchalarning ko'pi yashil". Ichini ochsangiz, yashil katak "bu nom bilan qoida yozilgan" degani, qoida hech qachon sinalmagan, unga kerakli log esa umuman yig'ilmaydi. 5-darsda tahdid modeli orqali qaysi hujumchini taqlid qilishni tanladik. Endi uning harakatlarini hamma bir xil tushunadigan tilda yozish va natijani halol o'lchash kerak.

## Asosiy g'oya

### Ikki model, ikki vazifa

**Intrusion kill chain** - Lockheed Martin mutaxassislari (Hutchins, Cloppert, Amin) 2011-yilda taklif qilgan model. Hujum ketma-ket bosqichlardan iborat deb qaraladi:

| N | Bosqich | Mazmuni |
|---|---|---|
| 1 | Reconnaissance | Nishon tanlash va ma'lumot yig'ish |
| 2 | Weaponization | Yetkaziladigan vositani tayyorlash |
| 3 | Delivery | Vositani nishonga yetkazish (pochta, sayt, tashuvchi) |
| 4 | Exploitation | Zaiflik yoki foydalanuvchi xatosi orqali ishga tushish |
| 5 | Installation | Tizimda o'rnashib qolish |
| 6 | Command and Control | Tashqaridan boshqaruv kanali |
| 7 | Actions on Objectives | Asosiy maqsad: ma'lumot olib chiqish, zarar, keyingi siljish |

Modelning himoyachi uchun qiymati: hujumchi maqsadga yetishi uchun zanjirni davom ettirishi kerak, himoyachiga esa har bosqichda uni uzish imkoniyati bor. Maqolada har bosqichga qarshi choralar olti turga ajratiladi: detect, deny, disrupt, degrade, deceive, destroy. Masalan Exploitation bosqichida patch `deny`, host'dagi aniqlash vositasi esa `detect` beradi. Pentest hisobotida "destroy" kabi harbiy toifalar kerak bo'lmaydi, lekin "bu bosqichda bizda faqat detect bor, deny yo'q" degan jumla juda foydali.

**MITRE ATT&CK** - real hujumlar haqidagi ochiq hisobotlarga asoslangan xatti-harakatlar bilim bazasi. Kursda Enterprise matritsasining v20.1 versiyasi ishlatiladi. ATT&CK kill chain'dan batafsilroq: u "hujum qaysi bosqichda" emas, "hujumchi aynan nima qildi" degan savolga javob beradi. MITRE FAQ ikkalasini bir-birini to'ldiruvchi deb ataydi: kill chain tartiblangan yuqori darajali maqsadlar, ATT&CK taktikalari esa tartiblanmagan va bitta hujumda hammasi uchramasligi ham mumkin.

### Taktika, texnika, protsedura

- **Taktika** - nima uchun: hujumchining shu paytdagi maqsadi (masalan Credential Access). Id `TA` bilan boshlanadi.
- **Texnika** - qanday: maqsadga erishish usuli (T1110 Brute Force).
- **Sub-technique** - usulning aniqroq ko'rinishi (T1110.003 Password Spraying: ko'p akkauntga oz sonli parol).
- **Protsedura** - aniq bajarilish: qaysi guruh yoki tester, qaysi vosita, qaysi nishon, qanday tartib va tezlikda.

Bu daraja farqi amaliy. "Biz T1110.003 ni aniqlaymiz" degan gap to'liq emas: bitta protsedura bir daqiqada yuzta akkauntni sinaydi, boshqasi soatiga bittadan. Threshold qoidasi birinchisini ko'radi, ikkinchisini ko'rmasligi mumkin. Shuning uchun hisobotda texnika id'si bilan birga protsedura ham yoziladi.

## Chuqurroq: 15 taktika, versiyalar va qamrov

### Enterprise taktikalari (v20.1)

| Id | Taktika | Qisqacha savol |
|---|---|---|
| TA0043 | Reconnaissance | Nishon haqida nimani biladi? |
| TA0042 | Resource Development | Qanday resurs tayyorlaydi? |
| TA0001 | Initial Access | Ichkariga qanday kiradi? |
| TA0002 | Execution | Kodni qanday ishga tushiradi? |
| TA0003 | Persistence | Qanday qolib ketadi? |
| TA0004 | Privilege Escalation | Huquqni qanday oshiradi? |
| TA0005 | Stealth | Qanday ko'rinmay harakat qiladi? |
| TA0112 | Defense Impairment | Himoya vositalarini qanday zaiflashtiradi? |
| TA0006 | Credential Access | Hisob ma'lumotini qanday oladi? |
| TA0007 | Discovery | Muhitni qanday o'rganadi? |
| TA0008 | Lateral Movement | Boshqa tizimga qanday o'tadi? |
| TA0009 | Collection | Qaysi ma'lumotni yig'adi? |
| TA0011 | Command and Control | Qanday boshqaradi? |
| TA0010 | Exfiltration | Qanday olib chiqadi? |
| TA0040 | Impact | Qanday zarar yetkazadi? |

v20.1 da taktikalar soni 15 ta. Eski materiallarda 14 ta ko'rsatiladi va "Defense Evasion" nomi uchraydi: hozir TA0005 Stealth deb ataladi, himoyani buzish esa alohida TA0112 Defense Impairment taktikasida. Kurs bu taktikalarni aniqlash va himoya nuqtai nazaridan o'rganadi, bajarish yo'riqnomasini bermaydi.

### Kill chain va ATT&CK orasidagi moslik

Ikki modelning rasmiy birma-bir xaritasi yo'q. Laboratoriyadagi `killChain()` jadvali kursning o'z modeli: u suhbatda yo'nalish olish uchun, standart sifatida emas. Ko'p taktika oxirgi bosqichga tushadi, chunki kill chain kirishgacha bo'lgan qismni batafsil, kirgandan keyingi ishlarni esa bitta bosqich qilib ko'rsatadi. Model malware yetkazishga mo'ljallangan: o'g'irlangan parol bilan VPN'ga kirishda Weaponization va Installation bo'lmasligi mumkin.

### Texnika sahifasida nima bor

ATT&CK texnika sahifasida tavsifdan tashqari **Procedure Examples** (hisobotlarda qayd etilgan real qo'llanishlar), **Mitigations** (`M` bilan boshlanadigan id'lar, masalan T1110.003 uchun M1027 Password Policies va M1032 Multi-factor Authentication) va **Detection Strategy** bo'limlari bor. Tavsiya yozayotganda shu uch bo'limdan boshlash mumkin, lekin ularni mijoz muhitiga moslash pentesterning ishi.

### Versiya va eskirgan id'lar

ATT&CK yiliga ikki marta yangilanadi. Texnikalar qo'shiladi, birlashtiriladi, bekor qilinadi. Shuning uchun har xarita uchun versiya yoziladi. Aks holda o'tgan yilgi "qamrov 40 ta" bilan bu yilgi "qamrov 38 ta" ni solishtirib bo'lmaydi: farq himoyadanmi yoki matritsadanmi, noma'lum.

### Qamrov xaritasini o'qish

Uch holatni farqlang:

1. **missed** - protsedura iz qoldiradigan log yig'ilmaydi yoki iz umuman yo'q.
2. **logged** - hodisa bor, lekin alert yo'q: faqat keyin qidirib topiladi.
3. **detected** - aniq qoida shu protsedurada ishladi.

"Qoida yozilgan" to'rtinchi holat emas: sinalmagan qoida qamrov hisoblanmaydi. Matritsadagi barcha texnikani yopish ham maqsad emas. Qaysi texnikalar muhimligini 5-darsdagi tahdid modeli hal qiladi.

## Misol: xarita va ramziy emulyatsiya

> **Ta'lim maqsadida.** Texnika emulyatsiyasi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Ikki modelni yonma-yon ko'rish

Avval faqat hisoblash: laboratoriyadagi moslik jadvali, bitta texnikaning taktikalari va eskirgan id.

```pt run
const A = pt.attack;
pt.table(A.killChain().map((k: { n: number; phase: string; tactics: string[] }) => ({
  n: k.n, bosqich: k.phase, taktikalar: k.tactics.map((t) => A.tactic(t).name).join(", "),
})));
const t = A.technique("T1078");
console.log(`ATT&CK v${A.version}, ${A.tactics().length} taktika`);
console.log(`${t.id} ${t.name}: ${t.tactics.map((id: string) => A.tactic(id).name).join(", ")}`);
console.log(`T1562.001 -> ${A.technique("T1562.001").id} ${A.technique("T1562.001").name}`);
```

```text
 n | bosqich                  | taktikalar
---+--------------------------+----------------------------------------------------------------------------------
 1 | Reconnaissance           | Reconnaissance
 2 | Weaponization            | Resource Development
 3 | Delivery                 | Initial Access
 4 | Exploitation             | Initial Access, Execution
 5 | Installation             | Persistence, Privilege Escalation
 6 | Command and Control (C2) | Command and Control
 7 | Actions on Objectives    | Credential Access, Discovery, Lateral Movement, Collection, Exfiltration, Impact
ATT&CK v20.1, 15 taktika
T1078 Valid Accounts: Initial Access, Persistence, Privilege Escalation, Stealth
T1562.001 -> T1685 Disable or Modify Tools
```

Jadvalda Stealth va Defense Impairment yo'q: ular bitta bosqichga bog'lanmaydi, hujum davomida istalgan paytda uchraydi. `T1078` esa to'rt taktikada turadi, ya'ni "Valid Accounts yopilgan" degan jumla qaysi vaziyat uchun ekanini aytishi kerak.

### To'rt protsedura va ularning izi

Endi Avtopark'da ramziy emulyatsiya. RoE'da `emulation` amali ochiq ruxsat etilgan bo'lishi shart. Model hech qanday hujum bajarmaydi: u har protsedura qoldiradigan telemetriyani yozadi va standart qoidalarni ustidan o'tkazadi.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["avtopark.test", "*.avtopark.test", "10.20.0.0/16", "cloud:111122223333", "ad:corp.avtopark.test"] },
  allow: ["emulation"],
} });
const plan = lab.purple.plan(["T1110.003", "T1558.003", "T1580", "T1071.004"]);
lab.purple.printPlan(plan);
lab.purple.emulate(plan);
lab.purple.run(plan).print();
const src: Record<string, number> = {};
for (const e of lab.eng.telemetry) src[e.source] = (src[e.source] ?? 0) + 1;
console.log(src);
const better = lab.purple.run(plan, { collected: ["fw", "web", "auth", "dc", "cloudtrail", "dns"] });
console.log("DNS logi yig'ilsa:", better.summary);
```

```text
 band | texnika   | protsedura                                                             | manba      | qoida
------+-----------+------------------------------------------------------------------------+------------+-------
 P01  | T1110.003 | bir nechta o'quv akkauntiga bittadan urinish                           | dc         | bor
 P02  | T1558.003 | SPN'li xizmat akkaunti uchun RC4 TGS so'rovi (ramziy)                  | dc         | bor
 P03  | T1580     | cloud resurslarini ro'yxatlash                                         | cloudtrail | bor
 P04  | T1071.004 | g'ayrioddiy ko'p va uzun nomli DNS so'rovlari (mazmunsiz test nomlari) | dns        | yo'q
 band | texnika   | natija   | izoh
------+-----------+----------+-----------------------------------------------------
 P01  | T1110.003 | detected | Password spraying: bir IP, ko'p akkaunt (4771/4625)
 P02  | T1558.003 | detected | Kerberoasting: RC4 bilan TGS so'rovi (4769)
 P03  | T1580     | detected | Cloud: tashqi IP'dan ketma-ket ro'yxatlash
 P04  | T1071.004 | missed   | manba yig'ilmaydi: dns
detected 3, logged 0, missed 1 (jami 4)
{
  "dc": 7,
  "cloudtrail": 4,
  "dns": 12
}
DNS logi yig'ilsa: {
  "detected": 3,
  "logged": 1,
  "missed": 0,
  "pending": 0
}
```

Himoyachi tomonida uch manba iz oldi: domain controller'da yettita, CloudTrail'da to'rtta, DNS serverida o'n ikkita hodisa. DNS hodisalari mavjud bo'lsa ham, modeldagi standart SIEM ularni yig'maydi, shuning uchun `missed`. Manba qo'shilganda natija `logged` bo'ladi, `detected` emas: qoida hali yo'q. Demak tavsiya ikki qadamli: avval DNS so'rov logini yig'ish, keyin uzun va ko'p nomlar uchun qoida yozib, protsedurani qayta bajarish. Real muhitda uchinchi savol ham bor: alert chiqqach, uni kim ko'radi va qancha vaqtda (85-86 darslar).

### Mashq: protsedurani baholash

Uch holatni o'zingiz hisoblang. Starter manba yig'ilishini e'tiborsiz qoldiradi va qoida borligini aniqlash bilan adashtiradi.

```pt run
type Item = { technique: string; source: string; hasRule: boolean; fired: boolean };

function summarize(items: Item[], collected: string[]) {
  const out = { detected: [] as string[], logged: [] as string[], missed: [] as string[] };
  for (const i of items) {
    // TODO: avval manba yig'iladimi, keyin qoida ishladimi
    if (i.hasRule) out.detected.push(i.technique);
    else out.logged.push(i.technique);
  }
  return out;
}

console.log(summarize([{ technique: "T1071.004", source: "dns", hasRule: false, fired: false }], ["dc"]));
```

```pt test
const it = (technique: string, source: string, hasRule: boolean, fired: boolean) => ({ technique, source, hasRule, fired });
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("yig'ilmaydigan manba: missed", () => same(summarize([it("T1071.004", "dns", false, false)], ["dc"]).missed, ["T1071.004"]));
check("qoida bor, lekin manba yo'q: baribir missed", () => same(summarize([it("T1580", "cloudtrail", true, true)], ["dc"]).missed, ["T1580"]));
check("qoida bor, ishlamadi: logged", () => same(summarize([it("T1110.003", "dc", true, false)], ["dc"]).logged, ["T1110.003"]));
check("qoida ishladi: detected", () => same(summarize([it("T1558.003", "dc", true, true)], ["dc"]).detected, ["T1558.003"]));
check("saralangan ro'yxat", () => same(summarize([it("T1558.003", "dc", true, true), it("T1110.003", "dc", true, true)], ["dc"]).detected, ["T1110.003", "T1558.003"]));
check("bo'sh kirish", () => same(summarize([], []), { detected: [], logged: [], missed: [] }));
```

## Qachon qo'llamaslik kerak

**Matritsani ish rejasi sifatida boshidan oxirigacha bajarmang.** Yuzlab texnikani "tekshirib chiqish" scope va vaqtni yeydi, mijozning real tahdidiga aloqasi bo'lmagan ishlar ham kiradi. Tanlov tahdid modelidan keladi.

**Zaiflikni majburan ATT&CK'ga sig'dirmang.** ATT&CK hujumchi xatti-harakatini tasvirlaydi, zaiflik turini emas. Kuchsiz TLS sozlamasi yoki yetishmayotgan header uchun CWE va WSTG mos keladi. Har topilmaga id yopishtirish xaritani shovqinga aylantiradi.

**Qamrov foizini maqsad qilmang.** Foiz oshirish uchun oson va foydasiz qoidalar yoziladi, ular alert charchoqiga olib keladi. Bitta muhim protsedurani ishonchli ko'rish o'nta nominal katakdan qimmatroq.

**Kill chain'ni hamma hujumga tatbiq qilmang.** Ichki xodim suiiste'moli yoki sizgan cloud kaliti bosqichlarning ko'pini chetlab o'tadi. Bunday ssenariyni yetti bosqichga tiqishtirish bo'shliqlarni yashiradi.

**Emulyatsiyani kelishuvsiz boshlamang.** Zararsiz ko'rinadigan protsedura ham akkauntni bloklashi yoki SOC'da favqulodda javobni ishga tushirishi mumkin. Vaqt, akkauntlar va aloqa odami RoE'da oldindan yoziladi (3-dars).

## Himoyachi nuqtai nazaridan

SOC uchun ATT&CK ish jadvali sifatida foydali: har muhim texnika uchun qaysi log manbasi kerak, u yig'iladimi, qaysi qoida bor va qachon oxirgi marta sinalgan. Oxirgi ustun eng ko'p bo'sh qoladigan va eng muhim ustun.

Pentest hisobotiga har bajarilgan amal uchun quyidagilar yoziladi: ATT&CK versiyasi, texnika id'si, protsedura (vaqt, manba manzil, nishon, hajm), kutilgan log manbasi va kuzatilgan natija (detected, logged, missed). `missed` qatorlari uchun tavsiya aniq bo'lsin: qaysi manbani yoqish, qaysi maydon bo'yicha qoida, qanday qayta sinash. Aniqlash qoidalarini yozish 86-darsda, hisobot tuzilishi 88-darsda.

Hisobotda "biz APT guruhini taqlid qildik" kabi katta da'volardan saqlaning: to'rt protsedura bajarilgan bo'lsa, to'rtta protsedura haqida xulosa chiqadi, texnikaning qolgan ko'rinishlari haqida emas.

## Xulosa

- Kill chain hujumni yetti tartibli bosqichga bo'ladi va zanjirni har joyda uzish mumkinligini ko'rsatadi; ATT&CK esa aniq xatti-harakatlarni tasvirlaydi va taktikalari tartiblanmagan.
- Taktika - nima uchun, texnika va sub-technique - qanday, protsedura - aniq bajarilish. Aniqlash protsedura darajasida sinaladi.
- v20.1 da 15 ta Enterprise taktikasi bor; id'lar o'zgaradi, shuning uchun har xaritada versiya yoziladi.
- Qamrov uch holat bilan o'lchanadi: missed, logged, detected. Sinalmagan qoida qamrov emas.
- Matritsa to'liqlik va'dasi emas: qaysi texnikalar muhimligini tahdid modeli hal qiladi.
