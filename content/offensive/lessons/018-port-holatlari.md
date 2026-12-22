---
n: 18
slug: port-holatlari
title: "Port holatlari: open, closed, filtered va ular paket darajasida"
summary: "Skaner chiqishidagi `open`, `closed`, `filtered`, `unfiltered` va `open|filtered` so'zlari portning xossasi emas, kuzatuv xulosasi. Har holat qaysi javobdan kelib chiqadi: SYN/ACK, RST, ICMP type 3 code 13 yoki sukut. DROP va REJECT farqi, holatli va holatsiz firewall, pozitsiyaga bog'liqlik va himoyachi logida nima qolishi laboratoriyada ko'riladi."
duration: 55
sources:
  - id: nmap-basics
    note: "Port Scanning Basics: olti port holati, ta'riflari va holat kuzatuv nuqtasiga bog'liqligi"
  - id: rfc-9293
    note: "3.5.2 (Reset Generation) va 3.10.7 (CLOSED va LISTEN holatida kelgan segmentlar)"
  - id: rfc-792
    note: "Destination Unreachable (type 3) va Time Exceeded (type 11) xabarlari"
  - id: rfc-1812
    note: "ICMP type 3 code 13 (Communication Administratively Prohibited) ta'rifi"
  - id: nmap-book
    note: "Port Scanning Techniques and Algorithms bobi: skaner javobga qarab holat tayinlashi"
quiz:
  - q: "Internetdan `db01` ning 5432 porti `filtered` chiqdi. Qaysi xulosa to'g'ri?"
    options:
      - "PostgreSQL bu serverda o'rnatilmagan"
      - "Port ochiq yoki yopiqligi hozircha noma'lum"
      - "Port yopiq, hisobotga \"xavfsiz\" deb yoziladi"
      - "Server butunlay o'chirilgan, shu sabab javob yo'q"
    answer: 1
    explain: "`filtered` probe portga yetib borganini aniqlab bo'lmaganini bildiradi. Xizmat bor-yo'qligi haqida hech narsa demaydi. Laboratoriyada xuddi shu port DMZ'dan `open`. Server o'chiq bo'lishi ham mumkin, lekin bu natijadan buni ajratib bo'lmaydi."
  - q: "TCP SYN yuborildi, javob `RST, ACK` bo'ldi. Bu nimani isbotlaydi?"
    options:
      - "Firewall ulanishni rad etdi va host o'chirilganini bildirdi"
      - "Portda xizmat bor, lekin u avval autentifikatsiya so'rayapti"
      - "Javob keldi, lekin bu portda hech qanday dastur tinglamayapti"
      - "Port `filtered`, chunki TCP handshake oxirigacha tugamadi"
    answer: 2
    explain: "RFC 9293 bo'yicha mavjud bo'lmagan ulanishga kelgan RST'siz segmentga RST qaytariladi. Demak yo'l ochiq, host tirik, lekin portda listener yo'q: bu `closed`. Oraliq firewall ham RST yuborishi mumkin, shuning uchun xulosa \"kimdir rad etdi\" darajasida ehtiyot bilan o'qiladi."
  - q: "`www` serverining 22 portiga SYN yuborilganda ICMP type 3 code 13 keldi. Bu `javob yo'q` holatidan nimasi bilan farq qiladi?"
    options:
      - "Filtr borligini ochiq aytadi (REJECT), holat `filtered`"
      - "Javob kelgani uchun port `closed`, ya'ni unda tinglovchi dastur yo'q"
      - "Router javob bergani uchun port `open` deb hisoblanadi"
      - "Bu TCP darajasidagi xato, shuning uchun probe natijasi hisobga olinmaydi"
    answer: 0
    explain: "Code 13 \"administrative filtering\" degani: paketni router yoki firewall to'sgan, portdagi xizmat javob bermagan. Har qanday javob `closed` emas: `closed` uchun nishonning o'zidan RST kerak."
  - q: "Ofisdan `db01:5432` ga ACK probe RST qaytardi (`unfiltered`), SYN probe esa javobsiz (`filtered`). Eng yaxshi izoh qaysi?"
    options:
      - "PostgreSQL ikki xil sozlangan: yangi va eski ulanishga turlicha javob beradi"
      - "Skaner xato qilgan: bitta port ikki xil probe'ga ikki holat ko'rsata olmaydi"
      - "Port ochiq: RST qaytgani uchun ACK orqali bazaga ulanib, so'rov yuborish mumkin"
      - "Oradagi qoida holatsiz: SYN'ni to'sadi, ACK bayroqli paketni o'tkazadi"
    answer: 3
    explain: "`unfiltered` faqat ACK paketi yetib borishini aytadi, ochiq yoki yopiqligini emas. SYN to'silib ACK o'tishi holatsiz ACL belgisi. Holatli firewall ulanishga tegishli bo'lmagan ACK'ni ham tashlaydi."
  - q: "Mijozga 3306 port bo'yicha `javob yo'q` natijasi chiqdi. Skaner paketni bir marta emas, qayta yuboradi. Nega?"
    options:
      - "Parolni sinash uchun"
      - "Paket tarmoqda yo'qolgan bo'lishi mumkin; bitta sukut filtrni isbotlamaydi"
      - "Serverni yuklab, javob berishga majburlash uchun"
      - "RFC 9293 har SYN ikki marta yuborilishini talab qiladi, aks holda ulanish bo'lmaydi"
    answer: 1
    explain: "Sukut ikki narsadan bo'lishi mumkin: filtr yoki yo'qolgan paket. Qayta yuborish ikkinchisini kamaytiradi va shu sabab DROP qiluvchi firewall skanni sekinlashtiradi."
  - q: "Hisobotda qaysi yozuv eng to'g'ri?"
    options:
      - "`db01` serverining 5432 porti yopiq ekani skan bilan aniqlandi"
      - "Tarmoq xavfsiz, chunki internetdan qilingan skanda hech narsa ko'rinmadi"
      - "2026-03-02, 203.0.113.50: `dev-panel` 22/tcp `open` (SYN/ACK)"
      - "`dev-panel` ning 22-porti zaif, chunki skanda undan `open` javobi olindi"
    answer: 2
    explain: "Holat kuzatuv: sana, manba, protokol va javob bilan yoziladi, boshqa pozitsiyalardan tekshirilmagani ham qayd etiladi. Ochiq port o'zi zaiflik emas; u tekshirilishi kerak bo'lgan hujum yuzasi."
task:
  title: "Javobdan port holatini chiqarish"
  prompt: |
    `portState(exchange)` funksiyasini yozing. Kirish: laboratoriyaning `probe` funksiyasi qaytaradigan paketlar ro'yxati. Birinchi `->` paket yuborilgan probe (`flags` `"S"` yoki `"A"`), `<-` paketlar javoblar.

    Qoidalar:

    1. SYN probe: javobda TCP `SA` bo'lsa `"open"`; TCP `R` yoki `RA` bo'lsa `"closed"`.
    2. ACK probe: TCP RST bo'lsa `"unfiltered"`.
    3. Ikkala holatda ham ICMP type 3 (yetib bo'lmadi) yoki umuman javob yo'qligi `"filtered"`.

    Starter faqat `SA` ni taniydi.
  lang: ts
  starter: |
    type Packet = { dir: string; proto: string; flags?: string; icmp?: { type: number; code: number } };

    function portState(exchange: Packet[]): string {
      const back = exchange.filter((p) => p.dir === "<-");
      // TODO: RST, ICMP va sukutni, shuningdek ACK probe'ni hisobga oling
      return back.some((p) => p.flags === "SA") ? "open" : "closed";
    }

    const lab = pt.lab();
    console.log(portState(lab.net.probe("www.avtopark.test", 443).exchange));
    console.log(portState(lab.net.probe("www.avtopark.test", 3306).exchange));
  solution: |
    type Packet = { dir: string; proto: string; flags?: string; icmp?: { type: number; code: number } };

    function portState(exchange: Packet[]): string {
      const sent = exchange.find((p) => p.dir === "->");
      const back = exchange.filter((p) => p.dir === "<-");
      const rst = back.some((p) => p.proto === "tcp" && p.flags?.includes("R"));
      if (sent?.flags === "A") return rst ? "unfiltered" : "filtered";
      if (back.some((p) => p.proto === "tcp" && p.flags === "SA")) return "open";
      return rst ? "closed" : "filtered";
    }

    const lab = pt.lab();
    console.log(portState(lab.net.probe("www.avtopark.test", 443).exchange));
    console.log(portState(lab.net.probe("www.avtopark.test", 3306).exchange));
  solutionNotes: |
    - Holat yuborilgan paketga ham bog'liq: bir xil RST SYN probe'da `closed`, ACK probe'da `unfiltered`.
    - `closed` faqat RST bilan isbotlanadi. ICMP va sukut `filtered`, chunki port haqida hech narsa bilinmadi.
    - Sukut tekshiruvi alohida shart emas: oxirgi `return` uni ham, ICMP'ni ham qamrab oladi.
  checklist:
    - "SYN/ACK open, RST closed beradi"
    - "ICMP type 3 va sukut filtered beradi"
    - "ACK probe'da RST unfiltered beradi"
    - "xulosa faqat <- paketlardan olinadi"
---

## Muammo

Avtopark MChJ tizim administratori Aziz Karimov hisobotdagi bir qatorni o'qib e'tiroz bildiradi: "Siz `db01` da 5432 port yopiq deb yozgansiz, lekin PostgreSQL ishlab turibdi". Ikkinchi mijozda teskarisi bo'ladi: hisobotda "22-port filtered" deb yozilgan, rahbar buni "himoyalangan" deb o'qiydi va hech kim tekshirmaydi. Bir oydan keyin ma'lum bo'ladiki, o'sha port boshqa tarmoq segmentidan bemalol ochiq.

Ikkala xato bitta joydan chiqadi: port holati portning o'zgarmas xossasi deb o'ylanadi. Aslida skaner portni ko'rmaydi. U paket yuboradi va nima qaytganiga qarab xulosa chiqaradi. Javob manbaga, yo'ldagi qurilmalarga, paket turiga va vaqtga bog'liq. Shuning uchun `open`, `closed` va `filtered` so'zlarining har biri qaysi dalildan kelib chiqqanini bilmasdan, natijani na tushunish, na himoya qilish mumkin. Keyingi darslardagi skan turlari, UDP, discovery va versiya aniqlash shu asosga quriladi.

## Asosiy g'oya

### Holat kuzatuv xulosasi

Nmap Reference Guide holatlarni port xossasi emas, skaner portni qanday ko'rayotgani deb tushuntiradi. Bitta port ayni paytda ichki tarmoqdan `open`, internetdan `filtered` ko'rinishi mumkin. Demak har natijaning to'liq shakli shunday: "shu manbadan, shu vaqtda, shu probe bilan shunday javob olindi".

TCP xizmati ulanish qabul qilishi uchun dastur portda tinglaydi (`listen`). Networking kursining 40-darsida ko'rilgan uch qadamli handshake shunday boshlanadi: mijoz `SYN` yuboradi, server `SYN, ACK` qaytaradi, mijoz `ACK` bilan tugatadi. Skaner aynan shu birinchi qadamdan foydalanadi.

### Holatlar va ularning dalili

| Holat | SYN probe'ga nima keldi | Ma'nosi |
|---|---|---|
| `open` | `SYN, ACK` | dastur ulanish qabul qilmoqda |
| `closed` | `RST` | yo'l ochiq, host javob berdi, listener yo'q |
| `filtered` | javob yo'q yoki ICMP type 3 | filtr sabab holat noma'lum |
| `unfiltered` | (faqat ACK probe) `RST` | paket yetib bordi, ochiq-yopiqligi noma'lum |
| `open\|filtered` | (UDP, FIN, NULL, Xmas) sukut | ochiq port jim turadimi yoki filtrmi, ajratib bo'lmaydi |

Nmap yana `closed|filtered` holatini sanaydi, lekin u faqat bitta maxsus skan turida (idle scan) uchraydi va kursda ishlatilmaydi.

`closed` va `filtered` ni farqlash amalda muhim. `closed` port hostning tirikligini va yo'lda filtr yo'qligini ko'rsatadi: ertaga o'sha portda xizmat ko'tarilsa, u darhol ochiq bo'ladi. `filtered` port esa qoida borligini bildiradi, lekin qoida qaysi manbalar uchun amal qilishini bitta natija aytmaydi.

### Nega yopiq port RST qaytaradi

RFC 9293 (TCP'ning joriy spetsifikatsiyasi) 3.10.7 bo'limida aniq qoida bor: ulanish mavjud bo'lmagan holatda (`CLOSED`) kelgan, `RST` bayrog'i bo'lmagan har segmentga `RST` yuboriladi. Tinglayotgan (`LISTEN`) port esa `SYN` ga `SYN, ACK` bilan javob beradi. Skaner xulosasi protokolning shu majburiyatiga tayanadi. Shu bilan birga oraliqdagi qurilma ham `RST` yasab yuborishi mumkin, demak javob har doim ham nishonning o'zidan kelganiga kafolat yo'q.

## Chuqurroq: filtr, ICMP va sukut

### DROP va REJECT

Firewall paketni ikki usulda to'sadi. **DROP** paketni jimgina tashlaydi: yuboruvchi hech narsa olmaydi va timeout kutadi. **REJECT** rad etilganini xabar qiladi: TCP uchun `RST` yoki ICMP xabari. ICMP type 3 "Destination Unreachable" (RFC 792) bir necha kodga ega; code 13 "Communication Administratively Prohibited" RFC 1812 da qo'shilgan va aynan ma'muriy filtrlash uchun mo'ljallangan.

Himoya uchun DROP ma'lumotni kamroq beradi va skanni sekinlashtiradi, chunki skaner paket yo'qolmaganiga ishonch hosil qilish uchun qayta yuboradi. REJECT esa ichki tarmoqda diagnostikani osonlashtiradi: dastur 30 soniya kutmay, darhol xato oladi (Networking kursining 63-darsidagi `ECONNREFUSED` va `ETIMEDOUT` farqi). Qaysi biri tanlansa ham, ikkalasi ham port himoyalanganini bir xil ta'minlaydi; farq ko'rinishda.

### Holatli va holatsiz filtr

**Holatsiz** (stateless) filtr har paketga alohida qaraydi: masalan "serverlar segmentiga 5432 ga yangi ulanish (`SYN`) kirmasin". **Holatli** (stateful) firewall ulanishlar jadvalini yuritadi (Networking kursining 23-darsidagi conntrack) va jadvalda yo'q ulanishga tegishli `ACK` paketini ham tashlaydi. ACK probe shu farqni ochadi: ulanishsiz `ACK` yuboriladi. Paket nishonga yetsa, TCP uni `RST` bilan rad etadi va skaner `unfiltered` deydi. Javob bo'lmasa, `filtered`. Bu probe portda xizmat borligini hech qachon aytmaydi.

### TTL va Time Exceeded

Yo'ldagi router `TTL` ni kamaytiradi va nolga tushsa ICMP type 11 (Time Exceeded) qaytaradi (Networking kursining 22-darsi). Bunday javob probe nishonga yetmaganini bildiradi, holat `filtered` bo'ladi. Bu xossa traceroute va filtr qaysi hopda turganini aniqlashning asosi.

### Nega bitta natija yetmaydi

- **Pozitsiya.** Internetdan, ofis tarmog'idan va DMZ'dan turli qoidalar amal qiladi.
- **Vaqt.** Xizmat o'chib-yonishi, qoida o'zgarishi mumkin.
- **Yo'qotish.** Sukut yo'qolgan paketdan ham bo'ladi.
- **Manbaga bog'liq qoida.** Allowlist boshqa IP'dan ochiq portni sizga `filtered` ko'rsatadi.
- **Aldovchi qurilma.** Ba'zi himoya vositalari har portga `SYN, ACK` qaytaradi: natijada "hamma port ochiq" chiqadi. Bunday natija versiya aniqlash (22-dars) bilan tekshiriladi.

### Natijani o'qish tartibi

Skan natijasini ko'rganda to'rtta savol navbat bilan beriladi. Birinchisi: manba qayer edi? Ikkinchisi: nima yuborildi (SYN, ACK, UDP)? Uchinchisi: aniq nima qaytdi (bayroqlar, ICMP kodi yoki sukut)? To'rtinchisi: shu dalildan qaysi xulosa chiqadi va qaysi biri chiqmaydi?

Masalan "`db01` 5432 `filtered`, manba ofis, SYN, javob yo'q" degan yozuvdan quyidagilar chiqadi: ofis segmentidan hozir yangi ulanish o'tmayapti. Quyidagilar chiqmaydi: PostgreSQL o'chirilgan, baza boshqa segmentlardan yopiq, parol siyosati to'g'ri. Hisobotda chiqmaydigan narsani yozib qo'yish eng ko'p uchraydigan xato, chunki mijoz uni kafolat deb o'qiydi.

Katta skanda minglab `closed` va `filtered` qatorlari bo'ladi. Skanerlar ularni jamlab, "ko'rsatilmagan" degan sanoq bilan beradi. Sanoqning o'zi ham ma'lumot: 997 port `filtered` va 3 port `open` bo'lgan host default-deny ortida turibdi; 997 port `closed` bo'lgan host esa oldida filtr yo'qligini ko'rsatadi. Ikkinchi holatda ochiq portlar ikkitagina bo'lsa ham, qoida yo'qligi alohida kuzatuv sifatida yoziladi.

## Misol: to'rt javob, to'rt holat

> **Ta'lim maqsadida.** Portga TCP probe yuborish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`lab.net.probe` bitta portga bitta probe yuboradi va paketlar almashinuvini qaytaradi. Standart pozitsiya internet, manba `203.0.113.50`.

```pt run
const lab = pt.lab();
const targets: [string, number][] = [
  ["www.avtopark.test", 443], ["mail.avtopark.test", 143],
  ["www.avtopark.test", 22], ["www.avtopark.test", 3306],
];
for (const [host, port] of targets) {
  const r = lab.net.probe(host, port);
  const packets = r.exchange.map((p: any) =>
    `${p.dir} ${p.proto === "icmp" ? `ICMP ${p.icmp.type}/${p.icmp.code}` : p.flags}`).join(", ");
  console.log(`${host.split(".")[0]}:${port}`.padEnd(10), r.state.padEnd(9), packets);
}
```

```text
www:443    open      -> S, <- SA, -> R
mail:143   closed    -> S, <- RA
www:22     filtered  -> S, <- ICMP 3/13
www:3306   filtered  -> S, -> S
```

Birinchi qatorda `SYN` ga `SYN, ACK` keldi va skaner `R` yubordi: ulanishni tugatmasdan yopdi (19-darsda). Ikkinchisida pochta serverining 143 portiga firewall ruxsat bergan, lekin unda hech narsa tinglamayapti: `RST, ACK`, holat `closed`. Uchinchisida perimetr firewall ICMP 3/13 bilan rad etdi (REJECT). To'rtinchisida ikki marta `SYN` yuborildi va javob bo'lmadi (DROP). Oxirgi ikkalasi `filtered`, lekin dalili har xil va hisobotda ikkalasi ham yoziladi.

`mail` dagi `closed` yo'lda ochilgan, lekin ishlatilmayotgan qoida borligini ko'rsatadi. Bu zaiflik emas, ammo tozalanishi kerak bo'lgan konfiguratsiya qoldig'i: ertaga kimdir 143 portda shifrlanmagan IMAP'ni yoqsa, u internetdan ochiq bo'ladi.

### Bitta port, uch pozitsiya

```pt run
const lab = pt.lab();
for (const from of ["internet", "corp", "dmz"] as const) {
  const view = lab.net.from(from);
  const target = from === "internet" ? "10.20.20.30" : "db01";
  const syn = view.probe(target, 5432);
  const ack = view.probe(target, 5432, { type: "ack" });
  console.log(from.padEnd(9), "SYN:", syn.state.padEnd(9), "ACK:", ack.state.padEnd(11), syn.reason);
}
```

```text
internet  SYN: filtered  ACK: filtered    javob yo'q (xususiy manzil internetda marshrutlanmaydi, RFC 1918)
corp      SYN: filtered  ACK: unfiltered  javob yo'q (firewall DROP)
dmz       SYN: open      ACK: filtered    syn-ack
```

Uch manba uch xil manzara beradi. Internetdan `10.20.20.30` xususiy manzil (RFC 1918), u internetda marshrutlanmaydi. Ofisdan yangi ulanish to'silgan, ammo `ACK` o'tadi: router ACL holatsiz. DMZ'dan port `open`, chunki ilova serveri bazaga ulanishi kerak deb qoida ochilgan; ulanishsiz `ACK` esa bu yerda tashlanadi, chunki DMZ chegarasi holatli. Aziz akaning e'tirozi shu yerda hal bo'ladi: "yopiq" deb yozilgan natija faqat ofisdan olingan, DMZ'dagi bitta buzilgan server esa bazani ko'radi.

### Himoyachi logida nima qoldi

```pt run
const lab = pt.lab();
lab.net.probe("www.avtopark.test", 443);
lab.net.probe("www.avtopark.test", 22);
lab.net.probe("www.avtopark.test", 3306);
pt.table(lab.eng.events({ source: "fw" }).map((e: any) => ({
  vaqt: e.time, manba: e.src, port: e.data.dport, amal: e.data.action, qoida: e.data.rule,
})));
```

```text
 vaqt             | manba        | port | amal   | qoida
------------------+--------------+------+--------+------------------------
 2026-03-02 09:00 | 203.0.113.50 | 443  | allow  | perimeter-publish
 2026-03-02 09:00 | 203.0.113.50 | 22   | reject | perimeter-reject
 2026-03-02 09:00 | 203.0.113.50 | 3306 | deny   | perimeter-default-deny
```

Ruxsat berilgan, rad etilgan va jimgina tashlangan paketning har biri firewall logida qoldi (real tizimda deny hodisalari faqat logging yoqilgan qoidalarda yoziladi). Skanerga sukut ko'ringan 3306 himoyachiga aniq qator bo'lib ko'rinadi: manba, port va uni to'sgan qoida.

### Mashq: javobdan holat chiqarish

Skaner ichidagi asosiy qarorni o'zingiz yozing. Starter faqat `SYN, ACK` ni taniydi va qolgan hammasini `closed` deydi, shuning uchun filtrlangan portni yopiq deb hisoblaydi.

```pt run
type Packet = { dir: string; proto: string; flags?: string; icmp?: { type: number; code: number } };

function portState(exchange: Packet[]): string {
  const back = exchange.filter((p) => p.dir === "<-");
  // TODO: RST, ICMP va sukutni, shuningdek ACK probe'ni hisobga oling
  return back.some((p) => p.flags === "SA") ? "open" : "closed";
}

const lab = pt.lab();
console.log(portState(lab.net.probe("www.avtopark.test", 443).exchange));
console.log(portState(lab.net.probe("www.avtopark.test", 3306).exchange));
```

```pt test
const net = pt.lab().net;
check("SYN/ACK open", () => portState(net.probe("www.avtopark.test", 443).exchange) === "open");
check("RST closed", () => portState(net.probe("mail.avtopark.test", 143).exchange) === "closed");
check("ICMP 3/13 filtered", () => portState(net.probe("www.avtopark.test", 22).exchange) === "filtered");
check("sukut filtered", () => portState(net.probe("api.avtopark.test", 5432).exchange) === "filtered");
check("ACK probe'da RST unfiltered", () => portState(net.from("corp").probe("db01", 5432, { type: "ack" }).exchange) === "unfiltered");
check("ACK probe'da sukut filtered", () => portState(net.probe("www.avtopark.test", 443, { type: "ack" }).exchange) === "filtered");
```

## Qachon qo'llamaslik kerak

**Scope'dan tashqari manzilga bitta probe ham yuborilmaydi.** "Faqat bitta port" degan istisno yo'q. `status.avtopark.test` kabi uchinchi tomon host'i mijoz domenida bo'lsa ham sinalmaydi.

**`closed` ni "xavfsiz" deb o'qimang.** U faqat hozir listener yo'qligini bildiradi. `filtered` ni esa "xizmat yo'q" deb o'qimang.

**Bir pozitsiyadan olingan natijani butun tarmoqqa yoymang.** Mijoz savoli "internetdan nima ko'rinadi" bo'lsa, tashqi skan yetadi. Savol "buzilgan ofis noutbuki bazaga yeta oladimi" bo'lsa, ofis segmentidan tekshirish kerak va bu RoE'da alohida kelishiladi.

**Ochiq port zaiflik emas.** 443 ochiq bo'lishi web server uchun talab. Topilma bo'lishi uchun nima uchun ochiq bo'lmasligi kerakligi yoki unda qanday kamchilik borligi ko'rsatiladi.

**Nozik qurilmalarga ehtiyot bo'ling.** Eski sanoat va tarmoq qurilmalari noodatiy paketlarga yomon reaksiya qilishi mumkin. Avtopark'da GPS trekerlar qabul qiluvchi server kabi uzluksiz ishlashi kerak bo'lgan tizimlar oldindan aniqlanib, oynasi va tezligi alohida kelishiladi.

## Himoyachi nuqtai nazaridan

Firewall logi port skanining eng arzon sensori. Belgisi bitta hodisa emas, naqsh: bitta manbadan qisqa vaqtda ko'p portga yoki ko'p hostga urinish. Buning uchun deny hodisalari yozilishi va log markazga yig'ilishi kerak; faqat allow yozadigan sozlama skanning katta qismini ko'rmaydi.

Tuzatish tomonida tamoyil default-deny: faqat e'lon qilingan xizmatlarga ruxsat, qolgani yopiq. Har ochiq qoida uchun egasi va sababi yozib boriladi, ishlatilmayotganlari (laboratoriyadagi 143 kabi) o'chiriladi. Segmentlar orasida holatli filtr ishlatiladi. Tashqi ko'rinishni himoyachi jamoaning o'zi muntazam tekshirib, kutilgan portlar ro'yxati bilan solishtirsa, unutilgan qoida hujumchidan oldin topiladi (15-dars).

Hisobotga har ochiq port uchun yoziladigan minimum: nishon, port va protokol, holat, dalil (qanday javob), manba manzili va vaqt.

**Holatlarni vaqt bo'yicha solishtirish.** Himoyachi uchun eng foydali nazorat bitta skan emas, farq: o'tgan haftada `filtered` bo'lgan port bugun `open` bo'lsa, qoida yoki xizmat o'zgargan. Bunday o'zgarish o'zgarishlarni boshqarish (change management) yozuvida topilmasa, tekshiriladi. Shu sabab tashqi manzillar ro'yxati va kutilgan ochiq portlar jadvali versiyalanadigan faylda saqlanadi va har o'lchov u bilan solishtiriladi.

## Xulosa

- Port holati skaner xulosasi: manba, vaqt va probe turisiz to'liq emas.
- `open` uchun `SYN, ACK`, `closed` uchun `RST` kerak; sukut va ICMP type 3 `filtered` beradi.
- `unfiltered` faqat ACK probe natijasi va filtrning holatli yoki holatsizligini ko'rsatadi.
- DROP va REJECT ikkalasi ham to'sadi, lekin skanerga har xil ko'rinadi.
- Hisobotda holat dalili bilan yoziladi; himoyachi shu urinishlarni firewall logida ko'radi.
