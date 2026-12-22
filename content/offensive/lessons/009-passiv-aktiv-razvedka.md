---
n: 9
slug: passiv-aktiv-razvedka
title: "Passiv va aktiv razvedka: farqi va huquqiy oqibatlari"
summary: "Razvedka amalini bitta savol bilan tasniflash: nishon tizimiga biror paket boradimi. Passiv, yarim-passiv va aktiv razvedka (PTES, NIST SP 800-115, MITRE ATT&CK TA0043), ularning mijoz logidagi izi, scope va huquqiy oqibatlari. Laboratoriyada CT va ro'yxat ma'lumotlari telemetriya qoldirmasligi, DNS so'rovi va HTTP fingerprint esa qoldirishi ko'rsatiladi."
duration: 45
sources:
  - id: ptes-intel
    note: "Passive, Semi-passive va Active Information Gathering ta'riflari"
  - id: nist-800-115
    note: "4.1-bo'lim (Network Discovery: passive va active discovery farqi), 2.4.1-bo'lim (tashqi testda ochiq ro'yxat va DNS ma'lumotidan boshlash)"
  - id: attack-recon
    note: "TA0043 taktikasi: razvedka aktiv yoki passiv bo'lishi mumkin; T1595 Active Scanning va T1596 Search Open Technical Databases farqi"
  - id: wstg-info
    note: "4.1 Information Gathering testlari ro'yxati"
quiz:
  - q: "Siz mijoz domeni uchun Certificate Transparency loglarini uchinchi tomon qidiruv xizmatidan o'qidingiz. Mijoz serverida nima qoladi?"
    options:
      - "Web access log'da CT qidiruvini bajargan qurilmangizning tashqi IP manzili"
      - "Firewall logida domen uchun yuborilgan SYN ulanish urinishlari"
      - "Hech narsa: so'rov mijozga bormaydi, qidiruv xizmati ko'rishi mumkin"
      - "DNS server logida domen zonasini to'liq so'ragan AXFR so'rovi"
    answer: 2
    explain: "CT qidiruvi uchinchi tomon bazasidan o'qiydi, mijozga paket bormaydi. Bu 'iz umuman yo'q' degani emas: qidiruv xizmati so'rovni yozishi mumkin. Web, firewall va DNS izlari faqat mijoz tizimlariga so'rov yuborilganda paydo bo'ladi."
  - q: "PTES tasnifida faqat e'lon qilingan name server'lardan odatiy trafikka o'xshash so'rov yuborish, bruteforce va port skansiz, qaysi turga kiradi?"
    options:
      - "Yarim-passiv: nishonga trafik bor, lekin u oddiy trafikka o'xshaydi"
      - "Passiv: DNS so'rovi ochiq xizmatga boradi va aktiv hisoblanmaydi"
      - "Aktiv: nishonga yetgan har qanday paket port skani bilan bir toifada"
      - "Razvedka emas: serverdan javob olish allaqachon ekspluatatsiyaga kiradi"
    answer: 0
    explain: "PTES semi-passive razvedkani nishonni odatiy internet trafikiga o'xshab ko'rinadigan usullar bilan profillash deb tasvirlaydi: faqat e'lon qilingan name server'lardan so'rov, bruteforce va port skan yo'q. Trafik borligi uchun sof passiv emas, lekin keng enumeratsiya ham emas."
  - q: "`status.avtopark.test` CNAME orqali SaaS provayder serveriga ishora qiladi. Uning HTTP header'larini yig'moqchisiz. Nima to'g'ri?"
    options:
      - "Nom mijoz domenida, demak server ham scope'da va so'rov yuborish mumkin"
      - "Passiv amal: header'lar faqat o'qiladi, shuning uchun ruxsatsiz yig'sa bo'ladi"
      - "Bitta oddiy so'rov zarar keltirmagani uchun egasining ruxsati shart emas"
      - "Server provayderniki: trafik uchun egasining ruxsati kerak"
    answer: 3
    explain: "Aktiv amalda paket real serverga boradi, server esa provayderniki. Nom mijozniki bo'lsa ham scope egalik bo'yicha aniqlanadi. 'Faqat o'qish' va 'bitta so'rov' passivlik belgisi emas."
  - q: "NIST SP 800-115 dagi passive discovery deganda nima nazarda tutiladi?"
    options:
      - "Qidiruv tizimlari va ochiq manbalardan nishon haqida ma'lumot yig'ish"
      - "Sniffer bilan trafikni kuzatib, probe yubormasdan host'larni aniqlash"
      - "ICMP ping yuborib, qaytgan javoblar asosida faol host'larni aniqlash"
      - "Portlarni IDS sezmaydigan darajada sekin va ehtiyotkorlik bilan skanerlash"
    answer: 1
    explain: "SP 800-115 4.1-bo'limida passive discovery sniffer orqali kuzatishdir va odatda ichki tarmoqdagi host'dan bajariladi. Bu OSINT'dagi 'passiv' bilan bir xil emas, shuning uchun hisobotda qaysi ma'noda yozayotganingizni ayting. Ping va sekin skan aktiv usullar."
  - q: "Mijoz: \"Faqat passiv razvedka qiling, hujjat shart emas, baribir qonuniy\". Qaysi javob to'g'ri?"
    options:
      - "Passiv amal nishonga tegmagani uchun hech qanday qoida va hujjatga bog'liq emas"
      - "Yozma ruxsat faqat skanerlash uchun kerak, passiv bosqich og'zaki kelishuv bilan boradi"
      - "Passiv ishda ham yozma scope va RoE, ma'lumot saqlash tartibi kerak"
      - "Ochiq manbadagi ma'lumot bo'lgani uchun uni kelishuvsiz yig'ib, cheksiz saqlash mumkin"
    answer: 2
    explain: "Passivlik faqat nishonga paket bormasligini bildiradi. Yig'ilgan ma'lumotda shaxsga doir ma'lumot, sizgan sir yoki uchinchi tomon aktivlari bo'lishi mumkin; ularni qanday saqlash va kimga berish kelishilgan bo'lishi kerak."
task:
  title: "Razvedka amalini tasniflash va ruxsatni tekshirish"
  prompt: |
    `classify(a)` funksiyasini yozing. Amal maydonlari: `sendsTraffic` (nishonga paket boradimi), `enumerates` (taxmin, bruteforce, skan yoki yashirin resurs qidirish), `owner` (`"client"` yoki `"third-party"`).

    Qoidalar: paket bormasa `"passiv"`; paket uchinchi tomon tizimiga borsa `"taqiqlangan"`; mijoz tizimiga borib, taxmin yoki skan qilsa `"aktiv"`; aks holda `"yarim-passiv"`.
  lang: ts
  starter: |
    type Action = { name: string; sendsTraffic: boolean; enumerates: boolean; owner: "client" | "third-party" };

    function classify(a: Action): string {
      // TODO: avval trafik, keyin egalik, keyin enumeratsiya
      return a.enumerates ? "aktiv" : "passiv";
    }

    console.log(classify({ name: "CT qidiruvi", sendsTraffic: false, enumerates: false, owner: "client" }));
    console.log(classify({ name: "subdomain bruteforce", sendsTraffic: true, enumerates: true, owner: "client" }));
  solution: |
    type Action = { name: string; sendsTraffic: boolean; enumerates: boolean; owner: "client" | "third-party" };

    function classify(a: Action): string {
      if (!a.sendsTraffic) return "passiv";
      if (a.owner === "third-party") return "taqiqlangan";
      return a.enumerates ? "aktiv" : "yarim-passiv";
    }

    console.log(classify({ name: "CT qidiruvi", sendsTraffic: false, enumerates: false, owner: "client" }));
    console.log(classify({ name: "subdomain bruteforce", sendsTraffic: true, enumerates: true, owner: "client" }));
  solutionNotes: |
    - Birinchi savol har doim "nishonga paket boradimi": bormasa, egalik bu amalni taqiqlamaydi (ma'lumot bilan ishlash qoidalari alohida).
    - Uchinchi tomon tekshiruvi `enumerates` dan oldin turadi: bitta oddiy so'rov ham egasining ruxsatisiz yuborilmaydi.
    - `yarim-passiv` ham mijoz logida ko'rinadi, ya'ni yozma ruxsat va vaqt oynasi unga ham tegishli.
  checklist:
    - "Paket yubormaydigan amal uchinchi tomon aktiviga oid bo'lsa ham passiv"
    - "Uchinchi tomonga paket boradigan amal taqiqlangan"
    - "Taxmin yoki skan bor bo'lsa aktiv"
    - "Qolgan holat yarim-passiv va u ham iz qoldiradi"
---

## Muammo

Mijoz bilan birinchi uchrashuvda ko'p eshitiladigan gap: "Avval faqat ochiq ma'lumotga qarang, bu xavfsiz, hech narsaga tegmaysiz". Ertasi kuni pentester "shunchaki ko'z tashlash" uchun subdomain so'zlari ro'yxatini DNS'ga yuboradi, admin panel bor-yo'qligini brauzerda tekshiradi, status sahifasining header'larini o'qiydi. Mijozning SOC jamoasi logda begona manzildan yuzlab so'rovni ko'radi va hodisa ochadi. Status sahifasi esa umuman boshqa kompaniyaning serverida ekan.

Bu yerda xato texnik emas, tasnifda. "Passiv" so'zi "zararsiz" yoki "ruxsat shart emas" deb tushunilgan. Aslida u bitta aniq narsani bildiradi: nishon tizimiga sizning paketingiz bormaydi. Shu bitta belgidan uchta amaliy savol kelib chiqadi: mijoz nimani ko'radi, qaysi ruxsat kerak va xato qilsangiz kim zarar ko'radi.

1-darsda laboratoriyada CT loglarini o'qish iz qoldirmasligini, port skan esa firewall logiga yozilishini ko'rgan edik. Bu darsda shu chiziqni to'liq chizamiz, chunki 2-moduldagi har keyingi mavzu (DNS, CT, IP, odamlar, kod) uning bir tomonida turadi.

## Asosiy g'oya

### Uch daraja

PTES Intelligence Gathering bo'limi ma'lumot yig'ishni uch turga ajratadi.

**Passive reconnaissance** (passiv razvedka). Nishonga hech qachon trafik yuborilmaydi, na o'z host'ingizdan, na "anonim" xizmat orqali. Faqat arxivlangan yoki saqlangan ma'lumot o'qiladi: ro'yxatga olish yozuvlari, CT loglari, qidiruv tizimi indekslari, ochiq repozitoriylar, e'lon qilingan hujjatlar. PTES bunday cheklov odatda aniqlanmaslik aniq talab qilingandagina foydali ekanini va uni to'liq bajarish qiyinligini aytadi.

**Semi-passive** (yarim-passiv). Nishonga trafik bor, lekin u odatiy internet trafikiga o'xshaydi: faqat e'lon qilingan name server'lardan so'rov, chuqur reverse lookup va DNS bruteforce yo'q, "e'lon qilinmagan" sahifalarni qidirish yo'q, port skan va crawler yo'q, e'lon qilingan hujjatlarning metadata'si ko'riladi.

**Active reconnaissance** (aktiv razvedka). Tarmoq infratuzilmasi faol xaritalanadi: port skan, xizmatlarni enumeratsiya qilish, e'lon qilinmagan katalog va serverlarni qidirish. PTES bunday faoliyat nishon tomonidan shubhali deb aniqlanishi kerakligini yozadi.

MITRE ATT&CK Reconnaissance taktikasi (`TA0043`) ham ikkala turni qamraydi. Unda `T1595` Active Scanning nishon infratuzilmasini tarmoq trafigi bilan bevosita tekshirishdir, `T1596` Search Open Technical Databases esa ochiq texnik bazalardan qidirish: DNS tarixi, WHOIS, sertifikatlar, CDN va skan bazalari.

### Bir so'z, ikki ma'no

NIST SP 800-115 da "passive" va "active" tarmoq discovery usuli sifatida ishlatiladi. Passive discovery sniffer bilan trafikni kuzatib, host va portlarni probe yubormasdan aniqlaydi va odatda ichki tarmoqdagi host'dan bajariladi. Active discovery paket yuborib javobni tahlil qiladi; u tezroq, lekin shovqin yaratadi va IDS'ni ishga tushirishi mumkin. Demak "passiv" OSINT'da "tashqi ma'lumotdan o'qish", ichki testda esa "trafikni kuzatish" degani. Trafikni kuzatish ham o'z ruxsatini talab qiladi: u yerda begona foydalanuvchilar ma'lumoti oqadi. Hisobotda qaysi ma'noda yozganingizni ayting.

### Qaror jadvali

| Amal | Nishonga paket | Mijoz izi | Tasnif |
|---|---|---|---|
| CT loglarini qidiruv xizmatidan o'qish | yo'q | yo'q | passiv |
| RDAP va WHOIS so'rovi (ro'yxat xizmatiga) | yo'q | yo'q | passiv |
| Ochiq repozitoriy va vakansiya e'lonlarini o'qish | yo'q | yo'q | passiv |
| E'lon qilingan yozuvni nishon name server'idan so'rash | ha | DNS log | yarim-passiv |
| Korporativ saytning bosh sahifasini ochish | ha | web log | yarim-passiv |
| Subdomain bruteforce, zona transferiga urinish | ha, ko'p | DNS log, ehtimol alert | aktiv |
| Port skan, versiya aniqlash | ha, ko'p | firewall, IDS | aktiv |

Jadvaldagi chegara mutlaq emas. Rekursiv resolver orqali so'ralgan DNS yozuvi keshda bo'lsa, nishon name server'iga umuman yetib bormaydi. Keshda bo'lmasa, server resolver manzilini ko'radi, sizning manzilingizni emas. Shuning uchun tasnifni "usul nomi" bo'yicha emas, haqiqiy trafik yo'li bo'yicha qiling.

## Chuqurroq: huquqiy va tashkiliy oqibatlar

### Aktiv amal nimani o'zgartiradi

Passiv bosqichda xatoning narxi asosan ma'lumot bilan bog'liq: keraksiz shaxsiy ma'lumot yig'ildi, sizgan kalit nusxalandi, uchinchi tomon aktivi mijozniki deb hisobotga tushdi. Aktiv bosqichda bunga tizimga ta'sir qo'shiladi: ruxsatsiz so'rov, lockout, yuklama, begona serverga tegib ketish. Ruxsatsiz aktiv amal Jinoyat kodeksining XX1 bobidagi moddalar doirasiga tushishi mumkin; qaysi modda qaysi harakatga mos kelishi 2-darsda (kurs talqini).

"Men faqat passiv ishladim" degan izoh ham cheksiz himoya emas. Ochiq manbadan topilgan parol yoki kalitni "ishlayaptimi" deb bir marta sinash allaqachon tizimga kirishdir. Ochiq turgan hujjatni yuklab olish ham nishon serveridan nusxa olish bo'lishi mumkin. Passiv bosqich topilgan narsani **ishlatmaslik** bilan tugaydi.

### Scope egalik bo'yicha

1-darsda ko'rganimizdek, `status.avtopark.test` nomi mijozniki, server esa provayderniki. Passiv ravishda bu nom haqida o'qish (CT yozuvi, CNAME tarixi) mijoz attack surface'ining bir qismi. Unga so'rov yuborish esa provayder tizimiga tegish. Shuning uchun razvedka natijasida har aktivga "egasi kim" belgisi qo'yiladi va aktiv bosqichga faqat mijoz egaligidagi, scope'dagi aktivlar o'tadi.

### RoE'da nima yoziladi

3-darsdagi rules of engagement hujjatiga razvedka uchun quyidagilar kiradi:

- ruxsat etilgan passiv manbalar va sir qidiriladigan joylar (masalan faqat tashkilot akkauntidagi repozitoriylar);
- aktiv DNS va HTTP so'rovlarining tezligi va vaqt oynasi;
- pentester manzillari, SOC ularni taniy olishi uchun;
- shaxsga doir ma'lumot bo'yicha chegara: nima yig'ilmaydi, qancha saqlanadi, qachon o'chiriladi (8 va 13-darslar);
- kutilmagan topilma (faol kalit, begona buzilish izi) haqida kimga va qancha muddatda xabar beriladi.

### Metodologiyadagi o'rni

SP 800-115 tashqi testni ko'pincha ochiq ro'yxat ma'lumotlari, DNS va boshqa ochiq manbalardan boshlashni tasvirlaydi. OWASP WSTG ham web sinovini Information Gathering testlari bilan ochadi (qidiruv tizimi orqali sizish, web server fingerprint, metafayllar, ilovalar ro'yxati). WSTG ro'yxatida passiv va aktiv testlar aralash keladi, shuning uchun uni bajarayotganda har bandni alohida tasniflang.

### Passiv natijaning ishonchliligi

Passiv manbaning kuchi ham, zaifligi ham bitta: siz hozirgi tizimni emas, uning kimdir tomonidan yozib qolingan izini o'qiysiz. Har faktga uchta belgi qo'ying.

| Belgi | Savol | Misol |
|---|---|---|
| Manba | Kim yozgan va u qanchalik mustaqil? | CT logi, registry, qidiruv indeksi |
| Sana | Qachon qayd etilgan? | sertifikatning `notBefore`, commit sanasi |
| Holat | Tasdiqlanganmi? | faqat passiv, DNS bilan tekshirilgan, mijoz tasdiqlagan |

Ikki manba bir-birini takrorlasa, ular bir xil asl yozuvdan olingan bo'lishi mumkin: bu ikki dalil emas. Passiv bosqich natijasi shu sabab gipotezalar ro'yxati, topilmalar ro'yxati emas. "Eski staging serveri bor" degan gipoteza aktiv bosqichda, ruxsat doirasida tekshiriladi yoki mijozdan so'raladi.

### Ikki vaziyat

**Sizgan kalit topildi.** Ochiq repozitoriyda cloud kalitiga o'xshash satr turibdi. Uning borligini o'qish passiv, "ishlaydimi" deb cloud API'ga bitta so'rov yuborish esa begona akkaunt bilan tizimga kirish. To'g'ri tartib: satrni niqoblab qayd etish, RoE'dagi aloqa shaxsiga darhol xabar berish, egasi bekor qilib almashtirishi (14-dars).

**Begona buzilish izi.** Qidiruv natijasida mijoz saytida unga tegishli bo'lmagan sahifalar ko'rinsa, bu engagement topilmasi emas, ehtimoliy hodisa. Sahifalarni o'rganishga kirishmang, ko'rgan manzil va vaqtni yozib mijozga bering: hodisani tekshirish alohida jarayon va dalillar saqlanishi kerak (7-dars).

## Misol: iz qoldiradigan va qoldirmaydigan amallar

> **Ta'lim maqsadida.** DNS so'rovi va HTTP fingerprint faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval to'rtta passiv manbadan o'qiymiz va mijoz telemetriyasini sanaymiz.

```pt run
const lab = pt.lab();
const certs = lab.osint.ct("avtopark.test");
const blocks = lab.osint.asn();
const repos = lab.osint.repos();
const people = lab.osint.people();
console.log("sertifikat:", certs.length, "| IP blok:", blocks.length, "| repo:", repos.length, "| xodim:", people.length);
console.log("mijoz telemetriyasi:", lab.eng.telemetry.length);
lab.eng.printLog();
```

```text
sertifikat: 12 | IP blok: 3 | repo: 1 | xodim: 4
mijoz telemetriyasi: 0
 vaqt             | amal  | nishon        | natija | izoh
------------------+-------+---------------+--------+----------------------------
 2026-03-02 09:00 | osint | avtopark.test | ok     | CT log qidiruvi
 2026-03-02 09:01 | osint | avtopark.test | ok     | ASN va IP bloklar
 2026-03-02 09:02 | osint | avtopark.test | ok     | ochiq repo qidiruvi
 2026-03-02 09:12 | osint | avtopark.test | ok     | ochiq manbalardan xodimlar
```

To'rt xil ma'lumot olindi, mijoz tizimlarida bitta ham hodisa yo'q. Lekin pentesterning o'z logbook'ida to'rtta yozuv bor: passiv amal ham hujjatlashtiriladi, chunki keyin "bu ma'lumot qayerdan" degan savolga javob berish kerak.

Endi ikki "kichik" aktiv amal: bitta DNS so'rovi va saytning bosh sahifasini so'rash.

```pt run
const lab = pt.lab();
lab.dns.resolve("www.avtopark.test", "A");
lab.osint.fingerprint("https://www.avtopark.test");
for (const e of lab.eng.telemetry)
  console.log(e.source.padEnd(4), e.kind.padEnd(8), e.src, "->", e.host, JSON.stringify(e.data));
try {
  lab.osint.fingerprint("https://status.avtopark.test");
} catch (err) {
  console.log(String(err).slice(0, 120));
}
console.log("rad etilgandan keyin hodisalar:", lab.eng.telemetry.length);
```

```text
dns  query    203.0.113.66 -> ns1.avtopark.test {"qname":"www.avtopark.test","qtype":"A","rcode":"NOERROR"}
web  request  203.0.113.66 -> www.avtopark.test {"method":"GET","path":"/","status":200,"userAgent":"ptlab-fingerprint/1.0"}
Error: RAD ETILDI (web status.avtopark.test): status.avtopark.test -> 203.0.113.80 uchinchi tomonga tegishli (status sah
rad etilgandan keyin hodisalar: 2
```

Ikki amal ikki logga tushdi: DNS serverda so'ralgan nom va javob kodi, web serverda manzil, yo'l, status va `userAgent`. Uchinchi tomon sahifasiga urinish esa paket ketmasdan engagement darajasida rad etildi, hodisalar soni o'zgarmadi. Modelda DNS logida to'g'ridan-to'g'ri sizning manzilingiz turibdi, chunki rekursiv resolver modellashtirilmagan; real hayotda u yerda resolver manzili ko'rinishi mumkin.

### Mashq: tasniflash

Starter faqat amal nomiga qarab javob beradi va egalikni tekshirmaydi.

```pt run
type Action = { name: string; sendsTraffic: boolean; enumerates: boolean; owner: "client" | "third-party" };

function classify(a: Action): string {
  // TODO: avval trafik, keyin egalik, keyin enumeratsiya
  return a.enumerates ? "aktiv" : "passiv";
}

console.log(classify({ name: "CT qidiruvi", sendsTraffic: false, enumerates: false, owner: "client" }));
console.log(classify({ name: "subdomain bruteforce", sendsTraffic: true, enumerates: true, owner: "client" }));
```

```pt test
const a = (sendsTraffic: boolean, enumerates: boolean, owner: "client" | "third-party") => ({ name: "x", sendsTraffic, enumerates, owner });
check("paket bormasa passiv", () => classify(a(false, false, "client")) === "passiv");
check("uchinchi tomon haqida o'qish ham passiv", () => classify(a(false, false, "third-party")) === "passiv");
check("uchinchi tomonga bitta so'rov taqiqlangan", () => classify(a(true, false, "third-party")) === "taqiqlangan");
check("uchinchi tomonni skanerlash taqiqlangan", () => classify(a(true, true, "third-party")) === "taqiqlangan");
check("e'lon qilingan yozuvni so'rash yarim-passiv", () => classify(a(true, false, "client")) === "yarim-passiv");
check("bruteforce aktiv", () => classify(a(true, true, "client")) === "aktiv");
```

## Qachon qo'llamaslik kerak

**Sof passiv rejimni keraksiz joyda talab qilmang.** Oddiy buyurtma pentestida mijoz baribir skanga ruxsat bergan bo'lsa, faqat arxiv ma'lumotiga tayanish eskirgan va noto'liq rasm beradi: CT'da yopilgan serverlar turadi, sertifikati yo'q xizmatlar ko'rinmaydi. Sof passiv bosqich aniqlanmaslik talabi bor ishlarda (masalan red team) yoki ruxsat hali to'liq bo'lmaganda ma'noli.

**Passiv natijani tasdiqlangan fakt deb yozmang.** Uchinchi tomon bazasidagi yozuv eski bo'lishi mumkin. Hisobotda "manba, sana, tasdiqlangan yoki yo'q" ko'rsatiladi (17-dars).

**Yarim-passivni "ruxsat shart emas" deb o'qimang.** Odatiy ko'rinishi aniqlashni qiyinlashtiradi, huquqiy maqomini o'zgartirmaydi.

**Uchinchi tomon skan bazalaridan foydalanishni ko'r-ko'rona qilmang.** Ular passiv, chunki skanni boshqa odam bajargan, lekin ma'lumot qachon yig'ilgani va xizmat shartlari tekshirilishi kerak. Shuningdek qidiruv so'rovingiz mijoz nomini o'sha xizmatga oshkor qiladi: maxfiylik talabi qattiq engagement'da buni kelishib oling.

## Himoyachi nuqtai nazaridan

Passiv razvedkani aniqlab bo'lmaydi, chunki u sizning tizimlaringizdan o'tmaydi. Himoya shu sabab manbada: tashqariga nima chiqayotganini kamaytirish. Ichki nomlar uchun ommaviy sertifikat olmaslik, repozitoriylarda secret scanning, vakansiya e'lonlarida ortiqcha texnik tafsilot yozmaslik, ishlatilmaydigan DNS yozuvlarini o'chirish. Buni o'zingizga nisbatan muntazam bajarish attack surface management deyiladi (15-dars).

Aktiv razvedka esa loglarda ko'rinadi, lekin internetdagi har server kuniga ko'p shunday so'rov oladi. Foydali signal alohida so'rov emas, naqsh: bitta manbadan ko'p NXDOMAIN, zona transferi so'rovi, ketma-ket portlar, odatiy bo'lmagan `userAgent`. Engagement davomida SOC pentester manzillarini bilsa, aniqlash qoidalari ishlayaptimi yoki yo'qmi tekshirib olinadi; hisobotga "shu amal ko'rindi, alert bo'lmadi" deb yozish mijoz uchun qimmatli.

## Xulosa

- Passivlikning yagona mezoni: nishon tizimiga sizning paketingiz boradimi. U "zararsiz" yoki "ruxsatsiz mumkin" degani emas.
- PTES uch daraja beradi: passiv, yarim-passiv, aktiv. NIST SP 800-115 dagi passive discovery esa trafikni kuzatish, boshqa ma'no.
- Aktiv amal loglarda iz qoldiradi va faqat scope'dagi, mijoz egaligidagi aktivlarga bajariladi.
- Passiv topilmani ishlatib ko'rish (kalit, parol) allaqachon aktiv kirish.
- Har ikki turdagi amal logbook'ga manba va vaqt bilan yoziladi; keyingi darsda DNS'ni shu qoida bilan o'rganamiz.
