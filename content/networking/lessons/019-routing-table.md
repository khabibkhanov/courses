---
n: 19
slug: routing-table
title: "Routing table va longest prefix match"
summary: "Routing table (prefix, next hop, interfeys, metric) va paket nishoni bo'yicha marshrut tanlash: mos kelish, eng uzun prefix (longest prefix match), teng prefix'da metric va hech narsa mos kelmaganda unreachable. Linux'da `ip route`, `ip route get`, `scope link` va `via`, blackhole/unreachable marshrutlar; ikkita router ortidagi real paket yo'li aniqroq marshrut qo'shilganda qanday o'zgarishi tcpdump bilan, default route'ni /1 juftligi bilan ustidan yozish. Simulyatorda aniq marshrut bo'lmagan filial uchun marshrutlash sirtmog'i va TTL tugashi. Mashqda longest prefix match va metric tie-break'ni o'zingiz yozasiz."
duration: 45
sources:
  - id: rfc1812
    note: "5.2.4.3 (Next Hop Address): marshrut tanlash qadam-baqadam pruning qoidalari (Basic Match, Longest Match, Weak TOS, Best Metric, Vendor Policy), to'plam bo'sh qolsa paket tashlanadi; 'Appendix E': longest match 'sanctity' va default route hech qachon aniq marshrutdan ustun emasligi"
  - id: rfc4632
    note: "5.1 (Rule #1): Internet'da uzatish longest-match asosida; 5.2: aggregation va aniqroq marshrutlar misoli"
  - id: man-ip-route
    note: "ip-route(8): route turlari (unicast, unreachable, blackhole, prohibit, local, broadcast), metric (kichigi afzal), scope, `default` = 0/0, `table`; blackhole va unreachable mahalliy jo'natuvchiga qaytaradigan xatolar (EINVAL, EHOSTUNREACH)"
quiz:
  - q: "Jadval: `default via A`, `10.0.0.0/8 via B`, `10.20.0.0/16 via C`. `10.20.5.5` ga paket qaysi next hop'ga ketadi?"
    options:
      - "A: default route jadvalda birinchi yozilgani uchun birinchi bo'lib mos keladi"
      - "B: /8 yozuvi /16 dan oldin kiritilgan va u manzilni allaqachon qamrab oladi"
      - "C: mos kelgan uchta yozuv ichidan prefix'i eng uzuni, ya'ni /16 yozuvi tanlanadi"
      - "A, B va C: uchala yozuv mos kelgani uchun trafik ular orasida taqsimlanadi"
    answer: 2
    explain: "Uchala yozuv ham 10.20.5.5 ga mos keladi. RFC 1812 5.2.4.3 avval mos kelmaganlarni tashlaydi, keyin eng uzun prefix'ni (bu yerda /16) qoldiradi. Jadvaldagi tartib ma'noga ega emas: `ip route` chiqishi ham specifiklik bo'yicha saralanmagan. Yuk taqsimlash faqat teng prefix'li bir nechta (ECMP) marshrut bo'lganda mumkin (34-dars)."
  - q: "Bir xil `203.0.113.0/24` prefix uchun ikki marshrut bor: `via 192.0.2.1 metric 100` va `via 198.51.100.1 metric 50`. Qaysi biri ishlatiladi?"
    options:
      - "metric 50: prefix teng bo'lsa, kichigi afzal"
      - "metric 100: katta metric ishonchliroq yo'l"
      - "birinchi qo'shilgani: metric hisobga olinmaydi"
      - "ikkalasi navbat bilan: paketlar teng bo'linadi"
    answer: 0
    explain: "Longest match prefix'larni ajratolmasa, tie-break metric bilan (RFC 1812 'Best Metric'; ip-route(8): kichik qiymat afzal). Laboratoriyada `ip route get` 198.51.100.1 ni ko'rsatdi. Navbat bilan yuborish ECMP'ga xos va u alohida sozlanadi."
  - q: "Jadvalda `10.0.0.0/8 via R1 metric 1` va `10.20.0.0/16 via R2 metric 900`. Nishon `10.20.5.5`. Qaysi marshrut?"
    options:
      - "R1: metric 1 ancha kichik, metric esa prefix uzunligidan oldin solishtiriladi"
      - "Ikkala marshrut ham mos keladi, shuning uchun kernel ulardan birini tasodifiy tanlaydi"
      - "R1: /8 qamrovi kengroq, keng prefix esa aniqrog'idan ishonchliroq hisoblanadi"
      - "R2: avval eng uzun prefix tanlanadi, metric faqat teng prefix'lar orasida hal qiladi"
    answer: 3
    explain: "Tanlash tartibi: avval longest match, faqat undan keyin metric. RFC 1812 buni 'longest match'ning daxlsizligi (sanctity) deydi: protokoldan kelgan aniq marshrut, hatto metric'i yomon bo'lsa ham, default yoki kengroq prefix'dan afzal. Shuning uchun noto'g'ri e'lon qilingan aniq prefix trafikni olib ketishi mumkin (33-dars)."
  - q: "Ikki router o'zaro default route bilan ko'rsatilgan: `r1: default via r2`, `r2: default via r1`. Ikkalasida ham `203.0.113.5` uchun aniq marshrut yo'q. Mijoz u manzilga ping qilsa nima bo'ladi?"
    options:
      - "Birinchi router darhol 'destination unreachable' qaytaradi: unda aniq marshrut yo'q"
      - "Paket r1 va r2 orasida aylanadi, TTL tugagach 'time exceeded' qaytadi"
      - "r2 loop'ni sezib, paketni jim tashlaydi va javob qaytmaydi"
      - "r2 nishonni ARP bilan qidiradi va 'host unreachable' qaytaradi"
    answer: 1
    explain: "Default route 'hamma narsa' ga mos, shuning uchun 'marshrut topilmadi' holati yo'q va har router paketni boshqasiga uzatadi. Sirtmoqni faqat TTL to'xtatadi (16-dars): laboratoriyada aynan shunday paket TTL tugaguncha aylanib, 'time-exceeded' bilan tugadi. Default route'ni ikki tomonga ham qo'yish klassik xato."
  - q: "`ip route add blackhole 10.20.30.0/24` va `ip route add unreachable 10.20.40.0/24` qo'yildi. Ikkalasidan tashqariga uzatiladigan paketlar uchun farq nima?"
    options:
      - "blackhole jim tashlaydi, unreachable esa ICMP xabari ham qaytaradi"
      - "Farq yo'q: ikkalasi ham paketni tashlaydi va ICMP host unreachable qaytaradi"
      - "blackhole ICMP host unreachable qaytaradi, unreachable esa paketni jim tashlaydi"
      - "Ikkalasi ham paketni default gateway'ga uzatadi, farq faqat log yozuvida"
    answer: 0
    explain: "ip-route(8): blackhole paketni jim tashlaydi (mahalliy jo'natuvchi EINVAL oladi), unreachable esa tashlaydi va ICMP host unreachable hosil qiladi (mahalliy jo'natuvchi EHOSTUNREACH). Laboratoriyada ping shu xatolarni ko'rsatdi. Blackhole trafikni jim yutish yoki DDoS paytida shu prefiksni uzib qo'yish uchun qulay."
  - q: "Host'da faqat `10.0.0.0/24 dev eth0 scope link` bor, default route yo'q. U `203.0.113.5` ga ulanishga harakat qildi. Xato nima?"
    options:
      - "ETIMEDOUT: SYN ketadi, lekin javob kelmay vaqt tugaydi"
      - "ECONNREFUSED: marshrut yo'q, kernel o'ziga RST qaytaradi"
      - "ENETUNREACH: mos keladigan marshrut yo'q va paket yuborilmaydi"
      - "EHOSTUNREACH: nishon uchun eth0 da ARP so'raladi, lekin javob kelmaydi"
    answer: 2
    explain: "Mos marshrut yo'q: pruning to'plam bo'shaydi va yadro ulanishni hatto boshlamaydi, shuning uchun xato darhol qaytadi (laboratoriyada `Network is unreachable`). ETIMEDOUT paket yuborilganda, javob kelmaganda bo'ladi; ECONNREFUSED esa nishon host RST yuborganda."
task:
  title: "Longest prefix match va metric tie-break"
  prompt: |
    `lookup(table, dst)` funksiyasini yozing. `table` - `{ prefix, via, metric }` yozuvlari massivi (tartibsiz), `dst` - nishon IPv4 manzil.

    - Nishonga mos kelmaydigan yozuvlarni tashlang (`net.cidr(prefix).contains(dst)`).
    - Qolganlar ichidan eng uzun prefix'li yozuvni tanlang. `0.0.0.0/0` (default) uzunligi 0, shuning uchun faqat boshqa hech narsa mos kelmasa yutadi.
    - Prefix uzunligi teng bo'lsa, `metric` kichigi yutadi.
    - Hech narsa mos kelmasa `null` qaytaring (host uchun bu `Network is unreachable`).

    Starter jadvaldagi birinchi mos yozuvni qaytaradi: natija jadval tartibiga bog'liq, shuning uchun default birinchi tursa hamma narsa unga ketadi.
  lang: ts
  starter: |
    type Route = { prefix: string; via: string; metric: number };

    // Marshrut jadvalidan nishon manzil uchun route tanlang: mos kelganlar ichidan eng uzun prefix,
    // prefix teng bo'lsa eng kichik metric. Hech narsa mos kelmasa null.
    function lookup(table: Route[], dst: string): Route | null {
      // TODO: starter jadvaldagi birinchi mos yozuvni qaytaradi, jadval tartibiga bog'liq.
      for (const r of table) if (net.cidr(r.prefix).contains(dst)) return r;
      return null;
    }

    const table: Route[] = [
      { prefix: "0.0.0.0/0", via: "192.0.2.1", metric: 100 },
      { prefix: "10.0.0.0/8", via: "192.0.2.1", metric: 100 },
      { prefix: "10.20.0.0/16", via: "198.51.100.1", metric: 100 },
      { prefix: "10.20.1.0/24", via: "192.0.2.1", metric: 100 },
    ];
    for (const d of ["10.20.1.7", "10.20.9.9", "10.5.5.5", "8.8.8.8"]) console.log(d, "->", lookup(table, d)?.prefix);
  solution: |
    type Route = { prefix: string; via: string; metric: number };

    // Marshrut jadvalidan nishon manzil uchun route tanlang: mos kelganlar ichidan eng uzun prefix,
    // prefix teng bo'lsa eng kichik metric. Hech narsa mos kelmasa null.
    function lookup(table: Route[], dst: string): Route | null {
      let best: Route | null = null;
      let bestLen = -1;
      for (const r of table) {
        const c = net.cidr(r.prefix);
        if (!c.contains(dst)) continue;                      // 1) mos kelmaganlarni tashlaymiz
        if (c.prefix > bestLen || (c.prefix === bestLen && r.metric < best!.metric)) {
          best = r;                                          // 2) uzunroq prefix yutadi, teng bo'lsa kichik metric
          bestLen = c.prefix;
        }
      }
      return best;
    }

    const table: Route[] = [
      { prefix: "0.0.0.0/0", via: "192.0.2.1", metric: 100 },
      { prefix: "10.0.0.0/8", via: "192.0.2.1", metric: 100 },
      { prefix: "10.20.0.0/16", via: "198.51.100.1", metric: 100 },
      { prefix: "10.20.1.0/24", via: "192.0.2.1", metric: 100 },
    ];
    for (const d of ["10.20.1.7", "10.20.9.9", "10.5.5.5", "8.8.8.8"]) console.log(d, "->", lookup(table, d)?.prefix);
  solutionNotes: |
    - Tanlash ikki bosqichli: avval `contains` bilan mos kelmaganlar tashlanadi (RFC 1812 Basic Match), keyin eng uzun prefix qoladi (Longest Match). Metric faqat teng uzunlikdagi prefix'lar orasida hal qiladi (Best Metric).
    - `0.0.0.0/0` ning prefix uzunligi 0 va u har manzilga mos: hamma mos kelganlar ichida eng qisqasi bo'lgani uchun faqat boshqa mos yozuv bo'lmaganda tanlanadi. Maxsus 'default' tekshiruvi kerak emas.
    - Bitta o'tishda ishlaydi: `best` va `bestLen` ni yangilab boramiz, jadvalni saralash shart emas. Tartibga bog'liq emasligini testlar jadvalni teskari aylantirib tekshiradi.
    - Real router'lar jadval yirik bo'lganda ro'yxatni emas, prefix'lar uchun maxsus tuzilmani (trie va shunga o'xshash) ishlatadi; natija esa baribir shu qoida bilan bir xil.
  checklist:
    - "Mos kelmagan yozuvlar prefix bo'yicha tashlanadi"
    - "Eng uzun prefix yutadi, jadval tartibiga bog'liq emas"
    - "Default route (0.0.0.0/0) faqat boshqa mos yozuv bo'lmaganda tanlanadi"
    - "Prefix teng bo'lsa kichik metric yutadi, lekin metric uzunroq prefix'dan ustun emas"
    - "Hech narsa mos kelmasa null qaytariladi"
---

## Muammo

Ish noutbukida VPN yoqildi va shundan keyin lokal Kubernetes klasteridagi pod'ga ulanish yo'qoldi. Yoki: yangi filial ochildi, uning `10.20.1.0/24` tarmog'i alohida router orqasida, lekin markaziy router'da faqat umumiy `10.20.0.0/16` marshruti bor, va filialga ketayotgan paketlar kutilmagan joyga ketyapti. Yoki: serverda `ping 203.0.113.5` darhol `Network is unreachable` beradi, boshqasi esa timeout. Hamma holat bitta savolga keladi: paket nishon manzilga qarab qaysi yo'ldan ketadi va bu qarorni kim, qanday qiladi?

Bu qaror routing table (marshrut jadvali) va undan marshrut tanlash qoidasi, **longest prefix match** bilan qilinadi. Jadvalni qanday o'qishni va qoida qanday ishlashini bilmasdan, yuqoridagi holatlarni tashxis qilib bo'lmaydi. Jadvalga yozuvlar qo'lda (static, 28-dars) yoki marshrutlash protokollari orqali (29-33-darslar) tushadi; bu dars jadvalning o'zi va undan qaror chiqarish haqida.

## Asosiy g'oya

Har IP qurilma, host ham, router ham, marshrut jadvaliga ega. Jadval yozuvlari quyidagilardan iborat:

- **prefix** (`10.20.0.0/16`): qaysi nishon manzillarni qoplaydi (17-dars);
- **next hop** (`via 192.0.2.1`) yoki to'g'ridan-to'g'ri interfeys (`dev eth0`): paket qayerga beriladi;
- **metric**: bir xil prefix uchun bir nechta yo'l bo'lsa afzallik (kichigi afzal);
- turi va qo'shimcha atributlar (scope, protokol manbai).

Paket yuborilayotganda yoki uzatilayotganda qurilma nishon manzilni jadvalga qarab tekshiradi. Bu bir paketning bir qadami: router'dan router'ga o'tgan sari har biri o'z jadvali bilan alohida qaror qiladi (hop-by-hop). Paket "to'liq yo'lni" bilmaydi: har router faqat keyingi hop'ni tanlaydi.

### Tanlash qoidasi

Bir nechta yozuv bir nishonga mos kelishi mumkin: `10.0.0.0/8`, `10.20.0.0/16` va default `0.0.0.0/0` hammasi `10.20.5.5` ni qoplaydi. RFC 1812 (5.2.4.3) tanlashni "pruning" qadamlari bilan tasvirlaydi: har qadam nomzodlar to'plamidan yozuvlarni olib tashlaydi:

1. **Basic Match**: nishonga prefix bo'yicha mos kelmaydigan yozuvlar olib tashlanadi.
2. **Longest Match**: qolganlar ichidan eng katta prefix uzunligiga ega yozuvlar qoladi.
3. (Weak TOS: TOS maydoni bo'yicha; ixtiyoriy, bugun kam ishlatiladi.)
4. **Best Metric**: bir xil prefix uchun metric'i kichigi qoladi.
5. **Vendor Policy**: qolgan tenglik uchun ishlab chiqaruvchining o'z qoidalari.

To'plam bo'shab qolsa, paket tashlanadi: nishon unreachable. Muhimi - tartib: **uzunroq prefix metric'dan ustun**. RFC 1812 (Appendix E) buni longest match'ning daxlsizligi deydi: hatto default route yaxshi metric bilan bo'lsa ham, aniqroq marshrut mavjud bo'lsa, u yutadi. Bu qoida Internet marshrutlashining asosiy tayanchi (RFC 4632 5.1: Internet'da uzatish longest-match asosida).

```mermaid
flowchart TD
  A["paket: nishon 10.20.1.7"] --> B["jadvaldan mos prefix'lar: 0.0.0.0/0, 10.0.0.0/8, 10.20.0.0/16, 10.20.1.0/24"]
  B --> C["eng uzun prefix: 10.20.1.0/24"]
  C --> D{"bir nechta teng?"}
  D -->|"ha"| E["kichik metric"]
  D -->|"yo'q"| F["next hop shu yozuvdan"]
  E --> F
  B -->|"hech narsa mos emas"| G["unreachable"]
```

### Linux'da jadval

Linux'da `ip route` jadvalni ko'rsatadi. Asosiy shakllar:

- `10.0.0.0/8 via 192.0.2.1 dev eth0`: shu prefix uchun paket gateway'ga beriladi.
- `192.0.2.0/30 dev eth0 proto kernel scope link src 192.0.2.2`: connected route. Interfeysga manzil berilganda yadro o'zi qo'shadi (17-dars): bu tarmoq to'g'ridan-to'g'ri yetib boriladigan (on-link).
- `default via 192.0.2.1`: `0.0.0.0/0` ning nomi, prefix uzunligi 0.

`ip route get <manzil>` aynan paket uchun qaysi marshrut tanlanishini ko'rsatadi: bu "qaysi yozuv yutdi" savoliga eng to'g'ri javob. `ip route` ro'yxati esa specifiklik bo'yicha saralanmagan, uni yuqoridan pastga o'qib "birinchi mosi yutadi" deb o'ylash xato.

Marshrut turlari ham bor (ip-route(8)): oddiy `unicast`, `blackhole` (paket jim tashlanadi, mahalliy jo'natuvchi `EINVAL` oladi), `unreachable` (tashlanadi va ICMP host unreachable, mahalliy jo'natuvchi `EHOSTUNREACH`), `prohibit` (ICMP administratively prohibited, `EACCES`). Va `local` bilan `broadcast` yadro o'zi qo'shadigan turlar (18-darsdagi `ip route show table local`).

## Chuqurroq: next hop, metric va jadval ichi

### Next hop o'zi ham marshrut orqali yetilishi kerak

`via 203.0.113.9` qo'yish uchun gateway shu paytda on-link bo'lishi kerak, ya'ni qaysidir connected route bilan qoplanishi shart. Aks holda yadro marshrutni rad etadi: `Nexthop has invalid gateway`. Bu qoida router paketni qayerga chiqarishni (qaysi interfeys, qaysi MAC uchun ARP) hal qila olishi uchun: next hop IP'ning MAC'i ARP bilan topiladi (10-dars), shuning uchun u bir link ichida bo'lishi kerak. Yagona istisno: `onlink` bayrog'i (ip-route(8)): gateway on-link deb majburan e'lon qilinadi.

### Metric faqat teng prefix'lar orasida

Metric (preference) kichik qiymat afzal degani (ip-route(8)). Bir xil prefix uchun ikki yozuv yonma-yon turishi mumkin: biri asosiy, ikkinchisi zaxira. Asosiy yo'l o'chsa yozuv jadvaldan ketadi va zaxira yutadi. Lekin metric'ni longest match'ni "yengish" uchun ishlatib bo'lmaydi: `10.20.0.0/16` metric 900 bilan ham `10.0.0.0/8` metric 1 dan ustun.

### Default route'ni almashtirmasdan yozib yuborish

Longest match'ning oqibati: default route'ni o'chirmasdan, uni ikkita yarim bilan yopib qo'yish mumkin. `0.0.0.0/1` va `128.0.0.0/1` birgalikda butun manzil maydonini qoplaydi, ikkalasi `/0` dan uzunroq, shuning uchun default'dan ustun. VPN dasturlari bunday usuldan foydalanishi mumkin (hamma trafikni tunnelga yuborish, asl default'ni saqlagan holda). Bu laboratoriyada ham ko'rinadi (quyida), va aynan shu sabab VPN yoqilganda lokal tarmoqqa (masalan `10.0.0.0/8` ichidagi hamma narsaga) yo'l o'zgarishi mumkin.

### Katta jadval

Internet'dagi router'lar jadvalida juda ko'p prefix bor (31-33-darslar). Har paket uchun ro'yxatni boshidan oxirigacha aylanish sekin bo'lardi, shuning uchun real tizimlar prefix'larni maxsus tuzilmalarda (trie, apparat jadvallari) saqlaydi. Natija esa yuqoridagi qoida bilan bir xil: bu faqat tezlik masalasi. Mashqda oddiy chiziqli qidiruvni yozasiz.

## Misol: marshrut tanlash laboratoriyada

Birinchi qadam: bitta host (`l19h`) ikkita router bilan ulangan (`l19r1`, `l19r2`) va jadvalga uchta marshrut qo'shiladi. `ip route get` har nishon uchun yutgan yozuvni ko'rsatadi (chiqishning birinchi qatori ko'rsatilgan):

```bash
ip route add 10.0.0.0/8 via 192.0.2.1
ip route add 10.20.0.0/16 via 198.51.100.1
ip route add default via 192.0.2.1
ip route
for d in 10.5.5.5 10.20.1.1 8.8.8.8 192.0.2.1; do ip route get $d | head -1; done
```

```text
default via 192.0.2.1 dev v19a 
10.0.0.0/8 via 192.0.2.1 dev v19a 
10.20.0.0/16 via 198.51.100.1 dev v19b 
192.0.2.0/30 dev v19a proto kernel scope link src 192.0.2.2 
198.51.100.0/30 dev v19b proto kernel scope link src 198.51.100.2 
10.5.5.5 via 192.0.2.1 dev v19a src 192.0.2.2 uid 0 
10.20.1.1 via 198.51.100.1 dev v19b src 198.51.100.2 uid 0 
8.8.8.8 via 192.0.2.1 dev v19a src 192.0.2.2 uid 0 
192.0.2.1 dev v19a src 192.0.2.2 uid 0 
```

Ro'yxatda `default` birinchi turibdi, lekin u hech narsani yutmaydi: `10.20.1.1` `/16` orqali ikkinchi router'ga ketdi, `10.5.5.5` `/8` orqali birinchisiga, `8.8.8.8` (hech narsa mos emas) default orqali, `192.0.2.1` esa `via`siz: connected route yutdi. Xuddi shu jadval simulyatorda; kodda "mos kelganlar" va "tanlangani" ustunlari qoidani ochib beradi:

```net run
// l19h namespace'idagi jadvalning aynan o'zi, simulyatorda
const sim = new net.Sim({ seed: 1 });
const h = sim.host("h");
const r1 = sim.router("r1"), r2 = sim.router("r2");
sim.connect(h, r1, {}, { a: "192.0.2.2/30", b: "192.0.2.1/30" });
sim.connect(h, r2, {}, { a: "198.51.100.2/30", b: "198.51.100.1/30" });
h.route("10.0.0.0/8", "192.0.2.1");
h.route("10.20.0.0/16", "198.51.100.1");
h.route("0.0.0.0/0", "192.0.2.1");
net.table(h.routingTable());
const dsts = ["10.5.5.5", "10.20.1.1", "8.8.8.8", "192.0.2.1"];
net.table(dsts.map((d) => {
  const matches = h.routingTable().filter((r) => net.cidr(r.prefix).contains(d)).map((r) => r.prefix);
  const best = h.lookup(d)!;
  return { manzil: d, mos_kelganlar: matches.join(" "), tanlandi: best.prefix.toString(), via: best.via !== undefined ? net.ipv4.format(best.via) : "(on-link)" };
}));
```

```text
 prefix          | via          | iface | metric
-----------------+--------------+-------+--------
 192.0.2.0/30    |              | eth0  | 0
 198.51.100.0/30 |              | eth1  | 0
 10.0.0.0/8      | 192.0.2.1    |       | 1
 10.20.0.0/16    | 198.51.100.1 |       | 1
 0.0.0.0/0       | 192.0.2.1    |       | 1
 manzil    | mos_kelganlar                     | tanlandi     | via
-----------+-----------------------------------+--------------+--------------
 10.5.5.5  | 10.0.0.0/8 0.0.0.0/0              | 10.0.0.0/8   | 192.0.2.1
 10.20.1.1 | 10.0.0.0/8 10.20.0.0/16 0.0.0.0/0 | 10.20.0.0/16 | 198.51.100.1
 8.8.8.8   | 0.0.0.0/0                         | 0.0.0.0/0    | 192.0.2.1
 192.0.2.1 | 192.0.2.0/30 0.0.0.0/0            | 192.0.2.0/30 | (on-link)
```

`10.20.1.1` uchun uchta yozuv mos keldi (`/8`, `/16` va default), eng uzuni `/16` yutdi. Birinchi jadvalda connected route'lar (`metric 0`, `via` yo'q) va `route()` bilan qo'shilganlar (`metric 1`) ko'rinadi.

Endi haqiqiy paket qaysi yo'ldan ketishini tekshiramiz. Router'larda `tcpdump -i <interfeys> -nn -c1 'icmp[icmptype]==8 and dst host <manzil>'` ishlab turibdi, host'dan esa bitta `ping -c1 <manzil>` yuboriladi. Yordamchi skript har router ICMP echo ko'rganini sanaydi. Avval `10.20.1.0/24` yo'q:

```bash
ping -c1 10.5.5.5; ping -c1 10.20.1.1
ip route add 10.20.1.0/24 via 192.0.2.1
ping -c1 10.20.1.1; ping -c1 10.20.9.9
ip route add 10.20.1.1/32 via 198.51.100.1
ping -c1 10.20.1.1; ping -c1 10.20.1.2
ip route show | grep 10.20
```

```text
10.5.5.5: r1 1, r2 0
10.20.1.1: r1 0, r2 1
10.20.1.1: r1 1, r2 0
10.20.9.9: r1 0, r2 1
10.20.1.1: r1 0, r2 1
10.20.1.2: r1 1, r2 0
10.20.0.0/16 via 198.51.100.1 dev v19b 
10.20.1.0/24 via 192.0.2.1 dev v19a 
10.20.1.1 via 198.51.100.1 dev v19b 
```

Har qator "nishon: router'larda ko'ringan echo soni". `10.20.1.1` uch bosqichda uch xil yo'ldan ketdi: avval `/16` bo'yicha `r2` ga, `/24` qo'shilgach `r1` ga (qolgan `10.20.9.9` hamon `r2` da, chunki u faqat `/16` ga tushadi), `/32` qo'shilgach yana `r2` ga, qo'shni `10.20.1.2` esa `/24` bo'yicha `r1` da qoldi. Aniq marshrut aynan o'z nishonlarini oldi, qolganlariga tegmadi.

Endi metric, next hop va marshrut turlari:

```bash
ip route add 203.0.113.0/24 via 192.0.2.1 metric 100
ip route add 203.0.113.0/24 via 198.51.100.1 metric 50
ip route show 203.0.113.0/24
ip route get 203.0.113.9 | head -1
ip route add 10.9.0.0/16 via 203.0.113.9
```

```text
203.0.113.0/24 via 198.51.100.1 dev v19b metric 50 
203.0.113.0/24 via 192.0.2.1 dev v19a metric 100 
203.0.113.9 via 198.51.100.1 dev v19b src 198.51.100.2 uid 0 
Error: Nexthop has invalid gateway.
```

Ikki yozuv yonma-yon, `metric 50` yutdi. `203.0.113.9` hech bir connected route bilan qoplanmaydi, shuning uchun u gateway bo'la olmadi.

```bash
ip route add blackhole 10.20.30.0/24
ip route add unreachable 10.20.40.0/24
ping -c1 -W1 10.20.30.7
ping -c1 -W1 10.20.40.7
ip route add 0.0.0.0/1 via 198.51.100.1
ip route add 128.0.0.0/1 via 198.51.100.1
for d in 8.8.8.8 10.5.5.5; do ip route get $d | head -1; done
```

```text
ping: connect: Invalid argument
ping: connect: No route to host
8.8.8.8 via 198.51.100.1 dev v19b src 198.51.100.2 uid 0 
10.5.5.5 via 192.0.2.1 dev v19a src 192.0.2.2 uid 0 
```

`blackhole` va `unreachable` mahalliy jo'natuvchiga `EINVAL` va `EHOSTUNREACH` qaytardi (ip-route(8) shuni va'da qiladi). `0.0.0.0/1` va `128.0.0.0/1` qo'shilgach, default route o'chirilmagan bo'lsa ham, `8.8.8.8` ikkinchi router orqali ketdi: ikki `/1` default'dan uzunroq. `10.5.5.5` esa hamon `/8` orqali birinchi router'ga ketdi, chunki `/8` ikki `/1` dan ham uzunroq: VPN default'ni egallagan paytda ham aniqroq ichki marshrutlar yutadi.

Endi aniq marshrut yo'qligi qanday zarar beradi: markaziy router `r0` da faqat `10.20.0.0/16` bor, filial `10.20.1.0/24` esa `rb` orqasida. `ra` ning jadvalida `10.0.0.0/8` hamma narsani `r0` ga qaytaradi.

```net run
// Aniqroq marshrut trafikni olib ketadi: r0 ning jadvali va ikki yo'nalish
const sim = new net.Sim({ seed: 1 });
const c = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const r0 = sim.router("r0"), ra = sim.router("ra"), rb = sim.router("rb");
const sa = sim.host("sa", { ip: "10.20.2.5/24", gateway: "10.20.2.1" });
const sb = sim.host("sb", { ip: "10.20.1.5/24", gateway: "10.20.1.1" });
sim.connect(c, r0, { delay: 1 }, { b: "10.0.0.1/24" });
sim.connect(r0, ra, { delay: 1 }, { a: "172.16.0.1/30", b: "172.16.0.2/30" });
sim.connect(r0, rb, { delay: 1 }, { a: "172.16.1.1/30", b: "172.16.1.2/30" });
sim.connect(ra, sa, { delay: 1 }, { a: "10.20.2.1/24" });
sim.connect(rb, sb, { delay: 1 }, { a: "10.20.1.1/24" });
ra.route("10.0.0.0/8", "172.16.0.1"); rb.route("10.0.0.0/8", "172.16.1.1");
r0.route("10.20.0.0/16", "172.16.0.2");            // 10.20/16 ra tomonga
const results: Record<string, string>[] = [];
function probe(label: string, dst: string, at: number) {
  sim.after(at, () => {
    const fa = ra.forwarded, fb = rb.forwarded;
    c.ping(dst, {}, (r: { rtt: number; from: string; type: string }) => {
      results.push({ bosqich: label, nishon: dst, javob: `${r.type} ${r.from}`, ra_ga_ketdi: String(ra.forwarded - fa), rb_ga_ketdi: String(rb.forwarded - fb) });
    });
  });
}
probe("faqat /16", "10.20.1.5", 10);
probe("faqat /16", "10.20.2.5", 100);
sim.at(200, () => r0.route("10.20.1.0/24", "172.16.1.2"));   // aniqroq marshrut qo'shildi
probe("/24 qo'shildi", "10.20.1.5", 300);
probe("/24 qo'shildi", "10.20.2.5", 400);
sim.run();
net.table(results);
```

```text
 bosqich       | nishon    | javob                    | ra_ga_ketdi | rb_ga_ketdi
---------------+-----------+--------------------------+-------------+-------------
 faqat /16     | 10.20.1.5 | time-exceeded 172.16.0.2 | 31          | 0
 faqat /16     | 10.20.2.5 | echo-reply 10.20.2.5     | 2           | 0
 /24 qo'shildi | 10.20.1.5 | echo-reply 10.20.1.5     | 0           | 2
 /24 qo'shildi | 10.20.2.5 | echo-reply 10.20.2.5     | 2           | 0
```

Birinchi qatorda `10.20.1.5` ga ping javob o'rniga `time-exceeded` oldi va `ra` 31 ta paket uzatdi: `r0` paketni `/16` bo'yicha `ra` ga beradi, `ra` da `10.20.1.0/24` yo'q va `10.0.0.0/8` uni `r0` ga qaytaradi, `r0` yana `ra` ga yuboradi. Bu **marshrutlash sirtmog'i**: uni faqat paket header'idagi TTL to'xtatdi (16-dars; TTL nolga yetganda router ICMP time exceeded yuboradi, 21-22-darslar). Ikkinchi qatorda `10.20.2.5` normal yetdi. `/24` qo'shilgach `10.20.1.5` ga paket to'g'ri `rb` ga ketdi (`rb_ga_ketdi 2`: so'rov va javob), qolgan trafik esa o'zgarmadi.

### Mashq: longest prefix match

`lookup` funksiyasini yozing: jadval va nishon berilsa, yuqoridagi qoida bo'yicha yozuvni tanlasin. Starter jadvaldagi birinchi mos yozuvni qaytaradi, shuning uchun default birinchi turganda hamma narsa unga ketadi:

```net run
type Route = { prefix: string; via: string; metric: number };

// Marshrut jadvalidan nishon manzil uchun route tanlang: mos kelganlar ichidan eng uzun prefix,
// prefix teng bo'lsa eng kichik metric. Hech narsa mos kelmasa null.
function lookup(table: Route[], dst: string): Route | null {
  // TODO: starter jadvaldagi birinchi mos yozuvni qaytaradi, jadval tartibiga bog'liq.
  for (const r of table) if (net.cidr(r.prefix).contains(dst)) return r;
  return null;
}

const table: Route[] = [
  { prefix: "0.0.0.0/0", via: "192.0.2.1", metric: 100 },
  { prefix: "10.0.0.0/8", via: "192.0.2.1", metric: 100 },
  { prefix: "10.20.0.0/16", via: "198.51.100.1", metric: 100 },
  { prefix: "10.20.1.0/24", via: "192.0.2.1", metric: 100 },
];
for (const d of ["10.20.1.7", "10.20.9.9", "10.5.5.5", "8.8.8.8"]) console.log(d, "->", lookup(table, d)?.prefix);
```

```net test
const R = (prefix: string, via: string, metric = 1): Route => ({ prefix, via, metric });
check("eng uzun prefix yutadi (jadval tartibi muhim emas)", () => {
  const t = [R("10.0.0.0/8", "A"), R("10.20.0.0/16", "B"), R("10.20.1.0/24", "C")];
  return lookup(t, "10.20.1.9")?.via === "C" && lookup([...t].reverse(), "10.20.1.9")?.via === "C" && lookup(t, "10.20.2.9")?.via === "B";
});
check("default route faqat boshqasi mos kelmaganda ishlaydi", () => {
  const t = [R("0.0.0.0/0", "GW"), R("172.16.0.0/12", "LAN")];
  return lookup(t, "172.20.1.1")?.via === "LAN" && lookup(t, "1.1.1.1")?.via === "GW" && lookup(t, "172.32.0.1")?.via === "GW";
});
check("prefix teng bo'lsa kichik metric yutadi", () => {
  const t = [R("203.0.113.0/24", "slow", 100), R("203.0.113.0/24", "fast", 50), R("203.0.113.0/24", "mid", 70)];
  return lookup(t, "203.0.113.9")?.via === "fast";
});
check("metric prefix uzunligidan muhim emas: uzunroq prefix katta metric bilan ham yutadi", () => {
  const t = [R("10.0.0.0/8", "short", 1), R("10.20.0.0/16", "long", 900)];
  return lookup(t, "10.20.5.5")?.via === "long";
});
check("/32 host route /24 ichida", () => {
  const t = [R("192.168.5.0/24", "net"), R("192.168.5.77/32", "host")];
  return lookup(t, "192.168.5.77")?.via === "host" && lookup(t, "192.168.5.78")?.via === "net";
});
check("hech narsa mos kelmasa null", () => lookup([R("10.0.0.0/8", "A")], "11.0.0.1") === null && lookup([], "10.0.0.1") === null);
```

Starter chiqishida to'rtala nishon `0.0.0.0/0` ga tushdi, chunki default jadvalda birinchi va hammaga mos. To'g'ri yechimda `10.20.1.7` uchun `10.20.1.0/24`, `10.20.9.9` uchun `10.20.0.0/16`, `10.5.5.5` uchun `10.0.0.0/8` chiqadi, `8.8.8.8` uchun default.

## Qachon qo'llamaslik kerak

- **"Jadvalda birinchi mos yozuv yutadi."** Faqat ba'zi firewall qoidalarida shunday. Marshrutlashda tartib emas, prefix uzunligi yutadi. `ip route` ro'yxatini yuqoridan pastga o'qib xulosa chiqarmang, `ip route get` ishlating.
- **Metric bilan aniq marshrutni yengishga urinish.** Metric faqat teng prefix'lar orasida hal qiladi. Aniq prefix'ni "ustun qilish" uchun uni aniqroq (uzunroq) qiling yoki policy routing ishlating (35-dars).
- **Default route'ni hamma joyga qo'yish.** Ikki router bir-biriga default ko'rsatsa, noma'lum nishonlar sirtmoqqa tushadi (bu darsda ko'rdik, TTL tugaguncha). Default'ni faqat ortga yo'l yo'q joyga (yoki yuqoriga) qo'ying.
- **Aniq marshrutni e'tiborsiz qoldirish.** Bitta `/32` yoki `/24` butun trafikning bir qismini boshqa yo'lga burishi mumkin. Jadvalni o'zgartirganda `ip route get` bilan har muhim nishonni tekshiring.
- **VPN yoki konteyner tarmog'i yoqilganda jadval o'zgarmaydi deb o'ylash.** Ular o'z marshrutlarini qo'shadi (ko'pincha aniq prefix'lar yoki ikkita `/1`), natijada avvalgi yo'llar o'zgaradi. Kesishgan prefix'lar (17-dars) shu yerda xato beradi.
- **`blackhole` va `unreachable`ni almashtirish.** Birinchisi jim tashlaydi (diagnostikani qiyinlashtiradi, lekin hujum paytida ICMP hosil qilmaydi), ikkinchisi ICMP qaytaradi (ulanish tez xato bilan tugaydi). Maqsadga qarab tanlang.

## Production'da

- Qaror tashxisi: `ip route get <manzil>` (qaysi yozuv yutdi, qaysi interfeys va source manzil), `ip route get fibmatch <manzil>` (aynan qaysi yozuv). Butun jadval: `ip route` yoki `ip -4 route show table all`.
- Marshrutni bevosita sinash: `traceroute -n <manzil>` yoki `mtr -n` (22-dars) har hop'ni ko'rsatadi. Sirtmoq belgisi: ketma-ket hop'larda ikki manzil navbatma-navbat takrorlanadi.
- "Network is unreachable" (`ENETUNREACH`) darhol qaytsa, mos marshrut yo'q; timeout bo'lsa, marshrut bor, lekin yo'lda nimadir tashlayapti. Ularni farqlash tashxis yo'nalishini tanlaydi (63-dars).
- Marshrut qo'shishdan oldin kesishish va aniq prefix'lar ta'sirini hisoblang: yangi `/16` ichida eski `/24` bor-yo'qligini tekshiring. Kubernetes va VPN muhitida `ip route` ni o'zgarishdan oldin va keyin saqlab solishtiring.
- Route turlari bilan nazorat: ichki xizmatni vaqtincha o'chirish uchun `blackhole`, tez xato uchun `unreachable`. O'zgarishlar qayta yuklashda saqlanmasligini unutmang (`ip route` o'zgarishlari vaqtinchalik, doimiy sozlash tarmoq boshqaruv vositasida).
- Kernelning chiquvchi manzil tanlashi marshrutga bog'liq: `src` maydoni `ip route get` da ko'rinadi. Ko'p interfeysli serverda noto'g'ri `src` odatda noto'g'ri marshrutning belgisi.

## Xulosa

- Har IP qurilma routing table'ga ega: yozuvlar prefix, next hop (yoki interfeys), metric. Qaror har paket va har hop uchun alohida qilinadi.
- Tanlash: nishonga mos kelmaganlar tashlanadi, qolganlardan eng uzun prefix yutadi, teng bo'lsa kichik metric (RFC 1812 5.2.4.3). Hech narsa mos kelmasa nishon unreachable.
- Uzunroq prefix metric'dan va jadval tartibidan ustun. Shuning uchun aniq `/24` yoki `/32` trafikni burib yuboradi, default esa faqat boshqa hech narsa mos kelmaganda ishlaydi.
- `ip route get <manzil>` "qaysi yozuv yutdi" savoliga javob beradi. next hop on-link bo'lishi shart (`Nexthop has invalid gateway`), `blackhole` va `unreachable` marshrut turlari trafikni jim yoki ICMP bilan to'xtatadi.
- Aniq marshrut yetishmasa yoki default noto'g'ri qo'yilsa, marshrutlash sirtmog'i paydo bo'ladi; uni TTL to'xtatadi va ICMP time exceeded bilan tugaydi.
