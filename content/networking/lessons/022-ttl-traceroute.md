---
n: 22
slug: ttl-traceroute
title: "TTL va traceroute ichida"
summary: "IPv4 TTL maydoni: har router'da kamayishi, nolga tushganda ICMP time exceeded va loop'lardan himoya. Traceroute'ning ishlashi: TTL=1,2,3 probe'lar, UDP (33434 dan), ICMP va TCP usullari, manzilga yetganini bilish. Real ushlangan probe va javob paketlari bayt-bayt, javob TTL'i, jim hop (* * *), routing loop va ICMP tezlik cheklovi tufayli soxta yo'qolish (mtr) real asboblarda. Simulyatorda TTL sweep va traceroute funksiyasi mashqi."
duration: 50
sources:
  - id: rfc791
    note: "3.1 bo'lim: Time to Live maydoni (8 bit), har modul kamida bittaga kamaytirishi, nol bo'lsa datagram yo'q qilinishi; 'soniya' ta'rifi va uning amaldagi hop sanog'i ekani"
  - id: rfc1812
    note: "5.3.1: router TTL'ni kamida bittaga kamaytiradi, nolga tushsa tashlaydi va ICMP time exceeded code 0 yuboradi; 4.3.2.4: ICMP xabar manba manzili chiqish interfeysidan; 4.3.2.8: xabar chastotasini cheklash"
  - id: man-traceroute
    note: "Default UDP usul (33434 dan boshlanuvchi port'lar), -I ICMP, -T TCP SYN (half-open), -q (3), -m (30), -w (5 s), manzilga yetganini aniqlash (UDP uchun port unreachable, TCP uchun RST), '*' belgisi"
quiz:
  - q: "`mtr` oltinchi hop'da 80% yo'qolish ko'rsatadi, yettinchi va undan keyingi hop'larda 0%. Eng ehtimoliy xulosa nima?"
    options:
      - "Oltinchi router paketlarning 80 foizini chindan tashlayapti, shuning uchun uni almashtirish kerak"
      - "Paketlar oltinchi hop'dan keyin boshqa yo'lga o'tib ketgan, shuning uchun yo'qolish ko'rinmaydi"
      - "Yettinchi hop'dan keyingi qurilmalar ICMP javob bermaydi, shuning uchun 0% yolg'on natija"
      - "Oltinchi router o'z time exceeded javoblarini cheklayapti (rate limit), transit trafik yo'qolmayapti"
    answer: 3
    explain: "Haqiqiy yo'qolish yo'lda davom etadi: keyingi hop'larning probe'lari ham shu router'dan o'tadi va yo'qolardi. Faqat bir hop'dagi yo'qolish odatda shu router ICMP generatorining cheklovi. Boshqa yo'lga o'tish yoki 'keyingilar javob bermaydi' holatlari 0% natijaga mos kelmaydi."
  - q: "Linux `traceroute` default (UDP) usulida probe manzilga yetganini nimadan bilishadi?"
    options:
      - "Manzil host probe'ga ICMP echo reply bilan javob beradi"
      - "Manzil host yopiq UDP port uchun ICMP port unreachable yuboradi"
      - "Oxirgi router TTL=0 bo'lganda ICMP time exceeded xabarini yuboradi"
      - "Manzil host o'sha UDP port'dan javob datagram'i yuboradi"
    answer: 1
    explain: "UDP probe'lar 33434 va undan keyingi 'ehtimoli yo'q' port'larga ketadi: manzilda ularni tinglayotgan servis yo'q, shuning uchun host ICMP port unreachable yuboradi. Echo reply faqat `-I` rejimida. Time exceeded oraliq router'lardan keladi. UDP javob datagram'i yopiq port'dan kelmaydi."
  - q: "`a - r1 - r2 - r3 - b` topologiyada `a` TTL=3 bilan UDP paket yuboradi. Kim javob qaytaradi?"
    options:
      - "`r3` ICMP time exceeded yuboradi"
      - "`b` ICMP port unreachable yuboradi"
      - "`r2` ICMP time exceeded yuboradi"
      - "Hech kim, chunki TTL=3 yetarli emas"
    answer: 0
    explain: "`r1` TTL'ni 3 dan 2 ga, `r2` 2 dan 1 ga kamaytiradi, `r3` esa 1 dan 0 ga tushirishi kerak: nol bo'lgani uchun paketni tashlaydi va time exceeded yuboradi. TTL=n paket n-router'da to'xtaydi. `b` ga yetish uchun TTL kamida 4 kerak (3 ta router va manzil)."
  - q: "`tshark` `traceroute` javoblarining `ip.ttl` qiymatlarini 64, 63, 62, 61 ko'rsatdi (hop 1, 2, 3, 4). Bu nimani bildiradi?"
    options:
      - "Router'lar o'z TTL boshlang'ich qiymatini har javobda bittaga kamaytirib yuboradi"
      - "Oxirgi hop 61 hop uzoqlikda: `ip.ttl` manzilgacha qolgan masofani ko'rsatadi"
      - "Har javob TTL 64 bilan yaratilgan va qaytishda har router uni bittaga kamaytirgan"
      - "Probe'ning TTL qiymati javobga ko'chirilgan va har hop'da bittadan ayirib borilgan"
    answer: 2
    explain: "ICMP xabar yuborilganda TTL 64 (Linux default) bilan boshlanadi. Birinchi router `a` ga to'g'ridan-to'g'ri yuboradi (64), ikkinchi router xabari `r1` orqali o'tadi (63) va hokazo. Probe'ning TTL'i 1, 2, 3, 4 alohida. Oxirgi hop 4 ta hop uzoqlikda, 61 emas."
  - q: "Traceroute 2-hop'da `* * *` ko'rsatdi, 3 va 4-hop'lar (manzil) normal javob berdi. Qanday xulosa to'g'ri?"
    options:
      - "Ikkinchi router o'chib qolgan va marshrut uni aylanib o'tayotgani uchun buzilgan"
      - "Ikkinchi router uzatyapti, faqat time exceeded yubormayapti"
      - "Ikkinchi hop'dan keyingi yo'l soxta, shuning uchun natijaga ishonib bo'lmaydi"
      - "Yo'lda ICMP butunlay bloklangan, 3 va 4-hop javoblari keshdan kelgan"
    answer: 1
    explain: "Agar hop paketni uzatmasa, undan keyingi hop'lar javob bera olmasdi. Ular javob berayotgani ikkinchi router transit trafikni o'tkazayotganini ko'rsatadi. ICMP butunlay bloklanganida 3 va 4-hop'lardan ham javob kelmasdi."
  - q: "Traceroute `10.99.1.1` uchun `192.0.2.1`, `198.51.100.2`, `192.0.2.1`, `198.51.100.2` ... deb qaytarilib, 30-hop'gacha davom etdi. Sabab nima?"
    options:
      - "ECMP sabab bir nechta parallel yo'l navbat bilan javob berayapti"
      - "Manzil host har probe'ga javob beryapti, lekin trace buni tanimayapti"
      - "Router'lar ICMP javoblarini cheklayapti, shuning uchun manzillar takrorlanadi"
      - "Marshrut loop'i: ikki router paketni bir-biriga qaytaryapti"
    answer: 3
    explain: "Ikki manzilning galma-gal takrorlanishi loop'ning klassik alomati. ECMP har hop'da turli (lekin takrorlanmaydigan) router'lar beradi. Manzil host javob bersa trace tugagan bo'lardi. ICMP cheklovi `*` ni beradi, bir xil manzillarning navbatma-navbat qaytishini emas."
task:
  title: "Traceroute funksiyasi"
  prompt: |
    `traceroute(sim, src, dst, maxTtl)` funksiyasini yozing. `sim` - `net.Sim`, `src` - yuboruvchi host, `dst` - manzil IP'si. U `Hop[]` qaytaradi: har TTL uchun `{ ttl, from, rtt }`.

    - TTL=1 dan boshlab har qiymat uchun bitta probe: `src.ping(dst, { ttl, id: ttl, seq: 1 }, cb)`. Javobni kutish uchun probe'dan keyin `sim.run()` chaqiring (navbat bo'shaguncha ishlaydi).
    - Javob kelsa `from` - javob bergan tugun manzili, `rtt` - ms. Javob kelmasa `from = null`, `rtt = null` (traceroute'dagi `*`).
    - Javob turi `time-exceeded` bo'lsa davom eting. Boshqa tur (`echo-reply`, `unreachable`) bo'lsa manzilga yetildi: shu hop'ni qo'shib to'xtang.
    - `maxTtl` ga yetganda ham to'xtang.

    Testlar uchta router'li zanjirda hop manzillari va RTT'larni, router'siz holatni, `maxTtl` cheklovini va javob bermaydigan hop'ni tekshiradi.
  lang: ts
  starter: |
    type Hop = { ttl: number; from: string | null; rtt: number | null };

    // Har TTL uchun bitta probe. Manzilga yetganda (echo-reply yoki unreachable) yoki maxTtl da to'xtaydi.
    // Javob kelmasa: from = null, rtt = null (traceroute'dagi "*").
    function traceroute(sim: any, src: any, dst: string, maxTtl = 30): Hop[] {
      const hops: Hop[] = [];
      // TODO: ttl = 1, 2, ... uchun src.ping(dst, { ttl, id: ttl, seq: 1 }, cb) yuboring,
      // sim.run() bilan javobni kuting va natijani hops'ga qo'shing.
      return hops;
    }

    const sim = new net.Sim({ seed: 1 });
    const a = sim.host("a");
    const r1 = sim.router("r1");
    const b = sim.host("b");
    sim.connect(a, r1, { delay: 1 }, { a: "10.0.1.1/24", b: "10.0.1.2/24" });
    sim.connect(r1, b, { delay: 3 }, { a: "10.0.2.1/24", b: "10.0.2.2/24" });
    a.route("0.0.0.0/0", "10.0.1.2");
    b.route("0.0.0.0/0", "10.0.2.1");
    console.log(traceroute(sim, a, "10.0.2.2", 5));
  solution: |
    type Hop = { ttl: number; from: string | null; rtt: number | null };

    // Har TTL uchun bitta probe. Manzilga yetganda (echo-reply yoki unreachable) yoki maxTtl da to'xtaydi.
    // Javob kelmasa: from = null, rtt = null (traceroute'dagi "*").
    function traceroute(sim: any, src: any, dst: string, maxTtl = 30): Hop[] {
      const hops: Hop[] = [];
      for (let ttl = 1; ttl <= maxTtl; ttl++) {
        let got: { rtt: number; from: string; type: string } | undefined;
        src.ping(dst, { ttl, id: ttl, seq: 1 }, (r: { rtt: number; from: string; type: string }) => (got = r));
        sim.run(); // navbat bo'shaguncha: javob kelsa callback chaqiriladi
        hops.push({ ttl, from: got ? got.from : null, rtt: got ? got.rtt : null });
        if (got && got.type !== "time-exceeded") break; // manzilga yetildi (echo-reply yoki unreachable)
      }
      return hops;
    }

    const sim = new net.Sim({ seed: 1 });
    const a = sim.host("a");
    const r1 = sim.router("r1");
    const b = sim.host("b");
    sim.connect(a, r1, { delay: 1 }, { a: "10.0.1.1/24", b: "10.0.1.2/24" });
    sim.connect(r1, b, { delay: 3 }, { a: "10.0.2.1/24", b: "10.0.2.2/24" });
    a.route("0.0.0.0/0", "10.0.1.2");
    b.route("0.0.0.0/0", "10.0.2.1");
    console.log(traceroute(sim, a, "10.0.2.2", 5));
  solutionNotes: |
    - Har TTL uchun yangi probe va `sim.run()`: simulyator hodisalarni tugaguncha bajaradi, shuning uchun probe'dan keyin javob (yoki javobsizlik) aniq bo'ladi. Callback chaqirilmagan bo'lsa hop `*`.
    - To'xtash sharti javob turida: `time-exceeded` oraliq router degani, boshqa har qanday tur (echo-reply, unreachable) probe manzilga yetganini yoki oxirgi nuqtada to'xtaganini bildiradi.
    - `id: ttl` har probe'ni alohida ping sifatida ajratadi; `ping` ichidagi moslash shu `id` va `seq` bo'yicha ishlaydi, shuning uchun qolgan probe'larning javoblari aralashmaydi.
    - RTT simulyatorda to'g'ridan-to'g'ri `rtt`, hop uchun yig'ma kechikishning ikki baravari (bandwidth cheksiz bo'lgani uchun).
  checklist:
    - "TTL 1 dan oshib boradi, har TTL uchun bitta probe va sim.run()"
    - "time-exceeded bo'lsa davom etadi, boshqa javobda to'xtaydi"
    - "Javob yo'q: from va rtt null, keyingi TTL davom etadi"
    - "maxTtl cheklovi hisobga olinadi"
    - "Hop'da manba manzil va RTT to'g'ri saqlanadi"
---

## Muammo

Mijozlar to'lov provayderi API'si sekin ishlayotganidan shikoyat qilishmoqda. Siz `mtr` ishga tushirasiz va oltinchi hop'da 80 foiz paket yo'qolishini ko'rasiz, undan keyingi hop'larda esa nol. Jamoa "provayder tarmog'ida oltinchi router buzuq" deb provayderga murojaat yozmoqchi. Boshqa kuni `traceroute` oxirigacha yetmaydi va `* * *` chiqarib turaveradi, garchi servis ishlab turgan bo'lsa ham. Uchinchi holat: paketlar ikki router o'rtasida aylanib yuradi va ilovada faqat timeout ko'rinadi.

Bu uch holatning hammasida bitta mexanizm ishlaydi: IP header'dagi TTL maydoni va router'ning uni nolga yetkazganda yuboradigan ICMP xabari. Mexanizmni bilsangiz, `traceroute` va `mtr` chiqishini to'g'ri o'qiysiz: qaysi hop'dagi "yo'qolish" haqiqiy, qaysi biri esa router'ning xabar yuborishni cheklaganining natijasi ekanini ajratasiz.

## Asosiy g'oya

### TTL: paketning umr hisobi

IPv4 header'da 8 bitli **TTL** (Time To Live) maydoni bor. Uni paketni yaratgan host qo'yadi (Linux'da `net.ipv4.ip_default_ttl`, default 64), yo'ldagi har router esa paketni uzatishdan oldin TTL'ni kamida bittaga kamaytiradi. RFC 791 TTL'ni soniyalarda o'lchanadigan deb ta'riflagan, lekin RFC 1812 (5.3.1) amalda u hop sanog'i ekanini tan oladi: har router TTL'ni kamida bittaga kamaytiradi va nolga tushsa paketni tashlab, manbaga ICMP `time exceeded` code 0 yuboradi (21-darsda).

TTL nega kerak? Marshrutlashda loop paydo bo'lishi mumkin: ikki router xato sozlanib, paketni bir-biriga qaytarib turadi. TTL bo'lmasa, bunday paket cheksiz aylanib, link'larni band qiladi. TTL tufayli har paket ko'pi bilan 255 hop yashaydi, keyin yo'qoladi va manbaga xabar qaytadi.

### Traceroute g'oyasi

TTL tugaganda router o'zining manzilini ko'rsatib xabar yuboradi. Shundan **traceroute** foydalanadi: u izlanayotgan manzilga ketma-ket probe paketlar yuboradi va TTL'ni 1 dan boshlab oshirib boradi.

- TTL=1 probe birinchi router'da nolga tushadi: router `time exceeded` yuboradi, manba manzili shu router.
- TTL=2 probe ikkinchi router'ga yetadi va u javob beradi.
- Va hokazo, probe manzilga yetguncha.

Probe manzilga yetganda javob probe turiga bog'liq. Linux `traceroute`'ning default usuli UDP: probe'lar 33434 port'dan boshlanib har probeda bittaga oshib boradigan "ehtimoli yo'q" port'lariga yuboriladi, manzil host esa yopiq port uchun ICMP port unreachable qaytaradi, shu bilan trace tugaydi. `-I` ICMP echo yuboradi (javob echo reply), `-T` TCP SYN yuboradi (javob `RST` yoki `SYN-ACK`). Default: har hop uchun 3 probe (`-q`), eng ko'pi 30 hop (`-m`), har probe uchun 5 soniyagacha kutish (`-w`).

```mermaid
sequenceDiagram
    participant A as "a (traceroute)"
    participant R1 as "r1"
    participant R2 as "r2"
    participant B as "b"
    A->>R1: UDP :33434, TTL=1
    R1-->>A: ICMP time exceeded (manba r1)
    A->>R1: UDP :33435, TTL=2
    R1->>R2: TTL=1
    R2-->>A: ICMP time exceeded (manba r2)
    A->>R1: UDP :33436, TTL=3
    R1->>R2: TTL=2
    R2->>B: TTL=1
    B-->>A: ICMP port unreachable (manba b)
```

## Chuqurroq: chiqishni to'g'ri o'qish

Traceroute oddiy ko'rinadi, lekin uning har bir qatori bir necha taxminga tayanadi. Bu taxminlar buzilgan joyni bilish production'da xato xulosadan saqlaydi.

**Hop manzili qaytish yo'lining manzili.** Router'ning ICMP xabaridagi manba manzili xabar chiqadigan interfeysning manzili (RFC 1812 4.3.2.4; Linux'da default, `icmp_errors_use_inbound_ifaddr` o'chiq). Shuning uchun traceroute ko'rsatgan manzil probe kirgan interfeys bo'lishi shart emas, va qaytish yo'li oldinga yo'ldan farq qilsa, ko'rsatilgan manzil bo'yicha "yo'l" noto'g'ri taassurot berishi mumkin. Traceroute faqat javoblar manbasini ko'radi, paket qaysi yo'ldan qaytganini emas.

**Har probe mustaqil.** Har probe alohida paket, har bir probe yo'lda boshqa yo'ldan ketishi mumkin. Bir necha parallel yo'l (ECMP, 34-darsda) bo'lsa, probe'lar hop'dagi turli router'lardan javob olishi mumkin. Default UDP usulda port'lar har probeda o'zgaradi, shuning uchun hash bo'yicha yo'l tanlaydigan router'lar probe'larni turli yo'lga yuborishi mumkin.

**Qaytish TTL'i.** Har ICMP javob xabarini jo'natgan router o'z default TTL'i bilan yaratadi va u ortga qaytishda yana router'lardan o'tadi. Quyidagi tajribada javoblarning TTL'i 64, 63, 62, 61: har keyingi hop bitta router ko'proq o'tadi. Bu qaytish yo'li uzunligini baholashga yordam beradi (agar jo'natuvchi 64 bilan boshlagan deb hisoblasak).

**`* * *` har doim muammo emas.** Hop javob bermasa, sabablar: router (yoki firewall) `time exceeded` yuborishni o'chirgan; ICMP javoblarning chastotasi cheklangan; javob qaytishda tashlangan; probe'ning o'zi (UDP, ICMP yoki TCP turiga qarab) tashlangan. Muhimi: agar shu hop'dan keyingi hop'lar javob bersa, bu hop paketni uzatyapti, faqat xabar yubormayapti. Agar undan keyin hamma hop javobsiz bo'lsa, paket shu yerda yoki undan keyin yo'qolyapti (yoki oxirgi qismga qaytish yo'li yo'q).

**Hop'dagi "loss" va RTT.** Router'larning ko'pchiligi ICMP xabarini yuborishni transit trafikni uzatishdan past ustuvorlik bilan bajaradi va chastotani cheklaydi (Linux'da `icmp_ratelimit`, `icmp_ratemask`; 21-darsda). Shuning uchun oraliq hop'da yuqori "loss" yoki katta RTT ko'pincha router'ning ICMP generatori haqida, uzatish sifati haqida emas. Real yo'qolish yo'lda davom etadi: u hop'dan keyingi hamma hop'larda ham ko'rinadi.

**Loop.** Agar router'lar bir-biriga yo'naltirsa, paket TTL tugaguncha aylanadi va traceroute bir xil manzillarni takrorlaydi.

## Misol: TTL va traceroute laboratoriyada

Real ushlashlar besh tugunli topologiyada olingan: `a - r1 - r2 - r3 - b`, network namespace'lar `l22a`, `l22r1`, `l22r2`, `l22r3`, `l22b`, har bir router'da `ip_forward=1`. Manzillar: `a` 192.0.2.10, `r1` 192.0.2.1 va 198.51.100.1, `r2` 198.51.100.2 va 198.51.100.5, `r3` 198.51.100.6 va 203.0.113.1, `b` 203.0.113.20.

### traceroute va ping -t

```bash
ip netns exec l22a traceroute -n -w 1 203.0.113.20
ip netns exec l22a ping -c1 -W1 -t 3 203.0.113.20
```

```text
traceroute to 203.0.113.20 (203.0.113.20), 30 hops max, 60 byte packets
 1  192.0.2.1  0.051 ms  0.002 ms  0.002 ms
 2  198.51.100.2  0.008 ms  0.002 ms  0.003 ms
 3  198.51.100.6  0.012 ms  0.003 ms  0.005 ms
 4  203.0.113.20  0.012 ms  0.005 ms  0.004 ms
PING 203.0.113.20 (203.0.113.20) 56(84) bytes of data.
From 198.51.100.6 icmp_seq=1 Time to live exceeded
```

Besh qator: uch router va manzil, har hop uchun uch probe (`-q 3`). `-n` nomlarga DNS so'rovlarini o'chiradi (aks holda har manzil uchun teskari DNS kutiladi). `ping -t 3` TTL=3 bilan yuboradi: uchinchi router (`r3`, 198.51.100.6) uni nolga tushiradi. TTL=n paket n-router'da to'xtaydi.

### Probe va javoblar paketlarda

Bitta `traceroute -n -q 1 -m 4` ishga tushirib, `a` interfeysida ushlangan paketlar:

```bash
tshark -r l22-tr.pcap -T fields -E header=y -E occurrence=f -e frame.number -e ip.src -e ip.dst -e ip.ttl -e udp.dstport -e icmp.type -e icmp.code
```

```text
frame.number  ip.src        ip.dst        ip.ttl  udp.dstport  icmp.type  icmp.code
1             192.0.2.10    203.0.113.20  1       33434
2             192.0.2.1     192.0.2.10    64      33434        11         0
3             192.0.2.10    203.0.113.20  2       33435
4             198.51.100.2  192.0.2.10    63      33435        11         0
5             192.0.2.10    203.0.113.20  3       33436
6             198.51.100.6  192.0.2.10    62      33436        11         0
7             192.0.2.10    203.0.113.20  4       33437
8             203.0.113.20  192.0.2.10    61      33437        3          3
```

Probe'lar `ip.ttl` 1, 2, 3, 4 va port 33434, 33435, ... Javoblarda `udp.dstport` ICMP xabari ichidagi iqtibosdan olingan: traceroute shu orqali javobni probe'ga moslaydi. Javoblar `icmp.type 11 code 0` (time exceeded) va oxirgisi `type 3 code 3` (port unreachable) bo'lib, `ip.ttl` 64, 63, 62, 61 (hop sari kamayadi, chunki qaytish yo'li uzayadi). Birinchi probe va birinchi javobni baytlar bilan ochamiz:

```net run
const probe = net.hex(`
45 00 00 3c 50 68 00 00 01 11 6b 2a c0 00 02 0a
cb 00 71 14 cc 55 82 9a 00 28 fe 58 40 41 42 43
44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53
54 55 56 57 58 59 5a 5b 5c 5d 5e 5f`);
const reply = net.hex(`
45 c0 00 58 fc 71 00 00 40 01 f9 67 c0 00 02 01
c0 00 02 0a 0b 00 b2 89 00 00 00 00 45 00 00 3c
50 68 00 00 01 11 6b 2a c0 00 02 0a cb 00 71 14
cc 55 82 9a 00 28 fe 58 40 41 42 43 44 45 46 47
48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57
58 59 5a 5b 5c 5d 5e 5f`);

const p = net.ipv4.decode(probe);
const u = net.udp.decode(p.payload);
console.log(`probe: ttl ${p.ttl}, ${p.src}:${u.srcPort} -> ${p.dst}:${u.dstPort}, DF ${p.flags.df}, UDP ma'lumot ${u.payload.length} bayt, jami ${p.totalLength} bayt`);

const r = net.ipv4.decode(reply);
const m = net.icmp.decode(r.payload);
const q = net.ipv4.decode(m.payload);
const qu = new net.Reader(q.payload);
console.log(`javob: ${r.src} -> ${r.dst}, ttl ${r.ttl}, ${m.typeName} (type ${m.type} code ${m.code}), jami ${r.totalLength} bayt`);
console.log(`iqtibos: ttl ${q.ttl}, ${q.src}:${qu.u16()} -> ${q.dst}:${qu.u16()}`);
console.log("probe raqami (port - 33434 + 1):", u.dstPort - 33434 + 1);
```

```text
probe: ttl 1, 192.0.2.10:52309 -> 203.0.113.20:33434, DF false, UDP ma'lumot 32 bayt, jami 60 bayt
javob: 192.0.2.1 -> 192.0.2.10, ttl 64, time exceeded (type 11 code 0), jami 88 bayt
iqtibos: ttl 1, 192.0.2.10:52309 -> 203.0.113.20:33434
probe raqami (port - 33434 + 1): 1
```

Probe'ning TTL'i 1, UDP ma'lumoti 32 bayt, manzil port 33434, DF yoqilmagan. Javob 88 bayt: 20 IP + 8 ICMP + 60 baytli iqtibos (probe to'liq qaytgan). Iqtibosdagi TTL `1`, ya'ni router probe'ni nolga yetkazgan holatda qaytargan. Qaytish xabarining TTL'i 64 (router o'zi yaratgan).

### Simulyatorda TTL sweep

Simulyatorda `ping` TTL qabul qiladi, shu orqali traceroute'ni qo'lda yig'amiz: to'rt hop'li topologiya, link kechikishlari 1, 2, 5 va 1 ms.

```net run
const sim = new net.Sim({ seed: 1 });
const a = sim.host("a", { ip: "10.0.1.10/24", gateway: "10.0.1.1" });
const r1 = sim.router("r1");
const r2 = sim.router("r2");
const r3 = sim.router("r3");
const b = sim.host("b", { ip: "10.0.4.20/24", gateway: "10.0.4.1" });
sim.connect(a, r1, { delay: 1 }, { b: "10.0.1.1/24" });
sim.connect(r1, r2, { delay: 2 }, { a: "10.0.2.1/24", b: "10.0.2.2/24" });
sim.connect(r2, r3, { delay: 5 }, { a: "10.0.3.2/24", b: "10.0.3.3/24" });
sim.connect(r3, b, { delay: 1 }, { a: "10.0.4.1/24" });
r1.route("10.0.3.0/24", "10.0.2.2"); r1.route("10.0.4.0/24", "10.0.2.2");
r2.route("10.0.1.0/24", "10.0.2.1"); r2.route("10.0.4.0/24", "10.0.3.3");
r3.route("10.0.1.0/24", "10.0.3.2"); r3.route("10.0.2.0/24", "10.0.3.2");

const rows: Record<string, unknown>[] = [];
for (let ttl = 1; ttl <= 5; ttl++) {
  let got: { rtt: number; from: string; type: string } | undefined;
  a.ping("10.0.4.20", { ttl, id: ttl, seq: 1 }, (r) => (got = r));
  sim.run();
  rows.push({ ttl, type: got?.type ?? "-", from: got?.from ?? "-", rttMs: got?.rtt ?? "-" });
}
net.table(rows);
```

```text
 ttl | type          | from      | rttMs
-----+---------------+-----------+-------
 1   | time-exceeded | 10.0.1.1  | 2
 2   | time-exceeded | 10.0.2.2  | 6
 3   | time-exceeded | 10.0.3.3  | 16
 4   | echo-reply    | 10.0.4.20 | 18
 5   | echo-reply    | 10.0.4.20 | 18
```

TTL=1 va 2 da paket `r1` va `r2` da to'xtaydi (`time-exceeded`), TTL=3 da `r3` da. TTL=4 manzilga yetadi: `b` paketni oladi, chunki TTL'ni faqat uzatuvchi router'lar kamaytiradi (manzildagi host uchun TTL=1 ham yetarli). TTL=5 ham xuddi shunday. RTT'lar yig'ma kechikish: 2 * (1), 2 * (1+2), 2 * (1+2+5), 2 * (1+2+5+1). Simulyator router'ning ICMP manba manzili sifatida paket kirgan interfeysni qo'yadi (`10.0.2.2` `r2` ning `r1` tomonidagi manzili), real Linux default'ida esa xabar chiqadigan interfeys ishlatiladi.

### Jim hop

`r2` da `time exceeded` xabarlarini tashlaydigan `nft` qoidasi qo'yamiz va xuddi shu traceroute'ni ishga tushiramiz:

```bash
ip netns exec l22r2 nft add table inet l22f
ip netns exec l22r2 nft add chain inet l22f out '{ type filter hook output priority 0; }'
ip netns exec l22r2 nft add rule inet l22f out icmp type time-exceeded drop
ip netns exec l22a traceroute -n -w 1 -q 2 203.0.113.20
```

```text
traceroute to 203.0.113.20 (203.0.113.20), 30 hops max, 60 byte packets
 1  192.0.2.1  0.177 ms  0.142 ms
 2  * *
 3  198.51.100.6  0.117 ms  0.103 ms
 4  203.0.113.20  0.095 ms  0.081 ms
```

Ikkinchi hop `* *`, lekin uchinchisi va to'rtinchisi javob beryapti: `r2` paketlarni uzatmoqda, faqat o'zi `time exceeded` yubormayapti. Bu "hop o'lik" degani emas.

### Loop

`r1` va `r2` ni bir-biriga ishora qiladigan qilib `10.99.0.0/16` uchun marshrut qo'yamiz:

```bash
ip -n l22r1 route add 10.99.0.0/16 via 198.51.100.2
ip -n l22r2 route add 10.99.0.0/16 via 198.51.100.1
ip netns exec l22a traceroute -n -w 1 -q 1 -m 8 10.99.1.1
```

```text
traceroute to 10.99.1.1 (10.99.1.1), 8 hops max, 60 byte packets
 1  192.0.2.1  0.110 ms
 2  198.51.100.2  0.075 ms
 3  192.0.2.1  0.060 ms
 4  198.51.100.2  0.052 ms
 5  192.0.2.1  0.045 ms
 6  198.51.100.2  0.037 ms
 7  192.0.2.1  0.031 ms
 8  198.51.100.2  0.024 ms
```

Loop traceroute'da aniq ko'rinadi: ikki manzil galma-gal takrorlanadi va manzilga yetmaydi. (Birinchi router `r1` hop 1 da ham, hop 3 da ham 192.0.2.1 manzilidan javob beryapti: javob `a` tomonga chiqadigan interfeysdan yuboriladi.) Paket TTL tugaguncha aylangan va yo'qolgan: ilovada bu faqat timeout bo'lib ko'rinadi. Tajriba tugagach bu marshrutlar o'chirildi.

### Hop'dagi "yo'qolish" va rate limit

Endi `mtr` bilan 30 probe'ni 0.1 soniya oraliq bilan yuboramiz (`r1`, `r2`, `r3` va `b` hammasi oddiy ishlaydi):

```bash
ip netns exec l22a mtr -n -r -c 30 -i 0.1 -w 203.0.113.20
ip netns exec l22r2 nstat -az IcmpOutRateLimitHost
```

```text
Start: 2026-12-15T16:14:18+0000
HOST: vm           Loss%   Snt   Last   Avg  Best  Wrst StDev
  1.|-- 192.0.2.1    73.3%    30    0.1   0.1   0.0   0.1   0.0
  2.|-- 198.51.100.2 73.3%    30    0.1   0.1   0.1   0.1   0.0
  3.|-- 198.51.100.6 73.3%    30    0.1   0.1   0.1   0.1   0.0
  4.|-- 203.0.113.20  0.0%    30    0.1   0.1   0.1   0.4   0.1
#kernel
IcmpOutRateLimitHost            22                 0.0
```

Birinchi uch hop 73.3 foiz "yo'qolish" ko'rsatadi, lekin oxirgi hop 0 foiz. Hech qanday paket yo'qolmagan: probe'lar 100 ms oraliq bilan, router'larning ICMP xabarlari esa `icmp_ratelimit` (1000 ms) bilan cheklangan. `IcmpOutRateLimitHost` ning o'sishi (`r2` da 22 ta tashlangan xabar) buni tasdiqlaydi. Oxirgi hop echo reply beradi, echo reply esa default cheklanmaydigan turlar qatoriga kirmaydi (`icmp_ratemask` 6168). Agar oraliq hop'da yo'qolish keyingi hop'larda ham davom etsa, haqiqiy yo'qolish bor.

Xuddi shu cheklov traceroute'ni oxirgi hop'da ham buzishi mumkin. Ikki traceroute ketma-ket ishga tushirilganda ikkinchisi:

```bash
ip netns exec l22a traceroute -n -w 1 -q 1 -m 6 203.0.113.20 >/dev/null
ip netns exec l22a traceroute -n -w 1 -q 3 -m 6 203.0.113.20
```

```text
traceroute to 203.0.113.20 (203.0.113.20), 6 hops max, 60 byte packets
 1  192.0.2.1  0.049 ms  0.003 ms  0.002 ms
 2  198.51.100.2  0.009 ms  0.003 ms  0.003 ms
 3  198.51.100.6  0.010 ms  0.003 ms  0.003 ms
 4  * * *
 5  * * *
 6  * * *
```

Manzil (4-hop) javob bermadi: `b` ning ICMP port unreachable xabarlari oldingi traceroute tufayli cheklangan. Probe'lar yetib kelgan, xabarlar yuborilmagan. Bu holatda trace tugamagandek ko'rinadi.

### Mashq: traceroute

`traceroute(sim, src, dst, maxTtl)` funksiyasini yozing: u TTL'ni 1 dan oshirib probe yuboradi va har hop uchun qaysi manzildan va qancha RTT bilan javob kelganini yig'adi.

```net run
type Hop = { ttl: number; from: string | null; rtt: number | null };

// Har TTL uchun bitta probe. Manzilga yetganda (echo-reply yoki unreachable) yoki maxTtl da to'xtaydi.
// Javob kelmasa: from = null, rtt = null (traceroute'dagi "*").
function traceroute(sim: any, src: any, dst: string, maxTtl = 30): Hop[] {
  const hops: Hop[] = [];
  // TODO: ttl = 1, 2, ... uchun src.ping(dst, { ttl, id: ttl, seq: 1 }, cb) yuboring,
  // sim.run() bilan javobni kuting va natijani hops'ga qo'shing.
  return hops;
}

const sim = new net.Sim({ seed: 1 });
const a = sim.host("a");
const r1 = sim.router("r1");
const b = sim.host("b");
sim.connect(a, r1, { delay: 1 }, { a: "10.0.1.1/24", b: "10.0.1.2/24" });
sim.connect(r1, b, { delay: 3 }, { a: "10.0.2.1/24", b: "10.0.2.2/24" });
a.route("0.0.0.0/0", "10.0.1.2");
b.route("0.0.0.0/0", "10.0.2.1");
console.log(traceroute(sim, a, "10.0.2.2", 5));
```

```net test
function chain(k: number, delays: number[], silent = false) {
  const sim = new net.Sim({ seed: 1 });
  const nodes: any[] = [sim.host("src")];
  for (let j = 1; j <= k; j++) nodes.push(sim.router("r" + j));
  nodes.push(sim.host("dst"));
  for (let i = 0; i <= k; i++) {
    const opts: any = { delay: delays[i] };
    // jim hop: 2-router'ning (10.0.2.2) time-exceeded xabarlarini shu link'da (qaytish yo'nalishi) tashlaymiz
    if (silent && i === 1) opts.drop = (p: any, _n: number, dir: number) => dir === 1 && p.proto === "icmp" && p.data.type === "time-exceeded" && p.src === "10.0.2.2";
    sim.connect(nodes[i], nodes[i + 1], opts, { a: `10.0.${i + 1}.1/24`, b: `10.0.${i + 1}.2/24` });
  }
  nodes[0].route("0.0.0.0/0", "10.0.1.2");
  nodes[k + 1].route("0.0.0.0/0", `10.0.${k + 1}.1`);
  for (let j = 1; j <= k; j++) {
    for (let n = j + 2; n <= k + 1; n++) nodes[j].route(`10.0.${n}.0/24`, `10.0.${j + 1}.2`);
    for (let n = 1; n < j; n++) nodes[j].route(`10.0.${n}.0/24`, `10.0.${j}.1`);
  }
  return { sim, src: nodes[0], dst: `10.0.${k + 1}.2` };
}

check("uchta router: to'rt hop, oxirgisi manzil", () => {
  const { sim, src, dst } = chain(3, [1, 2, 3, 4]);
  const h = traceroute(sim, src, dst);
  return h.length === 4 && h.map((x) => x.from).join() === "10.0.1.2,10.0.2.2,10.0.3.2,10.0.4.2" && h.map((x) => x.ttl).join() === "1,2,3,4";
});
check("RTT har hop uchun yig'ma kechikishning ikki baravari", () => {
  const { sim, src, dst } = chain(3, [1, 2, 3, 4]);
  return traceroute(sim, src, dst).map((x) => x.rtt).join() === "2,6,12,20";
});
check("router yo'q: bitta hop", () => {
  const { sim, src, dst } = chain(0, [5]);
  const h = traceroute(sim, src, dst);
  return h.length === 1 && h[0].from === dst && h[0].rtt === 10;
});
check("maxTtl bilan to'xtaydi", () => {
  const { sim, src, dst } = chain(4, [1, 1, 1, 1, 1]);
  const h = traceroute(sim, src, dst, 2);
  return h.length === 2 && h.every((x) => x.from !== dst && x.from !== null);
});
check("jim hop: null, keyingi hop'lar davom etadi", () => {
  const { sim, src, dst } = chain(3, [1, 1, 1, 1], true);
  const h = traceroute(sim, src, dst);
  return h.length === 4 && h[1].from === null && h[1].rtt === null && h[2].from === "10.0.3.2" && h[3].from === dst;
});
```

Starter bo'sh ro'yxat qaytaradi. Har probe'dan keyin `sim.run()` navbatni tugatadi, `ping` esa javob kelsagina callback'ni chaqiradi: javob kelmagan hop'ni `null` bilan belgilang. Manzilga yetilganini javob turi (`time-exceeded` emas) aytadi.

## Qachon qo'llamaslik kerak

- **Traceroute'dan yo'qolish o'lchovi sifatida foydalanish.** U yo'lning shakli haqida, sifati haqida emas: ICMP cheklovi (yuqorida 73 foiz) soxta "yo'qolish" beradi. Haqiqiy yo'qolishni ilova trafigi darajasida (`ss -ti`, `nstat`, ulanishning retransmission'lari) va oxirgi hop bilan solishtirib o'lchang.
- **Bir marta ishga tushirib yo'lni "shu" deb hisoblash.** ECMP va marshrut o'zgarishlari tufayli yo'l har safar boshqacha bo'lishi mumkin, qaytish yo'li esa traceroute'da umuman ko'rinmaydi.
- **Hop manzillarini geografik xarita sifatida o'qish.** Manzil interfeys manzili, shahar emas; reverse DNS nomlari esa operatorning o'ziga bog'liq.
- **TTL'ni xavfsizlik chorasi deb o'ylash.** TTL'ni boshqarish (masalan, host'da `ip_default_ttl` ni o'zgartirish) tarmoqni yashirmaydi: traceroute baribir yo'ldagi router manzillarini ko'radi.
- **Ping RTT va traceroute RTT'ni servis kechikishi deb o'qish.** Oraliq router'ning ICMP javobi uning CPU'si bilan bog'liq, ilova trafigi esa boshqa yo'ldan o'tadi.

## Production'da

- **Provayderga murojaat qilishdan oldin** ikki yo'nalishda tekshiring: `mtr -n -r -c 100 <manzil>` ni ikkala tomondan. Yo'qolish faqat oxirgi hop'larda va undan keyin davom etsa, haqiqiy; faqat oraliq hop'da bo'lsa, ICMP cheklovi.
- **Paketda ko'rish**: `tcpdump -nn -i <if> 'icmp[icmptype] == icmp-timxceed or icmp[icmptype] == icmp-unreach'` yoki `tshark -T fields -e ip.ttl ...` (99-dars). Loop'da javoblar ketma-ket bir manzillardan keladi.
- **TTL qiymatlari**: `sysctl net.ipv4.ip_default_ttl` (Linux'da 64). Qabul qilingan paketning TTL'i orqali masofa bahosi: 64 dan boshlagan jo'natuvchi uchun `64 - ttl` ta router o'tgan (manba qiymati ma'lum bo'lsa).
- **Loop'dan shubha**: ilovada ba'zi manzillarga ulanish timeout beradi va traceroute bir xil ikki manzilni takrorlaydi. Sababni marshrut jadvallarida (`ip route get`, routing protocol) izlang (28-35-darslar).
- **Router'da**: ICMP javoblarini keraksiz o'chirmang; `icmp_ratelimit` va `icmp_ratemask` ni faqat zarurat bo'lganda o'zgartiring; `nstat -az IcmpOutRateLimitHost` ortib borsa, diagnostik asboblar chalg'iydi.
- **TCP usul**: ICMP yoki UDP bloklangan tarmoqda `traceroute -T -p 443` xizmat portiga SYN yuboradi (man sahifa: half-open usul, manzildagi ilova probe'larni ko'rmaydi) va ko'pincha firewall'dan o'tadi.

## Xulosa

- TTL har router'da kamida bittaga kamayadi; nolga tushganda router paketni tashlab, manbaga ICMP time exceeded (type 11 code 0) yuboradi. Bu loop'larni cheklaydi.
- Traceroute TTL'ni 1 dan oshirib probe yuboradi va javob manbalaridan yo'l hop'larini yig'adi; manzilga yetganini UDP uchun port unreachable, ICMP uchun echo reply, TCP uchun `RST` yoki `SYN-ACK` bildiradi.
- Ko'rsatilgan manzil javob chiqqan interfeysniki (RFC 1812 4.3.2.4), qaytish yo'li oldinga yo'lga teng bo'lishi shart emas, har probe esa mustaqil paket.
- `* * *` hop javob yubormayotganini bildiradi, uzatmayotganini emas: undan keyingi hop'lar javob bersa, hop ishlayapti.
- Oraliq hop'dagi yo'qolish keyingi hop'larda ham davom etmasa, bu ICMP tezlik cheklovi (Linux'da `icmp_ratelimit`), haqiqiy yo'qolish emas; `nstat` dagi `IcmpOutRateLimitHost` buni tasdiqlaydi.
- Loop traceroute'da takrorlanuvchi manzillar bo'lib ko'rinadi va ilovada timeout beradi: TTL paketni yo'qotadi, lekin sababni tuzatmaydi.
