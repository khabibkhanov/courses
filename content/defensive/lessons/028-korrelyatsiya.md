---
n: 28
slug: korrelyatsiya
title: "Korrelyatsiya: turli manbalardagi hodisalarni bitta hikoyaga bog'lash"
summary: "Alohida manbalardagi yozuvlarni umumiy kalit va vaqt bo'yicha ulash: akkaunt, host, IP, session va process identifikatorlari; join va ketma-ketlik; NAT, DHCP va soat farqi beradigan yolg'on bog'lanishlar. Laboratoriyada bir xil ma'lumotdan kalit tanloviga qarab yolg'on va haqiqiy hikoya chiqadi, phishing izi xatdan process'gacha yig'iladi."
duration: 50
sources:
  - id: sigma-correlation
    note: "temporal va temporal_ordered turlari, group-by majburiyligi, turli maydon nomlari uchun aliases"
  - id: ecs
    note: "related.ip, related.user, related.hosts - pivot maydonlari; network.community_id - flow'ni manbalararo bog'lash"
  - id: nist-800-92
    note: "3.2: event correlation ta'rifi va qoida asosidagi korrelyatsiya; 2.3.1: soat noaniqligi hodisalar tartibini buzishi"
  - id: mitre-11-strategies
    note: "Ma'lumot manbalarini tanlash va birlashtirish SOC strategiyasining bir qismi (7-strategiya)"
quiz:
  - q: "Ofis internetga bitta NAT manzili bilan chiqadi. Qoida \"shu `src` dan xato login, keyin muvaffaqiyatli login\" ni `src` bo'yicha bog'laydi. Eng katta xavf nima?"
    options:
      - "Qoida umuman ishlamaydi, chunki NAT ortidagi hodisalarda `src` maydoni yozilmaydi"
      - "Aloqasiz xodimlarning xato urinishi va muvaffaqiyatli kirishi bitta hikoyaga ulanib qoladi"
      - "Bitta xodimning xatosi va kirishi turli `src` ga tushib, hech qachon ulanmaydi"
      - "NAT ulanishlarni birlashtirgani uchun muvaffaqiyatli kirishlar logga tushmaydi"
    answer: 1
    explain: "NAT ortidagi yuzlab odam bitta manzilda ko'rinadi. Umumiy kalit odamni emas, chiqish nuqtasini bildiradi. Bunday manzil uchun kalitga akkaunt yoki qurilma qo'shiladi."
  - q: "Spraying'da hujumchi xato urinishlarni bir manzildan, muvaffaqiyatli kirishni ham shu manzildan qilgan. Qoida faqat `user` bo'yicha bog'lasa nima yo'qolishi mumkin?"
    options:
      - "Hech narsa: akkaunt eng aniq kalit, u manba haqidagi savolga ham javob beradi"
      - "Hodisalarning vaqt tartibi, chunki `user` bo'yicha guruhlash vaqtni aralashtiradi"
      - "Manbaning ko'p akkauntga urinayotgani: har bir akkaunt ichida esa xato juda kam ko'rinadi"
      - "Muvaffaqiyatli kirishning o'zi, chunki u boshqa akkauntlar guruhiga tushib qoladi"
    answer: 2
    explain: "Kalit savolga bog'liq. \"Bu akkauntga nima bo'ldi\" uchun `user`, \"bu manba nima qilyapti\" uchun `src` kerak. Spraying manba kesimida ko'rinadi."
  - q: "Proxy yozuvidan keyin 600 soniyada o'sha hostda PowerShell ishga tushgan. Bu nimani isbotlaydi?"
    options:
      - "Saytdan kelgan kod PowerShell'ni ishga tushirganini, chunki host ham, vaqt ham mos"
      - "Kompyuter buzilganini, chunki tarmoq ulanishidan keyin skript muhiti ochilgan"
      - "Hech narsani: proxy va process loglari turli manba bo'lgani uchun solishtirilmaydi"
      - "Vaqt va host yaqinligini: sababni isbotlashga yana dalil kerak"
    answer: 3
    explain: "Join yaqinlikni topadi, sababni emas. Ota process, buyruq satri, fayl yaratish yozuvi kabi to'g'ridan-to'g'ri bog'lanish dalili hikoyani kuchaytiradi."
  - q: "Ikki manba bir hodisani yozgan, lekin biri soati 2 daqiqa oldinda. \"A dan keyin B\" deb yozilgan qoida nima qiladi?"
    options:
      - "Tartibni teskari ko'rib, haqiqiy zanjirni o'tkazib yuborishi mumkin"
      - "To'g'ri ishlayveradi, chunki SIEM hodisalarni har doim yetib kelish tartibida solishtiradi"
      - "Zanjirni ikki marta topadi: bir marta to'g'ri va yana bir marta teskari tartibda"
      - "Ikki manba orasidagi farqni korrelyatsiya dvigateli kalit bo'yicha o'zi tuzatadi"
    answer: 0
    explain: "Tartibli korrelyatsiya soatlarga ishonadi. NTP yo'q bo'lsa, qoidada kichik orqaga ruxsat (bu yerda kamida farq qadar: `dt >= -120`) yoki tartibsiz temporal tur ishlatiladi, sababi yozib qo'yiladi."
  - q: "Dinamik manzilli Wi-Fi'da flow `10.20.30.50` dan, process yozuvi esa host nomi bilan keladi. Ularni qanday bog'lash kerak?"
    options:
      - "IP'ni hozirgi DNS nomi orqali hostga aylantirib, so'ng host bo'yicha ulash"
      - "Hodisa vaqtidagi DHCP lease bilan hostni topib, host va vaqt bo'yicha"
      - "Flow va process yozuvlarini kalitsiz, faqat vaqt yaqinligiga qarab ulash"
      - "Shu IP eng uzoq vaqt berilgan hostni tanlab, barcha flow'larni o'shanga ulash"
    answer: 1
    explain: "IP vaqtga bog'liq kalit. Lease uni o'sha paytdagi hostga aylantiradi (25-dars). Hozirgi nom o'tmishdagi egani ko'rsatmaydi."
  - q: "Bitta pochta sessiyasi (`sessionId`) Toshkentdagi xodimning akkauntida boshqa mamlakatdan qoida yaratdi. `sessionId` bo'yicha bog'lashning afzalligi nima?"
    options:
      - "Akkauntning barcha sessiyalaridagi amallarni bitta identifikator ostida ko'rsatadi"
      - "Sessiyani ochgan qurilma va odamning aniq geografik joyini isbotlab beradi"
      - "Boshqa ilovalarda mustaqil ochilgan sessiyalardagi amallarni ham o'zi bog'laydi"
      - "Shu sessiyadagi amallarni IP yoki nom o'zgarsa ham bir guruhga yig'adi"
    answer: 3
    explain: "Session identifikatori ilova bergan aniq kalit: qamrovni bir so'rovda ko'rsatadi. Lekin hujumchi bir nechta sessiya ochgan bo'lishi mumkin, shuning uchun akkaunt bo'yicha ham qidiriladi."
task:
  title: "Tarmoq hodisasini process bilan bog'lash"
  prompt: |
    `link(net, procs, leases, within)` funksiyasini yozing. `net` hodisalari `{ id, t, ip }` (hostni bilmaydi), `procs` - `{ id, t, host }`, `leases` - `{ ip, host, start, end }` (`start <= t < end`).

    Har tarmoq hodisasi uchun uning **o'sha paytdagi** hostini lease'dan toping va shu hostda `0 <= proc.t - net.t <= within` bo'lgan process'larni bog'lang. Natija: `[netId, procId]` juftliklari ro'yxati, `net` tartibida, keyin `proc.t` tartibida. Lease topilmasa juftlik yo'q.
  lang: ts
  starter: |
    type Net = { id: string; t: number; ip: string };
    type Proc = { id: string; t: number; host: string };
    type Lease = { ip: string; host: string; start: number; end: number };

    function link(net: Net[], procs: Proc[], leases: Lease[], within: number): [string, string][] {
      // TODO: host nomini lease'dan oling, vaqt yo'nalishini hisobga oling
      return net.flatMap((n) => procs.filter((p) => Math.abs(p.t - n.t) <= within).map((p) => [n.id, p.id] as [string, string]));
    }

    console.log(link([{ id: "n1", t: 100, ip: "10.20.30.50" }], [{ id: "p1", t: 130, host: "ws-101" }], [{ ip: "10.20.30.50", host: "ws-101", start: 0, end: 1000 }], 60));
  solution: |
    type Net = { id: string; t: number; ip: string };
    type Proc = { id: string; t: number; host: string };
    type Lease = { ip: string; host: string; start: number; end: number };

    function link(net: Net[], procs: Proc[], leases: Lease[], within: number): [string, string][] {
      const out: [string, string][] = [];
      for (const n of net) {
        const lease = leases.find((l) => l.ip === n.ip && l.start <= n.t && n.t < l.end);
        if (!lease) continue;
        const near = procs.filter((p) => p.host === lease.host && p.t >= n.t && p.t - n.t <= within).sort((a, b) => a.t - b.t);
        for (const p of near) out.push([n.id, p.id]);
      }
      return out;
    }

    console.log(link([{ id: "n1", t: 100, ip: "10.20.30.50" }], [{ id: "p1", t: 130, host: "ws-101" }], [{ ip: "10.20.30.50", host: "ws-101", start: 0, end: 1000 }], 60));
  solutionNotes: |
    - Avval IP vaqtga bog'liq kalit sifatida hostga aylantiriladi, keyin host va vaqt bo'yicha ulanadi.
    - Vaqt yo'nalishi muhim: ulanishdan oldin ishga tushgan process uning natijasi bo'la olmaydi.
    - Real tizimda soat farqi uchun kichik manfiy ruxsat qo'shiladi va u qoidada yozib qo'yiladi.
    - Lease topilmasa taxmin qilinmaydi; bunday hodisalar alohida "bog'lanmagan" ro'yxatga tushishi kerak.
  checklist:
    - "host lease'dan, hodisa vaqtiga qarab olinadi"
    - "boshqa hostdagi process bog'lanmaydi"
    - "ulanishdan oldingi process bog'lanmaydi"
    - "within dan keyingi process bog'lanmaydi"
    - "lease topilmasa natija bo'sh"
---

## Muammo

Navbatda to'rtta alohida signal turibdi: pochta filtri "shubhali havola" deb xat belgilagan, DNS logida notanish domen, proxy'da shu domenga ulanish, ish stansiyasida yashirin PowerShell. To'rt tahlilchi to'rt tiketni ochadi va har biri o'zinikini "yakka holat, past" deb yopadi. Aslida bu bitta voqeaning to'rt qadami.

Teskari xato ham bor. Qoida xato login bilan muvaffaqiyatli loginni bitta IP bo'yicha ulaydi va "hisob buzildi" deb tunda telefon qiladi. IP ofisning chiqish manzili bo'lib chiqadi: bir xodim parolni xato terdi, boshqasi kirdi.

Korrelyatsiya ikkala xatoni ham boshqaradi: nimani nimaga bog'lash mumkin va qaysi bog'lanish dalil emas.

## Asosiy g'oya

NIST SP 800-92 event correlation'ni ikki yoki undan ortiq log yozuvi orasidagi bog'lanishni topish deb ta'riflaydi; eng ko'p uchraydigani qoida asosidagi korrelyatsiya: vaqt, IP, hodisa turi kabi qiymatlar bo'yicha yozuvlarni solishtirish. Amalda har korrelyatsiya uch qarordan iborat:

1. **Kalit:** hodisalarni nima birlashtiradi (akkaunt, host, IP, session).
2. **Vaqt:** qancha oraliqda va qaysi tartibda (27-darsdagi oynalar).
3. **Shart:** nimadan keyin nima yoki nechta turli tur.

Sigma correlation'da bu `group-by`, `timespan` va `type` bilan yoziladi. `temporal` turli qoidalar hodisalari berilgan vaqt ichida ixtiyoriy tartibda bo'lishini, `temporal_ordered` esa ko'rsatilgan tartibda bo'lishini talab qiladi (33-dars). Maydon nomlari manbalarda farq qilsa, spetsifikatsiya `aliases` beradi: masalan bir qoidadagi `source.ip` va boshqasidagi `destination.ip` bitta nom ostida guruhlanadi. Normalizatsiya (24-dars) bu ehtiyojni kamaytiradi, lekin yo'qotmaydi.

### Kalitlar va ularning ishonchliligi

| Kalit | Qayerdan | Kuchli tomoni | Tuzog'i |
|---|---|---|---|
| `ProcessGuid`, `LogonId` | Sysmon, Windows | bitta mashinada aniq bog'lanish | boshqa hostga o'tmaydi |
| `sessionId` | IdP, ilova | bir sessiyaning barcha amallari | har ilova o'zinikini beradi |
| akkaunt | identity, OS | manbalararo umumiy | bir odam, ko'p nom shakli; umumiy akkaunt |
| host | endpoint, inventar | process va fayl izlari | nom shakllari, qayta o'rnatish |
| IP | tarmoq loglari | deyarli hamma joyda bor | NAT, DHCP, proxy, VPN |
| flow 5 kortej yoki `community_id` | flow, IDS, firewall | bitta ulanishni turli sensorda topadi | NAT'dan o'tganda qiymat o'zgaradi |
| hash, domen, URL | endpoint, proxy, pochta | artefaktni kuzatadi | umumiy CDN, qayta ishlatiladigan fayl |

ECS'da `related.ip`, `related.user`, `related.hosts` maydonlari bor: hodisadagi barcha manzil yoki nomlar bitta massivga yig'iladi va pivot bitta so'rov bilan bo'ladi. `network.community_id` esa manba va manzil IP, port va protokoldan hisoblanadigan, vositaga bog'liq bo'lmagan flow identifikatori.

### Bir xil narsaning har xil nomi

Kalit faqat mavjud bo'lishi emas, ikkala tomonda bir xil yozilishi ham kerak. Bir manbada akkaunt `CORP\a.karimov`, ikkinchisida `a.karimov@corp.avtopark.test`, uchinchisida `A.Karimov`. Host bir joyda qisqa nom (`fs01`), boshqasida to'liq domen nomi, flow'da esa faqat manzil. Bunday farq korrelyatsiyani xatosiz bo'sh natijaga aylantiradi: qoida ishlaydi, alert chiqmaydi.

Shuning uchun ulashdan oldin kalit normallashtiriladi: kichik harfga keltirish, domen qismini ajratish, host nomini inventardagi yagona nomga aylantirish (24 va 25-darslar). Normallashtirishda ortiqcha birlashtirib yuborishdan ham saqlaning: lokal `admin` akkaunti har mashinada alohida shaxs, uni nom bo'yicha ulasangiz, yuz serverdagi turli odamlar bitta "hujumchi" bo'lib qoladi. Bunday akkaunt uchun kalit `host + user` juftligi.

### Pivot: qo'lda korrelyatsiya

Har bog'lanish qoida bo'lishi shart emas. Tergovda tahlilchi bitta qiymatdan boshlaydi va navbatma-navbat kengaytiradi: domendan uni so'ragan hostlarga, hostdan o'sha vaqtdagi process'larga, process'dan uning tarmoq ulanishlariga, ulanish manzilidan boshqa hostlarga. Bu pivot. Har qadamda ikki narsa yoziladi: qaysi kalit bilan o'tildi va qaysi vaqt oralig'ida qidirildi. Aks holda ikkinchi tahlilchi natijani takrorlay olmaydi. Takrorlanadigan va ishonchli pivot keyinchalik qoidaga aylanadi (81-dars).

Pivotni to'xtatish mezoni ham kerak. Keng tarqalgan qiymat (korporativ yangilanish serveri, CDN manzili) bo'yicha davom etsangiz, butun tashkilot "aloqador" bo'lib chiqadi. Qiymat juda ko'p obyektda uchrasa, u ajratuvchi kuchga ega emas.

## Chuqurroq: join, ketma-ketlik va yolg'on bog'lanish

### Join va uning portlashi

Join ikki ro'yxatning har mos juftligini beradi. Kalit keng bo'lsa (masalan ofis NAT), juftliklar soni ko'paytma bo'lib o'sadi: 100 xato va 1000 kirish 100 000 juftlikka aylanishi mumkin. Shuning uchun join'ga har doim vaqt chegarasi (`within`) va iloji bo'lsa yo'nalish (`after`) qo'yiladi, avval esa ikkala tomon filtrlanadi. Laboratoriya kutubxonasi 100 000 juftlikdan oshsa xato beradi.

### Ketma-ketlik

Ketma-ketlik qoidasi join'dan qat'iyroq: bir kalitda qadamlar tartib bilan va umumiy vaqt ichida bo'lishi kerak. "20 ta xato, keyin muvaffaqiyat" shunday yoziladi. U kam yolg'on beradi, lekin qadamlardan biri yo'qolsa (log kechikdi, manba jim) butun qoida jim qoladi. Shu sababli kritik zanjirda har qadamning alohida, past ustuvorlikli signali ham qoladi (38-dars).

```mermaid
flowchart LR
  A["Xat: havola domeni"] -->|"domen"| B["DNS: so'rov"]
  B -->|"IP + lease"| C["Host"]
  A -->|"domen"| D["Proxy: ulanish"]
  D -->|"host + vaqt"| E["Process: PowerShell"]
  E -->|"process identifikatori"| F["Registry: Run kaliti"]
```

### Yolg'on bog'lanish manbalari

- **NAT va proxy.** Bitta manzil ko'p odam. Ofis, VPN puli va o'z proxy'ingiz manzillari ro'yxati bo'lsin va ular IP kaliti sifatida yakka ishlatilmasin.
- **DHCP.** Manzil vaqt o'tishi bilan boshqa qurilmaga o'tadi; lease bo'lmasa, ikki hodisa bir manzilda turishi hech narsani bildirmaydi (25-dars).
- **Soat farqi.** NIST 800-92 noto'g'ri soat manbalararo tahlilda tartibni buzishini misol bilan ko'rsatadi. NTP holatini tekshiring (10-dars).
- **Umumiy akkaunt.** `svc_backup` yoki jamoa akkaunti bo'yicha bog'lash turli jarayonlarni aralashtiradi.
- **Tasodifiy yaqinlik.** Zich logda har qanday ikki hodisa 10 daqiqa ichida topiladi. Kamdan-kam kalit va sabab mexanizmi bo'lmagan juftlikni dalil demang.

### Dalil kuchini ajratish

Hikoyadagi har bog'lanish yonida asosini yozing: **aniq** (bir xil `ProcessGuid`, `sessionId`), **ehtimoliy** (host va vaqt), **zaif** (faqat IP yoki faqat vaqt). Tahlilchi va incident rahbari qaysi qadamni yana tekshirish kerakligini shundan ko'radi (8-dars, gipoteza va dalil).

MITRE'ning 11 strategiyasida to'g'ri ma'lumotni tanlash alohida strategiya. Korrelyatsiya uchun buning ma'nosi amaliy: kalit yozilmaydigan manbani keyin hech qanday qoida ulay olmaydi.

## Misol: kalit hikoyani o'zgartiradi

> **Ta'lim maqsadida.** Password spraying va phishing izlari bu yerda faqat himoyachi ko'radigan sintetik log; bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Xodim faoliyatini bog'lashni faqat vakolat va zarur hajm doirasida qiling (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

### Bir xil ma'lumot, ikki kalit

Spraying ssenariysida identity logini ikki xil kalit bilan "xato, xato, keyin muvaffaqiyat" ketma-ketligiga solamiz. Alohida, ofis manzilidagi join ham ko'rsatiladi.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const idp = day.of("idp");
for (const by of ["user", "src"] as const) {
  const found = soc.siem.sequence(idp, { by, within: 7200, steps: [{ where: "result=failure", count: 2 }, "result=success"] });
  console.log(`kalit=${by}: ${found.length} zanjir`);
  for (const m of found) console.log(`  ${m.key}: kirdi ${m.events.at(-1)!.user} (${m.events.at(-1)!.src}), hamma qadami hujumga tegishli: ${m.events.every((e) => day.malicious(e))}`);
}
const fail = soc.q(idp, "result=failure src=198.51.100.2") as typeof idp;
const ok = soc.q(idp, "result=success src=198.51.100.2") as typeof idp;
const pairs = soc.siem.join(fail, ok, { on: "src", within: 3600 });
console.log(`ofis NAT: ${fail.length} xato, ${ok.length} kirish, ${pairs.length} juftlik, bir xil odam ${pairs.filter((p) => p.left.user === p.right.user).length} ta`);
```

```text
kalit=user: 3 zanjir
  m.ergasheva: kirdi m.ergasheva (198.51.100.2), hamma qadami hujumga tegishli: false
  l.jalolova: kirdi l.jalolova (198.51.100.2), hamma qadami hujumga tegishli: false
  n.fayzullayeva: kirdi n.fayzullayeva (198.51.100.2), hamma qadami hujumga tegishli: false
kalit=src: 1 zanjir
  203.0.113.11: kirdi m.ergasheva (203.0.113.11), hamma qadami hujumga tegishli: true
ofis NAT: 4 xato, 30 kirish, 5 juftlik, bir xil odam 0 ta
```

`user` kaliti uchta zanjir berdi va hech biri sof emas: hujumchi manzilidan kelgan xatolar xodimning ofisdan o'z muvaffaqiyatli kirishi bilan ulandi. Bu "akkaunt buzildi" degani emas. `src` kaliti bitta zanjir berdi: manbadan ikki xato va o'sha manbadan `m.ergasheva` ga kirish, barcha qadamlar ssenariyga tegishli. Ofis NAT'idagi join esa beshta juftlik yasadi va hammasi turli odamlar orasida. Kalit to'g'ri tanlanmasa, qoida o'z hikoyasini o'ylab topadi.

### Phishing zanjiri

Endi bir nechta manbani domen, host va vaqt bilan ulaymiz. Har qadamda bog'lanish asosi yoziladi.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint"] });
const domain = "avtopark-hujjat.test";
const at = (t: number) => soc.time.local(t).slice(11, 19);
const mail = day.of("mail").filter((e) => String(e.data.urls).includes(domain));
console.log(`xat: ${mail.length} qabul qiluvchi: ${mail.map((e) => e.user).join(", ")} [asos: havoladagi domen]`);
for (const e of soc.q(day.events, `source=dns query=${domain}`) as typeof day.events) console.log(`${at(e.t)} dns ${e.src} -> ${soc.asset(e.src!)?.name} [asos: domen, IP egasi]`);
const proxy = soc.q(day.events, `source=proxy data.host=${domain}`) as typeof day.events;
const ps = soc.q(day.events, "source=sysmon EventID=1 Image=*powershell.exe") as typeof day.events;
console.log(`${at(proxy[0].t)} proxy ${proxy[0].host} ${proxy[0].user} [asos: domen]`);
for (const pair of soc.siem.join(proxy, ps, { on: "host", within: 600, after: true }))
  console.log(`${at(pair.right.t)} powershell ${pair.right.host} +${Math.round(pair.dt)} s [asos: host va vaqt]`);
const skew = proxy.map((e) => ({ ...e, t: e.t + 120 }));
console.log("proxy soati 120 s oldinda bo'lsa:", soc.siem.join(skew, ps, { on: "host", within: 600, after: true }).length, "juftlik");
```

```text
xat: 4 qabul qiluvchi: s.toirova, u.sobirov, l.jalolova, f.olimova [asos: havoladagi domen]
10:15:00 dns 10.20.10.117 -> ws-117 [asos: domen, IP egasi]
10:15:00 proxy ws-117 s.toirova [asos: domen]
10:16:05 powershell ws-117 +65 s [asos: host va vaqt]
proxy soati 120 s oldinda bo'lsa: 0 juftlik
```

To'rt xat oluvchidan bitta host domenni so'radi va ulandi, 65 soniyadan keyin o'sha hostda PowerShell ishga tushdi. Qolgan uch qabul qiluvchida bu zanjir yo'q, lekin ularning xatlari baribir olib tashlanadi. "host va vaqt" asosi ehtimoliy: tahlilchi endi process daraxtini ochib, PowerShell'ni kim ishga tushirganini tekshiradi (15 va 53-darslar). Oxirgi satr soat xatosining narxi: 120 soniyalik farq yo'nalishli join'ni jim qildi.

Natijani alert kartasiga ko'chirganda shunday yoziladi: nima ma'lum (to'rt xat, `ws-117` domenni so'ragan va ulangan, 65 soniyadan keyin yashirin PowerShell), nima ehtimoliy (PowerShell shu ulanishdan keyin yuklangan fayl sabab ishga tushgan), nima noma'lum (boshqa qabul qiluvchilar xatni ochganmi, `ws-117` dan boshqa hostga ulanish bo'lganmi). Uch ro'yxat aralashtirilmaydi: keyingi tahlilchi taxminni fakt deb o'qimasligi kerak.

### Mashq: tarmoq hodisasi va process

Tarmoq logida host yo'q, faqat manzil. Lease va vaqt yo'nalishini hisobga oling.

```soc run
type Net = { id: string; t: number; ip: string };
type Proc = { id: string; t: number; host: string };
type Lease = { ip: string; host: string; start: number; end: number };

function link(net: Net[], procs: Proc[], leases: Lease[], within: number): [string, string][] {
  // TODO: host nomini lease'dan oling, vaqt yo'nalishini hisobga oling
  return net.flatMap((n) => procs.filter((p) => Math.abs(p.t - n.t) <= within).map((p) => [n.id, p.id] as [string, string]));
}

console.log(link([{ id: "n1", t: 100, ip: "10.20.30.50" }], [{ id: "p1", t: 130, host: "ws-101" }], [{ ip: "10.20.30.50", host: "ws-101", start: 0, end: 1000 }], 60));
```

```soc test
const leases = [{ ip: "10.20.30.50", host: "ws-101", start: 0, end: 500 }, { ip: "10.20.30.50", host: "ws-114", start: 500, end: 2000 }];
const procs = [{ id: "a", t: 130, host: "ws-101" }, { id: "b", t: 90, host: "ws-101" }, { id: "c", t: 640, host: "ws-114" }, { id: "d", t: 620, host: "ws-101" }, { id: "e", t: 110, host: "ws-101" }];
const run = (net: { id: string; t: number; ip: string }[], within = 60) => JSON.stringify(link(net, procs, leases, within));
check("host va vaqt bo'yicha, proc tartibida", () => run([{ id: "n1", t: 100, ip: "10.20.30.50" }]) === JSON.stringify([["n1", "e"], ["n1", "a"]]));
check("lease almashgach boshqa host", () => run([{ id: "n2", t: 600, ip: "10.20.30.50" }]) === JSON.stringify([["n2", "c"]]));
check("lease yo'q bo'lsa bog'lanmaydi", () => run([{ id: "n3", t: 100, ip: "10.20.30.99" }]) === "[]" && run([{ id: "n4", t: 2500, ip: "10.20.30.50" }]) === "[]");
check("within chegarasi", () => run([{ id: "n1", t: 100, ip: "10.20.30.50" }], 10) === JSON.stringify([["n1", "e"]]));
check("net tartibi saqlanadi", () => run([{ id: "x", t: 600, ip: "10.20.30.50" }, { id: "y", t: 100, ip: "10.20.30.50" }]) === JSON.stringify([["x", "c"], ["y", "e"], ["y", "a"]]));
```

### Korrelyatsiyani sinash

Korrelyatsiya qoidasi bitta hodisali qoidadan ko'ra ko'proq narsaga bog'liq, shuning uchun sinov namunalari ham boyroq bo'lishi kerak. Kamida to'rt holat tayyorlang: to'liq zanjir (alert chiqishi shart); qadamlar teskari tartibda (tartibli qoida jim turishi kerak); qadamlar bir xil, ammo kalit boshqa (ikki xil host yoki akkaunt); oraliq `within` dan sal uzun. Beshinchi foydali holat - hodisalardan biri kech kelgani. U qoida real vaqtda nimani o'tkazib yuborishini oldindan ko'rsatadi. Namunalar qoida bilan birga saqlanadi va har o'zgarishda qayta ishlatiladi (35-dars).

## Qachon qo'llamaslik kerak

**Kalit ishonchsiz bo'lsa bog'lamang.** Lease'siz dinamik IP yoki NAT manzili bo'yicha avtomatik "bitta hujumchi" xulosasi odamni noto'g'ri ayblaydi.

**Hamma narsani hamma narsaga join qilmang.** Keng kalit va keng oraliq juftliklar portlashiga, tahlilchida esa soxta ishonchga olib keladi.

**Korrelyatsiyani yakka signal o'rniga qo'ymang.** Zanjir qadamidan birining logi yo'q bo'lsa, butun qoida jim qoladi. Manba sog'lig'i alohida kuzatiladi (30-dars).

**Yaqinlikni sabab demang.** Join dalil beradi, tasdiq emas.

**Keraksiz shaxsiy bog'lanishni qurmang.** Xodimning pochta, brauzer va eshik loglarini birlashtirish kuchli kuzatuv vositasi; savol va vakolatsiz qilinmaydi (2-dars).

## Amalda nima qilish kerak

- Har manba uchun qaysi kalitlar yozilishini jadval qilib chiqing: akkaunt, host, IP, session, process.
- NAT, VPN va proxy manzillari ro'yxatini qoidaga kiriting.
- Korrelyatsiya qoidasida kalit, oraliq, tartib va soat ruxsatini yozing.
- Har zanjirni kamida bitta ijobiy va bitta "o'xshash, lekin aloqasiz" namunada sinang.
- Alert kartasida har bog'lanish asosini ko'rsating: aniq, ehtimoliy, zaif.
- Bog'lanmay qolgan hodisalar ulushini o'lchang: lease topilmagan manzil, egasi noma'lum akkaunt, host nomi mos kelmagan yozuv. Bu son o'ssa, qoida jim bo'lib qolayotganini alertlar soni emas, aynan shu ko'rsatkich ko'rsatadi.
- Tergovda qo'lda topilgan yangi bog'lanishni yozib qo'ying: qaysi kalit, qaysi manbalar va qaysi oraliq ishladi. Keyingi qoida shu yozuvdan boshlanadi.

## Xulosa

- Korrelyatsiya = kalit, vaqt va shart. Kalit tanlovi qaysi hikoya chiqishini belgilaydi.
- Modelda `user` kaliti aralash zanjirlar, `src` kaliti bitta to'g'ri zanjir berdi; NAT join'i aloqasiz juftliklar yasadi.
- IP vaqtga bog'liq va ko'p odamga tegishli bo'lishi mumkin; lease va akkaunt bilan mustahkamlanadi.
- Soat farqi tartibli qoidani jim qiladi.
- Har bog'lanishning dalil kuchini yozing.
- Keyingi dars: "odatdagidan ko'p" degan savol uchun baseline va anomaliya.
