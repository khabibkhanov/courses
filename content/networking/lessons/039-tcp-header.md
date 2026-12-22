---
n: 39
slug: tcp-header
title: "TCP header maydonma-maydon"
summary: "TCP segment header'ining har bir maydoni haqiqiy ushlangan baytlarda: portlar, 32 bitli sequence va acknowledgment raqamlari (SYN va FIN bittadan raqam egallashi, nisbiy va mutlaq raqam), data offset va options (kind/length formati, MSS, window scale, SACK, timestamps), flags (SYN, ACK, FIN, RST, PSH, URG, ECE, CWR), window va uning scale qilinishi, checksum va pseudo-header, urgent pointer. Real SYN, SYN-ACK, ma'lumotli segment, FIN va yopiq portga SYN'ga RST javobi laboratoriyada baytma-bayt o'qiladi, header parser mashqi. tcpdump qatorini o'qish va RST, zero window, checksum offload'ni ajratish."
duration: 50
sources:
  - id: rfc9293
    note: "3.1: header formati (Rsrvd 4 bit, flags, Data Offset, Window, Checksum pseudo-header 96 va 320 bit, checksum majburiy, Urgent Pointer, options o'lchami), 3.2: option kind'lari (EOL, NOP, MSS), 3.4: SYN va FIN bittadan sequence raqam egallashi, kumulyativ ACK, 3.5.2: RST yaratish qoidalari"
  - id: rfc3168
    note: "ECN: header'dagi ECE va CWR flag'lari (RFC 9293 ularni flag'lar ro'yxatida ECN [RFC 3168] bilan bog'laydi)"
  - id: stevens
    note: "TCP header va options'ga umumiy kirish, tcpdump chiqishini o'qish (fon sifatida)"
quiz:
  - q: "TCP header'ining 12 va 13-baytlari `a0 02`. Bu nimani bildiradi?"
    options:
      - "Header 10 bayt (data offset 0xa), flags qiymati esa faqat FIN"
      - "Header 20 bayt, options yo'q, flags esa ACK va PSH birga"
      - "Header 40 bayt (20 bayt options), flags faqat SYN"
      - "Header 160 bayt (data offset 0xa0), flags faqat RST"
    answer: 2
    explain: "12-baytning yuqori 4 biti Data Offset: 0xa = 10 so'z * 4 = 40 bayt. Pastki 4 bit zaxira (nol). 13-bayt flags: 0x02 = SYN. Window 14-15 baytlarda. Data offset so'zlarda, baytlarda emas, shuning uchun 10 ni 10 bayt deb o'qish xato."
  - q: "Server SYN-ACK yubordi (nisbiy seq 0), keyin 2 bayt ma'lumot va FIN yubordi. FIN segmentining nisbiy `seq` i va uni tasdiqlash uchun mijoz yuboradigan `ack` qancha?"
    options:
      - "seq 3, ack 4: SYN va 2 bayt ma'lumot 3 raqam, FIN yana bittasini oladi"
      - "seq 2, ack 3: faqat ma'lumot baytlari sanaladi, SYN raqam egallamaydi"
      - "seq 3, ack 3: SYN va ma'lumot sanaladi, lekin FIN raqam egallamaydi"
      - "seq 4, ack 5: SYN ham, SYN-ACK'dagi ACK flag'i ham bittadan raqam oladi"
    answer: 0
    explain: "SYN va FIN har biri bitta sequence raqamini egallaydi, ma'lumot esa har baytga bitta. Server: SYN (raqam 0), keyin ma'lumot 1 va 2 raqamlari, FIN seq 3 da turadi. FIN 1 raqam egallagani uchun mijoz uni `ack 4` bilan tasdiqlaydi. Darsdagi ushlashda aynan shu: `seq 3` va javobdagi `ack 4`."
  - q: "SYN'da wscale 10 kelishilgan. Ma'lumotli segmentda tcpdump `win 63` ko'rsatdi. Bu segmentni yuborgan tomon qancha bayt qabul qila oladi?"
    options:
      - "63 bayt: window maydoni to'g'ridan-to'g'ri baytlarda yoziladi"
      - "63 * 2^10 = 64512 bayt: maydon wscale bilan ko'paytiriladi"
      - "63 * 10 = 630 bayt: maydon wscale qiymatiga ko'paytiriladi"
      - "Aniqlab bo'lmaydi: haqiqiy window faqat `ss -ti` da ko'rinadi"
    answer: 1
    explain: "Window maydoni 16 bit, scale option bilan chap siljitiladi. SYN va SYN-ACK'dagi window scale qilinmaydi (RFC 7323), keyingi segmentlarda esa qo'llanadi. tcpdump maydonning xom qiymatini ko'rsatishi mumkin: dump'dagi SYN'dan wscale ni bilib, qiymatni o'zingiz ko'paytirasiz."
  - q: "Tinglovchisi yo'q portga SYN yuborildi (seq 2779340127). Server javobi qaysi?"
    options:
      - "ICMP port unreachable qaytadi, TCP darajasida javob bo'lmaydi"
      - "SYN-ACK qaytadi, so'ng server darhol FIN bilan ulanishni yopadi"
      - "Hech narsa qaytmaydi: kernel yopiq portga kelgan SYN'ni jimgina tashlaydi"
      - "RST+ACK: seq 0, ack 2779340128, chunki SYN bitta raqam sanaladi"
    answer: 3
    explain: "RFC 9293 3.5.2: kelgan segmentda ACK yo'q bo'lsa, RST seq 0 va ack = kelgan seq + uzunlik (SYN 1 raqam) bilan yuboriladi. ICMP port unreachable UDP uchun. Jim tashlash firewall DROP qoidasi xatti-harakati. Mijoz buni ECONNREFUSED sifatida ko'radi."
  - q: "Ilova bitta xabarni `write` bilan yozdi va qabul tomonda dump'da PSH flag'li segment ko'rindi. PSH haqida to'g'ri xulosa qaysi?"
    options:
      - "PSH xabar chegarasi: shu segment bilan qabulda to'liq xabar bor"
      - "PSH majburiy: usiz TCP segmentni tarmoqqa umuman yubormaydi"
      - "PSH chegara emas: xabarni ilovaning o'zi ajratadi"
      - "PSH qabul qiluvchini darhol window'ni oshirishga majburlaydi"
    answer: 2
    explain: "RFC 9293 PSH yozuv markeri emasligini va segment chegaralaridan mustaqil ekanini aytadi. TCP bayt oqimi: bitta write bir necha segmentga bo'linishi yoki bir nechta write bitta segmentga qo'shilishi mumkin. Shuning uchun HTTP kabi protokollar chegarani o'zi belgilaydi (Content-Length, chunked)."
  - q: "Chiquvchi paketlarni serverning o'zida tcpdump bilan ushlaganda hamma TCP segmentda 'cksum incorrect' (bad checksum) ko'rinadi, lekin ulanishlar muammosiz ishlaydi. Eng ehtimolli sabab?"
    options:
      - "Checksum offload: dump tarmoq kartasi checksum'ni to'ldirishidan oldingi nuqtada olingan"
      - "Tarmoq paketlarni buzyapti, TCP esa qayta yuborib buni ilovadan yashirib turibdi"
      - "TCP checksum ixtiyoriy maydon, kernel uni to'ldirmaydi va qabul tomon tekshirmaydi"
      - "tcpdump checksum'ni pseudo-header'siz hisoblaydi, shuning uchun har doim adashadi"
    answer: 0
    explain: "Offload yoqilganda chiquvchi paketdagi checksum hali to'ldirilmagan bo'ladi. Darsdagi ushlashlarda shuning uchun `ethtool -K <if> tx off` ishlatilgan. TCP checksum hech qachon ixtiyoriy emas (RFC 9293 3.1). Haqiqiy tarmoq buzilishi bo'lsa ulanishlar sekinlashar edi va qabul tomonda `TcpInCsumErrors` o'sardi."
task:
  title: "TCP header parser"
  prompt: |
    `parseTcp(seg)` funksiyasini yozing. `seg` - TCP segment baytlari (IP header'siz). Qaytariladigan obyekt maydonlari:

    - `srcPort`, `dstPort`, `seq`, `ack`, `window`, `checksum`, `urgent` - header'dagi qiymatlar.
    - `headerLen` - baytlarda (`data offset * 4`).
    - `flags` - yoqilgan flag'lar nomlari massivi, bit tartibida yuqoridan pastga: `CWR, ECE, URG, ACK, PSH, RST, SYN, FIN` (masalan `["ACK", "PSH"]`).
    - `options` - `mss`, `wscale`, `sackOk` (SACK-permitted bo'lsa `true`), `ts` (`[val, ecr]`), `sack` (`[chap, o'ng]` juftliklari massivi). Mavjud bo'lmagan option maydoni `undefined`.
    - `payload` - header'dan keyingi baytlar.

    Options `kind` 0 (EOL) gacha yoki `headerLen` ga yetguncha o'qiladi. `kind` 1 (NOP) uzunliksiz bitta bayt. Noma'lum `kind` ni `length` baytiga qarab o'tkazib yuboring.
  lang: ts
  starter: |
    type Opts = { mss?: number; wscale?: number; sackOk?: boolean; ts?: [number, number]; sack?: [number, number][] };
    type Parsed = {
      srcPort: number; dstPort: number; seq: number; ack: number;
      headerLen: number;      // baytlarda (data offset * 4)
      flags: string[];        // bit tartibida: CWR ECE URG ACK PSH RST SYN FIN
      window: number; checksum: number; urgent: number;
      options: Opts; payload: Uint8Array;
    };

    function parseTcp(seg: Uint8Array): Parsed {
      const r = new net.Reader(seg);
      const srcPort = r.u16(), dstPort = r.u16(), seq = r.u32(), ack = r.u32();
      // TODO: data offset va flags baytini o'qing, window/checksum/urgent'ni o'qing,
      //       options'ni kind/length bo'yicha yuring (NOP=1, EOL=0 uzunliksiz; noma'lum kind'ni length bilan o'tkazing),
      //       payload header'dan keyin boshlanadi.
      return { srcPort, dstPort, seq, ack, headerLen: 20, flags: [], window: 0, checksum: 0, urgent: 0, options: {}, payload: seg.slice(20) };
    }

    // tcpdump -XX bilan ushlangan SYN (TCP qismi)
    const syn = net.hex("bf72 1f90 a710 4130 0000 0000 a002 faf0 0121 0000 0204 05b4 0402 080a b06f 5019 0000 0000 0103 030a");
    const p = parseTcp(syn);
    console.log(p.headerLen, p.flags.join("+"), p.window, JSON.stringify(p.options));
  solution: |
    type Opts = { mss?: number; wscale?: number; sackOk?: boolean; ts?: [number, number]; sack?: [number, number][] };
    type Parsed = {
      srcPort: number; dstPort: number; seq: number; ack: number;
      headerLen: number;      // baytlarda (data offset * 4)
      flags: string[];        // bit tartibida: CWR ECE URG ACK PSH RST SYN FIN
      window: number; checksum: number; urgent: number;
      options: Opts; payload: Uint8Array;
    };

    function parseTcp(seg: Uint8Array): Parsed {
      const r = new net.Reader(seg);
      const srcPort = r.u16(), dstPort = r.u16(), seq = r.u32(), ack = r.u32();
      const headerLen = (r.u8() >> 4) * 4;
      const bits = r.u8();
      const names = ["FIN", "SYN", "RST", "PSH", "ACK", "URG", "ECE", "CWR"]; // bit 0 dan 7 gacha
      const flags = names.map((n, i) => (bits & (1 << i) ? n : "")).filter(Boolean).reverse();
      const window = r.u16(), checksum = r.u16(), urgent = r.u16();

      const options: Opts = {};
      while (r.offset < headerLen) {
        const kind = r.u8();
        if (kind === 0) break;          // EOL
        if (kind === 1) continue;       // NOP
        const len = r.u8();
        const d = new net.Reader(r.take(len - 2));
        if (kind === 2) options.mss = d.u16();
        else if (kind === 3) options.wscale = d.u8();
        else if (kind === 4) options.sackOk = true;
        else if (kind === 8) options.ts = [d.u32(), d.u32()];
        else if (kind === 5) {
          options.sack = [];
          while (!d.eof) options.sack.push([d.u32(), d.u32()]);
        }                               // noma'lum kind: length bilan o'tkazib yuborildi
      }
      return { srcPort, dstPort, seq, ack, headerLen, flags, window, checksum, urgent, options, payload: seg.slice(headerLen) };
    }

    // tcpdump -XX bilan ushlangan SYN (TCP qismi)
    const syn = net.hex("bf72 1f90 a710 4130 0000 0000 a002 faf0 0121 0000 0204 05b4 0402 080a b06f 5019 0000 0000 0103 030a");
    const p = parseTcp(syn);
    console.log(p.headerLen, p.flags.join("+"), p.window, JSON.stringify(p.options));
  solutionNotes: |
    - Data offset 12-baytning yuqori 4 biti: `r.u8() >> 4` so'zlar, `* 4` bayt. Flags 13-bayt: bit 0 FIN, 1 SYN, 2 RST, 3 PSH, 4 ACK, 5 URG, 6 ECE, 7 CWR. Nomlarni bit tartibida massivga qo'yib, teskari aylantirsangiz header'dagi tartib (yuqori bitdan) chiqadi.
    - Options sikli `r.offset < headerLen` shartida ishlaydi. `kind` 0 siklni to'xtatadi, 1 faqat bitta baytni iste'mol qiladi. Qolgan `kind`'larda `length` (2 baytdan keyingi qism `length - 2` bayt) o'qiladi: noma'lum option shu tufayli o'tkazib yuboriladi va parser buzilmaydi.
    - SACK option'ida 8 baytlik bloklar soni `(length - 2) / 8`: ichki Reader `eof` bo'lguncha o'qiladi.
    - Payload `seg.slice(headerLen)`: options'ning borligi-yo'qligi payload boshini siljitadi, shuning uchun 20 deb qattiq qo'yish xato.
  checklist:
    - "Header uzunligi data offset * 4 dan olinadi"
    - "Flags bit tartibida, nomlar bilan qaytariladi"
    - "NOP va EOL uzunliksiz, boshqa option'lar length bilan o'tkaziladi"
    - "MSS, wscale, SACK-permitted, timestamps va SACK bloklari ajratiladi"
    - "Payload header'dan keyin boshlanadi"
---

## Muammo

`tcpdump` qatori production'da har kuni ko'z oldingizdan o'tadi:

`Flags [P.], seq 1:18, ack 1, win 63, options [nop,nop,TS val 2960085017 ecr 3159807026], length 17`

Bu qatorning har bir bo'lagi header'dagi aniq maydon, va tarmoq muammolarining ko'pi shu maydonlarda ko'rinadi. Nega `seq 1:18` deyilgan, 2.8 milliardlik raqam emas? Nega `win 63`, vaholanki server 64 KB dan ko'p qabul qila oladi? Nega SYN paketining header'i 40 bayt, ma'lumotli paketniki 32 bayt, RST'niki 20? `ECONNRESET` kelganda tarmoqdan nima kelgan edi? "Zero window" haqida log nimani bildiradi? Header maydonlarini bilmasdan dump'ni o'qib bo'lmaydi, faqat taxmin qilish mumkin.

Bu dars TCP segment header'ini maydonma-maydon, haqiqiy ushlangan baytlar ustida o'qiydi. Mexanizmlar o'zi (handshake, oyna, qayta yuborish) keyingi darslarda; bu yerda ularning "ovozi" bo'lgan maydonlar.

## Asosiy g'oya

TCP segment - IP paketning payload'i: header va undan keyingi ilova ma'lumoti (payload). Header kamida 20 bayt va 60 baytgacha cho'ziladi. Birinchi 20 bayt hamma segmentda bor (RFC 9293 3.1):

| Offset | Uzunlik | Maydon | Vazifasi |
|---|---|---|---|
| 0 | 16 bit | Source Port | Yuboruvchi port (36-dars) |
| 2 | 16 bit | Destination Port | Qabul qiluvchi port |
| 4 | 32 bit | Sequence Number | Segmentdagi birinchi baytning raqami (SYN bo'lsa ISN) |
| 8 | 32 bit | Acknowledgment Number | Yuboruvchi kutayotgan keyingi bayt raqami (ACK flag yoqilganda ma'noli) |
| 12 | 4 bit | Data Offset | Header uzunligi 32 bitli so'zlarda (5 dan 15 gacha) |
| 12 | 4 bit | Rsrvd | Zaxira: yuboruvchi nol qo'yadi, qabul qiluvchi e'tiborsiz qoldiradi |
| 13 | 8 bit | Flags | CWR, ECE, URG, ACK, PSH, RST, SYN, FIN (yuqori bitdan pastga) |
| 14 | 16 bit | Window | Qabul qiluvchi hozir qabul qila oladigan bayt soni (scale bilan) |
| 16 | 16 bit | Checksum | Pseudo-header, header va payload bo'yicha, majburiy |
| 18 | 16 bit | Urgent Pointer | URG yoqilganda ma'noli |
| 20 | 0-40 bayt | Options | Data Offset > 5 bo'lsa mavjud |

### Sequence va acknowledgment

TCP segmentlarni emas, **baytlarni** sanaydi. Sequence number segmentdagi birinchi baytning raqami; ACK raqami "bu raqamgacha hamma bayt keldi, keyingisini kutyapman" degani, ya'ni kumulyativ (RFC 9293 3.4, ARQ nazariyasi 38-darsda). Ikki istisno: `SYN` va `FIN` har biri bitta sequence raqamini egallaydi, garchi payload bo'lmasa ham. Shuning uchun SYN yuborgan tomonga javob `ack = ISN + 1` bo'ladi, 17 baytli ma'lumotdan keyin `ack` 17 ga oshadi, FIN esa yana 1 ga. Sequence raqami 32 bitli va modul 2^32 bo'yicha aylanadi. Boshlang'ich raqam (ISN) nol emas va tasodifiy: 40-darsda.

`tcpdump` va Wireshark odatda **nisbiy** raqamlarni ko'rsatadi (ulanishning birinchi segmentidan boshlab 0), shuning uchun `seq 1:18` o'qiladi. `tcpdump -S` mutlaq raqamlarni beradi: log yoki boshqa asbob bilan solishtirishda shu kerak.

### Flags

| Flag | Ma'nosi | Qayerda ko'rinadi |
|---|---|---|
| `SYN` | Sequence raqamlarni sinxronlash, ulanish ochish | Handshake'ning birinchi ikki segmenti (40-dars) |
| `ACK` | Acknowledgment maydoni ma'noli | Birinchi SYN'dan boshqa deyarli hamma segmentda |
| `FIN` | Yuboruvchida boshqa ma'lumot yo'q | Ulanishni yopish (41-dars) |
| `RST` | Ulanishni darhol bekor qilish | Yopiq port'ga SYN, noma'lum segment, `SO_LINGER 0` (61-dars) |
| `PSH` | Push: yuboruvchi buferini bo'shatdi, ma'lumotni darhol ilovaga bering | Ko'pincha ilova yozuvining oxirgi segmentida |
| `URG` | Urgent Pointer ma'noli | Deyarli ishlatilmaydi |
| `ECE`, `CWR` | ECN (RFC 3168): tiqilish belgisi va unga javob | ECN yoqilgan yo'llarda (53-dars) |

`PSH` ni "ma'lumotni darhol yubor" deb o'ylash keng tarqalgan xato: RFC 9293 PSH yozuv chegarasi emasligini ta'kidlaydi, u segment chegaralaridan mustaqil. `URG` va urgent pointer "out-of-band" ma'lumot uchun mo'ljallangan, lekin RFC 9293 yangi ilovalarga ularni ishlatmaslikni tavsiya qiladi (SHOULD NOT), garchi implementatsiyalar hali ham qo'llab-quvvatlashi shart.

### Window va checksum

**Window** - qabul qiluvchining bo'sh bufer hajmi: yuboruvchi ACK'dagi raqamdan boshlab shuncha bayt yuborishi mumkin (flow control, 43-dars). 16 bit faqat 65535 gacha, shuning uchun SYN'da kelishilgan **window scale** option qiymatni `2^wscale` ga ko'paytiradi (45-dars). Muhim istisno: SYN va SYN-ACK'dagi window **scale qilinmaydi** (RFC 7323). Window 0 "to'xtang, bufer to'la" degani (zero window).

**Checksum** UDP'dagi kabi pseudo-header (manba va manzil IP, protokol, TCP uzunligi) ni ham qamraydi, lekin TCP'da u hech qachon ixtiyoriy emas: yuboruvchi hisoblashi (MUST), qabul qiluvchi tekshirishi shart (RFC 9293 3.1). Algoritm 37-darsdagi bilan bir xil.

## Chuqurroq: options va header uzunligi

Data Offset 4 bit va so'zlarda (4 bayt) sanaladi, shuning uchun header 20 dan 60 baytgacha, options uchun eng ko'pi 40 bayt. Options `kind`, `length`, `data` ko'rinishida; `kind` 0 (EOL, oxiri) va 1 (NOP, to'ldirish) uzunliksiz bitta bayt. Qabul qiluvchi noma'lum `kind` ni `length` bo'yicha o'tkazib yuboradi: shu tufayli yangi option'lar eski implementatsiyalarni buzmaydi. Eng keng tarqalganlari:

| Kind | Nomi | Uzunlik | Qayerda | Dars |
|---|---|---|---|---|
| 2 | MSS | 4 | Faqat SYN'da: qabul qilinadigan eng katta payload | 45 |
| 3 | Window Scale | 3 | Faqat SYN'da | 45 |
| 4 | SACK-permitted | 2 | Faqat SYN'da | 45 |
| 5 | SACK | 2 + 8n | ACK'larda: kelgan bo'laklar chegaralari | 45 |
| 8 | Timestamps | 10 | Hamma segmentda (kelishilgan bo'lsa): RTT o'lchash | 45 |

MSS 1460 tasodifiy emas: Ethernet MTU 1500 dan IP (20) va TCP (20) header'lar ayirilgan (14-dars). Timestamps option har segmentga 12 bayt (10 + 2 NOP) qo'shadi, shuning uchun amalda ma'lumotli segmentda payload odatda 1448 bayt, header esa 32 bayt. Header kattaligi shu "yashirin" narx.

## Misol: haqiqiy segmentlar baytma-bayt

Ikki namespace orasida veth (`192.0.2.10` mijoz, `192.0.2.20:8080` server). Python klient ulanadi, 17 bayt yuboradi, server 2 bayt javob beradi va yopadi. Checksum offload'ni o'chirib ushlangan (to'g'ri checksum uchun):

```bash
ip netns exec l39s tcpdump -i v39s -nn -w l39.pcap 'tcp port 8080' &
ip netns exec l39c python3 klient.py    # 17 bayt yuboradi, 2 bayt oladi, yopadi
tcpdump -nn -r l39.pcap | sed -n '1,4p;8p'
```

```text
16:00:38.207015 IP 192.0.2.10.49010 > 192.0.2.20.8080: Flags [S], seq 2802860336, win 64240, options [mss 1460,sackOK,TS val 2960085017 ecr 0,nop,wscale 10], length 0
16:00:38.207027 IP 192.0.2.20.8080 > 192.0.2.10.49010: Flags [S.], seq 1159293127, ack 2802860337, win 65160, options [mss 1460,sackOK,TS val 3159807026 ecr 2960085017,nop,wscale 10], length 0
16:00:38.207037 IP 192.0.2.10.49010 > 192.0.2.20.8080: Flags [.], ack 1, win 63, options [nop,nop,TS val 2960085017 ecr 3159807026], length 0
16:00:38.207144 IP 192.0.2.10.49010 > 192.0.2.20.8080: Flags [P.], seq 1:18, ack 1, win 63, options [nop,nop,TS val 2960085017 ecr 3159807026], length 17
16:00:38.207286 IP 192.0.2.20.8080 > 192.0.2.10.49010: Flags [F.], seq 3, ack 18, win 64, options [nop,nop,TS val 3159807026 ecr 2960085017], length 0
```

`tcpdump` `.` belgisi ACK flag'ini bildiradi, `[S.]` SYN va ACK. Birinchi segmentni (SYN) `tcpdump -XX` ning hex ko'rinishidan laboratoriyada Reader bilan maydonma-maydon o'qiymiz (Ethernet va IPv4 header'larni tashlab, TCP qismidan boshlab):

```net run
// curl o'rniga Python klient: 192.0.2.10 -> 192.0.2.20:8080, birinchi segment (SYN)
const frame = net.hex(`
  0x0000:  f677 3f9d f2de de08 7127 6690 0800 4500  .w?.....q'f...E.
  0x0010:  003c afc8 4000 4006 06d5 c000 020a c000  .<..@.@.........
  0x0020:  0214 bf72 1f90 a710 4130 0000 0000 a002  ...r....A0......
  0x0030:  faf0 0121 0000 0204 05b4 0402 080a b06f  ...!...........o
  0x0040:  5019 0000 0000 0103 030a                 P.........`);
const tcpBytes = frame.slice(34);          // Ethernet (14) + IPv4 (20) dan keyin
const r = new net.Reader(tcpBytes);
const rows: { offset: number; maydon: string; hex: string; qiymat: string | number }[] = [];
const field = (name: string, size: number, read: () => number | string) => {
  const offset = r.offset, v = read();
  rows.push({ offset, maydon: name, hex: net.toHex(tcpBytes.slice(offset, offset + size), ""), qiymat: v });
};
field("source port", 2, () => r.u16());
field("destination port", 2, () => r.u16());
field("sequence number", 4, () => r.u32());
field("acknowledgment number", 4, () => r.u32());
const off = tcpBytes[12] >> 4;
field("data offset (so'z)", 1, () => (r.u8() >> 4));
field("flags", 1, () => { const f = r.u8(); return net.tcp.flagString(f) + " (0x" + f.toString(16).padStart(2, "0") + ")"; });
field("window", 2, () => r.u16());
field("checksum", 2, () => "0x" + r.u16().toString(16));
field("urgent pointer", 2, () => r.u16());
net.table(rows);
console.log("header uzunligi:", off * 4, "bayt, options:", off * 4 - 20, "bayt");

// options: kind, length, qiymat
const opts: string[] = [];
while (r.offset < off * 4) {
  const kind = r.u8();
  if (kind === 1) { opts.push("NOP"); continue; }
  const len = r.u8(), data = r.take(len - 2);
  opts.push(({ 2: "MSS", 3: "wscale", 4: "SACK-permitted", 8: "timestamps" } as Record<number, string>)[kind] + " [" + net.toHex(data, "") + "]");
}
console.log(opts.join(", "));
```

```text
 offset | maydon                | hex      | qiymat
--------+-----------------------+----------+------------
 0      | source port           | bf72     | 49010
 2      | destination port      | 1f90     | 8080
 4      | sequence number       | a7104130 | 2802860336
 8      | acknowledgment number | 00000000 | 0
 12     | data offset (so'z)    | a0       | 10
 13     | flags                 | 02       | S (0x02)
 14     | window                | faf0     | 64240
 16     | checksum              | 0121     | 0x121
 18     | urgent pointer        | 0000     | 0
header uzunligi: 40 bayt, options: 20 bayt
MSS [05b4], SACK-permitted [], timestamps [b06f501900000000], NOP, wscale [0a]
```

Data offset `a` = 10 so'z = 40 bayt, ya'ni 20 bayt options. Flags `0x02` = faqat SYN. Window 64240 SYN'da scale qilinmagan. Options bo'yicha: MSS 1460 (`05b4`), SACK-permitted, timestamps, NOP (to'ldirish, keyingi option 4 baytlik chegarada boshlanishi uchun) va wscale 10 (`0a`). Sequence raqami `2802860336` mutlaq ISN, ACK maydoni nol (ACK flag yoqilmagan). `flagString` harflari header'dagi bit tartibida chiqadi (`AP` = ACK va PSH), `tcpdump` ning `[P.]` yozuvidan farq qiladi.

Endi to'rt segmentni birga ko'ramiz va sequence raqamlarning hisobini tekshiramiz: nisbiy raqamlar, segment egallagan sequence maydoni, window'ning haqiqiy qiymati.

```net run
// Bitta ulanishning 4 segmenti (192.0.2.10.49010 <-> 192.0.2.20.8080), tcpdump -XX bilan ushlangan
const dump = {
  syn: `0x0000:  f677 3f9d f2de de08 7127 6690 0800 4500
          0x0010:  003c afc8 4000 4006 06d5 c000 020a c000
          0x0020:  0214 bf72 1f90 a710 4130 0000 0000 a002
          0x0030:  faf0 0121 0000 0204 05b4 0402 080a b06f
          0x0040:  5019 0000 0000 0103 030a`,
  synack: `0x0000:  de08 7127 6690 f677 3f9d f2de 0800 4500
          0x0010:  003c 0000 4000 4006 b69d c000 0214 c000
          0x0020:  020a 1f90 bf72 4519 68c7 a710 4131 a012
          0x0030:  fe88 bf0d 0000 0204 05b4 0402 080a bc56
          0x0040:  d432 b06f 5019 0103 030a`,
  data: `0x0000:  f677 3f9d f2de de08 7127 6690 0800 4500
          0x0010:  0045 afca 4000 4006 06ca c000 020a c000
          0x0020:  0214 bf72 1f90 a710 4131 4519 68c8 8018
          0x0030:  003f ad31 0000 0101 080a b06f 5019 bc56
          0x0040:  d432 6770 733a 3431 2e33 3131 2c36 392e
          0x0050:  3237 39`,
  fin: `0x0000:  de08 7127 6690 f677 3f9d f2de 0800 4500
          0x0010:  0034 9b76 4000 4006 1b2f c000 0214 c000
          0x0020:  020a 1f90 bf72 4519 68ca a710 4142 8011
          0x0030:  0040 ec11 0000 0101 080a bc56 d432 b06f
          0x0040:  5019`,
};
const isn = { "192.0.2.10": 0xa7104130, "192.0.2.20": 0x451968c7 }; // SYN va SYN-ACK'dagi seq
const wscale = 10;                                                  // ikkala tomon SYN'da wscale 10 yuborgan
const rows = Object.entries(dump).map(([nom, hexText]) => {
  const eth = net.ethernet.decode(net.hex(hexText));
  const ip = net.ipv4.decode(eth.payload);
  const t = net.tcp.decode(ip.payload, ip);
  const syn = t.flags.SYN ? 1 : 0, fin = t.flags.FIN ? 1 : 0;
  const mine = (isn as Record<string, number>)[ip.src], peer = (isn as Record<string, number>)[ip.dst];
  return {
    segment: nom, kimdan: ip.src + ":" + t.srcPort, flags: t.flagString,
    seq_rel: (t.seq - mine) >>> 0, ack_rel: t.flags.ACK ? (t.ack - peer) >>> 0 : "-",
    payload: t.payload.length, seq_sig: t.payload.length + syn + fin,
    win_maydon: t.window, win_haqiqiy: t.flags.SYN ? t.window : t.window * 2 ** wscale,
    checksum: t.checksumOk ? "to'g'ri" : "NOTO'G'RI",
  };
});
net.table(rows);
```

```text
 segment | kimdan           | flags | seq_rel | ack_rel | payload | seq_sig | win_maydon | win_haqiqiy | checksum
---------+------------------+-------+---------+---------+---------+---------+------------+-------------+----------
 syn     | 192.0.2.10:49010 | S     | 0       | -       | 0       | 1       | 64240      | 64240       | to'g'ri
 synack  | 192.0.2.20:8080  | AS    | 0       | 1       | 0       | 1       | 65160      | 65160       | to'g'ri
 data    | 192.0.2.10:49010 | AP    | 1       | 1       | 17      | 17      | 63         | 64512       | to'g'ri
 fin     | 192.0.2.20:8080  | AF    | 3       | 18      | 0       | 1       | 64         | 65536       | to'g'ri
```

SYN `seq 0` dan boshlanadi va 1 raqamni egallaydi, shuning uchun SYN-ACK `ack 1`, mijozning ma'lumoti esa `seq 1` dan. 17 baytli ma'lumotdan keyin server `ack 18` yuboradi (`1 + 17`). Server FIN'i `seq 3` da: 1 (uning SYN'i) + 2 bayt javob uchun, FIN o'zi esa keyingi raqamni egallaydi, shuning uchun mijoz uni keyingi segmentida `ack 4` bilan tasdiqlaydi. Window ustunlari: tcpdump `win 63` ko'rsatgan segment aslida `63 * 2^10 = 64512` bayt, `win 64` esa 65536. SYN va SYN-ACK'da `win_maydon` bilan `win_haqiqiy` bir xil, chunki ular scale qilinmaydi. Barcha checksum'lar to'g'ri.

### RST: yopiq portga SYN

Server tarafda 9999 portda hech kim yo'q. Mijoz `connect()` qilganda darhol `ConnectionRefusedError(111)` oladi. Ushlangan ikki segment:

```net run
// Tinglovchisi yo'q 9999 portga SYN va javob (RST, ACK). tcpdump -XX bilan ushlangan.
const show = (nom: string, text: string) => {
  const ip = net.ipv4.decode(net.ethernet.decode(net.hex(text)).payload);
  const t = net.tcp.decode(ip.payload, ip);
  return { segment: nom, flags: t.flagString, seq: t.seq, ack: t.ack, window: t.window, header: t.headerLength, checksum: t.checksumOk ? "to'g'ri" : "NOTO'G'RI" };
};
const syn = show("SYN", `0x0000:  f677 3f9d f2de de08 7127 6690 0800 4500
  0x0010:  003c 407e 4000 4006 761f c000 020a c000
  0x0020:  0214 87e0 270f a5a9 5d5f 0000 0000 a002
  0x0030:  faf0 ef7a 0000 0204 05b4 0402 080a 28ad
  0x0040:  fecc 0000 0000 0103 030a`);
const rst = show("javob", `0x0000:  de08 7127 6690 f677 3f9d f2de 0800 4500
  0x0010:  0028 0000 4000 4006 b6b1 c000 0214 c000
  0x0020:  020a 270f 87e0 0000 0000 a5a9 5d60 5014
  0x0030:  0000 79b8 0000`);
net.table([syn, rst]);
console.log("RST ack == SYN seq + 1:", rst.ack === syn.seq + 1);
```

```text
 segment | flags | seq        | ack        | window | header | checksum
---------+-------+------------+------------+--------+--------+----------
 SYN     | S     | 2779340127 | 0          | 64240  | 40     | to'g'ri
 javob   | AR    | 0          | 2779340128 | 0      | 20     | to'g'ri
RST ack == SYN seq + 1: true
```

Javob bitta segment, 20 baytlik header (options yo'q), flags `AR` ya'ni RST va ACK, window 0. RFC 9293 (3.5.2) qoidasi: kelgan segmentda ACK bo'lmasa RST'ning sequence raqami 0 va `ack` = kelgan segmentning `seq + uzunlik`, SYN 1 raqam sanaladi. Bu yerda `ack = 2779340128 = 2779340127 + 1`. Mijoz kernel'i buni "ulanish rad etildi" deb o'qiydi (`ECONNREFUSED`). Firewall paketni jim tashlasa bunday javob bo'lmaydi va mijoz timeout kutadi (36-dars).

### Mashq: TCP header parser

`parseTcp(seg)` funksiyasini yozing: TCP segment baytlaridan hamma maydonni (flags nomlar ro'yxati bilan) va options'ni o'qisin. Starter faqat portlar va raqamlarni o'qiydi.

```net run
type Opts = { mss?: number; wscale?: number; sackOk?: boolean; ts?: [number, number]; sack?: [number, number][] };
type Parsed = {
  srcPort: number; dstPort: number; seq: number; ack: number;
  headerLen: number;      // baytlarda (data offset * 4)
  flags: string[];        // bit tartibida: CWR ECE URG ACK PSH RST SYN FIN
  window: number; checksum: number; urgent: number;
  options: Opts; payload: Uint8Array;
};

function parseTcp(seg: Uint8Array): Parsed {
  const r = new net.Reader(seg);
  const srcPort = r.u16(), dstPort = r.u16(), seq = r.u32(), ack = r.u32();
  // TODO: data offset va flags baytini o'qing, window/checksum/urgent'ni o'qing,
  //       options'ni kind/length bo'yicha yuring (NOP=1, EOL=0 uzunliksiz; noma'lum kind'ni length bilan o'tkazing),
  //       payload header'dan keyin boshlanadi.
  return { srcPort, dstPort, seq, ack, headerLen: 20, flags: [], window: 0, checksum: 0, urgent: 0, options: {}, payload: seg.slice(20) };
}

// tcpdump -XX bilan ushlangan SYN (TCP qismi)
const syn = net.hex("bf72 1f90 a710 4130 0000 0000 a002 faf0 0121 0000 0204 05b4 0402 080a b06f 5019 0000 0000 0103 030a");
const p = parseTcp(syn);
console.log(p.headerLen, p.flags.join("+"), p.window, JSON.stringify(p.options));
```

```net test
const enc = (o: any) => net.tcp.encode({ srcPort: 1234, dstPort: 443, seq: 100, ack: 200, window: 1000, ...o });
check("SYN: 40 bayt header, MSS, wscale, SACK-permitted, timestamps", () => {
  const q = parseTcp(syn);
  return q.headerLen === 40 && q.flags.join() === "SYN" && q.options.mss === 1460 && q.options.wscale === 10
    && q.options.sackOk === true && q.options.ts![0] === 0xb06f5019 && q.options.ts![1] === 0 && q.payload.length === 0;
});
check("flag'lar bit tartibida: ACK, PSH, FIN", () => parseTcp(enc({ flags: "FPA", payload: net.fromAscii("hi") })).flags.join() === "ACK,PSH,FIN");
check("CWR va ECE flag'lari", () => parseTcp(enc({ flags: "CEA" })).flags.join() === "CWR,ECE,ACK");
check("payload header'dan keyin boshlanadi (timestamps bilan 32 bayt)", () => {
  const q = parseTcp(enc({ flags: "PA", options: { ts: [7, 9] }, payload: net.fromAscii("salom") }));
  return q.headerLen === 32 && net.ascii(q.payload) === "salom" && q.options.ts![0] === 7 && q.seq === 100 && q.ack === 200 && q.window === 1000;
});
check("SACK bloklari o'qiladi", () => {
  const q = parseTcp(enc({ flags: "A", options: { sack: [[1000, 2000], [3000, 4000]] } }));
  return JSON.stringify(q.options.sack) === "[[1000,2000],[3000,4000]]";
});
check("noma'lum option length bilan o'tkaziladi, EOL to'xtatadi", () => {
  const w = new net.Writer().u16(1).u16(2).u32(3).u32(4).u8(8 << 4).u8(0x10).u16(5).u16(0).u16(0)
    .bytes(new Uint8Array([34, 6, 1, 2, 3, 4, 1, 3, 3, 7, 0, 0])); // noma'lum kind 34, NOP, wscale 7, EOL
  const q = parseTcp(w.toBytes());
  return q.headerLen === 32 && q.options.wscale === 7 && q.options.mss === undefined;
});
```

Starter SYN'ni 20 baytlik header deb hisoblaydi va options'ni umuman ko'rmaydi (`20  0 {}`). To'g'risi: header uzunligi `data offset * 4`, options shu uzunlikda tugaguncha o'qiladi, payload header'dan keyin boshlanadi. Options siklida `NOP` va `EOL` uzunlik baytiga ega emasligini va noma'lum `kind` ni `length` bilan o'tkazib yuborishni unutmang.

## Qachon qo'llamaslik kerak

- **Dump'dagi raqamlarni mutlaq deb o'qish.** `tcpdump` va Wireshark nisbiy `seq`/`ack` ko'rsatadi. Boshqa asbob yoki ilova logidagi raqam bilan solishtirishdan oldin `-S` bilan mutlaqini oling. Aksincha, bir ulanishning ikki tomoni har xil ISN ga ega: ularni bir-biridan ayirib bo'lmaydi.
- **`win` ni haqiqiy window deb o'qish.** tcpdump `win` ni scale qilmasdan ko'rsatadi (SYN'dan olingan wscale ni bilsangiz, siz ko'paytirasiz). `win 63` 63 bayt emas.
- **PSH ni "darhol yubor" deb o'ylash.** Bu yozuv chegarasi emas va ilova xabar chegaralarini PSH orqali aniqlay olmaydi (74-dars).
- **URG bilan out-of-band yuborish.** Standart yangi ilovalarga ularni tavsiya qilmaydi, ko'p middlebox'lar va kutubxonalar bu maydonni noto'g'ri ishlaydi. Alohida ulanish yoki xabar formatidagi tur maydoni ishonchliroq.
- **Ushlangan chiquvchi paketda "bad checksum" ko'rsa, uni buzilgan deb hisoblash.** Checksum offload yoqilgan bo'lsa kernel uni hisoblamagan, tarmoq kartasi keyin to'ldiradi. Haqiqiy buzilishni qabul tomonda (`TcpInCsumErrors`) qidiring.
- **Reserved bit'larni ishlatish.** Zaxira bitlar yuboruvchi tomonidan nol bo'lishi kerak, ba'zi tarmoq qurilmalari noldan boshqa qiymatli segmentlarni tashlaydi.

## Production'da

- Flag bo'yicha filtr: `tcpdump -nn 'tcp[tcpflags] & tcp-rst != 0'` faqat RST'larni ko'rsatadi, `'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn'` faqat birinchi SYN'larni (SYN-ACK'siz). Filtr sintaksisi pcap-filter hujjatida (99-dars).
- Mutlaq raqamlar kerak bo'lsa `tcpdump -S`, hex uchun `-XX`; ushlangan hex'ni shu kursdagi `net.hex` ga qo'yib, baytma-bayt tahlil qiling.
- RST'lar: `nstat -az TcpOutRsts TcpEstabResets TcpAttemptFails`. `TcpAttemptFails` o'ssa ulanish urinishlari rad etilgan yoki vaqt tugagan; `TcpEstabResets` o'rnatilgan ulanishlar RST bilan uzilgan. `TcpInCsumErrors` buzilgan segmentlarni sanaydi.
- Zero window va oyna dinamikasi `ss -ti` da (`rcv_space`, `snd_wnd` kabi maydonlar, 55-dars), paketda esa `win 0` segmentlari.
- Segment hajmi: har ma'lumotli segmentda header 32 bayt bo'lsa payload `MSS - 12`. `curl` yoki ilova metrikalarida bandwidth'ni baholaganda header narxini hisobga oling.

## Xulosa

- TCP header 20 baytdan 60 baytgacha: 20 baytlik qat'iy qism (portlar, sequence, ACK, data offset, flags, window, checksum, urgent) va 40 baytgacha options.
- Sequence raqami baytlarni sanaydi, ACK kumulyativ (keyingi kutilayotgan bayt). SYN va FIN har biri bitta raqam egallaydi. `tcpdump` odatda nisbiy raqam ko'rsatadi.
- Flags harakatni belgilaydi: SYN ochadi, FIN yopadi, RST bekor qiladi, PSH yozuv chegarasi emas, URG yangi ilovalarga tavsiya etilmaydi, ECE va CWR tiqilish belgisi uchun.
- Window 16 bit va wscale option bilan ko'paytiriladi (SYN'dagi window scale qilinmaydi). `win 0` zero window. Checksum pseudo-header'ni qamraydi va majburiy.
- Options `kind/length/data` formatida: MSS, window scale, SACK-permitted faqat SYN'da, SACK va timestamps keyingi segmentlarda. Noma'lum option `length` bilan o'tkazib yuboriladi.
- Yopiq portga SYN'ga javob RST va ACK (`seq 0`, `ack = SYN seq + 1`, window 0): mijozda `ECONNREFUSED`.
