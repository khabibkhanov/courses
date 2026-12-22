---
n: 50
slug: parol-auditi
title: "O'quv hash'lar ustida parol auditi: lug'at, qoidalar va vaqt hisobi"
summary: "Mijoz bergan o'quv hash eksporti ustida parol auditi: ruxsat va ma'lumot bilan ishlash shartlari, lug'at va mutatsiya qoidalari, har qoidaning hissasi, tuz va work factor'ning hisoblash soniga ta'siri, faraz qilingan tezlik bilan vaqt hisobi. Natijani akkaunt turi bo'yicha xulosalash, hisobotda parollarni oshkor qilmaslik va offline tekshiruvning log qoldirmasligi."
duration: 55
sources:
  - id: nist-63b
    note: "SP 800-63B-4, 3.1.1.2: blocklist, kontekst so'zlari va parolni offline hujumga chidamli saqlash talabi"
  - id: cs-password-storage
    note: "Work factor, tuz va PBKDF2 parametrlari"
  - id: hashcat-examples
    note: "Hash formatlarining namunalar katalogi; eksport formatini tasniflash uchun ma'lumotnoma"
  - id: lex-criminal-code
    note: "Jinoyat kodeksi 278-2-moddasi; matn 2-dars orqali"
quiz:
  - q: "Mijoz: \"Domendagi barcha hash'larni o'zingiz chiqarib oling va noutbukingizda tekshiring.\" RoE'da faqat \"parol siyosatini baholash\" yozilgan. Eng to'g'ri javob qaysi?"
    options:
      - "Mijozning o'zi so'ragani uchun og'zaki ruxsat yetarli, eksportni boshlayman"
      - "Eksport usuli, saqlash va o'chirishni yozma kelishib olmaguncha boshlamayman"
      - "Hash parol emasligi uchun maxfiy sanalmaydi, noutbukka bemalol ko'chirish mumkin"
      - "Faqat administrator hash'larini olaman, qolgani kerak emasligini o'zim hal qilaman"
    answer: 1
    explain: "Hash bazasi parolga teng darajada sezgir: offline taxmin mumkin va ba'zi protokollarda hash'ning o'zi ishlatiladi. Qamrov, usul, saqlash va yo'q qilish yozma kelishiladi."
  - q: "Tuzsiz hash bazasida ikki akkaunt qiymati bir xil, lekin lug'at parolni topmadi. Audit nima yoza oladi?"
    options:
      - "Ikkala akkaunt bir xil parol ishlatadi: bu lug'atsiz ham ko'rinib turibdi"
      - "Hech narsa: lug'at parolni topmagani uchun hisobotga yozadigan dalil yo'q"
      - "Ikkala akkaunt paroli zaif: bir xil qiymat uning qisqa ekanini isbotlaydi"
      - "Hash funksiyasi noto'g'ri ishlayapti: ikki akkauntga bir xil qiymat bergan"
    answer: 0
    explain: "Tuzsiz sxemada bir xil parol bir xil qiymat beradi. Parolni bilmasdan ham takror ko'rinadi. Zaiflik darajasi haqida esa xulosa chiqmaydi."
  - q: "Portalda har akkauntga alohida tuz va 1000 iteratsiya. 1600 nomzod va 4 akkaunt uchun hisoblar soni qancha?"
    options:
      - "1600"
      - "6400"
      - "1 600 000"
      - "6 400 000"
    answer: 3
    explain: "Tuz bo'lsa har nomzod har akkaunt uchun alohida hisoblanadi (1600 x 4 = 6400), har biri 1000 iteratsiya: 6 400 000."
  - q: "Audit 15 akkauntdan 12 tasining parolini topdi. Qaysi xulosa asossiz?"
    options:
      - "Qolgan 3 parol kuchli va hech qachon topilmaydi"
      - "Lug'at va qoidalar shu akkauntlar parollarini kichik hisoblash bilan topdi"
      - "Zaif parollar orasida service va admin akkauntlar bor, ustuvorlik yuqori"
      - "Siyosatda blocklist yo'qligi natijaga sabab bo'lishi mumkin"
    answer: 0
    explain: "Topilmagani faqat shu lug'at va shu qoidalar bilan topilmaganini bildiradi. Kattaroq lug'at yoki boshqa naqshlar boshqa natija berishi mumkin."
  - q: "Hisobotda topilgan parollar qanday ko'rsatiladi?"
    options:
      - "Topilgan parollarning to'liq ro'yxati, chunki mijoz ularni bilishi kerak"
      - "Har akkaunt paroli birinchi va oxirgi belgisi qoldirilib, niqoblangan holda"
      - "Parolning o'zisiz: akkaunt, zaiflik sababi, tavsiya va umumiy statistika"
      - "Parollar hisobotdan ajratilib, alohida faylda mijozga pochta orqali yuboriladi"
    answer: 2
    explain: "Mijozga parolning o'zi kerak emas: tuzatish uchun akkaunt va sabab yetadi. Niqoblangan qiymat ham uzunlik va belgilarni oshkor qiladi."
  - q: "Offline audit davomida SOC hech narsa ko'rmadi. Bu nimani anglatadi?"
    options:
      - "SOC yomon ishlayapti: offline taxminning har biri log'ga tushishi kerak edi"
      - "Audit bajarilmagan: haqiqiy parol taxmini domain controller'da hodisa qoldiradi"
      - "Kutilgan holat: taxmin nishonga bormaydi, nazorat eksportda bo'ladi"
      - "Lockout ishlamagan: u yoqilganida har bir xato taxmin akkauntni bloklar edi"
    answer: 2
    explain: "Hisoblash auditor mashinasida ketadi. Aniqlash nuqtasi eksport payti: baza, zaxira va domain controller ma'lumotiga murojaat."
task:
  title: "Audit natijasini xulosalash"
  prompt: |
    `summary(found, total)` funksiyasini yozing. `found` - `{ user, kind, rule }` ro'yxati (kind: `"user"`, `"admin"`, `"service"`, `"customer"`). Natija obyekti:

    - `percent`: topilganlar ulushi, butun songa yaxlitlangan (`total` 0 bo'lsa 0);
    - `privileged`: `admin` yoki `service` turidagi topilganlar nomlari, alifbo tartibida;
    - `topRule`: eng ko'p uchragan qoida (teng bo'lsa alifbo bo'yicha birinchisi; ro'yxat bo'sh bo'lsa `""`).

    Parollar bu funksiyaga umuman berilmaydi: xulosa uchun kerak emas.
  lang: ts
  starter: |
    type F = { user: string; kind: string; rule: string };

    function summary(found: F[], total: number) {
      // TODO: ulush, imtiyozli akkauntlar va eng ko'p qoida
      return { percent: found.length, privileged: [] as string[], topRule: "" };
    }

    console.log(JSON.stringify(summary([{ user: "svc_web", kind: "service", rule: "capitalize+digits" }], 4)));
  solution: |
    type F = { user: string; kind: string; rule: string };

    function summary(found: F[], total: number) {
      const percent = total ? Math.round((found.length / total) * 100) : 0;
      const privileged = found.filter((f) => f.kind === "admin" || f.kind === "service").map((f) => f.user).sort();
      const count = new Map<string, number>();
      for (const f of found) count.set(f.rule, (count.get(f.rule) ?? 0) + 1);
      const topRule = [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? "";
      return { percent, privileged, topRule };
    }

    console.log(JSON.stringify(summary([{ user: "svc_web", kind: "service", rule: "capitalize+digits" }], 4)));
  solutionNotes: |
    - Ulush `total` ga bo'linadi; nolga bo'lishdan saqlanish alohida yoziladi.
    - Imtiyozli akkauntlar alohida chiqadi, chunki ular tuzatishda birinchi.
    - Eng ko'p qoida tavsiyani yo'naltiradi: masalan "so'z va yil" naqshi ko'p bo'lsa, blocklist va trening shunga qaratiladi.
    - Kirishda parol yo'q: hisobot yasaydigan kod sirni ko'rmasligi kerak.
  checklist:
    - "percent butun songa yaxlitlanadi"
    - "faqat admin va service imtiyozli"
    - "teng sonli qoidalarda alifbo tartibi"
    - "bo'sh ro'yxat va total 0 xato bermaydi"
---

## Muammo

Avtopark MChJ xavfsizlik bo'limi so'raydi: "Siyosatni tuzatamiz, lekin hozir qancha xodimning paroli haqiqatan zaif? Ma'murlar va service akkauntlar orasida-chi?" Siyosat auditi (49-dars) qoidani baholaydi, mavjud parollarni emas. Javob uchun parol auditi kerak: hash bazasining nazoratli nusxasi ustida taxminlar tekshiriladi.

Bu kursdagi eng sezgir ishlardan biri. Hash bazasi amalda parollar bazasiga yaqin qiymatga ega, va uni noto'g'ri saqlagan auditor o'zi eng katta zaiflikka aylanadi. Ko'p uchraydigan xatolar: og'zaki ruxsat bilan eksport qilish, natijani topilgan parollari bilan pochtaga yuborish, fayllarni engagement tugagandan keyin ham saqlash va "12 tasi topildi, qolganlari xavfsiz" degan xulosa.

## Asosiy g'oya

### Audit nima qiladi

Offline auditda hech narsa "ochilmaydi". Taxmin (nomzod) olinadi, saqlash sxemasi bilan hisoblanadi va bazadagi qiymatga solishtiriladi. Mos kelsa, parol taxmin qilinadigan ekan. Ikki manba nomzodlarni belgilaydi:

- **Lug'at** - ko'p ishlatiladigan va sizgan parollar, shuningdek kontekst so'zlari: kompaniya nomi, shahar, mahsulot, fasl. NIST 3.1.1.2 ham blocklist'ga shunday manbalarni ko'rsatadi: oldingi sizishlar, lug'at so'zlari, kontekst so'zlari.
- **Mutatsiya qoidalari** - odamlar so'zni o'zgartirish usullari: bosh harf katta, oxiriga raqam yoki yil, undov belgisi, harflarni o'xshash raqamga almashtirish. Qoidalar zanjir qilinadi.

Tasodifiy 12 belgili fazoni sanab chiqish amalda imkonsiz, lekin odam tanlagan parol shu fazoning tasodifiy nuqtasi emas. Lug'at va qoida aynan shunga tayanadi: kichik nomzodlar to'plami ko'p parolni qamraydi.

### Shartlar (boshlashdan oldin)

1. RoE'da parol auditi alohida bandi: qaysi domen yoki baza, kim eksport qiladi, kim ko'radi.
2. Eksportni imkon qadar mijoz administratori bajaradi; auditor productiondan o'zi olib chiqmaydi.
3. Saqlash: shifrlangan disk, internetga ulanmagan yoki nazoratli mashina, kirish ro'yxati.
4. Yo'q qilish muddati va tasdig'i (7-dars: chain of custody, 8-dars: minimal dalil).
5. Natijadan foydalanish: topilgan parol bilan hech qayerga kirilmaydi, agar RoE buni alohida ruxsat etmasa (3-dars).

## Chuqurroq: nomzodlar soni, tuz va vaqt

### Hisoblash soni

Ish hajmi uch ko'paytuvchidan iborat: **nomzodlar soni**, **tuzli akkauntlar soni** (tuz yo'q bo'lsa 1) va **bitta hisoblash narxi** (PBKDF2 iteratsiyasi kabi).

- Tuzsiz sxema (NT hash, MD5): har nomzod bir marta hisoblanadi va butun bazaga solishtiriladi. 10 000 xodimli domen uchun ham 1 marta.
- Tuzli sxema: har akkaunt uchun alohida. Baza kattalashgani sari ish o'sadi.
- Sekin sxema: har hisoblash `cost` marta qimmat.

Vaqt = hisoblar soni / tezlik. Tezlik (`H`) apparat va algoritmga bog'liq, shuning uchun hisobotda u faraz sifatida ko'rsatiladi yoki o'zingizning o'lchovingiz bilan almashtiriladi. Hisobotning asosiy xulosasi tezlikka bog'liq bo'lmasligi kerak: "bu parollar 2000 dan kam nomzod bilan topildi" degan gap har apparatda ham to'g'ri.

### Qoida hissasi

Qoidalarni bittalab qo'shib, har biri nechta yangi parol topganini ko'rish amaliy ahamiyatga ega: eng ko'p hissa bergan naqsh foydalanuvchi treningi va blocklist uchun aniq ko'rsatma. Masalan "so'z + yil" hissasi katta bo'lsa, davriy almashtirish talabi bunga sabab bo'lishi mumkin.

### Topilmagan parol haqida

"Topilmadi" degani "shu lug'at va qoidalar bilan topilmadi". Audit kuchning quyi bahosini bermaydi, faqat zaiflik mavjudligini ko'rsatadi. Lug'at, qoida ro'yxati va nomzodlar soni hisobotda yoziladi, aks holda keyingi yilgi natija bilan solishtirib bo'lmaydi.

### Format va eksport sifati

Eksport qabul qilinganda avval tekshiring: qaysi sxema (48-dars), bo'sh yoki o'chirilgan akkauntlar, takroriy yozuvlar, faol bo'lmagan akkauntlar. O'chirilgan akkaunt paroli statistikani buzadi va ustuvorlikni noto'g'ri qiladi. Formatni solishtirish uchun hashcat loyihasining namunalar sahifasi kabi ma'lumotnoma ishlatiladi, lekin aniqlik manbadan keladi.

### Natijani akkaunt qiymati bilan o'qish

"80 foiz" kabi bitta son qaror uchun yetarli emas. Bir xil foizli ikki tashkilotda xavf butunlay boshqacha bo'lishi mumkin: birida zaiflar oddiy xodimlar va ularning hammasida MFA bor, ikkinchisida bitta zaif service akkaunt butun serverlarga administrator. Shuning uchun har topilgan akkaunt uchun uch savolni yozing:

- **Nimaga yetadi?** Guruh a'zoligi, serverlardagi huquqlari, tashqi kirishi (VPN, pochta, portal).
- **Ikkinchi faktor bormi va qaysi kirish yo'lida?** MFA faqat VPN'da yoqilgan bo'lsa, ichki tarmoqdagi parol bilan kirish himoyasiz qoladi.
- **Parolni almashtirish nimani buzadi?** Service akkaunt paroli skript va konfiguratsiyalarda yozilgan bo'lishi mumkin. Almashtirish rejasi egasi va vaqti bilan beriladi, aks holda tavsiya bajarilmay qoladi.

Taqqoslanadigan o'lchovlar ham kerak: tekshirilgan faol akkauntlar soni, topilganlar soni, imtiyozlilar ichidagi ulush, takrorlanish guruhlari soni, ishlatilgan lug'at va qoidalar ro'yxati. Keyingi auditda shu to'plam o'zgarmasa, farq siyosat va trening ta'sirini ko'rsatadi. Lug'at kengaysa, foizning o'sishi yomonlashuv degani emas; buni hisobotda ochiq yozing.

Audit ichida kutilmagan narsa chiqsa (masalan noma'lum admin akkaunt yoki yaqinda paydo bo'lgan, hech kimga tegishli bo'lmagan yozuv), ishni davom ettirishdan oldin mijoz kontaktiga xabar bering: bu parol sifati emas, ehtimoliy incident (3 va 8-darslar).

## Misol: o'quv hash'lari ustida audit

> **Ta'lim maqsadida.** Hash eksportini tahlil qilish va parol auditi faqat kursning o'ylab topilgan laboratoriyasidagi o'quv hash'larida ko'rsatilgan; real tizimda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyada "mijoz bergan eksport" uchta manbadan iborat: AD (NT hash), FleetPanel (tuzsiz MD5) va mijozlar portali (PBKDF2, tuzli). Model tashqaridan hash qabul qilmaydi va real hisoblashni o'lchamaydi: nomzodni matn sifatida solishtiradi, hisoblar soni va vaqtni esa formula bilan beradi.

```pt run
const lab = pt.lab();
for (const d of lab.auth.dump("ad").slice(0, 3)) console.log(d.user.padEnd(12), d.hash.slice(0, 16) + "...");
const p = lab.auth.dump("portal")[0];
console.log(p.user, "salt:", p.salt, "iterations:", p.iterations);
console.log("himoyachi ko'rgan hodisalar:", lab.eng.telemetry.length);
lab.eng.printLog();
```

```text
d.rahimov    85867bf6e767dd52...
n.yusupova   beda8201bbe72ec1...
a.karimov    42ec0d8ccf1e76c3...
ombor@alfa.example.test salt: 82bb4477d0d7e549 iterations: 1000
himoyachi ko'rgan hodisalar: 0
 vaqt             | amal | nishon                | natija | izoh
------------------+------+-----------------------+--------+-------------------------------------
 2026-03-02 09:00 | auth | ad:corp.avtopark.test | ok     | ad hash eksporti (mijoz bergan)
 2026-03-02 09:00 | auth | api.avtopark.test     | ok     | portal hash eksporti (mijoz bergan)
```

Eksport nishon tizimiga so'rov yubormadi: telemetriya bo'sh, faqat auditorning o'z logbook yozuvi bor. Real muhitda ham offline hisoblash hech qanday log qoldirmaydi; ko'rinadigan yagona nuqta eksportning o'zi: baza zaxirasi, domain controller ma'lumotiga murojaat, fayl nusxalash. Model buni soddalashtirgan, real eksport hodisalari mijoz muhitiga bog'liq.

Endi lug'at va standart qoidalar bilan audit. `hashRate` - faraz: soniyasiga `1e9` hisoblash.

```pt run
const lab = pt.lab();
const r = lab.auth.audit({ store: "all", hashRate: 1e9 });
r.print();
console.log("topilmagan:", r.notFound.map((n) => n.user).join(", "));
```

```text
 store      | user                    | kind     | mfa  | password      | rule                   | guess
------------+-------------------------+----------+------+---------------+------------------------+-------
 ad         | d.rahimov               | user     | push | T***********! | capitalize+year+bang   | 1452
 ad         | n.yusupova              | user     | none | B*******6     | capitalize+year        | 964
 ad         | s.tursunov              | user     | totp | s******3      | leet+digits            | 319
 ad         | m.ergasheva             | user     | none | A**********5  | capitalize+year        | 995
 ad         | b.aliyev                | user     | none | B*******6     | capitalize+year        | 964
 ad         | svc_backup              | service  | none | B*********!   | capitalize+year+bang   | 1502
 ad         | svc_web                 | service  | none | P******3      | capitalize+digits      | 517
 portal     | ombor@alfa.example.test | customer | none | M*********6   | capitalize+year        | 1000
 portal     | ombor@beta.example.test | customer | none | q*******3     | digits                 | 130
 portal     | hisob@beta.example.test | customer | sms  | W*******!     | capitalize+digits+bang | 1232
 fleetpanel | admin                   | admin    | none | f********l    | asis                   | 43
 fleetpanel | s.tursunov              | admin    | none | s******3      | leet+digits            | 319
Topildi: 12/15 (80%), nomzodlar: 1632, hash hisoblari: 6531264, vaqt (faraz): 1 soniyadan kam
Takroriy: ad:n.yusupova, ad:b.aliyev (bir xil tuzsiz hash)
Takroriy: ad:s.tursunov, fleetpanel:s.tursunov (topilgan parollar bir xil)
topilmagan: a.karimov, svc_sql, hisob@alfa.example.test
```

15 akkauntdan 12 tasi 1632 nomzod bilan topildi, ular orasida `svc_backup`, `svc_web` va FleetPanel `admin`. Topilmagan uchtasi ikki xil: ikki uzun ibora va bitta uzun tasodifiy service parol. `n.yusupova` va `b.aliyev` bir xil tuzsiz hash'ga ega (buni lug'atsiz ham ko'rish mumkin edi), `s.tursunov` esa AD va FleetPanel'da bir xil parol ishlatadi. Ikkinchi takrorni faqat audit ko'rsatdi, chunki ikki tizim hash'i turli formatda.

Niqoblangan `password` ustuni birinchi va oxirgi belgini hamda uzunlikni ko'rsatadi. Bu ham ma'lumot: hisobotga bu ustun kiritilmaydi.

Har qoida qancha qo'shganini ko'ramiz, so'ng hisoblar sonini saqlash sxemasi bo'yicha ajratamiz.

```pt run
const lab = pt.lab();
const steps = ["asis", "digits", "capitalize+year", "capitalize+year+bang"];
const used: string[] = [];
for (const rule of steps) {
  used.push(rule);
  const r = lab.auth.audit({ store: "all", rules: used });
  console.log(`${used.length} qoida (+${rule}): ${r.stats.cracked}/${r.stats.total}, ${r.stats.candidates} nomzod`);
}
for (const store of ["ad", "fleetpanel", "portal"] as const) {
  const s = lab.auth.audit({ store, hashRate: 1e9 }).stats;
  console.log(`${store.padEnd(10)} hisoblar: ${s.hashOps}, vaqt (faraz): ${s.seconds} s`);
}
for (const f of lab.auth.findings()) console.log(f.id, f.severity, f.title);
```

```text
1 qoida (+asis): 1/15, 59 nomzod
2 qoida (+digits): 2/15, 236 nomzod
3 qoida (+capitalize+year): 6/15, 472 nomzod
4 qoida (+capitalize+year+bang): 8/15, 708 nomzod
ad         hisoblar: 1632, vaqt (faraz): 0.000001632 s
fleetpanel hisoblar: 1632, vaqt (faraz): 0.000001632 s
portal     hisoblar: 6528000, vaqt (faraz): 0.006528 s
AUTH-01 medium ad: parol saqlash sxemasi zaif (NT hash (MD4))
AUTH-02 high portal: parol saqlash sxemasi zaif (PBKDF2-HMAC-SHA256, 1000 iteratsiya)
AUTH-03 high fleetpanel: lug'at va qoida bilan topiladigan parollar
AUTH-04 high fleetpanel: parol saqlash sxemasi zaif (MD5)
AUTH-05 medium Takroriy parollar
AUTH-06 medium portal: lug'at va qoida bilan topiladigan parollar
AUTH-07 high ad: lug'at va qoida bilan topiladigan parollar
```

Portaldagi 4 akkaunt AD'dagi 9 akkauntdan 4000 marta ko'p ish talab qildi: tuz har akkauntni alohida qildi, 1000 iteratsiya har taxminni qimmatlashtirdi. Shunga qaramay model vaqti soniyaning kichik ulushi, chunki nomzodlar kam. Sekin hash zaif parolni qutqarmaydi, u faqat katta nomzodlar to'plamini qimmat qiladi.

Topilmalar ro'yxatida AD saqlash sxemasi `medium`, portal va FleetPanel `high`: AD formatini o'zgartirib bo'lmaydi, qolgan ikkitasini esa mumkin. Severity laboratoriyaning o'quv baholashi; real hisobotda u mijoz konteksti bilan qayta ko'riladi (11-modul).

### Mashq: audit natijasini xulosalash

```pt run
type F = { user: string; kind: string; rule: string };

function summary(found: F[], total: number) {
  // TODO: ulush, imtiyozli akkauntlar va eng ko'p qoida
  return { percent: found.length, privileged: [] as string[], topRule: "" };
}

console.log(JSON.stringify(summary([{ user: "svc_web", kind: "service", rule: "capitalize+digits" }], 4)));
```

```pt test
const x = (user: string, kind: string, rule: string) => ({ user, kind, rule });
const data = [x("svc_web", "service", "capitalize+digits"), x("admin", "admin", "asis"), x("n.yusupova", "user", "capitalize+year"), x("b.aliyev", "user", "capitalize+year")];
check("ulush yaxlitlanadi", () => summary(data, 9).percent === 44);
check("imtiyozli akkauntlar tartiblangan", () => summary(data, 9).privileged.join() === "admin,svc_web");
check("eng ko'p qoida", () => summary(data, 9).topRule === "capitalize+year");
check("teng sonda alifbo bo'yicha", () => summary([x("a", "user", "year"), x("b", "user", "asis")], 2).topRule === "asis");
check("bo'sh ro'yxat va total 0", () => { const s = summary([], 0); return s.percent === 0 && s.topRule === "" && s.privileged.length === 0; });
check("laboratoriya auditi bilan mos", () => { const r = pt.lab().auth.audit({ store: "all" }); return summary(r.found, r.stats.total).percent === r.stats.percent && summary(r.found, r.stats.total).privileged.length === 4; });
```

### Vaqt sonini noto'g'ri o'qimaslik

Model portal uchun ham soniyaning ulushini ko'rsatdi. Mijoz bundan "demak iteratsiya farqi ahamiyatsiz" degan xulosa chiqarmasligi kerak. Audit lug'ati ataylab juda kichik: o'nlab so'z va bir necha qoida. Real taxminlar to'plami bir necha tartib katta bo'ladi, baza esa to'rt emas, minglab akkauntdan iborat. O'shanda ko'paytuvchilar ko'payadi va sekin sxema amaliy farq beradi: har akkauntga sarflanadigan taxminlar soni cheklanadi. Lekin lug'at boshida turadigan parol har qanday sxemada tez topiladi. Shu sababli tavsiyada ikkalasi birga beriladi: sxemani yangilash va zaif parolni qo'yishga yo'l qo'ymaslik.

## Qachon qo'llamaslik kerak

**Yozma ruxsat va saqlash rejasisiz.** Hash eksporti "shunchaki konfiguratsiya fayli" emas. Ruxsat, egasi, saqlash va o'chirish tartibi bo'lmasa, auditni boshlamang.

**Keraksiz bo'lsa.** Mijoz blocklist, uzun parol va MFA'ni allaqachon joriy etayotgan bo'lsa yoki yangi parol qo'yishda tekshiruv mavjud bo'lsa, butun bazani tahlil qilish qo'shadigan qiymat sezgir ma'lumot bilan ishlash xavfini oqlamasligi mumkin. Buni mijozga ayting.

**Uchinchi tomon foydalanuvchilarining bazasi.** Portal mijozlari boshqa tashkilot xodimlari bo'lsa, ularning parol hosilalari shaxsga doir va shartnomaviy majburiyatlarga tegishli: ko'pincha to'g'ri yo'l test akkauntlari va sxema sozlamasini tekshirish (2 va 8-darslar).

**Natijani shaxsga qarshi ishlatmang.** Audit maqsadi tizim zaifligi. "Kimning paroli eng yomon" ro'yxati jazolash uchun emas; bunday foydalanish ishonchni buzadi va xodimlar auditga qarshi turadi.

**Bulutli yoki begona xizmatga yubormang.** Hash'larni tashqi "tekshirish" xizmatiga berish sizdirishdir.

## Himoyachi nuqtai nazaridan

Audit natijasi bilan nima qilinadi:

1. Topilgan akkauntlarning parolini almashtirish majburlanadi (NIST: buzilish belgisi bo'lsa). Avval `admin` va service akkauntlar.
2. Service akkauntlar uchun uzun tasodifiy parol yoki gMSA (60-dars).
3. Blocklist kontekst so'zlari va topilgan naqshlar bilan to'ldiriladi.
4. Saqlash sxemasi yangilanadi (48-dars), bazaga va zaxiralarga kirish auditi yoqiladi.
5. MFA kirish nuqtalariga joriy etiladi (52-dars).
6. Retest: o'sha lug'at, o'sha qoidalar, o'sha akkauntlar turi; natija foiz bilan emas, akkaunt turi bo'yicha solishtiriladi.

Auditor tomonida ham nazorat bor: eksport fayli qayerda, kim ochdi, qachon o'chirildi. Bu yozuv hisobotga ilova qilinadi. Domain controller yoki baza serveridan katta hajmli eksportni aniqlash qoidasi borligini shu engagement paytida tekshirib qo'ying: auditor qilgan ishni SOC ko'rmagan bo'lsa, bu ham topilma.

Engagement yakunida eksport bilan ishlash tartibi yopiladi: ishchi nusxa, oraliq natija fayllari va topilgan parollar ro'yxati kelishilgan muddatda o'chiriladi, mijozga yozma tasdiq beriladi. Zaxiraga, bulut sinxronizatsiyasiga yoki terminal tarixiga tushib qolgan nusxa ham shu hisobga kiradi, shuning uchun ish boshlanishidan oldin auditor mashinasida bunday avtomatik nusxalash o'chirilgan bo'lishi kerak.

Ruxsatsiz hash bazasini olish va tahlil qilish axborotdan ruxsatsiz foydalanish bo'lib qoladi (2-dars); ichki xodim "tekshirib ko'rdim" deyishi ruxsat o'rnini bosmaydi.

## Xulosa

- Offline audit nomzodni sxema bo'yicha hisoblab solishtiradi; natija "taxmin qilinadi" degan dalil.
- Ish hajmi: nomzodlar x tuzli akkauntlar x bitta hisoblash narxi; vaqt faqat faraz tezlik bilan.
- Topilmagan parol kuchli degani emas; lug'at va qoidalarni yozib qo'ying.
- Hisobotda parol yo'q: akkaunt turi, sabab, agregat va tavsiya.
- Offline taxmin log qoldirmaydi: nazorat eksport va saqlash nuqtasida.
- Keyingi dars online tomonga qaytadi: lockout, rate limit va spraying'ni aniqlash.
