---
n: 45
slug: tcp-options
title: "TCP options: MSS, window scaling, SACK, timestamps"
summary: "TCP header oxiridagi option'lar: kind, length, NOP va End of Option List, 40 baytlik joy. MSS (default 536, timestamps bilan 12 bayt kam), window scale (shift 14, 1 GiB, SYN'da kelishiladi, olib tashlansa throughput 65535 / RTT), SACK (bloklar, 4 yoki 3 ta, reneging) va timestamps (RTTM, PAWS). Real veth ulanishida ushlangan SYN, SYN-ACK va SACK'li ACK baytlari o'qiladi, SACK'siz va scale'siz holat simulyatorda taqqoslanadi, nftables bilan MSS o'zgartiriladi. Mashq: option baytlari parser."
duration: 55
sources:
  - id: rfc9293
    note: "3.1 (header va option'lar: data offset, kind 0, 1, 2), 3.7.1 (MSS option, option yo'q bo'lsa IPv4 uchun 536)"
  - id: rfc7323
    note: "2-bo'lim (window scale: kind 3, uzunlik 3, shift 14 gacha, faqat SYN, SYN oynasi scale qilinmaydi), 3 va 4 (timestamps: kind 8, uzunlik 10, TSval, TSecr, RTTM), 5 (PAWS), A ilova (NOP NOP TS joylashuvi)"
  - id: rfc2018
    note: "2-bo'lim (SACK-permitted, kind 4, faqat SYN), 3 (SACK option kind 5, uzunlik 8n+2, blok chegaralari, 4 blok yoki timestamps bilan 3), 4 (blok tartibi), 8 (reneging va sender qoidalari)"
quiz:
  - q: "SYN segmentidagi option baytlarida `03 03 0a` ketma-ketligi bor. Bu nima?"
    options:
      - "MSS option: `03 03` turi va uzunligi, `0a` esa 778 baytlik segment hajmi"
      - "SACK bloki: qabul qilingan baytlarning chap chegarasi 3 dan boshlanadi"
      - "Window scale option, shift 10: `win` 1024 ga ko'paytiriladi"
      - "Ikkita NOP va End of Option List: option joyini 4 baytga tekislaydi"
    answer: 2
    explain: "`kind 3` window scale, `length 3` (kind, length va bitta shift bayti), `0a` = shift 10, ya'ni oyna `win << 10` = `win * 1024`. MSS `kind 2` va uzunlik 4 bilan keladi. SACK `kind 5` va uzunlik `2 + 8n`. NOP `01`, EOL `00` kabi bitta baytlar."
  - q: "1 Gbit/s link, RTT 80 ms, server `rcvbuf` katta, lekin bitta ulanish 6.5 Mbit/s dan oshmaydi. `ss -ti` da `wscale:0,0`. Nima bo'lgan?"
    options:
      - "Link boshqa trafik bilan band, router navbati to'lib ketyapti"
      - "Window scaling ishlamagan: oyna 65535 baytdan oshmayapti"
      - "Timestamps o'chiq: RTT noto'g'ri o'lchanib, tezlik cheklanyapti"
      - "MSS haddan tashqari katta: segmentlar yo'lda fragmentatsiyalanyapti"
    answer: 1
    explain: "Ikkala SYN'da ham option bo'lmasa scaling o'chiq. Oyna 16 bit bilan 65535 ga cheklanadi va throughput `window / RTT` ga teng: 6.5 Mbit/s. Navbat yoki fragmentatsiya paydo bo'lganda yo'qolish va retransmission ko'rinardi, yo'qligi cheklov oynada ekanini bildiradi."
  - q: "Server `ack 14481` yubordi va option'larda `sack 28961:43441` bor. Yuboruvchi nimani qayta yuborishi kerak?"
    options:
      - "Faqat 14481-28960 baytlarni, qolgan blok yetib borgan"
      - "14481 dan boshlab hamma baytni, go-back-N usulidagi kabi"
      - "Faqat SACK blokida ko'rsatilgan 28961-43440 baytlarni"
      - "Hech narsani: SACK bloki 43440 gacha hammasini tasdiqlaydi"
    answer: 0
    explain: "Cumulative ACK 14481 gacha hamma baytni oldim, deydi. SACK bloki o'ng chegarasi blokdan keyingi birinchi bayt: 28961 dan 43440 gacha bayt tartibsiz qabul qilingan. Teshik 14481-28960. Go-back-N keraksiz bayt yuboradi; blokni qayta yuborish ortiqcha; SACK cumulative ACK o'rnini bosmaydi."
  - q: "ACK segmentida timestamps option bor. Bitta ACK'da eng ko'pi bilan nechta SACK bloki sig'adi va nega?"
    options:
      - "4 ta: 40 baytlik option joyiga timestamps bilan ham to'rt blok sig'adi"
      - "1 ta: timestamps yoqilganda SACK uchun bir blokdan ortiq joy qolmaydi"
      - "8 ta: har blok 4 bayt, shuning uchun qolgan joyga sakkiztasi sig'adi"
      - "3 ta: timestamps 12 bayt oladi, qolgan 28 bayt joyga ko'pi bilan uch blok sig'adi"
    answer: 3
    explain: "Option joyi 40 bayt. Timestamps odatda `NOP NOP kind=8 len=10 ...` ko'rinishida 12 bayt oladi, qoladi 28 bayt. SACK option `2 + 8n`: n = 3 uchun 26 bayt (NOP NOP bilan 28). Timestamps'siz 4 blok sig'adi (34 bayt). Har blok 8 bayt (ikki 32 bitli son), 4 bayt emas."
  - q: "Korxona VPN'idan kichik API javoblari (2 KB) kelyapti, lekin 50 KB dan katta javoblar osilib qoladi. `tcpdump` da to'liq o'lchamdagi segmentlar yuborilmoqda, ularga ACK yo'q, ICMP 'fragmentation needed' yo'q. Eng ehtimoliy davo?"
    options:
      - "Qabul buferini oshirish: katta javob hozirgi buferga sig'mayapti"
      - "`tcp_timestamps` ni o'chirish: option'lar segmentni MTU'dan oshiryapti"
      - "VPN kirishida MSS clamping: SYN'dagi MSS'ni tunnelga moslash"
      - "`tcp_sack` ni yoqish: yo'qolgan katta segmentlar tanlab yuboriladi"
    answer: 2
    explain: "Kichik javob bitta kichik segmentga sig'adi, katta javob to'liq MSS'li segmentlardan iborat bo'lib, tunnelga sig'maydi va jim tashlanadi (PMTUD black hole, 20-dars). MSS clamping segmentlarni baribir kichik qiladi. Bufer, timestamps va SACK to'liq o'lchamli segmentlarning tunnelda yo'qolishini tuzatmaydi."
  - q: "Mijoz SYN'da `wscale 10` yubordi, server SYN-ACK'da window scale option yubormadi. Mijoz keyin `win 100` e'lon qiladi. Haqiqiy oyna?"
    options:
      - "102400 bayt: mijoz SYN'da o'zi yuborgan shift 10 baribir qo'llanadi"
      - "100 bayt: server option yubormagani uchun scaling ikkala tomonda o'chiq"
      - "65535 bayt: scaling bo'lmasa, oyna har doim maksimal qiymatda bo'ladi"
      - "Oyna yo'q: option mos kelmagani uchun ulanish umuman o'rnatilmaydi"
    answer: 1
    explain: "RFC 7323: window scale faqat ikkala SYN'da ham bo'lsa yoqiladi. Server yubormagan, demak shift 0 va `win` xom qiymat. Ulanish baribir o'rnatiladi, faqat scale'siz. 100 * 1024 noto'g'ri, chunki bir tomonlama scaling yo'q."
task:
  title: "TCP options parser"
  prompt: |
    `parseOptions(b)` funksiyasini yozing. `b` - TCP header'ning 20-baytidan keyingi option baytlari.

    - `kind 0` (End of Option List) o'qishni to'xtatadi, `kind 1` (NOP) bitta bayt.
    - Qolgan option: `kind`, `length` (kind va length baytlari bilan), ma'lumot. Tanish option'lar natijaga yoziladi: `kind 2` MSS (`mss`), `3` window scale (`wscale`), `4` SACK-permitted (`sackOk: true`), `5` SACK (`sack`: `[chap, o'ng]` juftliklari), `8` timestamps (`ts`: `[TSval, TSecr]`). Hamma sonlar big-endian, 32 bitli sonlar musbat.
    - Noma'lum `kind` `length` bo'yicha o'tkazib yuboriladi va `kind` raqami `unknown` massiviga qo'shiladi.
    - Buzilgan option (`length < 2` yoki baytlar yetmaydi) bo'lsa, o'qishni to'xtating (xato bermang).

    Testlar real ushlangan SYN va ACK baytlari hamda o'zingiz yasagan boshqa ketma-ketliklar bilan tekshiradi.
  lang: ts
  starter: |
    type Opts = { mss?: number; wscale?: number; sackOk?: boolean; ts?: [number, number]; sack?: [number, number][]; unknown: number[] };

    // TCP options baytlarini (header'ning 20-baytidan keyingi qismi) o'qiydi.
    function parseOptions(b: Uint8Array): Opts {
      // TODO: kind 2 (MSS), 3 (wscale), 4 (SACK-permitted), 5 (SACK), 8 (timestamps); kind 0 - tugash, kind 1 - bitta bayt;
      // boshqa kind'lar o'z uzunligi bo'yicha o'tkazib yuboriladi va `unknown` ga yoziladi.
      const out: Opts = { unknown: [] };
      let i = 0;
      while (i < b.length) {
        const kind = b[i];
        if (kind === 0) break;
        if (kind === 1) { i++; continue; }
        const len = b[i + 1];
        if (kind === 2) out.mss = (b[i + 2] << 8) | b[i + 3];
        else break; // TODO: boshqa option'lar
        i += len;
      }
      return out;
    }

    const syn = net.hex("02 04 05 b4 04 02 08 0a 2e a6 bc 3b 00 00 00 00 01 03 03 0a");
    console.log(JSON.stringify(parseOptions(syn)));
  solution: |
    type Opts = { mss?: number; wscale?: number; sackOk?: boolean; ts?: [number, number]; sack?: [number, number][]; unknown: number[] };

    // TCP options baytlarini (header'ning 20-baytidan keyingi qismi) o'qiydi.
    function parseOptions(b: Uint8Array): Opts {
      const out: Opts = { unknown: [] };
      const u16 = (d: Uint8Array, i: number) => (d[i] << 8) | d[i + 1];
      const u32 = (d: Uint8Array, i: number) => ((d[i] << 24) | (d[i + 1] << 16) | (d[i + 2] << 8) | d[i + 3]) >>> 0;
      let i = 0;
      while (i < b.length) {
        const kind = b[i];
        if (kind === 0) break; // End of Option List
        if (kind === 1) { i++; continue; } // NOP: faqat 1 bayt
        const len = b[i + 1];
        if (len === undefined || len < 2 || i + len > b.length) break; // buzilgan option
        const d = b.slice(i + 2, i + len);
        if (kind === 2 && d.length === 2) out.mss = u16(d, 0);
        else if (kind === 3 && d.length === 1) out.wscale = d[0];
        else if (kind === 4) out.sackOk = true;
        else if (kind === 5) {
          out.sack = [];
          for (let k = 0; k + 8 <= d.length; k += 8) out.sack.push([u32(d, k), u32(d, k + 4)]);
        } else if (kind === 8 && d.length === 8) out.ts = [u32(d, 0), u32(d, 4)];
        else out.unknown.push(kind);
        i += len;
      }
      return out;
    }

    const syn = net.hex("02 04 05 b4 04 02 08 0a 2e a6 bc 3b 00 00 00 00 01 03 03 0a");
    console.log(JSON.stringify(parseOptions(syn)));
  solutionNotes: |
    - Asosiy halqa: `kind` ni o'qiymiz; `0` va `1` bitta bayt, qolganida `length` bo'yicha oldinga sakraymiz (`i += len`). Shu tufayli noma'lum option'lar ham xavfsiz o'tkaziladi.
    - `length` kind va length baytlarini o'z ichiga oladi: ma'lumot `b.slice(i + 2, i + len)`.
    - SACK uchun ma'lumotni 8 baytlik bloklarga bo'lamiz: ikki 32 bitli son. JavaScript'da `<<` ishorali son beradi, shuning uchun `>>> 0` bilan musbatga o'tkazamiz.
    - Himoya: `length < 2` bo'lsa `i += len` abadiy halqaga olib kelishi mumkin, shuning uchun to'xtatamiz.
  checklist:
    - "NOP (`01`) bitta bayt sifatida o'tkaziladi, `00` o'qishni to'xtatadi"
    - "`length` bo'yicha sakrash: noma'lum kind `unknown` ga tushadi"
    - "SACK bloklari 8 baytlik juftliklar va musbat 32 bitli sonlar"
    - "Timestamps ikkita 32 bitli son"
    - "Buzilgan option xatosiz to'xtatadi"
---

## Muammo

Uch alohida shikoyat, ildizi bitta. Birinchisi: ofisdagi VPN orqali ishlaydigan xodimlar kichik JSON javoblarni oladi, lekin 50 KB dan katta javob "osilib qoladi" va timeout beradi. Ikkinchisi: Toshkent va Frankfurt orasidagi 1 Gbit/s linkda bitta ulanish 5 Mbit/s dan oshmaydi, yangi server to'g'ri sozlangan bo'lsa ham. Uchinchisi: yo'qolish 2% li mobil kanalda ulanish yo'qolgan bitta paket uchun butun oynani qayta yuboradi va tezlik tushib ketadi.

Uchala holatda ham TCP header'ning o'zi yetarli emas: 20 baytlik maydonlar 1980-yillarning tarmog'i uchun yozilgan. Zamonaviy tezlik va kechikishlar uchun ularni kengaytirish kerak bo'ldi, lekin header formatini buzmasdan. Bu **TCP options**: header oxiridagi o'zgaruvchan uzunlikdagi qism. Ular faqat handshake paytida (SYN va SYN-ACK) kelishiladi va ulanish davomida ishlaydi. Bu darsda to'rtta eng muhim option'ni ko'ramiz: MSS, window scale, SACK va timestamps; ularni baytlardan qanday o'qishni va qaysi biri qaysi shikoyatga javob berishini.

## Asosiy g'oya

TCP header'dagi `data offset` maydoni (4 bit) header uzunligini 4 baytlik so'zlarda beradi. Eng kichik qiymat 5 (20 bayt, option yo'q), eng katta 15 (60 bayt), demak option'lar uchun ko'pi bilan 40 bayt joy bor. Option'lar ketma-ket joylashadi va ikki xil shaklda bo'ladi:

- **Bitta bayt:** `kind 0` (End of Option List, o'qishni to'xtatish) va `kind 1` (NOP, bo'sh joy: hizalash uchun).
- **Uzunlikli:** `kind`, `length` (kind va length baytlarini ham o'z ichiga oladi) va `length - 2` bayt ma'lumot.

O'qigich noma'lum `kind` ni `length` bo'yicha o'tkazib yubora oladi, shuning uchun yangi option'lar eski implementatsiyalarni buzmaydi.

| Option | Kind | Uzunlik | Qayerda | Nima beradi |
|---|---|---|---|---|
| MSS | 2 | 4 | faqat SYN | bir segmentdagi ma'lumotning eng katta o'lchami |
| Window scale | 3 | 3 | faqat SYN | oynani 2^shift marta oshiradi |
| SACK-permitted | 4 | 2 | faqat SYN | SACK ishlatishga rozilik |
| SACK | 5 | 2 + 8n | ACK segmentlarda | qabul qilingan tartibsiz bloklar |
| Timestamps | 8 | 10 | hamma segmentda | RTT o'lchash va eski segmentlardan himoya |

Muhim qoida: SACK, window scale va timestamps faqat ikkala tomonning SYN'ida option bo'lsa yoqiladi. MSS esa har tomondan alohida e'lon qilinadi. Mijoz o'z imkoniyatlarini SYN'da e'lon qiladi, server SYN-ACK'da javob beradi (40-darsda handshake batafsil).

## Chuqurroq: har option ichida

### MSS

MSS (maximum segment size) - qabul qiluvchi bir segmentda qancha **ma'lumot** (header'siz) qabul qila olishini aytadi. Odatda u interfeys MTU'sidan 40 kam: Ethernet MTU 1500 uchun 1460 (20 bayt IP va 20 bayt TCP header). Option SYN'da yo'q bo'lsa, RFC 9293 3.7.1 bo'yicha IPv4 uchun 536 ishlatiladi (576 - 40). Yuboruvchi segment o'lchamini qarshi tomon e'lon qilgan MSS bilan cheklaydi, shuning uchun ikki yo'nalishda MSS har xil bo'lishi mumkin.

Real segment MSS'dan kichik bo'lishi mumkin: timestamps yoqilgan bo'lsa, har segmentda 12 bayt option bor va `ss` real `mss:1448` ko'rsatadi (1460 - 12). MSS yo'l MTU'siga ham bog'liq: yo'lda MTU kichik bo'lsa, katta segment fragmentatsiya yoki ICMP orqali yo'qoladi (14 va 20-darslar). MSS'ning o'zi yo'ldagi MTU'ni bilmaydi, u faqat ikki uchning o'z interfeyslarini bilgan holda e'lon qilinadi.

### Window scale

`win` maydoni 16 bit: 65535 baytdan oshmaydi. RFC 7323 window scale option'ni qo'shdi: `shift.cnt` qiymati (0 dan 14 gacha) har ikki yo'nalishda e'lon qilinadi va haqiqiy oyna `win << shift` bo'ladi. Eng katta shift 14, demak eng katta oyna 2^30 bayt (1 GiB). Qoidalar:

- option faqat SYN'da yuboriladi;
- SYN va SYN-ACK segmentlaridagi `win` o'zi **scale qilinmaydi**;
- ikkala tomon SYN'ida option bo'lsagina ishlaydi; har tomon o'z yo'nalishidagi oyna uchun o'z `shift` ini yuboradi.

Option SYN'da yo'lda yo'qolsa (eski firewall, ba'zi load balancer yoki noto'g'ri sozlangan o'rta qurilma uni olib tashlasa), ulanish ishlaydi, lekin oyna 65535 bilan cheklanadi va throughput `window / RTT` ga (43-dars) tushib ketadi. Xatolik ko'rinmaydi: faqat sekin.

### SACK

Cumulative ACK (43-dars) bitta teshik bo'lsa, teshikdan keyingi baytlarni tasdiqlay olmaydi. Natija: yuboruvchi qaysi segmentlar yetgani yo'qligini bilmaydi va ortiqcha qayta yuboradi yoki RTO kutadi. RFC 2018 **SACK** (selective acknowledgment) qo'shdi: SYN'da `SACK-permitted` (kind 4) bilan rozilik, undan keyin ACK'larda `kind 5` bloklari. Har blok ikki 32 bitli son: chap chegara (blokning birinchi baytining sequence raqami) va o'ng chegara (blokdan keyingi birinchi bayt). Option uzunligi `2 + 8n`, header'da 40 bayt joy bor, shuning uchun ko'pi bilan 4 blok, timestamps bilan birga 3 blok.

Birinchi blok ACK'ni keltirib chiqargan segmentni o'z ichiga olgan blok bo'lishi shart, qolganlari ixtiyoriy tartibda. SACK **maslahat** (advisory): qabul qiluvchi bildirilgan ma'lumotni keyin tashlab yuborishi mumkin (reneging, xotira yetmasa), shuning uchun yuboruvchi ma'lumotni faqat cumulative ACK qoplaganda o'z buferidan o'chiradi. RTO tugagach, yuboruvchi eski SACK ma'lumotini e'tiborsiz qoldirishi kerak (RFC 2018 5-bo'lim). SACK'ga asoslangan tiklanish algoritmi (RFC 6675) 50-darsda.

### Timestamps

Timestamps option (kind 8, uzunlik 10) ikki 32 bitli son tashiydi: `TSval` (yuboruvchining taymer qiymati) va `TSecr` (oxirgi olingan `TSval` ning aks-sadosi). Ulanishda kelishilgach, u har segmentda (RST'dan tashqari) bo'ladi. Odatiy joylashuv: `NOP NOP kind=8 len=10 TSval TSecr`, ya'ni 12 bayt.

Ikkita vazifa:

- **RTTM:** yuboruvchi ACK'dagi `TSecr` ni hozirgi vaqt bilan solishtirib, RTT'ni har ACK'da o'lchaydi. `TSecr` qaysi yuborishga tegishli ekanini ko'rsatgani uchun, Karn qoidasidagi noaniqlik (44-dars) yo'qoladi va qayta yuborilgan segmentlardan ham o'lchash mumkin.
- **PAWS** (protection against wrapped sequences): 10 Gbit/s da sequence raqami 2^32 3-4 soniyada aylanib chiqadi, eski kechikkan segment yangisi bilan adashishi mumkin. Qabul qiluvchi `TSval` kichrayib ketgan segmentni eski deb tashlaydi.

Taymer chastotasi RFC bo'yicha 1 ms dan 1 s gacha bo'lishi mumkin; real ulanishda ushlangan bir segmentning ikki yuborilishi orasida 207 ms o'tdi va `TSval` 208 ga o'sdi, ya'ni qadam 1 ms. Linux'da `net.ipv4.tcp_timestamps` default 1: har ulanishga tasodifiy ofset qo'shiladi (2 - ofsetsiz, 0 - o'chiq).

## Misol: laboratoriya

Birinchi tajriba: real Linux handshake'ning baytlarini o'qiymiz. Ikki namespace orasidagi veth'da ushlangan `tcpdump -XX` chiqishi: SYN, SYN-ACK va yo'qolgan segmentdan keyingi ACK. Ethernet va IP header'dan o'tib TCP option'larni jadvalga chiqaramiz va xom baytlarni ko'ramiz.

```net run
// Real tcpdump -XX: SYN, SYN-ACK va SACK'li ACK (veth, Linux).
const syn = net.hex(`
  0x0000:  b67b 3180 610e c6f6 7a11 a5d1 0800 4500
  0x0010:  003c 5eea 4000 4006 57ce c000 0201 c000
  0x0020:  0202 b42a 2328 20ab 5998 0000 0000 a002
  0x0030:  faf0 8432 0000 0204 05b4 0402 080a 2ea6
  0x0040:  bc3b 0000 0000 0103 030a`);
const synack = net.hex(`
  0x0000:  c6f6 7a11 a5d1 b67b 3180 610e 0800 4500
  0x0010:  003c 0000 4000 4006 b6b8 c000 0202 c000
  0x0020:  0201 2328 b42a fd47 e072 20ab 5999 a012
  0x0030:  fe88 8432 0000 0204 05b4 0402 080a a06a
  0x0040:  da95 2ea6 bc3b 0103 030a`);
const ack = net.hex(`
  0x0000:  c6f6 7a11 a5d1 b67b 3180 610e 0800 4500
  0x0010:  0040 22c1 4000 4006 93f3 c000 0202 c000
  0x0020:  0201 2328 b42a fd47 e073 20ab 9229 b010
  0x0030:  0066 8436 0000 0101 080a a06a da95 2ea6
  0x0040:  bc3b 0101 050a 20ab cab9 20ac 0349`);
const parse = (b: Uint8Array) => net.tcp.decode(net.ipv4.decode(net.ethernet.decode(b).payload).payload);
const rows = [["SYN", syn], ["SYN-ACK", synack], ["ACK", ack]].map(([name, b]: any) => {
  const t = parse(b);
  const o = t.options;
  return {
    paket: name, flags: t.flagString, win: t.window, optBayt: t.headerLength - 20,
    mss: o.mss ?? "-", wscale: o.wscale ?? "-", sackOk: o.sackOk ? "ha" : "-",
    ts: o.ts ? o.ts.join("/") : "-", sack: o.sack ? o.sack.map(([l, r]: number[]) => `${l}-${r}`).join(",") : "-",
  };
});
net.table(rows);
const s = parse(syn), sa = parse(synack), a = parse(ack);
console.log("SYN options xom:", net.toHex(syn.slice(54, 54 + 20)));
console.log("ACK options xom:", net.toHex(ack.slice(54, 54 + 24)));
const isn = s.seq; // tcpdump kabi: nisbiy raqamlar ISN dan hisoblanadi
const [l, r] = a.options.sack![0];
console.log(`cumulative ack: ${a.ack - isn}, SACK blok: ${l - isn}-${r - isn} (uzunligi ${r - l} bayt)`);
console.log("effektiv MSS:", Math.min(s.options.mss!, sa.options.mss!), "scale:", s.options.wscale, "va", sa.options.wscale, "=> ACK'dagi win 102 =", a.window * 2 ** sa.options.wscale!, "bayt");
```

```text
 paket   | flags | win   | optBayt | mss  | wscale | sackOk | ts                   | sack
---------+-------+-------+---------+------+--------+--------+----------------------+---------------------
 SYN     | S     | 64240 | 20      | 1460 | 10     | ha     | 782679099/0          | -
 SYN-ACK | AS    | 65160 | 20      | 1460 | 10     | ha     | 2691357333/782679099 | -
 ACK     | A     | 102   | 24      | -    | -      | -      | 2691357333/782679099 | 548129465-548143945
SYN options xom: 02 04 05 b4 04 02 08 0a 2e a6 bc 3b 00 00 00 00 01 03 03 0a
ACK options xom: 01 01 08 0a a0 6a da 95 2e a6 bc 3b 01 01 05 0a 20 ab ca b9 20 ac 03 49
cumulative ack: 14481, SACK blok: 28961-43441 (uzunligi 14480 bayt)
effektiv MSS: 1460 scale: 10 va 10 => ACK'dagi win 102 = 104448 bayt
```

SYN'da 20 bayt option bor (header 40 bayt): `02 04 05 b4` - MSS, uzunlik 4, qiymat `0x05b4` = 1460. `04 02` - SACK-permitted. `08 0a ...` - timestamps: `TSval` `2ea6bc3b`, `TSecr` 0 (SYN'da hali aks-sado yo'q). `01` - NOP, `03 03 0a` - window scale, shift 10. SYN'dagi `win 64240` scale qilinmagan, ACK'dagi `win 102` esa serverning shift'i 10 bilan 102 * 1024 = 104448 bayt. Uchinchi paket: `01 01 08 0a ...` (NOP NOP timestamps) va `01 01 05 0a` (NOP NOP SACK uzunlik 10) bilan bitta SACK bloki. Server cumulative `ack 14481` yubordi (14480 bayt yetdi), va shu bilan birga `28961-43441` blokni bildirdi: 14481-28960 oralig'idagi segment yo'qolgan (aynan shu teshikni nftables tashlagan edi), undan keyingi 14480 bayt esa yetib kelgan. Eslatma: segmentlar 14480 baytli, chunki veth'da yadro bir nechta MSS'ni bitta katta segmentga birlashtiradi (segmentation offload), shuning uchun ushlashda segment MSS'dan katta ko'rinadi.

Ikkinchi tajriba: SACK qanchalik muhim. 30 ta segmentdan uchtasi (5-, 8- va 11-) yo'qoladi. Ikkala holatda ham Reno, faqat SACK yoqilgan yoki o'chirilgan.

```net run
function run(opts: { sack: boolean }) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  const lose = new Set([5001, 8001, 11001]);
  const seen = new Set<number>();
  sim.connect(a, b, { delay: 25, bandwidth: 20e6, drop: (pkt, _n, dir) => {
    const s: any = (pkt as any).data;
    if (dir === 0 && s.len > 0 && lose.has(s.seq) && !seen.has(s.seq)) { seen.add(s.seq); return true; }
    return false;
  } });
  b.tcp.listen(9000, () => {}, { mss: 1000, delayedAck: false, sack: opts.sack });
  const c = a.tcp.connect("10.0.0.3", 9000, { mss: 1000, sack: opts.sack, cc: "reno", initialCwnd: 20 });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(30000); });
  sim.run({ until: 5000 });
  let sum = 0, finish = 0;
  for (const r of c.trace) { sum += r.acked; if (!finish && sum >= 30000) finish = r.t; }
  const i = c.info();
  return { sack: opts.sack, tugadi_ms: Math.round(finish), retransmits: i.retransmits, fastRetransmits: i.fastRetransmits, timeouts: i.timeouts };
}
net.table([run({ sack: false }), run({ sack: true })]);
```

```text
 sack  | tugadi_ms | retransmits | fastRetransmits | timeouts
-------+-----------+-------------+-----------------+----------
 false | 456       | 4           | 1               | 1
 true  | 159       | 3           | 1               | 0
```

SACK'siz yuboruvchi bitta fast retransmit'dan keyin qolgan teshiklarni topolmay RTO kutdi: 456 ms, 4 ta qayta yuborish (bittasi ortiqcha). SACK bilan qabul qiluvchi hamma uch teshikni ACK'larda ko'rsatdi, yuboruvchi aynan uchta segmentni qayta yubordi va 159 ms da tugadi, RTO'siz. Bu model; real tarmoqda (RACK, TLP bilan) tafsilot boshqa, lekin yo'nalish bir xil.

Uchinchi tajriba: window scaling. Bir xil topologiya (RTT 100 ms, 100 Mbit/s link, qabul buferi 250 000 bayt), ammo birida `wscale: 0`: model buni SYN'dan option olib tashlangan kabi ko'radi.

```net run
function run(label: string, srvOpts: any) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  sim.connect(a, b, { delay: 50, bandwidth: 100e6, queue: 1000 });
  b.tcp.listen(9000, () => {}, { rcvBuf: 250_000, ...srvOpts });
  const c = a.tcp.connect("10.0.0.3", 9000, { rcvBuf: 250_000, ...srvOpts });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(20_000_000); });
  let b1 = 0, b2 = 0;
  sim.at(2000, () => (b1 = c.stats.bytesAcked));
  sim.at(4000, () => (b2 = c.stats.bytesAcked));
  sim.run({ until: 4001 });
  const i = c.info();
  return { sozlama: label, sndWnd: i.sndWnd, cwnd: i.cwnd, "Mbit/s (2-4 s)": +(((b2 - b1) * 8) / 2 / 1e6).toFixed(2) };
}
net.table([run("wscale avtomatik", {}), run("wscale: 0", { wscale: 0 })]);
console.log("rwnd / RTT chegarasi, wscale: 0:", +((65535 * 8) / 0.1 / 1e6).toFixed(2), "Mbit/s");
```

```text
 sozlama          | sndWnd | cwnd   | Mbit/s (2-4 s)
------------------+--------+--------+----------------
 wscale avtomatik | 250000 | 499320 | 19.86
 wscale: 0        | 65535  | 128480 | 5.14
rwnd / RTT chegarasi, wscale: 0: 5.24 Mbit/s
```

Scale bilan oyna 250 000 bayt va tezlik 250000 * 8 / 0.1 = 20 Mbit/s ga yaqin (19.86). Scale'siz oyna 65535 va tezlik 5.14 Mbit/s: link va bufer bir xil, farq faqat bitta option'da. Bu "Toshkent-Frankfurt 5 Mbit/s" shikoyatining aniq nusxasi.

MSS'ni real Linux'da boshqarish mumkinligini ko'ramiz. Mijoz namespace'da nftables qoidasi chiquvchi SYN'dagi MSS'ni 1200 ga o'zgartiradi (shu usulda VPN va tunnel kirish nuqtalarida MSS clamping qilinadi). Server tomonda ushlangan SYN va `ss` chiqishi:

```bash
ip netns exec l45c nft add table inet t
ip netns exec l45c nft "add chain inet t o { type filter hook output priority 0; }"
ip netns exec l45c nft add rule inet t o tcp flags syn tcp option maxseg size set 1200
ip netns exec l45s tcpdump -i v45b -nn -c 2 tcp port 9000
ip netns exec l45s ss -tin src 192.0.2.2:9000
```

```text
16:07:46.184087 192.0.2.1.51596 > 192.0.2.2.9000: Flags [S], seq 436033483, win 64240, options [mss 1200,sackOK,TS val 2981002283 ecr 0,nop,wscale 10], 
16:07:46.184103 192.0.2.2.9000 > 192.0.2.1.51596: Flags [S.], seq 3966803765, ack 436033484, win 65160, options [mss 1460,sackOK,TS val 1739861768 ecr 2981002283,nop,wscale 10],
 wscale:10,10  mss:1188  pmtu:1500  rcvmss:536  advmss:1448
```

Mijozning SYN'ida `mss 1200` (qoida o'zgartirdi), serverning SYN-ACK'ida esa `mss 1460`. `ss` serverda `mss:1188` ko'rsatdi: server mijozdan kelgan 1200 dan timestamps uchun 12 bayt ayirdi. Bitta ulanishda ikki yo'nalishning segment o'lchami alohida: serverdan mijozga 1188 baytli, mijozdan serverga esa serverning 1460 dan 12 bayt kam, ya'ni 1448 baytli segmentlar yuradi. MSS clamping tunnel MTU kichik bo'lgan joyda PMTUD ishlamasa (ICMP bloklangan, 20-dars) ulanishni qutqaradi.

### Mashq: options parser

`parseOptions` funksiyasini yozing: option baytlarini o'qing. Starter faqat MSS'ni o'qiydi va qolgan option'larda to'xtaydi.

```net run
type Opts = { mss?: number; wscale?: number; sackOk?: boolean; ts?: [number, number]; sack?: [number, number][]; unknown: number[] };

// TCP options baytlarini (header'ning 20-baytidan keyingi qismi) o'qiydi.
function parseOptions(b: Uint8Array): Opts {
  // TODO: kind 2 (MSS), 3 (wscale), 4 (SACK-permitted), 5 (SACK), 8 (timestamps); kind 0 - tugash, kind 1 - bitta bayt;
  // boshqa kind'lar o'z uzunligi bo'yicha o'tkazib yuboriladi va `unknown` ga yoziladi.
  const out: Opts = { unknown: [] };
  let i = 0;
  while (i < b.length) {
    const kind = b[i];
    if (kind === 0) break;
    if (kind === 1) { i++; continue; }
    const len = b[i + 1];
    if (kind === 2) out.mss = (b[i + 2] << 8) | b[i + 3];
    else break; // TODO: boshqa option'lar
    i += len;
  }
  return out;
}

const syn = net.hex("02 04 05 b4 04 02 08 0a 2e a6 bc 3b 00 00 00 00 01 03 03 0a");
console.log(JSON.stringify(parseOptions(syn)));
```

```net test
const SYN = "02 04 05 b4 04 02 08 0a 2e a6 bc 3b 00 00 00 00 01 03 03 0a";
const ACK = "01 01 08 0a a0 6a da 95 2e a6 bc 3b 01 01 05 0a 20 ab ca b9 20 ac 03 49";
check("SYN: MSS, wscale, SACK-permitted va timestamps", () => { const o = parseOptions(net.hex(SYN)); return o.mss === 1460 && o.wscale === 10 && o.sackOk === true && o.ts?.join() === "782679099,0"; });
check("ACK: NOP'lar o'tkaziladi, SACK bloki va timestamps o'qiladi", () => { const o = parseOptions(net.hex(ACK)); return o.sack?.length === 1 && o.sack[0].join("-") === "548129465-548143945" && o.ts?.[0] === 2691357333 && o.mss === undefined; });
check("noma'lum kind uzunligi bo'yicha o'tkaziladi, kind 0 da to'xtaydi", () => { const o = parseOptions(net.hex("fe 04 ab cd 02 04 02 18 00 04 02")); return o.mss === 536 && o.unknown.join() === "254" && o.sackOk === undefined; });
check("ikkita SACK bloki", () => { const o = parseOptions(net.hex("01 01 05 12 00 00 03 e8 00 00 07 d0 00 00 0b b8 00 00 0f a0")); return o.sack?.map((b) => b.join("-")).join(",") === "1000-2000,3000-4000"; });
check("wscale va sackOk NOP'lar orasida", () => { const o = parseOptions(net.hex("03 03 07 01 01 01 04 02")); return o.wscale === 7 && o.sackOk === true && o.mss === undefined; });
check("buzilgan (kesilgan) option xato bermaydi", () => { const o = parseOptions(net.hex("02 04 05")); return o.mss === undefined && o.unknown.length === 0; });
```

## Qachon qo'llamaslik kerak

**Timestamps'ni "12 bayt tejash uchun" o'chirish.** Har segmentda 12 bayt (1448 baytlik ma'lumotda 0.8%) kam narx: evaziga aniq RTT va PAWS. Ba'zi eski qo'llanmalar ularni o'chirishni maslahat beradi, lekin yuqori tezlikda PAWS'siz sequence aylanishidan himoya yo'q, RTT o'lchovi esa Karn cheklovi bilan qoladi. O'chirish faqat o'lchangan sabab bilan.

**MSS'ni kichik qilib qo'yish.** MSS clamping tunnel va PMTUD ishlamaydigan yo'llar uchun. 1200 kabi kichik qiymat har segmentga ko'proq header (overhead) degani: 1448 o'rniga 1188 bayt ma'lumotli segmentlarda header ulushi katta. Qiymatni haqiqiy yo'l MTU'siga qarab hisoblang va faqat kerakli yo'nalishlarda qo'llang.

**Window scale'ni o'chirish yoki "firewall tozalaydi" deb o'ylash.** Ba'zi eski qurilmalar noma'lum yoki "keraksiz" option'larni olib tashlaydi. Natija: ulanish ishlaydi, lekin sekin. Zamonaviy Internet window scale'ga tayanadi; muammo bo'lsa, o'rta qurilmani tuzating, option'ni o'chirmang.

**SACK hammasini hal qiladi deb o'ylash.** SACK qabul qiluvchi xotirasini ishlatadi, va u maslahat, kafolat emas (reneging). Yuboruvchi ham SACK bloklari uchun qo'shimcha holat saqlaydi. Katta tartibsizlik bo'lsa, SACK bloklari 4 tadan ko'pini sig'dira olmaydi va eng yangilari ko'rsatiladi. Shu sababli yo'qolish kamaytirilsa, SACK ham kamroq ishlaydi.

**Sozlamani o'zgartirish mavjud ulanishga ta'sir qilmaydi.** Option'lar handshake'da kelishiladi va keyin o'zgarmaydi: `sysctl` ni o'zgartirgach, faqat yangi ulanishlar yangi qiymatni oladi.

## Production'da

- `tcpdump -nn -i <if> 'tcp[tcpflags] & tcp-syn != 0'`: SYN va SYN-ACK'dagi option'lar (`mss`, `sackOK`, `TS`, `wscale`). Ikkala tomonda ushlab, option'lar yo'lda yo'qolmaganini solishtiring (mijoz yuborgan `wscale 10` serverda ko'rinmasa, o'rtada kimdir uni olib tashlagan).
- `ss -tin`: `wscale:<mijoz,server>`, `mss`, `advmss`, `rcvmss`, `pmtu`. `wscale:0,0` bilan katta BDP'li ulanish shubhali. `ss -ti` da `rtt` va `rto` timestamps bilan to'g'ri o'lchanadi.
- `nstat -az | grep -E "Sack|PAWS|DSACK"`: `TcpExtTCPSackRecovery` (SACK bilan tiklanishlar), `TcpExtTCPSACKReneging` (qabul qiluvchi SACK'ni qaytarib oldi), `TcpExtPAWSEstab` (eski segmentni PAWS rad etdi; keskin o'sishi NAT yoki ulanish qayta ishlatish muammosiga ishora).
- `net.ipv4.tcp_window_scaling`, `tcp_sack`, `tcp_timestamps`: hujjatga ko'ra uchalasi default yoqilgan (`tcp_timestamps` = 1). Bularni o'zgartirish uchun avval sababni o'lchang.
- VPN va tunnel kirish nuqtalarida MSS clamping: nftables'da `tcp option maxseg size set <qiymat>` (yuqoridagi misol). 50 KB dan katta javoblar osilib qolgan, kichiklari ishlaydigan holat odatda MSS yoki PMTUD muammosi.
- Throughput bitta ulanishda `window / RTT` dan past bo'lsa, birinchi navbatda `wscale` va `rcv_space` ni (qabul tomonda) tekshiring.

## Xulosa

- TCP option'lari header oxiridagi `kind / length / data` ro'yxati (ko'pi bilan 40 bayt); `kind 0` tugatadi, `kind 1` bo'sh joy, noma'lum kind uzunligi bo'yicha o'tkaziladi.
- MSS - bir segmentdagi ma'lumot o'lchami (Ethernet'da 1460); har yo'nalishda alohida, timestamps bilan real MSS 12 baytga kichik.
- Window scale oyna chegarasini 65535 dan 1 GiB gacha oshiradi; SYN'da bo'lmasa, throughput `65535 / RTT` ga tushadi va buni faqat `ss` yoki `tcpdump` ko'rsatadi.
- SACK ACK'larda qabul qilingan tartibsiz bloklarni (chap va o'ng chegara) aytadi; bir oynada bir necha yo'qolishda RTO'siz tiklanish beradi.
- Timestamps har ACK'da RTT o'lchaydi (Karn cheklovisiz) va PAWS orqali eski segmentlardan himoya qiladi; narxi har segmentda 12 bayt.
- Option'lar SYN'da kelishiladi; o'rta qurilma ularni olib tashlasa, ulanish ishlaydi, lekin sekin: shuning uchun ikkala tomonda SYN'ni ushlab solishtiring.
