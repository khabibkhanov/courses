---
n: 10
slug: dns-razvedka
title: "Domen va DNS: zonalar, yozuv turlari va subdomain'larni topish"
summary: "DNS zonasi va yozuv turlari razvedka manbasi sifatida: A, AAAA, CNAME, MX, NS, TXT, SOA, SRV, PTR; NXDOMAIN va bo'sh javob farqi; zona transferi (AXFR), subdomain bruteforce va wildcard, dangling CNAME. Laboratoriyada Avtopark zonalari tekshiriladi va har so'rov DNS logida ko'rinadi; himoyachi uni qanday aniqlaydi va yopadi."
duration: 55
sources:
  - id: rfc-1034
    note: "Zonalar, delegatsiya, CNAME va wildcard tushunchalari"
  - id: rfc-1035
    note: "Yozuv turlari, RCODE qiymatlari (3 - Name Error, 5 - Refused), PTR uchun IN-ADDR.ARPA"
  - id: rfc-5936
    note: "AXFR protokoli; 5-bo'lim: zona egasi AXFR'ni cheklash huquqiga ega"
  - id: rfc-3596
    note: "AAAA yozuvi va IPv6 uchun reverse lookup"
  - id: attack-t1590
    note: "T1590.002 DNS; M1054 zona transferi siyosatini cheklash"
quiz:
  - q: "`vpn.avtopark.test` uchun `AAAA` so'rovi `NOERROR` va bo'sh javob qaytardi. Nimani anglatadi?"
    options:
      - "Bunday nom zonada umuman yo'q, ya'ni bu NXDOMAIN holati"
      - "Nom mavjud, lekin bu turdagi yozuv yo'q (NODATA)"
      - "Server so'rovni siyosati bo'yicha rad etdi (REFUSED)"
      - "Server javob berishi uchun avval zona transferi qilinishi kerak"
    answer: 1
    explain: "RFC 2308 bu holatni NODATA deb ataydi: RCODE NOERROR, javob bo'limida mos yozuv yo'q. Nom yo'qligi NXDOMAIN (RCODE 3), rad etish REFUSED (RCODE 5) bilan bildiriladi."
  - q: "Bruteforce boshida tasodifiy `xk3j9q.avtopark.test` nomi IP qaytardi. Nima qilasiz?"
    options:
      - "IP qaytgan har bir nomni mavjud host deb inventarga yozib boraman"
      - "Server javob berayotgani uchun bruteforce tezligini va so'z ro'yxatini oshiraman"
      - "Wildcard deb hisoblab, faqat undan farqli javoblarni gipoteza deb olaman"
      - "Bu zona transferi ochiqligini bildiradi, shuning uchun AXFR bilan ro'yxatni olaman"
    answer: 2
    explain: "Wildcard yozuvi mavjud bo'lmagan nomlarga ham javob beradi, shuning uchun oddiy 'javob keldi' mezoni hamma so'zni topilma qiladi. Nazorat so'rovi aynan shuni aniqlash uchun yuboriladi."
  - q: "`promo.avtopark.test CNAME avtopark-promo.pageship.test`, maqsad nom esa NXDOMAIN. Hisobotda qanday yozasiz?"
    options:
      - "Dangling CNAME: takeover xavfi bor, yozuvni o'chirish tavsiya qilinadi"
      - "Takeover isboti uchun provayderda shu nomni egallab, sinov sahifasini joylayman"
      - "Xato emas: maqsad NXDOMAIN bo'lgani uchun yozuvdan foydalanib bo'lmaydi"
      - "Sababni aniqlash uchun provayderning serverini port skan qilish kerak"
    answer: 0
    explain: "Xavf haqiqiy, lekin nomni egallash provayder tizimida o'zgarish va mijoz nomidan kontent chiqarish demak. Ruxsat va kelishuvsiz bajarilmaydi; dalil sifatida CNAME va NXDOMAIN javobi yetadi."
  - q: "AXFR so'rovi `ns1` dan `REFUSED`, ichki DNS'dan esa `NOERROR` va barcha yozuvlarni qaytardi. Qaysi tavsiya to'g'ri?"
    options:
      - "Ichki server internetga ochiq emas, shuning uchun hech qanday tavsiya kerak emas"
      - "Zona ro'yxati sizmasligi uchun ichki DNS xizmatini butunlay o'chirib qo'yish"
      - "Yozuvlar uzoq saqlanmasligi uchun zonadagi barcha yozuvlarning TTL'ini kamaytirish"
      - "AXFR'ni faqat ikkilamchi serverlarga ochib, TSIG bilan autentifikatsiya qilish"
    answer: 3
    explain: "RFC 5936 zona egasiga AXFR'ni cheklash imkonini nazarda tutadi, TSIG (RFC 8945) so'rovni kalit bilan autentifikatsiya qiladi. Ichki tarmoqdagi hujumchi ham to'liq ro'yxatdan foydalanadi; TTL transfer ruxsatiga aloqador emas."
  - q: "Real internetda subdomain bruteforce qildingiz. Mijoz name server logida asosan qaysi manzil ko'rinadi?"
    options:
      - "So'rov qaysi yo'ldan ketmasin, sizning kompyuteringiz manzili"
      - "Rekursiv resolver orqali ketsa, resolver manzili"
      - "Hech qanday manzil: DNS so'rovlarida manba yozilmaydi"
      - "So'ralgan domenning MX yozuvidagi pochta server manzili"
    answer: 1
    explain: "Authoritative server o'ziga kelgan paket manbasini ko'radi. Resolver orqali so'ralganda bu resolver. Laboratoriya resolver'ni modellashtirmaydi, shuning uchun modelda sizning manzilingiz ko'rinadi."
task:
  title: "DNS logidan enumeratsiyani aniqlash"
  prompt: |
    `suspects(events, limit)` funksiyasini yozing. Har hodisada `src`, `kind` (`query` yoki `axfr`) va `rcode` bor. Manba shubhali, agar uning `rcode` i `NXDOMAIN` bo'lgan so'rovlari soni `limit` dan katta bo'lsa yoki u kamida bitta `axfr` yuborgan bo'lsa. Natija: shubhali manbalar, alifbo tartibida, takrorsiz.
  lang: ts
  starter: |
    type E = { src: string; kind: "query" | "axfr"; rcode: string };

    function suspects(events: E[], limit: number): string[] {
      // TODO: manba bo'yicha sanang, limit va axfr'ni hisobga oling
      return events.filter((e) => e.rcode === "NXDOMAIN").map((e) => e.src);
    }

    const lab = pt.lab();
    lab.dns.bruteforce("avtopark.test");
    const events = lab.eng.events({ source: "dns" }).map((e) => ({ src: e.src, kind: e.kind, rcode: e.data.rcode }));
    console.log(suspects(events, 10));
  solution: |
    type E = { src: string; kind: "query" | "axfr"; rcode: string };

    function suspects(events: E[], limit: number): string[] {
      const nx = new Map<string, number>();
      const out = new Set<string>();
      for (const e of events) {
        if (e.kind === "axfr") out.add(e.src);
        else if (e.rcode === "NXDOMAIN") {
          const n = (nx.get(e.src) ?? 0) + 1;
          nx.set(e.src, n);
          if (n > limit) out.add(e.src);
        }
      }
      return [...out].sort();
    }

    const lab = pt.lab();
    lab.dns.bruteforce("avtopark.test");
    const events = lab.eng.events({ source: "dns" }).map((e) => ({ src: e.src, kind: e.kind, rcode: e.data.rcode }));
    console.log(suspects(events, 10));
  solutionNotes: |
    - AXFR alohida signal: oddiy mijoz zona transferi so'ramaydi, shuning uchun bittasi ham yetadi (ruxsat etilgan ikkilamchi serverlar istisno ro'yxatiga kiritiladi).
    - NXDOMAIN soni manba bo'yicha alohida sanaladi; `>` ishlatiladi, chunki `limit` ta xato hali me'yor.
    - Real qoidada vaqt oynasi ham kerak, aks holda uzoq ishlagan har host chegaradan oshadi.
  checklist:
    - "NXDOMAIN manba bo'yicha sanaladi"
    - "Chegaraga teng son shubhali emas"
    - "Bitta axfr yetarli"
    - "Natija takrorsiz va tartiblangan"
---

## Muammo

Mijoz "bizda uchta sayt bor" deydi: korporativ sayt, API va pochta. Pentestda esa odatda to'rtinchi, beshinchi nom chiqadi: kimdir sinov uchun ochib unutgan admin panel, yopilgan aksiya sahifasining DNS yozuvi, ichki server nomlari. Bu nomlar scope inventariga kirmasa, ular tekshirilmaydi ham, himoyalanmaydi ham.

Teskari xato ham bor. DNS'dan chiqqan har nomni "mijozning serveri" deb hisoblash: CNAME orqali u SaaS provayderiga yoki CDN'ga ketishi mumkin. DNS javobi nom qayerga ishora qilishini aytadi, egalikni emas.

DNS'ning o'zini Networking kursining 64-72 darslarida ko'rgansiz: iyerarxiya, yozuvlar, resolver, TTL, DNSSEC. Bu darsda o'sha mexanizmlarga razvedka va himoya tomonidan qaraymiz.

## Asosiy g'oya

### Zona nimani oshkor qiladi

Zona - DNS nom fazosining bitta ma'muriyat boshqaradigan qismi. Zona egasi yozuvlarni e'lon qiladi, va har yozuv turi razvedka uchun boshqa fakt beradi.

| Yozuv | Nima beradi | Razvedkada xulosa |
|---|---|---|
| `A`, `AAAA` | nomning IPv4 va IPv6 manzili (`AAAA` - RFC 3596) | host va blok; IPv6 alohida yuza |
| `CNAME` | nom boshqa nomning taxallusi | uchinchi tomon xizmati, dangling ehtimoli |
| `MX` | pochta qabul qiluvchi | pochta infratuzilmasi |
| `NS` | zona uchun name server | DNS qayerda boshqariladi |
| `SOA` | zonaning bosh ma'lumoti, serial | o'zgarishlar belgisi, boshlang'ich server |
| `TXT` | erkin matn: SPF, DMARC, domen tasdiqlash | ishlatilayotgan SaaS'lar, pochta siyosati |
| `SRV` | xizmat joylashgan host va port (RFC 2782) | ichki AD xizmatlari |
| `PTR` | IP'dan nomga (IPv4 uchun `in-addr.arpa`) | nom taxminlari, egalik dalili emas |

### Javob kodi ham ma'lumot

DNS javobidagi `RCODE` qiymati (RFC 1035) natijani o'qish uchun muhim. `NOERROR` javob muvaffaqiyatli, `NXDOMAIN` (kod 3, Name Error) so'ralgan nom yo'q, `REFUSED` (kod 5) server siyosat sababli bajarmadi. `NOERROR` bilan bo'sh javob esa NODATA (RFC 2308): nom bor, so'ralgan turdagi yozuv yo'q. Buni NXDOMAIN bilan adashtirsangiz, IPv6 yozuvi yo'q serverni "mavjud emas" deb tashlab yuborasiz.

### Nom topish usullari

1. **E'lon qilingan yozuvlarni so'rash.** Sizda nom bor bo'lsa, turlarini birma-bir so'raysiz.
2. **Zona transferi (AXFR, RFC 5936).** Zonaning to'liq nusxasini bir so'rovda oladigan mexanizm; ikkilamchi serverlar uchun yaratilgan. Server cheklamasa, istalgan so'rovchi butun ro'yxatni oladi.
3. **Subdomain bruteforce.** So'zlar ro'yxatidagi har so'zni domen oldiga qo'yib so'rash. Faqat ro'yxatda bor nomlar topiladi.
4. **Passiv manbalar.** Sertifikat loglari (11-dars) va DNS tarixi (`T1596.001`): paketsiz, lekin eskirgan bo'lishi mumkin.

MITRE ATT&CK mijoz DNS'i haqidagi ma'lumot yig'ishni `T1590.002` deb ataydi.

## Chuqurroq: chegara holatlar

### Wildcard

Zonada `*.example` ko'rinishidagi yozuv bo'lsa (wildcard, RFC 4592), mavjud bo'lmagan nomlar ham javob oladi. Bunday zonada bruteforce har so'zni "topadi". Shuning uchun to'g'ri tartib: avval tasodifiy, aniq yo'q bo'lgan nomni so'rash; javob kelsa, keyingi natijalarni shu javob bilan solishtirish. Solishtirish ham kafolat emas: CDN har so'rovga turli IP berishi mumkin.

### CNAME zanjiri va dangling yozuv

CNAME boshqa nomga, u esa yana boshqasiga ishora qilishi mumkin. Zanjir oxiridagi nom yo'q bo'lsa, yozuv **dangling** deyiladi. Agar oxirgi nom SaaS provayderida bo'sh turgan bo'lsa va provayder egalikni tekshirmasa, boshqa mijoz shu nomni egallab, sizning subdomeningizda kontent chiqarishi mumkin. Bu **subdomain takeover**; OWASP WSTG uni konfiguratsiya testlari qatorida (`Test for Subdomain Takeover`) tasvirlaydi. Dangling yozuv hali takeover isboti emas: provayder nomni band qilishga ruxsat bermasligi mumkin. Pentester dalilni (CNAME va NXDOMAIN) yozadi, nomni egallab ko'rmaydi.

### Ichki zona va split-horizon

Bitta tashkilot tashqariga bir javob, ichkariga boshqa javob berishi yoki ichki zonani faqat ichki serverda saqlashi mumkin. AD muhitida domain controller odatda DNS server ham bo'ladi va `_ldap._tcp`, `_kerberos._tcp` kabi SRV yozuvlari xizmatlarni topish uchun ishlatiladi. Shuning uchun ichki DNS'ga kira olgan kishi domen tuzilishining xaritasini oladi.

### PTR va teskari xulosa

PTR yozuvini IP bloki egasi boshqaradi, domen egasi emas. PTR eskirgan yoki umumiy hosting nomi bo'lishi mumkin. PTR'dan "bu IP mijozniki" degan xulosa chiqarmang (12-dars).

### Resolver va kesh

Rekursiv resolver javobni TTL davomida keshda saqlaydi. Siz ko'rgan javob eskirgan bo'lishi mumkin, mijoz name server'i esa sizni emas, resolver'ni ko'radi. Laboratoriyada rekursiv resolver yo'q: so'rov to'g'ridan-to'g'ri `ns1` yoki `dc01` ga boradi va logda sizning manzilingiz turadi.

### TTL, serial va o'zgarishlar

Razvedka natijasi qisqa umrli. `TTL` javob keshda qancha yashashini bildiradi: kichik qiymat ko'pincha tez almashtiriladigan yozuvga (failover, CDN, vaqtinchalik panel) qo'yiladi, lekin bu faqat ishora. `SOA` serial raqami zona o'zgarganda oshadi; ikki tekshiruv orasida serial o'zgargan bo'lsa, inventarni yangilang. Engagement boshida va retest oldidan bir xil so'rovlarni takrorlab, farqni solishtiring: yangi nom paydo bo'lgani ham, o'chirilgani ham hisobot uchun fakt.

### Yozuvlardan gipoteza

Har yozuv tekshirilishi kerak bo'lgan savolga aylanadi:

- `dev-panel` kabi nom: sinov muhiti internetga ochiqmi va unda autentifikatsiya bormi? (egasidan so'rash va 16-darsdagi fingerprint)
- `SPF` dagi `include`: bu provayder hali ishlatiladimi? Ishlatilmasa, ortiqcha ishonch qolgan.
- domen tasdiqlash `TXT` satri: SaaS hisobi kimda, xodim ketganda u yopilganmi?
- ichki `SRV`: qaysi domain controller'lar e'lon qilingan va ularning soni mijoz aytgani bilan mosmi?

Gipoteza topilma emas. Uni dalil bilan tasdiqlamaguncha hisobotda "tekshirish kerak" deb yozing.

## Misol: Avtopark zonalarini o'rganish

> **Ta'lim maqsadida.** DNS so'rovlari, zona transferiga urinish va subdomain bruteforce faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Yozuvlar va javob kodlari

```pt run
const lab = pt.lab();
for (const [name, type] of [["avtopark.test", "MX"], ["avtopark.test", "TXT"], ["status.avtopark.test", "A"], ["promo.avtopark.test", "A"], ["vpn.avtopark.test", "AAAA"]] as const) {
  const r = lab.dns.resolve(name, type);
  console.log(`${name} ${type} -> ${r.rcode}`);
  for (const a of r.answers) console.log(`   ${a.type} ${a.data}`);
}
```

```text
avtopark.test MX -> NOERROR
   MX 10 mail.avtopark.test
avtopark.test TXT -> NOERROR
   TXT v=spf1 ip4:198.51.100.20 include:_spf.statushost.test ~all
   TXT pageship-domain-verification=9f2c41d7a0b3
status.avtopark.test A -> NOERROR
   CNAME avtopark.statushost.test
   A 203.0.113.80
promo.avtopark.test A -> NXDOMAIN
   CNAME avtopark-promo.pageship.test
vpn.avtopark.test AAAA -> NOERROR
```

`TXT` yozuvlari SPF qoidasini va uchinchi tomon xizmatini (domenni tasdiqlash satri) ochib berdi. `status` CNAME orqali `statushost.test` ga ketadi. `promo` esa CNAME bilan NXDOMAIN'da tugaydi: dangling yozuv. `vpn` uchun `AAAA` bo'sh, lekin kod `NOERROR`: NODATA.

### Zona transferi va bruteforce

```pt run
const lab = pt.lab();
for (const [server, zone] of [["ns1.avtopark.test", "avtopark.test"], ["dc01.corp.avtopark.test", "corp.avtopark.test"]]) {
  const t = lab.dns.axfr(server, zone);
  console.log(`AXFR ${zone} @${server}: ${t.rcode}, ${t.records.length} yozuv`);
}
const b = lab.dns.bruteforce("avtopark.test");
console.log(`so'rov: ${b.queries}, davomiyligi: ${b.durationSec} s, wildcard: ${b.wildcard}`);
pt.table(b.found, ["name", "type", "data"]);
```

```text
AXFR avtopark.test @ns1.avtopark.test: REFUSED, 0 yozuv
AXFR corp.avtopark.test @dc01.corp.avtopark.test: NOERROR, 11 yozuv
so'rov: 41, davomiyligi: 2.05 s, wildcard: false
 name                    | type  | data
-------------------------+-------+------------------------------
 www.avtopark.test       | A     | 198.51.100.10
 api.avtopark.test       | A     | 198.51.100.11
 mail.avtopark.test      | A     | 198.51.100.20
 vpn.avtopark.test       | A     | 198.51.100.30
 ns1.avtopark.test       | A     | 198.51.100.53
 dev-panel.avtopark.test | A     | 198.51.100.40
 status.avtopark.test    | CNAME | avtopark.statushost.test
 cdn.avtopark.test       | CNAME | avtopark.cdnwave.test
 promo.avtopark.test     | CNAME | avtopark-promo.pageship.test
```

Tashqi server transferni rad etdi, ichki `dc01` esa butun zonani berdi: bu konfiguratsiya topilmasi. Bruteforce 40 so'zlik ro'yxat bilan 9 nom topdi (41 so'rovning bittasi wildcard nazorati). Ro'yxatda yo'q nom, masalan `api-staging`, bu usulda chiqmaydi: ro'yxat sifati natijani belgilaydi. Davomiylik modelning 20 so'rov/s tezligidan hisoblangan.

### Himoyachi logi

```pt run
const lab = pt.lab();
lab.dns.axfr("dc01.corp.avtopark.test", "corp.avtopark.test");
lab.dns.bruteforce("avtopark.test");
const ev = lab.eng.events({ source: "dns" });
const by: Record<string, number> = {};
for (const e of ev) {
  const k = `${e.src} ${e.kind} ${e.data.rcode}`;
  by[k] = (by[k] ?? 0) + 1;
}
pt.table(Object.entries(by).map(([k, n]) => ({ "manba tur rcode": k, soni: n })));
```

```text
 manba tur rcode             | soni
-----------------------------+------
 10.20.10.200 axfr NOERROR   | 1
 203.0.113.66 query NXDOMAIN | 33
 203.0.113.66 query NOERROR  | 8
```

Ikki signal ko'zga tashlanadi: ichki manzildan `axfr` va tashqi manzildan qisqa vaqtda o'nlab `NXDOMAIN`.

### Mashq: enumeratsiyani aniqlash

Starter har NXDOMAIN bergan manbani shubhali deb belgilaydi va AXFR'ni ko'rmaydi.

```pt run
type E = { src: string; kind: "query" | "axfr"; rcode: string };

function suspects(events: E[], limit: number): string[] {
  // TODO: manba bo'yicha sanang, limit va axfr'ni hisobga oling
  return events.filter((e) => e.rcode === "NXDOMAIN").map((e) => e.src);
}

const lab = pt.lab();
lab.dns.bruteforce("avtopark.test");
const events = lab.eng.events({ source: "dns" }).map((e) => ({ src: e.src, kind: e.kind, rcode: e.data.rcode }));
console.log(suspects(events, 10));
```

```pt test
const q = (src: string, rcode = "NXDOMAIN") => ({ src, kind: "query" as const, rcode });
check("limitdan oshgan manba shubhali", () => suspects([q("a"), q("a"), q("a")], 2).join() === "a");
check("limitga teng son me'yor", () => suspects([q("a"), q("a")], 2).length === 0);
check("manbalar alohida sanaladi", () => suspects([q("a"), q("b"), q("a"), q("b")], 2).length === 0);
check("bitta axfr yetarli", () => suspects([{ src: "c", kind: "axfr", rcode: "REFUSED" }], 100).join() === "c");
check("natija takrorsiz va tartiblangan", () => suspects([q("z"), q("z"), q("b"), q("b"), q("z")], 1).join() === "b,z");
check("NOERROR sanalmaydi", () => suspects([q("a", "NOERROR"), q("a", "NOERROR")], 0).length === 0);
```

## Qachon qo'llamaslik kerak

**Uchinchi tomon zonasida.** CNAME `pageship.test` ga ketsa, o'sha provayder zonasida bruteforce yoki transfer urinishi scope'dan tashqarida.

**Katta ro'yxat va yuqori tezlik bilan o'ylamay.** Kichik authoritative server yoki ichki domain controller ortiqcha yuklanishi mumkin; RoE'da tezlik kelishiladi.

**Mijoz zona faylini bera oladigan paytda.** Ichki baholashda eng to'liq va zararsiz manba - DNS egasining o'zi. Bruteforce bilan topishga urinish esa hujumchi nimani ko'rishini o'lchash uchun alohida savol bo'lsagina ma'noli.

**"Topilmadi" ni "yo'q" deb yozish.** Bruteforce ro'yxatdan tashqarini ko'rmaydi.

**DNSSEC'ni maxfiylik deb o'ylash.** DNSSEC javobning haqiqiyligini imzo bilan tasdiqlaydi, ma'lumotni yashirmaydi. NSEC yozuvlari zona nomlarini sanashga yordam berishi mumkin, NSEC3 buni qiyinlashtiradi.

## Himoyachi nuqtai nazaridan

**Kamaytirish.** AXFR'ni faqat ikkilamchi serverlar ro'yxatiga ruxsat bering va TSIG (RFC 8945) bilan autentifikatsiya qiling; ATT&CK `T1590.002` uchun zona transferi siyosatini cheklashni tavsiya qiladi. SaaS xizmatini yopishda DNS yozuvini birinchi o'chiring. Ichki nomlarni ochiq zonaga qo'ymang.

**Aniqlash.** Authoritative va ichki DNS query logida: `AXFR` tipidagi so'rov ruxsatsiz manbadan; bitta manbadan qisqa oraliqda ko'p `NXDOMAIN`; ko'p har xil subdomain. Resolver ortida yashiringan manba uchun aniqlik past bo'ladi, shuning uchun ATT&CK ham bu faoliyatning ko'p qismi tashkilot ko'rish doirasidan tashqarida bo'lishini aytadi.

**Hisobotga.** Topilma, so'rov, javob va sana: `promo.avtopark.test CNAME ... -> NXDOMAIN`; tavsiya va egasi. Butun zona nusxasini hisobotga ko'chirmang: u o'zi nozik ma'lumot.

## Xulosa

- Har yozuv turi alohida fakt: `CNAME` uchinchi tomon va dangling'ni, `TXT` ishlatilayotgan xizmatlarni, `SRV` ichki AD xizmatlarini ko'rsatadi.
- `NXDOMAIN`, NODATA va `REFUSED` uch xil natija.
- Ochiq AXFR butun inventarni bir so'rovda beradi; bruteforce esa faqat ro'yxatdagini va wildcard nazoratisiz yolg'on natija beradi.
- Dangling CNAME topilmasi dalil bilan yoziladi, nom egallab ko'rilmaydi.
- Har so'rov DNS logida: AXFR va NXDOMAIN to'lqini asosiy signallar.
