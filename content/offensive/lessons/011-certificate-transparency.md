---
n: 11
slug: certificate-transparency
title: "Certificate Transparency loglari"
summary: "CT loglari nima uchun yaratilgan (RFC 6962, RFC 9162): append-only log, precertificate va SCT. Sertifikat nomlari razvedkada qanday o'qiladi: wildcard, muddati o'tgan yozuvlar, ichki nomlarning oshkor bo'lishi. Laboratoriyada Avtopark sertifikatlari tahlil qilinib, DNS bilan solishtiriladi; himoyachi o'z domenini CT orqali kuzatadi."
duration: 45
sources:
  - id: rfc-6962
    note: "Certificate Transparency 1.0 (Experimental; RFC 9162 bilan almashtirilgan): append-only Merkle daraxti, SCT"
  - id: rfc-9162
    note: "CT 2.0 (Experimental): log maqsadi - noto'g'ri berilgan sertifikatni aniqlash imkoni, oldini olish emas; har kim sertifikat zanjirini yuborishi mumkin"
  - id: ct-project
    note: "How CT Works: precertificate, SCT, monitorlar, brauzerlarning talabni qo'llashi"
  - id: attack-t1596
    note: "T1596.003 Digital Certificates: sertifikat ma'lumotlarini razvedka manbasi sifatida"
quiz:
  - q: "CT loglarining asosiy maqsadi nima?"
    options:
      - "Noto'g'ri berilgan sertifikatlarni domen egalari ko'ra olishi"
      - "Noto'g'ri sertifikat berilishini CA imzolashidan oldin to'sish"
      - "Server private key'lari yo'qolganda tiklash uchun zaxiralash"
      - "Sertifikatdagi ichki nomlarni begona ko'zlardan yashirish"
    answer: 0
    explain: "RFC 9162 kirishida log noto'g'ri berishning oldini olmasligi, lekin uni aniqlash imkonini berishi aytiladi. Kalitlar logga tushmaydi, nomlar esa aksincha ochiq bo'ladi."
  - q: "CT'da `old-staging.avtopark.test` uchun sertifikat bor, muddati o'tgan. Qaysi xulosa to'g'ri?"
    options:
      - "Server hozir ham ishlayapti va eskirgan sertifikatni beryapti"
      - "Muddat o'tgani uchun server allaqachon o'chirilgan"
      - "Nom qachondir ishlatilgan; hozirgi holatini tekshirish kerak"
      - "Sertifikat CA tomonidan muddatidan oldin bekor qilingan (revoked)"
    answer: 2
    explain: "Log tarixiy yozuv. Muddat o'tishi server o'chirilganini ham, ishlayotganini ham isbotlamaydi: server eski sertifikat bilan turishi yoki yangisini olmagan bo'lishi mumkin. Muddati o'tish bilan bekor qilish boshqa narsa."
  - q: "Sertifikat SAN'ida faqat `*.avtopark.test` bor. Qaysi nom shu sertifikat bilan qoplanadi?"
    options:
      - "`avtopark.test`"
      - "`api.avtopark.test`"
      - "`v2.api.avtopark.test`"
      - "`avtopark.test.example`"
    answer: 1
    explain: "Wildcard faqat eng chapdagi bitta to'liq label o'rnini bosadi (RFC 9525). Apex va ikki labelli nom qoplanmaydi."
  - q: "`mon01.srv.avtopark.test` nomi ommaviy CT logida chiqdi. Eng to'g'ri tavsiya qaysi?"
    options:
      - "Log operatoridan yozuvni o'chirishni so'rash, shunda nom yana yashirin bo'ladi"
      - "Sertifikatni bekor qilish: shunda nom barcha ommaviy loglardan ham o'chib ketadi"
      - "Hech narsa qilmaslik: nom oshkor bo'lishi server himoyasiga aloqador emas"
      - "Ichki CA'ga o'tish va nom ochiqligini hisobga olib, kirish himoyasini tekshirish"
    answer: 3
    explain: "Log append-only: yozuv o'chmaydi, bekor qilish ham uni olib tashlamaydi. Kelajakda takrorlanmasligi uchun ichki CA, hozir esa nom ma'lum deb hisoblab himoya tekshiriladi."
  - q: "SOC CT monitoringida o'z domeni uchun noma'lum CA bergan sertifikatni ko'rdi. Birinchi qadam?"
    options:
      - "Hech narsa qilmaslik: CT faqat arxiv, undagi yangi yozuv xavf belgisi emas"
      - "Kim so'raganini tekshirish; tushuntirilmasa, bekor qilishni so'rash"
      - "Domenni vaqtincha o'chirib, noma'lum sertifikatning muddati tugashini kutish"
      - "Brauzer va serverlarda shu domen uchun barcha CA'larni darhol bloklash"
    answer: 1
    explain: "CT aynan shunday holatni ko'rsatish uchun. Ko'pincha sabab ichki jamoa yoki SaaS provayderi, lekin tushuntirilmasa domen boshqaruvi buzilgan bo'lishi mumkin."
task:
  title: "CT yozuvlaridan nomlar holatini chiqarish"
  prompt: |
    `triage(certs, today)` funksiyasini yozing. Har sertifikatda `san` (nomlar ro'yxati) va `notAfter` (`YYYY-MM-DD`) bor. Natija: `{ active, expired, wildcards }`. Wildcard (`*.` bilan boshlanadigan) nomlar faqat `wildcards` ga tushadi. Oddiy nom `active`, agar uning kamida bitta sertifikatida `notAfter >= today` bo'lsa, aks holda `expired`. Har ro'yxat takrorsiz va alifbo tartibida.
  lang: ts
  starter: |
    type Cert = { san: string[]; notAfter: string };

    function triage(certs: Cert[], today: string) {
      // TODO: har nomning eng kech notAfter qiymati; wildcard'lar alohida
      const active: string[] = [];
      const expired: string[] = [];
      for (const c of certs) for (const n of c.san) (c.notAfter >= today ? active : expired).push(n);
      return { active, expired, wildcards: [] as string[] };
    }

    const certs = pt.lab().osint.ct("avtopark.test");
    console.log(JSON.stringify(triage(certs, "2026-03-02")));
  solution: |
    type Cert = { san: string[]; notAfter: string };

    function triage(certs: Cert[], today: string) {
      const latest = new Map<string, string>();
      const wild = new Set<string>();
      for (const c of certs)
        for (const n of c.san) {
          if (n.startsWith("*.")) wild.add(n);
          else if ((latest.get(n) ?? "") < c.notAfter) latest.set(n, c.notAfter);
        }
      const names = [...latest.keys()].sort();
      return {
        active: names.filter((n) => latest.get(n)! >= today),
        expired: names.filter((n) => latest.get(n)! < today),
        wildcards: [...wild].sort(),
      };
    }

    const certs = pt.lab().osint.ct("avtopark.test");
    console.log(JSON.stringify(triage(certs, "2026-03-02")));
  solutionNotes: |
    - Bitta nomda bir nechta sertifikat bo'ladi (yangilanish), shuning uchun avval har nomning eng kech `notAfter` qiymati olinadi.
    - `YYYY-MM-DD` satrlari alifbo tartibida vaqt tartibiga mos, shuning uchun oddiy solishtirish yetadi.
    - `active` faqat sertifikat amal qilishini bildiradi, server ishlayotganini emas.
  checklist:
    - "Yangilangan nom eski sertifikati tufayli expired bo'lmaydi"
    - "Muddati bugun tugaydigan sertifikat hali active"
    - "Wildcard alohida ro'yxatda"
    - "Ro'yxatlar takrorsiz va tartiblangan"
---

## Muammo

Mijoz bergan domen ro'yxatida uchta nom bor. Siz bironta so'rov yubormasdan yana o'nta nom topasiz: eski staging muhiti, yopilgan aksiya, ichki monitoring serveri. Ularning barchasi bitta ochiq manbadan: ommaviy CA'lar bergan sertifikatlar logidan.

Bu manba razvedkada kuchli, lekin ikki xil xato qilinadi. Logdagi nomni "ishlayotgan server" deb hisobotga yozish - yarim nomlar allaqachon o'chirilgan bo'ladi. Yoki logda ko'rinmagan nomni "yo'q" deb o'ylash - wildcard sertifikat ortida istalgancha nom yashirinishi mumkin, HTTP'da ishlaydigan yoki sertifikati ichki CA'dan bo'lgan server esa logda umuman bo'lmaydi.

TLS sertifikati va CA zanjirini Networking kursining 86 va 87-darslarida ko'rgansiz. Bu yerda sertifikatning o'zidan ko'ra uning ommaviy qaydi qiziqtiradi.

## Asosiy g'oya

### Nega CT bor

Web PKI'da brauzer ishongan istalgan CA istalgan domen uchun sertifikat bera oladi. CA xato qilsa yoki buzilsa, domen egasi buni uzoq vaqt bilmay qolardi. **Certificate Transparency** (CT) shu bo'shliqni yopadi: sertifikatlar append-only, kriptografik tekshiriladigan (Merkle daraxti asosidagi) ommaviy loglarga yoziladi. RFC 9162 kirishida maqsad aniq aytiladi: log noto'g'ri berishning oldini olmaydi, manfaatdor tomonlarga uni aniqlash imkonini beradi.

CT RFC 6962 da tasvirlangan, RFC 9162 (CT 2.0) esa uning o'rnini bosgan; ikkalasi ham Experimental maqomida.

### Sertifikat logga qanday tushadi

1. Domen egasi CA'dan sertifikat so'raydi.
2. CA domenga huquqni tekshiradi va **precertificate** yaratadi: sertifikatning barcha ma'lumoti, lekin brauzer qabul qilmaydigan maxsus belgi (poison extension) bilan.
3. CA uni loglarga yuboradi. Log **SCT** (Signed Certificate Timestamp) qaytaradi - sertifikat logga kiritilishi haqidagi imzolangan kvitansiya.
4. SCT yakuniy sertifikatga (yoki TLS handshake'ga) qo'shiladi. Chrome va Safari kabi brauzerlar CT talabini qo'llaydi.

Natija: ommaviy brauzerlar ishonadigan yangi server sertifikati amalda ommaviy logda ko'rinadi. Monitorlar (istalgan shaxs ishga tushirishi mumkin) loglarni kuzatib, domeningiz uchun yangi yozuv chiqsa xabar beradi.

### Razvedkada nima o'qiladi

Sertifikatdan bizga kerakli maydonlar: `subjectAltName` (SAN) dagi nomlar ro'yxati, issuer, `notBefore`, `notAfter`, serial. MITRE ATT&CK buni `T1596.003` Digital Certificates deb ataydi: sertifikatlarda tashkilot nomi va joylashuvi ham bo'lishi mumkin.

CT qidiruvi passiv (9-dars): so'rov mijoz serverlariga bormaydi. Lekin topilgan nomni DNS'da tekshirish allaqachon yarim-passiv amal.

## Chuqurroq: CT ma'lumotini to'g'ri o'qish

### Wildcard

`*.avtopark.test` sertifikati aniq nomlarni yashiradi. RFC 9525 bo'yicha wildcard faqat eng chapdagi to'liq label sifatida ishlatiladi va bitta labelni almashtiradi: `api.avtopark.test` qoplanadi, `avtopark.test` va `v2.api.avtopark.test` qoplanmaydi. Wildcard ko'rsangiz, "bundan boshqa nom yo'q" deyish mumkin emas: DNS bruteforce (10-dars) kerak bo'ladi.

### Log nimani tasdiqlaydi

Logning append-only xossasi Merkle daraxtiga tayanadi. Har yangi yozuv daraxtga qo'shiladi, log daraxt ildizini imzolaydi. Kuzatuvchi ikki narsani matematik tekshira oladi: muayyan sertifikat daraxtda borligi (inclusion proof) va daraxtning yangi holati eskisining davomi ekani (consistency proof), ya'ni log eski yozuvni yashirincha almashtirmagan. Buning uchun butun logni yuklab olish shart emas.

Bu tekshiruv logning halolligiga oid, sertifikat egasiga oid emas. Logda bor sertifikat "to'g'ri berilgan" degani emas: CT'ga noto'g'ri berilgan sertifikat ham tushadi va aynan shu sabab ko'rinadi. Har kim logga sertifikat zanjirini yubora oladi, log esa uni o'zi biladigan ishonch langarlariga olib boradigan zanjir bo'lsagina qabul qiladi.

Amaliy oqibat: qidiruv natijasida bitta sertifikat bir necha marta ko'rinishi mumkin (precertificate va yakuniy sertifikat, turli loglar). Inventarda serial va nomlar bo'yicha takrorlarni olib tashlang, aks holda "300 ta sertifikat" degan raqam mijozni chalg'itadi.

### Tarix, hozirgi holat emas

Log yozuvi o'chmaydi. Muddati o'tgan yozuv "shu nom bir paytlar ishlatilgan" degani. Natijani to'rt holatga ajrating:

| CT | DNS | Talqin |
|---|---|---|
| amaldagi sertifikat | yozuv bor | tekshiriladigan aktiv |
| amaldagi sertifikat | NXDOMAIN | DNS o'chirilgan yoki ichki nom |
| muddati o'tgan | yozuv bor | sertifikat yangilanmagan server yoki boshqa vazifa |
| muddati o'tgan | NXDOMAIN | ehtimol yopilgan; inventarda tarix sifatida |

### Ichki nomlar

Ichki xizmatga ommaviy CA'dan sertifikat olinsa, uning nomi butun dunyoga ko'rinadi. Bu zaiflikning o'zi emas, lekin infratuzilma tuzilishi va ehtimoliy xizmat turi (`mon`, `jenkins`, `db`) haqida ma'lumot beradi. Yechim: ichki nomlar uchun ichki CA. Wildcard ham nomni yashiradi, lekin bitta kalit ko'p serverda turishi boshqa xavf: kalit sizsa, hammasi ta'sirlanadi.

### Cheklovlar

- Ichki CA yoki o'z-o'zini imzolagan sertifikatlar logda yo'q.
- Sertifikat bekor qilingani log yozuvidan ko'rinmaydi; bu alohida mexanizm (CRL, OCSP) orqali tekshiriladi.
- TLS ishlatmaydigan xizmatlar ko'rinmaydi.
- Qidiruv xizmatlari logning indeksini ko'rsatadi; kechikishi yoki to'liq emasligi mumkin.
- Sertifikat egalikni isbotlamaydi: SaaS provayderi mijoz nomiga sertifikat olgan bo'lsa (`status`), server baribir provayderniki.

### Issuer va muddat nima deydi

Issuer maydoni tashkilot sertifikatni qanday olishini ko'rsatadi. Bir guruh nomlar avtomatlashtirilgan bepul CA'dan, boshqalari tashkilot tekshiruvli CA'dan bo'lsa, ularni ehtimol turli jamoalar boshqaradi. Kutilmagan issuer savol tug'diradi: kim buyurtma qildi? Qisqa muddatli sertifikatlar ketma-ket yangilanayotgan bo'lsa, ACME avtomatlashtirishi ishlayapti; zanjir to'xtab qolgan nom esa o'chirilgan yoki avtomatlashtirishi buzilgan server bo'lishi mumkin.

`notBefore` sanalari vaqt chizig'ini beradi: yangi nom qachon paydo bo'lganini ko'rsatadi. Laboratoriyada `dev-panel` sertifikati 2026-yil fevralida berilgan, engagement esa martda: panel yaqinda ochilgan, mijoz inventariga hali kirmagan bo'lishi mumkin. Bu ham gipoteza, mijoz tasdiqlashi kerak.

## Misol: Avtopark sertifikatlari

> **Ta'lim maqsadida.** CT'dan topilgan nomlarni DNS'da tekshirish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda bunday so'rovlarni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

```pt run
const lab = pt.lab();
const certs = lab.osint.ct("avtopark.test");
pt.table(certs.map((c) => ({ notAfter: c.notAfter, expired: c.expired ? "ha" : "", san: c.san.join(" ") })));
console.log("telemetriya:", lab.eng.telemetry.length);
```

```text
 notAfter   | expired | san
------------+---------+-------------------------------------------------
 2025-04-20 | ha      | promo.avtopark.test
 2025-06-02 | ha      | staging.avtopark.test api-staging.avtopark.test
 2026-06-10 |         | avtopark.test www.avtopark.test
 2025-10-17 | ha      | old-staging.avtopark.test
 2026-09-01 |         | vpn.avtopark.test
 2026-11-11 |         | *.avtopark.test avtopark.test
 2026-04-05 |         | status.avtopark.test
 2026-04-05 |         | cdn.avtopark.test
 2026-04-15 |         | api.avtopark.test
 2026-05-02 |         | mail.avtopark.test
 2026-05-13 |         | dev-panel.avtopark.test
 2026-05-21 |         | mon01.srv.avtopark.test
telemetriya: 0
```

O'n ikki sertifikat, shu jumladan muddati o'tganlari ham. Ko'zga tashlanadigan narsalar: `staging`, `api-staging`, `old-staging` nomlari, `*.avtopark.test` wildcard va `mon01.srv.avtopark.test` - ichki segment nomi. Hozircha mijozga hech narsa bormadi.

Endi nomlarni DNS bilan solishtiramiz. Bu allaqachon mijoz name server'iga so'rov.

```pt run
const lab = pt.lab();
const names = lab.osint.ctNames("avtopark.test").filter((n) => !n.startsWith("*."));
const rows = names.map((name) => {
  const r = lab.dns.resolve(name, "A");
  const cname = r.answers.find((a) => a.type === "CNAME");
  return { name, dns: r.rcode, cname: cname ? cname.data : "" };
});
pt.table(rows);
console.log("dns hodisalari:", lab.eng.events({ source: "dns" }).length);
```

```text
 name                      | dns      | cname
---------------------------+----------+------------------------------
 api-staging.avtopark.test | NXDOMAIN |
 api.avtopark.test         | NOERROR  |
 avtopark.test             | NOERROR  |
 cdn.avtopark.test         | NOERROR  | avtopark.cdnwave.test
 dev-panel.avtopark.test   | NOERROR  |
 mail.avtopark.test        | NOERROR  |
 mon01.srv.avtopark.test   | NXDOMAIN |
 old-staging.avtopark.test | NXDOMAIN |
 promo.avtopark.test       | NXDOMAIN | avtopark-promo.pageship.test
 staging.avtopark.test     | NXDOMAIN |
 status.avtopark.test      | NOERROR  | avtopark.statushost.test
 vpn.avtopark.test         | NOERROR  |
 www.avtopark.test         | NOERROR  |
dns hodisalari: 13
```

`staging`, `api-staging`, `old-staging` uchun DNS javobi yo'q: ular tarixiy. `mon01.srv` ham tashqaridan `NXDOMAIN`, lekin bu uning yo'qligini emas, tashqi zonada yo'qligini bildiradi: nom ichki zonada yashaydi. `status`, `cdn`, `promo` uchinchi tomonga ketadi. Mijoz tomonida 13 ta DNS so'rovi qoldi.

`lab.osint.findings()` shu sessiyada ko'ringanidan xulosa chiqaradi:

```pt run
const lab = pt.lab();
lab.osint.ct("avtopark.test");
for (const f of lab.osint.findings()) console.log(f.id, f.severity, "-", f.title, "|", f.evidence.join("; "));
```

```text
OSINT-CT-INTERNAL info - Ichki nomlar CT logida ko'rinadi | CT sertifikati: mon01.srv.avtopark.test
```

Daraja `info`: ichki nom oshkor bo'lishi o'zi hujum emas.

### Mashq: nomlarni saralash

Starter har sertifikatni alohida baholaydi, shuning uchun yangilangan nom ikkala ro'yxatga tushadi, wildcard esa oddiy nom sanaladi.

```pt run
type Cert = { san: string[]; notAfter: string };

function triage(certs: Cert[], today: string) {
  // TODO: har nomning eng kech notAfter qiymati; wildcard'lar alohida
  const active: string[] = [];
  const expired: string[] = [];
  for (const c of certs) for (const n of c.san) (c.notAfter >= today ? active : expired).push(n);
  return { active, expired, wildcards: [] as string[] };
}

const certs = pt.lab().osint.ct("avtopark.test");
console.log(JSON.stringify(triage(certs, "2026-03-02")));
```

```pt test
const c = (notAfter: string, ...san: string[]) => ({ notAfter, san });
check("yangilangan nom faqat active", () => {
  const r = triage([c("2025-01-01", "a.test"), c("2026-09-01", "a.test")], "2026-03-02");
  return r.active.join() === "a.test" && r.expired.length === 0;
});
check("muddati bugun tugaydigan hali active", () => triage([c("2026-03-02", "a.test")], "2026-03-02").active.length === 1);
check("o'tgan sertifikat expired", () => triage([c("2026-03-01", "b.test")], "2026-03-02").expired.join() === "b.test");
check("wildcard alohida", () => {
  const r = triage([c("2026-09-01", "*.a.test", "a.test")], "2026-03-02");
  return r.wildcards.join() === "*.a.test" && r.active.join() === "a.test";
});
check("takrorsiz va tartiblangan", () => triage([c("2026-09-01", "z.test", "b.test"), c("2026-10-01", "b.test")], "2026-03-02").active.join() === "b.test,z.test");
```

## Qachon qo'llamaslik kerak

**CT'ni inventarning yagona manbasi qilmang.** Ichki CA, wildcard va TLS'siz xizmatlar tushib qoladi.

**Topilgan nomga avtomatik so'rov yubormang.** Ro'yxatda uchinchi tomon xizmatlari va boshqa mijozga o'tib ketgan nomlar bo'lishi mumkin. Avval scope va egalik tekshiruvi, keyin aktiv amal.

**Sanoqni topilma deb sotmang.** "200 ta subdomain topildi" mijozga hech narsa aytmaydi; qaysi biri ishlayapti, kimniki va nima xavf - shu muhim.

**Nomlarni yashirish uchun CT'dan qochishga urinmang.** Maxfiylik nom yashirinligiga qurilmaydi: nom DNS tarixi va boshqa yo'llar bilan ham chiqadi. Himoya autentifikatsiya va tarmoq cheklovida.

## Himoyachi nuqtai nazaridan

**Monitoring.** O'z domenlaringizni CT monitoriga qo'shing va yangi sertifikat haqida xabarni egasi aniq kanalga yuboring. Har yozuv uchun savol: kim so'radi, qaysi jarayon (ACME avtomatlashtirish, SaaS, qo'lda)? Tushuntirib bo'lmaydigan sertifikat hodisa sifatida tekshiriladi.

**Berishni cheklash.** DNS'dagi `CAA` yozuvi (RFC 8659) qaysi CA domen uchun sertifikat bera olishini e'lon qiladi. U CA tomonida tekshiriladigan qoida, barcha xatolardan himoya emas.

**Oshkorlikni kamaytirish.** Ichki xizmatlarga ichki CA; yangi loyiha nomlarida ortiqcha ma'no (mijoz nomi, hali e'lon qilinmagan mahsulot) bo'lmasin.

**Aniqlash.** CT'ni kim o'qiyotganini siz ko'rmaysiz. Ko'rinadigan narsa keyingi qadam: DNS logida eski va ichki nomlarga so'rovlar. Ko'p NXDOMAIN, ayniqsa faqat CT'da uchraydigan nomlar bo'yicha, kimdir ro'yxatni tekshirayotganini ko'rsatishi mumkin.

## Xulosa

- CT noto'g'ri sertifikatni to'smaydi, ko'rinadigan qiladi; shu bilan birga nomlarni hammaga ochadi.
- Precertificate logga yuboriladi, log SCT qaytaradi, brauzerlar CT talabini qo'llaydi.
- Log tarix: nomning hozirgi holati DNS va egalik bilan alohida tekshiriladi.
- Wildcard nomlarni yashiradi, ichki CA sertifikatlari logda bo'lmaydi.
- Himoyachi CT'ni o'z domeni uchun kuzatadi va ichki nomlarga ommaviy sertifikat olmaydi.
