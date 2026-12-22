---
n: 15
slug: attack-surface
title: "Attack surface management: tashqi aktivlar inventari"
summary: "Attack surface nima va uni bir martalik ro'yxatdan doimiy inventarga aylantirish: CT, DNS va boshqa manbalarni birlashtirish, egalik, scope va holat (mavjud, yo'q, dangling, uchinchi tomon), mijoz inventari bilan solishtirish, CISA BOD 23-01 davriyligi, passiv va aktiv discovery farqi. Laboratoriyada Avtopark inventari yig'iladi va CMDB bilan farqi topiladi."
duration: 55
sources:
  - id: cs-attack-surface
    note: "Attack surface ta'rifi (ma'lumot va buyruq kirish-chiqish yo'llari, qimmatli ma'lumot va ularni himoya qiluvchi kod), o'zgarishda qayta baholash, keraksiz funksiya va eski nusxalarni olib tashlash"
  - id: cisa-bod-23-01
    note: "AQSh federal fuqarolik agentliklari uchun: aktiv discovery har 7 kunda, zaiflik enumeratsiyasi har 14 kunda"
  - id: nist-800-115
    note: "4.1-bo'lim (network discovery): passiv kuzatuv va aktiv so'rovlar farqi; 4-bob: inventar va joyida ko'rib chiqish kabi notexnik usullar"
  - id: rfc-6762
    note: "mDNS: .local nomlari link-local, 224.0.0.251 va FF02::FB, UDP 5353"
quiz:
  - q: "Inventarda `promo.avtopark.test` CNAME orqali provayderga ishora qiladi, provayder nomi esa NXDOMAIN. Bu yozuvni qanday holatda va kimga topshirasiz?"
    options:
      - "O'lik yozuv: maqsad nom yo'qligi uchun xavfi ham yo'q, e'tiborsiz qoldiriladi"
      - "Provayder uchinchi tomon bo'lgani uchun bu yozuv mijoz hisobotiga kiritilmaydi"
      - "Dangling CNAME: DNS egasiga topshiriladi, provayderda nom egallanmaydi"
      - "Pentester provayderda shu nomni ro'yxatdan o'tkazib, xavfni isbotlab topshiradi"
    answer: 2
    explain: "Yozuv mijozning zonasida turibdi, ya'ni mijozning xavfi. Nomni egallash uchinchi tomon tizimida amal bo'lib, alohida ruxsatsiz bajarilmaydi. E'tiborsiz qoldirish yoki yashirish esa subdomain takeover xavfini ochiq qoldiradi."
  - q: "CT logida `old-staging.avtopark.test` bor, lekin DNS javob bermaydi. Inventarda nima deb yozasiz?"
    options:
      - "Tarixiy iz: hozir DNS'da yo'q, egasidan tasdiq so'raladi"
      - "Faol aktiv: sertifikat borligi xizmat ishlayotganini bildiradi"
      - "Mavjud bo'lmagan nom: DNS javobsiz, inventardan o'chiriladi"
      - "Uchinchi tomon aktivi: sertifikatni tashqi CA bergan"
    answer: 0
    explain: "CT sertifikat berilganini ko'rsatadi, xizmatning hozir borligini emas. Server boshqa nom yoki IP orqali hali ishlayotgan bo'lishi mumkin, shuning uchun o'chirib tashlamasdan, holatini egasi bilan aniqlashtiriladi."
  - q: "Inventarda CMDB'da yo'q, lekin DNS'da javob beradigan host chiqdi. Bu nimani bildiradi?"
    options:
      - "Skaner xatosi: rasmiy CMDB ro'yxatida yo'q host mavjud emas"
      - "Boshqaruvdan tashqari qolgan aktiv bo'lishi mumkin"
      - "Buzilgan server: ro'yxatsiz host'ni hujumchi o'rnatgan bo'ladi"
      - "Ortiqcha host: xavfni yopish uchun uni darhol o'chirish kerak"
    answer: 1
    explain: "Inventarda yo'q aktivni hech kim yangilamaydi va kuzatmaydi. Bu buzilganlik dalili emas va darhol o'chirish ishlab turgan xizmatni to'xtatishi mumkin: avval egasi topiladi."
  - q: "CISA BOD 23-01 asset discovery'ni qanchalik tez-tez talab qiladi va bu kimga majburiy?"
    options:
      - "Har yili; AQShda ham, boshqa davlatda ham barcha kompaniyalarga"
      - "Har 30 kunda; faqat banklar va to'lov tashkilotlariga majburiy"
      - "Faqat incident'dan keyin; zarar ko'rgan federal agentliklarga"
      - "Har 7 kunda; AQSh federal fuqarolik agentliklariga"
    answer: 3
    explain: "Direktiva federal fuqarolik agentliklari uchun: discovery har 7 kunda, zaiflik enumeratsiyasi har 14 kunda. O'zbekistondagi tashkilotga u qonun emas, lekin davriylikni belgilashda o'lchov bo'la oladi."
  - q: "Passiv discovery (trafik kuzatuvi) haqida qaysi fikr to'g'ri?"
    options:
      - "Probe yubormaydi, lekin jim turgan host'ni ko'rmasligi mumkin"
      - "Tarmoqdagi barcha host'larni, jim turganlarini ham aniq topadi"
      - "Paket yubormagani uchun trafik egasining ruxsatini talab qilmaydi"
      - "Aktiv skandan tezroq tugaydi, chunki javob kutishi shart emas"
    answer: 0
    explain: "NIST SP 800-115 passiv usul paket yubormasligini, ammo ko'proq vaqt olishini va jim host'larni o'tkazib yuborishini aytadi. Trafikni tinglash o'zi ham ruxsat va maxfiylik qoidalariga bo'ysunadi."
  - q: "Kimdir \"attack surface faqat ochiq portlar ro'yxati\" dedi. Eng to'g'ri tuzatish qaysi?"
    options:
      - "To'g'ri: hujumchi faqat ochiq port orqali kiradi, boshqa narsa kirmaydi"
      - "Portlar emas, faqat web sahifalar va ularning kirish formalari kiradi"
      - "Kirish-chiqishning barcha yo'llari, qimmatli ma'lumot va himoya kodi ham"
      - "Texnik qismlar emas, faqat xodimlar va ularni aldash usullari kiradi"
    answer: 2
    explain: "OWASP cheat sheet attack surface'ni ma'lumot va buyruqlarning kirish-chiqish yo'llari, qimmatli ma'lumot va ularni himoya qiluvchi kod yig'indisi deb beradi. Portlar faqat bir qismi."
task:
  title: "Kuzatilgan va hisobdagi aktivlarni solishtirish"
  prompt: |
    `gaps(observed, cmdb)` funksiyasini yozing. `observed` tashqi razvedkada ko'ringan yozuvlar (`name`, `dns`: "bor" | "yo'q" | "dangling", `owner`: "avtopark" | "third-party" | "noma'lum"), `cmdb` mijoz inventaridagi nomlar.
    Uchta ro'yxat qaytaring, har biri alifbo tartibida:
    - `unmanaged`: `dns` "bor", egasi uchinchi tomon emas va CMDB'da yo'q;
    - `stale`: CMDB'da bor, lekin kuzatuvda umuman yo'q yoki `dns` "yo'q";
    - `dangling`: `dns` "dangling" (CMDB'da bo'lishidan qat'i nazar).
  lang: ts
  starter: |
    type Obs = { name: string; dns: string; owner: string };

    function gaps(observed: Obs[], cmdb: string[]) {
      // TODO: uch ro'yxatni darsdagi qoidalar bo'yicha hisoblang
      const unmanaged = observed.filter((o) => !cmdb.includes(o.name)).map((o) => o.name);
      return { unmanaged, stale: [] as string[], dangling: [] as string[] };
    }

    console.log(gaps([{ name: "x.avtopark.test", dns: "yo'q", owner: "noma'lum" }], ["y.avtopark.test"]));
  solution: |
    type Obs = { name: string; dns: string; owner: string };

    function gaps(observed: Obs[], cmdb: string[]) {
      const byName = new Map(observed.map((o) => [o.name, o]));
      const unmanaged = observed
        .filter((o) => o.dns === "bor" && o.owner !== "third-party" && !cmdb.includes(o.name))
        .map((o) => o.name)
        .sort();
      const stale = cmdb.filter((n) => !byName.has(n) || byName.get(n)!.dns === "yo'q").sort();
      const dangling = observed.filter((o) => o.dns === "dangling").map((o) => o.name).sort();
      return { unmanaged, stale, dangling };
    }

    console.log(gaps([{ name: "x.avtopark.test", dns: "yo'q", owner: "noma'lum" }], ["y.avtopark.test"]));
  solutionNotes: |
    - `unmanaged` uchun uch shart birga: tirik, o'zimizniki bo'lishi mumkin, hisobda yo'q. Faqat CT'da ko'ringan nom hali aktiv emas.
    - `stale` CMDB tomondan yuradi: kuzatuvda bo'lmagan nom `observed` ro'yxatida umuman uchramaydi.
    - `dangling` CMDB'dan mustaqil: hisobda turgan yozuv ham xavfli bo'lishi mumkin.
    - `stale` "o'chiring" degani emas: ichki yoki faqat IP orqali ishlaydigan xizmat ham shunday ko'rinadi.
  checklist:
    - "unmanaged faqat dns \"bor\" va uchinchi tomon bo'lmaganlarni oladi"
    - "stale kuzatuvda yo'q CMDB nomlarini ham oladi"
    - "dangling alohida ro'yxatda"
    - "uchala ro'yxat tartiblangan"
---

## Muammo

Avtopark MChJ IT administratori engagement boshida ro'yxat beradi: sayt, API, pochta, VPN. "Tashqarida bizda shu to'rttasi bor." 10-12 darslardagi razvedka boshqa rasm chizdi: `dev-panel`, `staging`, `old-staging`, `promo`, `status`, `cdn` nomlari, sertifikat olgan ichki `mon01`. Qaysilari tirik, qaysilari mijozniki, qaysilarini sinash mumkin?

Bunday farq kamdan-kam yomon niyatdan chiqadi. Bitta dasturchi test paneli ko'tarib unutadi, marketing SaaS'da aksiya sahifasi ochib, keyin yopadi va DNS yozuvi qoladi. Inventarda yo'q aktivni hech kim yangilamaydi va kuzatmaydi, hujumchi esa uni tashqaridan ko'radi. Pentesterning xatosi ham bor: topilgan har nomni mijozniki deb skanerlab yuborish. Bu dars topilgan nomlarni boshqariladigan inventarga aylantirishni o'rgatadi.

## Asosiy g'oya

### Attack surface nima

OWASP Attack Surface Analysis Cheat Sheet attack surface'ni ikki narsa yig'indisi deb beradi: ma'lumot va buyruqlarning ilovaga kirish va chiqish yo'llari (ularni himoya qiladigan autentifikatsiya, avtorizatsiya, log va validatsiya kodi bilan), hamda qimmatli ma'lumot va uni himoya qiladigan kod. Tashqi razvedka shu yuzaning tarmoqdan ko'rinadigan qismini sanaydi: domen nomlari, IP manzillar, xizmatlar, SaaS'dagi sahifalar, ochiq repo'lar.

Attack surface management bu ro'yxatni bir martalik topshiriq emas, doimiy jarayon sifatida yuritish: topish, egasini aniqlash, holatini tekshirish, keraksizini yopish va o'zgarishni kuzatish.

### Aktiv yozuvi

Inventardagi har qator kamida quyidagi savollarga javob beradi:

| Maydon | Savol | Nega kerak |
|---|---|---|
| Nom va manzil | Nima topildi? | IPv4 va IPv6 ikkalasi ham |
| Manba | Qayerdan bildik? | CT, DNS, HTTP: ishonch darajasi boshqacha |
| Holat | Hozir bormi? | bor, yo'q, dangling, tekshirilmagan |
| Egasi | Kimniki va kim javob beradi? | uchinchi tomon, mijoz, noma'lum |
| Scope | Sinash mumkinmi? | RoE va egalik |
| Texnologiya | Nima ishlayapti? | 16-dars |
| So'nggi ko'rilgan | Qachon tekshirildi? | eskirgan ma'lumotni ajratish |

Manba ustuni muhim. CT'dagi nom sertifikat so'ralganini ko'rsatadi, DNS javobi yozuv borligini, HTTP javobi esa xizmat ishlayotganini. Uchalasi bir xil ishonchga ega emas.

### Discovery usullari

NIST SP 800-115 tarmoq discovery'ni passiv va aktivga ajratadi. Passiv usulda sensor trafikni kuzatib host, port va operatsion tizim belgilarini yozadi: probe yuborilmaydi, lekin uzoq vaqt kerak va kuzatuv davomida jim turgan host ko'rinmaydi. Aktiv usul so'rov yuborib javobni o'qiydi: tez, lekin shovqinli, IDS'da ko'rinadi va firewall yoki NAT ortida ko'r bo'lib qolishi mumkin. NIST notexnik manbalarni ham eslatadi: mavjud inventar va joyida ko'rib chiqish o'chirilgan yoki uzilgan qurilmani topadi.

Ichki tarmoqda passiv kuzatuv mDNS kabi e'lonlarni ham ko'radi. RFC 6762 bo'yicha `.local` bilan tugaydigan nomlar faqat o'z link'ida ma'noga ega, so'rovlar `224.0.0.251` yoki `FF02::FB` manziliga UDP `5353` port orqali boradi. Printer va kameralar shu yo'l bilan o'zini e'lon qiladi, lekin router ortidan bu trafik ko'rinmaydi. Trafikni tinglash ham ruxsat va maxfiylik qoidalariga bo'ysunadi.

## Chuqurroq: holatlar, egalik va davriylik

### To'rt holat

- **bor**: DNS javob beradi. Xizmat ishlayotganini hali isbotlamaydi.
- **yo'q**: nom hozir NXDOMAIN. CT'da qolgan eski sertifikat shunday ko'rinadi. Ichki nom ochiq DNS'da ham "yo'q" chiqadi, ichkarida esa tirik bo'lishi mumkin.
- **dangling**: CNAME bor, lekin u ko'rsatgan nom yo'q. Provayderda shu nomni boshqa mijoz egallay olsa, mijoz subdomenida begona kontent chiqadi.
- **tekshirilmagan**: hali so'rov qilinmagan. Buni "yo'q" bilan aralashtirmang.

### Egalik scope'dan oldin

Nomning mijoz domenida bo'lishi serverning mijozniki ekanini bildirmaydi. `status` va `cdn` CNAME orqali provayderga ketadi: inventarga kiradi (xavf va javobgarlik bor), lekin aktiv sinov scope'iga provayder ruxsatisiz kirmaydi. Egasi "noma'lum" qator hal qilinmagan savol, uni mijozdan so'rang.

### O'zgarish va davriylik

Inventar tez eskiradi. CISA BOD 23-01 AQSh federal fuqarolik agentliklaridan asset discovery'ni har 7 kunda, zaiflik enumeratsiyasini har 14 kunda bajarishni talab qiladi. Boshqa tashkilotlarga bu majburiy emas, lekin mo'ljal beradi: yiliga bir marta yig'ilgan ro'yxat attack surface management emas. OWASP cheat sheet esa o'zgarishga qarab baholashni maslahat beradi: yangi autentifikatsiya, yuklash yo'li yoki arxitektura o'zgarishi mavjud sahifaga o'xshash yana bir sahifadan ko'ra chuqurroq ko'rib chiqishni talab qiladi.

Ikki snapshot farqi amalda eng foydali hisobot: yangi paydo bo'lgan nomlar, yo'qolganlar, IP yoki texnologiyasi o'zgarganlar.

### Manbalarni birlashtirishdagi xatolar

Bir nechta manbani qo'shganda uch xil xato uchraydi. Birinchisi, nomlarni normallashtirmaslik: `WWW.Avtopark.test.` va `www.avtopark.test` ikki aktivga aylanadi. Kichik harf va oxirgi nuqtani olib tashlash kerak. Ikkinchisi, IP manzilni aktivning o'zi deb hisoblash: `www` va apex bitta IP'da, bitta nom esa bir nechta IP'da bo'lishi mumkin, shuning uchun nom, manzil va xizmat alohida obyektlar. Uchinchisi, vaqtni yozmaslik: CT'dagi bir yillik yozuv bilan bugungi DNS javobi bir qatorda, lekin turli davrga tegishli. Har manba yozuvida kuzatilgan vaqt saqlansa, ziddiyatni qaysi biri yangiroq ekaniga qarab hal qilasiz.

IPv6 ni ham unutmang. Laboratoriyada `www`, `api`, `mail` va `dev-panel` nomlarining `AAAA` yozuvi bor. Faqat IPv4 manzillari yozilgan inventar IPv6 tomondagi boshqacha firewall qoidasini ko'rmaydi (27-dars).

## Misol: Avtopark inventari

> **Ta'lim maqsadida.** Topilgan nomlarni DNS'da tekshirish, subdomain bruteforce va HTTP fingerprint faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`lab.osint.assets()` o'zi so'rov yubormaydi: shu sessiyada yig'ilgan CT, DNS va HTTP ma'lumotini birlashtiradi. Avval manbalarni ishga tushiramiz.

```pt run
const lab = pt.lab();
const names = lab.osint.ctNames("avtopark.test").filter((n: string) => !n.startsWith("*."));
for (const n of names) lab.dns.resolve(n);
lab.dns.bruteforce("avtopark.test");
pt.table(lab.osint.assets().map((a: { name: string; sources: string[]; dns: string; owner: string; inScope: boolean }) => ({
  nom: a.name, manba: a.sources.join("+"), dns: a.dns, egasi: a.owner, scope: a.inScope ? "ha" : "yo'q",
})));
```

```text
 nom                       | manba  | dns      | egasi       | scope
---------------------------+--------+----------+-------------+-------
 api-staging.avtopark.test | ct     | yo'q     | noma'lum    | ha
 api.avtopark.test         | ct+dns | bor      | avtopark    | ha
 avtopark.test             | ct+dns | bor      | avtopark    | ha
 cdn.avtopark.test         | ct+dns | bor      | third-party | yo'q
 dev-panel.avtopark.test   | ct+dns | bor      | avtopark    | ha
 mail.avtopark.test        | ct+dns | bor      | avtopark    | ha
 mon01.srv.avtopark.test   | ct     | yo'q     | avtopark    | ha
 ns1.avtopark.test         | dns    | bor      | avtopark    | ha
 old-staging.avtopark.test | ct     | yo'q     | noma'lum    | ha
 promo.avtopark.test       | ct+dns | dangling | third-party | yo'q
 staging.avtopark.test     | ct     | yo'q     | noma'lum    | ha
 status.avtopark.test      | ct+dns | bor      | third-party | yo'q
 vpn.avtopark.test         | ct+dns | bor      | avtopark    | ha
 www.avtopark.test         | ct+dns | bor      | avtopark    | ha
```

Bitta CT so'rovi va DNS tekshiruvi 14 qatorli ro'yxat berdi, mijoz aytgani to'rtta edi. `ns1` faqat bruteforce'dan chiqdi (manba `dns`): CT'da u yo'q, chunki unga sertifikat olinmagan. `staging`, `api-staging` va `old-staging` faqat CT'da: tarixiy iz, egasi noma'lum. `mon01.srv` ochiq DNS'da "yo'q", lekin u ichki server nomi. `promo` dangling, `status` va `cdn` uchinchi tomonda va scope'dan tashqari. `scope: ha` ustuni faqat nom bo'yicha qoidani aytadi; `old-staging` kabi javob bermaydigan nomda sinaydigan narsaning o'zi yo'q.

### Mijoz inventari bilan solishtirish

Eng qimmatli natija ro'yxatning o'zi emas, uning mijoz hisobi bilan farqi.

```pt run
const lab = pt.lab();
for (const n of lab.osint.ctNames("avtopark.test").filter((x: string) => !x.startsWith("*."))) lab.dns.resolve(n);
lab.dns.bruteforce("avtopark.test");
const cmdb = ["avtopark.test", "www.avtopark.test", "api.avtopark.test", "mail.avtopark.test", "vpn.avtopark.test"];
for (const a of lab.osint.assets() as { name: string; dns: string; owner: string; notes: string[] }[])
  if (!cmdb.includes(a.name) && a.dns !== "yo'q")
    console.log(a.name.padEnd(24), a.dns.padEnd(9), a.owner.padEnd(12), a.notes[0] ?? "");
```

```text
cdn.avtopark.test        bor       third-party  CNAME -> avtopark.cdnwave.test
dev-panel.avtopark.test  bor       avtopark     
ns1.avtopark.test        bor       avtopark     
promo.avtopark.test      dangling  third-party  CNAME -> avtopark-promo.pageship.test
status.avtopark.test     bor       third-party  CNAME -> avtopark.statushost.test
```

CMDB'da yo'q tirik yozuvlar: `dev-panel` (egalik mijozniki, hisobda yo'q, birinchi navbatda egasi topiladi), `ns1` (DNS serveri ham aktiv), uchinchi tomondagi `status` va `cdn` (provayder shartnomasi ro'yxatda bo'lishi kerak) va dangling `promo`.

### Himoyachi nimani ko'rdi

```pt run
const lab = pt.lab();
for (const n of lab.osint.ctNames("avtopark.test").filter((x: string) => !x.startsWith("*."))) lab.dns.resolve(n);
const afterResolve = lab.eng.events({ source: "dns" }).length;
const brute = lab.dns.bruteforce("avtopark.test");
const dns = lab.eng.events({ source: "dns" });
const nx = dns.filter((e: { data: { rcode: string } }) => e.data.rcode === "NXDOMAIN").length;
console.log(`tekshirish: ${afterResolve} so'rov, bruteforce: ${brute.queries}, NXDOMAIN jami: ${nx}`);
console.log("manba:", [...new Set(dns.map((e: { src: string }) => e.src))].join(", "));
console.log("web hodisalari:", lab.eng.events({ source: "web" }).length);
```

```text
tekshirish: 13 so'rov, bruteforce: 41, NXDOMAIN jami: 38
manba: 203.0.113.66
web hodisalari: 0
```

CT qidiruvi mijozga yetib bormadi, DNS so'rovlari esa avtoritativ serverda qoldi: bitta manbadan qisqa vaqtda ko'p NXDOMAIN bruteforce'ning odatiy belgisi. Real dunyoda so'rovlar rekursiv resolver orqali keladi va serverda pentester IP'si emas, resolver manzili ko'rinadi (10-dars).

### Mashq: hisobdagi bo'shliqlar

`gaps(observed, cmdb)` boshqarilmayotgan, eskirgan va dangling yozuvlarni ajratsin. Starter CMDB'da yo'q hamma narsani "boshqarilmayotgan" deb hisoblaydi.

```pt run
type Obs = { name: string; dns: string; owner: string };

function gaps(observed: Obs[], cmdb: string[]) {
  // TODO: uch ro'yxatni darsdagi qoidalar bo'yicha hisoblang
  const unmanaged = observed.filter((o) => !cmdb.includes(o.name)).map((o) => o.name);
  return { unmanaged, stale: [] as string[], dangling: [] as string[] };
}

console.log(gaps([{ name: "x.avtopark.test", dns: "yo'q", owner: "noma'lum" }], ["y.avtopark.test"]));
```

```pt test
const obs: Obs[] = [
  { name: "b.avtopark.test", dns: "bor", owner: "noma'lum" },
  { name: "a.avtopark.test", dns: "bor", owner: "avtopark" },
  { name: "s.avtopark.test", dns: "bor", owner: "third-party" },
  { name: "old.avtopark.test", dns: "yo'q", owner: "noma'lum" },
  { name: "p.avtopark.test", dns: "dangling", owner: "third-party" },
  { name: "w.avtopark.test", dns: "bor", owner: "avtopark" },
];
const cmdb = ["w.avtopark.test", "old.avtopark.test", "gone.avtopark.test", "p.avtopark.test"];
const r = () => gaps(obs, cmdb);
check("boshqarilmayotganlar: tirik va o'zimizniki bo'lishi mumkin", () => r().unmanaged.join() === "a.avtopark.test,b.avtopark.test");
check("uchinchi tomon boshqarilmayotganga kirmaydi", () => !r().unmanaged.includes("s.avtopark.test"));
check("eskirgan: javob yo'q yoki umuman ko'rinmagan", () => r().stale.join() === "gone.avtopark.test,old.avtopark.test");
check("dangling CMDB'da bo'lsa ham chiqadi", () => r().dangling.join() === "p.avtopark.test");
check("bo'sh kuzatuvda hamma CMDB yozuvi eskirgan", () => gaps([], ["z.avtopark.test"]).stale.length === 1);
```

## Qachon qo'llamaslik kerak

**Topilgan nomni avtomatik skanerga ulamang.** Yangi nom inventarga "egasi noma'lum" holatida kiradi; faol sinov egalik va scope tasdiqlangandan keyin.

**"Yo'q" holatini o'chirish buyrug'i deb o'qimang.** Ichki yoki faqat IP orqali ishlaydigan xizmat ham shunday ko'rinadi.

**Inventarni to'liq deb e'lon qilmang.** Wildcard sertifikat nomlarni yashiradi, so'z ro'yxati hamma nomni topmaydi, mijoz bilmagan domen (masalan boshqa zonadagi loyiha) butunlay chetda qolishi mumkin. Hisobotda qaysi manbalar ishlatilganini yozing.

**Inventar ro'yxatini beparvo tarqatmang.** Egasi noma'lum, yangilanmagan tizimlar ro'yxati hujumchi uchun ham tayyor reja.

## Himoyachi nuqtai nazaridan

Tashkilot o'z yuzasini ichkaridan yaxshiroq ko'ra oladi: DNS zonalari, cloud akkaunt resurslari, registrator, sertifikat buyurtmalari va moliyadagi SaaS to'lovlari. Tashqi razvedka shu ichki manbalar o'tkazib yuborganini tekshiradi.

Amaliy choralar:

- har aktivga egasi va yopish tartibi biriktiriladi; egasiz aktiv topilma hisoblanadi;
- SaaS xizmatini yopish tartibiga DNS yozuvini o'chirish qadami qo'shiladi (dangling CNAME shunday tug'iladi);
- CT loglarida o'z domeni uchun yangi sertifikatlar kuzatiladi (11-dars);
- snapshot'lar farqi haftalik ko'rib chiqiladi;
- keraksiz panel, eski nusxa va test muhiti o'chiriladi: OWASP cheat sheet ham ular yuzani kengaytirishini eslatadi.

O'lchovlar: egasiz aktivlar soni, yangi aktiv paydo bo'lgandan inventarga kirguncha o'tgan vaqt, CMDB'da yo'q tirik nomlar ulushi.

## Xulosa

- Inventar qatori manba, holat, egalik va scope bilan birga ma'noga ega.
- CT tarixni, DNS yozuvni, HTTP ishlayotgan xizmatni ko'rsatadi: ularni bir xil ishonchda o'qimang.
- Eng foydali natija mijoz hisobi bilan farq: boshqarilmayotgan, eskirgan va dangling yozuvlar.
- Uchinchi tomon xizmati inventarda bor, lekin ruxsatsiz sinov scope'ida yo'q.
- Attack surface management davriy jarayon; davriylik va egalik oldindan belgilanadi.
