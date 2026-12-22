---
n: 61
slug: socket-options
title: "Socket parametrlari: SO_REUSEADDR, SO_REUSEPORT, SO_LINGER"
summary: "Uch socket parametri va ular hal qiladigan production muammolari. SO_REUSEADDR: server qayta ishga tushganda TIME_WAIT sababli chiqadigan EADDRINUSE, Linux'dagi aniq qoida (ikkala tomon ham o'rnatishi kerak), Node.js nega default yoqilgan. SO_REUSEPORT: bir portda bir nechta listener, yadroning 4-tuple hash bo'yicha taqsimlashi, bir xil effective UID sharti, Node.js reusePort. SO_LINGER: close() xatti-harakati, l_linger nol bo'lganda RST bilan abort, ma'lumot yo'qolishi va TIME_WAIT'siz yopish, nol bo'lmagan qiymatda close() bloklanishi. Real ss, tcpdump chiqishlari va simulyatorda FIN bilan RST farqi."
duration: 50
sources:
  - id: man-socket7
    note: "SO_REUSEADDR (Linux'da ikkala dastur ham o'rnatishi kerak), SO_REUSEPORT (Linux 3.9 dan, har socket bind'dan oldin o'rnatadi, bir xil effective UID, TCP uchun accept yukini taqsimlash), SO_LINGER (struct linger, close/shutdown navbatdagi ma'lumot yuborilguncha yoki timeout tugaguncha qaytmaydi, aks holda fonda yopiladi)"
  - id: unp
    note: "Socket parametrlari bobi: SO_REUSEADDR va SO_LINGER ning mantiqiy ma'nosi (fon sifatida; aniq Linux xatti-harakati man sahifa va o'lchovlar bilan tekshirildi)"
  - id: rfc9293
    note: "3.6.1: faol yopgan tomon TIME-WAIT'da 2xMSL turadi (MSL 2 daqiqa deb olingan); 3.5.2: reset yuborgan tomon TIME-WAIT'ga o'tishi tavsiya etiladi (Linux o'lchovda bunday qilmadi)"
quiz:
  - q: "Python'da yozilgan test server (socket.socket(), bind, listen, SO_REUSEADDR berilmagan) bir mijozga xizmat qilib, o'zi birinchi yopdi va darhol qayta ishga tushirildi: 'Address already in use'. ss'da shu portda TIME-WAIT yozuvi bor. Nega xuddi shunday Node.js serveri bu xatoni bermaydi?"
    options:
      - "Node.js server TIME-WAIT tugashini ichkarida kutib, bind'ni qayta urinadi"
      - "Node.js har ishga tushganda bo'sh portni o'zi tanlaydi, shuning uchun to'qnashmaydi"
      - "Linux TIME-WAIT yozuvlarini blocking socket'lar uchun saqlaydi, Node'niki esa emas"
      - "Node.js (libuv) har bir tinglovchi socket'ga SO_REUSEADDR ni o'zi avtomatik qo'yadi"
    answer: 3
    explain: "Linux'da TIME-WAIT yozuvi o'z socket'ining reuse bayrog'ini saqlaydi; yangi bind ruxsat berilishi uchun ikkala tomon ham SO_REUSEADDR qo'ygan bo'lishi kerak (socket(7)). Node hujjati barcha net.Socket'larda SO_REUSEADDR yoqilganini aytadi, shuning uchun qayta listen darhol o'tadi. Node kutmaydi va qayta urinmaydi, port ham tasodifiy emas."
  - q: "Ikki jarayon bir portda tinglamoqchi. Ikkalasi ham SO_REUSEADDR qo'ygan, ikkinchisining bind/listen'i EADDRINUSE qaytardi. Nima yetishmaydi?"
    options:
      - "Ikkinchisi root bo'lishi kerak"
      - "Ikkalasida ham SO_REUSEPORT (bind'dan oldin) va bir xil effective UID"
      - "Ikkalasida SO_LINGER nol qiymat bilan"
      - "Ikkinchisi avval birinchi listener yopilguncha kutishi kerak: ikkita listener hech qachon mumkin emas"
    answer: 1
    explain: "SO_REUSEADDR faol LISTEN socket bilan to'qnashuvni ruxsat etmaydi. Bir portda bir nechta tinglovchi uchun SO_REUSEPORT kerak: u har socket'da (birinchisida ham) bind'dan oldin o'rnatiladi va jarayonlar bir xil effective UID bilan ishlashi shart. Shundan so'ng yadro kelgan ulanishlarni tinglovchilar orasida taqsimlaydi."
  - q: "3 ta listener reusePort bilan bir portda, 300 ta ulanish keldi: 104, 106 va 90. Nega teng (100/100/100) emas?"
    options:
      - "Yadro listener'ni 4-tuple hash bilan tanlaydi, round-robin emas"
      - "Uchinchi listener sekinroq ishlagani uchun yadro unga kamroq bergan"
      - "Node.js ulanishlarni o'zi qayta taqsimlab, ba'zilarini kechiktirgan"
      - "Yadro avval birinchi listener navbati to'lguncha unga yuborib turgan"
    answer: 0
    explain: "Hash natijasi ulanishning manba porti va manzillariga bog'liq, shuning uchun har ulanish mustaqil tanlanadi. Yadro listener'ning yuklanishini hisobga olmaydi (BPF dastur bilan o'zgartirish mumkin). Yig'indi 300: ulanish yo'qolmagan."
  - q: "Server 5000 bayt yozib, SO_LINGER (l_onoff=1, l_linger=0) bilan close() qildi. Klient o'qiganda nima ko'radi va server tomonda TIME_WAIT bo'ladimi?"
    options:
      - "FIN, keyin 5000 bayt va EOF; server tomonda odatdagi TIME_WAIT bo'ladi"
      - "RST: klient ConnectionResetError oladi, serverda TIME_WAIT qolmaydi"
      - "close() ma'lumot ketguncha bloklanadi, keyin FIN bilan odatdagi yopish"
      - "l_linger=0 linger'ni o'chiradi: close() fonda yuboradi, TIME_WAIT qoladi"
    answer: 1
    explain: "l_onoff=1 va l_linger=0 close()'ni abort'ga aylantiradi: FIN o'rniga RST ketadi, yuborilmagan ma'lumot tashlanadi. Shu mashinada tcpdump faqat Flags [R.] ni ko'rsatdi, ss'da TIME_WAIT yo'q. RFC 9293 reset yuborgan tomon TIME-WAIT'ga o'tishini tavsiya etadi, lekin Linux o'lchovda bunday qilmadi."
  - q: "Klient javobni sekin o'qiydi, serverning yuborish buferi to'la. Server blocking socket'da SO_LINGER (1, 2) qo'yib close() chaqirdi. Nima kuzatiladi?"
    options:
      - "close() darhol qaytadi, kernel esa qolgan ma'lumotni fonda yuborib tugatadi"
      - "close() buferdagi hamma ma'lumot yetkazilmaguncha cheksiz bloklanib turadi"
      - "close() taxminan 2 soniya bloklanadi, ma'lumot yuborilmagan qolishi mumkin"
      - "close() buferni to'la ko'rib, darhol EBADF xatosini qaytaradi va RST yuboradi"
    answer: 2
    explain: "socket(7): linger yoqilganda close navbatdagi ma'lumot yuborilguncha yoki timeout'gacha qaytmaydi. Shu mashinada o'lchandi: close() 2.03 s bloklandi. Undan keyin socket orphan sifatida FIN-WAIT-1 holatida qoldi va Send-Q'da 3.8 MB ma'lumot turardi (persist timer): ya'ni timeout ma'lumotni bekor qilmadi. Aniq xatti-harakat OS ga bog'liq, shuning uchun bu o'lchovga tayanib ishonchlilik kafolati qurmang."
  - q: "Kubernetes pod'ining SIGTERM handler'i faol ulanishlarga javob yozib, so'ng process.exit() qiladi. Ba'zi klientlar javobning oxirini olmay ECONNRESET oladi. Qaysi yondashuv sababga mos?"
    options:
      - "reusePort yoqish: yangi listener ochilib, eski ulanishlar javobni oxirigacha oladi"
      - "SO_REUSEADDR ni o'chirish: port bo'shamaguncha jarayon javobni yuborib tugatadi"
      - "socket.end() qilib, klient yopishini (yoki timeout'ni) kutish, keyin chiqish"
      - "SO_LINGER (1, 0) qo'yish: close() ma'lumot yetib borguncha kutib turadigan bo'ladi"
    answer: 2
    explain: "Kutilmagan RST klientning o'qilmagan buferini tashlashi mumkin (RFC 9112 9.6 aynan shu TCP reset muammosini tasvirlaydi). To'g'ri usul: yozishni tugatib half-close (FIN) qilish va klient yopishini kutish. SO_LINGER (1, 0) aksincha, RST yuboradi va yuborilmagan ma'lumotni tashlaydi. reusePort va SO_REUSEADDR portni egallashga tegishli, ulanishning yopilish tartibiga emas."
task:
  title: "ss chiqishidan bind to'siqlarini aniqlash"
  prompt: |
    `ss -tan` chiqishi (matn) va yangi socket parametrlari bo'yicha `bindAllowed(ss, port, req)` funksiyasini yozing. U `{ ok: boolean, why: string }` qaytaradi.

    Soddalashtirilgan Linux qoidalari (socket(7) va shu darsdagi o'lchovlardan):
    - shu portda `LISTEN` socket bor va `req.reusePort` yo'q bo'lsa: `ok: false`, `why: "LISTEN"` (mavjud tinglovchilar ham SO_REUSEPORT bilan ochilgan deb hisoblang);
    - shu portda `TIME-WAIT` yozuvi bor va `req.reuseAddr` yo'q bo'lsa: `ok: false`, `why: "TIME-WAIT"` (eski dastur ham SO_REUSEADDR qo'ygan deb hisoblang);
    - aks holda `ok: true`, `why: "ok"`.

    `ss -tan` har qatorida holat, Recv-Q, Send-Q, mahalliy manzil (`127.0.0.1:9090`, `*:80`, `[::]:8443`) va peer manzil bor. Port - mahalliy manzilning oxirgi `:` dan keyingi qismi. Birinchi sarlavha qatorni o'tkazib yuboring. Ikkala shart ham to'siq bo'lsa `LISTEN` ni qaytaring.
  lang: ts
  starter: |
    type Req = { reuseAddr: boolean; reusePort: boolean };

    const ss = `State     Recv-Q Send-Q Local Address:Port Peer Address:Port Process
    LISTEN    0      128        127.0.0.1:9091      0.0.0.0:*
    LISTEN    0      128        127.0.0.1:9090      0.0.0.0:*
    TIME-WAIT 0      0          127.0.0.1:9090    127.0.0.1:34648
    TIME-WAIT 0      0          127.0.0.1:9092    127.0.0.1:33488`;

    function bindAllowed(ss: string, port: number, req: Req): { ok: boolean; why: string } {
      // TODO: ss qatorlarini ajrating, shu portdagi holatlarni toping
      return { ok: true, why: "ok" };
    }

    console.log(bindAllowed(ss, 9092, { reuseAddr: false, reusePort: false }));
    console.log(bindAllowed(ss, 9092, { reuseAddr: true, reusePort: false }));
    console.log(bindAllowed(ss, 9091, { reuseAddr: true, reusePort: false }));
    console.log(bindAllowed(ss, 9091, { reuseAddr: true, reusePort: true }));
  solution: |
    type Req = { reuseAddr: boolean; reusePort: boolean };

    const ss = `State     Recv-Q Send-Q Local Address:Port Peer Address:Port Process
    LISTEN    0      128        127.0.0.1:9091      0.0.0.0:*
    LISTEN    0      128        127.0.0.1:9090      0.0.0.0:*
    TIME-WAIT 0      0          127.0.0.1:9090    127.0.0.1:34648
    TIME-WAIT 0      0          127.0.0.1:9092    127.0.0.1:33488`;

    function bindAllowed(ss: string, port: number, req: Req): { ok: boolean; why: string } {
      let listen = 0, timeWait = 0;
      for (const line of ss.split("\n").slice(1)) {
        const f = line.trim().split(/\s+/);
        if (f.length < 5) continue;
        const local = f[3];
        const p = Number(local.slice(local.lastIndexOf(":") + 1));
        if (p !== port) continue;
        if (f[0] === "LISTEN") listen++;
        else if (f[0] === "TIME-WAIT") timeWait++;
      }
      if (listen > 0 && !req.reusePort) return { ok: false, why: "LISTEN" };
      if (timeWait > 0 && !req.reuseAddr) return { ok: false, why: "TIME-WAIT" };
      return { ok: true, why: "ok" };
    }

    console.log(bindAllowed(ss, 9092, { reuseAddr: false, reusePort: false }));
    console.log(bindAllowed(ss, 9092, { reuseAddr: true, reusePort: false }));
    console.log(bindAllowed(ss, 9091, { reuseAddr: true, reusePort: false }));
    console.log(bindAllowed(ss, 9091, { reuseAddr: true, reusePort: true }));
  solutionNotes: |
    - `ss -tan` ustunlari bo'shliq bilan ajratilgan, shuning uchun `trim().split(/\s+/)` yetarli. Mahalliy manzil to'rtinchi ustun (indeks 3), port esa undagi oxirgi `:` dan keyin. IPv6 (`[::]:8443`) va `*:80` ham shu qoida bilan o'qiladi.
    - Faqat shu portga tegishli qatorlar sanaladi. `9090` portida ham LISTEN, ham TIME-WAIT bor, shuning uchun `reusePort` bor bo'lsa ham `reuseAddr` bo'lmasa bind to'silib qoladi.
    - Tartib muhim: ikkala to'siq bo'lsa `LISTEN` qaytariladi, chunki TIME-WAIT bayroq bilan hal bo'ladi, faol tinglovchi esa faqat SO_REUSEPORT bilan.
    - Bu haqiqiy Linux qoidalarining soddalashtirilgani: IP manzil bo'yicha farqlar (alohida interfeyslar), SO_REUSEADDR ning faol bo'lmagan socket'lar bilan o'zaro ta'siri va UID sharti hisobga olinmagan.
  checklist:
    - "Birinchi (sarlavha) qator o'tkazib yuboriladi"
    - "Port mahalliy manzilning oxirgi ':' dan keyingi qismidan olinadi (IPv6 va * uchun ham)"
    - "Boshqa portlarning yozuvlari hisobga olinmaydi"
    - "Ikkala to'siq bo'lsa LISTEN qaytariladi"
---

## Muammo

Servisni yangi versiyaga yangilayapsiz: eski process to'xtatilib, yangisi shu portda ishga tushadi. Ba'zan yangisi `Error: listen EADDRINUSE: address already in use :::3000` bilan yiqiladi, garchi eski process allaqachon yo'q. Boshqa kuni siz bir portda bir nechta process (masalan, har CPU yadrosiga bittadan) tinglamoqchi bo'lasiz va xuddi shu xatoni olasiz. Uchinchi holat: pod to'xtayotganda klientlar javobning oxiri o'rniga `ECONNRESET` oladi.

Uchalasi ham ilova kodining mantiqiy xatosi emas, ular socket parametrlari bilan boshqariladi. Parametr nima qilishini bilmasdan ularni "stack overflow'dan topilgan sozlama" sifatida qo'yish xavfli: `SO_REUSEADDR` har joyda bir xil ishlamaydi, `SO_LINGER` ma'lumotni jim yo'qotishi mumkin. Bu darsda har birini aniq Linux xatti-harakati bilan ko'ramiz.

## Asosiy g'oya

Socket parametri `setsockopt()` bilan o'rnatiladigan bayroq yoki qiymat. Uchtasi bu darsda: `SO_REUSEADDR` va `SO_REUSEPORT` `bind()` qoidalarini o'zgartiradi, `SO_LINGER` `close()` xatti-harakatini o'zgartiradi.

### SO_REUSEADDR: TIME_WAIT bilan bind

TCP ulanishini birinchi yopgan tomon TIME_WAIT holatida turadi (41-darsda batafsil; RFC 9293 3.6.1 bu vaqtni 2xMSL deb belgilaydi, MSL 2 daqiqa deb olingan, Linux'da 60 soniya). TIME_WAIT socket'i o'zining mahalliy manzili va portini ushlab turadi. Server ulanishni birinchi yopgan bo'lsa, TIME_WAIT server portida qoladi va yangi `bind()` shu portni band deb topadi.

`SO_REUSEADDR` bu tekshiruvni yumshatadi. socket(7) bo'yicha AF_INET uchun bind faol tinglovchi socket bo'lmasa o'tadi. Muhim Linux tafsiloti: port qayta ishlatilishi uchun parametr oldingi dastur ham, yangisi ham o'rnatgan bo'lishi kerak. Ba'zi tizimlarda (FreeBSD) faqat keyingisi qo'ysa yetadi. Tinglovchi serverlar odatda parametrni doim qo'yadi, shuning uchun farq ko'rinmaydi. Node.js hujjati barcha `net.Socket`'lar `SO_REUSEADDR` bilan ochilishini aytadi, shuning uchun Node server TIME_WAIT sababli yiqilmaydi (laboratoriyada tekshirildi).

`SO_REUSEADDR` ikki tinglovchini bir portga qo'ymaydi: faol LISTEN socket mavjud bo'lsa, bind baribir EADDRINUSE beradi.

### SO_REUSEPORT: bir portda ko'p tinglovchi

`SO_REUSEPORT` (Linux 3.9 dan) bir manzilga bir nechta socket'ni bind qilishga ruxsat beradi. Uni har socket'da, birinchisida ham, `bind()` dan oldin o'rnatish kerak. Port o'g'irlanishining oldini olish uchun barcha jarayonlar bir xil effective UID ostida ishlashi shart. TCP uchun maqsad: har ish ipi (yoki jarayon) o'z tinglovchi socket'iga ega bo'ladi, yadro kelgan ulanishlarni ular orasida taqsimlaydi. Bu bitta `accept()` ipi hammasini tarqatadigan yoki ko'p ip bitta socket'dan raqobatlashib `accept` qiladigan sxemadan yaxshiroq taqsimlash beradi.

Node.js'da: `server.listen({ port, reusePort: true })` (v22.12.0 dan, Linux 3.9+ da ishlaydi).

### SO_LINGER: close() qanday yopadi

`SO_LINGER` `struct linger { int l_onoff; int l_linger; }` oladi. socket(7) bo'yicha: yoqilganda `close()` navbatdagi ma'lumot muvaffaqiyatli yuborilguncha yoki timeout tugaguncha qaytmaydi. Yoqilmagan bo'lsa `close()` darhol qaytadi va yopish fonda bajariladi. Uchta rejim:

| `l_onoff` | `l_linger` | `close()` | Tarmoqda |
|---|---|---|---|
| 0 | - | darhol qaytadi | fonda: qolgan ma'lumot, keyin FIN |
| 1 | > 0 | blocking socket'da shuncha soniyagacha kutadi | ma'lumot yuborilsa FIN |
| 1 | 0 | darhol, abort | FIN o'rniga RST, yuborilmagan ma'lumot tashlanadi |

Uchinchi rejim kuchli: yopish tartibini FIN o'rniga RST ga almashtiradi. RST'ni qabul qilgan klient o'zining o'qilmagan buferini tashlashi mumkin, shuning uchun RFC 9112 9.6 serverlar bosqichma-bosqich yopishini (avval yozishni yopish, keyin klient yopishini kutish) tavsiya qiladi.

## Chuqurroq: Linux'da nima aniq ko'rinadi

### TIME_WAIT egasi va reuse bayrog'i

Laboratoriyada ko'rinishicha, Linux TIME_WAIT yozuvida ulanish ochilgan socket'ning reuse bayrog'ini saqlaydi. Shu sababli birinchi dastur `SO_REUSEADDR` qo'ymagan bo'lsa, ikkinchisi qo'ysa ham bind baribir EADDRINUSE beradi (laboratoriyada ko'ramiz). Bu "bu parametrni faqat yangi dasturga qo'yaman" degan tuzatishni bekor qiladi.

### Taqsimlash va yo'qotish

`SO_REUSEPORT` guruhida ulanishni tanlash ulanishning manzil va port kombinatsiyasidan hisoblangan hash bilan bo'ladi, listener yuklanishiga qarab emas. Natija statistik jihatdan tekis, lekin aniq teng emas va bir listener sekin bo'lsa ham unga baravar ulanish tushadi. socket(7) guruh uchun BPF dasturi bilan taqsimlashni o'zgartirishga ruxsat beradi, lekin oddiy holatda hash ishlaydi. Listener yopilganda guruh o'zgaradi, shuning uchun deploy paytida taqsimot bir lahza o'zgaradi.

### SO_LINGER va TIME_WAIT

RFC 9293 3.5.2 reset yuborgan tomon TIME-WAIT'ga o'tishi kerakligini aytadi (katta serverlarni yengillashtirish uchun). Linux'da o'lchov boshqacha chiqdi: `SO_LINGER` (1, 0) bilan close qilgan tomonda TIME_WAIT qolmadi. Bu `SO_LINGER (1, 0)` ni TIME_WAIT'ni "yo'q qilish" vositasi sifatida mashhur qilgan, lekin narxi katta: ma'lumot yo'qolishi va peer'da xato. Node.js'da to'g'ridan-to'g'ri `setLinger` yo'q, ekvivalent `socket.resetAndDestroy()`: u RST yuboradi (v16.17 dan).

`l_linger > 0` bilan blocking socket'da `close()` bloklanadi. Ko'p ipli serverda har yopilishda soniyalab bloklanish ip'larni to'ldirib yuborishi mumkin, shuning uchun bu rejim kamdan-kam to'g'ri tanlov.

## Misol: laboratoriya

### TIME_WAIT va SO_REUSEADDR

Serverlar ulanishni birinchi yopadi, keyin xuddi shu portga qayta bind qiladi. Birinchi port'da `SO_REUSEADDR` yo'q, ikkinchisida ikkala marta ham bor (`l61` nomli lokal namespace):

```python
def listener(port, reuse):
    s = socket.socket()
    if reuse: s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind(("127.0.0.1", port)); s.listen()
    return s
# serve_one_client: ulanish, a.sendall(b"hi"); a.close()  (server birinchi yopadi)
```

```bash
ip netns exec l61 python3 l061-a.py
```

```text
port 9061, SO_REUSEADDR=False: qayta bind EADDRINUSE
port 9062, SO_REUSEADDR=True: qayta bind OK
Recv-Q Send-Q Local Address:Port Peer Address:Port Process
0      0          127.0.0.1:9062    127.0.0.1:45820
0      0          127.0.0.1:9061    127.0.0.1:47386
REUSEADDR + REUSEADDR, ikkala LISTEN: EADDRINUSE
SO_REUSEPORT: ikkita LISTEN :9064 OK
```

Birinchi qatordagi xato aynan 9061 portida TIME-WAIT yozuvi (ikkinchi ss qatori) borligi uchun. Ikkinchi port'da yozuv bor (birinchi ss qatori), lekin ikkala tomon ham `SO_REUSEADDR` qo'ygani uchun bind o'tdi. Ikkita faol listener esa faqat `SO_REUSEADDR` bilan mumkin emas, `SO_REUSEPORT` bilan mumkin. Node.js'da bir xil tajriba (server ulanishni `end()` qiladi, keyin qayta `listen`) `Node: TIME_WAIT bor, qayta listen OK` chiqardi: Node `SO_REUSEADDR` ni o'zi qo'yadi.

### SO_REUSEPORT taqsimoti

Bitta Node jarayoni uchta server yaratadi, hammasi `reusePort: true`. Mijoz 300 ta ketma-ket ulanish ochadi:

```ts
for (let i = 0; i < 3; i++) {
  net.createServer((c) => { counts[i]++; c.end(); })
     .listen({ port: 9066, host: "127.0.0.1", reusePort: true });
}
```

```text
listener'lar: 104 / 106 / 90  jami: 300
reusePort'siz ikkinchi listen: EADDRINUSE
```

Har ulanish o'z hash'i bilan tanlangani uchun taqsimot teng emas. Boshqa ishga tushirishda boshqa sonlar chiqadi (mijoz manba portlari boshqa bo'ladi). `reusePort` yo'q bo'lsa Node ikkinchi `listen` da `EADDRINUSE` beradi.

### SO_LINGER (1, 0): RST

Server 5000 bayt yozib ulanishni yopadi. Birinchi marta oddiy `close()`, ikkinchi marta `SO_LINGER` (1, 0) bilan. Faqat FIN va RST paketlari ushlangan:

```bash
tcpdump -i lo -nn -l 'tcp[tcpflags] & (tcp-fin|tcp-rst) != 0'
```

```text
== normal
klient: EOF, o'qildi 5000
IP 127.0.0.1.9080 > 127.0.0.1.52658: Flags [F.]
IP 127.0.0.1.52658 > 127.0.0.1.9080: Flags [F.]
TIME_WAIT: 1
== linger0
klient: ConnectionResetError | o'qildi 5000
IP 127.0.0.1.9080 > 127.0.0.1.52664: Flags [R.]
TIME_WAIT: 0
```

Oddiy yopishda ikkala tomon FIN almashadi, klient EOF oladi, server tomonda bitta TIME_WAIT qoladi. `SO_LINGER` (1, 0) da faqat bitta `R.` paketi ketadi, klientning `recv` i `ConnectionResetError` bilan tugaydi va TIME_WAIT yo'q. Klient 5000 baytni o'qiy oldi, chunki ular RST'dan oldin yetib kelgan edi. Ma'lumot yuborishda hali qolgan bo'lsa, RST uni tashlaydi.

`l_linger > 0` holatini ham o'lchadik: klient o'qimaydi, server bufer to'lguncha yozadi, keyin `SO_LINGER` (1, 2) bilan `close()` qiladi. `close()` 2.03 s bloklandi, qaytgandan keyin `ss -tano state fin-wait-1` shuni ko'rsatdi:

```text
Recv-Q Send-Q  Local Address:Port Peer Address:Port Process
0      3834369     127.0.0.1:9073    127.0.0.1:43026 timer:(persist,1.204ms,0)
```

Timeout tugagach socket orphan bo'lib FIN-WAIT-1 holatida qoldi, 3.8 MB ma'lumot hali Send-Q'da. Ya'ni bu Linux'da timeout ma'lumotni bekor qilmadi, shunchaki `close()` ni bo'shatdi. Bu faqat shu kernel'dagi o'lchov, kafolat emas.

### Modelda: kim birinchi yopsa, TIME-WAIT o'shaning ustida

Simulyatorda server yoki klient birinchi yopadi, ikkinchisi `CLOSE-WAIT` da yopadi. TIME-WAIT modelda 5 soniya:

```net run
// Kim birinchi yopsa, TIME-WAIT o'sha tomonda qoladi. Server 80-portda tinglaydi (modelda TIME-WAIT 5 s).
function run(first: "server" | "client") {
  const sim = new net.Sim({ seed: 1 });
  const cl = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const sv = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  const sw = sim.switch("sw");
  sim.connect(cl, sw, { delay: 1 });
  sim.connect(sv, sw, { delay: 1 });
  const opts = { timeWait: 5000 };
  sv.tcp.listen(80, (c) => {
    if (first === "server") c.end();
    else c.on("state", (s) => { if (s === "CLOSE-WAIT") c.end(); });
  }, opts);
  const c = cl.tcp.connect("10.0.0.3", 80, opts);
  c.on("state", (s) => {
    if (s === "ESTABLISHED" && first === "client") c.end();
    if (s === "CLOSE-WAIT") c.end();
  });
  sim.run({ until: 1000 });
  const st = (h: any) => [...h.tcp.conns.values()].map((x: any) => x.state).join(",") || "-";
  return { "birinchi yopgan": first, "klient holati": st(cl), "server holati": st(sv) };
}
net.table([run("server"), run("client")]);
```

```text
 birinchi yopgan | klient holati | server holati
-----------------+---------------+---------------
 server          | -             | TIME-WAIT
 client          | TIME-WAIT     | -
```

Server birinchi yopsa, 80-port server tomonida TIME-WAIT yozuvi qoladi: aynan shu yozuv qayta ishga tushgan serverning `bind()`'ini to'sib qo'yadigan edi. Klient birinchi yopsa, TIME-WAIT klientda qoladi va u ephemeral port'ni ushlaydi (62-dars).

Endi yopish usulining o'zi: server 100 000 bayt yozadi va darhol yopadi, birinchi marta `end()` (FIN), ikkinchi marta `reset()` (RST, `SO_LINGER` (1, 0) ga o'xshash). 10 Mbit/s link, ikkala tomon 5 ms:

```net run
// Server 100 KB yozadi va darhol yopadi: end() (FIN) yoki reset() (RST, SO_LINGER l_linger=0 kabi).
function run(how: "end" | "reset") {
  const sim = new net.Sim({ seed: 1 });
  const cl = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const sv = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  const sw = sim.switch("sw");
  sim.connect(cl, sw, { delay: 5, bandwidth: 10e6 });
  sim.connect(sv, sw, { delay: 5, bandwidth: 10e6 });
  let serverConn: any;
  sv.tcp.listen(80, (c) => {
    serverConn = c;
    c.write(100_000);
    if (how === "end") c.end(); else sim.after(20, () => c.reset());
  });
  const c = cl.tcp.connect("10.0.0.3", 80);
  let got = 0;
  c.on("data", (n) => (got += n));
  c.on("state", (s) => { if (s === "CLOSE-WAIT") c.end(); });
  sim.run({ until: 3000 });
  const tw = [...sv.tcp.conns.values()].filter((x: any) => x.state === "TIME-WAIT").length;
  return { yopish: how, klient_oldi: got, klient_xato: c.error ?? "-", "server TIME-WAIT soni": tw, "server holati": serverConn.state };
}
net.table([run("end"), run("reset")]);
```

```text
 yopish | klient_oldi | klient_xato | server TIME-WAIT soni | server holati
--------+-------------+-------------+-----------------------+---------------
 end    | 100000      | -           | 1                     | TIME-WAIT
 reset  | 14600       | ECONNRESET  | 0                     | CLOSED
```

`end()` bilan klient hamma 100 000 baytni oldi, server esa TIME-WAIT'da. `reset()` 20 ms'dan keyin (hali yuborilmagan ma'lumot bor paytda) uzdi: klient atigi 14 600 bayt oldi (10 segment, boshlang'ich cwnd), `ECONNRESET` oldi, server darhol `CLOSED` va TIME-WAIT yo'q. Bu real Linux'ning o'lchovi emas, model; lekin mexanizm xuddi shu: RST yuborilmagan va yo'ldagi ma'lumotdan ustun.

### Mashq: bind to'siqlarini ss'dan topish

`ss -tan` chiqishida nima bind'ni to'sishini aniqlaysiz. Qoidalar mashq shartida.

```net run
type Req = { reuseAddr: boolean; reusePort: boolean };

const ss = `State     Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN    0      128        127.0.0.1:9091      0.0.0.0:*
LISTEN    0      128        127.0.0.1:9090      0.0.0.0:*
TIME-WAIT 0      0          127.0.0.1:9090    127.0.0.1:34648
TIME-WAIT 0      0          127.0.0.1:9092    127.0.0.1:33488`;

function bindAllowed(ss: string, port: number, req: Req): { ok: boolean; why: string } {
  // TODO: ss qatorlarini ajrating, shu portdagi holatlarni toping
  return { ok: true, why: "ok" };
}

console.log(bindAllowed(ss, 9092, { reuseAddr: false, reusePort: false }));
console.log(bindAllowed(ss, 9092, { reuseAddr: true, reusePort: false }));
console.log(bindAllowed(ss, 9091, { reuseAddr: true, reusePort: false }));
console.log(bindAllowed(ss, 9091, { reuseAddr: true, reusePort: true }));
```

```net test
const ss2 = `State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN 0      4096               *:80              *:*
LISTEN 0      4096            [::]:8443         [::]:*
ESTAB  0      0         10.0.0.5:80      10.0.0.9:51002
TIME-WAIT 0   0         10.0.0.5:8443    10.0.0.9:51010`;
check("TIME-WAIT bor, SO_REUSEADDR yo'q: to'siq", () => { const r = bindAllowed(ss, 9092, { reuseAddr: false, reusePort: false }); return !r.ok && r.why === "TIME-WAIT"; });
check("TIME-WAIT bor, SO_REUSEADDR bor: o'tadi", () => bindAllowed(ss, 9092, { reuseAddr: true, reusePort: false }).ok);
check("LISTEN bor, SO_REUSEPORT yo'q: to'siq", () => { const r = bindAllowed(ss, 9091, { reuseAddr: true, reusePort: false }); return !r.ok && r.why === "LISTEN"; });
check("LISTEN bor, SO_REUSEPORT bor: o'tadi", () => bindAllowed(ss, 9091, { reuseAddr: false, reusePort: true }).ok);
check("*:80 va [::]:8443 portlari to'g'ri o'qiladi", () => !bindAllowed(ss2, 80, { reuseAddr: true, reusePort: false }).ok && !bindAllowed(ss2, 8443, { reuseAddr: false, reusePort: true }).ok && bindAllowed(ss2, 8443, { reuseAddr: true, reusePort: true }).ok);
check("ESTAB va boshqa portlar to'siq emas", () => bindAllowed(ss2, 51002, { reuseAddr: false, reusePort: false }).ok);
```

## Qachon qo'llamaslik kerak

**`SO_REUSEADDR` ni "TIME_WAIT dan qutulish" deb tushunmang.** U faqat `bind()` qoidasini yumshatadi, TIME_WAIT yozuvlari baribir turadi. Ephemeral port tugashi uchun u foyda bermaydi (62-dars), chunki u faol ulanish ochayotgan klientning port tanlashiga tegmaydi.

**`SO_LINGER` (1, 0) ni TIME_WAIT'ni yo'qotish uchun ishlatmang.** Yuborilmagan ma'lumot tashlanadi, peer RST oladi va ba'zan o'qilmagan javobini yo'qotadi. Kerak joyi: noto'g'ri harakat qilayotgan peer'ni darhol uzish (abuse), yoki sinov muhitida. HTTP serverlar uchun to'g'ri yo'l: yozishni tugatib FIN yuborish va klient yopishini (yoki qisqa timeout) kutish.

**`SO_REUSEPORT` yuklama balansirovkasi emas.** Yadro hash bo'yicha tanlaydi, listener bandligiga qaramaydi. Bitta listener sekin bo'lsa, unga tushgan ulanishlar kutib qoladi. Ulanishlar uzoq yashasa (WebSocket, HTTP/2) taqsimot boshida bir marta hal bo'ladi va keyin qayta tekislanmaydi.

**`SO_REUSEPORT` xavfsiz deploy kafolatini bermaydi.** Eski va yangi process bir portda tinglasa, yangi ulanishlar ikkalasiga tushadi, lekin eski process yopilayotgan paytda uning accept navbatidagi ulanishlar bilan nima bo'lishi sinovdan o'tkazilishi kerak. Bu darsda biz buni o'lchamadik: o'z muhitingizda sinab ko'ring.

**Parametrni bind'dan keyin qo'ymang.** `SO_REUSEADDR` va `SO_REUSEPORT` `bind()` dan oldin o'rnatilishi kerak. Node'da `listen({ reusePort })` shuni o'zi qiladi.

## Production'da

- **EADDRINUSE chiqsa.** `ss -tanp 'sport = :3000'` bilan port kimda ekanini ko'ring: `LISTEN` (boshqa process), `TIME-WAIT` (reuse bayrog'i kerak), yoki `ESTAB`. Node'da bu xato odatda boshqa process yoki eski instansiya.
- **TIME_WAIT sonini kuzating.** `ss -tan state time-wait | wc -l` (sarlavha qatorini hisobga oling) yoki `ss -s`. Serverda ko'p bo'lsa, server ulanishlarni birinchi yopayapti (keep-alive'siz HTTP).
- **RST'larni sanang.** `nstat -az TcpExtTCPAbortOnData TcpExtTCPAbortOnClose` kabi hisoblagichlar yoki `tcpdump 'tcp[tcpflags] & tcp-rst != 0'`: serveringiz yoki oradagi qurilma ulanishlarni abort qilyaptimi? Klientlarda `ECONNRESET` o'sishi shu bilan bog'lanadi.
- **Graceful shutdown.** SIGTERM'da `server.close()` (yangi ulanishlarni to'xtatadi), faol so'rovlarni tugatish, keyin ulanishlarni `end()` bilan yopish. `resetAndDestroy` yoki `SO_LINGER` (1, 0) faqat timeout'dan keyin oxirgi chora.
- **Ko'p yadroli Node.** `cluster` bir tinglovchi socket'ni ishchilarga beradi; `reusePort` har jarayon o'z socket'ini ochishiga imkon beradi. Ikkalasini ham o'lchab ko'ring: taqsimot (`ss -ltn`, har process'ning ulanish soni) tengligini tekshiring.

## Xulosa

- `SO_REUSEADDR`: TIME_WAIT'li portga `bind()` ruxsat beradi (Linux'da eski va yangi socket'ning ikkalasida ham bo'lishi kerak). Faol LISTEN bilan to'qnashuvni hal qilmaydi. Node.js uni default qo'yadi.
- `SO_REUSEPORT` (Linux 3.9+): bir portda bir nechta tinglovchi, bir xil effective UID, yadro ulanishlarni hash bo'yicha taqsimlaydi (teng emas, yuklanishni hisobga olmaydi). Node: `listen({ reusePort: true })`.
- `SO_LINGER` (1, 0): `close()` RST yuboradi, yuborilmagan ma'lumotni tashlaydi, peer'da `ECONNRESET`, Linux o'lchovida TIME_WAIT qolmaydi. Node ekvivalenti `socket.resetAndDestroy()`.
- `l_linger > 0` blocking `close()`'ni bloklaydi; timeout tugasa ham ma'lumot fonda yuborilishi mumkin: kafolat sifatida ishonmang.
- TIME_WAIT birinchi yopgan tomonda qoladi: kim yopishini loyihalash socket parametrlaridan muhimroq.
