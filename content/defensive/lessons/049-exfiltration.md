---
n: 49
slug: exfiltration
title: "Exfiltration'ni aniqlash: hajm, yo'nalish va DLP"
summary: "Ma'lumot tashqariga chiqishini yo'nalish, hajm nisbati, hostning o'z odatiy yuklashi va manzil toifasi bo'yicha aniqlash, DLP nima ko'radi va nima ko'rmaydi. Laboratoriyada bir ish stansiyasidan tashqi bulutga katta yuklashni baseline bilan topamiz va undan oldingi ichki yig'ish bilan bog'laymiz."
duration: 55
sources:
  - id: attack-ta0010
    note: "TA0010 Exfiltration: ma'lumotni o'g'irlash texnikalari, siqish va shifrlash, C2 yoki boshqa kanal orqali chiqarish"
  - id: attack-t1048
    note: "T1048 Exfiltration Over Alternative Protocol"
  - id: attack-t1567
    note: "T1567 Exfiltration Over Web Service va T1567.002 bulut saqlashga chiqarish"
  - id: nist-gloss-dlp
    note: "Data loss prevention ta'rifi: ishlatilayotgan, harakatdagi va saqlanayotgan ma'lumot"
quiz:
  - q: "Ish stansiyasi tashqi manzilga 5 GB yubordi, 12 MB oldi. Bundan nima isbotlanadi?"
    options:
      - "Maxfiy ma'lumot o'g'irlangani: yuborilgani olinganidan ko'p"
      - "Host boshqarilayotgani: bunday nisbat faqat C2 da bo'ladi"
      - "Katta hajm yuklangani; tarkib va ruxsat hali noma'lum"
      - "Manzil zararliligi: qonuniy xizmat kam ma'lumot oladi"
    answer: 2
    explain: "Flow hajm va yo'nalishni beradi, tarkib va niyatni emas. Zaxira nusxa, video material yoki ruxsat etilgan fayl almashuvi ham shunday ko'rinadi."
  - q: "Nega yuklash hajmi mutlaq chegara bilan emas, hostning o'z oldingi kunlari bilan ham solishtiriladi?"
    options:
      - "Har rol va hostning odatiy yuklash hajmi keskin farq qiladi"
      - "Baseline bo'lsa chegara ortiqcha: o'n barobar o'sishning o'zi yetarli"
      - "Flow logi mutlaq hajmni saqlamaydi, faqat o'zgarishni beradi"
      - "Baseline'dan oshgan ulanishni firewall o'zi bloklay oladi"
    answer: 0
    explain: "Baseline kontekst beradi. Mutlaq chegara ham kerak: kichik hajmli hostda 100 baytdan 1000 baytga o'sish 10 barobar, lekin ahamiyatsiz."
  - q: "Fayl serveridan stansiyaga 6 GB o'qildi, 20 daqiqadan keyin o'sha stansiya tashqariga 5.7 GB yubordi. Eng to'g'ri talqin?"
    options:
      - "Ikki hodisa bog'lanmagan: manzillari boshqa, alohida ko'riladi"
      - "Yig'ib chiqarishga o'xshaydi, lekin aynan o'sha baytlar isbotlanmagan"
      - "Aynan o'sha fayllar chiqib ketgan: hajm va vaqt mosligi buni to'liq isbotlaydi"
      - "Fayl serveri buzilgan va ma'lumotni stansiya orqali o'zi tashqariga yuborgan"
    answer: 1
    explain: "Vaqt va hajm mosligi kuchli belgi, lekin bir xil kontent ekanini fayl darajasidagi log yoki hash ko'rsatadi."
  - q: "DLP tarmoq nuqtasida turibdi, ma'lumot TLS ichida tashqi xizmatga ketmoqda va shifr ochilmaydi. DLP nima qiladi?"
    options:
      - "Kontentni o'qiydi: TLS faqat manzilni shifrlaydi"
      - "Ulanishni albatta uzadi: shifrli yuklash taqiqlangan"
      - "Fayl nomi va turini ko'radi, faqat matnni emas"
      - "Kontentni tekshira olmaydi, faqat metadata qoladi"
    answer: 3
    explain: "Tarmoqdagi kontent inspeksiyasi shifrlangan oqimni ko'rmaydi. Agent asosidagi yoki xizmat ichidagi nazorat boshqa nuqtani qamraydi."
  - q: "Tashqi ma'lum bulut xizmatini butunlay bloklash taklif qilindi. Asosiy savol qaysi?"
    options:
      - "IP oralig'i firewall'da to'liq ro'yxat qilinganmi"
      - "Undan kim qonuniy ishlaydi va qanday alternativa bor"
      - "Keyin DLP'ni o'chirib, litsenziyani tejash mumkinmi"
      - "U ommaviy sizish xabarlarida tilga olinganmi"
    answer: 1
    explain: "Ko'r-ko'rona blok ishni to'xtatadi va odamlarni shaxsiy vositalarga haydaydi. Korporativ akkaunt va ruxsat ro'yxati, qolganiga nazorat yaxshiroq."
  - q: "Flow'da `resp_bytes` katta, `orig_bytes` kichik bo'lgan tashqi ulanish. Odatda nima?"
    options:
      - "Yuklab olish: host kam yuborgan, ko'p qabul qilgan"
      - "Exfiltration: `resp_bytes` tashqariga chiqqan baytlar"
      - "SYN flood: katta javob ulanish yarim ochiqligini bildiradi"
      - "Sertifikat xatosi: handshake qayta-qayta yuborilmoqda"
    answer: 0
    explain: "`orig` boshlovchidan javob beruvchiga, `resp` teskari yo'nalish. Ichkaridan boshlangan ulanishda tashqariga chiqish `orig_bytes` da."
task:
  title: "Ichki yig'ishdan keyingi tashqi yuklashni bog'lash"
  prompt: |
    `zanjir(rows, o)` funksiyasini yozing. `rows` flow qatorlari: `{ t, src, dst, out, in }` (`t` soniya; `out` boshlovchidan yuborilgan bayt). `o` = `{ minRead, minSend, window }`.

    Manba IP (ichki manzil `10.` bilan boshlanadi) natijaga kiradi, agar u avval ichki serverdan jami kamida `minRead` bayt **olgan** (`in`) bo'lsa va keyin `window` soniya ichida tashqi manzillarga jami kamida `minSend` bayt **yuborgan** (`out`) bo'lsa. O'qish vaqti yuborishdan oldin bo'lishi shart. Natija: IP'lar, alifbo tartibida.

    Starter faqat katta yuborishni ko'radi.
  lang: ts
  starter: |
    type Row = { t: number; src: string; dst: string; out: number; in: number };

    function zanjir(rows: Row[], o: { minRead: number; minSend: number; window: number }): string[] {
      // TODO: ichki o'qish va undan keyingi tashqi yuborishni bog'lang
      return [...new Set(rows.filter((r) => !r.dst.startsWith("10.") && r.out >= o.minSend).map((r) => r.src))].sort();
    }

    const day = soc.day({ scenarios: ["exfiltration"] });
    const rows = day.of("flow").map((e) => ({ t: e.t, src: e.src!, dst: e.dst!, out: Number(e.data.orig_bytes), in: Number(e.data.resp_bytes) }));
    console.log(zanjir(rows, { minRead: 1e9, minSend: 1e9, window: 3600 }));
  solution: |
    type Row = { t: number; src: string; dst: string; out: number; in: number };

    function zanjir(rows: Row[], o: { minRead: number; minSend: number; window: number }): string[] {
      const inside = (ip: string) => ip.startsWith("10.");
      const sorted = [...rows].sort((a, b) => a.t - b.t);
      const hit = new Set<string>();
      for (const src of new Set(sorted.map((r) => r.src).filter(inside))) {
        const mine = sorted.filter((r) => r.src === src);
        const reads = mine.filter((r) => inside(r.dst));
        for (const first of reads) {
          const read = reads.filter((r) => r.t <= first.t).reduce((n, r) => n + r.in, 0);
          if (read < o.minRead) continue;
          const sent = mine.filter((r) => !inside(r.dst) && r.t > first.t && r.t - first.t <= o.window).reduce((n, r) => n + r.out, 0);
          if (sent >= o.minSend) hit.add(src);
        }
      }
      return [...hit].sort();
    }

    const day = soc.day({ scenarios: ["exfiltration"] });
    const rows = day.of("flow").map((e) => ({ t: e.t, src: e.src!, dst: e.dst!, out: Number(e.data.orig_bytes), in: Number(e.data.resp_bytes) }));
    console.log(zanjir(rows, { minRead: 1e9, minSend: 1e9, window: 3600 }));
  solutionNotes: |
    - Yuborish tashqi oqimlar **yig'indisi**, bitta ulanish hajmi emas.
    - Vaqt tartibi muhim: avval o'qish, keyin yuborish. Teskari ketma-ketlik boshqa ma'no beradi.
    - O'qish jami hisobi chegaraga yetgan paytdan boshlab oyna sanaladi.
    - Natija nomzod: baytlar bir xil kontent ekanini fayl darajasidagi log tasdiqlaydi.
  checklist:
    - "ko'p bo'lakli yuborish yig'ib hisoblanadi"
    - "yuborish o'qishdan oldin bo'lsa mos kelmaydi"
    - "oynadan tashqari yuborish hisoblanmaydi"
    - "ichki manzilga yuborish exfiltration emas"
---

## Muammo

Soat 22:20 da proxy logida `ws-118` dan tashqi bulut xizmatiga yuzlab megabaytli yuklashlar paydo bo'ldi. Bu zaxira nusxami, marketing videosimi yoki mijozlar bazasining ko'chirilishimi? Flow yozuvi buni aytmaydi. Lekin noto'g'ri javobning narxi ikki tomonlama: e'tiborsiz qoldirilsa, ma'lumot ketadi; har katta yuklash incident deb e'lon qilinsa, SOC odamlarning oddiy ishini to'xtatadi. Darsning savoli: **qaysi yuklash tekshiruvga arziydi va tekshiruv nimani isbotlashi kerak**.

## Asosiy g'oya

**Exfiltration** - ma'lumotni tashkilot nazoratidan tashqariga olib chiqish. ATT&CK uni alohida taktika (`TA0010`) sifatida beradi: ma'lumot ko'pincha siqiladi yoki shifrlanadi va boshqaruv kanali yoki boshqa yo'l orqali chiqariladi. Ikki texnika ko'p uchraydi:

| Texnika | Mazmuni | Himoyachi qayerdan ko'radi |
|---|---|---|
| `T1048` Exfiltration Over Alternative Protocol | C2 kanalidan boshqa protokol bilan (FTP, SMTP, HTTP/S, DNS, SMB va hokazo) | flow, protokol loglari, egress firewall |
| `T1567` Exfiltration Over Web Service | mavjud tashqi veb xizmat orqali; `T1567.002` bulut saqlash | proxy, DNS, xizmatning audit logi |

Ikkinchisi qiyinroq: xizmatning o'zi qonuniy, trafik TLS ichida va firewall uni allaqachon o'tkazadi.

## Chuqurroq: to'rt o'lchov

### Yo'nalish

Flow'da `orig_bytes` boshlovchi yuborgan, `resp_bytes` qaytgan bayt (45-dars). Ichkaridan boshlangan tashqi ulanishda **tashqariga chiqish** `orig_bytes`. Eng oddiy xato: ikkisini qo'shib "trafik ko'p" deb xulosa qilish. Server tomonidan boshlangan ulanishda yo'nalish teskari bo'ladi, shuning uchun kim boshlovchi ekanini ham qarang.

### Nisbat

Odatiy veb ish stansiyasi ko'proq oladi. `out / in` nisbati 1 dan ancha katta bo'lsa, ulanish yuklashga o'xshaydi. Laboratoriyada `soc.net.exfil` standart sharoitda uchta shartni birga talab qiladi: jami chiqish kamida `100 MB`, `out / in` kamida 3 va (baseline bo'lsa) manbaning odatiy kunlik chiqishidan kamida 3 barobar ko'p. Bu sonlar bizning o'quv modelniki; real qiymat o'z trafikingizdan olinadi.

### Baseline

Rol bo'yicha odat farqli: video montaj qiluvchi stansiya uchun gigabaytlar normal, kadrlar bo'limi uchun emas. Shuning uchun baseline **manba** (yoki rol guruhi) bo'yicha quriladi. Baseline davri yetarlicha uzun va toza bo'lsin: oylik yopilishi, ta'til va zaxira kunlarini o'z ichiga olsin. Agar baseline davrida exfiltration bo'lgan bo'lsa, u "odat" ga aylanib qoladi.

### Manzil konteksti

| Savol | Manba |
|---|---|
| Manzil birinchi marta ko'rinayaptimi | o'tgan davrdagi flow, DNS |
| Toifasi nima (bulut saqlash, yangi domen) | proxy, protective DNS |
| Akkaunt korporativmi yoki shaxsiy | xizmat audit logi, proxy (ochsa) |
| Kim va qaysi jarayon yuklagan | proxy autentifikatsiyasi, EDR |

### DLP

NIST lug'atidagi ta'rifga ko'ra DLP tizim ishlatilayotgan (endpoint), harakatdagi (tarmoq) va saqlanayotgan ma'lumotni aniqlash, kuzatish va himoyalash qobiliyati, kontentni chuqur tekshirish va tranzaksiya konteksti bilan. Amalda uch joyda turadi va har biri boshqa narsani ko'radi:

- **endpoint agenti** faylni yuborilishdan oldin, shifrlanmagan holda ko'radi, lekin faqat agent bor qurilmada;
- **tarmoq nuqtasi** o'tayotgan oqimni tekshiradi, shifr ochilmasa kontent ko'rinmaydi (47-dars);
- **saqlash va xizmat ichida** (pochta, bulut) fayl turi va ulashish sozlamasini ko'radi, faqat shu xizmat doirasida.

DLP kontentni andoza (masalan karta raqami formati) yoki hujjat barmoq izi bo'yicha taniydi. Arxivlangan va parollangan fayl yoki rasmga olingan matn bunday tekshiruvdan o'tib ketishi mumkin. Shuning uchun DLP yakka to'siq emas: ruxsatlar, ma'lumot tasnifi va egress nazorati bilan birga ishlaydi.

### Kanallar va ularning dalili

Tarmoqdagi hajm qoidasi faqat bitta yo'lni ko'radi. Himoyachi ma'lumot chiqishi mumkin bo'lgan har yo'l uchun qaysi manba dalil berishini oldindan bilishi kerak:

| Chiqish yo'li | Asosiy dalil | Tipik bo'shliq |
|---|---|---|
| Tashqi bulut yoki fayl almashuv sayti | proxy, DNS, xizmat audit logi | shaxsiy akkaunt auditi sizda yo'q |
| Elektron pochta | pochta serveri yoki xizmati logi, DLP | yo'naltirish qoidalari (68-dars) |
| Boshqa protokol (SSH, FTP, SMB) tashqariga | egress firewall, flow | ruxsat etilgan hamkor manzillari |
| DNS so'rovlari ichida | resolver logi (46-dars) | begona resolverga to'g'ridan-to'g'ri so'rov |
| Olinadigan disk | endpoint agenti, qurilma auditi | agentsiz qurilma |
| Cloud'dagi ruxsat o'zgartirish yoki nusxa | cloud audit logi (69-dars) | tarmoqda umuman trafik yo'q |

Oxirgi qatorga alohida e'tibor bering: obyektni ommaviy qilish yoki boshqa akkauntga nusxalash sizning tarmog'ingizdan o'tmaydi. ATT&CK bunday holatni alohida texnika sifatida ko'radi (`T1537` Transfer Data to Cloud Account). Demak "egress'da hech narsa yo'q" javobi cloud hodisasini istisno qilmaydi.

### Triage tartibi

Alert kelganda tahlilchi savollarni arzonidan boshlaydi:

1. Manzil korporativ ruxsat ro'yxatidami. Bo'lsa, akkaunt ham korporativmi.
2. Foydalanuvchining vazifasi shu hajmni tushuntiradimi (egasi yoki rahbaridan so'raladi, lekin shubhali xodimning o'ziga darhol xabar berish tergovni buzishi mumkin: tartibni playbook belgilaydi).
3. Yuklashdan oldingi soatlarda qaysi resurslardan o'qilgan va ularning tasnifi qanday.
4. Jarayon nima: brauzer, sinxronlash klienti, buyruq satri vositasi yoki noma'lum dastur.
5. Ish vaqti va joylashuv odatdagidekmi, akkauntda boshqa shubhali belgi bormi (yangi qurilma, login).

Javoblar incident yoki yopish qaroriga olib keladi. Yopilsa ham sabab yozib qo'yiladi: keyingi safar shu yuklash tanilgan ish sifatida tez ko'rib chiqiladi.

### DLP'ni joriy etishdagi qaror

DLP'ni birdan bloklash rejimida yoqish ko'p yolg'on to'xtatish beradi va foydalanuvchilar aylanma yo'l izlaydi. Amaliy tartib: avval qaysi ma'lumot himoyalanishini tasniflash (mijoz shaxsiy ma'lumoti, haydovchi hujjatlari, moliya), keyin faqat kuzatish rejimida natijani o'lchash, so'ng aniqligi tekshirilgan qoidalar uchun ogohlantirish va oxirida bloklash. Har bosqichda istisno so'rash yo'li bo'lsin: ish to'xtab qolgan xodim kimga yozishini bilishi kerak. Qoida egasi, qayta ko'rish sanasi va o'lchovi (yolg'on to'xtatishlar ulushi) oldindan belgilanadi.

## Misol: bulutga tunda yuklash

> **Ta'lim maqsadida.** Bu yerda ma'lumotni tashqi bulutga chiqarish faqat himoyachi ko'radigan sintetik flow va proxy logi sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini); loglardagi xodim faoliyati shaxsga doir ma'lumot bo'lgani uchun faqat vakolat doirasida ko'riladi (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

```soc run
const day = soc.day({ scenarios: ["exfiltration"] });
const base = soc.day({ date: "2026-03-02", seed: 2 });
const ex = soc.net.exfil(day.events, { baseline: base.events });
soc.table(ex.slice(0, 3), ["src", "dst", "flows", "out", "in", "ratio", "factor", "flagged"]);
console.log(`juftlik: ${ex.length}, belgilangan: ${ex.filter((x) => x.flagged).length}`);
const ichki = day.of("flow").filter((e) => Number(e.data.orig_bytes) > 1e9);
for (const e of ichki) console.log("eng katta yuklash:", e.src, "->", e.dst, `${(Number(e.data.orig_bytes) / 1e9).toFixed(0)} GB, port ${e.data.id_resp_p}`);
```

```text
 src          | dst          | flows | out        | in       | ratio   | factor    | flagged
--------------+--------------+-------+------------+----------+---------+-----------+---------
 10.20.10.118 | 203.0.113.67 | 6     | 5708916917 | 12000000 | 475.743 | 63596.347 | true
 10.20.10.130 | 203.0.113.89 | 116   | 77240      | 104506   | 0.739   | 0.485     | false
 10.20.10.120 | 203.0.113.89 | 107   | 77194      | 418485   | 0.184   | 0.55      | false
juftlik: 241, belgilangan: 1
eng katta yuklash: 10.20.10.20 -> 10.20.20.40 38 GB, port 22
```

241 juftlikdan bittasi belgilandi: `ws-118` dan 5.7 GB, qaytgani 12 MB, hostning kundalik yuklashidan o'n minglab barobar ko'p. Factor bu qadar katta chiqishiga sabab: odatiy kunda bu stansiya tashqariga juda oz yuborgan. Qolgan ikki qatordagi telemetriya esa davriy, lekin hajmi arzimas (48-dars). Kun ichidagi eng katta yuklash 38 GB, lekin u **ichki** zaxira nusxa (`fs01` dan `mon01` ga SSH): shuning uchun tashqi yo'nalish sharti hajmdan oldin qo'llanadi.

Bulutga yuklashdan oldin nima bo'lganini qaraymiz:

```soc run
const day = soc.day({ scenarios: ["exfiltration"] });
const ws = soc.asset("ws-118")!.ip;
for (const e of day.of("flow").filter((x) => x.src === ws && (Number(x.data.orig_bytes) > 1e8 || Number(x.data.resp_bytes) > 1e8))) {
  console.log(soc.time.iso(e.t).slice(11, 16), e.dst, `yubordi ${(Number(e.data.orig_bytes) / 1e9).toFixed(2)} oldi ${(Number(e.data.resp_bytes) / 1e9).toFixed(2)} GB`);
}
const p = day.of("proxy").find((e) => e.src === ws && e.data.category === "cloud-storage")!;
console.log(p.data.host, p.data.category, p.user);
```

```text
17:00 10.20.10.20 yubordi 0.00 oldi 6.20 GB
17:20 203.0.113.67 yubordi 0.92 oldi 0.00 GB
17:26 203.0.113.67 yubordi 0.98 oldi 0.00 GB
17:33 203.0.113.67 yubordi 0.92 oldi 0.00 GB
17:40 203.0.113.67 yubordi 0.92 oldi 0.00 GB
17:46 203.0.113.67 yubordi 0.98 oldi 0.00 GB
17:53 203.0.113.67 yubordi 0.99 oldi 0.00 GB
fayl-bulut.example.net cloud-storage f.vohidov
```

Vaqtlar UTC, Toshkent bo'yicha 22:00-22:53. Avval fayl serveridan (`10.20.10.20`) 6.2 GB o'qilgan, 20 daqiqadan keyin bulut xizmatiga olti bo'lakda jami 5.7 GB ketgan, proxy foydalanuvchini `f.vohidov` deb beradi. Hisobotdagi to'g'ri shakl: "stansiya 6.2 GB o'qidi va keyin 5.7 GB yukladi". "Aynan o'sha fayllar chiqdi" degan gap uchun fayl darajasidagi dalil kerak: fayl serverining kirish auditi, EDR'dagi fayl va jarayon yozuvi, xizmatning audit logi. Akkaunt kimniki ekanini proxy foydalanuvchisi aytmaydi: bulut xizmatidagi akkaunt shaxsiy yoki korporativ bo'lishi mumkin.

```mermaid
sequenceDiagram
  participant F as "fs01"
  participant W as "ws-118"
  participant B as "fayl-bulut.example.net"
  F->>W: 6.2 GB (SMB, 22:00)
  W->>B: 6 ta yuklash, jami 5.7 GB (22:20-22:53)
  B-->>W: 12 MB javob
```

### Bo'lingan yuklash va manba yig'indisi

Yuqoridagi qoida `(manba, manzil)` juftligini ko'radi. Bitta stansiyadan uchta tashqi manzilga 80 MB dan ketgan sun'iy misolda uni manba bo'yicha yig'indi bilan solishtiramiz:

```soc run
const T = soc.time.parse("2026-03-03T10:00:00Z");
const base = soc.day({ date: "2026-03-02", seed: 2 });
const ws = soc.asset("ws-104")!.ip;
const yuklash = [21, 22, 23].map((n, i) => ({ d: soc.make.flow(T + i * 600, ws, `198.51.100.${n}`, 443, { out: 8e7, in: 2e5 }) }));
const ex = soc.net.exfil(soc.dataset(yuklash).events, { baseline: base.events });
console.log(`juftlik bo'yicha belgilangan: ${ex.filter((x) => x.flagged).length} / ${ex.length}`);
const jami = ex.reduce((n, x) => n + x.out, 0);
const odat = base.of("flow").filter((e) => e.src === ws && !soc.asset(e.dst!)).reduce((n, e) => n + Number(e.data.orig_bytes), 0);
console.log(`manba jami: ${jami / 1e6} MB, oldingi kunda ${(odat / 1e6).toFixed(2)} MB, belgilandi: ${jami >= 1e8 && jami >= 3 * odat}`);
```

```text
juftlik bo'yicha belgilangan: 0 / 3
manba jami: 240 MB, oldingi kunda 0.05 MB, belgilandi: true
```

Har juftlik `100 MB` chegarasidan past, shuning uchun birinchi qoida jim. Manba bo'yicha jami esa 240 MB va hostning o'z odatidan ming barobardan ko'p. Ikkala hisob birga yuritiladi: juftlik manzilni aniq ko'rsatadi, manba yig'indisi bo'lingan yuklashni qoplaydi. Belgilangan host baribir nomzod: bir necha xizmatga qonuniy yuklash ham shunday ko'rinadi.

### Mashq: yig'ish va yuborishni bog'lash

```soc run
type Row = { t: number; src: string; dst: string; out: number; in: number };

function zanjir(rows: Row[], o: { minRead: number; minSend: number; window: number }): string[] {
  // TODO: ichki o'qish va undan keyingi tashqi yuborishni bog'lang
  return [...new Set(rows.filter((r) => !r.dst.startsWith("10.") && r.out >= o.minSend).map((r) => r.src))].sort();
}

const day = soc.day({ scenarios: ["exfiltration"] });
const rows = day.of("flow").map((e) => ({ t: e.t, src: e.src!, dst: e.dst!, out: Number(e.data.orig_bytes), in: Number(e.data.resp_bytes) }));
console.log(zanjir(rows, { minRead: 1e9, minSend: 1e9, window: 3600 }));
```

```soc test
const r = (t: number, src: string, dst: string, out: number, inn: number) => ({ t, src, dst, out, in: inn });
const o = { minRead: 1000, minSend: 900, window: 100 };
const S = "10.20.20.20", E = "203.0.113.9", a = "10.20.10.1";
check("o'qish keyin yig'ib yuborish topiladi", () => zanjir([r(0, a, S, 1, 1500), r(10, a, E, 500, 1), r(20, a, E, 500, 1)], o).join() === a);
check("yuborish o'qishdan oldin mos emas", () => zanjir([r(0, a, E, 5000, 1), r(10, a, S, 1, 1500)], o).length === 0);
check("oynadan tashqari yuborish mos emas", () => zanjir([r(0, a, S, 1, 1500), r(500, a, E, 5000, 1)], o).length === 0);
check("ichki manzilga yuborish hisoblanmaydi", () => zanjir([r(0, a, S, 1, 1500), r(10, a, S, 5000, 1)], o).length === 0);
check("o'qish kam bo'lsa mos emas", () => zanjir([r(0, a, S, 1, 100), r(10, a, E, 5000, 1)], o).length === 0);
check("ssenariyda ws-118", () => {
  const day = soc.day({ scenarios: ["exfiltration"] });
  const rows = day.of("flow").map((e) => r(e.t, e.src!, e.dst!, Number(e.data.orig_bytes), Number(e.data.resp_bytes)));
  return zanjir(rows, { minRead: 1e9, minSend: 1e9, window: 3600 }).join() === soc.asset("ws-118")!.ip;
});
```

### Vaqt kesimi va yig'indi

Qoida bitta ulanishni emas, ma'lum oynadagi **jami** hajmni o'lchashi kerak: bitta manbadan bir manzilga yoki bir toifadagi manzillarga kun davomida yuborilgan hamma baytlar. Manzil bo'yicha yig'indi bilan birga manba bo'yicha barcha tashqi manzillarga jami hajmni ham hisoblang, shunda bir nechta xizmatga bo'lingan yuklash ham ko'rinadi. Ikkinchi kesim sekin o'sish: kunlik qiymat chegaradan past bo'lsa ham, haftalik yig'indi rolga xos bo'lmagan darajaga chiqqan bo'lishi mumkin. Shu sababli qisqa va uzun oynali ikkita hisob yuritiladi (48-darsdagi kabi).

## Nimani o'lchash va sozlash

Qoidani joriy etgach, uch sonni kuzating. Birinchi, kuniga nechta juftlik belgilanadi va ulardan nechtasi ruxsat etilgan ish bo'lib chiqadi: ko'p takrorlanadigan qonuniy oqimlar (zaxira xizmati, video hosting) manzil va rol bo'yicha tor istisnoga o'tadi. Ikkinchi, baseline qancha host uchun yo'q: yangi host uchun `factor` hisoblanmaydi va qoida faqat mutlaq chegaraga tayanadi. Uchinchi, qamrov: qaysi egress yo'llari (proxy, to'g'ridan-to'g'ri internet, mehmon Wi-Fi, mobil) logga tushadi. Ko'rinmaydigan yo'l bo'lsa, qoida natijasi "exfiltration yo'q" degani emas.

Javob variantlari ham oldindan yozilsin: hostni ajratish, akkaunt sessiyasini bekor qilish, manzilni vaqtincha bloklash, xizmat provayderiga murojaat. Qaysi biri tanlanishi ma'lumot turiga bog'liq: shaxsga doir ma'lumot ketgan bo'lsa, huquq va maxfiylik mas'ullari darhol jalb qilinadi.

## Qachon qo'llamaslik kerak

**Hajmni yagona mezon qilmang.** Kichik hajmdagi eng qimmatli ma'lumot (parol bazasi, kalit fayli) bu qoidada umuman ko'rinmaydi. Uni maxfiy fayllarga kirish auditi va DLP ushlashi kerak.

**Katta yuklashni avtomatik uzmang.** Zaxira, ish topshirish yoki media fayl uzilsa, biznes zarar ko'radi. Avval tasnif va egasini tekshiring.

**Kuzatuvni ortiqcha kengaytirmang.** Hamma xodimning har bir faylini o'qiydigan DLP o'zi shaxsga doir ma'lumot ombori va ishonch muammosi. Maqsad, qamrov va saqlash muddatini e'lon qiling.

**Baseline'ni abadiy deb bilmang.** Rol o'zgarsa, yangi tizim joriy etilsa yoki oylik davr boshlansa, u eskiradi.

**Flow'dan tarkib haqida xulosa chiqarmang.** U faqat kim, kimga, qachon va qancha deydi.

## Amalda nima qilish kerak

- Egress nuqtalarini sanang va har biridan flow yoki proxy log olinishini tekshiring.
- Manba va rol bo'yicha kunlik tashqi yuklash baseline'ini quring.
- Bulut saqlash toifasi uchun korporativ akkaunt va ruxsat ro'yxatini belgilang.
- Maxfiy resurslardagi katta o'qishni keyingi tashqi yuklash bilan bog'laydigan korrelyatsiya yozing (28-dars).
- Eskalatsiya mezoni: tasniflangan ma'lumot manbasidan o'qish va tanilmagan tashqi manzilga katta yuklash birga kelsa, incident oching.

## Xulosa

- Tashqariga chiqishni `orig_bytes`, nisbat va manbaning o'z baseline'i bilan o'lchang.
- Laboratoriyada 241 juftlikdan bittasi belgilandi; 38 GB ichki zaxira esa yo'nalish sharti tufayli tekshiruvga tushmadi.
- Yig'ish va yuborish ketma-ketligi kuchli belgi, kontent bir xilligini esa fayl darajasidagi log isbotlaydi.
- DLP endpoint, tarmoq va xizmat nuqtalarida turlicha ko'radi; shifr ochilmasa tarmoqda kontent yo'q.
- Hajm qoidasi kichik, lekin qimmatli ma'lumot chiqishini qamramaydi: ruxsat va audit bilan to'ldiring.
