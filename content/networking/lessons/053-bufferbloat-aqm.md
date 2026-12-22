---
n: 53
slug: bufferbloat-aqm
title: "Bufferbloat, AQM (CoDel, fq_codel) va ECN"
summary: "Nega katta bufer kechikishni yomonlashtiradi: loss-based congestion control har qanday buferni to'ldirib, doimiy navbat (standing queue) hosil qiladi. Real tbf link'da yuklama paytida ping 0.04 ms dan 94 ms gacha o'sishi ko'rsatiladi, simulyatorda navbat o'lchami va srtt bog'liqligi o'lchanadi. CoDel (RFC 8289): sojourn time, TARGET va INTERVAL, INTERVAL / sqrt(count) boshqaruv qonuni va qayta kirish qoidasi; fq_codel (RFC 8290): 5-tuple bo'yicha oqimlarni ajratish, new va old navbatlar. ECN (RFC 3168): IP'dagi CE biti, TCP'dagi ECE va CWR, real handshake'dan bayt-bayt o'qish, simulyatorda CoDel + ECN. Mashqda CoDel'ning dequeue qarorini RFC pseudokodi bo'yicha o'zingiz yozasiz."
duration: 60
sources:
  - id: rfc8289
    note: "4.2 va 4.3 (INTERVAL 100 ms, TARGET 5 ms), 5.5 (dequeue pseudokodi: dropping holati, count, drop_next, qayta kirish qoidasi) va 5.6 (control_law, dodequeue: MTU shartlari)"
  - id: rfc8290
    note: "4.1 va 4.2 (enqueue, dequeue va new/old navbatlar), 5.2.1-5.2.6 (interval, target, limit 10240, quantum 1514, flows 1024, ECN)"
  - id: rfc3168
    note: "5-bo'lim (ECN maydoni: Not-ECT, ECT(0), ECT(1), CE), 6.1.1 (SYN va SYN-ACK'da ECE/CWR bilan kelishuv), 6.1.1.1 (middlebox muammolari), 6.1.2 va 6.1.3 (yuboruvchi va qabul qiluvchi qoidalari), 6.1.4 (ACK'lar ECT bo'lmaydi)"
  - id: bufferbloat-acm
    note: "Bufferbloat hodisasi, sabablari va oqibatlari: katta buferlar standing queue hosil qilishi va yuklama paytida kechikishning o'sishi"
quiz:
  - q: "Ofisda 10 Mbit/s kanal orqali zaxira yuklanayotganda `ping` 7 ms dan 94 ms ga chiqdi, kanal esa to'liq band. Darsdagi real tajribaga ko'ra bu nimani anglatadi?"
    options:
      - "Kanalning bandwidth'i yetishmayapti: uni oshirsangiz ping yana 7 ms bo'ladi"
      - "Yo'lda paketlar ko'p yo'qolyapti va qayta yuborishlar tufayli ping uzayyapti"
      - "Link oldidagi katta navbat to'lgan: paketlar, jumladan ping, buferda kutyapti"
      - "`ping` ICMP'si TCP'dan past ustuvorlikda yuborilgani uchun sekinlashyapti"
    answer: 2
    explain: "Throughput link tezligi bilan cheklangan va u hamma holatda bir xil, o'sgan narsa kutish: `kechikish = navbatdagi baytlar * 8 / tezlik`. Katta `limit` bilan `ss -ti` da `rtt` 101 ms, `minrtt` esa 0.029 ms edi. Bandwidth oshirilsa yuklash uni ham to'ldiradi. Yo'qolish aksincha kichik buferda ko'proq; ICMP alohida ustuvorlikka ega emas, u oddiy paketlar bilan bir navbatda turadi."
  - q: "Simulyatsiyada navbat 20 paketdan 300 ga oshirilganda throughput 9.6 Mbit/s da qoldi, `srtt` esa 33 ms dan 228 ms ga o'sdi, tashlangan paketlar 26 dan 160 ga o'tdi. Nega katta bufer yo'qolishni kamaytirmadi?"
    options:
      - "Reno yo'qolishgacha cwnd'ni oshiradi: katta navbat faqat to'lishni kechiktiradi"
      - "Katta navbat paketlarni sekinroq qayta ishlaydi va shu sababli ko'proq tashlaydi"
      - "Simulyator katta navbatda paketlarga ko'proq tasodifiy yo'qolish qo'shib boradi"
      - "Navbat uzaygani sari link tezligi kamayadi va ortiqcha paketlar tashlanadi"
    answer: 0
    explain: "Loss-based congestion control signalni faqat navbat to'lganda oladi. Bufer katta bo'lsa, cwnd uzoqroq o'sadi, kechikish ham shuncha uzoq yig'iladi, yo'qolish esa baribir bir marta sodir bo'ladi. Link tezligi navbatga bog'liq emas, simulyatorda esa tasodifiy yo'qolish ulangan emas."
  - q: "Sojourn time 3 ms va 20 ms orasida tebranadi, lekin har 60 ms da kamida bir paket 5 ms dan past kutish bilan o'tadi. CoDel (TARGET 5 ms, INTERVAL 100 ms) nima qiladi?"
    options:
      - "Birinchi 20 ms lik paketdayoq tashlay boshlaydi: TARGET oshib ketdi"
      - "Tashlamaydi: INTERVAL ichida minimum TARGET dan past, bu standing queue emas"
      - "Navbatda 1 MTU dan ortiq bayt borligi uchun har 100 ms da bir paket tashlaydi"
      - "ECN paketlarni belgilaydi, qolganlarini esa 5 ms dan oshishi bilan tashlaydi"
    answer: 1
    explain: "CoDel eng kichik (minimum) sojourn time'ga qaraydi va faqat u butun INTERVAL davomida TARGET dan yuqori tursa, tashlashni boshlaydi. Bu burst'larni jazolamaslik uchun. Navbat uzunligi shartiga emas, vaqtga qaraydi; ECN esa tashlash o'rniga belgilash usuli, tashlash qarorini o'zgartirmaydi."
  - q: "`tcpdump` da `Flags [SEW]` bilan boshlanuvchi SYN, javobda `Flags [S.E]` ko'rindi, keyingi data paketlarda `tos 0x2,ECT(0)`. Bu ulanishda nima kelishilgan?"
    options:
      - "Yo'lda tiqilish bor: router CE belgisini qo'ygan va yuboruvchi sekinlashishi kerak"
      - "Ulanish ECN'ni ishlatmaydi: SYN-ACK'dagi `S.E` serverning ECN'dan voz kechishi"
      - "Mijoz SYN'ni ikki marta yuborgan, server esa ikkinchi nusxasiga javob qaytargan"
      - "Ikkala tomon ECN'ga rozi bo'lgan; data ECT(0) bilan ketyapti, CE belgisi yo'q"
    answer: 3
    explain: "SYN dagi `E` va `W` (`ECE`, `CWR`) bilan mijoz ECN so'raydi, SYN-ACK dagi `E` bilan server rozi bo'ladi. Data paketlardagi `ECT(0)` (ikkilik 10) yuboruvchi ECN-capable ekanini bildiradi; tiqilish bo'lsa bu bitlar `11` (CE) bo'lardi, ya'ni `tos 0x3`. Shuning uchun CE qo'yilgan degan javob xato, `S.E` ni voz kechish deb o'qish esa ma'noni teskari qiladi."
  - q: "CoDel + ECN rejimida 11 ta paket CE bilan belgilandi va yuboruvchi 11 marta cwnd'ni kamaytirdi, `retransmits` 0. Chegara 30 + ECN rejimida esa 147 ta belgi bo'ldi, lekin kamaytirish atigi 4 marta. Nega?"
    options:
      - "Yuboruvchi ECE'ga bir RTT'da bir marta javob beradi, zich belgilar bitta kamayish bo'ladi"
      - "147 ta belgining ko'pchiligi yo'lda yo'qolib, ECE xabari yuboruvchiga yetib bormagan"
      - "Chegara rejimida yuboruvchi ECN'ni o'chirib, faqat yo'qotishga javob bera boshlagan"
      - "Belgi va kamaytirish soni aslida teng bo'lishi shart, bu farq simulyator xatosi"
    answer: 0
    explain: "RFC 3168 bo'yicha TCP bir oyna ichidagi bir nechta CE'ga bir marta javob beradi, so'ng CWR yuboradi. CoDel esa belgini kamdan-kam qo'yadi (har INTERVAL/sqrt(count) da), shuning uchun belgi va kamaytirish mos keladi. Belgilar ACK'dagi `ECE` bilan qaytariladi, yo'qolgan belgi hisoblanmaydi (jadvalda `tashlandi` 0)."
  - q: "Bitta host katta fayl yuklayapti, ikkinchisi kichik DNS so'rovlari yuboryapti. Umumiy chiqish link'ida fq_codel bo'lganda DNS so'rovlari yuklashdan kam kechikadi. Asosiy sabab nima?"
    options:
      - "fq_codel DNS paketlarini 53-port bo'yicha tanib, ularga yuqori ustuvorlik beradi"
      - "fq_codel katta yuklash oqimining tezligini qat'iy 1 Mbit/s bilan cheklab qo'yadi"
      - "Har oqim o'z navbatiga tushadi, kam ma'lumotli oqim esa oldinroq xizmatlanadi"
      - "DNS UDP bo'lgani uchun fq_codel uni CoDel'dan o'tkazmay, to'g'ridan yuboradi"
    answer: 2
    explain: "fq_codel hech narsani port bo'yicha ustuvorlamaydi va tezlikni cheklamaydi: u oqimlarni ajratadi (default 1024 navbat) va yangi paydo bo'lgan navbatlarni (new ro'yxat) old navbatlardan oldin xizmat qiladi. Yuklashning o'z standing queue'si faqat o'z navbatida va o'z CoDel'i bilan boshqariladi."
  - q: "Router'ingizga fq_codel qo'ydingiz, lekin yuklash paytida ping hamon 300 ms. Provayder modemi sizning router'ingizdan oldin 50 Mbit/s tezlikda uzatadi, router esa 1 Gbit/s Ethernet bilan ulangan. Eng ehtimoliy sabab va yechim?"
    options:
      - "Navbat modemda to'planyapti: chiqishni 50 Mbit/s dan sal pastga shape qilish kerak"
      - "fq_codel faqat UDP oqimlarini boshqaradi: TCP yuklashga alohida AQM o'rnatish kerak"
      - "ECN bufferbloat'ni kuchaytiryapti, shuning uchun `net.ipv4.tcp_ecn` ni 0 ga qo'yish kerak"
      - "`quantum` juda katta: uni kamaytirsangiz ping paketlari ustuvor bo'lib ketadi"
    answer: 0
    explain: "AQM navbat to'planadigan joyda ishlaydi. Router 1 Gbit/s uzatadi, modem esa 50 Mbit/s: navbat modemda to'planadi va fq_codel uni ko'rmaydi. Router chiqishini bottleneck tezligidan sal pastga shape qilsa, navbat router'ga ko'chadi va fq_codel ishlay oladi. fq_codel TCP va UDP ikkalasida ishlaydi, ECN sozlamasi va quantum bu muammoni hal qilmaydi."
task:
  title: "CoDel qarori"
  prompt: |
    `Codel.dequeue(q, now)` metodini yozing. `q` navbat (massiv, boshidagi paket birinchi chiqadi), `now` hozirgi vaqt (ms). Metod navbat boshidan paket qaytaradi va CoDel qoidasiga ko'ra kerak bo'lsa avval boshidagi paket(lar)ni `this.drop(p)` bilan tashlaydi. Navbat bo'sh qolsa `undefined` qaytaradi.

    Yordamchi funksiyalar tayyor: `doDequeue(q, now)` navbat boshidagi paketni oladi va CoDel'ning `okToDrop` belgisini hisoblaydi (sojourn time TARGET = 5 ms dan INTERVAL = 100 ms davomida yuqori bo'lsa `true`; navbatda 1 MTU dan kam bayt qolsa hech qachon), `controlLaw(t, count)` esa `t + INTERVAL / sqrt(count)` ni beradi.

    `dequeue` RFC 8289 ning 5.5-bo'limidagi pseudokod kabi ikki tarmoqdan iborat. `dropping` bo'lmasa: `okToDrop` bo'lganda paketni tashlang, keyingisini oling, `dropping = true` qiling, `count` ni belgilang (qayta kirish qoidasi: oxirgi tsikldagi o'sish `count - lastCount` 1 dan katta va `now - dropNext < 16 * INTERVAL` bo'lsa shu o'sish, aks holda 1), `dropNext = controlLaw(now, count)` va `lastCount = count`. `dropping` bo'lsa: `okToDrop` bo'lmasa chiqing; `now >= dropNext` bo'lganda paketni tashlang, `count` ni oshiring, keyingisini oling va holatni qayta baholang, `dropNext` ni oldingi `dropNext` dan `controlLaw` bilan suring (`while` sikli).

    Testlar sizning klassingizni RFC pseudokodi bo'yicha yozilgan etalon bilan bir nechta yuklamada (doimiy ortiqcha, tartibsiz va navbat bo'shab qayta to'ladigan) tashlash vaqtlari bo'yicha solishtiradi.
  lang: ts
  starter: |
    type Pkt = { id: number; t: number; size: number }; // t: navbatga kirgan vaqt (ms)
    const MAXPACKET = 1500; // bayt (interfeys MTU)

    class Codel {
      readonly target = 5;     // ms
      readonly interval = 100; // ms
      firstAboveTime = 0;
      dropNext = 0;
      count = 0;
      lastCount = 0;
      dropping = false;
      dropped: number[] = []; // tashlangan paketlar id'si

      controlLaw(t: number, count: number) {
        return t + this.interval / Math.sqrt(count);
      }

      // RFC 8289 dodequeue: navbat boshidagi paketni oladi va uni tashlash mumkinligini aytadi.
      doDequeue(q: Pkt[], now: number): { p: Pkt | undefined; okToDrop: boolean } {
        const p = q.shift();
        if (!p) {
          this.firstAboveTime = 0;
          return { p, okToDrop: false };
        }
        const bytes = q.reduce((n, x) => n + x.size, 0);
        let okToDrop = false;
        if (now - p.t < this.target || bytes <= MAXPACKET) this.firstAboveTime = 0;
        else if (this.firstAboveTime === 0) this.firstAboveTime = now + this.interval;
        else if (now >= this.firstAboveTime) okToDrop = true;
        return { p, okToDrop };
      }

      drop(p: Pkt) {
        this.dropped.push(p.id);
      }

      // Navbatdan keyingi paketni qaytaradi; kerak bo'lsa avval boshidagi paket(lar)ni tashlaydi.
      dequeue(q: Pkt[], now: number): Pkt | undefined {
        // TODO: dropping holati, count, dropNext va qayta kirish qoidasi (RFC 8289, 5.5-bo'lim).
        return this.doDequeue(q, now).p;
      }
    }

    // 1500 baytli paketlar har gap ms da keladi; link bytesPerMs tezlikda uzatadi, har uzatish boshida dequeue chaqiriladi.
    function drive(cd: Codel, arrivals: number[], bytesPerMs: number) {
      const q: Pkt[] = [];
      let i = 0, free = 0, id = 0;
      const served: { id: number; sojourn: number }[] = [];
      const dropTimes: number[] = [];
      while (i < arrivals.length || q.length) {
        if (i < arrivals.length && (q.length === 0 || arrivals[i] <= free)) {
          q.push({ id: id++, t: arrivals[i], size: 1500 });
          i++;
          continue;
        }
        const now = free;
        const before = cd.dropped.length;
        const p = cd.dequeue(q, now);
        for (let k = before; k < cd.dropped.length; k++) dropTimes.push(now);
        if (p) {
          served.push({ id: p.id, sojourn: now - p.t });
          free = now + p.size / bytesPerMs;
        }
      }
      return { served, dropped: cd.dropped.length, dropTimes };
    }

    // Doimiy ortiqcha yuklama: har 1 ms da paket (12 Mbit/s), link 10 Mbit/s (1250 bayt/ms).
    const flood = Array.from({ length: 3000 }, (_, k) => k);
    const r = drive(new Codel(), flood, 1250);
    console.log("tashlandi:", r.dropped, "oxirgi paket kutishi:", r.served[r.served.length - 1].sojourn.toFixed(0), "ms");
  solution: |
    type Pkt = { id: number; t: number; size: number }; // t: navbatga kirgan vaqt (ms)
    const MAXPACKET = 1500; // bayt (interfeys MTU)

    class Codel {
      readonly target = 5;     // ms
      readonly interval = 100; // ms
      firstAboveTime = 0;
      dropNext = 0;
      count = 0;
      lastCount = 0;
      dropping = false;
      dropped: number[] = []; // tashlangan paketlar id'si

      controlLaw(t: number, count: number) {
        return t + this.interval / Math.sqrt(count);
      }

      // RFC 8289 dodequeue: navbat boshidagi paketni oladi va uni tashlash mumkinligini aytadi.
      doDequeue(q: Pkt[], now: number): { p: Pkt | undefined; okToDrop: boolean } {
        const p = q.shift();
        if (!p) {
          this.firstAboveTime = 0;
          return { p, okToDrop: false };
        }
        const bytes = q.reduce((n, x) => n + x.size, 0);
        let okToDrop = false;
        if (now - p.t < this.target || bytes <= MAXPACKET) this.firstAboveTime = 0;
        else if (this.firstAboveTime === 0) this.firstAboveTime = now + this.interval;
        else if (now >= this.firstAboveTime) okToDrop = true;
        return { p, okToDrop };
      }

      drop(p: Pkt) {
        this.dropped.push(p.id);
      }

      // Navbatdan keyingi paketni qaytaradi; kerak bo'lsa avval boshidagi paket(lar)ni tashlaydi.
      dequeue(q: Pkt[], now: number): Pkt | undefined {
        let r = this.doDequeue(q, now);
        if (this.dropping) {
          if (!r.okToDrop) this.dropping = false;
          while (now >= this.dropNext && this.dropping) {
            this.drop(r.p!);
            this.count++;
            r = this.doDequeue(q, now);
            if (!r.okToDrop) this.dropping = false;
            else this.dropNext = this.controlLaw(this.dropNext, this.count);
          }
        } else if (r.okToDrop) {
          this.drop(r.p!);
          r = this.doDequeue(q, now);
          this.dropping = true;
          const delta = this.count - this.lastCount;
          this.count = delta > 1 && now - this.dropNext < 16 * this.interval ? delta : 1;
          this.dropNext = this.controlLaw(now, this.count);
          this.lastCount = this.count;
        }
        return r.p;
      }
    }

    // 1500 baytli paketlar har gap ms da keladi; link bytesPerMs tezlikda uzatadi, har uzatish boshida dequeue chaqiriladi.
    function drive(cd: Codel, arrivals: number[], bytesPerMs: number) {
      const q: Pkt[] = [];
      let i = 0, free = 0, id = 0;
      const served: { id: number; sojourn: number }[] = [];
      const dropTimes: number[] = [];
      while (i < arrivals.length || q.length) {
        if (i < arrivals.length && (q.length === 0 || arrivals[i] <= free)) {
          q.push({ id: id++, t: arrivals[i], size: 1500 });
          i++;
          continue;
        }
        const now = free;
        const before = cd.dropped.length;
        const p = cd.dequeue(q, now);
        for (let k = before; k < cd.dropped.length; k++) dropTimes.push(now);
        if (p) {
          served.push({ id: p.id, sojourn: now - p.t });
          free = now + p.size / bytesPerMs;
        }
      }
      return { served, dropped: cd.dropped.length, dropTimes };
    }

    // Doimiy ortiqcha yuklama: har 1 ms da paket (12 Mbit/s), link 10 Mbit/s (1250 bayt/ms).
    const flood = Array.from({ length: 3000 }, (_, k) => k);
    const r = drive(new Codel(), flood, 1250);
    console.log("tashlandi:", r.dropped, "oxirgi paket kutishi:", r.served[r.served.length - 1].sojourn.toFixed(0), "ms");
  solutionNotes: |
    - `doDequeue` navbat boshidagi paketni oladi va `okToDrop` ni hisoblaydi. Sojourn time TARGET dan oshganda `firstAboveTime = now + INTERVAL` qo'yiladi va aynan shu vaqtdan keyin ham yuqori bo'lsa `okToDrop = true`: bu "minimum sojourn INTERVAL davomida yuqori" shartining amalga oshirilishi.
    - `dropping` bo'lmagan tarmoq: `okToDrop` bo'lsa bitta paket tashlanadi, `dropping = true` bo'ladi va birinchi tashlashdan keyin keyingi tashlash `INTERVAL` dan keyin rejalashtiriladi (`count = 1`, `controlLaw(now, 1)`).
    - Qayta kirish qoidasi: oldingi tsiklda `count` 1 dan ko'p o'sgan (`delta > 1`) va oxirgi `dropNext` dan 16 * INTERVAL ichida qaytilsa, `count` shu `delta` dan boshlanadi: oldingi tsiklda navbatni ushlab turgan tashlash tezligi qayta ishlatiladi. Faqat `count = 1` qo'yilsa, "navbat bo'shab, tez orada yana to'lgan" test yiqiladi.
    - `dropping` tarmoq: sojourn tushsa holatdan chiqiladi, aks holda `now >= dropNext` bo'lganda tashlanadi, `count` oshadi va `dropNext` oldingi `dropNext` dan `INTERVAL / sqrt(count)` ga suriladi (`now` dan emas). `controlLaw` da `sqrt` bo'lmasa tashlash tezlashmaydi va "masofa qisqaradi" testi yiqiladi.
    - `while` sikli katta navbatda bitta `dequeue` chaqiruvida bir necha paket tashlashga imkon beradi (drop tezligi link tezligidan katta bo'lganda).
  checklist:
    - "`dropping` bo'lmaganda: `okToDrop` bo'lsa birinchi paket tashlanadi va `dropping = true` bo'ladi"
    - "Birinchi tashlash navbat INTERVAL (100 ms) davomida TARGET dan yuqori turgandan keyin"
    - "`dropping` holatida `dropNext` har tashlashda `INTERVAL / sqrt(count)` ga suriladi"
    - "Qayta kirishda `count` oldingi tsikldagi o'sishdan davom etadi (`delta > 1` va 16 * INTERVAL ichida)"
    - "Sojourn time TARGET dan pastga tushsa `dropping` o'chadi"
---

## Muammo

Kechasi GPS trekerlardan yig'ilgan 4 GB lik arxivni zaxira serverga yuklaysiz. Yuklash tez ketyapti, link to'liq band, hammasi "ishlayapti". Lekin xuddi shu ofis tarmog'idan chaqirilgan to'lov provayderi API'si 40 ms o'rniga 600 ms oladi, SSH sessiyasi yozganingizni bir soniya kechikib ko'rsatadi, `ping` esa 20 ms o'rniga 500 ms ko'rsatadi. Yuklash tugashi bilan hammasi o'z holiga qaytadi. CPU bo'sh, paket yo'qolishi deyarli yo'q, bandwidth ham yetarli. Tarmoq "sekin" emas, u **band**, va band bo'lganda aynan shu kechikish paydo bo'ladi.

Bu holatni bandwidth oshirib hal qilib bo'lmaydi: yuklash yangi tezlikni ham to'liq to'ldiradi va kechikish yana paydo bo'ladi. Uni timeout'ni oshirib ham hal qilib bo'lmaydi: foydalanuvchi baribir kutadi. Sabab yo'ldagi qaysidir qurilmaning navbatida (odatda modem yoki provayder uskunasi) ortiqcha, doimiy turgan paketlar. Bu dars shu navbatning nega paydo bo'lishini, uni qanday o'lchashni va qanday boshqarishni (CoDel, fq_codel, ECN) ko'rsatadi.

## Asosiy g'oya

### Doimiy navbat nega paydo bo'ladi

Router'dagi navbatning ikki vazifasi bor. Birinchisi yaxshi: qisqa burst'ni (bir vaqtda kelgan bir necha paketni) yutib, keyin tekis uzatish. Ikkinchisi yomon: yuboruvchi link sig'imidan tezroq yuborishda davom etsa, navbat to'lib, doimiy turib qoladi. Birinchisini **good queue**, ikkinchisini **standing queue** (doimiy navbat) deymiz. Standing queue hech narsani yaxshilamaydi: throughput link tezligi bilan cheklangan, navbat esa har paketga qo'shimcha kutish qo'shadi.

Nega yuboruvchi navbatni to'ldiradi? Reno va CUBIC (50 va 51-darslar) yo'qolish bo'lmaguncha cwnd'ni oshirishda davom etadi. Yo'qolish esa navbat to'lgandagina sodir bo'ladi. Demak, loss-based congestion control qanday buferni bersangiz, shuni to'ldirib tashlaydi. Navbatdagi kechikish oddiy formula bilan hisoblanadi: `kechikish = navbatdagi baytlar * 8 / link tezligi`. 10 Mbit/s link'dagi 1 MB lik to'la bufer har paketga 0.8 soniya qo'shadi.

Bufer nega shunchalik katta qilib qo'yiladi? Xotira arzon, "paket yo'qolmasin" degan istak tabiiy, va faqat throughput o'lchaydigan testlarda katta bufer yaxshi ko'rinadi. Jim Gettys va Kathleen Nichols bu hodisani **bufferbloat** deb atab, uning sabablari va oqibatlarini tasvirlagan. Uning belgilari: yuklama paytida RTT yuzlab millisekundga o'sadi, yuklama yo'q paytda normal.

### Real bufferbloat

Hamma narsani o'z ko'zingiz bilan ko'ring. Lokal ikki network namespace orasida `tbf` qdisc (token bucket, 10 Mbit/s) bilan sekin link yasadik va undan bitta CUBIC oqim bilan 8 soniya ma'lumot yubordik. Oqim ketayotganda `ping` va `ss -ti` o'lchadi. Faqat navbat o'lchami (`limit`) o'zgardi: avval 20 000 bayt, keyin 600 000 bayt.

```bash
ip netns exec l53c ping -c 5 -i 0.2 192.0.2.2 | tail -1                                   # yuklamasiz
ip netns exec l53c tc qdisc replace dev v53c root tbf rate 10mbit burst 15000 limit 20000   # kichik navbat
# oqim ketayotganda (5-soniyada):
ip netns exec l53c ping -c 5 -i 0.4 192.0.2.2 | tail -1
ip netns exec l53c ss -tin dst 192.0.2.2:5301
ip netns exec l53c tc qdisc replace dev v53c root tbf rate 10mbit burst 15000 limit 600000  # katta navbat, shu o'lchovni takrorlang
```

```text
yuklamasiz:        rtt min/avg/max/mdev = 0.037/0.044/0.051/0.004 ms
limit 20000:       rtt min/avg/max/mdev = 5.258/7.274/9.297/1.417 ms
                   ss: rtt:12.385/1.124 cwnd:11 minrtt:0.052 delivery_rate 8771768bps
limit 600000:      rtt min/avg/max/mdev = 72.180/93.985/110.649/14.023 ms
                   ss: rtt:101.571/15.423 cwnd:133 minrtt:0.029 delivery_rate 6588096bps
```

Link o'zgarmadi: ikkala holatda ham 10 Mbit/s link band (`delivery_rate` lahzalik o'lchov, 6.6 va 8.8 Mbit/s). Lekin yuklamasiz ping 0.044 ms edi, kichik navbat bilan 7 ms, katta navbat bilan 94 ms. `ss -ti` dagi `minrtt` (kernel kuzatgan eng kichik RTT, 0.029 ms) va `rtt` (o'rtacha RTT, 101 ms) orasidagi farq standing queue'ning o'zi: bu 100 ms yo'lda emas, navbatda turibdi. Bu farqni production'da o'lchaymiz (55-dars). Veth juftligi bir mashinada, shuning uchun mutlaq raqamlar faqat mexanizmni ko'rsatadi; ahamiyatlisi ularning navbat o'lchamiga qarab o'sishi.

### Simulyatorda: navbat o'lchami va kechikish

Xuddi shu hodisani endi laboratoriyada ko'ramiz. Mijoz 10 Mbit/s link orqali serverga ulangan (har yo'nalishda 11 ms, base RTT 22 ms), Reno oqimi to'xtovsiz yuboradi. Server uchun katta `rcvBuf` bergan holda: aks holda 65535 baytlik oyna oqimni o'zi cheklab, navbatni to'ldirishga qo'ymaydi (bu ham bufferbloatning haqiqiy chegarasi, 43-dars). Faqat bottleneck link'dagi navbat o'lchami o'zgaradi.

```net run
function run(queue: number, aqm?: "codel") {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.1.1/24" });
  const { link } = sim.connect(r, b, { delay: 10, bandwidth: 10e6, queue, aqm }, { a: "10.0.2.1/24" });
  b.tcp.listen(80, () => {}, { rcvBuf: 4_000_000 });
  const c = a.tcp.connect("10.0.2.2", 80, { cc: "reno" });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(50_000_000); });
  let ping = 0;
  sim.at(3000, () => a.ping("10.0.2.2", {}, (p: any) => (ping = p.rtt)));
  sim.run({ until: 4000 });
  const st = link.stats[0];
  return { navbat: queue + " paket", aqm: aqm ?? "drop-tail", srtt_ms: c.srtt!.toFixed(0), ping_ms: ping.toFixed(0), Mbit_s: ((c.stats.bytesAcked * 8) / 4 / 1e6).toFixed(2), tashlandi: st.queueDrops + st.aqmDrops };
}
net.table([run(20), run(100), run(300), run(300, "codel")]);
```

```text
 navbat    | aqm       | srtt_ms | ping_ms | Mbit_s | tashlandi
-----------+-----------+---------+---------+--------+-----------
 20 paket  | drop-tail | 33      | 45      | 9.58   | 26
 100 paket | drop-tail | 127     | 130     | 9.57   | 60
 300 paket | drop-tail | 228     | 292     | 9.57   | 160
 300 paket | codel     | 26      | 22      | 9.10   | 11
```

Birinchi uch qator: navbat 20 paketdan 300 ga oshganda throughput o'zgarmadi (9.6 Mbit/s atrofida), lekin oqimning `srtt`'si 33 ms dan 228 ms ga, 3-soniyada yuborilgan `ping` esa 45 ms dan 292 ms ga chiqdi. Ortiqcha bufer yo'qolishni kamaytirmadi ham: Reno baribir to'lguncha o'sdi va 300 paketlik navbatda 160 ta paket tashlandi. Chunki Reno yo'qolishgacha o'sadi, navbat qancha katta bo'lsa, o'sish shuncha uzoq davom etadi. To'rtinchi qator xuddi shu 300 paketlik navbatga CoDel qo'yilgan holat: `srtt` 26 ms (base RTT 22 ms ga yaqin), `ping` 22 ms va throughput bor-yo'g'i 5% kam.

### AQM va CoDel

Navbat to'lgandan keyin emas, to'lishidan oldin signal berish kerak. Shunday ishlaydigan mexanizmlar **AQM** (active queue management) deyiladi. Eski RED navbat uzunligini kuzatadi, RFC 8289 esa navbat uzunligi o'lchovi qachon va qanday kuzatilishiga juda sezgir ekanini ta'kidlaydi. **CoDel** (Controlled Delay, RFC 8289) boshqacha yo'l tutadi: navbat uzunligiga emas, paketning navbatda o'tkazgan vaqtiga, ya'ni **sojourn time**'ga qaraydi. Bu o'lchov link tezligiga bog'liq emas: 5 ms kutish 1 Mbit/s da ham, 1 Gbit/s da ham 5 ms.

CoDel faqat ikki son bilan ishlaydi: `TARGET` (maqbul doimiy kechikish, 5 ms) va `INTERVAL` (kutish oynasi va yuboruvchiga reaksiya vaqti, 100 ms). Qoida: agar paketlarning **eng kichik** sojourn time'i butun INTERVAL davomida TARGET dan yuqori tursa, bu burst emas, standing queue. Shunda CoDel navbat boshidagi paketni tashlaydi. Keyingi tashlash `INTERVAL / sqrt(count)` dan keyin, `count` tashlashlar soni: 100 ms, 70.7 ms, 57.7 ms, 50 ms. Tashlash tezlashadi, to'xtamaguncha: sojourn time TARGET dan pastga tushsa, CoDel tashlashni to'xtatadi. Navbatda bitta MTU dan kam bayt qolgan bo'lsa, CoDel hech qachon tashlamaydi, chunki link bo'sh qolmasligi kerak.

`sqrt(count)` tasodif emas: TCP throughput'i yo'qolish ehtimolining kvadrat ildiziga teskari proportsional (54-dars). Tashlash tezligini shu qonun bilan oshirib, CoDel yuboruvchining javobiga mos "servo" yasaydi. Jim burst CoDel'ni ishga tushirmaydi: sojourn time INTERVAL ichida kamida bir marta TARGET dan pastga tushadi.

### fq_codel

CoDel bitta navbatni boshqaradi, lekin bitta navbatdagi yuklash va `ping` hali ham bir-biriga to'sqinlik qiladi: ping ham 10 paket orqada kutadi. **fq_codel** (RFC 8290) bunga flow queueing qo'shadi. Har paket 5-tuple (protokol, manba va manzil IP, portlar) xeshi bo'yicha 1024 ta navbatdan biriga tushadi (Linux default'i), har navbatning o'z CoDel holati bor. Skeduler navbatlarni ikki bosqichli round-robin bilan aylanadi, har safar navbatga `quantum` bayt (default 1514) ruxsat beradi, ortig'ini keyingi aylanishga kredit sifatida hisoblaydi.

Eng muhim qism: navbatlar **new** va **old** ro'yxatlarda turadi. Yangi paket kelganda bo'sh navbat new ro'yxatiga tushadi va old navbatlardan oldin xizmat qilinadi. Shuning uchun kam ma'lumot yuboradigan oqimlar (DNS so'rov, `ping`, SSH tugmasi, kichik API so'rovi) navbatda turmaydi: ular har safar new ro'yxatda bo'ladi. Katta yuklash esa o'z navbatida kutadi va o'zining CoDel'i bilan boshqariladi. RFC 8290 bu holatni oddiy diagramma bilan beradi: bo'sh navbat paket kelganda new bo'ladi, bo'shaganda yoki kredit tugaganda old bo'ladi, old navbat bo'shaganda ro'yxatdan chiqadi.

```mermaid
stateDiagram-v2
    [*] --> Empty
    Empty --> New: paket keldi
    New --> Old: bo'shadi yoki kredit tugadi
    Old --> Old: kredit tugadi
    Old --> Empty: bo'shadi
```

Linux'da yoqish bitta buyruq, lekin bu darsdagi namespace kernel'ida `fq_codel`, `codel` va `netem` qdisc'lari yo'q (`tc qdisc replace ... fq_codel` "Specified qdisc kind is unknown" beradi), shuning uchun real chiqishni ko'rsata olmaymiz. Odatiy konfiguratsiya:

```bash
tc qdisc replace dev eth0 root fq_codel                          # default: limit 10240 paket, flows 1024, target 5ms, interval 100ms
tc qdisc replace dev eth0 root fq_codel target 15ms interval 150ms   # sekin yoki uzoq link uchun
sysctl -w net.core.default_qdisc=fq_codel                        # yangi interfeyslar uchun default
tc -s qdisc show dev eth0                                        # drop va ECN mark hisoblagichlari
```

Bu konteyner yadrosida `net.core.default_qdisc` ning qiymati `pfifo_fast`: o'z mashinangizda `sysctl net.core.default_qdisc` bilan ko'ring. RFC 8290 ning 5.2.2 bo'limi `target` ni kamida bitta MTU paketni uzatish vaqtiga teng qilishni, 1 Mbit/s uchun ~15 ms ekanini aytadi: sekin link'da 5 ms lik target CoDel'ni haddan tashqari tajovuzkor qiladi.

### ECN: tashlamasdan signal berish

Paket tashlash signalning qimmat shakli: yuboruvchi paketni qayta yuborishi kerak, qabul qiluvchi kutadi. **ECN** (RFC 3168) bir xil signalni tashlamasdan beradi: router paketni belgilab (CE, Congestion Experienced) uzatadi. IP header'ida 2 bit shu uchun ajratilgan (TOS baytining pastki ikki biti):

| Bitlar | Nomi | Ma'nosi |
|---|---|---|
| `00` | Not-ECT | ECN ishlatilmayapti |
| `10` | ECT(0) | ECN-capable transport, oddiy holat |
| `01` | ECT(1) | ECN-capable transport, ikkinchi variant |
| `11` | CE | router tiqilishni belgiladi |

TCP tomonida ikki yangi flag: `ECE` (ECN-Echo) va `CWR` (Congestion Window Reduced). Ketma-ketlik shunday:

1. Handshake'da mijoz `SYN` ni `ECE` va `CWR` bilan yuboradi, server `SYN-ACK` ni faqat `ECE` bilan qaytaradi. Shundan keyingina ikkala tomon ECN'ni yoqadi. Faqat data paketlar ECT(0) bilan yuboriladi, `SYN` o'zi Not-ECT.
2. AQM router navbat to'lib borayotganini ko'rsa, ECT paketni tashlash o'rniga CE qiladi.
3. Qabul qiluvchi CE ko'rgan zahoti ACK'larda `ECE` qo'yadi va yuboruvchi `CWR` yuborguncha davom ettiradi.
4. Yuboruvchi `ECE` ni paket yo'qolishidek qabul qiladi: cwnd'ni kamaytiradi, lekin bir oynada (bir RTT atrofida) faqat bir marta, keyin birinchi yangi data paketga `CWR` qo'yadi.

Faqat ECT paketlar belgilanadi. Not-ECT paket baribir tashlanadi.

## Chuqurroq: CoDel va ECN tafsilotlari

### CoDel holat mashinasi

CoDel'ning hamma ishi navbatdan paket olish (dequeue) paytida bajariladi. Enqueue faqat paketga vaqt belgisini qo'yadi. Besh o'zgaruvchi: `first_above_time` (sojourn TARGET dan oshganidan keyin INTERVAL tugaydigan vaqt, 0 bo'lsa "hali oshmagan"), `drop_next`, `count`, `lastcount` va `dropping` flag'i. RFC 8289 ning 5.5-bo'limidagi pseudokod ikki tarmoqqa bo'linadi:

- `dropping` emas, sojourn INTERVAL davomida yuqori bo'lgan (`ok_to_drop`): bitta paket tashlanadi, `dropping = true`, `drop_next = now + INTERVAL / sqrt(count)`.
- `dropping`: sojourn tushsa chiqiladi; `now >= drop_next` bo'lsa paket tashlanadi, `count` oshadi, `drop_next` oldingisidan `INTERVAL / sqrt(count)` keyinga suriladi. Bu `while` sikli: katta navbatda bitta dequeue bir necha paketni tashlashi mumkin.

Qayta kirish qoidasi nozik. Navbat TARGET dan pastga tushib, tez orada yana ko'tarilsa, `count` 1 dan boshlanmaydi: oldingi tsikldagi `count` ning o'sishi (`count - lastcount`) 1 dan katta va oxirgi tashlashdan `16 * INTERVAL` dan kam vaqt o'tgan bo'lsa, `count` shu o'sish bilan davom etadi. Sabab: oldingi tsiklda navbatni boshqargan tashlash tezligi yangi tsikl uchun yaxshi boshlang'ich nuqta. Bu qoida mashqda sinaladi.

`ok_to_drop` ni hisoblovchi `dodequeue` ikki shart bilan `first_above_time` ni nolga qaytaradi: sojourn < TARGET yoki navbatda bitta MTU dan kam bayt qolgan. Ikkinchi shart sekin link'larda muhim: u bufer bo'shab qolib link bo'sh turishini oldini oladi.

### CoDel yetmaydigan joylar

CoDel yuboruvchining javobiga tayanadi. Agar manba javob bermasa (UDP oqim, qayta urinadigan klient, javob bermaydigan oqim), tashlash navbatni kamaytirmaydi: mashqdagi `drive` funksiyasi buni ko'rsatadi: 12 Mbit/s oqim 10 Mbit/s link'ga doimiy kelganda CoDel 270 paket tashlaydi, lekin oxirgi paketning kutishi 5 ms ga tushmaydi (276 ms, CoDel'siz 600 ms). Ikkinchidan, bitta navbatda CoDel hamma oqimni bir xil jazolaydi. fq_codel shu sababli oqimlarni ajratadi.

### fq_codel parametrlari

RFC 8290 bo'yicha: umumiy `limit` 10240 paket (qattiq chegara: oshsa eng katta navbatning boshidan paketlar tashlanadi), `flows` 1024, `quantum` 1514 bayt, `interval` 100 ms, `target` 5 ms. Hash tasodifiy tuz bilan hisoblanadi, shuning uchun hujumchi uni oldindan bila olmaydi. 100 oqim 1024 navbatga tushganda hammasi turli navbatga tushmasligi mumkin, ba'zilari to'qnashadi: bu holatda ikki oqim bitta navbatni bo'lishadi, lekin boshqalarga zarar yetmaydi. Linux'da fq_codel ECN'ni default holda yoqilgan holda ishlatadi: ECT paketlar tashlanmaydi, belgilanadi.

### ECN'ning Linux'dagi holati

`net.ipv4.tcp_ecn` uch asosiy qiymatga ega: 0 ECN yo'q, 1 chiqish va kirish ulanishlarda yoqilgan, 2 faqat kiruvchi ulanishlarda javob beradi (so'ragan tomon yoqsa), o'zi so'ramaydi. Hujjat default'i 2 va bu konteyner yadrosida ham `net.ipv4.tcp_ecn = 2`. Demak serveringiz mijoz so'rasa ECN'ni qabul qiladi, o'zi ochgan ulanishlarda esa so'ramaydi. Yangi kernel'larda 3-5 qiymatlari AccECN (aniqroq teskari aloqa) uchun ham bor, bu darsda ko'rmaymiz. `net.ipv4.tcp_ecn_fallback` ECN ulanishi noto'g'ri ishlasa non-ECN'ga qaytishni yoqadi. Sababni RFC 3168 ning 6.1.1.1 bo'limi tushuntiradi: ba'zi noto'g'ri sozlangan firewall'lar `ECE` va `CWR` bor SYN'ni hujum belgisi deb tashlaydi yoki RST bilan javob qaytaradi.

## Misol: AQM va ECN laboratoriyada

### CoDel, ECN va chegara bilan belgilash

Bir xil topologiyada to'rt rejim: oddiy drop-tail, CoDel, CoDel + ECN (ikkala tomon `ecn: true`), va oddiy navbatda 30 paket chegarasidan keyin CE belgilash (`ecnThreshold`, DCTCP uslubidagi oddiy qoida). Ustunlar: `ce_belgi` link bergan CE soni, `kamaytirish` yuboruvchi ECE'ga javoban cwnd'ni kamaytirgan marta.

```net run
function run(label: string, o: { aqm?: "codel"; ecn?: boolean; ecnThreshold?: number }) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.1.1/24" });
  const { link } = sim.connect(r, b, { delay: 10, bandwidth: 10e6, queue: 300, aqm: o.aqm, ecnThreshold: o.ecnThreshold }, { a: "10.0.2.1/24" });
  b.tcp.listen(80, () => {}, { rcvBuf: 4_000_000, ecn: o.ecn });
  const c = a.tcp.connect("10.0.2.2", 80, { cc: "reno", ecn: o.ecn });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(50_000_000); });
  sim.run({ until: 4000 });
  const st = link.stats[0];
  return { rejim: label, ecn: c.ecnOk ? "ha" : "yo'q", srtt_ms: c.srtt!.toFixed(0), Mbit_s: ((c.stats.bytesAcked * 8) / 4 / 1e6).toFixed(2), tashlandi: st.queueDrops + st.aqmDrops, ce_belgi: st.ceMarks, kamaytirish: c.stats.ecnReductions, retransmits: c.stats.retransmits };
}
net.table([run("drop-tail", {}), run("CoDel", { aqm: "codel" }), run("CoDel + ECN", { aqm: "codel", ecn: true }), run("chegara 30 + ECN", { ecn: true, ecnThreshold: 30 })]);
```

```text
 rejim            | ecn  | srtt_ms | Mbit_s | tashlandi | ce_belgi | kamaytirish | retransmits
------------------+------+---------+--------+-----------+----------+-------------+-------------
 drop-tail        | yo'q | 228     | 9.57   | 160       | 0        | 0           | 160
 CoDel            | yo'q | 26      | 9.10   | 11        | 0        | 0           | 11
 CoDel + ECN      | ha   | 27      | 8.98   | 0         | 11       | 11          | 0
 chegara 30 + ECN | ha   | 43      | 9.58   | 0         | 147      | 4           | 0
```

CoDel (ECN'siz) 11 paket tashladi va `srtt` ni 26 ms da ushladi, `retransmits` ham 11 ta: har tashlash qayta yuborishga olib keldi. CoDel + ECN holatida aynan shu 11 ta paket tashlanmadi, CE bilan belgilandi, yuboruvchi 11 marta cwnd'ni kamaytirdi va birorta ham paketni qayta yubormadi: kechikish bir xil, qayta yuborishlar nol. Oxirgi qator esa belgilash 147 marta ishlaganini, lekin yuboruvchi ularga bir RTT ichida bir marta (4 marta) javob berganini ko'rsatadi: "bir oynada bir marta" qoidasi ishlayapti. Kamaytirish soni belgilar sonidan ancha kam bo'lishi shundan.

### Real ECN handshake

Endi shu mexanizm real Linux'da: ikkala namespace'da `sysctl -w net.ipv4.tcp_ecn=1`, keyin TCP ulanish ochib, `tcpdump` bilan birinchi to'rt paketni ushladik.

```bash
ip netns exec l53c sysctl -w net.ipv4.tcp_ecn=1      # ikkala namespace'da
ip netns exec l53c tcpdump -i v53c -nn -v -s 100 -c 4 'tcp port 5301'
```

```text
IP (tos 0x0, ttl 64, id 22904, offset 0, flags [DF], proto TCP (6), length 60)
    192.0.2.1.40336 > 192.0.2.2.5301: Flags [SEW], cksum 0x8dd4 (correct), seq 2253195683, win 64240, options [mss 1460,sackOK,TS val 2875804884 ecr 0,nop,wscale 10], length 0
IP (tos 0x0, ttl 64, id 0, offset 0, flags [DF], proto TCP (6), length 60)
    192.0.2.2.5301 > 192.0.2.1.40336: Flags [S.E], cksum 0x0d8a (correct), seq 3049440964, ack 2253195684, win 65160, options [mss 1460,sackOK,TS val 1265481004 ecr 2875804884,nop,wscale 10], length 0
IP (tos 0x0, ttl 64, id 22905, offset 0, flags [DF], proto TCP (6), length 52)
    192.0.2.1.40336 > 192.0.2.2.5301: Flags [.], cksum 0x3ae3 (correct), ack 1, win 63, options [nop,nop,TS val 2875804884 ecr 1265481004], length 0
IP (tos 0x2,ECT(0), ttl 64, id 22906, offset 0, flags [DF], proto TCP (6), length 1500)
    192.0.2.1.40336 > 192.0.2.2.5301: Flags [.], seq 1:1449, ack 1, win 63, options [nop,nop,TS val 2875804884 ecr 1265481004], length 1448
```

`SEW` ichidagi `E` va `W` mos ravishda `ECE` va `CWR` (`tcpdump` `ECE` ni `E`, `CWR` ni `W` deb yozadi). `SYN` paketi `tos 0x0`, ya'ni Not-ECT. `SYN-ACK` da faqat `E` (`S.E`). Birinchi data paketda esa `tos 0x2,ECT(0)`: yuboruvchi ECN'ni yoqdi. Checksum "correct": ushlashdan oldin namespace'da `ethtool -K ... tx off rx off` bajarilgan. Shu paketlarning baytlarini endi laboratoriyada o'qiymiz: ECN bitlari TOS baytining pastki ikki biti va TCP flag'lari 13-baytda.

```net run
const syn = net.hex(`
  0x0000:  4680 0935 0549 0ef5 1570 d83c 0800 4500
  0x0010:  003c 5978 4000 4006 5d40 c000 0201 c000
  0x0020:  0202 9d90 14b5 864d 09a3 0000 0000 a0c2
  0x0030:  faf0 8dd4 0000 0204 05b4 0402 080a ab69
  0x0040:  4cd4 0000 0000 0103 030a`);
const synAck = net.hex(`
  0x0000:  0ef5 1570 d83c 4680 0935 0549 0800 4500
  0x0010:  003c 0000 4000 4006 b6b8 c000 0202 c000
  0x0020:  0201 14b5 9d90 b5c2 c6c4 864d 09a4 a052
  0x0030:  fe88 0d8a 0000 0204 05b4 0402 080a 4b6d
  0x0040:  b52c ab69 4cd4 0103 030a`);
const dataHead = net.hex(`
  0x0000:  4680 0935 0549 0ef5 1570 d83c 0800 4502
  0x0010:  05dc 597a 4000 4006 579c c000 0201 c000
  0x0020:  0202 9d90 14b5 864d 09a4 b5c2 c6c5 8010
  0x0030:  003f 8086 0000 0101 080a ab69 4cd4 4b6d
  0x0040:  b52c`);
const ecnNames = ["Not-ECT", "ECT(1)", "ECT(0)", "CE"];
function row(name: string, pkt: Uint8Array) {
  const ip = net.ipv4.decode(net.ethernet.decode(pkt).payload);
  const flagsByte = ip.payload[13];
  return { paket: name, tos: "0x" + (ip.dscp << 2 | ip.ecn).toString(16).padStart(2, "0"), ecn_bitlari: ecnNames[ip.ecn], tcp_flag_bayti: "0x" + flagsByte.toString(16).padStart(2, "0"), ECE: (flagsByte >> 6) & 1, CWR: (flagsByte >> 7) & 1 };
}
net.table([row("SYN", syn), row("SYN-ACK", synAck), row("data", dataHead)]);
```

```text
 paket   | tos  | ecn_bitlari | tcp_flag_bayti | ECE | CWR
---------+------+-------------+----------------+-----+-----
 SYN     | 0x00 | Not-ECT     | 0xc2           | 1   | 1
 SYN-ACK | 0x00 | Not-ECT     | 0x52           | 1   | 0
 data    | 0x02 | ECT(0)      | 0x10           | 0   | 0
```

TCP flag baytida `CWR` 0x80, `ECE` 0x40 bit. `SYN` da ikkalasi yoqilgan (`0xc2` = CWR + ECE + SYN), `SYN-ACK` da faqat `ECE` (`0x52` = ECE + ACK + SYN), data paketda flag'lar oddiy ACK, lekin IP tomonida ECN maydoni `ECT(0)`. Router CE qo'ysa, aynan shu ikki bit `11` ga o'zgaradi va IP header checksum qayta hisoblanadi (16-dars).

### Mashq: CoDel qarori

Navbatdan paket olish paytida CoDel qaror qabul qiladi: tashlash yoki o'tkazish. `Codel` klassida yordamchi funksiyalar (`controlLaw`, `doDequeue`) tayyor. Siz `dequeue` ni RFC 8289 ning 5.5-bo'limi bo'yicha yozasiz: `dropping` holati, `count`, `dropNext` va qayta kirish qoidasi. `drive` funksiyasi 10 Mbit/s link'ni yuritadi: paketlar `arrivals` vaqtlarida keladi, link bo'shaganda `dequeue` chaqiriladi. Testlar sizning klassingizni RFC pseudokodidan yozilgan etalon bilan turli yuklamalarda solishtiradi.

```net run
type Pkt = { id: number; t: number; size: number }; // t: navbatga kirgan vaqt (ms)
const MAXPACKET = 1500; // bayt (interfeys MTU)

class Codel {
  readonly target = 5;     // ms
  readonly interval = 100; // ms
  firstAboveTime = 0;
  dropNext = 0;
  count = 0;
  lastCount = 0;
  dropping = false;
  dropped: number[] = []; // tashlangan paketlar id'si

  controlLaw(t: number, count: number) {
    return t + this.interval / Math.sqrt(count);
  }

  // RFC 8289 dodequeue: navbat boshidagi paketni oladi va uni tashlash mumkinligini aytadi.
  doDequeue(q: Pkt[], now: number): { p: Pkt | undefined; okToDrop: boolean } {
    const p = q.shift();
    if (!p) {
      this.firstAboveTime = 0;
      return { p, okToDrop: false };
    }
    const bytes = q.reduce((n, x) => n + x.size, 0);
    let okToDrop = false;
    if (now - p.t < this.target || bytes <= MAXPACKET) this.firstAboveTime = 0;
    else if (this.firstAboveTime === 0) this.firstAboveTime = now + this.interval;
    else if (now >= this.firstAboveTime) okToDrop = true;
    return { p, okToDrop };
  }

  drop(p: Pkt) {
    this.dropped.push(p.id);
  }

  // Navbatdan keyingi paketni qaytaradi; kerak bo'lsa avval boshidagi paket(lar)ni tashlaydi.
  dequeue(q: Pkt[], now: number): Pkt | undefined {
    // TODO: dropping holati, count, dropNext va qayta kirish qoidasi (RFC 8289, 5.5-bo'lim).
    return this.doDequeue(q, now).p;
  }
}

// 1500 baytli paketlar har gap ms da keladi; link bytesPerMs tezlikda uzatadi, har uzatish boshida dequeue chaqiriladi.
function drive(cd: Codel, arrivals: number[], bytesPerMs: number) {
  const q: Pkt[] = [];
  let i = 0, free = 0, id = 0;
  const served: { id: number; sojourn: number }[] = [];
  const dropTimes: number[] = [];
  while (i < arrivals.length || q.length) {
    if (i < arrivals.length && (q.length === 0 || arrivals[i] <= free)) {
      q.push({ id: id++, t: arrivals[i], size: 1500 });
      i++;
      continue;
    }
    const now = free;
    const before = cd.dropped.length;
    const p = cd.dequeue(q, now);
    for (let k = before; k < cd.dropped.length; k++) dropTimes.push(now);
    if (p) {
      served.push({ id: p.id, sojourn: now - p.t });
      free = now + p.size / bytesPerMs;
    }
  }
  return { served, dropped: cd.dropped.length, dropTimes };
}

// Doimiy ortiqcha yuklama: har 1 ms da paket (12 Mbit/s), link 10 Mbit/s (1250 bayt/ms).
const flood = Array.from({ length: 3000 }, (_, k) => k);
const r = drive(new Codel(), flood, 1250);
console.log("tashlandi:", r.dropped, "oxirgi paket kutishi:", r.served[r.served.length - 1].sojourn.toFixed(0), "ms");
```

```net test
class RefCodel extends Codel {
  dequeue(q: Pkt[], now: number): Pkt | undefined {
    let r = this.doDequeue(q, now);
    if (this.dropping) {
      if (!r.okToDrop) this.dropping = false;
      while (now >= this.dropNext && this.dropping) {
        this.drop(r.p!);
        this.count++;
        r = this.doDequeue(q, now);
        if (!r.okToDrop) this.dropping = false;
        else this.dropNext = this.controlLaw(this.dropNext, this.count);
      }
    } else if (r.okToDrop) {
      this.drop(r.p!);
      r = this.doDequeue(q, now);
      this.dropping = true;
      const delta = this.count - this.lastCount;
      this.count = delta > 1 && now - this.dropNext < 16 * this.interval ? delta : 1;
      this.dropNext = this.controlLaw(now, this.count);
      this.lastCount = this.count;
    }
    return r.p;
  }
}
const same = (arr: number[], rate: number) => {
  const a = drive(new Codel(), arr, rate), b = drive(new RefCodel(), arr, rate);
  return JSON.stringify(a.dropTimes) === JSON.stringify(b.dropTimes) && JSON.stringify(a.served) === JSON.stringify(b.served);
};
const rnd = net.prng(7);
let tt = 0;
const bursty = Array.from({ length: 2500 }, () => (tt += rnd() < 0.3 ? 0.2 : 1.6));
// n paketdan iborat zich bosqich (gap ms oralig'ida), keyin idle ms tanaffus, reps marta.
function phases(gap: number, n: number, idle: number, reps: number) {
  const out: number[] = [];
  let t = 0;
  for (let k = 0; k < reps; k++) {
    for (let i = 0; i < n; i++, t += gap) out.push(t);
    t += idle;
  }
  return out;
}

check("yengil yuklamada (0.5 Mbit/s) hech narsa tashlanmaydi", () => drive(new Codel(), Array.from({ length: 200 }, (_, k) => k * 20), 1250).dropped === 0);
check("ortiqcha yuklama: birinchi tashlash kamida INTERVAL (100 ms) dan keyin", () => {
  const d = drive(new Codel(), flood, 1250).dropTimes;
  return d.length > 0 && d[0] >= 100;
});
check("ortiqcha yuklama: tashlash vaqtlari va soni etalon bilan bir xil", () => same(flood, 1250));
check("ketma-ket tashlashlar orasidagi masofa qisqaradi (INTERVAL / sqrt(count))", () => {
  const d = drive(new Codel(), flood, 1250).dropTimes;
  return d.length > 6 && d[2] - d[1] > d[5] - d[4] && same(flood, 1250);
});
check("tartibsiz (bursty) trafik, boshqa tezlik", () => same(bursty, 1000));
check("navbat bo'shab, tez orada yana to'lganda qayta kirish (count davom etadi)", () => same(phases(0.8, 800, 400, 3), 1250));
```

Starter `dequeue` da hech narsa tashlamaydi, shuning uchun ortiqcha yuklamada kutish 600 ms gacha o'sadi va barcha tashlash testlari yiqiladi. Avval `dropping` bo'lmagan holatni yozing (`okToDrop` bo'lsa birinchi paketni tashlab, `dropping = true` qiling va `count` ni belgilang), keyin `dropping` tarmog'ini `while` sikli bilan.

## Qachon qo'llamaslik kerak

- **"Navbatni qisqartiramiz, hammasi hal bo'ladi."** Juda kichik bufer burst'larni yutolmaydi va link bo'sh qoladi: bir vaqtda ko'p oqim kelganda paket tashlanadi va throughput tushadi. Maqsad bufer o'lchamini minimal qilish emas, doimiy navbatni yo'qotish; bufer o'lchami masalasi 54-darsda.
- **AQM bottleneck'da turmasa foydasi yo'q.** Bufferbloat odatda ofis router'ingizda emas, modem yoki provayder uskunasida. Router'ingizdagi fq_codel faqat navbat sizda bo'lsa ishlaydi: shuning uchun uy va ofis tarmoqlarida chiqish va kirish tezligini provayder tezligidan biroz pastga shape qilib, bottleneck'ni o'zingizga ko'chirishadi (SQM). Bu konfiguratsiyani tcpdump yoki o'lchovsiz qilmang.
- **CoDel responsiv bo'lmagan oqimni to'xtatolmaydi.** UDP oqim, qayta urinadigan agressiv klient yoki javob bermaydigan manba uchun tashlash navbatni kamaytirmaydi. fq_codel bunday oqimni boshqalardan ajratadi, lekin uning o'z tezligini kamaytirmaydi.
- **ECN'ni "baribir yoqamiz" deb o'ylash.** Faqat yo'ldagi router belgilashi mumkin bo'lsa foyda beradi; ayrim noto'g'ri sozlangan firewall'lar ECN SYN'ni tashlaydi (RFC 3168 6.1.1.1). `tcp_ecn=1` yoqib, production'da ulanish muammosi bo'lmaganini tekshirmay qo'ymang. ECN ham xabarni ACK orqali qaytaradi: qaytish yo'lida yo'qolgan ACK `ECE` ni kechiktiradi (RFC shu sababli `ECE` ni `CWR` kelguncha takrorlaydi).
- **Ilova darajasidagi bufferbloat.** Tarmoq bilan hammasi yaxshi bo'lsa ham, Node.js'da `socket.write()` natijasini tekshirmasdan ma'lumot yozsangiz, ma'lumot xotirada (`socket.writableLength`) to'planib, kechikish yig'iladi. Bu yerda ham doimiy navbat: backpressure (`drain` hodisasi) shu uchun kerak.

## Production'da

- **Yuklama bilan va yuklamasiz o'lchang.** Bitta `ping` (yoki `mtr`) ni yuklamasiz, keyin yuklash ketayotganda ishga tushiring. Farq o'sha standing queue: 0 dan 5 ms gacha normal, 50 ms dan ortiq bufferbloat belgisi.
- **`ss -ti`:** `rtt` (silliqlangan) va `minrtt` ni solishtiring. `minrtt` kernel'ning siljuvchi oynada (`net.ipv4.tcp_min_rtt_wlen`) kuzatgan eng kichik RTT'si. `rtt` undan ancha katta bo'lsa, yo'lda navbat bor (55-dars).
- **`tc -s qdisc show dev <if>`:** `dropped`, `overlimits`, `backlog` (hozirgi navbat baytlari va paketlari) va fq_codel'da `ecn_mark`, `drop_overlimit`, `new_flows_len`, `old_flows_len`. Doimiy katta `backlog` standing queue'ning o'zi.
- **`nstat -az | grep -i ecn`:** `TcpExtTCPDeliveredCE` (qabul qilingan CE belgili paketlar) 0 dan oshsa yo'lda ECN ishlayapti. Bu konteynerda u 0 (`nstat -az TcpExtTCPDeliveredCE`).
- **Sozlash:** o'zingiz boshqarayotgan chiqish interfeysida `fq_codel` (yoki `cake`, agar kernel'da bo'lsa) qo'ying, shape qilishda bottleneck'ni o'zingizga ko'chiring. Server tomonda ECN uchun `net.ipv4.tcp_ecn` ni kuzating; ECN'ni faqat AQM bor yo'llarda va sinov bilan yoqing.
- **Ilova metrikasi:** API kechikishidan tashqari ulanish ochilish vaqti va RTT'ni alohida yozing. Kechqurun doimiy o'sadigan RTT (tunda emas) odatda bottleneck'dagi navbat belgisi.

## Xulosa

- Loss-based congestion control (Reno, CUBIC) yo'qolishgacha cwnd'ni oshiradi, shuning uchun har qanday katta bufer standing queue bilan to'ladi. Kechikish = navbatdagi baytlar * 8 / link tezligi, throughput esa oshmaydi.
- Bufferbloat o'lchovi: yuklama paytidagi RTT (`ping`, `ss -ti` `rtt` va `minrtt`). Bu darsda real `tbf` link'ida 7 ms dan 94 ms gacha o'sdi.
- CoDel (RFC 8289) navbat uzunligiga emas, sojourn time'ga qaraydi: TARGET 5 ms dan yuqori holat INTERVAL 100 ms davom etsa tashlaydi, tashlash oralig'i `INTERVAL / sqrt(count)` bilan qisqaradi.
- fq_codel (RFC 8290) paketlarni 5-tuple bo'yicha 1024 navbatga bo'ladi, har birida CoDel, new/old ro'yxatlar bilan kam ma'lumotli oqimlarni (DNS, ping, kichik so'rov) yuklashdan ajratadi.
- ECN (RFC 3168) tashlash o'rniga IP'da CE belgilaydi, qabul qiluvchi `ECE` bilan qaytaradi, yuboruvchi bir oynada bir marta cwnd'ni kamaytirib `CWR` yuboradi. Negotiation `SYN` dagi `ECE` va `CWR` bilan boshlanadi; Linux'da `net.ipv4.tcp_ecn` default 2.
- AQM faqat bottleneck'da ishlaydi va javob beradigan oqimlar bilan: avval o'lchang, keyin bottleneck'ni o'zingizga ko'chiring.
