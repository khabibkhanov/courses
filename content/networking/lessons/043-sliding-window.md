---
n: 43
slug: sliding-window
title: "Sequence, ACK, sliding window va flow control"
summary: "TCP bayt oqimini qanday hisoblaydi: sequence va cumulative ACK, sliding window, qabul qiluvchi oynasi (flow control) va u nega throughput'ni window/RTT bilan cheklaydi. Zero window va window probe, silly window syndrome (RFC 9293 va RFC 813 g'oyasi), Linux'da qabul buferi va autotuning. Simulyatorda sekin o'qiydigan ilova win 0 ni keltirib chiqaradi, qabul buferi o'lchami throughput'ni o'zgartiradi; real veth ulanishida tcpdump va ss chiqishi, Node.js'da write() va drain."
duration: 55
sources:
  - id: rfc9293
    note: "3.3.1 (send va receive sequence space o'zgaruvchilari SND.UNA, SND.NXT, RCV.NXT, RCV.WND), 3.4 (acceptable ACK, modulo 2^32 arifmetika), 3.8.6.1 (zero window probing), 3.8.6.2 (receiver SWS avoidance), oyna kichraytirilmasligi tavsiyasi"
  - id: rfc813
    note: "3-bo'lim (Silly Window Syndrome): qabul qiluvchi va yuboruvchi tomonidagi mayda oyna va mayda segmentlar muammosi, Clark'ning davosi"
  - id: stevens
    note: "TCP bulk data flow, sliding window va zero window probe (fon sifatida)"
quiz:
  - q: "Bir ulanishda mijoz tomonda `ss -tin` Send-Q = 88328 va `rwnd_limited:1416ms(100.0%)` ko'rsatadi, server tomonda Recv-Q = 6344. Paket yo'qolishi yo'q. Muammo qayerda?"
    options:
      - "Link sig'imi yetmayapti: router navbati to'lgan va yuboruvchi kutyapti"
      - "Mijozning congestion window'i kichik: ulanish hali slow start'da o'syapti"
      - "Server TCP stack'i paketlarni checksum xatosi tufayli tashlab yuboryapti"
      - "Server ilovasi socket'dan yetarli o'qimayapti: qabul oynasi yuboruvchini to'xtatyapti"
    answer: 3
    explain: "Recv-Q serverning kernel buferidagi ilova hali o'qimagan baytlar, `rwnd_limited` esa yuboruvchi vaqtining qancha qismi qabul oynasi tufayli to'xtaganini aytadi. Bu flow control: yuboruvchi sekin emas, qabul qiluvchi ilova sekin. Yo'qolish bo'lmagani uchun router navbati yoki checksum sababi emas; cwnd cheklasa `rwnd_limited` emas, boshqa ko'rsatkich o'sardi."
  - q: "Mijoz va server orasida link 1 Gbit/s, RTT 80 ms, qabul oynasi 64000 bayt (window scaling yo'q). Bitta ulanishning yuqori chegarasi qancha?"
    options:
      - "6.4 Mbit/s atrofida: har RTT'da ko'pi bilan bir oyna bayt"
      - "1 Gbit/s atrofida: chegarani link tezligi belgilaydi, oyna emas"
      - "64 Mbit/s atrofida: oyna bayt emas, kilobitlarda hisoblanadi"
      - "Chegara yo'q: cwnd o'sib, qabul oynasidan oshib yuboraveradi"
    answer: 0
    explain: "Yuboruvchi tasdiqlanmagan bayt miqdorini min(cwnd, rwnd) dan oshirmaydi. Oyna 64000 bayt bo'lsa, har RTT'da shuncha bayt yuboriladi: 64000 * 8 bit / 0.08 s = 6.4 Mbit/s. Link tezligi bu yerda ahamiyatsiz. cwnd oynadan oshib ketishi mumkin, lekin yuborish ikkisining kichigi bilan cheklanadi."
  - q: "Qabul buferi 8000 bayt, mss 1000, oyna 0 e'lon qilingan. Ilova 300 bayt o'qidi. SWS himoyasi bor qabul qiluvchi qanday oyna e'lon qiladi?"
    options:
      - "300 bayt: qancha joy bo'shagan bo'lsa, shuncha e'lon qilinadi"
      - "8000 bayt: ilova o'qiy boshlasa, bufer bo'sh hisoblanadi"
      - "0: bo'sh joy 1000 baytga yetmaguncha oyna kengaytirilmaydi"
      - "1 bayt: yuboruvchining window probe yuborishi uchun joy ochiladi"
    answer: 2
    explain: "RFC 9293 3.8.6.2.2: oyna o'ng chegarasi bo'sh joy min(Fr * bufer, MSS) ga o'smaguncha joyida turadi (Fr tavsiyasi 1/2). Aks holda yuboruvchi 300 baytlik mayda segmentlar yuboradi va har segment 40+ bayt header olib yuradi (silly window syndrome). 8000 bayt noto'g'ri: ilova hamma narsani o'qimadi."
  - q: "Qabul oynasi 0 bo'lgan paytda yuboruvchi nega vaqti-vaqti bilan probe segment yuborishda davom etadi?"
    options:
      - "Probe qabul qiluvchining to'lgan buferini bo'shatib, ilovani o'qishga majbur qiladi"
      - "Probe NAT yozuvini yangilash uchun ketadi, TCP oqim boshqaruviga aloqasi yo'q"
      - "Yuboruvchi har probe bilan qabul oynasini o'zi bosqichma-bosqich oshirib boradi"
      - "Window update ACK'i yo'qolsa, probe'siz ikki tomon abadiy kutardi"
    answer: 3
    explain: "Window update oddiy ACK, u yo'qolsa yuboruvchi oyna ochilganini bilmaydi, qabul qiluvchi esa yangi ma'lumot kutadi: deadlock. RFC 9293 3.8.6.1 zero window probing'ni majburiy qiladi (birinchisi bir RTO'dan keyin, intervallar eksponensial o'sadi). Probe buferni bo'shatmaydi va oynani yuboruvchi o'zi o'zgartira olmaydi."
  - q: "Tarmoq jamoasi katta fayl uzatiladigan, RTT 150 ms bo'lgan qabul serverida ilova kodida `SO_RCVBUF` ni 64 KiB ga qo'ydi. Natija?"
    options:
      - "Hech narsa o'zgarmaydi: autotuning yoqiq, shuning uchun kernel qiymatni rad etadi"
      - "Autotuning o'chadi va bitta ulanish tezligi taxminan bufer / RTT bilan cheklanadi"
      - "Window scaling o'chadi, lekin kichik bufer tufayli throughput baribir oshadi"
      - "Faqat yuborish tomoni sekinlashadi, qabul tezligi avvalgidek qolaveradi"
    answer: 1
    explain: "ip-sysctl hujjati: `setsockopt` bilan `SO_RCVBUF` o'rnatish qabul buferi autotuning'ini o'chiradi. Qo'lda berilgan kichik qiymat oynani cheklaydi: 64 KiB / 0.15 s = 3.5 Mbit/s atrofida. Odatda kernel autotuning'iga ishonish yaxshiroq."
  - q: "Tcpdump'da `ack 4001, win 0` ko'rinadi. Bu nimani anglatadi?"
    options:
      - "4001-baytgacha hammasi olingan, lekin bufer to'la: hozircha yubormang"
      - "4001-raqamli segment yo'qolgan, uni darhol qayta yuborish kerak"
      - "Ulanish yopilmoqda: qabul qiluvchi 4001-baytdan keyin FIN kutyapti"
      - "Qabul qiluvchining umumiy buferi 4001 bayt, oyna esa hali o'lchanmagan"
    answer: 0
    explain: "ACK raqami keyingi kutilayotgan bayt ketma-ketligi (cumulative ACK): 4000 baytgacha olingan. `win 0` oyna to'lganini bildiradi. Yo'qolish dup ACK bilan (bir xil ack, win o'zgarmagan) ko'rinadi, yopilish FIN bilan; bufer hajmi `win` bilan bir narsa emas, `win` hozirgi bo'sh joy."
task:
  title: "Qabul oynasi hisoblagich (SWS himoyasi bilan)"
  prompt: |
    `advertised(buf, mss, events)` funksiyasini yozing. U qabul qiluvchi har hodisadan keyin e'lon qiladigan oynani (bayt) qaytaradi.

    - `buf` - qabul buferi (bayt), `mss` - segment o'lchami.
    - `events` - tartib bilan: `{ type: "recv", n }` (n bayt keldi va buferga tushdi), `{ type: "read", n }` (ilova n bayt o'qidi).
    - `recv` da oyna o'ng chegarasi (`RCV.NXT + RCV.WND`) joyida qoladi: kelgan n bayt e'lon qilingan oynadan ketadi. Kelgan bayt hech qachon e'lon qilingan oynadan oshmaydi deb hisoblang.
    - SWS himoyasi (RFC 9293 3.8.6.2.2): `buf - user - wnd >= min(buf / 2, mss)` bo'lgandagina oyna `buf - user` ga kengayadi (`user` - buferdagi o'qilmagan bayt, `wnd` - hozirgi e'lon qilingan oyna). Aks holda oyna o'zgarmaydi.

    Boshida oyna `buf`. Natija - har hodisadan keyingi oynalar massivi. Testlar turli `buf` va `mss` bilan tekshiradi.
  lang: ts
  starter: |
    type Ev = { type: "recv" | "read"; n: number };

    // Har hodisadan keyin qabul qiluvchi e'lon qiladigan oyna (bayt).
    // buf - qabul buferi, mss - segment o'lchami, events - kelgan ("recv") va ilova o'qigan ("read") baytlar.
    function advertised(buf: number, mss: number, events: Ev[]): number[] {
      // TODO: oyna o'ng chegarasi kichraymaydi; SWS himoyasini qo'shing.
      let user = 0; // buferda turgan, ilova hali o'qimagan bayt
      const out: number[] = [];
      for (const e of events) {
        if (e.type === "recv") user += e.n;
        else user -= e.n;
        out.push(buf - user);
      }
      return out;
    }

    const R = (n: number): Ev => ({ type: "recv", n });
    const D = (n: number): Ev => ({ type: "read", n });
    console.log(JSON.stringify(advertised(4000, 1000, [R(1000), R(1000), R(1000), R(1000), D(500), D(500), D(1000)])));
  solution: |
    type Ev = { type: "recv" | "read"; n: number };

    // Har hodisadan keyin qabul qiluvchi e'lon qiladigan oyna (bayt).
    // buf - qabul buferi, mss - segment o'lchami, events - kelgan ("recv") va ilova o'qigan ("read") baytlar.
    function advertised(buf: number, mss: number, events: Ev[]): number[] {
      let user = 0; // buferda turgan, ilova hali o'qimagan bayt
      let wnd = buf; // hozir e'lon qilingan oyna
      const out: number[] = [];
      for (const e of events) {
        if (e.type === "recv") {
          user += e.n;
          wnd -= e.n; // o'ng chegara joyida: kelgan bayt oynadan ketadi
        } else user -= e.n;
        // SWS himoyasi: bo'sh joy min(buf / 2, mss) ga o'smaguncha oyna kengaytirilmaydi
        if (buf - user - wnd >= Math.min(buf / 2, mss)) wnd = buf - user;
        out.push(wnd);
      }
      return out;
    }

    const R = (n: number): Ev => ({ type: "recv", n });
    const D = (n: number): Ev => ({ type: "read", n });
    console.log(JSON.stringify(advertised(4000, 1000, [R(1000), R(1000), R(1000), R(1000), D(500), D(500), D(1000)])));
  solutionNotes: |
    - Ikki holatni alohida kuzatamiz: `user` (buferda yotgan o'qilmagan bayt) va `wnd` (qabul qiluvchi yuboruvchiga aytgan oyna). Ular bir xil emas: `wnd` faqat qabul qiluvchi "e'lon" qilganda yangilanadi.
    - `recv` da `wnd` kamayadi, chunki `RCV.NXT` oldinga siljidi, o'ng chegara `RCV.NXT + RCV.WND` esa joyida turishi kerak. Oyna chegarasini orqaga surish (shrinking) tavsiya etilmaydi.
    - `buf - user - wnd` - "bo'shagan, lekin hali e'lon qilinmagan" joy. Uni faqat `min(buf / 2, mss)` dan oshganda e'lon qilamiz: bu mayda oyna yangilanishlari va mayda segmentlarni oldini oladi.
    - `buf / 2` kichik buferlarda (masalan 2000 bayt va mss 1460) chegarani mss'dan pasaytiradi: aks holda oyna hech qachon ochilmasdi.
  checklist:
    - "Boshlang'ich oyna `buf`, `recv` oynani `n` ga kamaytiradi"
    - "`read` darhol oynani kengaytirmaydi, faqat SWS chegarasidan keyin"
    - "Chegara `min(buf / 2, mss)`: kichik bufer holati ham to'g'ri"
    - "Hamma o'qilganda oyna `buf` ga qaytadi"
---

## Muammo

Telemetriya servisingiz GPS trekerlardan kelgan nuqtalarni ichki ingest API'ga yuboradi. Ba'zi kechqurunlari monitoring ikki xil narsani ko'rsatadi. Birinchisi: bitta ulanishdagi `Send-Q` o'sib boradi, Node.js'da `socket.write()` `false` qaytaradi, lekin paket yo'qolishi yo'q, link bo'sh, `ping` yaxshi. Ikkinchisi: Toshkent va Frankfurt'dagi ikki ma'lumotlar markazi orasida 1 Gbit/s link bor, RTT 80 ms, lekin bitta ulanish 6 Mbit/s dan oshmaydi. Parallel ulanishlar ochsangiz yig'indi o'sadi, ya'ni link bo'sh, cheklov boshqa joyda.

Ikkala holatda ham tarmoq "sekin" emas: yuboruvchi o'zi to'xtab turibdi, chunki qabul qiluvchi unga "hozircha bo'sh joyim shuncha" deb aytgan. Bu mexanizmni bilmasangiz, na `ss` chiqishini, na `tcpdump`dagi `win 0` ni, na Node.js'dagi `drain` hodisasini to'g'ri o'qiy olmaysiz. Bu darsda TCP baytlarni qanday sanashi, yuboruvchi nechta bayt yubora olishini kim va qanday belgilashi hamda bu qoida nega throughput'ning yuqori chegarasini beradi.

## Asosiy g'oya

### Sequence va ACK: baytlar hisobi

UDP'da har datagram alohida. TCP esa ilovaga **bayt oqimi** beradi: ulanishning har yo'nalishida baytlar 0 dan emas, boshlang'ich sequence raqamidan (ISN, 40-darsda batafsil) boshlab tartib bilan raqamlanadi, raqam 32 bitli va 2^32 dan keyin aylanib o'tadi. Segmentning `seq` maydoni shu segment ichidagi birinchi baytning raqami. Segment 1448 bayt olib yursa, keyingisining `seq`i 1448 ga katta bo'ladi.

`ack` maydoni teskari yo'nalishda ishlaydi: "men shu raqamgacha hamma baytni oldim, keyingi kutilayotgan bayt shu". Bunday ACK **cumulative** (jamlovchi) deyiladi. `ack 4001` degani 4000-baytgacha (shu jumladan) hammasi qabul qilingan. Cumulative ACK'ning afzalligi: yo'qolgan ACK ko'pincha zarar qilmaydi, chunki keyingi ACK avvalgisini ham qoplaydi. Kamchiligi: qabul qiluvchi o'rtada teshik bo'lsa, teshikdan keyingi baytlarni tasdiqlay olmaydi (buni 45-darsdagi SACK hal qiladi).

### Sliding window

Har segmentni yuborib, ACK kelguncha kutsak (stop-and-wait, 38-dars), throughput RTT bilan cheklanardi: 1448 bayt har 80 ms da 145 kbit/s beradi. Shuning uchun TCP bir vaqtda ko'p tasdiqlanmagan bayt yo'lda yuradigan qilib ishlaydi. Yuboruvchi uchta chegarani kuzatadi:

- `SND.UNA` - eng eski tasdiqlanmagan bayt;
- `SND.NXT` - yuboriladigan keyingi bayt;
- `SND.WND` - qabul qiluvchi ruxsat bergan oyna o'lchami.

Ruxsat etilgan yuborish diapazoni `SND.UNA` dan `SND.UNA + SND.WND` gacha. Yangi ACK kelib `SND.UNA` oldinga siljisa, diapazonning chap va o'ng chegarasi birga siljiydi, shuning uchun bu usul **sliding window** deyiladi. Yo'ldagi (hali tasdiqlanmagan) baytlar soni `SND.NXT - SND.UNA` ga teng va u oynadan oshmaydi. Real yuboruvchi bundan tashqari congestion window (`cwnd`, 49-darsdan boshlab) bilan ham cheklangan: yuborish `min(cwnd, SND.WND)` bilan belgilanadi.

### Flow control: oyna qabul qiluvchidan keladi

Oyna qiymati har ACK segmentidagi `win` maydonida keladi va qabul qiluvchining buferidagi **bo'sh joyni** bildiradi. Qabul qiluvchi buferiga ma'lumot tushadi, ilova `read()` bilan uni olganda joy bo'shaydi. Ilova sekin o'qisa, bufer to'ladi, `win` kamayib 0 ga boradi va yuboruvchi to'xtaydi. Bu **flow control**: tez yuboruvchi sekin qabul qiluvchini bosib ketmasligi uchun. U congestion control'dan farq qiladi: flow control qabul qiluvchi hostni, congestion control esa yo'ldagi tarmoqni himoya qiladi.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: seq 1:1001, len 1000
    S->>C: ack 1001, win 3000
    C->>S: seq 1001:3001, len 2000
    S->>C: ack 3001, win 0
    Note over C: yuborish to'xtadi
    C->>S: probe (RTO'dan keyin)
    S->>C: ack 3001, win 0
    Note over S: ilova o'qidi, joy bo'shadi
    S->>C: ack 3001, win 4000
    C->>S: seq 3001:7001, len 4000
```

### Throughput chegarasi: window / RTT

Har RTT'da yuboruvchi ko'pi bilan oyna hajmicha bayt chiqara oladi: birinchi baytning ACK'i qaytib kelguncha oynani to'ldirib bo'ladi, keyin kutish boshlanadi. Demak, bitta ulanish throughput'i

`throughput <= window / RTT`

dan oshmaydi. Oyna 64000 bayt, RTT 80 ms bo'lsa, chegara 64000 * 8 / 0.08 = 6.4 Mbit/s. Link 1 Gbit/s bo'lishining ahamiyati yo'q. Linkni to'ldirish uchun kerakli oyna **bandwidth-delay product** (BDP) deyiladi: 1 Gbit/s * 80 ms = 10 MB. Header'dagi `win` maydoni esa 16 bit, ya'ni 65535 baytdan oshmaydi. Shuning uchun katta oyna uchun window scaling option kerak (45-darsda batafsil): u oynani 2^shift marta ko'paytiradi.

## Chuqurroq: oyna holatlari, zero window va SWS

### Sequence space va acceptable ACK

RFC 9293 yuboruvchi va qabul qiluvchi holatini alohida o'zgaruvchilar bilan ta'riflaydi:

| O'zgaruvchi | Ma'nosi |
|---|---|
| `SND.UNA` | eng eski tasdiqlanmagan bayt |
| `SND.NXT` | yuboriladigan keyingi bayt |
| `SND.WND` | yuboruvchi ko'rgan oxirgi oyna |
| `RCV.NXT` | qabul qiluvchi kutayotgan keyingi bayt |
| `RCV.WND` | qabul qiluvchi e'lon qilgan oyna |

ACK yangi hisoblanishi uchun `SND.UNA < ACK <= SND.NXT` bo'lishi kerak: hali yuborilmagan baytni tasdiqlab bo'lmaydi. Hamma taqqoslash 2^32 moduli bo'yicha bajariladi, shuning uchun raqam aylanib o'tganda ham mantiq buzilmaydi. Tezligi 10 Gbit/s link'da 2^32 baytning o'tishi 3-4 soniya oladi, shuning uchun eski dublikat segmentlardan himoya (PAWS) timestamps bilan beriladi, 45-darsda ko'rasiz.

Oynaning o'ng chegarasi `RCV.NXT + RCV.WND` odatda faqat oldinga siljiydi. RFC 9293 oynani kichraytirishni qat'iyan tavsiya etmaydi, lekin yuboruvchi buni kutishi shart. Sababi: yo'lda ketayotgan segmentlar eski, kengroq oyna asosida yuborilgan bo'lishi mumkin.

### Zero window va window probe

Oyna 0 bo'lganda yuboruvchi ma'lumot yubormaydi. Muammo: oyna ochilganini aytadigan ACK ham oddiy segment, u yo'qolishi mumkin. Agar yuboruvchi faqat kutsa, qabul qiluvchi "men tayyorman" degan xabari yo'qolgani uchun, yuboruvchi esa "oyna yopiq" deb o'ylagani uchun ikkalasi abadiy kutadi. Shuning uchun RFC 9293 3.8.6.1 zero window probing'ni majburiy qiladi: yuboruvchi oyna nolga tushganidan bir RTO o'tgach probe yuboradi, keyingi probe'lar orasidagi interval eksponensial oshadi. Probe javob olsa (oyna hali 0 bo'lsa ham), ulanish tirik hisoblanadi. Qabul qiluvchi oynani istagancha uzoq yopiq tutishi mumkin, yuboruvchi esa ulanishni shu sababli uzmasligi kerak. Linux probe sifatida `seq = SND.UNA - 1` bilan 0 uzunlikdagi segment yuboradi; qabul qiluvchi uni eski deb bilib joriy `ack` va `win` bilan javob beradi.

Bu amaliyotda muhim oqibatga olib keladi: ilova to'xtab qolgan (deadlock yoki GC pauzasi) bo'lsa, ulanish soatlab "ESTABLISHED" holatda turadi, trafik esa deyarli yo'q. Timeout'ni TCP emas, ilova qatlami (HTTP timeout, health check) hal qilishi kerak.

### Silly window syndrome

Qabul qiluvchi ilova 1 baytdan o'qisa va har safar "oyna 1 bayt ochildi" deb e'lon qilsa, yuboruvchi 1 baytlik segment yuboradi: 40+ bayt header bilan 1 bayt foydali yuk. Bu **silly window syndrome** (SWS), RFC 813 (Clark) da tasvirlangan. Davosi ikki tomonda:

- Qabul qiluvchi oynani mayda qadamlar bilan kengaytirmaydi: RFC 9293 3.8.6.2.2 bo'yicha o'ng chegara bo'sh joy `min(Fr * bufer, MSS)` ga yetmaguncha joyida turadi (`Fr` tavsiyasi 1/2). Natijada oyna `MSS` qadamlari bilan ochiladi.
- Yuboruvchi mayda segment yuborishdan o'zini tiyadi (Nagle bilan bog'liq, 46-darsda batafsil).

### Linux'da qabul buferi

Oyna qiymati qabul buferining bo'sh joyiga bog'liq. Linux'da bufer o'lchami `net.ipv4.tcp_rmem` (min, default, max) bilan beriladi; ip-sysctl hujjatida default 87380 bayt, bu mashinada `sysctl net.ipv4.tcp_rmem` esa `4096 131072 33554432` ko'rsatadi (qiymatlar kernel va distributivga bog'liq). `net.ipv4.tcp_moderate_rcvbuf` yoqilgan bo'lsa, kernel buferni ulanish tezligiga qarab `max` gacha o'zi o'stiradi (autotuning). Ilova `setsockopt(SO_RCVBUF)` bilan qiymat o'rnatsa, autotuning o'chadi. Bufer ichida tizim ma'lumotlari uchun ham joy ketadi, shuning uchun e'lon qilingan oyna bufer hajmidan kichik; hujjatdagi `net.ipv4.tcp_adv_win_scale` shu overhead hisobini boshqaradi.

## Misol: laboratoriya

Birinchi tajriba: server ilovasi sekin o'qiydi. Qabul buferi 4000 bayt, `readRate: 2000` (bayt/s), mss 1000. Mijoz 6000 bayt yuboradi. Jadvalda har ACK'dagi `win` va ma'lumot segmentlari ko'rinadi. Eslatma: bu model, `readRate` ilova baytlarni ketma-ket shu tezlikda o'qishini bildiradi.

```net run
// Sekin o'qiydigan qabul qiluvchi: rcvBuf 4000 bayt, ilova sekundiga 2000 bayt o'qiydi.
const rows: { t: number; yo_nalish: string; seq: number; len: number; ack: number; win: number }[] = [];
const sim = new net.Sim({ seed: 1 });
const cl = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const srv = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
sim.connect(cl, srv, {
  delay: 10,
  bandwidth: 10e6,
  drop: (pkt, _n, dir) => {
    const s: any = (pkt as any).data;
    if (s.len > 0 || dir === 1 || (s.flags === "A" && sim.now > 30))
      rows.push({ t: Math.round(sim.now), yo_nalish: dir === 0 ? "C>S" : "S>C", seq: s.seq, len: s.len, ack: s.ack, win: s.win });
    return false;
  },
});
srv.tcp.listen(9000, () => {}, { rcvBuf: 4000, mss: 1000, readRate: 2000, delayedAck: false });
const c = cl.tcp.connect("10.0.0.3", 9000, { mss: 1000 });
c.on("state", (s) => { if (s === "ESTABLISHED") c.write(6000); });
sim.run({ until: 1200 });
net.table(rows.filter((r) => r.t > 20 && r.t < 700));
const i = c.info();
console.log(`zero window probe soni: ${i.zeroWindowProbes}, sndWnd: ${i.sndWnd}, tasdiqlangan: ${i.bytesAcked}`);
```

```text
 t   | yo_nalish | seq  | len  | ack  | win
-----+-----------+------+------+------+-------
 21  | C>S       | 1    | 1000 | 1    | 65535
 22  | C>S       | 1001 | 1000 | 1    | 65535
 23  | C>S       | 2001 | 1000 | 1    | 65535
 23  | C>S       | 3001 | 1000 | 1    | 65535
 31  | S>C       | 1    | 0    | 1001 | 3000
 32  | S>C       | 1    | 0    | 2001 | 2000
 33  | S>C       | 1    | 0    | 3001 | 1000
 33  | S>C       | 1    | 0    | 4001 | 0
 244 | C>S       | 4001 | 0    | 1    | 65535
 254 | S>C       | 1    | 0    | 4001 | 0
 531 | S>C       | 1    | 0    | 4001 | 1000
 542 | C>S       | 4001 | 1000 | 1    | 65535
 552 | S>C       | 1    | 0    | 5001 | 0
zero window probe soni: 2, sndWnd: 0, tasdiqlangan: 6000
```

Natijani o'qing. 21-23 ms da mijoz to'rtta 1000 baytlik segmentni ketma-ket yuboradi: bufer 4000 bayt, shuncha sig'adi. Server ACK'lari `win` ni 3000, 2000, 1000 va 0 ga tushiradi: har kelgan segment e'lon qilingan oynadan ketadi, ilova esa hali o'qimagan. `ack 4001, win 0` dan keyin mijoz to'xtaydi (cwnd 10 segment, ya'ni to'siq tarmoqda emas, oynada). 244 ms da mijoz 0 uzunlikdagi probe yuboradi (`len 0`, `seq 4001`), server oyna hali yopiq ekanini aytadi. 531 ms da ilova birinchi 1000 baytni o'qib bo'ldi (model baytlarni ketma-ket, sekundiga 2000 bayt tezlikda o'qiydi) va server `win 1000` e'lon qiladi (window update); mijoz darhol 1000 bayt yuboradi. Bu bayt buferni yana to'ldiradi: 552 ms da ACK yana `win 0` olib keladi va mijoz yana kutadi. Probe 2 ta bo'ldi, ulanish xatosiz, faqat kutib turdi: yuboruvchi tezligini ilovaning o'qish tezligi (2000 bayt/s) belgilaydi, link va `cwnd` emas.

Ikkinchi tajriba: oyna hajmi throughput'ni qanday belgilaydi. RTT 100 ms, link 100 Mbit/s, qabul buferi 8 KB dan 64 KB gacha. Har holat uchun nazariy chegara `rwnd / RTT` va o'lchangan tezlik (1.5-3 soniya oralig'ida) solishtiriladi.

```net run
// Oyna cheklagan throughput: RTT 100 ms, link 100 Mbit/s, qabul buferi har xil.
function run(rcvBuf: number) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  sim.connect(a, b, { delay: 50, bandwidth: 100e6, queue: 1000 });
  b.tcp.listen(9000, () => {}, { rcvBuf });
  const c = a.tcp.connect("10.0.0.3", 9000);
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(5_000_000); });
  let t0 = 0, t1 = 0;
  sim.at(1500, () => (t0 = c.stats.bytesAcked));
  sim.at(3000, () => (t1 = c.stats.bytesAcked));
  sim.run({ until: 3001 });
  const measured = ((t1 - t0) * 8) / 1.5 / 1e6;
  const bound = (rcvBuf * 8) / 0.1 / 1e6;
  return { rcvBuf, "rwnd/RTT (Mbit/s)": +bound.toFixed(2), "o'lchandi (Mbit/s)": +measured.toFixed(2) };
}
net.table([8000, 16000, 32000, 64000].map(run));
```

```text
 rcvBuf | rwnd/RTT (Mbit/s) | o'lchandi (Mbit/s)
--------+-------------------+--------------------
 8000   | 0.64              | 0.55
 16000  | 1.28              | 1.17
 32000  | 2.56              | 2.41
 64000  | 5.12              | 4.91
```

Oyna ikki baravar oshsa, throughput ham ikki baravar oshadi, link esa 100 Mbit/s bo'lsa ham 5 Mbit/s dan oshmaydi. O'lchangan qiymatlar chegaradan bir oz past, chunki haqiqiy RTT 100 ms dan biroz uzunroq (paketlarning uzatish vaqti qo'shiladi). Bu modeldagi natija, real tarmoqda qiymat boshqa bo'ladi, lekin bog'liqlik (to'g'ri proporsionallik) o'sha.

Endi real Linux. Ikki network namespace va veth juftligi yaratildi; server socket'ida `SO_RCVBUF` 4096 qilingan va u `accept()` dan keyin 2.5 soniya o'qimaydi, mijoz esa ma'lumot yuboradi. Server tomonda `tcpdump` ishlagan. Quyida `win 0` ga o'tgan joy, probe'lar va oyna ochilishi (ustunlar tcpdump `-ttt` rejimida: oldingi paketdan o'tgan vaqt; options va port raqamlari qisqartirilgan):

```bash
ip netns exec l43s tcpdump -i v43b -nn -w l43.pcap tcp port 9000
tcpdump -r l43.pcap -nn -ttt
```

```text
 00:00:00.043966 S > C: Flags [.], ack 4897, win 1448, length 0
 00:00:00.000105 C > S: Flags [.], seq 4897:6345, ack 1, win 63, length 1448
 00:00:00.043886 S > C: Flags [.], ack 6345, win 0, length 0
 00:00:00.220017 C > S: Flags [.], ack 1, win 63, length 0
 00:00:00.000009 S > C: Flags [.], ack 6345, win 0, length 0
 00:00:00.452070 C > S: Flags [.], ack 1, win 63, length 0
 00:00:00.895962 C > S: Flags [.], ack 1, win 63, length 0
 00:00:00.800857 S > C: Flags [.], ack 6345, win 2896, length 0
 00:00:00.000025 C > S: Flags [P.], seq 6345:9241, ack 1, win 63, length 2896
```

`win 1448` ketma-ket kichrayib `win 0` ga yetdi (server buferi to'ldi). Probe'lar (`length 0`) 0.22, 0.45 va 0.90 soniya oraliqda: har safar interval ikki baravar oshyapti (eksponensial backoff). Server probe'larga `win 0` bilan javob beradi (hamma javoblar ko'rsatilmagan). Server uyg'onib o'qiy boshlagach, `win 2896` yuboradi va mijoz darhol yuboradi. Mijoz tomonda shu paytda `ss` quyidagini ko'rsatdi (faqat kerakli maydonlar):

```text
ESTAB 0      88328      192.0.2.1:58066    192.0.2.2:9000
	 ... rto:216 backoff:2 ... notsent:88328 ... rwnd_limited:1416ms(100.0%) ...
ESTAB 6344   0          192.0.2.2:9000     192.0.2.1:58066
	 ... rcv_space:2896 rcv_ssthresh:3453 ...
```

Mijozda `Send-Q 88328` va `rwnd_limited:1416ms(100.0%)`: yuboruvchi o'z vaqtining hammasini qabul oynasi kutib o'tkazdi. Serverda `Recv-Q 6344`: bu kernel buferida yotgan, ilova o'qimagan baytlar. Bu juftlik flow control cheklovining imzosi.

Node.js tomonidan xuddi shu holat: server socket'ni `pause()` qilib qo'yadi, mijoz 16 KiB bo'laklarni yuboradi. Natija (Node.js 22, loopback):

```ts
const srv = net.createServer((s) => { s.pause(); });
// mijoz: for (...) { const ok = c.write(chunk16k); ... }
console.log(c.writableHighWaterMark, c.writableLength, c.bytesWritten);
```

```text
highWaterMark 65536
first write()==false at chunk 244 writableLength 2621440 bytesWritten 6553600
```

`write()` birinchi marta `false` qaytarguncha 244 ta bo'lak (4 MB atrofida) yuborildi: avval kernel'ning yuborish va qabul buferlari to'ladi, shundan keyingina Node.js'ning o'z navbati (`writableLength`) o'sa boshlaydi va `highWaterMark` (64 KiB) dan oshadi. Demak, `write()` `false` qaytarishi ancha kech keladi; tarmoq oynasi 0 bo'lgan paytdan bir necha MB keyin. `drain` hodisasini kutmasdan yozishda davom etsangiz, xotira (`writableLength`) cheksiz o'sadi.

### Mashq: qabul oynasi hisoblagich

Qabul qiluvchi hodisalar ketma-ketligidan oynani hisoblang va SWS himoyasini qo'shing. Starter oynani har safar `buf - user` deb hisoblaydi, ya'ni mayda o'qishda ham darhol kengaytiradi.

```net run
type Ev = { type: "recv" | "read"; n: number };

// Har hodisadan keyin qabul qiluvchi e'lon qiladigan oyna (bayt).
// buf - qabul buferi, mss - segment o'lchami, events - kelgan ("recv") va ilova o'qigan ("read") baytlar.
function advertised(buf: number, mss: number, events: Ev[]): number[] {
  // TODO: oyna o'ng chegarasi kichraymaydi; SWS himoyasini qo'shing.
  let user = 0; // buferda turgan, ilova hali o'qimagan bayt
  const out: number[] = [];
  for (const e of events) {
    if (e.type === "recv") user += e.n;
    else user -= e.n;
    out.push(buf - user);
  }
  return out;
}

const R = (n: number): Ev => ({ type: "recv", n });
const D = (n: number): Ev => ({ type: "read", n });
console.log(JSON.stringify(advertised(4000, 1000, [R(1000), R(1000), R(1000), R(1000), D(500), D(500), D(1000)])));
```

```net test
check("misol: kichik o'qish oynani ochmaydi, 1000 baytga yetganda ochiladi", () => JSON.stringify(advertised(4000, 1000, [R(1000), R(1000), R(1000), R(1000), D(500), D(500), D(1000)])) === "[3000,2000,1000,0,0,1000,2000]");
check("bufer yarmidan kichik mss: chegara buf / 2", () => JSON.stringify(advertised(2000, 1460, [R(2000), D(900), D(100), R(1000), D(300), D(700)])) === "[0,0,1000,0,0,1000]");
check("oyna bo'sh joydan oldin ochilmaydi (mss 1460)", () => JSON.stringify(advertised(10000, 1460, [R(3000), R(3000), D(1000), D(500), D(2000), D(2500)])) === "[7000,4000,4000,5500,7500,10000]");
check("hamma o'qilganda oyna to'liq buferga qaytadi", () => advertised(3000, 1000, [R(500), R(500), D(1000)]).join() === "2500,2000,3000");
check("o'qish bo'lmasa oyna faqat kichrayadi", () => advertised(5000, 1000, [R(1000), R(1000)]).join() === "4000,3000");
```

## Qachon qo'llamaslik kerak

**Kattaroq `SO_RCVBUF` har doim yaxshi emas.** Har ulanishga katta bufer xotira oladi: 10 000 ta bir vaqtdagi ulanish va 4 MB bufer 40 GB degani. Qisqa HTTP so'rovlar uchun kernel'ning default va autotuning'i yetarli. Katta oyna faqat BDP katta bo'lgan (uzoq va tez) ulanishlarda kerak.

**`SO_RCVBUF` ni qo'lda o'rnatish autotuning'ni o'chiradi.** Throughput kam bo'lsa, birinchi navbatda kernel autotuning'iga ruxsat bering va `tcp_rmem` ning uchinchi qiymati (max) yetarliligini tekshiring, ilovada qiymat o'rnatmang.

**`win 0` tarmoq muammosi emas.** U qabul qiluvchi ilova sekin ekanini bildiradi: sekin consumer, bloklangan event loop, to'lgan disk yoki sekin ma'lumotlar bazasi. Tarmoqni emas, qabul qiluvchi ilovani tuzating.

**Flow control va congestion control bir narsa emas.** Oyna qabul qiluvchidan keladi, `cwnd` esa yuboruvchi tarmoqdagi yo'qolishga qarab o'zi belgilaydi (49-52 darslar). Throughput'ni cheklayotgan narsani topish uchun ikkalasini ham ko'rish kerak.

**Window probe ulanishni "tirik" tutadi.** To'xtab qolgan consumer ulanishni bekor ushlab turadi. Ilova qatlamida timeout (HTTP server `requestTimeout`, ish vaqti nazorati) bo'lmasa, bunday ulanishlar to'planib file descriptor va xotirani yeydi.

## Production'da

- `ss -tin dst <ip>`: yuboruvchi tomonda `Send-Q` va `notsent` (yozilgan, lekin hali yuborilmagan bayt), `rwnd_limited:<ms>(<%>)` (yuboruvchi qabul oynasi tufayli to'xtagan vaqt ulushi), `snd_wnd`. Qabul qiluvchi tomonda `Recv-Q` (ilova o'qimagan bayt), `rcv_space`, `rcv_ssthresh`.
- `Recv-Q` doim katta bo'lgan ulanishlar: ilova sekin. Bu qiymat o'sib, hech qachon tushmasa, consumer qotib qolgan.
- `tcpdump -nn 'tcp[14:2] = 0 and tcp[tcpflags] & (tcp-syn|tcp-rst) == 0'`: `win 0` bilan kelgan segmentlar (window maydoni TCP header'ning 14-15 baytlarida; SYN va RST istisno). Filtr xom `win` maydonini tekshiradi; 0 ni scale o'zgartirmaydi (0 * 2^n = 0).
- Throughput bitta ulanishda `window / RTT` dan past bo'lsa: oyna, undan keyin `cwnd` va yo'qolishni tekshiring. Yig'indi parallel ulanishlarda o'ssa, bitta ulanish oyna yoki `cwnd` bilan cheklangan.
- Node.js: `socket.write()` natijasi `false` bo'lsa, `drain` hodisasini kuting yoki `stream.pipeline` / `pipe()` ishlating; `socket.writableLength` ni metrika sifatida kuzating.
- Katta BDP'li yo'nalishlarda `net.ipv4.tcp_rmem` va `net.ipv4.tcp_wmem` max qiymatini BDP ga yetarli qiling va window scaling yoqilganini (`net.ipv4.tcp_window_scaling`) tekshiring.

## Xulosa

- TCP baytlarni raqamlaydi: `seq` - segmentdagi birinchi bayt, `ack` - keyingi kutilayotgan bayt (cumulative).
- Yuboruvchi `SND.UNA` dan `SND.UNA + min(cwnd, rwnd)` gacha yuboradi; ACK kelganda oyna siljiydi (sliding window).
- Flow control: `win` maydoni qabul buferidagi bo'sh joy; ilova sekin o'qisa `win 0` va yuboruvchi to'xtaydi, zero window probe esa yo'qolgan window update'dan himoya qiladi.
- Bitta ulanish tezligi `window / RTT` dan oshmaydi; uzoq va tez yo'lda oyna BDP ga teng bo'lishi kerak.
- Silly window syndrome'dan himoya: qabul qiluvchi oynani `min(bufer/2, MSS)` qadamlarida kengaytiradi.
- Diagnostika: `ss -tin` (`Send-Q`, `Recv-Q`, `rwnd_limited`), `tcpdump` (`win 0`), Node.js'da `write()` va `drain`.
