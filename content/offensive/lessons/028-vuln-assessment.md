---
n: 28
slug: vuln-assessment
title: "Vulnerability assessment jarayoni: topishdan tasdiqlashgacha"
summary: "Zaiflik tahlili skaner tugmasi emas, takrorlanadigan jarayon: qamrov va aktiv inventari, ma'lumot yig'ish, moslashtirish, tasdiqlash, reyting, hisobot, tuzatish va qayta tekshirish. NIST SP 800-115 va SP 800-40r4 bilan bog'lanish, topilma holatlari, skan qamrab olmagan joyni topish va ta'sirsiz tasdiqlash. Laboratoriyada 14 ta nomzod topilma holatlarga ajratiladi va himoyachi ko'radigan iz ko'rsatiladi."
duration: 55
sources:
  - id: nist-800-115
    note: "4.3-bo'lim: zaiflik skanerlari xost va xizmatlarni ma'lumotlar bazasi bilan solishtiradi, false positive va false negative, xizmatga xavf; 5-bob: zaiflikni tasdiqlash"
  - id: nist-800-40r4
    note: "2-bo'lim: zaiflikni boshqarish sikli (bilish, javobni rejalash, bajarish, tekshirish, kuzatish) va to'rt javob turi: qabul qilish, kamaytirish, o'tkazish, qochish"
  - id: cve-program
    note: "CVE ID beradigan va yozuvni e'lon qiladigan CNA tashkilotlari (CNA Rules 1.1)"
quiz:
  - q: "Skaner `db01` dagi PostgreSQL 16.4 uchun CVE-2024-10979 ni ko'rsatdi. Paket versiyasi haqiqatan tuzatilganidan eski, lekin PL/Perl kengaytmasi o'rnatilmagan. Hisobotda eng to'g'ri yozuv qaysi?"
    options:
      - "Topilma yo'q: shart bajarilmagani uchun yozuv hisobotdan butunlay o'chiriladi"
      - "Kritik zaiflik tasdiqlandi: eski paketning o'zi yetarli, tizim darhol o'chiriladi"
      - "Paket zaif, shart hozir yo'q: past shoshilinchlik bilan yangilash rejalanadi"
      - "False positive: banner distributiv versiyasini ko'rsatmagani uchun yozilmaydi"
    answer: 2
    explain: "Ikki fakt alohida: kod eski (paket zaif) va zaif yo'l hozir mavjud emas (kengaytma yo'q). O'chirib tashlasak, ertaga kengaytma qo'shilganda hech kim eslamaydi. Kritik deb yozish ham dalilga zid. Shuning uchun hisobotda shart va uni qayta tekshirish ham yoziladi."
  - q: "Vulnerability assessment bilan pentest o'rtasidagi farqni qaysi gap to'g'ri ifodalaydi?"
    options:
      - "Assessment keng qamrab zaiflik topadi; pentest ekspluatatsiya bilan ta'sirni isbotlaydi"
      - "Assessment faqat avtomatik skaner natijasi; pentest esa unga qo'lda qilingan tahlilni qo'shadi"
      - "Pentest barcha zaifliklarni topib isbotlaydi; assessment esa ulardan faqat kritiklarini sanaydi"
      - "Assessment'ga yozma ruxsat shart emas, chunki unda zaiflik ishlatilmaydi; pentest'ga esa shart"
    answer: 0
    explain: "NIST SP 800-115 bo'yicha assessment texnikalari topish va tasdiqlashni qamraydi; pentest ekspluatatsiyagacha boradi. Skaner ham tizimga so'rov yuboradi, demak ruxsat har ikkalasida shart."
  - q: "Skan tugadi, hisobotda bitta ham topilma yo'q segment bor. Birinchi savol nima bo'lishi kerak?"
    options:
      - "Bu segment xavfsiz ekanini hisobotda qanday so'zlar bilan ifodalasam bo'ladi?"
      - "Skaner shu hostlarga yetib bordimi va nimani o'qiy oldi?"
      - "Skan tezligini va parallel ulanishlarni oshirsam, ko'proq topilma chiqarmidi?"
      - "Bu segment uchun boshqa, kuchliroq skaner sotib olish kerak emasmikan?"
    answer: 1
    explain: "Bo'sh natija ikki xil narsani bildiradi: zaiflik yo'q yoki skaner ko'rmadi (firewall, autentifikatsiyasiz, mos plagin yo'q). Qamrov isbotlanmaguncha toza deb yozilmaydi."
  - q: "Mijoz: \"Topilmani tuzatdik\". Assessment jarayonida keyingi qadam nima?"
    options:
      - "Ticket'ni yopish, chunki mas'ul tuzatilganini o'zi yozma tasdiqladi"
      - "Butun tarmoqni yangi engagement sifatida boshidan qayta skanerlash"
      - "Hech narsa qilmaslik, chunki tuzatishni tekshirish mijozning ishi"
      - "O'sha dalil usuli bilan qayta tekshirib, holat va vaqtni yozib qo'yish"
    answer: 3
    explain: "SP 800-40r4 ham patch o'rnatilganini va kuchga kirganini tekshirishni talab qiladi. Paket yangilangan, ammo xizmat qayta ishga tushmagan bo'lishi mumkin. Retest aniq topilma bo'yicha, scope doirasida o'tkaziladi."
  - q: "Aktiv inventari nega jarayonning birinchi qadami?"
    options:
      - "Skaner litsenziyasi host soniga bog'liq, avval sonini aniq bilish kerak"
      - "Bilinmagan aktiv skanerlanmaydi, qamrovni bilib bo'lmaydi"
      - "CVE faqat tashkilot inventariga kiritilgan mahsulotlarga ajratiladi"
      - "Inventar bo'lmasa, CVSS Base balini umuman hisoblab bo'lmay qoladi"
    answer: 1
    explain: "Skan faqat berilgan nishonni ko'radi. Inventardan tushib qolgan server hisobotda na zaif, na toza bo'lib chiqmaydi. CVE berilishi va CVSS hisobi inventarga bog'liq emas."
  - q: "SP 800-40r4 bo'yicha zaiflikka javob variantlari qatorida qaysi biri yo'q?"
    options:
      - "Kamaytirish (mitigate)"
      - "Qochish (avoid): zaif dasturni olib tashlash"
      - "E'tiborsiz qoldirish: yozmasdan unutish"
      - "O'tkazish (transfer): masalan, patchlashni o'z zimmasiga olgan SaaS"
    answer: 2
    explain: "To'rt javob: qabul qilish, kamaytirish, o'tkazish va qochish. Qabul qilish yozma qaror va egasi bilan qilinadi; yozmasdan unutish javob emas."
task:
  title: "Nomzod topilmaning holatini aniqlash"
  prompt: |
    `triage(f)` funksiyasini yozing. Kirish: `{ inScope, versionAffected, packageFixed, preconditionMet }`. `packageFixed` va `preconditionMet` qiymati `null` bo'lsa, hali tekshirilmagan.

    Qaytadigan holatlar, shu ustuvorlikda: `"scope-tashqari"`, `"tegishli-emas"` (versiya diapazonda emas), `"false-positive"` (paket tuzatilgan), `"tekshirish-kerak"` (paket holati yoki shart noma'lum), `"shart-bajarilmagan"`, `"tasdiqlangan"`.
  lang: ts
  starter: |
    type F = { inScope: boolean; versionAffected: boolean; packageFixed: boolean | null; preconditionMet: boolean | null };

    function triage(f: F): string {
      // TODO: ustuvorlik tartibida barcha holatlarni ajrating
      return f.versionAffected ? "tasdiqlangan" : "tegishli-emas";
    }

    console.log(triage({ inScope: true, versionAffected: true, packageFixed: true, preconditionMet: true }));
  solution: |
    type F = { inScope: boolean; versionAffected: boolean; packageFixed: boolean | null; preconditionMet: boolean | null };

    function triage(f: F): string {
      if (!f.inScope) return "scope-tashqari";
      if (!f.versionAffected) return "tegishli-emas";
      if (f.packageFixed === true) return "false-positive";
      if (f.packageFixed === null || f.preconditionMet === null) return "tekshirish-kerak";
      if (!f.preconditionMet) return "shart-bajarilmagan";
      return "tasdiqlangan";
    }

    console.log(triage({ inScope: true, versionAffected: true, packageFixed: true, preconditionMet: true }));
  solutionNotes: |
    - Scope birinchi: ruxsat bo'lmagan nishon haqida texnik xulosa chiqarilmaydi.
    - `packageFixed === true` false positive beradi, `null` esa hali hukm chiqarish mumkin emasligini bildiradi.
    - Shart noma'lum bo'lsa ham "tasdiqlangan" deyilmaydi: `!preconditionMet` yozish `null` ni `false` bilan aralashtiradi.
  checklist:
    - "scope tashqarisi boshqa maydonlarga qaramaydi"
    - "tuzatilgan paket false-positive"
    - "null qiymatlar tekshirish-kerak beradi"
    - "shart false bo'lsa shart-bajarilmagan"
---

## Muammo

Mijoz xabar yozadi: "Skaner o'tkazib bering, natijani ertaga yuboring." Ertasiga sizda 14 qatorli jadval bor, ichida `critical` va `high` yozuvlari. Mijozning tizim administratori jadvaldagi birinchi OpenSSH topilmasini tekshiradi va paket allaqachon tuzatilganini ko'radi. Ikkinchisini ham, uchinchisini ham. Uchinchidan keyin u qolganini o'qimaydi, orasida haqiqatan ochiq qolgan VPN zaifligi ham bor.

Boshqa tomondan xato ham uchraydi: skaner hech narsa topmagan segment "xavfsiz" deb yoziladi, holbuki skaner u yerga firewall tufayli umuman yetib bormagan. Ikkala holatda ham muammo skanerda emas, jarayonda. 18-27 darslarda ochiq portlar va xizmatlar ro'yxatini yig'dik. Endi shu ro'yxatdan ishonchli xulosaga o'tamiz: nima topildi, nimaga asoslanib, qanchalik ishonamiz va keyin nima bo'ladi.

## Asosiy g'oya

Vulnerability assessment tizimdagi ma'lum zaifliklar va noto'g'ri sozlamalarni aniqlash, tasdiqlash, baholash va xabar berish jarayoni. Pentestdan farqi maqsadda: assessment imkon qadar keng qamraydi, pentest esa tanlangan yo'l bo'yicha ta'sirni isbotlashga urinadi (1-dars). NIST SP 800-115 bu ikkalasini turli texnika guruhlari sifatida beradi: maqsadni aniqlash va tahlil (discovery, skan) hamda zaiflikni tasdiqlash (validation).

Jarayonni etti bosqichda ko'rish qulay. Bu kurs tartibi: standartda aynan shunday raqamlangan ro'yxat yo'q, lekin har bosqich SP 800-115 va SP 800-40r4 g'oyalariga tayanadi.

```mermaid
flowchart LR
  A["1. Qamrov va inventar"] --> B["2. Ma'lumot yig'ish"]
  B --> C["3. Zaiflik bazasi bilan moslashtirish"]
  C --> D["4. Tasdiqlash"]
  D --> E["5. Reyting va prioritet"]
  E --> F["6. Hisobot va egasi"]
  F --> G["7. Tuzatish va qayta tekshirish"]
  G --> A
```

**Qamrov va inventar.** Qaysi aktivlar tekshiriladi, qaysi biri chiqarib tashlanadi (3-dars), har biri kimga tegishli. Inventardagi teshik hisobotdagi teshikka aylanadi: 15-darsdagi attack surface ro'yxati aynan shu bosqichga kiradi.

**Ma'lumot yig'ish.** Tarmoqdan banner va fingerprint (22-dars), ruxsat berilsa tizim ichidan paket ro'yxati va konfiguratsiya. Ikki manba turli aniqlik beradi.

**Moslashtirish.** Mahsulot va versiya zaiflik yozuvlari bilan solishtiriladi (29-dars). CVE yozuvlarini CNA deb ataladigan ruxsatli tashkilotlar e'lon qiladi.

**Tasdiqlash.** Nomzod topilma dalil bilan tekshiriladi: paket versiyasi, sozlama qiymati, vendor bergan xavfsiz tekshiruv. Ekspluatatsiya qilinmaydi (35-dars).

**Reyting va prioritet.** CVSS jiddiylikni, KEV va EPSS tahdidni, aktiv qiymati biznes ta'sirini bildiradi (30, 31, 36-darslar).

**Hisobot.** Har topilmaga egasi, dalil, tavsiya va muddat beriladi.

**Tuzatish va qayta tekshirish.** Tuzatilgani aytilgani bilan yopilmaydi. SP 800-40r4 zaiflikni boshqarishni sikl sifatida tasvirlaydi: yangi zaiflik haqida bilish, javobni rejalash, bajarish (tayyorlash, joriy qilish, tekshirish) va uzluksiz kuzatish. U to'rt javobni ajratadi: qabul qilish, kamaytirish, o'tkazish, qochish.

### Nomzod va topilma

Skaner bergan qator hali topilma emas, u nomzod. Kursda holatlarni shunday ajratamiz:

| Holat | Ma'nosi | Hisobotda |
|---|---|---|
| potential | faqat banner yoki taxmin | tekshirilmagan deb ko'rsatiladi yoki avval tasdiqlanadi |
| confirmed | dalil bilan tasdiqlangan | asosiy ro'yxat |
| not-affected | paket yoki sozlama zaiflikni rad etadi | ilovada, sababi bilan |
| inconclusive | dalil yetarli emas | nima yetishmayotgani yoziladi |

"inconclusive" holatidan uyalish kerak emas. Uni yashirib "tasdiqlandi" yoki "yo'q" deb yozish ancha yomon.

## Chuqurroq: qamrov, dalil kuchi va chegara holatlar

### Dalil kuchi

Bir xil CVE uchun dalillar turlicha og'irlikka ega. Tashqaridan olingan banner eng zaif: distributivlar xavfsizlik tuzatishini eski versiya raqamiga qaytarib qo'shadi (backport) va banner o'zgarmaydi. Sahifa resursidan olingan fingerprint aniqroq bo'lishi mumkin, lekin u ham taxmin. Paket menejeridagi to'liq versiya va distributiv advisory'si kuchli dalil. Vendor hujjatida ko'rsatilgan sozlama qiymati yoki tekshiruv javobi ham shunday. Hisobotda har topilma yonida dalil turi yozilsa, o'quvchi qaysi biriga qancha ishonishni biladi.

### Topilma yozuvi qanday ko'rinadi

Tasdiqlashdan o'tgan nomzod hisobot qatoriga aylanadi. Minimal yozuv quyidagi savollarga javob beradi:

- **Qayerda:** host, manzil, port, xizmat. "Serverda" emas, aniq nom.
- **Nima:** zaiflik identifikatori yoki sozlama nomi.
- **Qanday bilamiz:** dalil turi, buyruq yoki so'rov natijasi, vaqt.
- **Nima shart:** zaiflik ishlashi uchun kerakli sozlama yoki modul va uning hozirgi holati.
- **Nima bo'ladi:** shu aktiv uchun ta'sir, umumiy CVE tavsifining nusxasi emas.
- **Nima qilinadi:** aniq tuzatish, vaqtinchalik chora va egasi.
- **Qanday tekshiriladi:** yopilgan deb hisoblash mezoni.

Oxirgi band ko'p unutiladi. Masalan "paket `1:9.6p1-3ubuntu13.3` yoki undan yangi va xizmat yangilanishdan keyin qayta ishga tushgan" degan mezon retestda bahsni qoldirmaydi.

### Bir xil zaiflik, ko'p host

Bitta eski paket yigirma serverda bo'lsa, hisobotda yigirmata alohida topilma yozmang. Bitta topilma, ta'sirlangan aktivlar ro'yxati va umumiy sabab (masalan yangilash avtomatlashtirilmagan) ancha foydali. Ammo ro'yxatda har host'ning holati alohida qolsin: birida tuzatilgan bo'lsa, shu satr yopiladi.

Ildiz sababni izlash assessment'ni oddiy ro'yxatdan ajratadi. Nega bu paket eski qoldi? Avtomatik yangilash o'chirilganmi, server inventarda yo'qmi, egasi noma'lummi, o'zgarish oynasi yarim yilda bir marta ochiladimi? Javobga qarab tavsiya ham boshqacha bo'ladi.

### Qamrov o'lchovi

"Tarmoq skanerlandi" degan gap hech narsa bildirmaydi. O'lchanadigan savollar: scope'dagi nechta aktivdan nechtasi javob berdi, nechtasiga autentifikatsiya bilan kirildi, qaysilari o'tkazib yuborildi va nega. Qurilma (VPN appliance, printer, IoT) paket ro'yxatini bermaydi, Windows host'larda boshqa usul kerak. Bu bo'shliqlar hisobotning alohida bo'limiga yoziladi.

### Vaqt

Natija skan paytidagi holat. Ertaga yangi CVE e'lon qilinadi yoki kimdir xizmat ochadi. Shuning uchun hisobotga skan sanasi, ishlatilgan bazaning sanasi va manba manzili kiradi. SP 800-40r4 patchlashni profilaktik xizmat sifatida ko'rishni taklif qiladi: bir martalik tekshiruv emas, doimiy ish.

### Xizmatga xavf

SP 800-115 skanerlar tarmoqqa xalal berishi mumkinligini, ayniqsa DoS turidagi tekshiruvlarda, eslatadi. Eski qurilmalar oddiy probe'dan ham osilib qolishi mumkin. Shuning uchun RoE'da tezlik, vaqt oynasi, taqiqlangan tekshiruv turlari va to'xtatish uchun aloqa kishisi yoziladi (3 va 23-darslar).

### Qachon tayyor deyiladi

Jarayonning boshida chiqish mezonlarini kelishib oling: scope'dagi har aktiv "tekshirildi", "tekshirilmadi (sababi)" yoki "chiqarildi" holatida; har high va undan yuqori nomzod tasdiqlangan yoki "inconclusive" deb sababi bilan yozilgan; skan paytidagi hodisalar mijozga xabar qilingan; hisobot qoralamasidagi mijoz ma'lumotlari tozalangan. Aks holda ish vaqt tugaganda to'xtaydi va qaysi qismi ko'rilmagani noma'lum qoladi.

Kritik va ochiq ekspluatatsiya belgisi bor narsa topilsa, hisobot kuni kutilmaydi: RoE'dagi aloqa kishisiga darhol xabar beriladi (92-darsda batafsil).

### Assessment natijasi nimani anglatmaydi

Ro'yxat "ma'lum zaifliklar" ro'yxati. Ilovaning mantiqiy xatolari, noto'g'ri ruxsat tekshiruvi (masalan IDOR), zaif parol siyosati yoki AD'dagi xavfli huquq zanjiri skaner plaginlari bilan odatda ko'rinmaydi. Ular uchun 5-9 modullardagi usullar kerak. Hisobotda bu chegara ochiq aytiladi.

## Misol: laboratoriyada bir aylanish

> **Ta'lim maqsadida.** Zaiflik skani va ta'sirsiz tasdiqlash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Qamrov: nima ko'rildi

Skan ichki segment bo'ylab `corp` pozitsiyasidan yuritiladi. Avval qancha host borligini va skaner nechtasini ko'rganini solishtiramiz.

```pt run
const lab = pt.lab();
const inScope = lab.hosts.filter((h) => lab.eng.inScope(h.ip).ok);
const scan = lab.vuln.scan("10.20.0.0/16", { auth: true });
console.log(`scope ichida: ${inScope.length} host, skanerda: ${scan.hosts}`);
console.log(`autentifikatsiyali tekshiruvsiz: ${scan.notes.length}`);
console.log(scan.notes.slice(0, 3).join("\n"));
const out = lab.hosts.filter((h) => !lab.eng.inScope(h.ip).ok).map((h) => h.name);
console.log("scope tashqarisi:", out.join(", "));
```

```text
scope ichida: 15 host, skanerda: 15
autentifikatsiyali tekshiruvsiz: 9
api.avtopark.test: autentifikatsiyali tekshiruv yo'q (appliance yoki Windows), faqat tarmoq natijasi
mail.avtopark.test: autentifikatsiyali tekshiruv yo'q (appliance yoki Windows), faqat tarmoq natijasi
vpn.avtopark.test: autentifikatsiyali tekshiruv yo'q (appliance yoki Windows), faqat tarmoq natijasi
scope tashqarisi: status.avtopark.test, cdn.avtopark.test
```

Uch xil son uch xil narsani aytadi. Scope ichidagi hamma host skanga kirdi, lekin ularning bir qismida paket ro'yxati o'qilmadi: u yerda natija faqat tarmoqdan ko'rinadigan narsaga tayanadi. Scope tashqarisidagi uchinchi tomon host'lari skanerlanmadi va bu to'g'ri. Izoh matni "appliance yoki Windows" deydi; model inventari yo'q har qanday host uchun shu matnni chiqaradi, masalan `api` uchun ham. Real ishda sababni host bo'yicha aniqlang.

### Nomzodlardan topilmaga

Endi autentifikatsiyasiz skan natijasini olamiz va har nomzodni tasdiqlaymiz.

```pt run
const lab = pt.lab();
const scan = lab.vuln.scan("10.20.0.0/16");
const counts: Record<string, number> = {};
for (const f of scan.findings) {
  const s = lab.vuln.verify(f.id).status;
  counts[s] = (counts[s] ?? 0) + 1;
}
console.log(`nomzodlar: ${scan.findings.length}`);
pt.table(Object.entries(counts).map(([holat, soni]) => ({ holat, soni })));
const db = lab.vuln.verify("CVE-2024-10979@db01:5432");
console.log(db.evidence.join("\n"));
```

```text
nomzodlar: 14
 holat        | soni
--------------+------
 confirmed    | 9
 not-affected | 5
$ dpkg-query -W postgresql-16
postgresql-16	16.4-0ubuntu0.24.04.2
ubuntu-noble tuzatilgan versiya: 16.6-0ubuntu0.24.04.1
shart: PL/Perl (plperl) kengaytmasi o'rnatilgan bo'lishi kerak; o'rnatilmagan
```

O'n to'rt nomzoddan beshtasi paket versiyasi tekshirilgach tushib qoladi: bular OpenSSH banneriga asoslangan qatorlar. Mijozga xom ro'yxat yuborilsa, uchdan biridan ko'pi noto'g'ri bo'lardi.

`db01` dalilini diqqat bilan o'qing. Model holatni `confirmed` deb beradi, chunki u paket versiyasini tekshiradi. Dalilning oxirgi qatori esa shart (`plperl`) bajarilmaganini aytadi. Holat ustunini ko'chirib qo'yish yetmaydi: tahlilchi dalilni o'qiydi va "paket zaif, shart hozir yo'q" deb yozadi. Bu jarayonning avtomatlashtirib bo'lmaydigan qismi.

### Himoyachi nimani ko'radi

```pt run
const lab = pt.lab();
lab.vuln.scan("10.20.20.0/24", { auth: true });
const ev = lab.eng.telemetry;
for (const e of ev.filter((e) => e.host === "db01.srv.avtopark.test"))
  console.log(e.source, e.kind, e.data.user ?? e.data.signature);
console.log("jami logon:", lab.eng.events({ source: "auth", kind: "logon" }).length);
```

```text
ids vuln-scan zaiflik skaneri User-Agent va plagin so'rovlari
auth logon svc_vulnscan
jami logon: 4
```

IDS skaner imzosini ko'radi, server esa `svc_vulnscan` akkauntining SSH kalit bilan kirganini yozadi. SOC bu hodisani oldindan bilishi kerak: aks holda u haqiqiy hujum deb javob beradi yoki, bundan yomoni, "bu skaner" degan odat paydo bo'lib, haqiqiy kirish e'tibordan chetda qoladi. Kelishilgan manba manzili, akkaunt va vaqt oynasi yozma beriladi (deconfliction, 3-dars).

### Mashq: holatni aniqlash

```pt run
type F = { inScope: boolean; versionAffected: boolean; packageFixed: boolean | null; preconditionMet: boolean | null };

function triage(f: F): string {
  // TODO: ustuvorlik tartibida barcha holatlarni ajrating
  return f.versionAffected ? "tasdiqlangan" : "tegishli-emas";
}

console.log(triage({ inScope: true, versionAffected: true, packageFixed: true, preconditionMet: true }));
```

```pt test
check("uchinchi tomon nishoni", () => triage({ inScope: false, versionAffected: true, packageFixed: false, preconditionMet: true }) === "scope-tashqari");
check("versiya diapazonda emas", () => triage({ inScope: true, versionAffected: false, packageFixed: null, preconditionMet: null }) === "tegishli-emas");
check("backport qilingan paket", () => triage({ inScope: true, versionAffected: true, packageFixed: true, preconditionMet: true }) === "false-positive");
check("paket holati noma'lum", () => triage({ inScope: true, versionAffected: true, packageFixed: null, preconditionMet: true }) === "tekshirish-kerak");
check("shart noma'lum ham tekshirish talab qiladi", () => triage({ inScope: true, versionAffected: true, packageFixed: false, preconditionMet: null }) === "tekshirish-kerak");
check("shart yo'q va shart bor farqi", () => triage({ inScope: true, versionAffected: true, packageFixed: false, preconditionMet: false }) === "shart-bajarilmagan" && triage({ inScope: true, versionAffected: true, packageFixed: false, preconditionMet: true }) === "tasdiqlangan");
```

## Qachon qo'llamaslik kerak

**Ruxsat va egasi aniq bo'lmaganda.** Skan so'rov yuboradi va ba'zan tizimga kiradi. "Faqat zaiflik qidirdim" ruxsat o'rnini bosmaydi.

**Mo'rt yoki xavfsizlikka bog'liq qurilmalarda ehtiyotsiz.** Sanoat kontrolleri, tibbiy jihoz, eski printer faol skandan to'xtab qolishi mumkin. Bunday hollarda inventar va konfiguratsiya auditi, passiv kuzatuv yoki test stendi tanlanadi.

**Aktivlar ro'yxati yo'q bo'lganda natijani "to'liq" deb sotish.** Avval inventarni tuzing yoki hisobotda qamrov noma'lum deb yozing.

**Pentest o'rnida.** Mijoz "hujumchi ichki tarmoqqa o'ta oladimi" deb so'rasa, assessment bunga javob bermaydi.

**Tuzatish quvvati yo'q joyda oyma-oy minglab qator ishlab chiqarish.** Natija o'qilmaydi. Qamrovni toraytiring va avval eng xavfli sinfni yopish rejasini tuzing.

Yana bir keng tarqalgan noto'g'ri tasavvur: "Assessment o'tdi, demak xavfsizmiz." U faqat ma'lum sana, ma'lum manba va ma'lum bazaga nisbatan natija.

## Himoyachi nuqtai nazaridan

Jarayonni tashkilot o'zi ham yuritadi, va pentester tavsiyalari shunga ulanadi:

1. Har aktivga egasi va muhimlik darajasi yoziladi, inventar DNS, cloud va CMDB bilan solishtiriladi.
2. Skan akkaunti alohida, huquqi cheklangan, kaliti himoyalangan bo'ladi; uning boshqa vaqtdagi yoki boshqa manbadan kirishi ogohlantirish beradi. Keng huquqli skan akkaunti o'zi nishon.
3. Skan manbasi va vaqti SIEM'da belgilanadi, lekin butunlay o'chirib qo'yilmaydi: qoida shu manbadan kelgan kutilmagan amallarni baribir ko'rsatsin.
4. Har topilmaga muddat va javob turi belgilanadi; "qabul qilindi" holati imzo, sabab va qayta ko'rib chiqish sanasi bilan saqlanadi.
5. Ko'rsatkichlar: qamrov ulushi, tasdiqlangan topilmalarning yopilish vaqti, qayta ochilgan topilmalar soni.

Hisobotga metodologiya bo'limida yoziladi: skan turi, pozitsiya, akkaunt, sana, bazaning sanasi, qamrovdan tushib qolgan aktivlar va sabablari.

Jarayonning yetukligini bitta savol bilan sinash mumkin: kecha e'lon qilingan jiddiy zaiflik sizda qayerda borligini necha soatda aytasiz? Javob yangi skan boshlashdan emas, yangilangan inventar va paket ro'yxatini qidirishdan kelsa, sikl ishlayapti. Javob "avval serverlar ro'yxatini tuzamiz" bo'lsa, birinchi tavsiya skaner emas, inventar.

## Xulosa

- Skaner qatori nomzod; topilma dalil bilan tasdiqlanadi.
- Jarayon inventardan qayta tekshirishgacha yopiq sikl.
- Bo'sh natija qamrov isbotlanmaguncha "toza" degani emas.
- Holat ustunini emas, dalilni o'qing: paket zaif bo'lsa ham shart bajarilmagan bo'lishi mumkin.
- Skan iz qoldiradi; manba, akkaunt va vaqtni himoyachi oldindan bilishi kerak.
