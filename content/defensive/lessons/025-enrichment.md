---
n: 25
slug: enrichment
title: "Enrichment: aktiv, identity, geo va tahdid ma'lumoti bilan boyitish"
summary: "Hodisaga kontekst qo'shish: aktiv muhimligi va egasi, xodim bo'limi, IP geolokatsiyasi va uning xatosi, DHCP lease va tahdid indikatorlari. Boyitish qaysi vaqtdagi holatni olishi kerak, yozishda yoki so'rovda boyitish farqi. Laboratoriyada Avtopark alertlariga kontekst qo'shiladi va bir IP ortidagi turli ish stansiyalari vaqt bo'yicha ajratiladi."
duration: 45
sources:
  - id: ecs
    note: "ECS 9.6.0: source.geo va destination.geo kabi geo maydonlar joylashuvi, indikator maydonlari threat.indicator ostida"
  - id: maxmind-accuracy
    note: "IP geolokatsiyasi cheklovlari: mamlakat darajasida yuqori, shahar darajasida past aniqlik, VPN va proxy, manzil yoki odamni aniqlay olmasligi"
  - id: elastic-enrich
    note: "Enrich policy, undan yaratiladigan faqat o'qiladigan enrich index; manba o'zgarsa policy qayta bajariladi"
quiz:
  - q: "Kecha 09:10 da `10.20.30.50` dan shubhali ulanish bo'lgan. Bugun shu IP ws-114 ga biriktirilgan. Kim tergov qilinadi?"
    options:
      - "ws-114, chunki aktivlar ro'yxatida shu manzil hozir unga biriktirilgan"
      - "Kecha 09:10 dagi DHCP lease yozuvida shu IP berilgan deb ko'rsatilgan host"
      - "Kecha shu IP'ni kun davomida eng uzoq vaqt ushlab turgan host"
      - "Hech biri, chunki dinamik manzil orqali qurilmani aniqlab bo'lmaydi"
    answer: 1
    explain: "Dinamik manzil vaqtga bog'liq. Boyitish hodisa vaqtidagi holatni olishi kerak; hozirgi inventar kechagi hodisani noto'g'ri odamga yopishtiradi."
  - q: "Geo boyitish login manzilini Amsterdam deb ko'rsatdi. Qaysi xulosa asosli?"
    options:
      - "Xodim login paytida Amsterdamda bo'lgan, chunki shahar darajasidagi geo aniq"
      - "Akkaunt buzilgan, chunki xorijdan kelgan login o'g'irlangan parolni bildiradi"
      - "Manzil o'sha hudud tarmog'iga o'xshaydi, xodim joyi esa hali noma'lum"
      - "Manzil egasining ko'cha manzili ma'lum, provayderga so'rov kerak emas"
    answer: 2
    explain: "IP geolokatsiyasi odamning joyini emas, tarmoq bloki haqidagi taxminni beradi. Anonimlashtiruvchi proxy yoki VPN bo'lsa, foydalanuvchi joyi ko'rinmaydi."
  - q: "Indikator ro'yxatida domen muddati kecha tugagan. Bugungi ulanish shu domenga. Boyitish nima qilishi mantiqli?"
    options:
      - "Amaldagi moslik sifatida alert berish, chunki domen bir marta zararli deb topilgan"
      - "Joriy alert bermaslik, tarixiy moslikni esa alohida belgi bilan ko'rsatib, tergovga qoldirish"
      - "Indikatorni bazadan o'chirib, tarixiy qidiruvdan ham chiqarib tashlash"
      - "Domenni ishonchli ro'yxatga qo'shish, chunki muddat tugashi tozalikni bildiradi"
    answer: 1
    explain: "Indikator vaqt bilan eskiradi: domen boshqa egaga o'tishi mumkin. Muddati o'tgani avtomatik alert bermasin, ammo tergovda tarixiy moslik foydali."
  - q: "Boyitishni yozish paytida qilishning asosiy kamchiligi?"
    options:
      - "Eski yozuvlarga keyin tuzatilgan yoki yangi bilim o'zi tushmaydi"
      - "Har qidiruvda manba bazasiga qayta murojaat qilinadi va so'rovlar sekinlashadi"
      - "Hodisa vaqtidagi lease va aktiv holati yo'qoladi, faqat bugungisi ko'rinadi"
      - "Faqat geo maydonlarini qo'shsa bo'ladi, identity va indikatorni qo'shib bo'lmaydi"
    answer: 0
    explain: "Yozishda boyitish tez qidiradi va tarixiy holatni saqlaydi, lekin keyin tuzatilgan yoki yangi bilim eski yozuvlarda paydo bo'lmaydi: qayta ishlash kerak."
  - q: "Alert past muhimlikdagi ish stansiyasidan keldi. Foydalanuvchisi IT administratori. Qanday baholaysiz?"
    options:
      - "Past ustuvorlik: alert qaysi hostdan kelgan bo'lsa, shu hostning muhimligi hal qiladi"
      - "Yopiladi: administratorning g'alati ko'ringan amallari xizmat vazifasiga kiradi"
      - "Faqat akkaunt bo'yicha: admin ishlaganda host muhimligi ahamiyatini yo'qotadi"
      - "Host va akkaunt birga: imtiyozli akkaunt past muhimlikdagi hostda ham xavfni oshiradi"
    answer: 3
    explain: "Boyitish bir nechta o'qni beradi. Zararning yuqori chegarasini ko'pincha akkaunt huquqi belgilaydi."
  - q: "Boyitish bazasida host topilmadi. To'g'ri yozuv qanday?"
    options:
      - "Muhimlik `low` qo'yiladi, chunki muhim aktivlar ro'yxatdan tushib qolmaydi"
      - "Hodisa qoidalarga yuborilmaydi, chunki kontekstsiz alertni baholab bo'lmaydi"
      - "\"Noma'lum\" deb belgilab, ro'yxatda yo'q aktivning kimligini alohida tekshirib chiqish"
      - "Shu subnetdagi eng yaqin IP'li hostning muhimligi va egasi ko'chirib yoziladi"
    answer: 2
    explain: "Noma'lumni past deb yozish inventar bo'shlig'ini yashiradi. Ro'yxatda yo'q qurilmaning o'zi topilma."
task:
  title: "IP egasini vaqt bo'yicha aniqlash"
  prompt: |
    Sizga DHCP lease ro'yxati beriladi: `{ ip, host, start, end }` (Unix soniya, `start <= t < end`). Soatlar bir-biridan `skew` soniyagacha farq qilishi mumkin.

    `whoHad(leases, ip, t, skew)` funksiyasini yozing: `[t - skew, t + skew]` oralig'ida shu IP'ni ushlagan hostlar bo'yicha:

    - hech kim bo'lmasa `"nomalum"`;
    - aynan bitta host bo'lsa uning nomi;
    - ikki va undan ortiq turli host bo'lsa `"noaniq"`.

    `skew` 0 bo'lsa oddiy lease qidiruvi bo'ladi.
  lang: ts
  starter: |
    type Lease = { ip: string; host: string; start: number; end: number };

    function whoHad(leases: Lease[], ip: string, t: number, skew: number): string {
      // TODO: vaqtni va soat farqini hisobga oling
      const l = leases.filter((x) => x.ip === ip).pop();
      return l ? l.host : "nomalum";
    }

    const h = (s: string) => soc.time.parse(`2026-03-10T${s}:00Z`);
    const leases = [
      { ip: "10.20.30.50", host: "ws-101", start: h("04:00"), end: h("08:00") },
      { ip: "10.20.30.50", host: "ws-114", start: h("08:00"), end: h("12:00") },
    ];
    console.log(whoHad(leases, "10.20.30.50", h("07:59"), 120));
  solution: |
    type Lease = { ip: string; host: string; start: number; end: number };

    function whoHad(leases: Lease[], ip: string, t: number, skew: number): string {
      const hosts = new Set(leases.filter((l) => l.ip === ip && l.start <= t + skew && l.end > t - skew).map((l) => l.host));
      if (hosts.size === 0) return "nomalum";
      return hosts.size === 1 ? [...hosts][0] : "noaniq";
    }

    const h = (s: string) => soc.time.parse(`2026-03-10T${s}:00Z`);
    const leases = [
      { ip: "10.20.30.50", host: "ws-101", start: h("04:00"), end: h("08:00") },
      { ip: "10.20.30.50", host: "ws-114", start: h("08:00"), end: h("12:00") },
    ];
    console.log(whoHad(leases, "10.20.30.50", h("07:59"), 120));
  solutionNotes: |
    - Oraliqlar kesishuvi: lease `[start, end)`, noaniqlik oralig'i `[t - skew, t + skew]`.
    - `end > t - skew` qat'iy, chunki `end` lease'ga kirmaydi.
    - Bitta host ketma-ket ikki lease olsa, `Set` uni bitta deb sanaydi.
    - `noaniq` javob xato emas, dalil holati: boshqa manba (MAC, autentifikatsiya logi) bilan aniqlashtiriladi.
  checklist:
    - "lease vaqti hisobga olinadi"
    - "chegara atrofida soat farqi noaniqlik beradi"
    - "bir hostning ikki lease'i noaniq emas"
    - "boshqa IP'ning yozuvlari aralashmaydi"
---

## Muammo

Tungi alert: `10.20.30.50` dan yangi ro'yxatdan o'tgan domenga ulanish. Navbatchi tahlilchi aktivlar ro'yxatini ochadi, manzilga mos hostni topadi va egasiga qo'ng'iroq qiladi. Ertalab ma'lum bo'ladiki, hodisa vaqtida bu manzil butunlay boshqa noutbukda bo'lgan: Wi-Fi tarmog'ida manzil bir qurilmadan bo'shab, tez orada boshqasiga beriladi. Noto'g'ri odam tergov qilindi, haqiqiy qurilma esa tarmoqda qoldi.

Hodisaning o'zi qisqa: manzil, port, vaqt. Qaror uchun esa boshqa savollar kerak: bu qaysi host, qanchalik muhim, kimniki, foydalanuvchi qaysi bo'limda va qanday huquqqa ega, tashqi manzil qaysi tarmoqqa tegishli, domen oldin shubhali deb belgilanganmi. Shu kontekstni qo'shish **enrichment**.

## Asosiy g'oya

Boyitish hodisani o'zgartirmaydi, unga qo'shimcha maydonlar biriktiradi. To'rt asosiy manba bor:

| Manba | Qo'shadigan maydonlar | Kim yuritadi | Asosiy xato |
|---|---|---|---|
| Aktiv ro'yxati (CMDB) | host, rol, muhimlik, egasi | IT va platforma | eskirgan, to'liq emas |
| Identity katalogi | bo'lim, lavozim, admin, xizmat akkaunti | HR va IT | ketgan xodim faol qolgan |
| IP geolokatsiya va ASN | mamlakat, shahar, tarmoq egasi | tashqi baza | VPN, proxy, noto'g'ri blok |
| Tahdid ma'lumoti | indikator mosligi, manba, ishonch | CTI yoki feed | eskirgan yoki ortiqcha keng indikator |

ECS geo maydonlarini hodisaning tomoniga biriktiradi: `source.geo`, `destination.geo`, indikator geosi esa `threat.indicator.geo` ostida. Shu joylashuv "qaysi tomonning mamlakati" degan savolni aniq qiladi.

### Qaysi vaqtdagi holat

Eng muhim qoida: boyitish **hodisa vaqtidagi** holatni olishi kerak, so'rov vaqtidagisini emas. Manzil, xodimning bo'limi, hostning egasi va indikator ro'yxati o'zgaradi. Uch hafta oldingi hodisaga bugungi inventarni yopishtirsangiz, javob ko'pincha to'g'ri chiqadi va aynan shuning uchun xato payqalmaydi.

Dinamik manzil uchun dalil DHCP lease yozuvi: manzil, qurilma (MAC), boshlanish va tugash vaqti. VPN uchun sessiya yozuvi, cloud va Kubernetes'da esa pod va instance hayot davri shu vazifani bajaradi. Shuning uchun DHCP logini saqlash muddati tergov qilinadigan davrdan qisqa bo'lmasin.

## Chuqurroq: geo, indikator va boyitish joyi

### NAT, proxy va IP ortidagi odamlar

Bitta manzil ortida ko'p qurilma turishi mumkin. Ofis internetga bitta NAT manzili bilan chiqsa, tashqi xizmat logida yuz xodim bir `source.ip` bo'lib ko'rinadi. Load balancer yoki CDN ortidagi web serverda manba sifatida oraliq qurilma manzili tushadi, asl mijoz manzili esa sarlavhada keladi va unga faqat o'z proxy'ingiz qo'ygan bo'lsa ishonish mumkin (16-dars). Shuning uchun boyitish IP'ni odamga bog'lashdan oldin u qaysi turdagi manzil ekanini bilishi kerak: ofis chiqishi, VPN puli, server, mijoz. Ichki tarmoqlar va o'z tashqi manzillaringiz ro'yxati eng arzon va eng foydali boyitish manbalaridan biri.

Autentifikatsiya logi ko'pincha leasedan kuchliroq dalil: hodisa vaqtida shu manzildan kim kirgani yozilgan bo'lsa, qurilma va odam orasidagi bog'lanish aniqroq. Lekin lease qurilmani, login logi akkauntni ko'rsatadi. Akkaunt ishlatilgani shu odam klaviaturada o'tirganini isbotlamaydi.

### Akkaunt nomlarini birlashtirish

Identity boyitishi kalit mos kelgandagina ishlaydi. Bir xodim domenda `CORP\a.karimov`, pochtada to'liq manzil, cloud'da boshqa ARN, Git xizmatida taxallus bo'lib yoziladi. Ularni bitta shaxsga bog'laydigan jadval kerak, aks holda boyitish bo'sh qoladi va hech kim buni sezmaydi. Xizmat akkauntlariga alohida egasi yoziladi: `deploy` uchun "bo'lim" savoli emas, "kim javobgar va qayerdan kirishi kerak" savoli foydali.

### IP geolokatsiyasi nimani beradi

MaxMind o'z bilim bazasida cheklovlarni ochiq yozadi: mamlakat darajasida aniqlik 99.8 foiz deb baholanadi, AQSH manzillari uchun shahar darajasida (50 km radius ichida) 66 foiz. Boshqa mamlakatlarda ko'rsatkich boshqacha va alohida e'lon qilinadi. Geo ma'lumoti hech qachon muayyan xonadon, odam yoki ko'cha manzilini aniqlash uchun yetarli emas. VPN yoki anonimlashtiruvchi proxy ishlatilsa, foydalanuvchi joyi emas, proxy joyi chiqadi. Mobil tarmoqda manzil uzoq shahardagi chiqish nuqtasiga tegishli bo'lishi ham mumkin.

Demak geo alertda **bitta dalil**, hukm emas. "Boshqa mamlakatdan login" signali korporativ VPN, safardagi xodim va mobil operator tufayli ko'p yolg'on ishlaydi. ASN va tashkilot nomi ko'pincha foydaliroq: ofis provayderi, mobil operator va hosting markazi farqi mamlakatdan ko'ra aniqroq savol beradi (65-darsda impossible travel).

### Tahdid indikatorlari

Indikator (domen, IP) moslik belgisi beradi. Har indikatorda kamida manba, qachondan va qachongacha amalda ekani va ishonch darajasi bo'lsin. Eskirgan indikator shovqin manbai: IP boshqa mijozga o'tadi, domen qayta ro'yxatdan o'tadi. Keng tarqalgan cloud yoki CDN manzili indikator bo'lsa, minglab yolg'on moslik beradi. Indikatorlar bilan ishlash 73-77 darslarda.

Moslikning yo'qligi ham xulosa emas: ro'yxatda yo'q domen xavfsiz degani emas.

### Yozishda yoki so'rovda

| | Yozishda boyitish | So'rovda boyitish |
|---|---|---|
| Kontekst vaqti | hodisa vaqtiga yaqin holat singadi | hozirgi holat olinadi, tarix alohida kerak |
| Qidiruv | tez | har safar qo'shimcha ish |
| Yangi indikator | eski yozuvga tushmaydi | eski hodisalarda ham topiladi |
| Manba xatosi | qayta ishlash kerak | manbani tuzatish yetadi |

Elasticsearch'da yozishdagi boyitish `enrich` processor bilan qilinadi: **enrich policy** manba indeksdan faqat o'qiladigan alohida enrich index quradi. Manba ma'lumoti o'zgarsa, policy qayta bajarilishi shart, aks holda pipeline eski nusxa bilan ishlaydi, allaqachon yozilgan hujjatlar esa o'z-o'zidan yangilanmaydi. "CMDB yangilandi" degani "SIEM yangi egani biladi" degani emas.

Amalda ikkalasi birga ishlatiladi: o'zgarmas yoki hodisa vaqtiga bog'liq kontekst (lease, host egasi) yozishda, yangi indikatorlar bo'yicha orqaga qarab qidiruv (retro hunt) so'rovda.

```mermaid
flowchart LR
  E["Hodisa: IP, vaqt, akkaunt"] --> L["Lease: vaqtdagi host"]
  L --> A["Aktiv: muhimlik, egasi"]
  E --> U["Identity: bo'lim, huquq"]
  E --> G["Geo va ASN"]
  E --> T["Indikator: amal muddati ichida"]
  A --> R["Boyitilgan alert"]
  U --> R
  G --> R
  T --> R
```

### Boyitishdan ustuvorlikka

Kontekst o'z-o'zidan qaror emas, uni qoidaga aylantirish kerak. Sodda va tushuntiriladigan qoida ko'pincha murakkab balldan yaxshiroq: aktiv `critical` yoki akkaunt admin bo'lsa, ustuvorlik bir pog'ona ko'tariladi; indikator amal muddatida mos kelsa, yana bir pog'ona; manzil o'z VPN pulidan bo'lsa, pasaytirmasdan izoh qo'shiladi. Pasaytirish qoidalari xavfliroq, chunki ular jim ishlaydi: "test server bo'lgani uchun past" degan shart o'sha serverdan ichkariga yo'l ochilganini yashiradi. Har pasaytirishga egasi va qayta ko'rish sanasi yozilsin (36-dars).

Alert kartasida boyitishning manbasi ham ko'rinsin: "egasi: IT (CMDB, 9-mart holati)". Tahlilchi qaysi faktga qanchalik ishonishni shunda biladi, xato topilsa esa qaysi manbani tuzatish aniq bo'ladi.

## Misol: Avtopark alertlariga kontekst

> **Ta'lim maqsadida.** Password spraying va phishingdan keyingi ulanish izlari hamda xodim konteksti bu yerda faqat sintetik log sifatida berilgan. Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin; xodim ma'lumotini faqat vakolat va zarur hajm doirasida boyiting (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

`soc.siem.enrich` har hodisaga `enrich` obyektini qo'shadi: host, muhimlik, egasi, xodim bo'limi va huquqi, tashqi manzil geosi. Geo bazasi o'quv jadvali: hujjatlar uchun ajratilgan manzillarga o'ylab topilgan mamlakat biriktirilgan, haqiqiy geolokatsiya emas.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray", "phishing-endpoint"] });
const rich = soc.siem.enrich(day.events);
soc.siem.print(soc.q(rich, "source=idp result=failure | stats count, dc(user) as users by src, enrich.org, enrich.country | sort -count | head 4"));
const login = soc.q(rich, "source=idp user=m.ergasheva result=success src=203.0.113.*")[0] as { enrich: Record<string, unknown> };
console.log("kirgan:", login.enrich.title, "|", login.enrich.dept, "| admin:", login.enrich.admin);
const conn = soc.q(rich, "source=proxy category=newly-registered")[0] as { host: string; enrich: Record<string, unknown> };
console.log("proxy:", conn.host, "|", conn.enrich.asset_role, "| muhimlik:", conn.enrich.criticality, "| egasi:", conn.enrich.owner, "| org:", conn.enrich.org);
```

```text
 src          | enrich.org         | enrich.country | count | users
--------------+--------------------+----------------+-------+-------
 203.0.113.11 | Hosting A (namuna) | NL             | 26    | 22
 203.0.113.13 | Hosting A (namuna) | NL             | 22    | 19
 203.0.113.12 | Hosting A (namuna) | NL             | 12    | 9
 198.51.100.2 | Avtopark MChJ      | UZ             | 4     | 4
kirgan: Dispetcher | operatsiyalar | admin: false
proxy: ws-117 | Backend dasturchi ish stansiyasi | muhimlik: low | egasi: IT | org: Hosting A (namuna)
```

Birinchi jadvalda uch tashqi manzil bitta hosting tarmog'idan, to'rtinchisi esa ofisning o'z manzili: xodimlarning parol xatolari. Geo va tashkilot nomi ularni bir qarashda ajratadi. Lekin bu "ofisdan kelgan hamma narsa toza" degani emas, ofis ichidagi buzilgan qurilma ham shu manzildan chiqadi.

Kirish bo'lgan akkaunt dispetcherniki, admin emas. Proxy ulanishi `ws-117` dan, dasturchi noutbuki. Model muhimligi `low`, lekin dasturchi noutbukida manba kod va kalitlar bo'lishi mumkin: aktiv ro'yxatidagi muhimlik bosh yo'naltiruvchi, tahlilchi fikrining o'rnini bosmaydi.

### Bir IP, ikki noutbuk

Endi lease. Bitta manzil ertalab bir noutbukda, keyin boshqasida. Uchta ulanish: ikkalasi aniq oraliqda, bittasi chegarada.

```soc run
const h = (s: string) => soc.time.parse(`2026-03-10T${s}:00Z`);
const leases = [
  { ip: "10.20.30.50", host: "ws-101", start: h("04:00"), end: h("08:00") },
  { ip: "10.20.30.50", host: "ws-114", start: h("08:00"), end: h("12:00") },
];
const flows = ["05:10", "08:00", "11:30"].map((s, i) => ({ id: `f${i}`, t: h(s), time: s, source: "flow" as const, src: "10.20.30.50", data: {} }));
for (const e of soc.siem.enrich(flows, { leases })) console.log(e.time, "->", e.enrich.host, "| egasi:", e.enrich.owner);
const latest = leases[leases.length - 1].host;
console.log(`"hozirgi egasi" usuli uchala hodisani ham ${latest} ga yozadi`);
```

```text
05:10 -> ws-101 | egasi: operatsiyalar
08:00 -> ws-114 | egasi: sotuv
11:30 -> ws-114 | egasi: sotuv
"hozirgi egasi" usuli uchala hodisani ham ws-114 ga yozadi
```

`08:00` hodisasi yangi lease'ga tushdi, chunki model oraliqni `start <= t < end` deb oladi. Real DHCP serveri, manba soati va flow yozuvchi soati bir necha soniya farq qilsa, chegaradagi hodisa ikkala qurilmadan biriga tegishli bo'lishi mumkin. Mashqda shu noaniqlikni ochiq qaytaramiz.

### Indikator muddati

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint"] });
const at = soc.time.parse("2026-03-10T00:00:00Z");
const ti = (validUntil?: number) => [{ type: "domain" as const, value: "avtopark-hujjat.test", source: "ichki-cti", validUntil }];
for (const [name, list] of [["muddatsiz", ti()], ["muddati o'tgan", ti(at)]] as const) {
  const hits = soc.q(soc.siem.enrich(day.events, { ti: list }), "enrich.ti=* | stats count by source");
  console.log(name + ":", hits.map((r) => `${r.source}=${r.count}`).join(", ") || "moslik yo'q");
}
```

```text
muddatsiz: dns=1, mail=4, proxy=1
muddati o'tgan: moslik yo'q
```

Muddat berilmagan indikator mos keladigan hodisalarni topadi. Muddati hodisalardan oldin tugagan bo'lsa, amaldagi moslik yo'q. Haqiqiy feed'da muddatni ko'pincha ta'minotchi beradi, bermasa o'zingiz qayta ko'rib chiqish sanasini belgilang.

Natijadagi manbalarga e'tibor bering: bitta indikator DNS so'rovi, proxy ulanishi va pochta xabarlarida moslik berdi. Tahlilchi bu yerdan uch savol chiqaradi: xat kimlarga yetib borgan, ulardan kim domenni so'ragan, kim haqiqatan ulangan. Har savol keyingi qadamni boshqacha belgilaydi, lekin hech biri yakka o'zi qurilma buzilganini isbotlamaydi. Alertga shu uch ro'yxatni biriktirish boyitishning eng foydali shakllaridan biri: u bitta moslikni qamrov savoliga aylantiradi (85-darsda scoping).

### Mashq: manzil egasi va noaniqlik

```soc run
type Lease = { ip: string; host: string; start: number; end: number };

function whoHad(leases: Lease[], ip: string, t: number, skew: number): string {
  // TODO: vaqtni va soat farqini hisobga oling
  const l = leases.filter((x) => x.ip === ip).pop();
  return l ? l.host : "nomalum";
}

const h = (s: string) => soc.time.parse(`2026-03-10T${s}:00Z`);
const leases = [
  { ip: "10.20.30.50", host: "ws-101", start: h("04:00"), end: h("08:00") },
  { ip: "10.20.30.50", host: "ws-114", start: h("08:00"), end: h("12:00") },
];
console.log(whoHad(leases, "10.20.30.50", h("07:59"), 120));
```

```soc test
const at = (s: string) => soc.time.parse(`2026-03-10T${s}:00Z`);
const list = [
  { ip: "10.20.30.50", host: "ws-101", start: at("04:00"), end: at("08:00") },
  { ip: "10.20.30.50", host: "ws-114", start: at("08:00"), end: at("12:00") },
  { ip: "10.20.30.60", host: "ws-120", start: at("04:00"), end: at("05:00") },
  { ip: "10.20.30.60", host: "ws-120", start: at("05:00"), end: at("06:00") },
];
check("aniq oraliqdagi egasi", () => whoHad(list, "10.20.30.50", at("05:10"), 60) === "ws-101" && whoHad(list, "10.20.30.50", at("11:30"), 60) === "ws-114");
check("chegarada soat farqi noaniq qiladi", () => whoHad(list, "10.20.30.50", at("07:59"), 120) === "noaniq");
check("soat farqi nol bo'lsa lease qoidasi", () => whoHad(list, "10.20.30.50", at("08:00"), 0) === "ws-114");
check("lease tashqarisida nomalum", () => whoHad(list, "10.20.30.50", at("13:00"), 60) === "nomalum" && whoHad(list, "10.20.30.99", at("05:00"), 60) === "nomalum");
check("bir hostning ikki lease'i noaniq emas", () => whoHad(list, "10.20.30.60", at("05:00"), 120) === "ws-120");
```

## Qachon qo'llamaslik kerak

**Eskirgan manbadan boyitmang.** Yangilanmagan aktiv ro'yxati yo'q ma'lumotdan xavfliroq: tahlilchi unga ishonadi. Har manbaning oxirgi yangilanish vaqtini ko'rsating.

**Hammaning shaxsiy ma'lumotini biriktirmang.** Telefon, uy manzili, ish haqi aniqlash uchun kerak emas. Boyitish shaxsga doir ma'lumotni ko'paytiradi, shuning uchun maqsad, kirish va saqlash muddati belgilanadi (2-dars).

**Geo bo'yicha avtomatik bloklamang.** Noto'g'ri blok safardagi xodim va VPN foydalanuvchisini yopib qo'yadi. Geo ustuvorlikni ko'taradi, qarorni yakka o'zi qilmaydi.

**Har hodisaga tashqi API chaqirmang.** Katta oqimda bu kechikish, limit va ma'lumot chiqib ketishi (tashqi xizmatga IP va domenlaringizni yuborish) demak. Mahalliy baza va kesh ishlating.

**Boyitishni sinamasdan ishonmang.** Kalit nomi o'zgarsa (masalan, host nomiga domen qo'shimchasi qo'shilsa), qidiruv xato bermaydi, shunchaki hech narsa topmaydi. Ma'lum host va akkauntdan iborat nazorat hodisasini muntazam o'tkazib, kutilgan kontekst qaytayotganini tekshirib turing.

**Moslik hukm emas.** Indikator tushishi tekshiruvni boshlaydi.

## Amalda nima qilish kerak

- DHCP, VPN va NAT yozuvlarini SIEM'ga kiriting va tergov davrini qamraydigan muddat saqlang.
- Aktiv va xodim ma'lumoti uchun egasi va yangilanish tartibini belgilang; "noma'lum host" ro'yxatini haftada ko'rib chiqing (4-dars).
- Indikatorga manba, amal muddati va ishonchni majburiy qiling.
- Boyitish maydonlari bo'sh qolgan hodisalar ulushini o'lchang.
- Alertda kontekstni qaysi vaqtga oid ekanini yozing: "hodisa vaqtidagi egasi".

## Xulosa

- Enrichment hodisaga aktiv, identity, geo va indikator kontekstini qo'shadi va ustuvorlik qaroriga asos bo'ladi.
- Kontekst hodisa vaqtidagi holatdan olinadi; dinamik manzil uchun lease dalili kerak.
- IP geolokatsiyasi mamlakat darajasida ishonchliroq, shahar va odam darajasida emas.
- Indikatorlarda amal muddati va manba bo'lsin; moslik yo'qligi xavfsizlik isboti emas.
- Yozishda boyitish tarixni saqlaydi, so'rovda boyitish yangi bilimni eski hodisaga qo'llaydi.
- Keyingi dars: boyitilgan hodisalardan savolga javob beradigan so'rov yozish.
