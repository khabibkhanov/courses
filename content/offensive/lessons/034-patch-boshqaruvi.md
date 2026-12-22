---
n: 34
slug: patch-boshqaruvi
title: "Patch boshqaruvi va kompensatsion nazoratlar"
summary: "NIST SP 800-40r4 bo'yicha patch hayot sikli va risk javoblari, distributiv xavfsizlik e'lonlari va backport, maintenance guruhlari, muddatlar (BOD 26-04 va PCI DSS misolida), yangilab bo'lmaydigan tizim uchun kompensatsion nazorat va muddatli istisno. Laboratoriyada paket versiyalarini taqqoslash, autentifikatsiyali tekshiruv, telemetriya va patch holati mashqi."
duration: 55
sources:
  - id: nist-800-40r4
    note: "Patch boshqaruvi ta'rifi va preventive maintenance; risk javoblari (accept, mitigate, transfer, avoid); hayot sikli, prepare-implement-verify-monitor; maintenance group; favqulodda va yangilab bo'lmaydigan aktivlar ssenariylari"
  - id: ubuntu-usn
    note: "Ubuntu Security Notice: rasmiy paketda xavfsizlik muammosi tuzatilganda chiqadi, USN raqami"
  - id: cisa-bod-26-04
    note: "Muddat to'rt o'zgaruvchi bo'yicha: aktiv ochiqligi, KEV, avtomatlashtirish, texnik ta'sir; eng shoshilinch holat 3 kun va forensic triage"
  - id: pci-dss
    note: "6.3.3-talab: kritik zaifliklar uchun patch chiqqanidan keyin bir oy ichida o'rnatish"
quiz:
  - q: "`app01` da `sudo` `1.9.15p5-3ubuntu5`, Ubuntu 24.04 uchun tuzatilgan versiya `1.9.15p5-3ubuntu5.24.04.1`. Upstream `1.9.17p1` ga teng emas. Xulosa?"
    options:
      - "Zaif: upstream 1.9.17p1 dan kichik, shuning uchun yechim upstream'dan o'rnatish"
      - "Zaif: paket distributiv tuzatgan versiyadan kichik, uni yangilash lozim bo'ladi"
      - "Zaif emas: `1.9.15p5-3ubuntu5` asosiy versiyasi tuzatilgan paketniki bilan bir xil"
      - "Aniqlab bo'lmaydi: distributiv reviziyasi xavfsizlik holatini ko'rsatmaydi"
    answer: 1
    explain: "Distributiv tuzatishni backport qiladi, shuning uchun o'lchov distributivning tuzatilgan versiyasi. dpkg taqqoslashi bo'yicha 3ubuntu5 undan kichik."
  - q: "Zaif paketli VPN appliance uchun vendor patch hali chiqarmagan. Qaysi javob to'g'ri?"
    options:
      - "Patch chiqquncha hech narsa qilmaslik, chunki yechim vendor zimmasida"
      - "Topilmani yopish: patch mavjud bo'lmasa, uni bajarib ham bo'lmaydi"
      - "Vaqtinchalik cheklov va monitoring, egasi hamda qayta ko'rish sanasi bilan"
      - "Kirish cheklanmasdan, topilmaning CVSS balini pasaytirib qayta yozish"
    answer: 2
    explain: "Kompensatsion nazorat xavfni kamaytiradi, zaiflikni yo'qotmaydi. Shuning uchun u vaqtinchalik, egasi bor va patch chiqqanda almashtiriladi."
  - q: "Kompensatsion nazorat qo'yildi: db01 ga faqat app01 ulana oladi. Skaner topilmani baribir ko'rsatadi. Nima to'g'ri?"
    options:
      - "Skaner xato qilgan: nazorat qo'yilgani uchun topilmani o'chirish kerak"
      - "Zaiflik bor, nazorat uni cheklaydi: topilma ochiq qoladi, patch muddati ham"
      - "Topilma endi false positive: faqat app01 ulansa, paket zaif hisoblanmaydi"
      - "Skaner `db01` host'iga yetmasligi kerak, shunda topilma hisobotdan yo'qoladi"
    answer: 1
    explain: "False positive - zaiflik yo'qligi. Bu yerda zaiflik bor, faqat ekspluatatsiya qiyinlashgan. Ikkalasini aralashtirish keyinchalik firewall o'zgarganda xavfni unutishga olib keladi."
  - q: "Patch o'rnatildi, lekin xizmat qayta ishga tushirilmadi. Retest nimani tekshirishi kerak?"
    options:
      - "Faqat paket ro'yxatidagi versiyani: u yangi bo'lsa, zaiflik yopilgan"
      - "Faqat o'zgarish ticket'i yopilganini va mas'ulning tasdig'i borligini"
      - "Faqat xizmat banner'ini: undagi raqam ishlayotgan kodni isbotlab beradi"
      - "Yangi versiya diskda va ishlayotgan jarayonda kuchga kirganini"
    answer: 3
    explain: "NIST 800-40r4 verify bosqichi patch o'rnatilganini va kuchga kirganini tekshirishni talab qiladi. Diskdagi yangi fayl xotiradagi eski kutubxonani almashtirmaydi."
  - q: "BOD 26-04 muddatni belgilashda qaysi to'plamga qaraydi?"
    options:
      - "Ochiqlik, KEV holati, ekspluatatsiyani avtomatlashtirish, texnik ta'sir"
      - "CVSS base balli, CVSS Environmental balli, CVE yoshi va vendor reytingi"
      - "EPSS ehtimoli, EPSS percentile'i, public exploit soni va patch hajmi"
      - "Server yoshi, operatsion tizim turi, egasining bo'limi va zaxira nusxasi"
    answer: 0
    explain: "Direktiva to'rt o'zgaruvchi bo'yicha qaror qiladi. Bu AQSh federal idoralari uchun ko'rsatma; boshqa tashkilot uni namuna sifatida o'qiydi, majburiyat emas."
  - q: "Risk qabul qilindi (accept) deyilgan istisno qanday bo'lishi kerak?"
    options:
      - "Tizim egasi bilan og'zaki kelishilgan, yozma hujjat talab qilinmaydigan"
      - "Muddatsiz: tizimni yangilab bo'lmasa, qayta ko'rib chiqishdan ma'no yo'q"
      - "Egasi, asosi, nazorati va tugash sanasi yozilgan, qayta ko'riladigan"
      - "Pentester imzolaydigan: riskni topgan mutaxassis uni o'zi qabul qiladi"
    answer: 2
    explain: "Riskni tizim egasi qabul qiladi, pentester emas. Muddatsiz istisno vaqt o'tib unutiladi."
task:
  title: "Patch holatini aniqlash"
  prompt: |
    `patchState(item, today)` funksiyasini yozing. Natija:
    - `tuzatilgan`: o'rnatilgan versiya dpkg taqqoslashi bo'yicha `fixed` dan kichik emas
    - `istisno`: aks holda, amaldagi (`until` sanasi `today` dan kichik emas) va nazorati bo'sh bo'lmagan istisno bor
    - `kechikkan`: aks holda, `today` `deadline` dan keyin
    - `rejada`: qolgan holat
    Sanalar `YYYY-MM-DD`. Versiyalarni `pt.version.dpkg(a, b)` bilan taqqoslang.
  lang: ts
  starter: |
    type Item = {
      host: string; installed: string; fixed: string; deadline: string;
      exception?: { until: string; control: string };
    };

    function patchState(item: Item, today: string): "tuzatilgan" | "istisno" | "kechikkan" | "rejada" {
      // TODO: dpkg taqqoslash, istisno sharti va muddat
      return item.installed === item.fixed ? "tuzatilgan" : "rejada";
    }

    console.log(patchState({ host: "app01", installed: "1.9.15p5-3ubuntu5", fixed: "1.9.15p5-3ubuntu5.24.04.1", deadline: "2026-03-05" }, "2026-03-10"));
  solution: |
    type Item = {
      host: string; installed: string; fixed: string; deadline: string;
      exception?: { until: string; control: string };
    };

    function patchState(item: Item, today: string): "tuzatilgan" | "istisno" | "kechikkan" | "rejada" {
      if (pt.version.dpkg(item.installed, item.fixed) >= 0) return "tuzatilgan";
      const ex = item.exception;
      if (ex && ex.control.trim() !== "" && ex.until >= today) return "istisno";
      return today > item.deadline ? "kechikkan" : "rejada";
    }

    console.log(patchState({ host: "app01", installed: "1.9.15p5-3ubuntu5", fixed: "1.9.15p5-3ubuntu5.24.04.1", deadline: "2026-03-05" }, "2026-03-10"));
  solutionNotes: |
    - Versiyani matn sifatida solishtirmang: `dpkg` taqqoslashi epoch, `~` va raqamli qismlarni to'g'ri hisoblaydi.
    - Tuzatilgan holat istisnodan ustun: patch qo'yilgan bo'lsa istisno kerak emas.
    - Nazoratsiz yoki muddati o'tgan istisno hisobga olinmaydi.
    - ISO sana satrlari leksikografik tartibda ham to'g'ri taqqoslanadi.
  checklist:
    - "versiya dpkg bilan taqqoslanadi"
    - "istisno muddat va nazorat bilan"
    - "muddat o'tsa kechikkan"
    - "tuzatilgan paket har doim tuzatilgan"
---

## Muammo

Avtopark'ga hisobot topshirilganiga ikki hafta bo'ldi. IT bo'limi javobi: "Hammasini yangiladik". Retest'da `app01` da `sudo` eski versiyada turibdi, `dev-panel` hali internetdan ochiq, VPN qurilmasi uchun esa vendor patch'i chiqmagan ekan. Bundan tashqari, kimdir bir serverda paketni yangilagan, lekin xizmatni qayta ishga tushirmagan.

Bu holat pentester uchun ham, mijoz uchun ham tanish. "Yangilang" degan tavsiya ish rejasi emas. Qaysi aktiv, qaysi versiyaga, qachongacha, kim bajaradi, yangilab bo'lmasa nima qilinadi va bajarilgani qanday isbotlanadi: bu savollar javobsiz qolsa, topilma keyingi yilgi hisobotda ham chiqadi.

## Asosiy g'oya

NIST SP 800-40 Rev. 4 **patch boshqaruvi**ni patch, yangilash va versiya ko'tarishlarni aniqlash, prioritetlash, olish, o'rnatish va tekshirish jarayoni deb ta'riflaydi. Uni profilaktik texnik xizmat sifatida qaraydi: bu ixtiyoriy ish emas, texnologiyadan foydalanishning doimiy xarajati.

### Risk javobi to'rtta

Zaiflik topilganda patch yagona javob emas. 800-40r4 to'rt javobni sanaydi:

| Javob | Ma'nosi | Avtopark misoli |
|---|---|---|
| Mitigate | Zaiflikni yo'qotish (patch, funksiyani o'chirish) yoki qo'shimcha nazorat qo'yish | `sudo` paketini yangilash |
| Avoid | Hujum yuzasini yo'qotish: dasturni o'chirish, aktivni chiqarish | Eski test panelini o'chirish |
| Transfer | Oqibatni bo'lishish: sug'urta, vendor boshqaradigan SaaS | Status sahifasini provayderda saqlash |
| Accept | Mavjud nazoratga tayanib riskni qoldirish | Izolyatsiyalangan qurilma, muddati bilan |

Qarorni aktiv egasi qabul qiladi. Pentester dalil va variantlarni beradi, lekin riskni uning nomidan qabul qilmaydi.

### Hayot sikli

800-40r4 da zaiflikni boshqarish sikli: yangi zaiflik qaysi aktivga ta'sir qilishini bilish, javobni rejalashtirish, javobni bajarish. Bajarishning o'zi tayyorlash (prioritet, jadval, patch'ni olish va sinash), o'rnatish, tekshirish va doimiy kuzatishdan iborat. Birinchi qadam inventarsiz ishlamaydi: qaysi serverda qaysi paket borligini bilmasangiz, e'lon chiqqanini o'qish foyda bermaydi (15 va 29-darslar).

**Maintenance group** - texnik xizmat ehtiyoji bir xil aktivlar guruhi: masalan, mobil xodimlar noutbuklari, lokal serverlar, internetga qaragan konteynerlar. Har guruhga o'z jadvali, sinov tartibi va qaytarish (rollback) rejasi beriladi. NIST alohida aktivlarni "istisno" deb belgilash o'rniga shunday guruhlarni tavsiya qiladi: istisnolar ro'yxati tezda qarovsiz qoladi.

## Chuqurroq: versiya, muddat va patch bo'lmagan holat

### Distributiv e'loni va backport

Ubuntu rasmiy paketdagi xavfsizlik muammosi tuzatilganda **Ubuntu Security Notice** (USN) chiqaradi. Distributiv odatda upstream'ning yangi versiyasiga o'tmaydi, tuzatishni o'z versiyasiga ko'chiradi (backport). Shuning uchun `openssh-server` `1:9.6p1-3ubuntu13.5` upstream raqami bo'yicha eski ko'rinsa ham tuzatilgan bo'lishi mumkin (29 va 32-darslar). Patch hisobotida tuzatilgan versiyani distributiv bo'yicha ko'rsating, aks holda administrator mavjud bo'lmagan versiyani qidiradi.

Versiya taqqoslash matn taqqoslash emas. `dpkg` qoidasida epoch (`1:`) hammasidan ustun, `~` oxiridan ham oldin turadi, raqamli qismlar son sifatida solishtiriladi.

### Muddat

Muddat tashkilot siyosati bilan belgilanadi. Ikki tashqi yo'riq ko'p uchraydi. AQSh'ning CISA BOD 26-04 direktivasi federal fuqarolik idoralari uchun muddatni to'rt o'zgaruvchi bo'yicha belgilaydi: aktiv internetga ochiqmi, CVE KEV katalogida bormi, ekspluatatsiyani avtomatlashtirish mumkinmi va texnik ta'sir qisman yoki to'liq boshqaruvmi. Eng shoshilinch holatda muddat 3 kun va forensic triage (buzilish belgilarini tekshirish) talab qilinadi, eng past holatda tuzatish tizimning navbatdagi yangilanishida bajariladi. PCI DSS karta ma'lumoti muhiti uchun 6.3.3-talabda kritik zaifliklar patch'ini chiqqanidan keyin bir oy ichida o'rnatishni talab qiladi. Ikkalasi ham o'z doirasida majburiy. Avtopark uchun ular namuna: mijoz o'z siyosatini yozadi, siz unga mos kelmaydigan joyni ko'rsatasiz.

KEV'dagi zaiflik uchun forensic savol alohida: patch o'rnatildi, lekin hujumchi undan oldin kirib ulgurmaganmi? Patch eskidan qolgan sessiyani, yangi hisobni yoki o'zgartirilgan faylni yo'qotmaydi. VPN kabi qurilmalarda yangilashdan keyin sessiya va parollarni almashtirish tavsiyasi shu sababli yoziladi.

### Kompensatsion nazorat

Patch yo'q yoki hozir o'rnatib bo'lmaydigan holat ikki xil. Favqulodda holat: zaiflik faol ishlatilmoqda, patch kutilmoqda; vaqtinchalik choralar qo'yiladi (funksiyani o'chirish, aktivni ajratish). Yangilab bo'lmaydigan aktiv: eski qurilma yoki sanoat tizimi; uzoq muddatli chora sifatida mikrosegmentatsiya va izolyatsiya ishlatiladi va ular vaqti-vaqti bilan qayta baholanadi.

**Kompensatsion nazorat** zaiflikni yo'qotmaydi, unga yetib borishni yoki ta'sirni kamaytiradi: firewall qoidasi, WAF qoidasi ("virtual patch" deb ham ataladi), funksiyani o'chirish, MFA, kuchaytirilgan monitoring. Har biri uchun to'rt narsa yoziladi: nimani to'sadi (va nimani to'smaydi), ishlayotgani qanday isbotlanadi, kim egasi, qachon tugaydi. WAF qoidasi bitta yo'lni to'sib, boshqa yo'lni ochiq qoldirishi mumkin, shuning uchun u patch o'rniga emas, patch'gacha bo'lgan ko'prik.

### Tekshirish

"O'rnatildi" va "kuchga kirdi" bir xil emas. Paket menejeri yangi faylni diskka yozadi, ishlayotgan jarayon esa eski kutubxonani xotirada ushlab turishi mumkin. Yadro yangilanishi qayta yuklashsiz ishlamaydi. Tekshiruv versiya, qayta ishga tushirish holati va iloji bo'lsa xizmat javobini birga qaraydi.

### Muddatdan oldin kelishiladigan narsalar

Patch siyosati texnik hujjatdan ko'ra ko'proq kelishuv hujjati. Kamida quyidagilar yozilmasa, muddat amalda ishlamaydi. Muddat qachondan sanaladi: vendor e'lon chiqargan kundan, tashkilot xabar topgan kundan yoki skaner ko'rgan kundan? Bu uch sana orasida haftalar bo'lishi mumkin, va "biz muddat ichidamiz" degan bahs odatda shu yerda boshlanadi. Kim tasdiqlaydi: xizmatni to'xtatadigan o'rnatish uchun biznes egasining roziligi kerakmi? Favqulodda yo'l qanday: tunda faol ishlatilayotgan zaiflik chiqsa, kim oddiy navbatni chetlab qaror qiladi? Muvaffaqiyatsiz o'rnatishdan keyin nima bo'ladi: orqaga qaytarish tekshirilganmi?

Pentester bu savollarga javob bermaydi, lekin ularni so'raydi. Takrorlanayotgan eski paketlar ko'pincha administratorning dangasaligidan emas, texnik xizmat oynasi hech kimga berilmaganidan kelib chiqadi. Hisobotda "`db01` yangilanmagan" deb emas, "`db01` uchun maintenance oynasi va egasi belgilanmagan, natijada paket eski qolgan" deb yozish sababni ko'rsatadi.

### Qo'llab-quvvatlash muddati

Patch jarayonining jim ishlamay qoladigan joyi - vendor qo'llab-quvvatlashi tugagan dastur yoki operatsion tizim. Skaner unda "yangilanish yo'q" holatini ko'rsatishi mumkin, chunki yangi e'lon chiqmaydi, va bu toza natijaga o'xshaydi. Aslida esa topilgan zaiflik tuzatilmaydi. Shuning uchun inventarda har aktiv yonida versiya bilan birga qo'llab-quvvatlash tugash sanasi turishi kerak. Sana yaqinlashgan aktiv uchun reja oldindan yoziladi: ko'tarish, almashtirish yoki o'chirish. Uchalasi ham vaqt va pul talab qiladi, shuning uchun qarorni muddat tugagan kuni emas, byudjet rejalashtirilayotganda so'rash kerak.

Konteyner va cloud muhitida patch ko'rinishi boshqacha: ishlayotgan konteynerga paket o'rnatilmaydi, yangi image yig'iladi va eski nusxalar almashtiriladi. Tekshiruv ham image'ga emas, hozir ishlayotgan nusxaga qaratiladi: image tuzatilgan, lekin deployment yangilanmagan holat "o'rnatildi, kuchga kirmadi" xatosining boshqa ko'rinishi. Virtual mashina shablonlari va zaxira nusxalar ham inventarga kiradi, aks holda tiklangan server eski zaiflik bilan qaytadi.

## Misol: laboratoriyada patch holati

> **Ta'lim maqsadida.** Server paketlarini autentifikatsiyali zaiflik skani bilan tekshirish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Inventar bo'yicha patch jadvali

Avval mijoz bergan paket ro'yxatidan boshlaymiz. Bu passiv hisoblash: hech qaysi server'ga so'rov ketmaydi.

```pt run
const lab = pt.lab();
const fixed = lab.vuln.advisory("CVE-2025-32463").distroFixed;
const rows = ["www", "app01", "db01", "mon01", "dev-panel"].map((h) => {
  const inv = lab.vuln.inventory(h);
  const fix = fixed[inv.distro].version;
  const have = inv.packages.sudo;
  const state = fix === "0" ? "ta'sirlanmagan" : pt.version.dpkg(have, fix) >= 0 ? "tuzatilgan" : "zaif";
  return { host: h, distro: inv.distro, sudo: have, holat: state };
});
pt.table(rows);
```

```text
 host      | distro       | sudo                      | holat
-----------+--------------+---------------------------+----------------
 www       | ubuntu-noble | 1.9.15p5-3ubuntu5.24.04.1 | tuzatilgan
 app01     | ubuntu-noble | 1.9.15p5-3ubuntu5         | zaif
 db01      | ubuntu-noble | 1.9.15p5-3ubuntu5.24.04.1 | tuzatilgan
 mon01     | ubuntu-noble | 1.9.15p5-3ubuntu5.24.04.1 | tuzatilgan
 dev-panel | ubuntu-jammy | 1.9.9-1ubuntu2.4          | ta'sirlanmagan
```

Faqat `app01` eski paketda. `dev-panel` versiya raqami eng kichik bo'lsa ham ta'sirlanmagan: u boshqa distributiv versiyasi va zaif kod unda yo'q. Raqamni ko'rib "eskirgan, demak zaif" degan qoida shu yerda sinadi.

### Autentifikatsiyali tekshiruv

```pt run
const lab = pt.lab();
const scan = lab.vuln.scan("10.20.20.0/24", { auth: true });
for (const f of scan.findings.filter((x) => x.confidence === "package")) console.log(f.id, f.cvss.score, f.note ?? "");
console.log("tozalangan:", scan.cleared.length);
```

```text
CVE-2025-32463@app01 9.3 
CVE-2024-10979@db01:5432 8.8 shart: PL/Perl (plperl) kengaytmasi o'rnatilgan bo'lishi kerak; plperl o'rnatilmagan
tozalangan: 6
```

Ikki paket topilmasi qoldi: `app01` da `sudo` va `db01` da PostgreSQL. Ikkinchisida eslatma bor: zaiflik `plperl` kengaytmasini talab qiladi, u o'rnatilmagan. Patch baribir kerak (kengaytma ertaga o'rnatilishi mumkin), lekin muddat va shoshilinchlik shu holatga qarab yoziladi.

```pt run
const lab = pt.lab();
lab.vuln.scan("app01.srv.avtopark.test", { auth: true });
for (const e of lab.eng.telemetry) console.log(e.source, e.kind, e.data.user ?? e.data.signature ?? "");
```

```text
ids vuln-scan zaiflik skaneri User-Agent va plagin so'rovlari
auth logon svc_vulnscan
```

Autentifikatsiyali skan `svc_vulnscan` hisobi bilan haqiqatan server'ga kiradi. SOC bu hisobni, uning manba manzilini va skan oynasini bilishi kerak, aks holda qonuniy tekshiruv intsidentga aylanadi yoki, yomonrog'i, hisob shubhali kirishlar uchun niqob bo'lib qoladi. Hisobga faqat o'qish huquqi va kalit bilan kirish bering, skan tugagach kalitni o'chiring.

### Kompensatsion nazoratni tekshirish

`db01` patch'i texnik xizmat oynasini kutmoqda. Mijoz aytadi: "bazaga faqat ilova segmentidan yetiladi". Buni so'z bilan emas, o'lchov bilan tekshiramiz.

```pt run
const lab = pt.lab();
for (const from of ["internet", "corp", "dmz"] as const) {
  console.log(from, lab.net.from(from).probe("db01", 5432).state);
}
```

```text
internet filtered
corp filtered
dmz open
```

Internet va ofisdan yo'l yopiq, DMZ'dan ochiq. Demak nazorat qisman: DMZ'dagi buzilgan host bazaga yetadi. Istisno yozuvida shu cheklov aniq turishi va qoida faqat ilova serveriga toraytirilishi kerak.

### Mashq: patch holati

```pt run
type Item = {
  host: string; installed: string; fixed: string; deadline: string;
  exception?: { until: string; control: string };
};

function patchState(item: Item, today: string): "tuzatilgan" | "istisno" | "kechikkan" | "rejada" {
  // TODO: dpkg taqqoslash, istisno sharti va muddat
  return item.installed === item.fixed ? "tuzatilgan" : "rejada";
}

console.log(patchState({ host: "app01", installed: "1.9.15p5-3ubuntu5", fixed: "1.9.15p5-3ubuntu5.24.04.1", deadline: "2026-03-05" }, "2026-03-10"));
```

```pt test
const base = { host: "db01", installed: "16.4-0ubuntu0.24.04.2", fixed: "16.6-0ubuntu0.24.04.1", deadline: "2026-04-01" };
check("yangilangan paket tuzatilgan", () => patchState({ ...base, installed: "16.6-0ubuntu0.24.04.1", deadline: "2026-01-01" }, "2026-03-10") === "tuzatilgan");
check("epoch hisobga olinadi", () => patchState({ ...base, installed: "1:8.9p1-3ubuntu0.10", fixed: "9.9p1-1" }, "2026-03-10") === "tuzatilgan");
check("muddat o'tmagan", () => patchState(base, "2026-03-10") === "rejada");
check("muddat o'tgan", () => patchState(base, "2026-04-02") === "kechikkan");
check("amaldagi istisno", () => patchState({ ...base, exception: { until: "2026-05-01", control: "pg_hba faqat app01" } }, "2026-04-15") === "istisno");
check("muddati o'tgan yoki nazoratsiz istisno", () => patchState({ ...base, exception: { until: "2026-04-10", control: "firewall" } }, "2026-04-15") === "kechikkan" && patchState({ ...base, exception: { until: "2026-05-01", control: "" } }, "2026-04-15") === "kechikkan");
```

Mashqdagi `istisno` holati ataylab qattiq: nazorat matni bo'sh bo'lsa yoki muddat o'tsa, topilma yana navbatga qaytadi. Real tizimda bunga nazorat ishlayotganini oxirgi marta kim va qachon tekshirgani degan maydon ham qo'shiladi.

## Qachon qo'llamaslik kerak

- Patch'ni sinovsiz va qaytarish rejasisiz production'ga qo'ymang. Shoshilinch holatda ham kichik guruhdan boshlash va snapshot olish imkonini qarang.
- Pentester mijoz serveriga patch o'rnatmaydi: bu holatni o'zgartirish va RoE'dan tashqari (278-4 doirasiga tushishi mumkin, kurs talqini).
- Kompensatsion nazoratni topilmani yopish usuli sifatida ishlatmang. Topilma "nazorat ostida" bo'ladi, "tuzatilgan" emas.
- BOD 26-04 yoki PCI DSS muddatini tashkilot ularning doirasiga kirmasa, qonun talabi sifatida taqdim etmang.
- Patch mavjud bo'lmagan "qo'llab-quvvatlanmaydigan" tizimda kutish javob emas: chiqarish rejasi va izolyatsiya kerak.

## Himoyachi nuqtai nazaridan

O'lchanadigan ko'rsatkichlar: patch chiqqanidan o'rnatilgungacha o'rtacha vaqt (maintenance guruhi bo'yicha), muddati o'tgan topilmalar soni, amaldagi istisnolar va ularning tugash sanalari, inventarga kirmagan aktivlar. Ko'rsatkich faqat yopilgan ticket sonini sanasa, "o'rnatildi, lekin kuchga kirmadi" holati ko'rinmaydi.

Server egasi holatni o'zi tekshiradi:

```bash
dpkg-query -W sudo openssh-server      # o'rnatilgan versiya
apt-get -s upgrade                     # nima yangilanishi mumkin (simulyatsiya)
test -f /var/run/reboot-required && cat /var/run/reboot-required
```

Hisobotdagi tavsiya shunday ko'rinadi: aktiv, hozirgi va tuzatilgan versiya, muddat, egasi, patch'gacha nazorat, retest usuli. "Barcha tizimlarni yangilab turing" degan bitta jumla tavsiya hisoblanmaydi.

Mijozga beriladigan oylik ko'rinish sodda bo'lishi mumkin: nechta topilma muddatida yopildi, nechtasi muddatidan o'tdi va nega, qaysi istisnolar keyingi oyda tugaydi. Uchinchi ro'yxat eng foydalisi, chunki u muddat tugashidan oldin harakat qilishga imkon beradi. Kechikish sabablari takrorlansa (oyna yo'q, sinov muhiti yo'q, vendor javob bermayapti), bular alohida boshqaruv muammosi sifatida ko'tariladi.

## Xulosa

- Patch boshqaruvi profilaktik xizmat; inventarsiz e'londan foyda yo'q.
- Risk javobi to'rtta, qaror aktiv egasiniki; har istisnoning egasi, nazorati va muddati bor.
- Versiyani distributivning tuzatilgan versiyasi bilan dpkg qoidasida solishtiring.
- Kompensatsion nazorat zaiflikni yo'qotmaydi; uning haqiqatan ishlashi o'lchanadi.
- Patch o'rnatilgani emas, kuchga kirgani retest qilinadi; KEV holatida oldin buzilganlik ham tekshiriladi.
