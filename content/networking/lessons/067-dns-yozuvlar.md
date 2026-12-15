---
n: 67
slug: dns-yozuvlar
title: "Record turlari: A, AAAA, CNAME, MX, TXT, NS, SOA, SRV, CAA, HTTPS/SVCB"
summary: "DNS yozuvining umumiy tuzilishi (name, TTL, class, type, RDATA) va RRset tushunchasi, so'ng har bir tur nima uchun kerakligi: A va AAAA manzil beradi, CNAME alias qiladi va nega zona apex'ida mumkin emas, NS va SOA zonani boshqaradi, MX pochtani yo'naltiradi, TXT matn tashiydi, SRV xizmat uchun host va port beradi, CAA sertifikat berishni cheklaydi, HTTPS/SVCB esa alias va ulanish parametrlarini (alpn, port, hint'lar) bitta so'rovda yetkazadi. dig bilan olingan real javoblar bayt-bayt o'qiladi, uzun TXT qiymatning 255 baytlik bo'laklarga bo'linishi ko'rsatiladi va RFC 2782 bo'yicha SRV server tanlash algoritmi mashq sifatida yoziladi."
duration: 55
sources:
  - id: rfc1035
    note: "Resource record formati (NAME, TYPE, CLASS, TTL, RDLENGTH, RDATA), character-string, A, NS, CNAME, SOA, MX va TXT yozuvlarining RDATA tuzilishi"
  - id: rfc2782
    note: "SRV yozuvi: _Service._Proto.Name owner nomi, priority, weight, port va target maydonlari, server tanlash algoritmi (priority bo'yicha guruh, weight bo'yicha running sum), target '.' ma'nosi"
  - id: rfc8659
    note: "CAA yozuvi: flags, tag va value maydonlari, issue, issuewild va iodef tag'lari, nomdan yuqoriga qarab CAA RRset qidirish"
  - id: rfc9460
    note: "SVCB va HTTPS yozuvlari: 2.2 RDATA formati, 2.4 AliasMode (priority 0) va ServiceMode, 7 alpn, port va hint parametrlari, 9.1 va 10.4 HTTPS RR va standart bo'lmagan port nomlari"
  - id: rfc2181
    note: "10.3: MX va NS alias (CNAME) nomga ko'rsatmasligi kerak"
quiz:
  - q: "DevOps jamoasi `example.com` ni CDN ga yo'naltirish uchun apex'ga `CNAME cdn.example.net.` yozmoqchi. Zonada allaqachon SOA, NS va MX yozuvlari bor. Nega bu ishlamaydi va nima qilish kerak?"
    options:
      - "CNAME faqat `www` kabi subdomen uchun yoziladi, apex'da DNS protokoli uni umuman taqiqlaydi; yagona yo'l A yozuvini qo'lda yangilab turish"
      - "Nomda CNAME bo'lsa boshqa ma'lumot bo'lmasligi kerak, apex'da esa SOA va NS majburiy turadi. Provayder apex uchun ALIAS/ANAME (zona ichida A/AAAA ga aylantiriladi) yoki HTTPS yozuvining AliasMode'ini taklif qilishi mumkin"
      - "CNAME apex'da ishlaydi, faqat TTL 300 sekunddan kichik bo'lishi kerak"
      - "Apex'ga CNAME faqat MX yozuvi bo'lmasa yoziladi; MX'ni o'chirsangiz, boshqa hech narsa to'sqinlik qilmaydi"
    answer: 1
    explain: "CNAME 'bu nom boshqa nomning alias'i' degan ma'noni beradi, shuning uchun o'sha nomda boshqa yozuv turlari bo'lmasligi kerak. Zona apex'ida esa SOA va NS yozuvlari doim bor, shuning uchun CNAME sig'maydi (MX olib tashlansa ham SOA va NS qoladi). Birinchi variant CNAME'ni subdomen bilan cheklaydi, aslida muammo apex'dagi boshqa yozuvlarda. Uchinchi variantda TTL hech qanday rol o'ynamaydi. Real yechimlar: provayder tomonidagi ALIAS/ANAME (bu protokol yozuvi emas) yoki RFC 9460 dagi HTTPS yozuvi AliasMode'i (priority 0), lekin u faqat HTTPS biladigan klientlar uchun ishlaydi, shuning uchun A/AAAA ham qolishi kerak."
  - q: "`_postgres._tcp.example.com` uchun SRV javobida `10 60 5432 db1`, `10 40 5432 db2`, `20 0 5432 db3` bor. Klient qaysi hostga ulanadi?"
    options:
      - "Uchtasi orasidan tasodifiy: priority faqat ma'lumot uchun"
      - "Eng katta weight'li db1 ga, u o'chsa db2 ga, keyin db3 ga: weight tartib belgilaydi"
      - "Avval db3 ga, chunki weight 0 'zaxira emas, asosiy' degan ma'noni beradi"
      - "Avval db1 va db2 orasidan 60:40 nisbatda tasodifiy tanlaydi; ikkalasi ham ishlamasa, db3 ga o'tadi"
    answer: 3
    explain: "Priority eng kichik bo'lgan guruh birinchi sinab ko'riladi (10), guruh ichida esa weight tanlash ehtimolini belgilaydi (60:40). Priority 20 guruhi faqat birinchi guruhdagi hech bir host javob bermasa ishlatiladi. Weight tartib emas, ehtimol; priority esa tasodifiy emas, tartib. Weight 0 'tanlanmaydi' degani emas, lekin guruhda boshqa vaznli yozuvlar bo'lsa tanlanish ehtimoli juda kichik."
  - q: "`example.com` da `CAA 0 issue \"letsencrypt.org\"` bor. `api.example.com` da CAA yozuvi yo'q. Boshqa CA `api.example.com` uchun sertifikat berishi mumkinmi?"
    options:
      - "Ha: CAA faqat u yozilgan aniq nomga tegishli, `api.example.com` da yozuv yo'q"
      - "Yo'q: CA `api.example.com` da CAA topmasa, ota nomga (`example.com`) ko'tariladi va u yerdagi RRset'ni qo'llaydi, shuning uchun faqat letsencrypt.org berishi mumkin"
      - "Ha, chunki CAA faqat wildcard sertifikatlarga tegishli"
      - "Yo'q, chunki CAA yozuvi bo'lmagan nomga sertifikat umuman berilmaydi"
    answer: 1
    explain: "CA tekshirilayotgan nomdan boshlab yuqoriga qarab birinchi CAA RRset'ini qidiradi va uni qo'llaydi: subdomen o'z CAA yozuvini bermasa, ota zonadagi qoida meros bo'ladi. Birinchi variant shu ko'tarilishni inkor qiladi. Uchinchi va to'rtinchi variantlar noto'g'ri: CAA oddiy sertifikatlarga ham tegishli, hech qayerda CAA bo'lmasa esa cheklov yo'q."
  - q: "Dars laboratoriyasida 300 belgili DKIM qiymati TXT yozuviga yozilganda rdata 320 bayt chiqdi (1 + 255 + 1 + 63). Bu nimani anglatadi?"
    options:
      - "Yozuv buzilgan: TXT 255 baytdan uzun bo'lishi mumkin emas"
      - "RDATA uzunligi maydoni 8 bit, shuning uchun qiymat 255 baytga qirqiladi"
      - "TXT RDATA bir yoki bir nechta character-string'dan iborat, har biri uzunlik baytidan va 255 baytgacha ma'lumotdan; uzun qiymat bo'laklarga bo'linib bitta yozuvda yuboriladi, iste'molchi ularni birlashtiradi"
      - "Qiymat ikkita alohida TXT yozuviga ajratildi, resolver ularni alohida keshlaydi"
    answer: 2
    explain: "255 chegarasi bitta character-string uchun, butun yozuv uchun emas (RDLENGTH 16 bit). Uzun qiymat ketma-ket string'larga bo'linadi va bitta RR ichida turadi; DKIM, SPF kabi iste'molchilar ularni ajratgichsiz ulaydi. Uchinchi javobdan boshqalari noto'g'ri: yozuv buzilmagan, qirqilmagan va ikki RR emas, bitta RR ning ikkita string'i."
  - q: "`example.com` uchun `HTTPS 1 . alpn=\"h3,h2\" ipv4hint=192.0.2.10` yozuvi bor. TargetName `.` nimani bildiradi va `alpn` brauzerga nima beradi?"
    options:
      - "ServiceMode'da `.` yozuv egasining nomi (`example.com`) ishlatilishini bildiradi; `alpn` esa server h3 va h2 ni qo'llashini aytadi, shuning uchun brauzer birinchi urinishdayoq HTTP/3 (QUIC) ni sinay oladi"
      - "Xizmat mavjud emas: `.` brauzerga bu domenga ulanmaslikni aytadi"
      - "Brauzer boshqa nomga yo'naltiriladi, `alpn` esa faqat TLS sertifikat turini bildiradi"
      - "`.` ildiz zonaga murojaat, `alpn` esa DNS server qaysi protokolda javob berishini ko'rsatadi"
    answer: 0
    explain: "RFC 9460 da ServiceMode (priority 0 dan boshqa) yozuvida TargetName '.' bo'lsa, yozuv egasining nomi target hisoblanadi. alpn esa shu xizmat qaysi ilova protokollarini qo'llashini oldindan aytadi: klient avval HTTP/1.1 yoki HTTP/2 orqali ulanib, Alt-Svc header'ini kutishi shart bo'lmaydi (81-darsda batafsil). AliasMode'da (priority 0) '.' xizmat yo'qligini bildiradi, lekin bu yerda priority 1."
  - q: "Dastur `dns.lookup('mail.example.com')` chaqirganda zona serveri har safar ikkita so'rovni (A va AAAA) ko'rdi, bu so'rovlar qayta-qayta keldi. Mexanizm nega bunday?"
    options:
      - "A va AAAA bitta yozuv turi, server bir so'rovni ikki marta hisoblagan"
      - "Server mijozga javobda faqat bitta turni berishi mumkin, shuning uchun ikkinchisi qayta so'raladi"
      - "Resolver ikkala manzil oilasini so'raydi, chunki nomning IPv4 va IPv6 manzillari alohida yozuv turlarida saqlanadi (A va AAAA)"
      - "AAAA faqat A javobi kelmasa so'raladi"
    answer: 2
    explain: "A faqat IPv4 manzil, AAAA faqat IPv6 manzil saqlaydi: ular alohida RRset'lar. getaddrinfo (dns.lookup uni ishlatadi) odatda ikkalasini so'raydi, shuning uchun serverda juft so'rov ko'rinadi (68-darsda bu keshsiz holat laboratoriyada ko'rsatiladi). AAAA javobda yozuv bo'lmasa ham so'rov jo'natilgan bo'ladi: NODATA javobi ham javob."
task:
  title: "SRV yozuvidan server tanlash"
  prompt: |
    `pickSrv(rrs, rnd)` funksiyasini RFC 2782 bo'yicha yozing.

    - `rrs` - SRV yozuvlari: `priority`, `weight`, `port`, `target`.
    - Faqat eng kichik `priority` qiymatli guruh ko'rib chiqiladi.
    - Guruh ichida `weight` 0 yozuvlar boshiga qo'yiladi, so'ng running sum (vaznlarning o'sib boruvchi yig'indisi) hisoblanadi. `n = Math.floor(rnd * (sum + 1))`, ya'ni 0 dan `sum` gacha (ikkalasi ham kiradi) son tanlanadi. Running sum `n` dan kichik bo'lmagan birinchi yozuv qaytariladi.
    - Tanlangan yozuvning `target` qiymati `"."` bo'lsa (xizmat yo'q) yoki `rrs` bo'sh bo'lsa `null` qaytaring.

    Testlar priority tartibini, weight chegaralarini, weight 0 holatini va `"."` targetni tekshiradi.
  lang: ts
  starter: |
    type Srv = { priority: number; weight: number; port: number; target: string };

    // _postgres._tcp.example.com SRV javobi (dig bilan olingan)
    const records: Srv[] = [
      { priority: 10, weight: 60, port: 5432, target: "db1.example.com." },
      { priority: 10, weight: 40, port: 5432, target: "db2.example.com." },
      { priority: 20, weight: 0, port: 5432, target: "db3.example.com." },
    ];

    // RFC 2782 bo'yicha bitta server tanlaydi. rnd - [0, 1) oralig'idagi tasodifiy son.
    function pickSrv(rrs: Srv[], rnd: number): Srv | null {
      // TODO: 1) eng kichik priority guruhini oling;
      // 2) weight 0 yozuvlarni guruh boshiga qo'ying;
      // 3) yig'indi bo'yicha running sum hisoblang;
      // 4) 0 dan yig'indigacha (ikkalasi ham kiradi) son tanlang: Math.floor(rnd * (sum + 1));
      // 5) running sum >= tanlangan son bo'lgan birinchi yozuvni qaytaring.
      return rrs[0];
    }

    console.log(pickSrv(records, 0.1)?.target);
    console.log(pickSrv(records, 0.9)?.target);
  solution: |
    type Srv = { priority: number; weight: number; port: number; target: string };

    // _postgres._tcp.example.com SRV javobi (dig bilan olingan)
    const records: Srv[] = [
      { priority: 10, weight: 60, port: 5432, target: "db1.example.com." },
      { priority: 10, weight: 40, port: 5432, target: "db2.example.com." },
      { priority: 20, weight: 0, port: 5432, target: "db3.example.com." },
    ];

    // RFC 2782 bo'yicha bitta server tanlaydi. rnd - [0, 1) oralig'idagi tasodifiy son.
    function pickSrv(rrs: Srv[], rnd: number): Srv | null {
      if (rrs.length === 0) return null;
      const best = Math.min(...rrs.map((r) => r.priority));
      const group = rrs.filter((r) => r.priority === best);
      const ordered = [...group.filter((r) => r.weight === 0), ...group.filter((r) => r.weight > 0)];
      const sum = ordered.reduce((a, r) => a + r.weight, 0);
      const n = Math.floor(rnd * (sum + 1));
      let running = 0;
      for (const r of ordered) {
        running += r.weight;
        if (running >= n) return r.target === "." ? null : r;
      }
      return null;
    }

    console.log(pickSrv(records, 0.1)?.target);
    console.log(pickSrv(records, 0.9)?.target);
  solutionNotes: |
    - Birinchi qadam priority bo'yicha filtr: faqat eng kichik qiymatli guruh qatnashadi, qolganlari zaxira. Priority tasodifiy emas, qat'iy tartib beradi.
    - Guruh ichida RFC weight 0 yozuvlarni boshiga qo'yishni talab qiladi. Ularning running sum'i 0, shuning uchun faqat `n = 0` bo'lganda tanlanadi: vaznli yozuvlar bor joyda ularning ehtimoli juda kichik.
    - `n` ni `floor(rnd * (sum + 1))` bilan olish 0 dan `sum` gacha (chegaralari bilan) teng ehtimolli butun son beradi. `running >= n` sharti `n = 0` da birinchi yozuvni, `n = sum` da oxirgisini tanlaydi.
    - `rnd` ni tashqaridan berish funksiyani deterministik va testlanadigan qiladi. Real klientda u `Math.random()` bo'ladi.
    - Haqiqiy klient tanlangan server javob bermasa, shu guruhdan qolganlarini (tanlangan yozuvni olib tashlab, algoritmni qaytadan) va undan keyin keyingi priority guruhini sinaydi.
  checklist:
    - "Faqat eng kichik priority guruhi ko'rib chiqiladi"
    - "weight 0 yozuvlar guruh boshiga qo'yiladi"
    - "Tasodifiy son 0 dan sum gacha chegaralari bilan tanlanadi"
    - "Running sum >= n bo'lgan birinchi yozuv qaytariladi"
    - "target '.' yoki bo'sh ro'yxat uchun null qaytariladi"
---

## Muammo

Jamoa asosiy domen `example.com` ni CDN orqali xizmat qildirmoqchi. DNS panelida apex'ga `CNAME` yozishga urinadi: provayder rad etadi. Boshqa safar `CNAME` zonaga baribir kiradi (provayder buni jim qabul qiladi), va ertasi kuni pochta kelmay qoladi, chunki apex'dagi MX endi o'qilmaydi. Uchinchi muammo: Let's Encrypt o'rniga boshqa CA'dan sertifikat so'raganda CA "CAA yozuvi taqiqlaydi" deb rad qiladi, holbuki kimdir CAA'ni yillar oldin qo'ygan. To'rtinchisi: Postgres klasteri uchun `_postgres._tcp.example.com` nomi bo'yicha server topish kerak, brauzer esa HTTP/3 ni birinchi so'rovdayoq ishlatadi, qanday qilib?

Bularning hammasi bir savolga qaytadi: DNS nomi ostida aynan nima saqlanadi va har tur nima uchun alohida mavjud? "A yozuvi IP beradi" bilimi bu yerda yetmaydi. Turlar orasidagi qoidalarni (kim kim bilan bir nomda tura oladi, qaysi biri qaysi yozuvga ishora qiladi, qaysi biri faqat ma'lumot beradi) bilmasdan zonani to'g'ri yozib bo'lmaydi.

## Asosiy g'oya

### Resource record va RRset

DNS zonasidagi har bir yozuv (resource record, qisqacha RR yoki record) besh qismdan iborat: **name** (owner nomi), **type**, **class** (amalda doim `IN`), **TTL** va **RDATA** (turga bog'liq ma'lumot). Wire formatida RDATA'dan oldin 16 bitli `RDLENGTH` turadi, shuning uchun resolver turini bilmasa ham RDATA'ni o'tkazib yuborishi mumkin (65-darsda bayt-bayt ko'rdingiz). Yozuv turlari soni ko'p, lekin ularning har biri "name ostida nima turadi" savoliga javobning bir shakli.

Bir xil name, class va type'ga ega yozuvlar to'plami **RRset** deyiladi. Round-robin uchun bitta nomga bir nechta A yozuvi qo'yiladi: ular bitta RRset va resolver'ga birgalikda beriladi. RRset bo'linmaydi: keshlash, javob va imzolash (69-dars) butun to'plam bilan ishlaydi. RFC 2181 RRset ichidagi hamma yozuvning TTL'i bir xil bo'lishini talab qiladi.

### Manzil va alias: A, AAAA, CNAME

`A` yozuvi nomga IPv4 manzil (4 bayt), `AAAA` esa IPv6 manzil (16 bayt) beradi. Ular alohida tur, shuning uchun "nomda A yo'q" va "nomda AAAA yo'q" alohida holatlar. Ikkala oilani qo'llab-quvvatlovchi klient odatda ikkalasini ham so'raydi.

`CNAME` boshqa tur: u manzil bermaydi, "bu nomning kanonik nomi mana bu" deydi. Resolver CNAME'ni topsa, so'ralgan turni kanonik nom uchun yana so'raydi. Asosiy qoida: **CNAME bor nomda boshqa yozuv bo'lmasligi kerak**. Chunki so'rov "bu nom nima?" emas, "bu nomning A'si nima?" ko'rinishida kelganda, CNAME bor joyda A ham tursa, qaysi biri to'g'ri bo'lishi noaniq. Natija: zona apex'ida (`example.com`) CNAME yozib bo'lmaydi, chunki apex'da SOA va NS albatta bor. Xuddi shu sabab pochta nomlari uchun ham: MX apex'da turadi, uni CNAME bilan almashtirib bo'lmaydi.

### Zonani boshqarish: NS va SOA

`NS` yozuvi zona yoki sub-zona uchun mas'ul nom serverlarni ko'rsatadi (64-darsda delegation sifatida ko'rgansiz). `SOA` (Start of Authority) har zonada bitta bo'ladi va zona haqida meta-ma'lumot beradi:

| Maydon | Ma'nosi |
|---|---|
| `MNAME` | birlamchi nom server |
| `RNAME` | mas'ul shaxs pochtasi (nuqta `@` o'rnida: `hostmaster.example.com` = `hostmaster@example.com`) |
| `SERIAL` | zona versiyasi; ikkilamchi server o'zgarish bor-yo'qligini shu bilan biladi |
| `REFRESH` | ikkilamchi server serial'ni qanchalik tez-tez tekshiradi |
| `RETRY` | tekshirish muvaffaqiyatsiz bo'lsa qayta urinish oralig'i |
| `EXPIRE` | birlamchiga yetib bo'lmasa, ikkilamchi zonani qancha vaqt hali ishonchli deb hisoblaydi |
| `MINIMUM` | hozirgi ma'nosi: negative javoblarni keshlash muddati uchun yuqori chegara (68-darsda batafsil) |

Oxirgi maydon tarixiy sababdan chalg'itadi: dastlab "zonadagi eng kichik TTL" degan ma'noda edi, keyin RFC 2308 uni faqat negative caching uchun qoldirdi.

### Xizmatni topish: MX, SRV, HTTPS/SVCB

`MX` pochta uzatuvchi serverni aytadi: RDATA'da 16 bitli `preference` va `exchange` nomi. Kichik preference afzal. RFC 2181 bo'yicha MX exchange va NS nomi alias bo'lmasligi kerak: ular bevosita manzil yozuvli nomga (A/AAAA) ishora qiladi.

`SRV` MX g'oyasini umumlashtiradi: istalgan xizmat uchun host **va port** beradi. Owner nomi `_xizmat._protokol.nom` ko'rinishida (`_postgres._tcp.example.com`), RDATA esa `priority`, `weight`, `port`, `target`. Priority qat'iy tartib beradi (kichigi birinchi), weight esa bir priority ichidagi yozuvlar orasida yukni ehtimol bilan taqsimlaydi. Target'da name compression ishlatilmaydi va target alias bo'lmasligi, manzil yozuviga ega bo'lishi kerak. Target `.` bo'lsa, xizmat shu domenda aniq mavjud emas.

`HTTPS` va umumiy `SVCB` (RFC 9460) veb uchun yaratilgan: klientga A/AAAA so'ramasdan oldin ulanish haqida ma'lumot beradi. Yozuv `SvcPriority`, `TargetName` va `SvcParams` ro'yxatidan iborat. Ikki rejim bor: priority 0 bo'lsa **AliasMode** (nomni boshqa nomga yo'naltiradi, CNAME'ga o'xshaydi, lekin apex'da ham ishlaydi), priority 0 dan boshqa bo'lsa **ServiceMode** (parametrlarni beradi). Muhim parametrlar: `alpn` (server qo'llaydigan ilova protokollari, masalan `h3,h2`), `port`, `ipv4hint` va `ipv6hint` (manzil so'rovini kutmasdan ulanishni boshlash uchun maslahat). Standart bo'lmagan port uchun nom `_8443._https.api.example.com` ko'rinishida bo'ladi.

### Matn va siyosat: TXT va CAA

`TXT` erkin matn tashiydi, amalda esa mashina o'qiydigan siyosatlar uchun: SPF (`v=spf1 ...`), DMARC (`_dmarc.example.com`), DKIM kalitlari (`selector._domainkey`), domen egaligini tasdiqlash tokenlari (ACME DNS-01 uchun `_acme-challenge`). TXT'ning o'zida tuzilma yo'q: ma'nosini nom va ichidagi prefiks (`v=spf1`) beradi.

`CAA` (RFC 8659) domen egasiga qaysi sertifikat markazlari (CA) sertifikat bera olishini aytish imkonini beradi. Yozuvda `flags`, `tag` va `value` bor. `issue` oddiy sertifikatga ruxsat berilgan CA'ni, `issuewild` wildcard sertifikat uchun CA'ni, `iodef` esa qoida buzilishi haqida xabar beriladigan manzilni bildiradi. `issue` yoki `issuewild` qiymati `;` bo'lsa, shu tur sertifikat uchun hech bir CA ruxsat olmaydi. CA sertifikat berishdan oldin CAA'ni tekshirishi kerak: tekshirilayotgan nomda CAA yo'q bo'lsa, ota nomga ko'tariladi va birinchi topilgan CAA RRset'i qo'llanadi. Hech qayerda CAA bo'lmasa, cheklov yo'q.

## Chuqurroq: wire format va nozik qoidalar

### RDATA tuzilmalari

| Tur | Raqam | RDATA |
|---|---|---|
| `A` | 1 | 4 bayt IPv4 |
| `NS` | 2 | domen nomi |
| `CNAME` | 5 | domen nomi |
| `SOA` | 6 | MNAME, RNAME (nomlar), SERIAL, REFRESH, RETRY, EXPIRE, MINIMUM (har biri 32 bit) |
| `MX` | 15 | 16 bit preference, domen nomi |
| `TXT` | 16 | bir yoki bir nechta character-string |
| `AAAA` | 28 | 16 bayt IPv6 |
| `SRV` | 33 | 16 bit priority, 16 bit weight, 16 bit port, target nomi |
| `SVCB` / `HTTPS` | 64 / 65 | 16 bit SvcPriority, TargetName, SvcParams |
| `CAA` | 257 | 8 bit flags, 8 bit tag uzunligi, tag, value |

Ba'zi turlarda RDATA ichida domen nomi bor (NS, CNAME, MX, SOA). Eski turlarda bu nomlar name compression bilan siqilishi mumkin, shuning uchun RDATA'ni xabardan alohida o'qib bo'lmaydi: pointer xabar boshiga nisbatan hisoblanadi. SRV target'i va SVCB TargetName'ida esa siqish ishlatilmaydi.

### Character-string va TXT

**Character-string** - bir bayt uzunlik va undan keyingi shuncha bayt ma'lumot. Uzunlik maydoni 8 bit, shuning uchun bitta string 255 baytdan uzun bo'lmaydi. TXT yozuvi bunday string'larning ketma-ketligi, butun RDATA esa `RDLENGTH` (16 bit) bilan cheklangan. Uzun qiymat (2048 bitli RSA kalit uchun DKIM, uzun SPF) shuning uchun 255 baytlik bo'laklarga bo'linadi va bitta RR ichida yuboriladi. Panelda "bitta qatorga yoping" desa, bu bo'laklarga bo'lishni provayder bajaradi. Javob hajmi esa UDP chegarasiga ta'sir qiladi: uzun TXT'li javob 512 baytdan oshishi mumkin (EDNS va TCP fallback 65-darsda).

### SVCB parametrlari

| Key | Nomi | Mazmuni |
|---|---|---|
| 0 | `mandatory` | klient tushunmasa, yozuvdan foydalanmasligi kerak bo'lgan kalitlar |
| 1 | `alpn` | server qo'llaydigan ALPN identifikatorlari ro'yxati |
| 2 | `no-default-alpn` | standart protokol (HTTP/1.1) qo'llanmasligini bildiradi |
| 3 | `port` | 16 bitli port |
| 4 | `ipv4hint` | IPv4 manzil maslahatlari |
| 5 | `ech` | Encrypted ClientHello uchun ajratilgan (88-dars) |
| 6 | `ipv6hint` | IPv6 manzil maslahatlari |

Hint'lar maslahat: klient A/AAAA javobini ham so'raydi va ular bilan ziddiyat bo'lsa, haqiqiy manzil yozuvlari ustun. AliasMode'ning asosiy vazifasi apex aliasing: `@ HTTPS 0 pool.example.net.` apex'ga CNAME qo'ya olmaslik muammosini HTTPS tarmog'i uchun hal qiladi. HTTPS yozuvini tushunmaydigan eski klientlar uni e'tiborsiz qoldiradi, shuning uchun apex'dagi A/AAAA yozuvlari qolishi kerak. HTTP/3 ni kashf qilishda bu yozuvning roli 81-darsda batafsil.

### CAA tafsilotlari

`flags` maydonining eng yuqori biti **critical** belgisi: CA tushunmaydigan tag'ni ko'rsa va critical yoqilgan bo'lsa, sertifikat bermasligi kerak. Tag nomi ASCII, qiymati tag'ga bog'liq. CAA'dagi CNAME'lar ham kuzatiladi, ya'ni tekshirilayotgan nom CNAME bo'lsa, CA uni kuzatib, kanonik nomdan CAA qidiradi.

## Misol: real javoblarni o'qish

Lokal zona serveri (Python'da yozilgan kichik UDP server, `127.0.0.1` da) `example.com` zonasini beradi. Quyidagi barcha javoblar shu serverdan `dig` bilan olingan:

```bash
dig @127.0.0.1 -p 5367 +noall +answer example.com HTTPS
dig @127.0.0.1 -p 5367 +noall +answer www.example.com A
dig @127.0.0.1 -p 5367 +noall +answer _postgres._tcp.example.com SRV
dig @127.0.0.1 -p 5367 +noall +answer example.com CAA
dig @127.0.0.1 -p 5367 +noall +answer example.com MX
```

```text
example.com.		300	IN	HTTPS	1 . alpn="h3,h2" ipv4hint=192.0.2.10 ipv6hint=2001:db8::10
www.example.com.	3600	IN	CNAME	example.com.
example.com.		300	IN	A	192.0.2.10
_postgres._tcp.example.com. 300	IN	SRV	10 60 5432 db1.example.com.
_postgres._tcp.example.com. 300	IN	SRV	10 40 5432 db2.example.com.
_postgres._tcp.example.com. 300	IN	SRV	20 0 5432 db3.example.com.
example.com.		3600	IN	CAA	0 issue "letsencrypt.org"
example.com.		3600	IN	CAA	0 issuewild ";"
example.com.		3600	IN	CAA	0 iodef "mailto:security@example.com"
example.com.		3600	IN	MX	10 mail1.example.com.
example.com.		3600	IN	MX	20 mail2.example.com.
```

`www` so'rovida javobda ikkita yozuv bor: CNAME va kanonik nomning A'si. Resolver CNAME'ni o'zi kuzatdi (serverning o'zi ham shu javobga qo'shib berdi). TTL'lar har yozuvda alohida: CNAME 3600, A 300. Endi shu javoblarning baytlarini `tcpdump` bilan ushlab laboratoriyaga qo'yamiz. Ushlash `tcpdump -i lo -nn -w ... "udp src port 5367"` bilan qilingan, Ethernet, IP va UDP header'lari (42 bayt) olib tashlangan, faqat DNS xabari qoldirilgan:

```net run
// dig bilan olingan uchta javob (UDP payload, Ethernet/IP/UDP header'siz)
const dumps: Record<string, string> = {
  SRV: "855885800001000300000001095f706f737467726573045f746370076578616d706c6503636f6d0000210001095f706f737467726573045f746370076578616d706c6503636f6d00002100010000012c0017000a003c153803646231076578616d706c6503636f6d00095f706f737467726573045f746370076578616d706c6503636f6d00002100010000012c0017000a0028153803646232076578616d706c6503636f6d00095f706f737467726573045f746370076578616d706c6503636f6d00002100010000012c001700140000153803646233076578616d706c6503636f6d0000002904d0000000000000",
  CAA: "fde485800001000300000001076578616d706c6503636f6d0001010001076578616d706c6503636f6d000101000100000e100016000569737375656c657473656e63727970742e6f7267076578616d706c6503636f6d000101000100000e10000c0009697373756577696c643b076578616d706c6503636f6d000101000100000e1000220005696f6465666d61696c746f3a7365637572697479406578616d706c652e636f6d00002904d0000000000000",
  HTTPS: "e35585800001000100000001076578616d706c6503636f6d0000410001076578616d706c6503636f6d00004100010000012c00290001000001000602683302683200040004c000020a0006001020010db800000000000000000000001000002904d0000000000000",
};
const rows: Record<string, unknown>[] = [];
for (const [so_rov, hex] of Object.entries(dumps)) {
  const m = net.dns.decode(net.hex(hex));
  for (const rr of m.answers) {
    rows.push({ so_rov, ttl: rr.ttl, tur: rr.type, rdata_bayt: rr.rdata.length, qiymat: JSON.stringify(rr.data) });
  }
}
net.table(rows);
```

```text
 so_rov | ttl  | tur   | rdata_bayt | qiymat
--------+------+-------+------------+-----------------------------------------------------------------------------------------------------------------
 SRV    | 300  | SRV   | 23         | {"priority":10,"weight":60,"port":5432,"target":"db1.example.com."}
 SRV    | 300  | SRV   | 23         | {"priority":10,"weight":40,"port":5432,"target":"db2.example.com."}
 SRV    | 300  | SRV   | 23         | {"priority":20,"weight":0,"port":5432,"target":"db3.example.com."}
 CAA    | 3600 | CAA   | 22         | {"flags":0,"tag":"issue","value":"letsencrypt.org"}
 CAA    | 3600 | CAA   | 12         | {"flags":0,"tag":"issuewild","value":";"}
 CAA    | 3600 | CAA   | 34         | {"flags":0,"tag":"iodef","value":"mailto:security@example.com"}
 HTTPS  | 300  | HTTPS | 41         | {"priority":1,"target":".","params":{"alpn":["h3","h2"],"ipv4hint":["192.0.2.10"],"ipv6hint":["2001:db8::10"]}}
```

Jadvalda tur nomi, TTL va `rdata_bayt` ustunlari yozuvlar tuzilishini ko'rsatadi. Uchta SRV yozuvining RDATA'si bir xil uzunlikda (23 bayt: 6 bayt priority, weight, port + `db1.example.com` nomi 17 bayt), chunki target uzunligi bir xil. CAA yozuvlarining uzunligi 22, 12 va 34: 2 bayt (flags va tag uzunligi) + tag + value. `issuewild ";"` eng qisqa: 2 + 9 + 1. HTTPS yozuvi 41 bayt: 2 bayt priority, 1 bayt (`.` target), qolgani parametrlar (alpn 2+2+6, ipv4hint 2+2+4, ipv6hint 2+2+16). SVCB `target` maydoni `.` va `params` ichida `alpn` ro'yxat ko'rinishida chiqqanini ko'ring.

Endi TXT'ning 255 baytlik chegarasi. DKIM kalitlari ko'pincha shu chegaradan uzun:

```net run
// DKIM kaliti kabi uzun TXT qiymat: bitta character-string 255 baytdan oshmaydi
const long = "v=DKIM1; k=rsa; p=" + "A".repeat(300);
const parts: string[] = [];
for (let i = 0; i < long.length; i += 255) parts.push(long.slice(i, i + 255));

const wire = net.dns.response({
  id: 7, name: "selector1._domainkey.example.com", type: "TXT", aa: true,
  answers: [{ name: "selector1._domainkey.example.com", type: "TXT", ttl: 3600, data: parts }],
});
const rr = net.dns.decode(wire).answers[0];
const strings = rr.data as string[];
console.log("character-string soni:", strings.length);
console.log("uzunliklar:", strings.map((s) => s.length).join(", "));
console.log("rdata uzunligi:", rr.rdata.length, "= 1 + 255 + 1 +", strings[1].length);
console.log("resolver'ga birlashtirilgan qiymat to'g'ri:", strings.join("") === long);
```

```text
character-string soni: 2
uzunliklar: 255, 63
rdata uzunligi: 320 = 1 + 255 + 1 + 63
resolver'ga birlashtirilgan qiymat to'g'ri: true
```

Qiymat 318 belgi (`v=DKIM1; k=rsa; p=` 18 belgi va 300 ta `A`), shuning uchun ikkita string chiqdi: 255 va 63. RDATA 320 bayt: har string'dan oldin uzunlik bayti. Resolver ularni birlashtirishni iste'molchiga qoldiradi: DNS qatlamida ular alohida string'lar, ma'noni DKIM yoki SPF protokoli beradi.

### Mashq: SRV bo'yicha server tanlash

SRV yozuvlaridan bitta server tanlash klient vazifasi. Bu mantiq `rnd` ni tashqaridan olsa, deterministik va testlanadigan bo'ladi. Funksiyani RFC 2782 algoritmi bo'yicha to'ldiring:

```net run
type Srv = { priority: number; weight: number; port: number; target: string };

// _postgres._tcp.example.com SRV javobi (dig bilan olingan)
const records: Srv[] = [
  { priority: 10, weight: 60, port: 5432, target: "db1.example.com." },
  { priority: 10, weight: 40, port: 5432, target: "db2.example.com." },
  { priority: 20, weight: 0, port: 5432, target: "db3.example.com." },
];

// RFC 2782 bo'yicha bitta server tanlaydi. rnd - [0, 1) oralig'idagi tasodifiy son.
function pickSrv(rrs: Srv[], rnd: number): Srv | null {
  // TODO: 1) eng kichik priority guruhini oling;
  // 2) weight 0 yozuvlarni guruh boshiga qo'ying;
  // 3) yig'indi bo'yicha running sum hisoblang;
  // 4) 0 dan yig'indigacha (ikkalasi ham kiradi) son tanlang: Math.floor(rnd * (sum + 1));
  // 5) running sum >= tanlangan son bo'lgan birinchi yozuvni qaytaring.
  return rrs[0];
}

console.log(pickSrv(records, 0.1)?.target);
console.log(pickSrv(records, 0.9)?.target);
```

```net test
const p = (priority: number, weight: number, target: string): Srv => ({ priority, weight, port: 443, target });

check("eng kichik priority tanlanadi", () => {
  const rrs = [p(20, 100, "b.example.com."), p(5, 1, "a.example.com.")];
  return pickSrv(rrs, 0.99)?.target === "a.example.com.";
});
check("weight bo'yicha: 0.5 birinchi yozuvga tushadi", () => {
  const rrs = [p(10, 60, "db1.example.com."), p(10, 40, "db2.example.com.")];
  return pickSrv(rrs, 0.5)?.target === "db1.example.com.";
});
check("weight bo'yicha: 0.99 ikkinchi yozuvga tushadi", () => {
  const rrs = [p(10, 60, "db1.example.com."), p(10, 40, "db2.example.com.")];
  return pickSrv(rrs, 0.99)?.target === "db2.example.com.";
});
check("weight 0 yozuv guruh boshiga qo'yiladi (rnd 0 uni tanlaydi)", () => {
  const rrs = [p(10, 10, "b.example.com."), p(10, 0, "a.example.com.")];
  return pickSrv(rrs, 0)?.target === "a.example.com.";
});
check("weight 0 yozuv katta rnd'da tanlanmaydi", () => {
  const rrs = [p(10, 0, "a.example.com."), p(10, 10, "b.example.com.")];
  return pickSrv(rrs, 0.5)?.target === "b.example.com.";
});
check("target nuqta bo'lsa xizmat yo'q (null)", () => {
  return pickSrv([p(0, 0, ".")], 0.3) === null && pickSrv([], 0.3) === null;
});
```

## Qachon qo'llamaslik kerak

**Apex'da CNAME.** Yuqorida ko'rilganidek, SOA, NS va MX bilan birga yashay olmaydi. Ba'zi provayderlar bunga yo'l qo'yib, boshqa yozuvlarni yashiradi yoki ikkalasini ham beradi: natija resolver'ga bog'liq va pochta yo'qolishi mumkin. Apex uchun provayderning ALIAS/ANAME xizmati yoki HTTPS AliasMode ishlating. Birinchisi protokol yozuvi emas: provayder nom serveri o'zi manzilni hal qilib, A/AAAA qilib beradi.

**Uzun CNAME zanjirlari.** Har bosqich qo'shimcha so'rov (keshda bo'lmasa) va kechikish. Zanjirni qisqa tuting, ayniqsa tez-tez o'zgaradigan servislar oldida.

**MX yoki NS'ni alias'ga yo'naltirish.** Pochta serverlari va resolver'lar exchange va nom server nomi uchun to'g'ridan-to'g'ri manzil yozuvini kutadi; CNAME'ga ishora qiluvchi MX ba'zi tizimlarda ishlaydi, ba'zilarida pochtani yo'qotadi. Manzil yozuvli nomga ishora qiling.

**SRV hamma joyda ishlaydi deb o'ylash.** SRV'ni faqat uni biladigan klient qo'llaydi: odatdagi HTTP klientlar (`fetch` va ko'pchilik kutubxonalar) SRV'ni so'ramaydi, ularga A/AAAA va HTTPS yozuvi kerak. Postgres, LDAP, SIP, XMPP kabi protokollarda klient SRV'ni bilishi sharti bilan ishlatiladi.

**TXT'ni ma'lumotlar bazasi qilish.** TXT'ga katta qiymat yozish javobni UDP'dan oshiradi, ko'p qiymat esa sozlashni qiyinlashtiradi. SPF'da bir nechta TXT bilan bir turdagi siyosatni takrorlash (ikkita `v=spf1`) pochtani buzadi.

**CAA'ni sinab ko'rmasdan qo'yish.** Noto'g'ri `issue` qiymati yoki unutilgan eski CAA yangi sertifikatni bloklaydi. Sertifikat avtomatik yangilanishi (90-dars) shu sabab bir kun to'xtashi mumkin.

## Production'da

Real zonani tekshirishning asosiy buyruqlari:

```bash
dig +noall +answer example.com ANY       # ko'p resolver ANY'ni cheklaydi, shuning uchun tur-tur so'rang
dig +short example.com NS                # delegation
dig +noall +answer example.com SOA       # serial va minimum
dig +noall +answer example.com CAA       # sertifikat siyosati
dig +noall +answer example.com HTTPS     # HTTP/3 va ALPN e'loni
```

- **SOA serial** har o'zgarishda oshishi kerak. Barcha NS'larga alohida so'rov yuboring (`dig @ns1... SOA +norecurse`) va serial'lar teng ekanini tekshiring: farq bo'lsa, ikkilamchi server zonani hali olmagan.
- **CAA** o'zgargach, sertifikat chiqarishni sinab ko'ring; CA qaysi nomdan CAA topganini odatda xato matnida yozadi.
- **Pochta**: MX'larning nomlari A/AAAA'ga ega va CNAME emasligini, SPF/DMARC TXT'lari bittadan ekanini tekshiring.
- **SRV**: klient kutubxonangiz SRV'ni qo'llab-quvvatlashini sinang. Priority va weight o'zgarishi klientda keshlanadi (TTL 68-darsda).
- **HTTPS yozuvi**: yangi yozuv brauzerlarda xatti-harakatni o'zgartiradi (HTTP/3 ga birinchi urinishdayoq o'tish). Yozuvdagi `alpn` serverning haqiqiy imkoniyatiga mos bo'lsin.

## Xulosa

- Yozuv: name, TTL, class, type va RDATA; bir xil name va type'li yozuvlar RRset bo'lib, bo'linmaydi.
- `A`/`AAAA` manzil beradi (alohida RRset'lar), `CNAME` alias qiladi va nomda boshqa yozuv turlarini istisno qiladi: shuning uchun zona apex'ida mumkin emas.
- `NS` va `SOA` zonani boshqaradi; SOA `MINIMUM` maydoni hozir negative caching muddati bilan bog'liq.
- `MX`, `SRV` va `HTTPS`/`SVCB` xizmat topadi: MX preference bo'yicha, SRV priority (tartib) va weight (ehtimol) bo'yicha, HTTPS esa alias va ulanish parametrlarini beradi.
- `TXT` character-string'lar ketma-ketligi (har biri 255 baytgacha), `CAA` esa CA'ni cheklaydi va nomdan yuqoriga qarab qidiriladi.
- Real zona bilan ishlaganda turni `dig` bilan alohida so'rang, SOA serial'ini barcha NS'larda solishtiring va apex uchun ALIAS/ANAME yoki HTTPS AliasMode ishlating.
