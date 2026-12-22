---
n: 100
slug: capstone-hisobot
title: "Capstone: yakuniy hisobot"
summary: "Avtopark engagement'i hisobot bilan yopiladi: executive summary, scope va cheklovlar, dalilli topilmalar, risk matritsasi, tuzatish yo'l xaritasi va retest rejasi. Topshirishdan oldingi sifat tekshiruvi mashqi, butun kursning qisqa takrori, karyera yo'nalishlari va keyingi qadamlar."
duration: 60
sources:
  - id: ptes-reporting
    note: "Hisobotning ikki asosiy qismi: executive summary va technical report; background, umumiy holat, risk darajasi, tavsiyalar va yo'l xaritasi g'oyasi"
  - id: nist-800-115
    note: "Hisobot bosqichi: natijalarni tahlil qilish, sabablarni aniqlash va kamaytirish choralarini taklif qilish"
  - id: owasp-risk-rating
    note: "Risk ehtimollik va ta'sir ko'paytmasi sifatida baholanadi va biznesga moslanadi"
quiz:
  - q: "Executive summary'ning birinchi abzasida nima turishi kerak?"
    options:
      - "Sinovda ishlatilgan barcha vositalar, ularning versiyalari va sozlamalari ro'yxati"
      - "Maqsadlarga javob: nima mumkin bo'ldi, biznesga qanday ta'sir qildi va eng shoshilinch ish"
      - "Barcha topilmalarning to'liq CVSS vektorlari va har bir metrikaning izohi"
      - "Skan qilingan hostlar, ochiq portlar va aniqlangan xizmatlarning to'liq jadvali"
    answer: 1
    explain: "PTES executive summary'ni dasturni boshqaradiganlar uchun yozishni aytadi. Vositalar, vektorlar va portlar texnik qism yoki ilovaga tegishli."
  - q: "Mijoz \"tuzatdik\" deb xat yubordi, lekin dalil yo'q. Retest jadvalida nima yoziladi?"
    options:
      - "Tekshirilmagan: dalil yoki qayta tekshiruvsiz yopilmaydi"
      - "fixed: mijozning yozma xati yetarli dalil hisoblanadi"
      - "risk-accepted: mijoz xat bilan xavfni o'ziga olgan"
      - "Topilma reestr va hisobotdan butunlay o'chiriladi"
    answer: 0
    explain: "Yopish dalil talab qiladi (93-dars). Qabul qilingan risk esa egasi imzolagan alohida qaror, \"tuzatdik\" degan xat emas."
  - q: "CVSS bali o'rta bo'lgan authorization xatosini hisobotda \"yuqori\" deb qo'ymoqchisiz. Qaysi yondashuv to'g'ri?"
    options:
      - "CVSS ballining o'zini yuqori diapazonga tushadigan qilib qo'lda o'zgartirib qo'yish"
      - "Ziddiyat ko'rinmasligi uchun CVSS vektori va ballini hisobotdan butunlay olib tashlash"
      - "Jiddiylikni doim ballga teng qoldirish: CVSS'dan farq qiladigan baho qo'yib bo'lmaydi"
      - "Ball vektor bo'yicha qoladi, jiddiylik esa biznes konteksti va yozilgan sababi bilan belgilanadi"
    answer: 3
    explain: "CVSS texnik jiddiylikni o'lchaydi, risk esa mijoz kontekstiga bog'liq (90-dars). Ballni qo'lda o'zgartirish takrorlanmaydigan natija beradi."
  - q: "Hisobotda \"Sinov davomida boshqa zaiflik yo'q\" degan gap nega xato?"
    options:
      - "Jumla juda qisqa: unga sinalgan hostlarning nomi va manzili qo'shilishi kerak"
      - "Bunday xulosani pentester emas, mustaqil tashqi auditor yoza oladi"
      - "Vaqt, scope va usul cheklangan: topilmaslik zaiflik yo'qligini isbotlamaydi"
      - "Hisobotda \"zaiflik\" so'zi o'rniga doim \"risk\" atamasi ishlatilishi kerak"
    answer: 2
    explain: "To'g'risi: kelishilgan scope va muddatda, shu usullar bilan shular topildi, shular sinalmadi."
  - q: "Hisobot faylini mijozga yuborishda qaysi amal to'g'ri?"
    options:
      - "Kelishilgan xavfsiz kanalda, cheklangan odamlarga, sirlarni niqoblab yuborish"
      - "Barcha xodimlar xabardor bo'lishi uchun oddiy email ilovasi qilib tarqatish"
      - "Shaffoflik va keyingi audit qulayligi uchun ochiq repository'ga joylab qo'yish"
      - "Tez ko'rinishi uchun sahifalarni skrinshot qilib, umumiy ish chatiga tashlash"
    answer: 0
    explain: "Hisobot zaifliklar xaritasi. Uzatish va saqlash RoE'dagi ma'lumot bilan ishlash bandiga bo'ysunadi (8 va 91-darslar)."
  - q: "Kursni tugatgan mutaxassis tanishining saytida zaiflik borligini sezdi. Eng to'g'ri harakat qaysi?"
    options:
      - "Kursda o'rgangan usullar bilan saytni to'liq sinab, natijani egasiga ko'rsatish"
      - "Egasi tezroq tuzatishi uchun zaiflikni ijtimoiy tarmoqda ochiq e'lon qilib qo'yish"
      - "Zaiflik haqiqiyligini isbotlash uchun ma'lumot yuklab olib, egasiga dalil yuborish"
      - "Sinamasdan egasiga xabar berib, sinov uchun yozma ruxsat so'rash"
    answer: 3
    explain: "Kurs tugashi ruxsat bermaydi. Ruxsatsiz sinov va ma'lumot yuklash 2-darsdagi moddalar doirasiga tushishi mumkin, oshkor qilish esa jarayon bilan bo'ladi (94-dars)."
task:
  title: "Hisobotni topshirishdan oldin tekshirish"
  prompt: |
    `gate(report)` funksiyasini yozing. Kirish: `{ findings, limitations, notTested }`, har topilma `{ id, severity, evidence, recommendation, owner }`. Muammolar ro'yxatini **shu tartibda** qaytaring:

    1. Har topilma bo'yicha, kiritilgan tartibda: `evidence` bo'sh bo'lsa `"<id>:dalil"`; `recommendation` bo'sh satr bo'lsa `"<id>:tavsiya"`; `severity` `"critical"` yoki `"high"` va `owner` bo'sh bo'lsa `"<id>:egasi"`.
    2. `limitations` bo'sh bo'lsa: `"cheklovlar"`.
    3. `notTested` bo'sh bo'lsa: `"sinalmagan"`.

    Muammo yo'q bo'lsa bo'sh massiv. Starter faqat dalilni tekshiradi.
  lang: ts
  starter: |
    type F = { id: string; severity: "critical" | "high" | "medium" | "low"; evidence: string[]; recommendation: string; owner: string };
    type Report = { findings: F[]; limitations: string[]; notTested: string[] };

    function gate(report: Report): string[] {
      const out: string[] = [];
      for (const f of report.findings) {
        if (!f.evidence.length) out.push(f.id + ":dalil");
        // TODO: tavsiya va egasi
      }
      // TODO: cheklovlar va sinalmagan ro'yxati
      return out;
    }

    console.log(JSON.stringify(gate({
      findings: [{ id: "AVP-03", severity: "high", evidence: [], recommendation: "", owner: "" }],
      limitations: [], notTested: ["mail"],
    })));
  solution: |
    type F = { id: string; severity: "critical" | "high" | "medium" | "low"; evidence: string[]; recommendation: string; owner: string };
    type Report = { findings: F[]; limitations: string[]; notTested: string[] };

    function gate(report: Report): string[] {
      const out: string[] = [];
      for (const f of report.findings) {
        if (!f.evidence.length) out.push(f.id + ":dalil");
        if (!f.recommendation) out.push(f.id + ":tavsiya");
        if ((f.severity === "critical" || f.severity === "high") && !f.owner) out.push(f.id + ":egasi");
      }
      if (!report.limitations.length) out.push("cheklovlar");
      if (!report.notTested.length) out.push("sinalmagan");
      return out;
    }

    console.log(JSON.stringify(gate({
      findings: [{ id: "AVP-03", severity: "high", evidence: [], recommendation: "", owner: "" }],
      limitations: [], notTested: ["mail"],
    })));
  solutionNotes: |
    - Tekshiruv sifatni to'liq o'lchamaydi: u faqat unutilgan bandlarni ushlaydi, matnni odam o'qiydi.
    - Egasi faqat yuqori darajalarda majburiy: ular muddatli tuzatish talab qiladi.
    - `notTested` bo'sh bo'lishi deyarli har doim xato: hamma narsa sinalgan engagement kam uchraydi.
    - Tartib barqaror, shuning uchun ikki qoralamani solishtirish oson.
  checklist:
    - "Har topilmaning kamchiliklari dalil, tavsiya, egasi tartibida"
    - "medium va low uchun egasi majburiy emas"
    - "cheklovlar va sinalmagan oxirida"
    - "To'liq hisobot uchun bo'sh massiv"
---

## Muammo

Ikki haftalik ish tugadi: aktivlar ro'yxati, tasdiqlangan topilmalar, AD yo'li, aniqlash jadvali, qaytarilgan test artefaktlari. Mijoz bularning hech birini ko'rmagan. U bitta hujjat oladi va shu hujjat bo'yicha pul ajratadi, ishlarni taqsimlaydi va yirik mijoziga javob beradi. Hisobot yomon bo'lsa, ish ham yomon hisoblanadi.

Tipik xatolar: executive summary o'rnida vositalar ro'yxati, texnik qismda dalilsiz gaplar, tavsiya o'rnida "xavfsizlikni kuchaytirish kerak", sinalmagan qismlar haqida sukut va ichida ochiq parol qolgan skrinshot.

## Asosiy g'oya

### Ikki o'quvchi, ikki qism

PTES hisobotni ikki asosiy qismga ajratadi: executive summary va technical report. Birinchisi dasturni boshqaradiganlar uchun: maqsad, umumiy holat, risk darajasi, asosiy sabablar, yo'l xaritasi. Ikkinchisi tuzatadiganlar uchun: scope, usul, har topilmaning dalili va tavsiyasi (88 va 89-darslar).

Avtopark hisobotining tuzilishi:

| Bo'lim | Mazmun | Manba dars |
|---|---|---|
| Executive summary | Uch maqsadga javob, eng muhim uch ish | 88 |
| Scope va RoE | 96-darsdagi hujjat va o'zgarishlar | 3, 96 |
| Metodologiya va cheklovlar | Assumed breach, sinalmagan qismlar | 4, 96 |
| Topilmalar | AVP-01 dan boshlab, dalil va tavsiya bilan | 89, 98 |
| Aniqlash natijasi | detected, logged, missed jadvali | 99 |
| Yo'l xaritasi va retest | Muddat, egasi, tekshirish usuli | 90, 93 |
| Ilovalar | Logbook, qaytarilgan artefaktlar, negativ natijalar | 7, 87 |

### Maqsadlarga javob

96-darsdagi uch maqsad executive summary'ning skeleti:

1. Tashqaridan mijoz ma'lumotiga yetish: ha, tenantlar orasida faktura o'qiladi va ochiq bucket bor.
2. Dispetcher darajasidan yuqoriga: ha, domen nazoratigacha konfiguratsiya yo'li mavjud.
3. Monitoring: qisman, kelishilgan 15 protseduradan 9 tasida alert chiqdi, ilova mantig'idagi buzilish ko'rinmadi.

Uch gap direktorga qaror uchun yetadi. Qolgan hamma narsa shu javoblarni asoslaydi.

## Chuqurroq: risk, yo'l xaritasi, sifat

### Risk matritsasi

OWASP Risk Rating riskni ehtimollik va ta'sir birikmasi sifatida baholaydi va modelni biznesga moslashni aytadi. Laboratoriyadagi 5x5 matritsa shu g'oyaning soddalashtirilgan kurs modeli, standart emas. Ehtimollik va ta'sir bahosini kim va nimaga asoslanib qo'ygani ko'rsatiladi (90-dars).

### Tizimli tavsiya

NIST SP 800-115 natijalardan sabablarni aniqlash va kamaytirish choralarini taklif qilishni aytadi. Avtopark'da yakka tuzatishlar ortida to'rtta sabab bor: tashqi aktivlar inventari yo'q (unutilgan panel, egasiz CNAME), ilovada obyekt egasi tekshiruvi standart emas, imtiyozli akkauntlar quyi qurilmalarga kiradi, sirlar kod va fayllarda saqlanadi. Yo'l xaritasi uch to'lqinli:

- **Shu hafta**: sizgan kalitni bekor qilish (bajarilganini tekshirish), ochiq bucket, tashqi panel va VPN yangilanishi.
- **Bir oy**: authorization tekshiruvi, AD yo'lidagi bo'g'inlar, Redis autentifikatsiyasi.
- **Chorak**: host va cloud bazaviy holati kod sifatida, log manbalari va qoidalar, sirlar boshqaruvi.

Muddatlar mijoz bilan kelishiladi: hisobot taklif qiladi, egasi qaror qiladi.

### Sifat va uzatish

Topshirishdan oldin boshqa mutaxassis hisobotni o'qiydi: dalil topilmani isbotlaydimi, tavsiya bajarib bo'ladimi, sir qolmaganmi. Avtomatik redaksiya yordamchi, kafolat emas: ism, davlat raqami kabi ma'lumotlar regex'ga tushmasligi mumkin (91-dars). Fayl kelishilgan xavfsiz kanal bilan yuboriladi, keyin debrief o'tkaziladi (92-dars).

### Topilma qanday o'qiladi

AVP-03 ni to'liq yozilgan holda ko'ring. Sarlavha muammo va obyektni aytadi: "Tenant fakturasi boshqa tenant akkaunti bilan o'qiladi". Ta'sir biznes tilida: bir mijoz boshqa mijozning to'lov ma'lumotini ko'radi, bu shartnoma va shaxsga doir ma'lumot masalasi. Dalil: qaysi sinov akkaunti, qaysi so'rov, qaysi status, qachon. Takrorlash sharti: ikki tenant akkaunti va boshqa tenant obyekt identifikatori. Tavsiya bajariladigan darajada: har obyekt so'rovida `tenant` sessiyadan olinib so'rov shartiga qo'shilsin, buni tekshiradigan avtomatik test qo'shilsin. Egasi: backend jamoasi. Retest: xuddi shu so'rov, kutilgan javob rad etish.

Har topilma shu savollarga javob bersa, debrief'da "bu nima degani" degan savol kamayadi.

### Negativ natijalar va cheklovlar

Ilovada tekshirilib ta'sir qilmagan narsalar turadi: OpenSSH bo'yicha skaner topilmasi paket versiyasi bilan rad etilgani, ichki serverlarning bir qismida `sudo` paketi allaqachon tuzatilgani. Cheklovlar bo'limida esa sinalmaganlar va sababi. Bu ikki ro'yxat mijozga qayerda hali javob yo'qligini ko'rsatadi va keyingi engagement scope'i uchun tayyor material bo'ladi.

### Debrief

Hisobot yuborilgandan keyin uchrashuv o'tkaziladi. Tartib oddiy: avval maqsadlarga javob, keyin uch eng muhim ish, keyin savollar. Jamoani ayblash ohangidan qoching: "bu sozlama nega paydo bo'lgan" savoli "kim qildi" savolidan foydaliroq, chunki javob jarayonni ko'rsatadi. Mijoz biror darajaga rozi bo'lmasa, dalilni birga ko'ring. Yangi fakt (masalan kompensatsion nazorat) chiqsa, baho sababi bilan o'zgartiriladi va bu hisobot versiyasida qayd etiladi. Bosim ostida topilmani o'chirish mumkin emas: mijoz riskni qabul qilishi mumkin, lekin fakt hisobotda qoladi.

Debrief natijasi ham yoziladi: har topilmaning egasi, muddati va retest sanasi. Shu jadval engagement'ning keyingi hayoti.

## Misol: hisobotni yig'ish

Bu darsda faol amal yo'q: reestr 98-darsdan qo'lda ko'chirilgan, funksiyalar faqat hujjat yasaydi.

```pt run
const lab = pt.lab();
const F = (id: string, severity: "critical" | "high", title: string, asset: string, evidence: string) =>
  ({ id, severity, title, asset, category: "capstone", evidence: [evidence], impact: title, recommendation: "Egasi bilan tuzatish va retest." });
const findings = [
  F("AVP-01", "critical", "VPN portali zaif versiyada", "vpn.avtopark.test", "versiya endpoint'i: 7.2.4 < 7.2.6"),
  F("AVP-03", "high", "Boshqa tenant fakturasi o'qiladi", "api.avtopark.test", "alfa dispetcheri, inv-2001: 200"),
  F("AVP-04", "critical", "Dispetcherdan Domain Admins gacha yo'l", "corp.avtopark.test", "graf: 8 bo'g'in"),
  F("AVP-05", "high", "Ochiq repo'da cloud kaliti", "cloud:111122223333", "commit tarixi: AKIAIOSFODNN7EXAMPLE"),
];
const md = pt.report.build({
  engagement: lab.eng, findings,
  summary: "Tashqaridan mijoz ma'lumotiga va domen nazoratigacha yo'l bor. Birinchi ish: kalit, VPN va authorization.",
  limitations: ["Ijtimoiy muhandislik va boshlang'ich kirish sinalmadi.", "mail.avtopark.test va uchinchi tomon xizmatlari sinalmadi."],
});
const part = (from: string, to: string) => md.slice(md.indexOf(from), md.indexOf(to)).trim();
console.log(part("## Executive summary", "## Scope"));
console.log(part("## Cheklovlar", "## Topilmalar\n"));
console.log("kalit to'liq ko'rinadimi:", md.includes("AKIAIOSFODNN7EXAMPLE"));
```

```text
## Executive summary

Tashqaridan mijoz ma'lumotiga va domen nazoratigacha yo'l bor. Birinchi ish: kalit, VPN va authorization.
## Cheklovlar

- Ijtimoiy muhandislik va boshlang'ich kirish sinalmadi.
- mail.avtopark.test va uchinchi tomon xizmatlari sinalmadi.

## Topilmalar jadvali

| Id | Jiddiylik | Sarlavha | Aktiv |
|---|---|---|---|
| AVP-01 | Kritik | VPN portali zaif versiyada | vpn.avtopark.test |
| AVP-04 | Kritik | Dispetcherdan Domain Admins gacha yo'l | corp.avtopark.test |
| AVP-03 | Yuqori | Boshqa tenant fakturasi o'qiladi | api.avtopark.test |
| AVP-05 | Yuqori | Ochiq repo'da cloud kaliti | cloud:111122223333 |
kalit to'liq ko'rinadimi: false
```

Summary maqsadlarga javob beradi, cheklovlar ochiq yozilgan, jadval jiddiylik bo'yicha saralangan. Kalit hisobotga niqoblangan holda tushdi. Real hisobotda `impact` va `recommendation` har topilma uchun alohida yoziladi: bu yerda ular qisqartirilgan.

### Risk matritsasi va retest

```pt run
const F = (id: string, severity: "critical" | "high" | "medium", likelihood: number) =>
  ({ id, severity, likelihood, title: id, asset: "avtopark", category: "capstone", evidence: ["dalil"], impact: "-", recommendation: "-" });
const findings = [F("AVP-01", "critical", 5), F("AVP-03", "high", 4), F("AVP-04", "critical", 3), F("AVP-07", "high", 2), F("AVP-09", "medium", 3)];
pt.report.printRiskMatrix(pt.report.riskMatrix(findings));
const rt = pt.report.retest(findings, [
  { id: "AVP-01", status: "fixed", evidence: "versiya endpoint'i 7.2.6" },
  { id: "AVP-03", status: "fixed" },
  { id: "AVP-07", status: "risk-accepted", evidence: "egasi imzolagan, muddat 90 kun" },
]);
pt.report.printRetest(rt);
```

```text
 likelihood \ impact | 1 | 2 | 3      | 4      | 5
---------------------+---+---+--------+--------+--------
 5                   | . | . | .      | .      | AVP-01
 4                   | . | . | .      | AVP-03 | .
 3                   | . | . | AVP-09 | .      | AVP-04
 2                   | . | . | .      | AVP-07 | .
 1                   | . | . | .      | .      | .
 id     | jiddiylik | holat         | izoh
--------+-----------+---------------+----------------------------------------
 AVP-01 | critical  | fixed         | versiya endpoint'i 7.2.6
 AVP-04 | critical  | not-tested    |
 AVP-03 | high      | not-tested    | "tuzatildi" deyilgan, lekin dalil yo'q
 AVP-07 | high      | risk-accepted | egasi imzolagan, muddat 90 kun
 AVP-09 | medium    | not-tested    |
Ochiq qolgan: AVP-04, AVP-03, AVP-09
```

Matritsada `AVP-01` eng yuqori burchakda. `AVP-03` "fixed" deb berilgan, lekin dalil bo'lmagani uchun tekshirilmagan holatda qoldi. Qabul qilingan risk ochiq ro'yxatdan chiqadi, lekin egasi va muddati bilan hisobotda saqlanadi.

### Mashq: topshirish darvozasi

Topshirish darvozasi - hisobot mijozga ketishidan oldin o'tishi shart bo'lgan qisqa tekshiruv.

```pt run
type F = { id: string; severity: "critical" | "high" | "medium" | "low"; evidence: string[]; recommendation: string; owner: string };
type Report = { findings: F[]; limitations: string[]; notTested: string[] };

function gate(report: Report): string[] {
  const out: string[] = [];
  for (const f of report.findings) {
    if (!f.evidence.length) out.push(f.id + ":dalil");
    // TODO: tavsiya va egasi
  }
  // TODO: cheklovlar va sinalmagan ro'yxati
  return out;
}

console.log(JSON.stringify(gate({
  findings: [{ id: "AVP-03", severity: "high", evidence: [], recommendation: "", owner: "" }],
  limitations: [], notTested: ["mail"],
})));
```

```pt test
const f = (id: string, severity: "critical" | "high" | "medium" | "low", evidence: string[], recommendation: string, owner: string) => ({ id, severity, evidence, recommendation, owner });
const full = { findings: [f("a", "critical", ["x"], "tuzatish", "IT")], limitations: ["muddat"], notTested: ["mail"] };
check("to'liq hisobot o'tadi", () => gate(full).length === 0);
check("tartib: dalil, tavsiya, egasi", () => gate({ ...full, findings: [f("b", "high", [], "", "")] }).join() === "b:dalil,b:tavsiya,b:egasi");
check("o'rta darajada egasi majburiy emas", () => gate({ ...full, findings: [f("c", "medium", ["x"], "t", "")] }).length === 0);
check("cheklov va sinalmagan oxirida", () => gate({ findings: [f("d", "critical", ["x"], "t", "")], limitations: [], notTested: [] }).join() === "d:egasi,cheklovlar,sinalmagan");
```

## Qachon qo'llamaslik kerak

**Bitta shablonni hamma mijozga ko'chirmang.** Boshqa mijozning nomi qolib ketgan hisobot maxfiylik buzilishi.

**Qo'rqitish uchun jiddiylikni oshirmang.** Har narsa kritik bo'lsa, mijoz hech nimani birinchi qilmaydi.

**Ekspluatatsiya yo'riqnomasini yozmang.** Hisobot muammoni takrorlab tekshirish uchun yetarli dalil va shartni beradi, tayyor hujum ketma-ketligini emas: u boshqa qo'llarga ham tushishi mumkin.

**Hisobotni yakuniy xavfsizlik guvohnomasi deb taqdim etmang.** U shu muddat va shu scope holatini aks ettiradi.

**Hisobotni boshqa maqsadda qayta ishlatmang.** Yirik mijozga Avtopark to'liq texnik hisobotni emas, qisqa xulosa xatini berishi mumkin: sinov muddati, scope, usul va ochiq qolgan darajalar soni. Unda topilma tafsilotlari bo'lmaydi. Xatda nima yozilishini va kimga berilishini mijoz bilan kelishing, raqamlarni hisobotdan o'zgartirmasdan oling va retestdan oldin "tuzatildi" demang.

## Himoyachi nuqtai nazaridan

Mijoz hisobotni ish tizimiga ko'chiradi: har topilma tiket, egasi va muddati bilan. Debrief'da tuzatadigan jamoalar savol beradi va noaniq tavsiya shu yerda aniqlanadi. Retest sanasi oldindan qo'yiladi, aks holda "tuzatildi" holati tekshirilmay qoladi. Aniqlash qatorlari alohida ro'yxat: ularni infratuzilma emas, SOC egalik qiladi.

Hisobotning o'zi himoya qilinadigan aktiv: kirish ro'yxati, saqlash muddati, test ma'lumotini yo'q qilish tasdiqi RoE'ga muvofiq yopiladi.

## Kurs yakuni

### O'tilgan yo'l

| Modul | Siz qila oladigan ish |
|---|---|
| 1 | Ruxsat, scope va RoE'ni yozish, metodologiya tanlash |
| 2 | Tashqi aktivlar ro'yxatini egalik bilan tuzish |
| 3 | Port holati va skan izini talqin qilish |
| 4 | Zaiflikni tasdiqlash va prioritetlash |
| 5 | Web ilovani WSTG bo'yicha sinashni rejalashtirish |
| 6 | Parol va autentifikatsiya siyosatini baholash |
| 7 | AD imtiyoz yo'llarini topish va uzish rejasi |
| 8 | IAM, metadata, storage va Kubernetes ruxsatlarini tahlil qilish |
| 9 | Host konfiguratsiyasini audit qilish |
| 10 | Izni himoyachi tomonidan o'qish, purple team |
| 11 | Hisobot, risk, retest va disclosure |
| 12 | Hammasini bitta engagement'da birlashtirish |

Umumiy fikr bitta: qiymat "kira oldim" degan gapda emas, egasi tuzata oladigan va ko'ra oladigan qilib berilgan dalilda.

### Karyera yo'nalishlari

Bu bilim bir nechta ishga olib boradi: pentester, application security muhandisi, vulnerability management tahlilchisi, detection engineer, SOC tahlilchisi. NIST SP 800-181 Rev. 1 (NICE Framework) kiberxavfsizlik ishini vazifa, bilim va ko'nikma bayonlari bilan tavsiflaydi: vakansiya va o'quv rejasini solishtirishda foydali. Sertifikatlardan OffSec'ning OSCP (PEN-200 kursi) va CompTIA PenTest+ keng tilga olinadi; talab, narx va imtihon tartibi o'zgarib turadi, shuning uchun rasmiy sahifadan tekshiring (95-dars). Sertifikat ruxsat ham, tajriba ham emas. Ishga olishda ko'pincha yozgan hisobotingiz namunasi (o'ylab topilgan muhit ustida) ko'proq narsa ko'rsatadi.

### Keyingi qadamlar

- Mashqni faqat o'zingizning izolyatsiyalangan laboratoriyangizda, ruxsat berilgan o'quv platformalarida yoki e'lon qilingan disclosure va bug bounty doirasida bajaring (7 va 94-darslar).
- Zaif joyingizni toping: tarmoq bo'lsa Networking kursi, host bo'lsa Linux, web bo'lsa AppSec, cloud va pipeline bo'lsa DevOps.
- Capstone'ni mustaqil takrorlang: laboratoriyada boshqa RoE yozing, hisobot qoralamasini tugating va kimgadir o'qitib ko'ring.
- Himoya tomoni (Defensive/SOC) yo'nalishi rejalashtirilgan, lekin hali nashr etilmagan.

## Xulosa

- Yakuniy hisobot ikki o'quvchiga yoziladi va RoE'dagi maqsadlarga aniq javob beradi.
- Har topilmada dalil, ta'sir, tavsiya va egasi; sinalmagan qism ochiq yoziladi; sir niqoblanadi.
- Risk bahosi asoslanadi, yo'l xaritasi tizimli sabablarga tayanadi, yopish retest dalili bilan bo'ladi.
- Kurs chegarasi ishda ham o'zgarmaydi: yozma ruxsat, kelishilgan scope, ta'sirsiz tasdiq, har amalning izi va egasiga foydali hisobot.
