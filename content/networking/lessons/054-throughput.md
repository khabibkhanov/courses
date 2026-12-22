---
n: 54
slug: throughput
title: "Throughput chegaralari: Mathis formulasi, BDP va buffer o'lchami"
summary: "Bitta TCP ulanishning tezligi uch chegaradan eng kichigi bilan belgilanadi: link, oyna / RTT va yo'qolish (Mathis formulasi). Darsda BDP hisoblanadi, real tbf link'da SO_RCVBUF 8, 32 va 128 KiB bo'lganda ss -ti dagi rwnd_limited o'lchanadi, simulyatorda oyna, yo'qolish va bufer o'lchami (BDP dan 3 paketgacha) throughput'ga qanday ta'sir qilishi ko'rsatiladi, qisqa oqim uchun RTT'lar soni sanaladi. RFC 7323 Window Scale 64 KiB chegarasini qanday ko'tarishi tushuntiriladi. Mashqda yo'l parametrlaridan uch chegarani va cheklovchini hisoblaydigan funksiya yoziladi."
duration: 60
sources:
  - id: mathis97
    note: "Mathis formulasi: o'rtacha throughput MSS / RTT ni 1 / sqrt(p) ga ko'paytirgan nisbatga proporsional (dars matnida formula keltiriladi va simulyatorda tekshiriladi)"
  - id: appenzeller-buffers
    note: "Bufer o'lchami qoidasi: bitta oqim uchun BDP, ko'p oqimli magistral link uchun BDP / sqrt(n) (dars matnida qoida keltiriladi)"
  - id: rfc7323
    note: "1.1 (uzun semiz quvurlar, oyna maydoni 16 bit), 2.2 (Window Scale: eng katta shift 14, SYN'dagi oyna masshtablanmaydi, ikkala tomon ham variantni yuborishi shart)"
quiz:
  - q: "Ikki ma'lumotlar markazi orasida 1 Gbit/s kanal va RTT 80 ms. Window Scale ishlamay qolgan, oyna 64 KiB bilan cheklangan. Bitta ulanishdan qancha tezlik kutish mumkin?"
    options:
      - "1 Gbit/s ga yaqin, chunki kanal bo'sh"
      - "6.5 Mbit/s atrofida: oyna / RTT = 65535 * 8 / 0.08"
      - "65 Mbit/s atrofida: oyna baytlarda sanalgani uchun 10 baravar ko'p"
      - "0.5 Mbit/s atrofida, chunki yo'qolish bor"
    answer: 1
    explain: "Oyna chegarasi `oyna * 8 / RTT`: 65535 * 8 / 0.08 = 6.55 Mbit/s. Link bo'sh bo'lishi bunga ta'sir qilmaydi: bitta ulanish RTT davomida atigi 64 KiB yubora oladi. Yo'qolish bu hisobda yo'q."
  - q: "100 Mbit/s link va 80 ms RTT uchun BDP nechaga teng va bu nimani anglatadi?"
    options:
      - "100 000 bayt: link bir soniya davomida aynan shuncha uzata oladi"
      - "80 000 bayt: yo'lda RTT'ning har bir millisekundiga 1000 bayt turadi"
      - "10 000 000 bayt: linkni to'ldirish uchun buferlar shuncha joy olsin"
      - "1 000 000 bayt: linkni to'ldirishga yo'lda shuncha turishi kerak"
    answer: 3
    explain: "BDP = bandwidth * RTT = 100e6 bit/s * 0.08 s / 8 = 1 000 000 bayt. Oyna shundan kichik bo'lsa quvur to'lmaydi, katta bo'lsa ortiqcha qismi navbatda turadi."
  - q: "Mathis formulasi bo'yicha RTT o'zgarmaganda yo'qolish ehtimoli 4 baravar oshsa, Reno ulanishining tezligi nima bo'ladi?"
    options:
      - "Yarmiga tushadi, chunki tezlik 1 / sqrt(p) ga proporsional"
      - "4 baravar tushadi, chunki tezlik 1 / p ga proporsional"
      - "O'zgarmaydi: tezlikni faqat link belgilaydi"
      - "2 baravar oshadi, chunki ko'proq signal ko'proq moslashtiradi"
    answer: 0
    explain: "`throughput = (MSS / RTT) * sqrt(3/2) / sqrt(p)`. p 4 baravar oshsa sqrt(p) 2 baravar oshadi va tezlik yarmiga tushadi. RTT 2 baravar oshsa ham tezlik yarmiga tushadi."
  - q: "Real tbf link'da `SO_RCVBUF` 8 KiB, 32 KiB va 128 KiB bo'lganda `rtt` 7 ms, 25 ms va 99 ms bo'ldi, qabul qiluvchi tezligi esa uchala holatda 9.58 Mbit/s. Bu nimani ko'rsatadi?"
    options:
      - "Katta oyna linkni 14 baravar tezlashtirdi, buni `rtt` ning o'sishi ko'rsatadi"
      - "8 KiB ham linkni to'ldirgan; katta oyna faqat kechikishni oshirdi"
      - "tbf noto'g'ri sozlangan: u oyna o'zgarganda ham buferni hisobga olmayapti"
      - "Oyna hali ham cheklov: tezlik oshishi uchun buferni 512 KiB qilish kerak"
    answer: 1
    explain: "Bu yo'lning o'z RTT'si millisekundning bir bo'lagi, shuning uchun BDP juda kichik. Oyna BDP dan oshgach, qo'shimcha baytlar bottleneck navbatida turadi: tezlik 9.58 Mbit/s da qoldi, `rtt` esa navbat hisobiga o'sdi. `rwnd_limited` 100% dan 1.5% gacha tushishi ham oyna endi cheklovchi emasligini bildiradi."
  - q: "Simulyatorda BDP 33 paket bo'lgan link'da bitta Reno oqimi uchun bufer 3 paket bo'lganda foydalanish 81%, 33 paket bo'lganda 100% chiqdi. Nega kichik buferda foydalanish tushdi?"
    options:
      - "Kichik bufer paketlarni tezroq uzatib yuboradi va link ko'pincha bo'sh qoladi"
      - "Reno kichik buferni sezib slow start'ni o'chiradi va oynani sekin oshiradi"
      - "Yo'qolishdan keyin yarmiga tushgan oyna BDP dan kichik bo'lib, link to'lmaydi"
      - "Simulyator kichik buferda paketlarga qo'shimcha tasodifiy yo'qolish kiritadi"
    answer: 2
    explain: "Reno yo'qolishdan keyin cwnd'ni yarmiga tushiradi. Bufer BDP ga teng bo'lsa, yarim oyna ham hali quvurni to'ldiradi (bufer bo'shab ulguradi). Bufer kichik bo'lsa yarim oyna BDP dan kichik va link bo'sh qoladi."
  - q: "150 KB lik HTTP javobi 100 Mbit/s linkda, RTT 80 ms bo'lganda simulyatorda 564 ms (7 RTT) oldi. Bandwidth'ni 1 Gbit/s ga oshirsak nima bo'ladi?"
    options:
      - "Vaqt deyarli o'zgarmaydi: uni slow start RTT'lari belgilaydi"
      - "Vaqt 10 baravar qisqaradi: uzatish tezligi aynan shuncha marta oshadi"
      - "Vaqt oshadi: tezroq link slow start'da ko'proq navbat va yo'qolish beradi"
      - "Vaqt nolga yaqinlashadi: javob birinchi oynaning o'zida ketib bo'ladi"
    answer: 0
    explain: "Qisqa oqim hech qachon linkni to'ldirmaydi: har RTT'da oyna ikki baravar o'sadi va uzatish RTT'larga bo'linadi. Bandwidth emas, RTT'ni qisqartirish (yaqinroq server, CDN, ulanishni qayta ishlatish) yordam beradi."
  - q: "Bitta uzun ulanish 6 Mbit/s beryapti, lekin 8 ta parallel ulanish 8 baravar ko'p beradi. Nimani ko'rsatadi va qachon bu yordam bermaydi?"
    options:
      - "Link tezligi 6 Mbit/s ekanini; bunda parallel ulanishlar hech qachon yordam bermaydi"
      - "Yo'lda yo'qolish yo'qligini; bottleneck to'lsa, faqat UDP'ga o'tish yordam beradi"
      - "Server har ulanishga alohida CPU bergani; bitta yadroli serverda yordam bermaydi"
      - "Cheklov har ulanishda alohida (oyna, yo'qolish); link to'lsa, parallellik yordamsiz"
    answer: 3
    explain: "Oyna / RTT va Mathis chegaralari har ulanishga alohida qo'llanadi, shuning uchun parallel ulanishlar ularni aylanib o'tadi. Link chegarasi esa umumiy: u to'lgach qo'shimcha ulanishlar faqat boshqalardan ulush oladi."
task:
  title: "Throughput kalkulyatori"
  prompt: |
    `limits(p)` funksiyasini yozing. `p` yo'l parametrlari: `bandwidth` (bit/s), `rtt` (ms), `loss` (0 dan 1 gacha), `rwnd` (qabul qiluvchi oynasi, bayt), `mss` (bayt). Funksiya quyidagilarni qaytaradi:

    - `bdp`: `bandwidth * RTT` bayt hisobida;
    - `window`: oyna chegarasi, `rwnd * 8 / RTT` bit/s;
    - `loss`: Mathis chegarasi `(mss * 8 / RTT) * sqrt(3/2) / sqrt(loss)` bit/s; `loss` 0 bo'lsa `Infinity`;
    - `link`: link tezligi (`bandwidth`);
    - `rate`: uchalasining eng kichigi;
    - `bottleneck`: eng kichigi qaysi biri (`"window"`, `"loss"` yoki `"link"`).

    RTT millisekundda berilishini unutmang. Oxirgi test formulani simulyatorda o'lchangan tezlik bilan solishtiradi.
  lang: ts
  starter: |
    type Path = { bandwidth: number; rtt: number; loss: number; rwnd: number; mss: number }; // bit/s, ms, 0..1, bayt, bayt
    type Limits = { bdp: number; window: number; loss: number; link: number; rate: number; bottleneck: "window" | "loss" | "link" };

    // bdp - bayt; window, loss, link, rate - bit/s.
    function limits(p: Path): Limits {
      // TODO: bdp, oyna chegarasi (rwnd / RTT), Mathis chegarasi (yo'qolish 0 bo'lsa Infinity),
      // link chegarasi, ularning eng kichigi (rate) va qaysi biri cheklayotgani.
      return { bdp: 0, window: Infinity, loss: Infinity, link: p.bandwidth, rate: p.bandwidth, bottleneck: "link" };
    }

    const wan: Path = { bandwidth: 1e9, rtt: 80, loss: 0, rwnd: 65535, mss: 1460 };
    const r = limits(wan);
    console.log(r.bottleneck, (r.rate / 1e6).toFixed(2) + " Mbit/s", "BDP:", r.bdp, "bayt");
  solution: |
    type Path = { bandwidth: number; rtt: number; loss: number; rwnd: number; mss: number }; // bit/s, ms, 0..1, bayt, bayt
    type Limits = { bdp: number; window: number; loss: number; link: number; rate: number; bottleneck: "window" | "loss" | "link" };

    // bdp - bayt; window, loss, link, rate - bit/s.
    function limits(p: Path): Limits {
      const rtt = p.rtt / 1000;
      const bdp = (p.bandwidth * rtt) / 8;
      const window = (p.rwnd * 8) / rtt;
      const loss = p.loss > 0 ? (((p.mss * 8) / rtt) * Math.sqrt(1.5)) / Math.sqrt(p.loss) : Infinity;
      const link = p.bandwidth;
      const rate = Math.min(window, loss, link);
      const bottleneck = rate === window ? "window" : rate === loss ? "loss" : "link";
      return { bdp, window, loss, link, rate, bottleneck };
    }

    const wan: Path = { bandwidth: 1e9, rtt: 80, loss: 0, rwnd: 65535, mss: 1460 };
    const r = limits(wan);
    console.log(r.bottleneck, (r.rate / 1e6).toFixed(2) + " Mbit/s", "BDP:", r.bdp, "bayt");
  solutionNotes: |
    - RTT ni millisekunddan sekundga o'tkazish kerak (`p.rtt / 1000`), aks holda barcha chegaralar 1000 baravar xato chiqadi.
    - `bdp` bit/s ni baytga aylantirish uchun 8 ga bo'linadi, oyna chegarasi esa aksincha baytni bitga aylantirish uchun 8 ga ko'paytiriladi.
    - Mathis chegarasida `loss` 0 bo'lsa nolga bo'lish chiqadi, shuning uchun alohida shart bilan `Infinity` qaytariladi: yo'qolishsiz bu chegara mavjud emas.
    - `rate` uchta chegaraning minimumi; cheklovchi esa qaysi chegara minimumga teng ekanini tekshirish bilan topiladi. Teng bo'lganda tartib `window`, `loss`, `link`.
    - Simulyatordagi o'lchov `window` chegarasiga 5% ichida mos keladi: 250 000 baytli oyna, 50 Mbit/s va 80 ms da oyna chegarasi 25 Mbit/s atrofida, link esa 50 Mbit/s.
  checklist:
    - "RTT millisekunddan sekundga o'tkazilgan"
    - "`bdp` bayt hisobida (bit/s ni 8 ga bo'lish)"
    - "`window` va Mathis chegarasi bit/s hisobida"
    - "`loss === 0` bo'lganda Mathis chegarasi `Infinity`"
    - "`rate` eng kichik chegara, `bottleneck` unga mos nomda"
---

## Muammo

Ikki ma'lumotlar markazi orasida 1 Gbit/s kanal bor, RTT 80 ms. Kechasi 200 GB lik zaxira nusxani bitta `scp` yoki bitta HTTP ulanish bilan ko'chiryapsiz. Kanal deyarli bo'sh, CPU ham, disk ham tez, lekin tezlik 6 Mbit/s atrofida turibdi: 1.6 Tbit (200 GB) shu tezlikda 68 soatdan ko'proq vaqt oladi, kanal to'liq ishlasa 27 minut. Sakkizta parallel ulanish ochsangiz tezlik deyarli sakkiz baravar oshadi. Boshqa safar esa kanal haqiqatan band, tezlik 200 Mbit/s, lekin kechikish 400 ms ga chiqadi.

Bu uch xil muammo: bitta ulanish nega kanalni to'ldirmaydi, nega paket yo'qolishi throughput'ni ko'proq pasaytiradi, va navbat (bufer) qancha bo'lishi kerak. Javob "tarmoq sekin" emas. Har birini hisoblab chiqarish va o'lchash mumkin, shu darsning mavzusi shu.

## Asosiy g'oya

### Bitta TCP ulanish tezligining uch chegarasi

Bitta TCP ulanishning barqaror throughput'i uchta chegaradan eng kichigi bilan cheklanadi:

1. **Link:** yo'ldagi eng sekin link'ning tezligi (bottleneck bandwidth).
2. **Oyna (window):** yo'lda bir vaqtda turishi mumkin bo'lgan ma'lumot miqdori. Qabul qiluvchi e'lon qilgan oyna (`rwnd`) yoki yuboruvchining `cwnd`'i kichigi bilan cheklanadi. Throughput `oyna / RTT` dan oshmaydi.
3. **Yo'qolish:** paket yo'qolganda congestion control tezlikni kamaytiradi. Yo'qolish ehtimoli qancha katta bo'lsa, o'rtacha `cwnd` shuncha kichik. Bu Mathis formulasi.

Eng kichigi cheklovchi. Production'da ko'rinadigan "tezlik nega past" savolining javobi shu uch sonni topib, qaysi biri kichigini aniqlashdir.

### BDP: quvur sig'imi

Link bir soniyada `bandwidth` bit uzatadi, signal esa yuboruvchidan qabul qiluvchigacha va ACK qaytguncha RTT vaqt oladi. Shu vaqt ichida yo'lda `bandwidth * RTT` bit turishi mumkin. Bu **bandwidth-delay product** (BDP): quvurning hajmi (4-darsda birinchi marta). Quvurni to'ldirish uchun yuboruvchi ACK kelishidan oldin BDP miqdoridagi ma'lumotni yo'lga qo'ya olishi kerak, ya'ni oyna kamida BDP bo'lishi shart.

| Yo'l | Hisob | BDP |
|---|---|---|
| 10 Mbit/s, 40 ms | `10e6 * 0.04 / 8` | 50 000 bayt |
| 100 Mbit/s, 80 ms | `100e6 * 0.08 / 8` | 1 000 000 bayt |
| 1 Gbit/s, 80 ms | `1e9 * 0.08 / 8` | 10 000 000 bayt |

Oyna 64 KiB bo'lsa (TCP header'idagi 16 bitli maydonning chegarasi), throughput RTT 80 ms da `65535 * 8 / 0.08` = 6.55 Mbit/s dan oshmaydi. Kanal 1 Gbit/s bo'lsa ham. Muammo bayonidagi 6 Mbit/s shu. RFC 7323 bu holatni LFN ("long fat network") muammosi deb tasvirlaydi va yechim sifatida Window Scale option'ni kiritadi (45-darsda batafsil): header'dagi oyna qiymati `shift.cnt` bit chapga siljitiladi, eng katta shift 14, ya'ni oyna 1 GiB gacha. Ikki tomon ham SYN'da shu option'ni yuborishi shart, aks holda oyna 64 KiB da qoladi.

### Mathis: yo'qolish bilan chegara

Reno-turdagi congestion control (50-dars) arra tishi shaklida ishlaydi: `cwnd` har RTT'da 1 MSS ga o'sadi, yo'qolishda ikki barobar kamayadi. Bir yo'qolish bilan boshqasi orasida paketlar soni `1/p` bo'lsin (`p` paketning yo'qolish ehtimoli). `cwnd` eng ko'pi `W` segmentga yetib, `W/2` ga tushsa, bir tsikl `W/2` RTT davom etadi, o'rtacha oyna `3W/4`, tsiklda yuborilgan paketlar `3W²/8`. Bu `1/p` ga teng bo'lishi kerak, demak `W = sqrt(8/(3p))`. O'rtacha tezlik `(3W/4) * MSS / RTT`:

`throughput = (MSS / RTT) * sqrt(3/2) / sqrt(p)`

`sqrt(3/2)` 1.22 ga yaqin, uning qiymati ACK strategiyasi (har segmentga yoki ikkitaga) va yo'qolish modeliga qarab biroz o'zgaradi. Muhimi tuzilma. Throughput RTT'ga teskari proportsional va `sqrt(p)` ga teskari proportsional. MSS 1460, RTT 80 ms va yo'qolish 0.01% bo'lsa `1460 * 8 / 0.08 * 1.22 / 0.01` = 17.9 Mbit/s: kanal 10 Gbit/s bo'lsa ham bitta Reno oqimi shundan oshmaydi. Formulani Mathis va hammualliflar 1997 yilda chop etgan (`mathis97`); biz uni yuqoridagi soddalashtirilgan tsikldan chiqardik. CUBIC va BBR (51, 52-darslar) bu formulaga to'liq bo'ysunmaydi: CUBIC RTT'ga kamroq bog'liq, BBR yo'qolishni cwnd signali sifatida ishlatmaydi. Lekin formula "qaysi tartibdagi son kutish kerak" degan savolga yaxshi javob beradi.

### Bufer o'lchami: BDP qoidasi

Bitta Reno oqimi bottleneck link'ga ulangan. Yo'qolish navbat to'lganda sodir bo'ladi. U paytda yo'lda `BDP + B` ma'lumot bor (`B` bufer), oyna `W = BDP + B` ga teng, keyin yarmiga tushadi: `(BDP + B) / 2`. Quvur bo'sh qolmasligi uchun bu `BDP` dan kam bo'lmasligi kerak, ya'ni `B >= BDP`. Bufer BDP dan kichik bo'lsa, oyna yarimlangandan keyin link bo'sh qoladi va foydalanish tushadi. Katta bo'lsa, qo'shimcha foyda yo'q, faqat doimiy navbat va kechikish (53-dars).

Ko'p oqim bo'lsa, ularning arra tishlari bir vaqtda tushmaydi va umumiy oyna silliqroq o'zgaradi. Appenzeller va hammualliflar (`appenzeller-buffers`) shu sababli magistral router'lar uchun `BDP / sqrt(n)` kattalikdagi bufer yetadi deb ko'rsatgan, `n` uzoq yashovchi oqimlar soni. Bu natija ko'p oqimli, katta tezlikli magistral link'lar uchun; ofis yoki bitta server uchun BDP qoidasi xavfsizroq boshlang'ich nuqta.

## Chuqurroq: oyna, slow start va parallel ulanishlar

### Oyna kimning qo'lida

Oyna ikki tomonda cheklanadi. Qabul qiluvchi o'z buferining bo'sh joyini `rwnd` sifatida e'lon qiladi (43-dars). Yuboruvchi tasdiqlanmagan ma'lumotni saqlash uchun send bufer ham ajratishi kerak, shuning uchun u ham kamida BDP bo'lishi kerak. Linux `tcp_rmem` va `tcp_wmem` ning uchinchi qiymatigacha buferni avtomatik kattalashtiradi (receive buffer autotuning, `net.ipv4.tcp_moderate_rcvbuf`). Hujjat muhim detalni aytadi: `setsockopt()` bilan `SO_RCVBUF` yoki `SO_SNDBUF` o'rnatilgan socket uchun autotuning o'chadi va `tcp_rmem` / `tcp_wmem` ning maksimumi umuman hisobga olinmaydi. Ya'ni ilova "yordam berish" uchun kichik bufer qo'ysa, oyna shu qiymat bilan qotib qoladi (sozlamalar 55-darsda).

### Slow start: BDP'ga yetish uchun vaqt kerak

Yangi ulanishda `cwnd` 10 segmentdan boshlanadi (RFC 6928, 50-dars) va har RTT'da ikki barobar oshadi. BDP 1 MB (685 segment) bo'lsa, 10 dan 685 gacha 7 marta ikkilanish kerak: 80 ms RTT da yarim soniya. Shu davrda ulanish quvurni to'ldirmaydi. Kichik va o'rta hajmli so'rovlar (API javobi, rasm, JSON) kanal tezligiga umuman yetmasdan tugaydi: ularning vaqtini bandwidth emas, RTT'lar soni belgilaydi. Shuning uchun CDN va ulanishni qayta ishlatish (keep-alive, 75-dars) throughput emas, kechikishni kamaytiradi: ochiq ulanishning `cwnd`'i yig'ilgan bo'ladi.

### Parallel ulanishlar

Mathis va oyna chegaralari har ulanishga alohida qo'llanadi, shuning uchun sakkizta ulanish ikkala chegarani ham sakkiz baravar oshiradi. Muammo bayonidagi sakkiz baravar tezlanish shundan: bitta ulanish oyna bilan cheklangan edi. Narxi: boshqa oqimlar bilan bo'lishishda sizning ulushingiz ko'proq, tiqilishda o'zingiz ham ko'proq paket tashlaysiz, qabul qiluvchida xotira ham sakkiz marta ko'p kerak. To'g'ri yechim avval oynani to'g'rilash (BDP'ga yetkazish), keyin kerak bo'lsagina parallel oqimlar.

## Misol: chegaralarni o'lchash

### Oyna chegarasi: real Linux

Birinchi tajriba real. Ikki namespace orasida 10 Mbit/s `tbf` link, navbat `limit 600000` bayt, bitta CUBIC oqim. Qabul qiluvchi `SO_RCVBUF` ni 8 KiB, 32 KiB va 128 KiB qilib o'rnatadi. Yuboruvchi tomonda `ss -ti` dan RTT, oyna va "oyna bilan cheklangan vaqt ulushi"ni ajratib oldik.

```bash
ip netns exec l53c tc qdisc replace dev v53c root tbf rate 10mbit burst 15000 limit 600000
ip netns exec l53s python3 l054-recv.py 5401 <SO_RCVBUF> 6 &    # qabul qiluvchi: bufer o'rnatadi, tezlikni o'lchaydi
ip netns exec l53c python3 l054-send.py 5401 7 &                 # yuboruvchi: CUBIC, to'xtovsiz yozadi
ip netns exec l53c ss -tin dst 192.0.2.2:5401                    # 4-soniyada
```

```text
SO_RCVBUF=8192:     rtt:7.291/0.171 cwnd:15 rwnd_limited:3984ms(100.0%) snd_wnd:8688     qabul qiluvchi: 9.58 Mbit/s
SO_RCVBUF=32768:    rtt:25.198/3.426 cwnd:29 rwnd_limited:572ms(14.4%) snd_wnd:39096     qabul qiluvchi: 9.58 Mbit/s
SO_RCVBUF=131072:   rtt:99.364/9.659 cwnd:119 rwnd_limited:60ms(1.5%) snd_wnd:164448    qabul qiluvchi: 9.58 Mbit/s
```

Throughput uch holatda ham bir xil, 9.58 Mbit/s, ya'ni link band. Lekin RTT 7 ms dan 25 ms va 99 ms ga o'sdi. Bu yo'lning haqiqiy RTT'si 0.03 ms (veth), shuning uchun BDP deyarli nol: eng kichik oyna ham quvurni to'ldirgan va oynaning qolgani bottleneck navbatida turibdi. `snd_wnd` (yuboruvchi ko'rayotgan qabul oynasi) 8 KiB da 8688 bayt: butun oyna navbatda turibdi va uning 10 Mbit/s da uzatilish vaqti `8688 * 8 / 10e6` = 6.9 ms, o'lchangan RTT 7.3 ms bilan mos. `rwnd_limited` maydoni esa oyna qancha vaqt cheklovchi bo'lganini ko'rsatadi: 8 KiB da 100%, 128 KiB da 1.5%. Ya'ni BDP dan katta oyna tezlikni oshirmaydi, faqat kechikishni: aynan 53-darsdagi bufferbloat.

### Oyna chegarasi: uzun yo'lda simulyator

Real tajribada yo'l qisqa edi; uzun yo'lni (RTT 80 ms) simulyatorda ko'ramiz. 50 Mbit/s link, BDP = 500 000 bayt. Qabul qiluvchi buferi 65535 (window scaling yo'q), 250 000, 500 000 va 1 000 000 bayt.

```net run
function run(rcvBuf: number, oneWay = 40, bw = 50e6) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.1.1/24" });
  sim.connect(r, b, { delay: oneWay - 1, bandwidth: bw, queue: 1000 }, { a: "10.0.2.1/24" });
  b.tcp.listen(80, () => {}, { rcvBuf });
  const c = a.tcp.connect("10.0.2.2", 80, { cc: "cubic" });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(500_000_000); });
  sim.run({ until: 1500 });
  const b0 = c.stats.bytesAcked;
  sim.run({ until: 3000 });
  const rtt = 2 * oneWay;
  return { rcvBuf, wscale: rcvBuf > 65535 ? "ha" : "yo'q", oyna_RTT_Mbit: ((rcvBuf * 8) / (rtt / 1000) / 1e6).toFixed(1), olchandi_Mbit: (((c.stats.bytesAcked - b0) * 8) / 1.5 / 1e6).toFixed(1), srtt_ms: c.srtt!.toFixed(0) };
}
net.table([run(65535), run(250_000), run(500_000), run(1_000_000)]);
```

```text
 rcvBuf  | wscale | oyna_RTT_Mbit | olchandi_Mbit | srtt_ms
---------+--------+---------------+---------------+---------
 65535   | yo'q   | 6.6           | 6.5           | 80
 250000  | ha     | 25.0          | 24.8          | 80
 500000  | ha     | 50.0          | 48.7          | 82
 1000000 | ha     | 100.0         | 48.7          | 147
```

`oyna_RTT_Mbit` ustuni `rwnd * 8 / RTT` formulasi, `olchandi_Mbit` simulyatsiya natijasi: ikkalasi 65535 va 250 000 baytda bir-biriga mos (formula 6.6 va 25.0, o'lchov 6.5 va 24.8 Mbit/s). 500 000 bayt (BDP'ga teng) link tezligining 97% ini beradi (48.7 Mbit/s). 1 000 000 baytda tezlik oshmaydi (link band), `srtt` esa 80 ms dan 147 ms ga o'sdi: ortiqcha oyna navbatga tushdi. Window Scale'siz (birinchi qator) 1 Gbit/s kanalda ham aynan shu 6.6 Mbit/s chiqardi.

### Yo'qolish chegarasi: Mathis

Endi link tez (1 Gbit/s), oyna katta, lekin link'da tasodifiy yo'qolish bor. Reno oqimining o'lchangan throughput'ini formula bilan solishtiramiz (`sqrt(3/2)` bilan, RTT 40 yoki 80 ms, har biri 10 soniya o'lchov).

```net run
function mathis(p: number, oneWay: number) {
  const sim = new net.Sim({ seed: 3 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.1.1/24" });
  sim.connect(r, b, { delay: oneWay - 1, bandwidth: 1e9, loss: p }, { a: "10.0.2.1/24" });
  b.tcp.listen(80, () => {}, { rcvBuf: 8_000_000 });
  const c = a.tcp.connect("10.0.2.2", 80, { cc: "reno" });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(500_000_000); });
  sim.run({ until: 4000 });
  const b0 = c.stats.bytesAcked;
  sim.run({ until: 14000 });
  const rtt = 2 * oneWay;
  const meas = ((c.stats.bytesAcked - b0) * 8) / 10 / 1e6;
  const model = ((1460 * 8) / (rtt / 1000)) * Math.sqrt(1.5) / Math.sqrt(p) / 1e6;
  return { rtt_ms: rtt, loss: (p * 100) + "%", olchandi_Mbit: meas.toFixed(2), formula_Mbit: model.toFixed(2), nisbat: (meas / model).toFixed(2) };
}
net.table([mathis(0.001, 20), mathis(0.004, 20), mathis(0.016, 20), mathis(0.004, 40)]);
```

```text
 rtt_ms | loss | olchandi_Mbit | formula_Mbit | nisbat
--------+------+---------------+--------------+--------
 40     | 0.1% | 10.46         | 11.31        | 0.93
 40     | 0.4% | 5.09          | 5.65         | 0.90
 40     | 1.6% | 2.31          | 2.83         | 0.82
 80     | 0.4% | 3.08          | 2.83         | 1.09
```

Yo'qolish to'rt baravar oshganda (0.1% dan 0.4% ga) tezlik yarmiga tushdi (10.5 dan 5.1 Mbit/s), yana to'rt baravar oshganda (1.6%) yana yarimga (2.3). RTT ikki baravar oshganda ham tezlik yana kamayib 3.1 Mbit/s ga tushdi (5.1 dan). Formula bilan nisbat 0.8-1.1 oralig'ida: formula tartibni va masshtabni to'g'ri beradi, aniq son esa yo'qolish modeliga (bu yerda tasodifiy, mustaqil) va SACK'ning bir oynadagi bir nechta yo'qolishga qanday javob berishiga bog'liq. Real tarmoqlarda yo'qolish ko'pincha guruh-guruh (burst) bo'ladi va natija boshqacha chiqadi.

### Bufer o'lchami va foydalanish

Bitta Reno oqimi, 10 Mbit/s link, RTT 40 ms: BDP = 50 000 bayt, ya'ni 1500 baytli paketlarda 33 paket. Bottleneck navbatini 3 dan 66 paketgacha o'zgartiramiz. 100% foydalanish bu yerda 9.73 Mbit/s (paketlardagi header'lar ulushi chiqarilgan).

```net run
function run(queue: number) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.1.1/24" });
  const { link } = sim.connect(r, b, { delay: 19, bandwidth: 10e6, queue }, { a: "10.0.2.1/24" });
  b.tcp.listen(80, () => {}, { rcvBuf: 4_000_000 });
  const c = a.tcp.connect("10.0.2.2", 80, { cc: "reno" });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(500_000_000); });
  sim.run({ until: 2000 });
  const b0 = c.stats.bytesAcked;
  let qsum = 0, n = 0;
  for (let t = 2000; t <= 12000; t += 20) sim.at(t, () => { qsum += link.queueLength(0); n++; });
  sim.run({ until: 12000 });
  const mbit = ((c.stats.bytesAcked - b0) * 8) / 10 / 1e6;
  return { navbat_paket: queue, BDP_ulushi: (queue / 33).toFixed(2), Mbit_s: mbit.toFixed(2), foydalanish: ((mbit / 9.73) * 100).toFixed(0) + "%", ortacha_navbat: (qsum / n).toFixed(1) };
}
net.table([run(3), run(8), run(17), run(33), run(66)]);
```

```text
 navbat_paket | BDP_ulushi | Mbit_s | foydalanish | ortacha_navbat
--------------+------------+--------+-------------+----------------
 3            | 0.09       | 7.86   | 81%         | 0.8
 8            | 0.24       | 8.58   | 88%         | 2.2
 17           | 0.52       | 9.28   | 95%         | 7.2
 33           | 1.00       | 9.73   | 100%        | 18.0
 66           | 2.00       | 9.73   | 100%        | 44.7
```

Bufer BDP ning 9% bo'lganda (3 paket) foydalanish 81%, 24% da 88%, 52% da 95%, BDP ga teng (33 paket) bo'lganda 100%. Undan katta bufer (66 paket) foydalanishni oshirmadi, lekin o'rtacha navbatni 18 dan 45 paketga ko'tardi: har paket shuncha ko'p kutadi. Qoida shu: bufer BDP atrofida bo'lsa Reno quvurni to'ldiradi, undan keyingisi faqat kechikish.

### Qisqa oqim: RTT'lar soni

Endi throughput emas, bitta yuklashning vaqti. 100 Mbit/s link, RTT 80 ms, bir ulanishda 15 KB, 150 KB va 1.5 MB yuboramiz (ulanish yangi, `cwnd` 10 segmentdan boshlanadi). `ideal_ms` handshake (1 RTT), yarim RTT va sof uzatish vaqtidan iborat.

```net run
function fetchTime(size: number) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.1.1/24" });
  sim.connect(r, b, { delay: 39, bandwidth: 100e6, queue: 300 }, { a: "10.0.2.1/24" });
  let got = 0, done = 0;
  b.tcp.listen(80, (c) => c.on("data", (n) => { got += n; if (got >= size && !done) done = sim.now; }), { rcvBuf: 1_500_000 });
  const c = a.tcp.connect("10.0.2.2", 80, { cc: "cubic" });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(size); });
  sim.run({ until: 5000 });
  const ideal = 80 + 40 + (size * 8) / 100e6 * 1000;
  return { hajm_KB: size / 1000, vaqt_ms: done.toFixed(0), ideal_ms: ideal.toFixed(0), RTT_soni: (done / 80).toFixed(1), samarali_Mbit: (((size * 8) / done) / 1000).toFixed(1) };
}
net.table([fetchTime(15_000), fetchTime(150_000), fetchTime(1_500_000)]);
```

```text
 hajm_KB | vaqt_ms | ideal_ms | RTT_soni | samarali_Mbit
---------+---------+----------+----------+---------------
 15      | 201     | 121      | 2.5      | 0.6
 150     | 564     | 132      | 7.0      | 2.1
 1500    | 956     | 240      | 11.9     | 12.6
```

15 KB lik javob 201 ms oldi (2.5 RTT): samarali tezlik 0.6 Mbit/s, kanalning 100 Mbit/s ligiga aloqasi yo'q. 150 KB 564 ms (7 RTT), 1.5 MB esa 956 ms (12 RTT) va samarali tezlik 12.6 Mbit/s. Bu yerda tezlikni link emas, slow start belgilaydi: har RTT'da oyna ikki baravar oshadi va uzatish RTT'larga bo'linadi. Bandwidth'ni oshirish bu natijani deyarli o'zgartirmaydi; RTT'ni qisqartirish (yaqinroq server, CDN) yoki ulanishni qayta ishlatish o'zgartiradi.

### Mashq: throughput chegaralari kalkulyatori

`limits(path)` funksiyasi yo'lning parametrlaridan BDP'ni, uch chegarani (oyna, yo'qolish, link) va cheklovchini hisoblasin. Test oxirgi tekshiruvda formulani simulyatorda o'lchangan tezlik bilan solishtiradi.

```net run
type Path = { bandwidth: number; rtt: number; loss: number; rwnd: number; mss: number }; // bit/s, ms, 0..1, bayt, bayt
type Limits = { bdp: number; window: number; loss: number; link: number; rate: number; bottleneck: "window" | "loss" | "link" };

// bdp - bayt; window, loss, link, rate - bit/s.
function limits(p: Path): Limits {
  // TODO: bdp, oyna chegarasi (rwnd / RTT), Mathis chegarasi (yo'qolish 0 bo'lsa Infinity),
  // link chegarasi, ularning eng kichigi (rate) va qaysi biri cheklayotgani.
  return { bdp: 0, window: Infinity, loss: Infinity, link: p.bandwidth, rate: p.bandwidth, bottleneck: "link" };
}

const wan: Path = { bandwidth: 1e9, rtt: 80, loss: 0, rwnd: 65535, mss: 1460 };
const r = limits(wan);
console.log(r.bottleneck, (r.rate / 1e6).toFixed(2) + " Mbit/s", "BDP:", r.bdp, "bayt");
```

```net test
const near = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
check("BDP: 100 Mbit/s va 80 ms uchun 1 000 000 bayt", () => limits({ bandwidth: 100e6, rtt: 80, loss: 0, rwnd: 1e6, mss: 1460 }).bdp === 1_000_000);
check("oyna chegarasi: 64 KiB oyna, 80 ms, 1 Gbit/s kanal: 6.55 Mbit/s va cheklovchi window", () => {
  const r = limits(wan);
  return near(r.rate, (65535 * 8) / 0.08) && r.bottleneck === "window";
});
check("yo'qolish yo'q bo'lsa Mathis chegarasi Infinity", () => limits(wan).loss === Infinity);
check("Mathis: 1% yo'qolish, 40 ms, MSS 1460: 3.58 Mbit/s va cheklovchi loss", () => {
  const r = limits({ bandwidth: 1e9, rtt: 40, loss: 0.01, rwnd: 8e6, mss: 1460 });
  return near(r.rate, ((1460 * 8) / 0.04) * Math.sqrt(1.5) / 0.1, 1e-9) && r.bottleneck === "loss";
});
check("link chegarasi: katta oyna, yo'qolish yo'q, 100 Mbit/s", () => {
  const r = limits({ bandwidth: 100e6, rtt: 20, loss: 0, rwnd: 4e6, mss: 1460 });
  return r.rate === 100e6 && r.bottleneck === "link";
});
check("formula simulyatordagi o'lchov bilan 5% ichida mos (oyna chegarasi)", () => {
  const p: Path = { bandwidth: 50e6, rtt: 80, loss: 0, rwnd: 250_000, mss: 1460 };
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const rt = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, rt, { delay: 1, bandwidth: 1e9 }, { b: "10.0.1.1/24" });
  sim.connect(rt, b, { delay: 39, bandwidth: p.bandwidth, queue: 1000 }, { a: "10.0.2.1/24" });
  b.tcp.listen(80, () => {}, { rcvBuf: p.rwnd });
  const c = a.tcp.connect("10.0.2.2", 80, { cc: "cubic" });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(500_000_000); });
  sim.run({ until: 1500 });
  const b0 = c.stats.bytesAcked;
  sim.run({ until: 3000 });
  const measured = ((c.stats.bytesAcked - b0) * 8) / 1.5;
  return Math.abs(measured - limits(p).rate) / limits(p).rate < 0.05;
});
```

## Qachon qo'llamaslik kerak

- **Mathis formulasi har oqimga mos emas.** U Reno-turdagi AIMD (49, 50-darslar) uchun. BBR yo'qolishga cwnd'ni kamaytirib javob bermaydi, CUBIC RTT'ga boshqacha bog'liq; qisqa oqimlar va ilova o'zi cheklagan oqimlar (app-limited) arra tishiga yetmaydi. Formulani "bu yo'lda nima kutish kerak" degan baho sifatida ishlating, kafolat sifatida emas.
- **Buferni "BDP dan katta qilaman, xavfsiz bo'ladi" deb sozlamang.** Ortiqcha bufer foydalanishni oshirmaydi, standing queue hosil qiladi (53-dars). Router'da AQM bo'lsa buferni katta qilish mumkin, bo'lmasa BDP atrofida ushlang.
- **`tcp_rmem` va `tcp_wmem` ning maksimumini hamma joyda bir necha yuz MB qilmang.** Har ulanish shuncha xotira ishlatishi mumkin, 10 000 ulanishli server uchun bu katta son. Autotuning kerakli buferni o'zi tanlaydi; maksimum faqat eng uzun va tez yo'llar uchun yetarli bo'lsin.
- **Ilovada `SO_RCVBUF` / `SO_SNDBUF` ni "ehtiyot shart" o'rnatmang.** Ular autotuning'ni o'chiradi (tajribadagi qotib qolgan 8 KiB oyna shundan). Faqat bilgan holda, o'lchangan BDP asosida o'rnating.
- **Parallel ulanishlar bilan hamma narsani hal qilish.** Ular oyna va yo'qolish chegaralarini aylanib o'tadi, lekin bottleneck link bo'lsa foyda bermaydi va boshqa oqimlar hisobiga ko'proq ulush oladi. Tezlik link tezligida bo'lsa, avval o'zingizdan so'rang: oyna to'g'rimi?
- **Throughput'ni RTT'dan ajratib o'ylash.** Kichik so'rovlar uchun yuqoridagi `fetchTime` ko'rsatganidek, tezlikni RTT'lar soni belgilaydi. Bandwidth oshirish bu holatda yordam bermaydi.

## Production'da

- **Cheklovchini toping.** Bitta sekin ulanish uchun `ss -ti` ni yuboruvchi tomonda oling: `cwnd`, `rtt`, `snd_wnd` va `busy` bilan birga `rwnd_limited:...ms(...%)` ko'rinsa, ulanish ko'p vaqt qabul qiluvchi oynasi bilan cheklangan. U 50% dan yuqori bo'lsa, qabul qiluvchi buferini (`tcp_rmem`, `SO_RCVBUF`) tekshiring. `app_limited` belgisi ilova yetarli ma'lumot bermayotganini bildiradi: tarmoq sababchi emas.
- **Oynani hisoblang.** `snd_wnd / rtt` va `cwnd * mss / rtt` ni `8 *` bilan bit/s ga aylantiring. Natija o'lchangan throughput'ga yaqin bo'lsa, shu chegara cheklayapti. `bandwidth * rtt` (BDP) bilan solishtiring: oyna BDP dan kichik bo'lsa quvur to'lmaydi.
- **Yo'qolishni baholang.** `nstat -az TcpRetransSegs TcpOutSegs`: ikki hisoblagich nisbati qayta yuborilgan segmentlar ulushi, yo'qolish ehtimoliga yaqin baho. Uni Mathis formulasiga qo'ying: natija o'lchangan tezlikka yaqin bo'lsa, ulanish yo'qolish bilan cheklangan. Bunday holda oynani kattalashtirish yordam bermaydi, yo'ldagi yo'qolish manbasini toping (53-dars) yoki parallel ulanishlar va BBR'ni ko'rib chiqing.
- **Iloji bo'lsa yo'lni o'zi o'lchang.** Eng kichik RTT `ss -ti` dagi `minrtt`, link tezligi esa ko'pincha ma'lum. `rtt` `minrtt` dan ancha katta bo'lsa, yo'lda navbat bor va bufer BDP dan katta.
- **Kichik so'rovlar uchun RTT'lar sonini sanang.** `curl -w` bilan `time_connect`, `time_starttransfer` va `time_total` ni alohida yozing; 100 KB dan kichik javoblarda `time_total` odatda bir necha RTT'ga teng. Ulanishni qayta ishlatish va yaqin server bu qismni qisqartiradi.

## Xulosa

- Bitta TCP ulanish tezligi `min(link, oyna / RTT, Mathis)` bilan cheklanadi. Sekin ulanishni tuzatish uchun avval qaysi chegara eng kichigini toping.
- BDP = `bandwidth * RTT`. Oyna BDP dan kichik bo'lsa quvur to'lmaydi: 64 KiB oyna 80 ms da 6.55 Mbit/s beradi. Window Scale (RFC 7323, eng katta shift 14) bu chegarani 1 GiB gacha ko'taradi, lekin ikkala tomon ham SYN'da yuborishi shart.
- BDP dan katta oyna tezlikni oshirmaydi, faqat bottleneck navbatini va RTT'ni oshiradi (real `tbf` tajribasida 7 ms dan 99 ms gacha).
- Mathis: `throughput = (MSS / RTT) * sqrt(3/2) / sqrt(p)`. Yo'qolish 4 baravar oshsa tezlik yarmiga, RTT 2 baravar oshsa yarmiga tushadi; formula Reno uchun, tartibni beradi.
- Bitta Reno oqimi uchun bufer BDP'ga teng bo'lsa link to'liq to'ladi (simulyatorda 33 paket, 100%), kichik buferda foydalanish tushadi (3 paketda 81%), kattasi faqat kechikish qo'shadi.
- Qisqa oqimlar uchun RTT'lar soni muhim: 150 KB javob simulyatorda 7 RTT oldi. `ss -ti` (`rwnd_limited`, `cwnd`, `rtt`, `minrtt`) va `nstat` bilan cheklovchini o'lchang, keyin sozlang (55-dars).
