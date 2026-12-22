---
n: 17
slug: cidr
title: "Manzillash: CIDR, subnet mask, subnetting"
summary: "IPv4 manzilning tarmoq va host qismi, subnet mask va prefix uzunligi, CIDR yozuvi va classful manzillashdan o'tish sababi. Host birinchi qarorni (on-link yoki gateway) mask bo'yicha qanday qilishi Linux'da `ip route get` bilan ko'rsatiladi, subnetting va VLSM, network va broadcast manzillar, /31 va /32, prefix'larni birlashtirish (aggregation) va kesishgan CIDR'lar laboratoriyada hisoblanadi. Mashqda parent prefix ichidan turli o'lchamli subnet'larni tekislab ajratadigan allocator yoziladi."
duration: 45
sources:
  - id: rfc4632
    note: "2-bo'lim (classful manzillash, Class A/B/C), 3.1 (prefix yozuvi va prefix o'lchamlari jadvali: /24, /25, /30, /31, /32), 5.1 (longest-match qoidasi), 5.2 (aggregation misoli)"
  - id: rfc950
    note: "2.1: subnet mask, subnet maydonidagi hamma nol va hamma bir qiymatlarini fizik subnet'ga bermaslik tavsiyasi, host qismining hamma nol va hamma bir qiymatlari; 2.2: host local va gateway orqali yetkazishni mask bilan hal qiladi"
  - id: kurose
    note: "4-bob (Network Layer): IPv4 manzillash, subnet va CIDR, manzil prefix'ini aggregation qilish"
  - id: rfc3021
    note: "/31 prefiksli point-to-point linklar: tarmoq va broadcast manzili yo'q"
quiz:
  - q: "Mashina `10.0.0.77/24` bilan sozlangan, gateway `10.0.0.1`. U `10.0.1.5` ga paket yubormoqchi. Nima bo'ladi?"
    options:
      - "10.0.1.5 uchun ARP so'raydi: ikkala manzil 10.0 bilan boshlangani uchun ular bir tarmoqda"
      - "10.0.1.5 o'z subnet'idan tashqarida, shuning uchun paket gateway 10.0.0.1 ga yuboriladi"
      - "Paketni tashlaydi: mashinada 10.0.1.0/24 uchun alohida marshrut yozuvi mavjud emas"
      - "Paketni broadcast qiladi: /24 dan tashqaridagi manzil shu yo'l bilan qidiriladi"
    answer: 1
    explain: "Host hamma qarorni mask bilan qiladi: manzil va mask AND qilinib, `10.0.0.0/24` chiqadi; 10.0.1.5 unga kirmaydi, demak default gateway orqali ketadi (laboratoriyadagi `ip route get` chiqishi shuni ko'rsatdi). Birinchi ikki oktet bir xil bo'lishi hech narsani anglatmaydi, marshrut default route orqali topiladi. Broadcast ishlatilmaydi."
  - q: "Xuddi shu mashinada mask xato qilib `/23` qo'yildi (`10.0.0.77/23`). `10.0.1.5` hozir boshqa tarmoqda (router orqasida) turibdi. Nima kuzatiladi?"
    options:
      - "Hech narsa o'zgarmaydi: /23 da ham 10.0.1.5 tashqarida va paket gateway orqali ketadi"
      - "Mashina kamida bitta javobsiz ARP'dan so'ng mask'ni avtomatik /24 ga qaytaradi"
      - "U 10.0.1.5 ni o'z subnet'ida deb biladi, ARP so'raydi va javob olmaydi"
      - "Router mask xatosini sezib, proxy sozlamasisiz ham paketni o'zi yetkazib beradi"
    answer: 2
    explain: "/23 manzillarni 10.0.0.0 - 10.0.1.255 ni qoplaydi, shuning uchun host 10.0.1.5 ni on-link deb biladi va gateway'ga bermaydi. Boshqa segmentdagi mashina ARP so'roviga javob bermaydi (ARP broadcast router'dan o'tmaydi, 10-dars). Bu mask nomuvofiqligining klassik belgisi: bir tomonga ishlaydi, ikkinchi tomonga ishlamaydi."
  - q: "`172.16.37.200/21` manzili qaysi subnet'ga tegishli?"
    options:
      - "172.16.37.0/21"
      - "172.16.36.0/21"
      - "172.16.0.0/21"
      - "172.16.32.0/21"
    answer: 3
    explain: "/21 mask 255.255.248.0: uchinchi oktetning yuqori 5 biti tarmoq qismi. 37 = 00100101, mask 11111000 bilan AND qilsak 00100000 = 32. Tarmoq 172.16.32.0/21, oxirgi manzil 172.16.39.255. Blok o'lchami 8 ta /24 bo'lgani uchun uchinchi oktet 8 ning karralisidan boshlanadi: 32, 40, ..."
  - q: "Bitta VPC'da eng ko'pi bilan 400 ta host bo'ladigan subnet kerak (network va broadcast hisobga olinadi). Eng kichik yetarli prefix qaysi?"
    options:
      - "/23"
      - "/24"
      - "/22"
      - "/25"
    answer: 0
    explain: "400 host + network va broadcast = 402 manzil. 2^8 = 256 yetmaydi, 2^9 = 512 yetadi, ya'ni host qismi 9 bit va prefix 32 - 9 = /23. /24 da 254 host sig'adi, /22 sig'adi, lekin ikki barobar ortiqcha."
  - q: "Quyidagi prefix to'plamlaridan qaysi biri bitta prefix'ga birlashadi (aggregation)?"
    options:
      - "10.20.0.0/24, 10.20.1.0/24, 10.20.2.0/24, 10.20.3.0/24: 10.20.0.0/22"
      - "10.20.1.0/24, 10.20.2.0/24: 10.20.0.0/23"
      - "10.20.1.0/24, 10.20.2.0/24, 10.20.3.0/24, 10.20.4.0/24: 10.20.0.0/21"
      - "10.20.0.0/24, 10.20.2.0/24: 10.20.0.0/23"
    answer: 0
    explain: "Birlashtirish uchun bloklar qo'shni bo'lib, katta blokning chegarasiga tekislangan bo'lishi kerak. 0-3 to'rtta /24 aynan 10.20.0.0/22 ni to'ldiradi. 1 va 2 qo'shni, lekin ikki xil /23 ga tegishli. 1-4 to'rtta /24 ni qamrab oluvchi eng kichik umumiy prefix /21 (sakkizta /24) bo'lardi: u begona manzillarni ham qoplaydi. 0 va 2 orasida 10.20.1.0/24 yetishmaydi."
  - q: "Kubernetes klasteri `--pod-network-cidr=10.0.0.0/16` bilan yaratildi, ofis tarmog'i `10.0.8.0/22` VPN orqali ulangan. Bu qanday muammo beradi?"
    options:
      - "Muammo yo'q: /22 va /16 uzunligi har xil bo'lgani uchun ular alohida tarmoq hisoblanadi"
      - "Prefix'lar kesishadi: ofisning 10.0.8.0/22 tarmog'i pod CIDR'i ichida qoladi"
      - "Faqat broadcast ishlamay qoladi, unicast trafik esa ikkala tomonga odatdagidek boradi"
      - "VPN kesishgan manzillarni avtomatik NAT qiladi, shuning uchun to'qnashuv yuz bermaydi"
    answer: 1
    explain: "10.0.8.0/22 = 10.0.8.0 - 10.0.11.255, bu 10.0.0.0/16 ichida. Kesishgan prefix'lar bir manzilni ikki joyga tegishli qiladi: kimdir 10.0.9.4 ga yuborganda paket pod'ga yoki ofisga ketishi marshrutlash tartibiga bog'liq bo'ladi (19-dars). Yechim: klaster yaratilishidan oldin barcha ulanadigan tarmoqlar kesishmasligini tekshirish, chunki pod CIDR'ni keyin o'zgartirish qimmat."
task:
  title: "VLSM allocator: parent ichidan subnet'lar ajratish"
  prompt: |
    `allocate(parent, hosts)` funksiyasini yozing. `parent` - CIDR (masalan `"10.20.0.0/16"`), `hosts` - har kerakli subnet uchun host soni (tartibsiz).

    - Har so'rovga host soni uchun yetarli eng kichik subnet ajrating. Subnet'da host soni `2^k - 2` (network va broadcast ajratiladi), eng kichik subnet `/30`.
    - Natija so'rovlar tartibida qaytadi (`result[i]` - `hosts[i]` uchun CIDR).
    - Subnet'lar o'z o'lchamiga tekislangan bo'lishi (network manzil blok o'lchamining karralisi), parent ichida va bir-biri bilan kesishmasligi kerak.
    - Eng katta subnet'larni birinchi joylashtiring, shunda tekislash uchun bo'sh joy kam yo'qoladi.
    - Hammasi parent'ga sig'masa `null` qaytaring.

    Starter hamma subnet'ni `/30` qiladi va tartibni o'zgartirmaydi; testlar o'lcham, tekislash, kesishmaslik va `null` holatini tekshiradi.
  lang: ts
  starter: |
    // parent prefix ichidan har so'rovga (kerakli host soni) mos subnet ajrating.
    // Natija so'rovlar tartibida, masalan ["10.20.0.0/23", ...]; sig'masa null.
    // Qoida: subnet'da host soni = 2^k - 2 (network va broadcast ajratiladi), eng kichigi /30.
    function allocate(parent: string, hosts: number[]): string[] | null {
      const p = net.cidr(parent);
      let cursor = p.network;
      const out: string[] = [];
      for (const h of hosts) {
        // TODO: kerakli bitlar sonini toping (host + 2 sig'adigan eng kichik 2^k, k >= 2)
        const bits = 2;
        // TODO: kursorni blok o'lchamiga tekislang va eng katta bloklarni birinchi joylashtiring
        out.push(`${net.ipv4.format(cursor)}/${32 - bits}`);
        cursor += 2 ** bits;
        if (cursor > p.broadcast + 1) return null;
      }
      return out;
    }

    console.log(allocate("10.20.0.0/16", [60, 500, 2, 120]));
    console.log(allocate("192.0.2.0/24", [100, 100, 10]));
  solution: |
    // parent prefix ichidan har so'rovga (kerakli host soni) mos subnet ajrating.
    // Natija so'rovlar tartibida, masalan ["10.20.0.0/23", ...]; sig'masa null.
    // Qoida: subnet'da host soni = 2^k - 2 (network va broadcast ajratiladi), eng kichigi /30.
    function allocate(parent: string, hosts: number[]): string[] | null {
      const p = net.cidr(parent);
      const need = hosts.map((h, i) => ({ i, bits: Math.max(2, Math.ceil(Math.log2(h + 2))) }));
      need.sort((a, b) => b.bits - a.bits || a.i - b.i); // eng katta bloklar birinchi: tekislash yo'qotishi kam
      const out: string[] = new Array(hosts.length);
      let cursor = p.network;
      for (const n of need) {
        const size = 2 ** n.bits;
        cursor = Math.ceil(cursor / size) * size; // blok o'z o'lchamining karrali manzilidan boshlanishi shart
        if (cursor + size - 1 > p.broadcast) return null;
        out[n.i] = `${net.ipv4.format(cursor)}/${32 - n.bits}`;
        cursor += size;
      }
      return out;
    }

    console.log(allocate("10.20.0.0/16", [60, 500, 2, 120]));
    console.log(allocate("192.0.2.0/24", [100, 100, 10]));
  solutionNotes: |
    - Kerakli bitlar soni `ceil(log2(host + 2))`, kamida 2 (`/30`). Masalan 500 host uchun 502 manzil kerak, `2^9 = 512` yetadi: host qismi 9 bit, prefix `/23`.
    - Subnet network manzili o'z o'lchamining karralisi bo'lishi shart (`/23` blok 512 ning karralisidan boshlanadi). Shuning uchun kursor har bloqdan oldin `ceil(cursor / size) * size` bilan tekislanadi.
    - Eng kattalarni birinchi joylashtirish tekislashdagi bo'sh joyni kamaytiradi: kichik blok keyin kelsa, u tekislash chegarasiga o'z-o'zidan tushadi.
    - Natijani so'rov indeksida saqlash uchun saralashdan oldin indeks eslab qolinadi (`i`). Sig'maslikni `cursor + size - 1 > parent.broadcast` tekshiradi.
    - `Math.log2` ikkining darajalari uchun aniq, shuning uchun `ceil` to'g'ri ishlaydi.
  checklist:
    - "Bitlar soni ceil(log2(host + 2)) bilan topiladi, kamida 2"
    - "Eng katta bloklar birinchi joylashtiriladi"
    - "Kursor har blok o'lchamiga tekislanadi"
    - "Natija so'rovlar tartibida qaytadi"
    - "Parent'ga sig'masa null"
---

## Muammo

Yangi Kubernetes klasteri yaratildi: pod'lar uchun `10.0.0.0/16`, ofis tarmog'iga VPN orqali ulanish `10.0.8.0/22`. Bir hafta o'tib ofisdagi ichki servisga ulanish ba'zan pod'ga tushib qolayotgani ma'lum bo'ladi. Boshqa holat: mashina `10.0.0.77` manzilda, `10.0.1.5` ga ping ishlamayapti, chunki kimdir maskni `/24` o'rniga `/23` qilib qo'ygan. Yoki oddiyroq: yangi subnet kerak, 400 ta host uchun qaysi prefix yetadi va bu blokni parent tarmoqning qayeriga qo'yish mumkin?

Uchala holat bitta mavzudan: IPv4 manzil qanday tarmoq va host qismlariga bo'linadi, bu bo'linishni mask va prefix uzunligi qanday belgilaydi va undan qanday qarorlar chiqadi. Manzillash noto'g'ri qilinsa, keyin uni o'zgartirish qimmat: klasterni qayta yaratish, tarmoqlarni qayta raqamlash, VPN'larni qayta sozlash.

## Asosiy g'oya

IPv4 manzil 32 bit. U ikki qismga bo'linadi: **tarmoq qismi** (prefix, qaysi tarmoq) va **host qismi** (shu tarmoqdagi qaysi qurilma). Bo'linish joyini **prefix uzunligi** aytadi: `10.20.4.0/22` ning dastlabki 22 biti tarmoq, qolgan 10 bit host. Shu bo'linishning ikkinchi yozuvi - **subnet mask**: tarmoq bitlari `1`, host bitlari `0` bo'lgan 32 bit. `/22` uchun `255.255.252.0`.

Mask bilan ikki ish qilinadi. Birinchisi, manzil va maskni bit bo'yicha AND qilish tarmoq manzilini beradi: `10.20.7.250 AND 255.255.252.0 = 10.20.4.0`. Ikkinchisi, ikki manzil bir tarmoqda ekanini tekshirish: ikkalasining tarmoq qismi teng bo'lsa, ular bir tarmoqda (bir link'da, ARP bilan to'g'ridan-to'g'ri yetishadi, 10-dars).

Ikkinchi ish host uchun eng muhim qaror. Paket yuborishdan oldin host nishon manzilni o'z mask'i bilan tekshiradi: nishon o'z subnet'imda bo'lsa, ARP orqali to'g'ridan yuboradi; bo'lmasa paket gateway'ga (router'ga) beriladi. Boshqa qaror yo'q: host nishon qayerda ekanini bilmaydi, faqat o'z mask'iga qaraydi. Shuning uchun noto'g'ri mask paketni noto'g'ri joyga yuboradi (quyida laboratoriyada ko'ramiz).

### Classful tarixi va CIDR

Dastlab manzil sinfi uning birinchi bitlaridan aniqlanardi: Class A (`/8`, 16 million manzil), Class B (`/16`, 65536) va Class C (`/24`, 256) (RFC 4632, 2 va 3.1-bo'limlar). Bu qat'iy uch o'lcham edi: 300 ta hostli tashkilot Class C'ga sig'maydi va Class B olardi, 65 mingdan 300 tasini ishlatib. Class B tez tugadi, marshrut jadvallari esa har sinf uchun alohida yozuv bilan o'sdi. RFC 4632 bu inqirozni va CIDR (Classless Inter-Domain Routing) ga o'tishni tasvirlaydi: prefix uzunligi istalgan qiymat (`/0` dan `/32` gacha) bo'lishi mumkin, sinf tushunchasi yo'qoladi va ketma-ket prefix'lar bitta yozuvga birlashtiriladi. Bugun `/8`, `/16`, `/24` faqat oddiy prefix uzunliklari, maxsus ma'nosi yo'q.

### Subnetting

**Subnetting** - katta blokni kichiklariga bo'lish: host qismidan bitlarni tarmoq qismiga olish. RFC 950 shu ishni birinchi bo'lib standartlashtirgan: tashkilot o'z tarmoq blokini ichki subnet'larga bo'ladi va host har bir qarorni maskka qarab qiladi. `10.20.0.0/16` dan `/18` olinsa, to'rtta teng subnet chiqadi: `10.20.0.0/18`, `10.20.64.0/18`, `10.20.128.0/18`, `10.20.192.0/18`. Har qo'shimcha bit blokni ikkiga bo'ladi.

## Chuqurroq: o'lchamlar, tekislash va aggregation

### Prefix o'lchami

`/p` prefix `2^(32 - p)` manzilni qoplaydi. Oddiy subnet'da ikki manzil ajratiladi: hamma host bitlari `0` bo'lgan **network manzil** (tarmoqning o'zi) va hamma `1` bo'lgan **broadcast manzil** (tarmoqdagi hammaga). Shuning uchun host uchun `2^(32 - p) - 2` manzil qoladi:

| Prefix | Manzillar | Host uchun | Izoh |
|---|---|---|---|
| /24 | 256 | 254 | an'anaviy Class C o'lchami |
| /25 | 128 | 126 | |
| /27 | 32 | 30 | |
| /30 | 4 | 2 | eski point-to-point link'lar |
| /31 | 2 | 2 | point-to-point (RFC 3021) |
| /32 | 1 | 1 | bitta host (host route) |

`/31` da host bitlari bitta: ikkala manzil ham host. RFC 3021 bunday prefix'ni point-to-point link'da ishlatishni ruxsat etadi: `/30` to'rt manzil sarflaydi, `/31` ikkita. Broadcast yo'qligi uchun u link'da yo'naltirilgan broadcast ishlamaydi. `/32` esa bitta manzilni bildiradi: loopback interfeys, host route va marshrut jadvalidagi aniq yozuvlar uchun.

RFC 950 subnet maydonidagi hamma nol va hamma bir qiymatlarini fizik subnet'ga bermaslikni tavsiya qilgan (u vaqtdagi noaniqlik tufayli); CIDR zamonida prefix'ni bo'lishda bunday cheklov yo'q va kutubxonadagi `net.cidr` ham ularni oddiy prefix deb hisoblaydi. Maskning uzluksizligi ham muhim: RFC 950 mask bitlari ketma-ket bo'lishini tavsiya qiladi (`11110000`, `10101010` emas), CIDR prefix yozuvi esa faqat shunday maskni ifodalay oladi.

### Tekislash va VLSM

Prefix chegarasi o'z o'lchamiga tekislangan bo'lishi shart: `/23` blok 512 manzilning karralisidan boshlanadi (`10.20.2.0` mumkin, `10.20.1.0` mumkin emas). Shuning uchun `10.20.1.0/23` degan yozuv noto'g'ri: host bitlari nolga teng emas. Linux'da `ip route add 10.0.5.1/24 ...` shu sababli `Invalid prefix for given prefix length` xatosi beradi, Python `ipaddress` esa `has host bits set` deydi.

**VLSM** (variable-length subnet masks) - bir parent ichida turli o'lchamli subnet'lar: 500 hostli tarmoqqa `/23`, 120 hostliga `/25`, ikkita router orasidagi link'ga `/30`. Qoida: eng katta subnet'larni birinchi joylashtiring. Kichik blokni oldin qo'ysangiz, keyingi katta blok tekislash uchun bo'sh joyni tashlab o'tadi. Mashqda aynan shuni yozasiz.

### Aggregation va kesishish

CIDR'ning ikkinchi foydasi: qo'shni va tekislangan prefix'larni bitta yozuvga birlashtirish (route aggregation, supernetting). To'rtta ketma-ket `/24` (`10.20.0.0` dan `10.20.3.0` gacha) bitta `10.20.0.0/22` bo'ladi. Tekislanmagan to'rtta (`10.20.1.0` dan `10.20.4.0`) bitta prefix'ga sig'maydi: ularni qoplaydigan eng kichik prefix `/21` bo'lib, begona manzillarni ham o'z ichiga oladi. Aggregation Internet marshrut jadvalini kichik saqlaydi (31-33-darslar), ichki tarmoqda esa marshrut sonini kamaytiradi.

Teskari tomon: ikkita prefix **kesishishi** mumkin. Ikki CIDR blokdan biri ikkinchisining ichida yotadi yoki ular umuman kesishmaydi (bloklar tekislangan, shuning uchun qisman kesishish bo'lmaydi). Kesishgan prefix'lar bir manzilni ikki joyga tegishli qiladi: pod CIDR va ofis tarmog'i muammosi shu. Qaysi marshrut yutishini routing table hal qiladi (19-dars), lekin to'g'ri yechim kesishmaydigan reja.

## Misol: mask, subnet va aggregation laboratoriyada

Birinchi qadam, Linux nima qilishini ko'rish. `l17a` namespace'ida `10.0.0.77/24` manzil beramiz, mask bo'yicha qaror `ip route get` bilan ko'rinadi. Keyin xuddi shu manzilni `/23` qilamiz:

```bash
ip addr add 10.0.0.77/24 dev v17a
ip route
ip route get 10.0.1.5
ip route add default via 10.0.0.1
ip route get 10.0.1.5
ip route get 10.0.0.200
```

```text
10.0.0.0/24 dev v17a proto kernel scope link src 10.0.0.77 
RTNETLINK answers: Network is unreachable
10.0.1.5 via 10.0.0.1 dev v17a src 10.0.0.77 uid 0 
    cache 
10.0.0.200 dev v17a src 10.0.0.77 uid 0 
    cache 
```

Manzil qo'shilishi bilan yadro o'zi `10.0.0.0/24 dev v17a ... scope link` marshrutini yaratdi: bu "shu subnet to'g'ridan-to'g'ri yetib boriladi" degani. Gateway yo'q paytda `10.0.1.5` ga marshrut yo'q (`Network is unreachable`). Default route qo'shilgach `10.0.1.5` `via 10.0.0.1` ketadi, `10.0.0.200` esa `via`siz, to'g'ridan.

```bash
ip addr del 10.0.0.77/24 dev v17a ; ip route flush all
ip addr add 10.0.0.77/23 dev v17a
ip route add default via 10.0.0.1
ip route
ip route get 10.0.1.5
ip route get 10.0.2.5
```

```text
default via 10.0.0.1 dev v17a 
10.0.0.0/23 dev v17a proto kernel scope link src 10.0.0.77 
10.0.1.5 dev v17a src 10.0.0.77 uid 0 
    cache 
10.0.2.5 via 10.0.0.1 dev v17a src 10.0.0.77 uid 0 
    cache 
```

Endi `10.0.1.5` to'g'ridan-to'g'ri ketadi: mask `/23` bo'lgani uchun mashina uni o'z subnet'ida deb bilyapti. Agar `10.0.1.5` aslida router orqasida bo'lsa, mashina uni ARP bilan qidiradi va javob olmaydi. Xuddi shu qaror laboratoriyada:

```net run
// Host birinchi qarorni mask bo'yicha qiladi: manzil o'z subnet'imdami (ARP bilan to'g'ridan) yoki gateway orqalimi?
function nextHop(me: string, dst: string, gw: string): string {
  return net.cidr(me).contains(dst) ? "to'g'ridan (on-link)" : `gateway ${gw} orqali`;
}
const dsts = ["10.0.0.200", "10.0.1.5", "10.0.2.5"];
net.table(dsts.map((d) => ({
  manzil: d,
  "10.0.0.77/24": nextHop("10.0.0.77/24", d, "10.0.0.1"),
  "10.0.0.77/23": nextHop("10.0.0.77/23", d, "10.0.0.1"),
})));
```

```text
 manzil     | 10.0.0.77/24            | 10.0.0.77/23
------------+-------------------------+-------------------------
 10.0.0.200 | to'g'ridan (on-link)    | to'g'ridan (on-link)
 10.0.1.5   | gateway 10.0.0.1 orqali | to'g'ridan (on-link)
 10.0.2.5   | gateway 10.0.0.1 orqali | gateway 10.0.0.1 orqali
```

Jadval `ip route get` chiqishini takrorlaydi: faqat `10.0.1.5` ning taqdiri maskka bog'liq. Endi bir nechta prefix'ning xususiyatlari:

```net run
const dotted = (n: number) => net.ipv4.format(n);
const rows = ["10.0.0.0/8", "172.16.0.0/12", "192.168.1.130/25", "10.20.4.0/22", "192.0.2.0/30", "192.0.2.0/31", "192.0.2.7/32"].map((s) => {
  const c = net.cidr(s);
  const usable = c.size >= 4 ? c.size - 2 : c.size; // /31 va /32 da network va broadcast ajratilmaydi
  return {
    kiritilgan: s,
    prefix: c.toString(),
    mask: dotted(c.mask),
    oxirgi: dotted(c.broadcast),
    manzillar: c.size,
    host_uchun: usable,
  };
});
net.table(rows);
console.log("10.20.7.250 in 10.20.4.0/22:", net.cidr("10.20.4.0/22").contains("10.20.7.250"));
console.log("10.20.8.1 in 10.20.4.0/22:", net.cidr("10.20.4.0/22").contains("10.20.8.1"));
```

```text
 kiritilgan       | prefix           | mask            | oxirgi         | manzillar | host_uchun
------------------+------------------+-----------------+----------------+-----------+------------
 10.0.0.0/8       | 10.0.0.0/8       | 255.0.0.0       | 10.255.255.255 | 16777216  | 16777214
 172.16.0.0/12    | 172.16.0.0/12    | 255.240.0.0     | 172.31.255.255 | 1048576   | 1048574
 192.168.1.130/25 | 192.168.1.128/25 | 255.255.255.128 | 192.168.1.255  | 128       | 126
 10.20.4.0/22     | 10.20.4.0/22     | 255.255.252.0   | 10.20.7.255    | 1024      | 1022
 192.0.2.0/30     | 192.0.2.0/30     | 255.255.255.252 | 192.0.2.3      | 4         | 2
 192.0.2.0/31     | 192.0.2.0/31     | 255.255.255.254 | 192.0.2.1      | 2         | 2
 192.0.2.7/32     | 192.0.2.7/32     | 255.255.255.255 | 192.0.2.7      | 1         | 1
10.20.7.250 in 10.20.4.0/22: true
10.20.8.1 in 10.20.4.0/22: false
```

`192.168.1.130/25` kiritilganda kutubxona host bitlarini nolga tushirib `192.168.1.128/25` chiqardi: bu "host bilan birga yozilgan manzildan tarmoqni topish" (Linux interfeysga `192.168.1.130/25` yozilishi shunday). Marshrut jadvalida esa host bitlari nol bo'lishi shart (yuqoridagi `Invalid prefix` xatosi). `/31` da "oxirgi" qiymat broadcast emas, ikkinchi host. `10.20.4.0/22` `10.20.4.0` dan `10.20.7.255` gacha: `10.20.8.1` unga kirmaydi.

Endi aggregation: qo'shni va tekislangan bloklarni birlashtiramiz. Python `ipaddress` shu ishni shunday ko'rsatadi:

```bash
python3 - <<'PY'
import ipaddress as ip
try: ip.ip_network("10.20.4.9/22")
except ValueError as e: print(e)
print(list(ip.collapse_addresses([ip.ip_network("10.20.0.0/24"), ip.ip_network("10.20.1.0/24"), ip.ip_network("10.20.2.0/24")])))
PY
```

```text
10.20.4.9/22 has host bits set
[IPv4Network('10.20.0.0/23'), IPv4Network('10.20.2.0/24')]
```

Uchta `/24` bitta prefix'ga sig'maydi: ular `/23` va `/24` ga birlashadi. Laboratoriyada xuddi shu algoritmni o'zimiz yozamiz:

```net run
// Qo'shni prefix'larni birlashtirish: ikki bir xil o'lchamli qo'shni blok, agar kattaroq blokning ikki yarmi bo'lsa, bitta bir pog'ona kattaga aylanadi.
function aggregate(list: string[]): string[] {
  let cur = list.map((s) => net.cidr(s)).sort((a, b) => a.network - b.network || a.prefix - b.prefix);
  for (let changed = true; changed; ) {
    changed = false;
    const next: typeof cur = [];
    for (let i = 0; i < cur.length; i++) {
      const a = cur[i], b = cur[i + 1];
      const parent = a.prefix > 0 ? net.cidr(`${net.ipv4.format(a.network)}/${a.prefix - 1}`) : null;
      if (b && parent && a.prefix === b.prefix && b.network === a.broadcast + 1 && parent.network === a.network) {
        next.push(parent);
        i++; changed = true;
      } else next.push(a);
    }
    cur = next;
  }
  return cur.map(String);
}
const pods = ["10.20.0.0/24", "10.20.1.0/24", "10.20.2.0/24", "10.20.3.0/24"];
console.log("4 ta qo'shni /24      ->", aggregate(pods).join(", "));
console.log("uchta /24             ->", aggregate(pods.slice(0, 3)).join(", "));
console.log("10.20.1.0 dan boshlab ->", aggregate(["10.20.1.0/24", "10.20.2.0/24", "10.20.3.0/24", "10.20.4.0/24"]).join(", "));
```

```text
4 ta qo'shni /24      -> 10.20.0.0/22
uchta /24             -> 10.20.0.0/23, 10.20.2.0/24
10.20.1.0 dan boshlab -> 10.20.1.0/24, 10.20.2.0/23, 10.20.4.0/24
```

To'rtta qo'shni `/24` bitta `/22` bo'ldi. Uchinchi qatorda esa to'rtta qo'shni `/24` (`10.20.1.0` dan `10.20.4.0`) birlashmadi: `10.20.1.0/24` va `10.20.2.0/24` turli `/23` ga tegishli, ular juft emas. Faqat `10.20.2.0/24` bilan `10.20.3.0/24` `/23` ga birlashdi. Qo'shnilik yetarli emas, tekislash ham kerak.

### Mashq: VLSM allocator

`allocate` funksiyasini yozing: parent prefix va host sonlari ro'yxati berilsa, har so'rovga tekislangan, kesishmaydigan subnet ajratsin. Starter hammasiga `/30` beradi va tekislamaydi, shuning uchun testlardan o'tmaydi.

```net run
// parent prefix ichidan har so'rovga (kerakli host soni) mos subnet ajrating.
// Natija so'rovlar tartibida, masalan ["10.20.0.0/23", ...]; sig'masa null.
// Qoida: subnet'da host soni = 2^k - 2 (network va broadcast ajratiladi), eng kichigi /30.
function allocate(parent: string, hosts: number[]): string[] | null {
  const p = net.cidr(parent);
  let cursor = p.network;
  const out: string[] = [];
  for (const h of hosts) {
    // TODO: kerakli bitlar sonini toping (host + 2 sig'adigan eng kichik 2^k, k >= 2)
    const bits = 2;
    // TODO: kursorni blok o'lchamiga tekislang va eng katta bloklarni birinchi joylashtiring
    out.push(`${net.ipv4.format(cursor)}/${32 - bits}`);
    cursor += 2 ** bits;
    if (cursor > p.broadcast + 1) return null;
  }
  return out;
}

console.log(allocate("10.20.0.0/16", [60, 500, 2, 120]));
console.log(allocate("192.0.2.0/24", [100, 100, 10]));
```

```net test
const ok = (parent: string, hosts: number[]) => allocate(parent, hosts);
check("kichik va katta so'rovlar to'g'ri joylashadi (tartib so'rov bo'yicha)", () =>
  JSON.stringify(ok("10.20.0.0/16", [2, 500, 60])) === JSON.stringify(["10.20.2.64/30", "10.20.0.0/23", "10.20.2.0/26"]));
check("to'liq to'lgan parent: ikkita /25", () => JSON.stringify(ok("192.0.2.0/24", [100, 100])) === JSON.stringify(["192.0.2.0/25", "192.0.2.128/25"]));
check("har subnet kerakli hostni sig'diradi va ortiqcha katta emas", () => {
  const hosts = [1000, 30, 31, 5, 200, 2];
  const r = ok("10.0.0.0/16", hosts)!;
  return r.every((s, i) => { const u = net.cidr(s).size - 2; return u >= hosts[i] && ((u + 2) / 2 - 2 < hosts[i] || net.cidr(s).prefix === 30); });
});
check("subnet'lar tekislangan (network manzil prefix chegarasida)", () => ok("172.16.0.0/20", [300, 7, 90, 90, 3])!.every((s) => net.cidr(s).toString() === s));
check("subnet'lar parent ichida va kesishmaydi", () => {
  const r = ok("172.16.0.0/20", [300, 7, 90, 90, 3])!.map((s) => net.cidr(s));
  const p = net.cidr("172.16.0.0/20");
  return r.every((c) => p.contains(c.network) && p.contains(c.broadcast)) &&
    r.every((a, i) => r.every((b, j) => i === j || a.broadcast < b.network || b.broadcast < a.network));
});
check("sig'masa null qaytaradi", () => ok("192.0.2.0/24", [100, 100, 10]) === null);
```

Starter chiqishida hamma subnet `/30` va ketma-ket: `500` hostli so'rovga ham `/30` berilgan. To'g'ri yechimda `500` uchun `/23` kerak (`2^9 = 512 >= 502`), u birinchi joylashtiriladi, `10.20.0.0/23`, keyin `/25`, `/26` va `/30`.

## Qachon qo'llamaslik kerak

- **"Mask doim 255.255.255.0."** `/24` keng tarqalgan, lekin majburiy emas. Mask'ni qat'iy `255.255.255.0` deb yozgan kod (manzil tekshiruvi, konfiguratsiya shabloni) `/22` yoki `/16` tarmoqda xato beradi. Prefix uzunligini parametr sifatida oling.
- **Sinf bo'yicha o'ylash.** "10.x.x.x Class A, demak /8" deb faraz qilish eskirgan: bugun mask alohida beriladi va `10.0.0.0/8` ichida `/24`, `/16`, `/22` subnet'lar bo'lishi odatiy.
- **"Subnet - xavfsizlik chegarasi."** Subnet manzillarni guruhlaydi, lekin o'zi trafikni cheklamaydi. Ikki subnet orasidagi router paketni, firewall qoidasi bo'lmasa, uzatadi. Segmentatsiya uchun firewall yoki ACL kerak (95-dars).
- **Faqat bugungi hostlar soniga qarab o'lchash.** `/28` (14 host) bugun yetadi, lekin o'sish uchun subnet'ni keyin kattalashtirish qo'shni blok band bo'lsa mumkin emas. Reja qilayotganda o'sish va rezerv bering, aksincha, ortiqcha katta (`/16` har joyda) esa manzil maydonini tez tugatadi.
- **Kesishgan CIDR'larga ishonish.** Pod, service, VPC va ofis tarmoqlari bir-biri bilan kesishmasligi kerak. Kesishish keyin marshrutlashda noaniq yoki yashirin xatolarga olib keladi, va pod CIDR'ni klaster yaratilgandan keyin o'zgartirish odatda qayta yaratishni talab qiladi.
- **/31 va /32 ni hamma joyda ishlatish.** Ular point-to-point link va host route uchun; oddiy LAN'da host qismi 2 bitdan kam bo'lmasin va uskuna/OS ularni qo'llashini tekshiring.

## Production'da

- Mashinadagi manzil va mask: `ip -br addr` (qisqa jadval), `ip route` (avtomatik yaratilgan `scope link` marshrutlar). Aniq qaror: `ip route get <manzil>` yuqoridagi kabi `via` bor-yo'qligini ko'rsatadi: bor bo'lsa gateway, yo'q bo'lsa on-link.
- "Bir tomonga ishlaydi, ikkinchi tomonga yo'q" belgisi: ikki mashinada mask turlicha. Ikkalasida ham `ip -br addr` bilan prefix uzunligini solishtiring; paket ushlaganda esa `tcpdump -nn arp` da javobsiz ARP so'rovlar (bir manzil uchun takror `who-has`) on-link deb noto'g'ri hisoblangan nishonni bildiradi.
- Subnet rejasini qo'lda emas, hisoblab tuzing: Python `ipaddress` (`ip_network`, `subnets`, `collapse_addresses`, `overlaps`) yoki `net.cidr`. Kesishishni avtomatik tekshirish ayniqsa VPC, pod CIDR, service CIDR va VPN tarmoqlari birgalikda rejalanganda kerak: `a.overlaps(b)` bilan juft-juft solishtirish CI tekshiruvi bo'la oladi.
- Manzillar ro'yxati hujjatlashtirilgan bo'lsin: har parent blok, undagi subnet'lar va bo'sh joy. Bo'sh joyni tekislash chegarasida qoldiring, shunda keyin kattalashtirish va aggregation mumkin bo'ladi.
- Konfiguratsiyada manzilni host bitlari bilan `prefix` sifatida yozmang (`10.0.5.1/24` marshrut sifatida xato); interfeys manzili va tarmoq prefix'ini farqlang.

## Xulosa

- IPv4 manzil = tarmoq qismi + host qismi; ularni prefix uzunligi (`/22`) yoki mask (`255.255.252.0`) ajratadi. Manzil AND mask = tarmoq manzili.
- Host har paket oldidan mask bilan qaror qiladi: nishon o'z subnet'imda (to'g'ridan, ARP) yoki yo'q (gateway). Noto'g'ri mask paketni noto'g'ri yo'lga yuboradi va ko'pincha faqat bir tomonga ishlaydi.
- CIDR classful manzillashni almashtirgan: prefix uzunligi istalgan (`/0` - `/32`), host uchun `2^(32 - p) - 2` manzil (`/31` va `/32` bundan mustasno).
- Subnetting va VLSM katta blokni turli o'lchamli kichik bloklarga bo'ladi; bloklar o'z o'lchamiga tekislangan bo'lishi shart va eng kattalar birinchi joylashtiriladi.
- Qo'shni va tekislangan prefix'lar bitta yozuvga birlashadi (aggregation); kesishgan prefix'lar esa muammo, shuning uchun pod, VPC va ofis tarmoqlari oldindan kesishmaydigan qilib rejalashtiriladi.
