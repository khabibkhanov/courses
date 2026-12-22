---
n: 83
slug: exfiltration
title: "Ma'lumot chiqarish (exfiltration) xavfi va DLP"
summary: "ATT&CK TA0010: ma'lumot qaysi yo'llar bilan chiqishi mumkin, nega real ma'lumotsiz sinaladi, DLP'ning uch holati, hajm va manzil bo'yicha aniqlash, DNS ko'r nuqtasi, shaxsga doir ma'lumot va hodisaga javob. Laboratoriyada emulyatsiya telemetriyasi va yangi qoidalar."
duration: 50
sources:
  - id: attack-ta0010
    note: "Exfiltration taktikasi ta'rifi va texnikalari"
  - id: nist-800-61r3
    note: "Hodisaga javobni CSF 2.0 doirasida xavfni boshqarishga kiritish (2025 aprel, Rev. 2 o'rniga)"
  - id: lex-pdp
    note: "O'RQ-547 shaxsga doir ma'lumotlarni himoya qilish talablari; AppSec kursining 96-darsi orqali"
  - id: nist-gloss-dlp
    note: "Data loss prevention ta'rifi (CNSSI 4009-2022)"
quiz:
  - q: "ATT&CK `TA0010` nimani tasvirlaydi?"
    options:
      - "Raqib ma'lumotni shifrlab, kirishni tiklash uchun to'lov talab qilishga urinishi"
      - "Raqib ma'lumotni nishon tarmog'idan o'g'irlab, tashqariga olib chiqishga urinishi"
      - "Raqib ichki ma'lumotlarga kirish uchun akkaunt parollarini taxmin qilishga urinishi"
      - "Raqib tarmoqdagi zaif xizmatlarni topish uchun hostlarni skan qilishga urinishi"
    answer: 1
    explain: "Exfiltration ma'lumotni tashqariga olib chiqish. Shifrlab zarar yetkazish Impact taktikasiga kiradi."
  - q: "DLP qamrovi qaysi uch holatni nazarda tutadi?"
    options:
      - "Email, chat ilovasi va USB qurilmasi orqali chiqayotgan ma'lumot"
      - "Shifrlangan, ochiq matndagi va o'chirib tashlangan ma'lumot"
      - "Bulut xizmati, server va mobil telefonda turgan ma'lumot"
      - "Ishlatilayotgan, harakatdagi va saqlanayotgan ma'lumot"
    answer: 3
    explain: "NIST glossariysi (CNSSI 4009) ta'rifi data in use, in motion va at rest ni nomlaydi. Kanallar (email, USB) shu holatlarning misollari."
  - q: "`app01` dan tashqi manzilga bir kechada 750 MB `fw` allow yozuvi bor. Qoida yo'q. Emulyatsiya natijasi qanday va nima qilinadi?"
    options:
      - "`logged`: hodisa bor, alert yo'q; hajm va manzil bo'yicha qoida kerak"
      - "`missed`: firewall yozuvi aniqlash manbasi sanalmaydi, avval uni yig'ish kerak"
      - "`detected`: firewall trafikni 443-portda qayd etgan, qo'shimcha ish talab qilinmaydi"
      - "Baholanmaydi: firewall trafikka ruxsat bergan, demak bu kutilgan va xavfsiz oqimdir"
    answer: 0
    explain: "Manba yig'ilgan, lekin signal yo'q. `allow` yozuvi ruxsat berilganini, xavfsiz ekanini emas, bildiradi."
  - q: "Pentest'da DLP'ni sinash uchun eng to'g'ri ma'lumot qaysi?"
    options:
      - "Mijozlar jadvalining haqiqiy nusxasi, chunki DLP'ni real ma'lumot bilan sinash aniqroq"
      - "Xodimlarning real telefon raqamlari ro'yxati, chunki u kichik va tez yuboriladi"
      - "Sun'iy, shaklan o'xshash, belgilangan test yozuvlari va kelishilgan manzil"
      - "Istalgan tasodifiy fayl, chunki DLP mazmunni emas, faqat yuborish kanalini tekshiradi"
    answer: 2
    explain: "Sun'iy yozuv nazoratni sinaydi va sizish yaratmaydi. Haqiqiy ma'lumot tester tizimiga tushsa, yangi xavf va huquqiy yuk paydo bo'ladi. Mazmunning ahamiyati bor: DLP uni tekshiradi."
  - q: "Faqat hajm chegarasi bo'lgan qoidaning asosiy zaifligi nima?"
    options:
      - "U shifrlangan trafik mazmunini o'qib chiqishga majbur va shu sabab juda sekinlashadi"
      - "Kichik yoki uzoq vaqtga cho'zilgan chiqish chegaradan o'tmay, sezilmay qolishi mumkin"
      - "U katta hajmli yuklashlarda ham alert bera olmaydi, chunki hajm signal emas"
      - "U DNS so'rovlari hajmini o'lchaydi, HTTPS orqali chiqishni esa ko'rmaydi"
    answer: 1
    explain: "Hajm - bitta signal. Manzil obro'si, uzoq oynadagi yig'indi, ma'lumot manbasiga kirish va identifikatsiya bilan birga ishlatiladi."
  - q: "Tergovda tashqi manzilga katta trafik topildi. Ma'lumot chiqqanmi degan savolga eng halol javob?"
    options:
      - "Ha, ma'lumot o'g'irlangan: tashqi manzilga ketgan bunday katta hajm buning yetarli isboti"
      - "Yo'q, ma'lumot chiqmagan: trafik 443-portdan o'tgan va firewall qoidalariga mos"
      - "Javob berib bo'lmaydi va tekshirishning ham foydasi yo'q, chunki trafik shifrlangan"
      - "Trafik chiqqani tasdiqlangan, mazmuni proxy, ilova va fayl loglari bilan tekshirilmoqda"
    answer: 3
    explain: "Aniqlangan fakt va taxmin ajratiladi. Shifrlangan trafik mazmunsiz bo'lsa ham, manba tomondagi loglar qaysi obyektlar o'qilganini ko'rsatishi mumkin."
task:
  title: "Tashqariga hajm yig'indisini tekshirish"
  prompt: |
    `heavy(flows, approved, limit)` funksiyasini yozing. Har flow: `src`, `dst`, `bytes`. `10.` bilan boshlanadigan `dst` ichki hisoblanadi, `approved` ro'yxatidagi manzillar ham e'tiborga olinmaydi. Qolgan trafikni manba bo'yicha qo'shing va yig'indi `limit` dan katta yoki teng bo'lgan manbalarni alifbo tartibida qaytaring.
  lang: ts
  starter: |
    type Flow = { src: string; dst: string; bytes: number };

    function heavy(flows: Flow[], approved: string[], limit: number): string[] {
      // TODO: ichki va ruxsatli manzillarni tashlab, manba bo'yicha yig'ing
      return flows.filter((f) => f.bytes >= limit).map((f) => f.src);
    }

    console.log(heavy([{ src: "10.20.20.20", dst: "203.0.113.250", bytes: 400 }, { src: "10.20.20.20", dst: "203.0.113.250", bytes: 400 }], [], 500));
  solution: |
    type Flow = { src: string; dst: string; bytes: number };

    function heavy(flows: Flow[], approved: string[], limit: number): string[] {
      const total = new Map<string, number>();
      for (const f of flows) {
        if (f.dst.startsWith("10.") || approved.includes(f.dst)) continue;
        total.set(f.src, (total.get(f.src) ?? 0) + f.bytes);
      }
      return [...total].filter(([, n]) => n >= limit).map(([s]) => s).sort();
    }

    console.log(heavy([{ src: "10.20.20.20", dst: "203.0.113.250", bytes: 400 }, { src: "10.20.20.20", dst: "203.0.113.250", bytes: 400 }], [], 500));
  solutionNotes: |
    - Yig'indi manba bo'yicha: bir nechta kichik uzatish bitta qatordan ko'rinmaydi.
    - Ruxsatli manzil ro'yxati false positive'ni kamaytiradi, lekin o'zi ko'r nuqta: ro'yxat egasi va muddati bo'lsin.
    - Real muhitda vaqt oynasi va manbaning odatiy hajmi ham hisobga olinadi.
    - Ichki manzil tekshiruvi laboratoriya soddalashtirishi, real tarmoqda RFC 1918 va IPv6 ham qamraladi.
  checklist:
    - "ichki manzil hisoblanmaydi"
    - "ruxsatli manzil hisoblanmaydi"
    - "kichik uzatishlar yig'iladi"
    - "natija saralangan va takrorsiz"
---

## Muammo

Avtopark mijozlari - yuk tashuvchi kompaniyalar. Platformada haydovchilar ism-familiyasi, telefonlari, marshrutlari va yuk ma'lumoti saqlanadi. Rahbar so'raydi: "Kimdir bazani tashqariga chiqarib yuborsa, buni bilamizmi?" Ko'pincha javob "firewall bor" bo'ladi. Firewall esa chiquvchi 443 trafikni odatda o'tkazadi, va ichkaridagi server cloud xizmatiga ma'lumot yuborishi oddiy ish bilan bir xil ko'rinadi.

Pentest tomonida xato aniq va xavfli: "DLP ishlaydimi, sinab ko'raylik" deb haqiqiy mijoz jadvalini tashqi serverga yuborish. Natija nima bo'lishidan qat'i nazar, ma'lumot chiqib ketdi. Bu darsda xavf, sinashning xavfsiz usuli va aniqlash ko'riladi; ma'lumot olib chiqish usullari o'rgatilmaydi.

## Asosiy g'oya

### Ikki taktika: yig'ish va chiqarish

ATT&CK `TA0009` Collection ma'lumotni yig'ish, `TA0010` Exfiltration esa uni tarmoqdan chiqarish. `TA0010` ta'rifiga ko'ra raqib yig'ilgan ma'lumotni ko'pincha paketlaydi, masalan siqadi va shifrlaydi, keyin boshqaruv kanali yoki boshqa kanal orqali uzatadi. Shu sababli himoyachi faqat mazmunga tayana olmaydi.

Asosiy texnikalar:

| ATT&CK | Yo'l | Asosiy manba |
|---|---|---|
| `T1041` | boshqaruv kanali orqali | tarmoq oqimi (84-dars) |
| `T1048` | boshqa protokol orqali | firewall, proxy, DNS |
| `T1567` (`.002` cloud storage) | veb-xizmat orqali | proxy, cloud audit |
| `T1537` | boshqa cloud akkauntga o'tkazish | cloud audit logi |
| `T1052.001` | USB qurilma | endpoint |
| `T1020`, `T1029` | avtomatlashtirilgan yoki jadval bo'yicha | takrorlanish namunasi |

### DLP nima

DLP (data loss prevention) - NIST glossariysidagi ta'rifga ko'ra tizimning ishlatilayotgan (in use), harakatdagi (in motion) va saqlanayotgan (at rest) ma'lumotni aniqlash, kuzatish va himoya qilish qobiliyati. Uch holat uch xil nazorat nuqtasi: ish stansiyasi (nusxalash, chop etish, USB), tarmoq (email, proxy), ombor (fayl serveri, cloud storage, baza).

DLP o'zi "sehrli filtr" emas. U avval **ma'lumot tasnifi** bo'lishini talab qiladi: nima sezgir, egasi kim, qayerga chiqishi mumkin. Tasnif bo'lmasa, qoidalar telefon raqamiga o'xshash har narsaga signal beradi yoki hech narsaga bermaydi.

## Chuqurroq: aniqlash signallari, huquq va javob

### Signallar

Bitta signal kamdan-kam yetadi. Birga qaraladigan olti narsa:

1. **Hajm**: manbaning odatiy chiquvchi trafigidan keskin og'ish; bir nechta kichik uzatishni yig'ib ham ko'rish.
2. **Manzil**: yangi yoki ro'yxatda yo'q manzil, shaxsiy cloud akkaunti.
3. **Vaqt**: ish vaqtidan tashqari.
4. **Manbadagi o'qish**: chiqishdan oldin baza yoki fayl serveridan odatdan ko'p yozuv o'qilgani.
5. **Identifikatsiya**: kim nomidan, qaysi sessiya.
6. **Mazmun**: DLP'da aniqlangan sezgir namuna, agar trafik ko'rinadigan nuqtada bo'lsa.

Shifrlangan trafikda mazmun ko'rinmaydi. Shu sababli manba tomondagi loglar (baza so'rovlari, fayl kirishi, ilova audit) hal qiluvchi: ular nima o'qilganini ko'rsatadi.

### DNS ko'r nuqtasi

DNS deyarli har tarmoqda ruxsat etilgan va ko'pincha markazga yig'ilmaydi. Uzun, ko'p va g'ayrioddiy nomli so'rovlar, ayniqsa `TXT` turi, boshqa kanal sifatida ishlatilishi mumkin (`T1071.004`). Aniqlash g'oyasi: so'rov nomi uzunligi, bir manbadan bir domenga so'rovlar soni, so'rov turlari taqsimoti. Ruxsat etilgan resolver'ga majburlash va uning logini yig'ish asosiy chora. Shifrlangan DNS (DoH, RFC 8484) bu nazoratni chetda qoldirishi mumkin, shuning uchun qaysi resolver ishlatilishini siyosat belgilaydi.

### Ombordagi nazorat

Ma'lumot chiqishidan oldin o'qiladi, shuning uchun eng ishonchli signal ko'pincha omborning o'zida. Fayl serverida bitta akkaunt qisqa vaqtda yuzlab faylni ochsa, bazada ilova akkaunti odatda bajarmaydigan to'liq jadval so'rovi kelsa, cloud storage'da obyektlar ketma-ket yuklab olinsa - bular tarmoqqa chiqishdan mustaqil ko'rinadigan hodisalar. Cloud'da obyekt darajasidagi o'qish hodisalari alohida yoqilishi kerak bo'lishi mumkin (71-dars), buni audit paytida tekshiring.

### Nega real ma'lumot bilan sinalmaydi

PTES ma'lumot chiqarish sinovini mijoz nazoratlari sezgir ma'lumot ketishini ko'rishini va jamoa javob berishini tekshirish sifatida tasvirlaydi. Bizning kursda bu sinov quyidagi shart bilan qilinadi:

- faqat sun'iy, belgilangan test ma'lumoti (masalan `PENTEST-MARK` yozuvlari);
- manzil ikki tomon kelishgan va mijoz nazoratida yoki yozma tasdiqlangan;
- hajm va vaqt oldindan yozilgan, SOC deconfliction uchun manbani biladi;
- uzatish usuli mijoz bilan kelishiladi, kursda u ko'rsatilmaydi;
- ko'p hollarda uzatishning o'zi ham shart emas: emulyatsiya telemetriyasi qoidani sinaydi.

### Huquqiy tomoni

O'RQ-547 bo'yicha shaxsga doir ma'lumotlar to'g'risidagi qonunchilikni buzish Ma'muriy kodeksning 46-2-moddasi bo'yicha javobgarlikka, ma'muriy jazodan keyin sodir etilsa Jinoyat kodeksining 141-2-moddasiga olib kelishi mumkin (2-dars va AppSec kursining 96-darsi). Kiberxavfsizlik hodisasida subyektning vakolatli organni xabardor qilish va raqamli izlarni saqlash majburiyati O'RQ-764 16-moddasida (2 va 9-darslardagi manbalar). Chet elga uzatishga oid maxsus muddatlar AppSec 96-darsda keltirilgan. Bu darsda yangi huquqiy xulosa berilmaydi: hodisa bo'lsa, yurist va mas'ul shaxs darhol jalb qilinadi.

### Qonuniy oqimlar ro'yxati

Aniqlashni "hamma chiquvchi trafik shubhali" deb emas, qonuniy oqimlarni yozishdan boshlang. Avtopark'da ular tartibi bo'yicha shunday: mijozlarga API javoblari, to'lov xizmati bilan almashinuv, tashqi zaxira, monitoring va yangilanishlar. Har oqim uchun manba, manzil, odatiy hajm, jadval va egasi yoziladi.

Ro'yxat ikki narsa beradi. Birinchidan, ro'yxatdan tashqari manzil kuchli signalga aylanadi. Ikkinchidan, ruxsatli oqimning o'zida og'ish ko'rinadi: zaxira odatdagidan o'n barobar katta bo'lsa yoki boshqa vaqtda ishlasa, tekshiriladi. Ruxsatli manzilni butunlay ko'rmaslik esa xato: ma'lumot aynan tanish xizmatdagi begona akkauntga ketishi mumkin, buni `T1537` va `T1567` eslatadi.

Ommaviy eksport tugmasi bor ilovada ilova auditining o'zi eng arzon signal: kim, qachon, nechta yozuv yuklab oldi. Bu log tarmoq nazorati ko'ra olmaydigan shifrlangan sessiya ichidagi harakatni ko'rsatadi.

### Tasnifdan boshlash

Avtopark uchun oddiy tasnif, qoidalar shundan kelib chiqadi:

| Toifa | Misol | Qayerga chiqishi mumkin |
|---|---|---|
| Ommaviy | tarif sahifasi, API hujjati | har qanday joy |
| Ichki | ish tartibi, ichki yo'riqnoma | kompaniya xizmatlari |
| Maxfiy | mijoz shartnomalari, marshrut tarixi | ruxsat etilgan integratsiyalar |
| Shaxsga doir | haydovchi ismi, telefoni, joylashuvi | faqat qonuniy asos va maqsad bilan |

Har toifaga egasi tayinlanadi. Egasi "bu ma'lumot qayerga ketishi normal" degan savolga javob beradi, SOC esa undan boshqa yo'nalishni signal deb hisoblaydi. Egasiz toifada har alert cheksiz bahsga aylanadi.

### Sinov natijasini o'qish

Sinov natijasi "o'tdi" yoki "o'tmadi" emas, kuzatuv zanjiri bo'yicha yoziladi: trafik yig'ildimi, qoida signal berdimi, analitik ko'rdimi, qancha vaqtda javob boshlandi, uzatish bloklandimi. Har bo'g'in alohida tuzatiladi. Masalan qoida ishlagan, lekin alert navbatda bir kun yotgan bo'lsa, muammo DLP'da emas, jarayonda. Vaqt ko'rsatkichlari (aniqlashgacha, javobgacha) keyingi sinovda solishtirish uchun saqlanadi.

### Hodisaga javob

NIST SP 800-61 Rev. 3 (2025 aprel, Rev. 2 o'rnini bosdi) hodisaga javobni CSF 2.0 asosida xavfni boshqarishning bir qismi sifatida ko'radi: tayyorgarlik, aniqlash, javob va tiklash alohida hujjat emas, umumiy boshqaruv. Exfiltration shubhasida oldindan yozilgan savollar kerak: qaysi ma'lumot, qaysi subyektlar, qaysi oraliq, kim xabardor qilinadi, qaysi log qancha saqlanadi. Log saqlash qisqa bo'lsa, savolning yarmiga javob bo'lmaydi.

### Oldini olish qatlamlari

Aniqlash bilan birga hajmni kamaytiring: kamroq ma'lumot saqlang, uni maydon darajasida tasniflang (AppSec 96-darsdagi minimizatsiya), ommaviy eksport funksiyalarini cheklang va logga yozing, chiquvchi trafikni ruxsatli manzillar ro'yxati va proxy orqali o'tkazing, cloud storage'da ommaviy kirishni yoping (68-dars).

## Misol: emulyatsiya, qoida va redaksiya

> **Ta'lim maqsadida.** Sun'iy chiquvchi trafik va DNS so'rovlari emulyatsiyasi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriya hech narsa uzatmaydi: `lab.purple` faqat ikki turdagi yozuvni qo'shadi. Ikkalasi ham standart qoidalar bilan qanday ko'rinishini tekshiramiz:

```pt run
const lab = pt.lab({ engagement: { scope: { include: ["*.avtopark.test", "avtopark.test", "10.20.0.0/16"] }, allow: ["emulation"] } });
const plan = lab.purple.plan(["T1048", "T1071.004"]);
lab.purple.emulate(plan);
const fw = lab.eng.telemetry.find((e: any) => e.source === "fw");
console.log(fw.src, "->", fw.dst, fw.data.dport, fw.data.bytesOut);
console.log("dns yozuvlari:", lab.eng.telemetry.filter((e: any) => e.source === "dns").length);
lab.purple.run(plan).print();
```

```text
10.20.20.20 -> 203.0.113.250 443 750000000
dns yozuvlari: 12
 band | texnika   | natija | izoh
------+-----------+--------+--------------------------------------------
 P01  | T1048     | logged | 1 hodisa bor, mos alert yo'q: qoida yozing
 P02  | T1071.004 | missed | manba yig'ilmaydi: dns
detected 0, logged 1, missed 1 (jami 2)
```

`T1048` yozilgan, lekin alert yo'q. DNS esa yig'ilmaydi. Endi ikki qoida yozamiz va DNS manbasini qo'shamiz:

```pt run
const lab = pt.lab({ engagement: { scope: { include: ["*.avtopark.test", "avtopark.test", "10.20.0.0/16"] }, allow: ["emulation"] } });
const plan = lab.purple.plan(["T1048", "T1071.004"]);
lab.purple.emulate(plan);
const out = pt.detect.rule({ name: "Katta chiquvchi hajm", source: "fw", where: { bytesOut: { gte: 500_000_000 } }, not: { dst: { cidr: "10.0.0.0/8" } }, groupBy: "src", attack: "T1048", level: "high" });
const dns = pt.detect.rule({ name: "Ko'p uzun DNS nomlari", source: "dns", where: { qname: (v: unknown) => String(v).split(".")[0].length > 30 }, groupBy: "src", threshold: 10, window: 5, attack: "T1071.004" });
lab.purple.run(plan, { rules: [...plan.rules, out, dns], collected: ["fw", "dns"] }).print();
console.log(pt.report.redact("haydovchi: j.test@avtopark.test, +998 90 123 45 67, parol=Sinov123!"));
```

```text
 band | texnika   | natija   | izoh
------+-----------+----------+-----------------------
 P01  | T1048     | detected | Katta chiquvchi hajm
 P02  | T1071.004 | detected | Ko'p uzun DNS nomlari
detected 2, logged 0, missed 0 (jami 2)
haydovchi: j***@avtopark.test, +998 ** *** ** **, parol=[YASHIRILDI]
```

Endi ikkalasi ham `detected`. Lekin bu modeldagi bitta yozuv: real muhitda 500 MB zaxira nusxalash, video yoki yangilanish bilan ham chiqadi. Chegarani manbaning o'z bazasiga qarab tanlang va istisnolarni egasi bilan yozing. Oxirgi qator redaksiyani ko'rsatadi: bu DLP emas, faqat namuna bo'yicha yashirish. Regex hamma sirni topmaydi, ismni esa umuman tanimaydi.

### Mashq: manba bo'yicha yig'indi

```pt run
type Flow = { src: string; dst: string; bytes: number };

function heavy(flows: Flow[], approved: string[], limit: number): string[] {
  // TODO: ichki va ruxsatli manzillarni tashlab, manba bo'yicha yig'ing
  return flows.filter((f) => f.bytes >= limit).map((f) => f.src);
}

console.log(heavy([{ src: "10.20.20.20", dst: "203.0.113.250", bytes: 400 }, { src: "10.20.20.20", dst: "203.0.113.250", bytes: 400 }], [], 500));
```

```pt test
const F = (src: string, dst: string, bytes: number): Flow => ({ src, dst, bytes });
check("kichik uzatishlar yig'iladi", () => heavy([F("a", "203.0.113.5", 300), F("a", "203.0.113.6", 300)], [], 500).join() === "a");
check("ichki manzil hisoblanmaydi", () => heavy([F("a", "10.20.20.31", 900)], [], 500).length === 0);
check("ruxsatli manzil hisoblanmaydi", () => heavy([F("a", "198.51.100.7", 900)], ["198.51.100.7"], 500).length === 0);
check("chegaraga teng ham kiradi", () => heavy([F("b", "203.0.113.5", 500)], [], 500).join() === "b");
check("saralangan va takrorsiz", () => heavy([F("c", "203.0.113.5", 600), F("b", "203.0.113.5", 600), F("c", "203.0.113.5", 600)], [], 500).join() === "b,c");
```

Mashqdagi yig'indi eng oddiy shakl. Uni ishlatishda uchta savolni hal qiling. Qaysi oynada yig'iladi: bir soat keskin chiqishni, bir hafta sekin oqimni ko'rsatadi, shuning uchun ikkalasi ham kerak bo'lishi mumkin. Manba nima: IP manzil NAT yoki DHCP orqasida bir nechta qurilmani birlashtiradi, identifikatsiya bilan bog'lash aniqroq. Hajm qayerdan olinadi: firewall oqimi yuborilgan baytni beradi, proxy esa manzil nomi va foydalanuvchini ham biladi.

Chegara qiymati standartdan olinmaydi. Har manbaning bir necha haftalik odatiy hajmi o'lchanadi, chegara shundan yuqorida qo'yiladi va birinchi oyda signal sonlariga qarab tuzatiladi.

## Qachon qo'llamaslik kerak

**Haqiqiy ma'lumot bilan.** "Faqat bir nechta yozuv" ham sizish. Sun'iy yozuv yo'q bo'lsa, mijoz tayyorlab bersin.

**Kelishilmagan tashqi manzilga.** Uchinchi tomon xizmati yoki shaxsiy server ishlatilsa, ma'lumot ustidan nazorat yo'qoladi.

**Noto'g'ri xulosalar.** "DLP o'rnatilgan, demak himoyalanganmiz" - shifrlangan kanal va ruxsatli xizmatlar qamrovdan tashqarida bo'lishi mumkin. "Alert yo'q, demak chiqmagan" - manba yig'ilmagan bo'lishi mumkin. "Port 443 xavfsiz" - protokol maqsadni ko'rsatmaydi.

**Kontentni yoppasiga ochish.** Xodimlar trafigini tekshirish maxfiylik va qonunchilik savollarini tug'diradi: maqsad, ma'lumot hajmi va ogohlantirish yozma belgilanmaguncha bunday chora joriy qilinmaydi.

## Himoyachi nuqtai nazaridan

- chiquvchi trafikni proxy va firewall orqali o'tkazib, hajm, manzil va foydalanuvchini saqlang;
- DNS resolver logini yig'ing, tashqi resolver'larga to'g'ridan-to'g'ri ulanishni yoping;
- bazada ommaviy o'qishga audit va chegara qo'ying;
- cloud'da boshqa akkauntga ulashish va ommaviy kirishga alert bering;
- kanareyka yozuv va sun'iy token joylang, ular tashqarida paydo bo'lsa signal bering;
- har qoidani emulyatsiya bilan sinang va natijani `detected`, `logged`, `missed` ko'rinishida yozing.

Hisobotda: qaysi sinov ma'lumoti va manzil ishlatilgan, qaysi qoida ishlagan, qaysi manba yo'q, qoldiq risk va egasi.

## Xulosa

- Exfiltration ko'p yo'l bilan bo'ladi; mazmunga emas, hajm, manzil, manbadagi o'qish va identifikatsiyaga birga qarang.
- DLP in use, in motion va at rest holatlarini qamraydi va ma'lumot tasnifisiz ishlamaydi.
- Sinov faqat sun'iy ma'lumot va kelishilgan manzil bilan; ko'pincha emulyatsiya yetadi.
- DNS kabi yig'ilmaydigan manba `missed` natijasini beradi.
- Keyingi dars boshqaruv kanali (C2) tushunchasi va uning tarmoq izlari haqida.
