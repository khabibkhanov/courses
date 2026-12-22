---
n: 32
slug: skanerlar
title: "Avtomatik skanerlar: qanday ishlaydi, false positive va false negative"
summary: "Zaiflik skaneri qanday ishlaydi: discovery, banner va fingerprint, plaginlar, autentifikatsiyali tekshiruv. False positive va false negative qayerdan keladi, ikki skan natijasini qanday solishtirish, skaner akkaunti va xavfsiz sozlama. Laboratoriyada autentifikatsiyasiz va autentifikatsiyali skan taqqoslanadi va SOC ko'radigan iz ko'rsatiladi."
duration: 60
sources:
  - id: nist-800-115
    note: "4.3-bo'lim: skanerlar ishlash tartibi, autentifikatsiyali va autentifikatsiyasiz, mahalliy skan, false positive va false negative, tarmoqqa xalal"
  - id: ubuntu-cve-tracker
    note: "Reliz va paket bo'yicha holat va tuzatilgan versiya (backport natijasi)"
  - id: debian-security-faq
    note: "Xavfsizlik tuzatishi yangi upstream versiyaga o'tmasdan backport qilinishi"
  - id: cis-controls
    note: "Safeguard 7.5: ichki aktivlarni kamida chorakda bir marta autentifikatsiyali va autentifikatsiyasiz skanerlash"
quiz:
  - q: "Autentifikatsiyasiz skan OpenSSH zaifligini ko'rsatdi, autentifikatsiyali skan esa paket tuzatilgan deb tozaladi. Bu nima?"
    options:
      - "Autentifikatsiyali skanning false negative'i: banner'dagi versiya ancha aniqroq"
      - "Banner asosidagi false positive: distributivning paket ma'lumoti uni rad etadi"
      - "Ikkala skan ham noto'g'ri: natijalar zid bo'lsa, hech biriga ishonilmaydi"
      - "Zaiflik faqat tashqaridan ishlaydi, shuning uchun ichki skan uni ko'rmadi"
    answer: 1
    explain: "Banner upstream raqamni ko'rsatadi, distributiv esa tuzatishni backport qilgan. Paket versiyasi kuchliroq dalil."
  - q: "`sudo` lokal zaifligi faqat autentifikatsiyali skanda chiqdi. Autentifikatsiyasiz skan uchun bu nima?"
    options:
      - "False positive: ikkinchi skan ko'rmagan zaiflik mavjud emas"
      - "Kutilgan hisobot shakli: lokal zaiflik tashqi hisobotga kirmaydi"
      - "False negative: zaiflik bor, lekin uni ko'rish imkoni bo'lmagan"
      - "Scope buzilishi: host ichidagi paketlar alohida ruxsat talab qiladi"
    answer: 2
    explain: "Tarmoqqa e'lon qilinmaydigan komponentni tashqaridan ko'rib bo'lmaydi. Bo'sh natija toza degani emas."
  - q: "Appliance'da autentifikatsiyali tekshiruv imkoni yo'q. Hisobotda to'g'ri yozuv?"
    options:
      - "Appliance toza: tashqi skan topilma bermagan bo'lsa, ichini tekshirish shart emas"
      - "Appliance scope'dan chiqariladi va hisobotda u haqida hech narsa yozilmaydi"
      - "Root parol so'ralib, barcha paketlar qo'lda ko'chirilmaguncha hisobot berilmaydi"
      - "Faqat tarmoqdan ko'ringani yoziladi, ichki paketlar tekshirilmagani qayd etiladi"
    answer: 3
    explain: "Qamrov cheklovi ochiq yoziladi. Appliance'da umumiy Linux tekshiruvi ko'pincha qo'llanmaydi, vendor manbasi kerak."
  - q: "Skan akkaunti uchun eng yaxshi yondashuv?"
    options:
      - "Domain Admin akkaunti: huquq cheklovisiz skaner hamma narsani ko'radi"
      - "Administratorning shaxsiy akkaunti: unda kerakli huquqlar allaqachon bor"
      - "Alohida akkaunt: eng kam huquq, kalit bilan kirish va kuzatuv"
      - "Hamma serverda bir xil parolli mahalliy akkaunt: boshqarish oson bo'ladi"
    answer: 2
    explain: "Skan akkaunti ko'p tizimga kiradi va o'zlashtirilsa katta zarar beradi. Eng kam huquq va kuzatuv shart."
  - q: "Nega skan natijasida `false positive` ulushi haqida hisobotda gapirish kerak?"
    options:
      - "Administratorlar vaqti va ishonchi uchun tasdiqlanmagan qatorlar ajratiladi"
      - "Har bir topilmaning CVSS balli false positive ulushidan kelib chiqib hisoblanadi"
      - "Qonun har qanday skan hisobotida bu ulushni foizda ko'rsatishni talab qiladi"
      - "Bu ulush keyingi skanning tezligi va tarmoqqa beradigan yuklamasini belgilaydi"
    answer: 0
    explain: "Keraksiz qatorlar haqiqiy xavfni ko'mib yuboradi. Tasdiqlash va belgilash hisobot sifatini belgilaydi."
  - q: "Skaner tarmoqni to'xtatib qo'ydi. Keyingi safar birinchi o'zgartiriladigan narsa?"
    options:
      - "Skanni yashirin qilish: mijoz va monitoring sezmasa, uzilish ham bo'lmaydi"
      - "Tezlik va xavfli tekshiruvlarni cheklash, vaqt oynasi va aloqani kelishish"
      - "Natijalarni kamroq yozish: log hajmi kamaysa, tarmoqqa yuklama ham kamayadi"
      - "Mijozga oldindan xabar bermaslik: shunda tarmoqning real holati ko'rinadi"
    answer: 1
    explain: "SP 800-115 skanerlar xalal berishi mumkinligini eslatadi. Tezlik va turlar RoE bilan kelishiladi; yashirish kursning maqsadi emas."
task:
  title: "Ikki skanni solishtirish"
  prompt: |
    `diff(network, auth, cleared)` funksiyasini yozing. Uch ro'yxat topilma id'lari: autentifikatsiyasiz skan, autentifikatsiyali skan va autentifikatsiyali skan dalil bilan rad etganlar. Natija `{ falsePositive, falseNegative, unverified }`: `falsePositive` - `network` dagi va `cleared` dagi; `falseNegative` - `auth` da bor, `network` da yo'q; `unverified` - `network` da bor, `auth` da ham `cleared` da ham yo'q. Har ro'yxat alifbo tartibida.
  lang: ts
  starter: |
    function diff(network: string[], auth: string[], cleared: string[]) {
      // TODO: uch toifani ajrating va tartiblang
      return { falsePositive: network.filter((x) => !auth.includes(x)), falseNegative: [] as string[], unverified: [] as string[] };
    }

    console.log(diff(["x", "y"], ["x", "s"], ["y"]));
  solution: |
    function diff(network: string[], auth: string[], cleared: string[]) {
      return {
        falsePositive: network.filter((x) => cleared.includes(x)).sort(),
        falseNegative: auth.filter((x) => !network.includes(x)).sort(),
        unverified: network.filter((x) => !auth.includes(x) && !cleared.includes(x)).sort(),
      };
    }

    console.log(diff(["x", "y"], ["x", "s"], ["y"]));
  solutionNotes: |
    - `cleared` - dalilli rad etish; shunchaki ro'yxatdan yo'qolish rad etish emas.
    - `unverified` qamrov bo'shlig'ini ko'rsatadi va alohida tekshiriladi.
    - `sort` natijani solishtirish uchun barqaror qiladi.
  checklist:
    - "false positive faqat dalil bilan rad etilganlar"
    - "false negative autentifikatsiyali skandan"
    - "yo'qolgan, lekin rad etilmagan qatorlar unverified"
    - "tartiblangan natija"
---

## Muammo

Jamoa ikki skaner natijasini solishtirdi: biri 14 ta qator, boshqasi 10 ta. Administrator kichik ro'yxatni tanlaydi, chunki "kamroq muammo". Aslida kichik ro'yxatda beshta noto'g'ri qator yo'q va bitta haqiqiy, juda jiddiy zaiflik qo'shilgan.

Skaner nimani qanday aniqlashini bilmasdan turib, natijasiga ishonib ham, rad etib ham bo'lmaydi. 28-darsda jarayonni, 29-darsda moslashtirishni ko'rdik; endi asbobning o'zini ochib ko'ramiz.

## Asosiy g'oya

### Skaner ichida nima bor

Zaiflik skaneri odatda shu ketma-ketlikda ishlaydi:

1. **Discovery:** qaysi host tirik (21-dars).
2. **Port va xizmat aniqlash:** ochiq port, banner, versiya (18-22 darslar).
3. **Fingerprint:** banner yetmasa, sahifa resurslari, protokol javobi xatti-harakati.
4. **Tekshiruvlar (plagin, shablon, qoida):** versiyani bazaga solishtirish yoki ma'lum sozlama belgisini so'rash.
5. **Autentifikatsiyali tekshiruv:** ruxsat berilsa, tizimga kirib paket va sozlamani o'qish.
6. **Hisobot:** natijaga o'z reytingini qo'yadi.

SP 800-115 bo'yicha skanerlar host va ochiq portlarni o'zining zaiflik bazasi bilan solishtiradi. Ayrimlari administrator hisobi bilan tizim ichidan ma'lumot oladi, boshqalari faqat tarmoqdan ko'rinadiganiga tayanadi. Hujjat ikkita cheklovni alohida aytadi: ilova skanerlarida false positive ko'pligi va imzoga tayangan vositalarga xos false negative.

### Tekshiruv turlari

Skanerdagi har tekshiruv bir xil kuchga ega emas. Ularni to'rt turga ajratish natijani o'qishni osonlashtiradi:

| Tur | Nima qiladi | Ishonch | Xavf |
|---|---|---|---|
| Versiya taqqoslash | banner yoki fingerprint'dan versiya olib bazaga solishtiradi | past yoki o'rta | kam |
| Sozlama tekshiruvi | ma'lum belgini so'raydi (masalan autentifikatsiyasiz javob) | yuqori, agar javob aniq bo'lsa | kam yoki o'rta |
| Xatti-harakat tekshiruvi | zaif kod yo'lining belgisini sinaydi | yuqori | xizmatga xalal berishi mumkin |
| Ichki audit | paket, registry, konfiguratsiya faylini o'qiydi | yuqori | akkaunt xavfi |

Skaner hujjatida tekshiruv turini va "xavfli" deb belgilanganlarini o'qing. Buzuvchi turdagi tekshiruvlar sukut bo'yicha o'chiq bo'lsa ham, skan profilini o'z qo'lingiz bilan tasdiqlang.

### To'rt natija

| | Zaiflik bor | Zaiflik yo'q |
|---|---|---|
| Skaner ko'rsatdi | true positive | false positive |
| Skaner ko'rsatmadi | false negative | true negative |

False positive vaqt va ishonchni yeydi. False negative yomonroq: hech kim qidirmaydi, chunki "skaner toza dedi".

### False positive manbalari

- **Backport:** versiya eski, tuzatish bor (Debian FAQ shu yondashuvni tushuntiradi).
- **Umumiy banner:** versiya boshqa komponentniki.
- **Shart bajarilmagan:** modul yo'q, funksiya o'chiq.
- **Proxy yoki load balancer:** javob boshqa tizimdan.
- **Soxta yoki o'zgartirilgan banner.**

### False negative manbalari

- **Tarmoqdan ko'rinmaydi:** lokal komponent, kutubxona, klient dasturi.
- **Firewall yoki rate limit:** skaner javob ololmaydi.
- **Baza eski** yoki mahsulot bazada yo'q.
- **Autentifikatsiya muvaffaqiyatsiz:** skaner jim ravishda tarmoq natijasiga qaytadi.
- **Qurilma** paket ro'yxatini bermaydi.

## Chuqurroq: autentifikatsiyali skan va xavfsiz sozlama

### Autentifikatsiyali va autentifikatsiyasiz

| | Autentifikatsiyasiz | Autentifikatsiyali |
|---|---|---|
| Nuqtayi nazar | tashqi kuzatuvchi | tizim ichidagi audit |
| Aniqlik | banner va fingerprint | paket va sozlama |
| Ko'rmaydi | lokal komponent | o'zi o'qimagan narsa (appliance, boshqa OS) |
| Xavf | tarmoq yuki | akkaunt va kalit xavfsizligi |

Ikkalasi kerak: birinchisi hujumchi ko'radigan yuzani, ikkinchisi haqiqiy holatni beradi. CIS Controls 7.5 bandi ichki aktivlarni kamida chorakda bir marta ikkala usulda skanerlashni talab qiladi (bu tavsiyalar to'plami, qonun emas).

SP 800-115 mahalliy skan (tizimga kirgan holda, root yoki administrator huquqi bilan) tarmoq skanidan batafsilroq natija berishini yozadi. Shu bilan birga bu huquq xavf: akkauntga eng kam huquq, kalit saqlash, faqat skaner manbasidan kirish va sessiya logi.

### Skan pozitsiyasi

Bir xil host turli joydan turlicha ko'rinadi. Internetdan yuritilgan skan firewall'dan o'tgan portlarnigina ko'radi va hujumchining birinchi nigohini beradi. Ofis segmentidan yuritilgani ichkariga kirib olgan hujumchi yoki xodim qurilmasi ko'radigan yuzani beradi. Server segmentining o'zidan yuritilgani segmentlar orasidagi filtrlarni chetda qoldiradi. Uchalasining natijasi to'g'ri, lekin boshqa savolga javob. Shuning uchun hisobotga manba manzili va segmenti yoziladi, va ikki skan faqat pozitsiyasi bir xil bo'lsa "o'zgardi" deb solishtiriladi.

Firewall natijani ikki tomonga buzadi: javobni tashlab false negative beradi yoki o'zi javob berib mavjud bo'lmagan xizmatni ko'rsatadi. Filtrlangan portlar ulushi katta bo'lsa, buni topilma yo'qligi emas, qamrov cheklovi deb yozing (18-dars).

### Skan akkaunti muvaffaqiyatli ishlaganini tekshirish

Skaner ko'pincha "autentifikatsiya muvaffaqiyatsiz" degan xatoni hisobot ichida past darajada ko'rsatadi. Natija tinch ko'rinadi, aslida u tarmoq natijasining o'zi. Shuning uchun har skanda birinchi ko'rsatkich: nechta host'ga autentifikatsiya o'tdi. O'tmaganlari ro'yxat bo'lib hisobotga chiqadi.

### Ikki skaner

SP 800-115 ko'p vosita ishlatish amaliyotini eslatadi. Farq yangi topilma beradi, lekin kelishuv ham isbot emas: ikkala vosita bir xil banner'ga tayanib bir xil xato qilishi mumkin. Farq qatori qo'lda tekshiriladi.

### Xavfsiz sozlama

- Scope va chiqarib tashlash ro'yxati skanerga ham yoziladi.
- DoS va buzuvchi turdagi tekshiruvlar o'chiq; kerak bo'lsa alohida yozma kelishuv.
- Tezlik va parallellik cheklanadi, mo'rt segmentlar alohida.
- Test akkaunti bilan boshlanadi: formalarni avtomatik to'ldiradigan tekshiruv ma'lumot yaratishi yoki o'chirishi mumkin (278-4 ga tegishli holat, 2-dars).
- To'xtatish uchun aloqa va kill switch.

### Sifatni o'lchash

Qo'lda tekshirilgan namunada ikki son hisoblanadi. **Precision** - skaner ko'rsatgan qatorlarning necha qismi haqiqiy. **Recall** - haqiqiy zaifliklarning necha qismini skaner ko'rgan. Precision past bo'lsa administratorlar hisobotni o'qimay qo'yadi, recall past bo'lsa yolg'on xotirjamlik paydo bo'ladi.

Precision'ni hisoblash oson, chunki ko'rsatilgan qatorlarni tekshirish mumkin. Recall esa qiyin: ko'rinmagan narsani sanab bo'lmaydi. Uni taxmin qilish uchun boshqa manba kerak: autentifikatsiyali audit, paket inventari, qo'lda tekshiruv yoki pentest natijasi. Laboratoriyada haqiqatni bilamiz, real ishda esa "biz bilmaydigan narsa bor" degan cheklov hisobotda qoladi.

### Bostirish reyestri

False positive har skanda qayta chiqadi. Uni jim o'chirish o'rniga yozuv saqlanadi:

```yaml
- finding: CVE-2024-6387@www:22
  reason: "openssh-server 1:9.6p1-3ubuntu13.5, tuzatilgan 1:9.6p1-3ubuntu13.3"
  evidence: dpkg-query
  approved_by: tizim egasi
  review_after: 2026-06-01
```

Qayta ko'rib chiqish sanasi o'tganda yozuv avtomatik kuchini yo'qotadi. Paket qayta o'rnatilsa yoki host almashsa, eski asos noto'g'ri bo'lib qoladi.

## Misol: laboratoriyada ikki skan

> **Ta'lim maqsadida.** Autentifikatsiyasiz va autentifikatsiyali zaiflik skanini solishtirish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz yoki beparvo skan Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va xizmatni buzsa 278-5-moddasi (Kompyuter sabotaji) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Solishtirish

```pt run
const lab = pt.lab();
const a = lab.vuln.scan("10.20.0.0/16");
const b = lab.vuln.scan("10.20.0.0/16", { auth: true });
console.log(`autentifikatsiyasiz: ${a.findings.length}, autentifikatsiyali: ${b.findings.length}`);
lab.vuln.compare(a, b).print();
for (const c of b.cleared.filter((c) => c.id.startsWith("CVE-2024-6387@www"))) console.log(c.why);
```

```text
autentifikatsiyasiz: 14, autentifikatsiyali: 10
ikkalasida: 9
faqat birinchisida: CVE-2024-6387@app01:22
faqat birinchisida: CVE-2024-6387@db01:22
faqat birinchisida: CVE-2024-6387@dev-panel:22
faqat birinchisida: CVE-2024-6387@mon01:22
faqat birinchisida: CVE-2024-6387@www:22
faqat ikkinchisida: CVE-2025-32463@app01
openssh-server 1:9.6p1-3ubuntu13.5 >= tuzatilgan 1:9.6p1-3ubuntu13.3 (ubuntu-noble)
```

To'qqizta topilma ikkalasida. Faqat birinchisida besh OpenSSH qatori: ularning har biri banner raqamidan yasalgan va paket versiyasi bilan rad etilgan. Faqat ikkinchisida bitta, lekin eng jiddiy yangi qator: `app01` dagi sudo. Umumiy son kamaydi, xavf rasmi esa aniqlashdi. "Kamroq qator - yaxshiroq" degan xulosa noto'g'ri.

### Banner va fingerprint dalili

```pt run
const lab = pt.lab();
const a = lab.vuln.scan("10.20.0.0/16");
for (const id of ["LAB-2026-0001@vpn:443", "CVE-2024-6387@www:22"]) {
  const f = a.findings.find((x) => x.id === id)!;
  console.log(`${id} (${f.confidence})`);
  console.log("  " + f.evidence[0]);
}
```

```text
LAB-2026-0001@vpn:443 (fingerprint)
  443/tcp: GET /remote/login -> <script src="/remote/static/7.2.4/login.js">
CVE-2024-6387@www:22 (banner)
  22/tcp: banner "SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5"
```

`vpn` topilmasida banner'da versiya yo'q, skaner uni sahifa resurs yo'lidan oladi: bu `fingerprint`. OpenSSH da esa `banner`. Ikkalasi ham taxmin darajasida, faqat manbasi boshqa. Natijadagi ishonch ustuni shu farqni aytadi.

### Himoyachi nimani ko'radi

```pt run
const lab = pt.lab();
lab.vuln.scan("www.avtopark.test", { auth: true });
for (const e of lab.eng.telemetry) {
  const info = e.data.signature ?? e.data.note ?? e.data.user;
  console.log(`${e.source.padEnd(4)} ${e.kind.padEnd(10)} ${info}`);
}
```

```text
ids  vuln-scan  zaiflik skaneri User-Agent va plagin so'rovlari
web  request    plagin yo'llari ketma-ket so'raldi
auth logon      svc_vulnscan
```

Uch iz: IDS skaner imzosi, web logda ketma-ket yo'l so'rovlari (ko'pchiligi 404) va serverga skan akkauntining kirishi. SOC qoidalari odatda shu belgilarga tayanadi: qisqa vaqtda ko'p 404, bilinadigan skaner User-Agent'i, bir manbadan ko'p port. Kelishilgan skan uchun manba va vaqt oldindan aytiladi; qoidani o'chirish emas, hodisani bog'lash to'g'ri.

### Mashq: skanlarni taqqoslash

```pt run
function diff(network: string[], auth: string[], cleared: string[]) {
  // TODO: uch toifani ajrating va tartiblang
  return { falsePositive: network.filter((x) => !auth.includes(x)), falseNegative: [] as string[], unverified: [] as string[] };
}

console.log(diff(["x", "y"], ["x", "s"], ["y"]));
```

```pt test
check("backport false positive", () => diff(["x", "y"], ["x"], ["y"]).falsePositive.join() === "y");
check("lokal zaiflik false negative", () => diff(["x"], ["x", "s"], []).falseNegative.join() === "s");
check("rad etilmagan yo'qolish unverified", () => diff(["x", "z"], ["x"], []).unverified.join() === "z");
check("rad etilgan unverified emas", () => diff(["y"], [], ["y"]).unverified.length === 0);
check("tartib", () => diff(["b", "a"], [], ["a", "b"]).falsePositive.join() === "a,b");
```

## Qachon qo'llamaslik kerak

**Ruxsatsiz yoki scope tashqarisida.** Skaner minglab so'rov yuboradi; "faqat o'qiydi" degan himoya emas.

**Mo'rt yoki real vaqtli tizimlarda sukut sozlamasi bilan.** Sanoat tizimi, tibbiy jihoz, eski qurilma uchun passiv inventar va test stendi afzal.

**Web ilova mantiqini tekshirish o'rnida.** Avtorizatsiya xatosi, biznes mantiqi va zanjirlar skaner uchun ko'rinmaydi (5-modul).

**Natijani tahlilsiz yuborish.** Xom eksport hisobot emas.

**Skaner reytingini o'z riskingiz deb qabul qilish.** SP 800-115 ham skanerlarning xususiy reytinglari tashkilot riskiga mos kelmasligi mumkinligini aytadi.

**Skaner akkauntiga keng huquqni "qulaylik" uchun berish.** O'zlashtirilgan skan akkaunti butun tarmoqqa kalit bo'ladi.

## Himoyachi nuqtai nazaridan

1. Skaner serveri va uning akkauntlari yuqori qiymatli aktiv: alohida segment, MFA bilan boshqaruv, kalit rotatsiyasi.
2. Ogohlantirish: skan akkauntining skaner manbasidan boshqa joydan yoki jadvaldan tashqari kirishi.
3. Baza yangilanishini va skan qamrovini o'lchang: autentifikatsiya muvaffaqiyati ulushi, qamrab olinmagan aktivlar.
4. False positive'ni bostirishda sabab, dalil, egasi va muddat yozilsin. Muddatsiz bostirish keyinchalik haqiqiy zaiflikni yashiradi.
5. Har skan sozlamasi versiyalansin: natija farqi skanerdami yoki tizimdami, shunda bilinadi.

Hisobot namunasi: "Skan 2026-03-02, ichki pozitsiya, autentifikatsiyali: 6 host; 9 host faqat tarmoqdan. Banner asosidagi 5 topilma paket ma'lumoti bilan rad etildi."

### Kutilmagan natija bo'lganda

Skanlar orasida topilmalar soni keskin o'zgarsa, darrov xulosa chiqarmang. To'rt narsani tartib bilan tekshiring. Birinchisi: baza yoki plaginlar yangilanganmi; yangi qoida eski muammoni birinchi marta ko'rsatishi mumkin. Ikkinchisi: autentifikatsiya o'tganmi; kalit muddati tugasa yoki akkaunt bloklansa, paket topilmalari bir kechada "yo'qoladi". Uchinchisi: tarmoq yo'li o'zgarganmi; yangi firewall qoidasi natijani kamaytiradi, lekin zaiflikni tuzatmaydi. To'rtinchisi: aktivlar ro'yxati o'zgarganmi.

Faqat shundan keyin "tuzatildi" yoki "yangi paydo bo'ldi" deyish mumkin. Topilma yopilgan deb belgilanishi uchun musbat dalil kerak: tuzatilgan paket versiyasi yoki o'zgargan sozlama. Skanda ko'rinmay qolgani dalil emas. Mashqdagi `unverified` ro'yxati aynan shu holatlarni ushlaydi.

## Xulosa

- Skaner banner, fingerprint, plagin va (ruxsat bo'lsa) paket ma'lumotiga tayanadi.
- False positive asosan backport va shartlardan, false negative ko'rinmaslik va qamrovdan.
- Autentifikatsiyali skan aniqroq, lekin akkauntni himoyalash shart.
- Ikki skan farqi qo'lda tekshiriladi; kam qator yaxshi degani emas.
- Skan shovqinli: himoyachi manba va vaqtni biladi, qoidani o'chirmaydi.
