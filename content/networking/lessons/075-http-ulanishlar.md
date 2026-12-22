---
n: 75
slug: http-ulanishlar
title: "Ulanishlarni boshqarish: keep-alive, pipelining, ulanishlar soni"
summary: "HTTP/1.1 da ulanish nega qayta ishlatiladi va bu qancha vaqt tejaydi: handshake narxi, Connection: close va Keep-Alive ishorasi, server idle timeout'i bilan klient reuse'i orasidagi poyga. Pipelining nega ishlamadi (javoblar tartibi va head-of-line blocking), nega brauzerlar va klientlar bir nechta parallel ulanish ochadi va pool hajmini Little qonuni bilan qanday hisoblash. Real tcpdump, curl, Node.js o'lchovlari va simulyatorda ulanish narxi. Mashq: pool'da so'rovlar tugash vaqtini hisoblash."
duration: 55
sources:
  - id: rfc9112
    note: "9.3 (ulanish default'da saqlanadi, close opsiyasi), 9.3.1 (qayta urinish), 9.3.2 (pipelining qoidalari), 9.4 (parallel ulanishlar soni), 9.6 (tear-down, TCP reset muammosi), C.2.2 (Keep-Alive header muammolari)"
  - id: rfc9110
    note: "Connection header'i (hop-by-hop), idempotent metodlar va qayta yuborish ruxsati"
  - id: node-http
    note: "http.Agent (keepAlive, maxSockets, maxFreeSockets, scheduling, agentKeepAliveTimeoutBuffer), http.globalAgent, server.keepAliveTimeout va keepAliveTimeoutBuffer, server.maxRequestsPerSocket"
quiz:
  - q: "Klient `GET /a` ni yangi ulanishda yubordi, javobdan keyin ulanishni yopdi, keyin `GET /b` ni yana yangi ulanishda yubordi. RTT 50 ms, TLS yo'q. Ulanishni qayta ishlatmaslik har so'rovga qancha qo'shadi va nega?"
    options:
      - "Hech narsa: TCP handshake so'rov bilan parallel bajariladi va kutish qo'shmaydi"
      - "Taxminan 1 soniya: har yangi ulanish SYN qayta yuborish taymerini kutib o'tadi"
      - "Faqat serverda CPU vaqti: tarmoq kechikishi yangi ulanishda o'zgarmay qoladi"
      - "Taxminan 50 ms: so'rov yuborishdan oldin handshake'ga yana bir to'liq RTT ketadi"
    answer: 3
    explain: "Handshake mijoz uchun 1 RTT: SYN ketadi, SYN-ACK qaytadi, shundan keyin so'rovni yuborish mumkin. Reuse qilinsa so'rov darhol ketadi. Darsdagi simulyatorda har so'rov 100.5 ms, bitta ulanishda 50.5 ms oldi. TLS bo'lsa har yangi ulanishga yana kamida bir RTT qo'shiladi."
  - q: "Server `Keep-Alive: timeout=5` yuboradi, lekin klientning birinchi so'rovi 5 soniyadan keyin 'ECONNRESET' bilan tugaydi, qayta urinishda esa ishlaydi. Nima bo'ldi?"
    options:
      - "Klientning birinchi so'rovi noto'g'ri formatda edi, server uni RST bilan rad etdi"
      - "Server 5 soniyadan keyin DNS'ni qayta tekshirib, eski manzildagi ulanishni uzdi"
      - "Server idle ulanishni yopayotgan paytda klient unga so'rov yuborgan: reuse poygasi"
      - "`timeout=5` dan keyin server klientning barcha yangi so'rovlarini vaqtincha rad etadi"
    answer: 2
    explain: "Klient ulanishni idle deb hisoblab qayta ishlatdi, server esa shu paytda uni yopmoqda edi. Server tarafida yopilgan ulanishga kelgan ma'lumotga TCP RST javob qaytaradi. Darsdagi tcpdump'da aynan shu tartib: FIN, so'rov, RST. Davo: klient idle timeout'ini server'nikidan qisqa qilish va idempotent so'rovni qayta yuborish."
  - q: "Server pipelining qo'llaydi. Klient bitta ulanishda `/slow` (300 ms) va `/fast` (1 ms) ni ketma-ket, javob kutmasdan yubordi. `/fast` javobi qachon keladi?"
    options:
      - "Taxminan 1 ms da: server `/fast` ni tezroq tugatib, javobini darhol yuboradi"
      - "Kelmaydi: server javob berilmagan ulanishdagi ikkinchi so'rovni tashlab yuboradi"
      - "`/slow` javobidan keyin: HTTP/1.1 javoblari so'rov tartibida qaytishi shart"
      - "Darhol, `/slow` baytlari orasida aralashib keladi va klient ularni o'zi ajratadi"
    answer: 2
    explain: "RFC 9112 9.3.2: server pipelined so'rovlarni parallel qayta ishlashi mumkin, lekin javoblarni so'rovlar tartibida yuborishi shart. Darsdagi o'lchovda ikkala javob ham 305 ms da keldi. Bu head-of-line blocking va pipelining ishlamay qolishining sabablaridan biri."
  - q: "Servis 400 RPS qabul qiladi, har so'rov o'rtacha 80 ms davom etadi. Backend'ga HTTP/1.1 ulanish pool'ining kamida qancha ulanishi bir vaqtda band bo'ladi?"
    options:
      - "400 * 0.08 = 32 ta: so'rov tezligi va davomiyligi ko'paytmasi"
      - "400 ta: har soniyadagi so'rovga bittadan ulanish"
      - "80 ta: so'rovning millisekunddagi davomiyligiga teng"
      - "1 ta: keep-alive bilan bitta ulanish hammasiga yetadi"
    answer: 0
    explain: "Little qonuni: L = lambda * W. Har HTTP/1.1 ulanishda bir vaqtda faqat bitta so'rov bajariladi (pipelining amalda yo'q), shuning uchun parallel so'rovlar soni = band ulanishlar soni. 32 - o'rtacha, tebranishlar va sekin so'rovlar uchun zaxira kerak, lekin 1 ta ulanish 12.5 RPS dan oshmaydi."
  - q: "Klient `Connection: close` yubordi va javob keldi. RFC 9112 bo'yicha bundan keyin nima qilinadi?"
    options:
      - "Klient javobni o'qigach, shu ulanishda keyingi so'rovni bemalol yuborishi mumkin"
      - "Server javobdan keyin yopadi; klient bu ulanishda boshqa so'rov yubora olmaydi"
      - "Ulanish server idle timeout'i tugaguncha ochiq qoladi va qayta ishlatiladi"
      - "Yopishni faqat server bajaradi, klient ulanishni hech qachon yopmasligi shart"
    answer: 1
    explain: "close opsiyasi 'bu oxirgi so'rov' degani: klient undan keyin so'rov yubormaydi, server javobni yuborib yopishni boshlaydi. Server odatda avval yozishni yopadi (half-close) va klient yopishini kutadi, aks holda RST oxirgi javobni yo'qotishi mumkin. Darsdagi curl chiqishida javobda ham Connection: close ko'rinadi."
  - q: "Node.js klienti `http.Agent({ keepAlive: true })` bilan ishlaydi, server esa `Keep-Alive: timeout=1` yuboradi. 200 ketma-ket so'rovdan keyin serverda qancha TCP ulanish ochilgani kuzatildi: 200. Nega?"
    options:
      - "Server `timeout=1` yuborib, har javobdan keyin ulanishni darhol yopadi"
      - "Agent timeout'dan 1000 ms bufer ayiradi: qiymat 0, demak reuse bo'lmaydi"
      - "`keepAlive: true` faqat HTTPS'da ishlaydi, HTTP'da har so'rov yangi ulanish"
      - "`maxSockets` cheksiz bo'lgani uchun har so'rovga alohida ulanish ochiladi"
    answer: 1
    explain: "Node.js agent serverning Keep-Alive timeout ishorasidan buferni (agentKeepAliveTimeoutBuffer, default 1000 ms) ayirib, ulanishni shu muddatgacha saqlaydi. timeout=1 da qiymat nolga tushadi. Darsdagi tajribada timeout=5 bo'lganda 200 so'rov bitta ulanishda o'tdi. Boshqa variantlar kuzatuvga mos kelmaydi: ketma-ket so'rovlarda maxSockets rol o'ynamaydi."
  - q: "Backend bir host'ga 500 ta parallel ulanish ochmoqchi, chunki 'ko'proq ulanish tezroq'. RFC 9112 va amaliyot nima deydi?"
    options:
      - "Standart bir host'ga 6 ta ulanishni majburiy chegara qiladi, ortig'i protokol xatosi"
      - "Ko'proq ulanish har doim tezroq ishlaydi, shuning uchun cheklash tavsiya etilmaydi"
      - "Chegara yo'q va narxi ham yo'q: bo'sh ulanishlar server resursini deyarli sarflamaydi"
      - "Aniq son berilmagan, lekin klient konservativ bo'lgani ma'qul: server abuse deb rad etishi mumkin"
    answer: 3
    explain: "RFC 9112 9.4 aniq raqam bermaydi: eski ikki-ulanish chegarasi amalda yaroqsiz bo'lgan. Ko'p ulanish head-of-line blocking'ni kamaytiradi, lekin handshake'lar, server xotirasi, TIME_WAIT va congestion narxi bor. Pool hajmini o'lchov va Little qonuni bilan tanlang."
task:
  title: "Ulanishlar pool'ida tugash vaqti"
  lang: ts
  prompt: |
    `makespan(services, k, rtt, warm)` funksiyasini yozing: HTTP/1.1 klient `k` ta parallel ulanish pool'i bilan `services.length` ta so'rovni qancha vaqtda tugatishini (oxirgi javob kelgan vaqt, ms) hisoblasin.

    Model:

    - Har ulanishda bir vaqtda bitta so'rov bajariladi (pipelining yo'q); har so'rov ulanishda `rtt + service` ms oladi (`rtt` - bir aylanish, `service` - serverda ishlov vaqti).
    - Ulanish yangi bo'lsa (`warm = false`), birinchi so'rovdan oldin handshake uchun `rtt` ms ketadi. Pool'dagi `k` ta ulanish bir vaqtda ochiladi. `warm = true` bo'lsa ulanishlar tayyor.
    - So'rovlar `services` tartibida beriladi; har keyingi so'rov birinchi bo'shagan ulanishga tushadi (bo'shagan vaqti eng kichik ulanish).
    - Faqat `Math.min(k, services.length)` ta ulanish ishlatiladi. Natija - oxirgi so'rov tugagan vaqt.
  starter: |
    function makespan(services: number[], k: number, rtt: number, warm: boolean): number {
      // TODO: har ulanishning bo'shash vaqtini kuzating; so'rovni birinchi bo'shagan ulanishga bering.
      return 0;
    }

    console.log(makespan([100, 100, 100, 100, 100, 100], 1, 50, false));
    console.log(makespan([100, 100, 100, 100, 100, 100], 3, 50, false));
    console.log(makespan([300, 20, 20, 20, 20, 20], 2, 50, true));
  solution: |
    function makespan(services: number[], k: number, rtt: number, warm: boolean): number {
      const n = Math.min(k, services.length);
      if (n === 0) return 0;
      const free: number[] = new Array(n).fill(warm ? 0 : rtt);
      let last = 0;
      for (const s of services) {
        let j = 0;
        for (let i = 1; i < n; i++) if (free[i] < free[j]) j = i;
        free[j] += rtt + s;
        last = Math.max(last, free[j]);
      }
      return last;
    }

    console.log(makespan([100, 100, 100, 100, 100, 100], 1, 50, false));
    console.log(makespan([100, 100, 100, 100, 100, 100], 3, 50, false));
    console.log(makespan([300, 20, 20, 20, 20, 20], 2, 50, true));
  solutionNotes: |
    - Har ulanish uchun bitta son saqlaymiz: u qachon bo'shashi. Yangi ulanishda boshlang'ich qiymat `rtt` (handshake), tayyor ulanishda 0.
    - So'rovni eng erta bo'shaydigan ulanishga beramiz va uning vaqtiga `rtt + service` qo'shamiz. Bu greedy qoida bitta serverli navbatlarda ishlaydi, chunki so'rovlar tartibi o'zgarmaydi.
    - Natija barcha ulanishlar bo'yicha maksimum vaqt: oxirgi javob kelgan payt.
    - Tekshiring: bitta ulanish va 6 so'rov 50 + 6 * 150 = 950 ms, uch ulanish 50 + 2 * 150 = 350 ms. Ulanishlar soni so'rovlar sonidan oshsa ortiqcha ulanishlar ishlatilmaydi.
  checklist:
    - "Yangi ulanish handshake uchun rtt qo'shadi, warm ulanish qo'shmaydi"
    - "So'rov birinchi bo'shagan ulanishga tushadi"
    - "Har so'rov rtt + service oladi"
    - "k so'rovlar sonidan katta bo'lsa ham to'g'ri ishlaydi"
---

## Muammo

Backend servisingiz ichki API'ga sekundiga yuzlab `GET` yuboradi. Dashboard'da p50 kechikish 12 ms, lekin p99 400 ms; `tcpdump` har so'rovga yangi `SYN` ko'rsatadi. Boshqa servisda esa vaqti-vaqti bilan kutubxona `ECONNRESET` yoki `socket hang up` beradi, qayta urinishda hammasi ishlaydi: so'rov tasodifan "o'lik" ulanishga tushgan. Uchinchisida bitta sekin hisobot so'rovi ortidan boshqa mayda so'rovlar ham sekinlashadi.

Uchala holat HTTP/1.1 da ulanishni boshqarishdan kelib chiqadi: ulanish qimmat, uni qayta ishlatish kerak, qayta ishlatganda esa ikki tomon uning yaroqliligi haqida kelishmasligi mumkin, va bitta ulanishda bir vaqtda bitta so'rov bajariladi. Bu darsda ulanish narxini o'lchaymiz, `Connection` va idle timeout'ning ishlashini real `tcpdump` va `curl` bilan ko'ramiz, pipelining nega yo'qolganini tushunamiz va pool hajmini hisoblaymiz. TCP'ni yopish (41-dars), keepalive probe (47-dars), Node.js `Agent` ichki tuzilishi va `ECONNRESET` (60-dars), ephemeral port'larning tugashi (62-dars) boshqa darslarda.

## Asosiy g'oya

### Ulanishni qayta ishlatish narxi

Yangi HTTP ulanish uchun klient avval TCP handshake o'tkazadi (40-dars): `SYN` ketadi, `SYN-ACK` qaytadi, shundan keyingina so'rovni yuborish mumkin. Bu mijoz uchun to'liq bir RTT. HTTPS bo'lsa TLS handshake yana kamida bir RTT qo'shadi (86-dars). Ulanishni yopmay, undan keyingi so'rovlar uchun qayta ishlatsak, bu narx faqat bir marta to'lanadi. Qo'shimcha yutuq: TCP congestion window (49-50 darslar) birinchi so'rovlarda o'sadi va keyingi so'rovlar kengaygan oynadan foyda ko'radi.

HTTP/1.0 da har so'rov yangi ulanish edi. RFC 9112 9.3 HTTP/1.1 da aksincha: ulanish **default'da saqlanadi** (persistent). Qaror ikki narsaga bog'liq: oxirgi xabarning versiyasi va `Connection` header'i. `close` opsiyasi bo'lsa ulanish shu javobdan keyin yopiladi; aks holda HTTP/1.1 da saqlanadi. Saqlanishi uchun har xabarning uzunligi o'z-o'zidan aniqlanishi kerak (74-dars): ulanish yopilishi bilan tugaydigan javobdan keyin ulanishni qayta ishlatib bo'lmaydi. Server so'rovning body'sini to'liq o'qishi yoki javobdan keyin ulanishni yopishi shart, aks holda qolgan baytlar keyingi so'rov deb o'qiladi.

### Connection: close va Keep-Alive ishorasi

Ulanishni yopishni ko'zlagan tomon `Connection: close` yuboradi. Klient yuborsa, bu oxirgi so'rov: undan keyin so'rov yubormaydi va javobni o'qib, ulanishni yopadi. Server yuborsa, javobdan keyin ulanishni yopadi. Server yopishni darhol emas, bosqichma-bosqich qiladi: avval yozishni yopadi (half-close), klient yopishini kutadi. Aks holda klient yuborib ulgurgan keyingi so'rovga TCP `RST` qaytadi va u klientning hali o'qilmagan oxirgi javobini o'chirib yuborishi mumkin (RFC 9112 9.6).

`Keep-Alive: timeout=5` header'i RFC 9112 da emas (HTTP/1.0 davridagi `Keep-Alive` mexanizmi muammolari C.2.2 da tilga olingan), lekin Node.js kabi serverlar uni ishora sifatida yuboradi: "bu ulanishni 5 soniya idle qolganda yopaman". Klient bu ishoraga ishonishi shart emas, shuning uchun u faqat maslahat.

### Pipelining va nega u amalda yo'qoldi

Klient javobni kutmasdan bir nechta so'rovni ketma-ket yuborishi mumkin (pipelining, RFC 9112 9.3.2). Server ularni parallel ishlashi mumkin (faqat safe metodlarda), lekin javoblarni so'rovlar tartibida yuborishi **shart**. Shuning uchun birinchi so'rov sekin bo'lsa, undan keyingilar tayyor bo'lsa ham kutadi: bu head-of-line blocking (48-dars). Boshqa muammolar: noidempotent so'rovdan keyin pipeline qilmaslik talabi, ulanish uzilganda qaysi so'rovlar bajarilganini bilmaslik va ba'zi proxy'larning noto'g'ri ishlashi. Natijada brauzerlar pipelining'ni yoqmadi. Amalda uning o'rnini ikki yechim egalladi: bir nechta parallel ulanish (HTTP/1.1 da) va bitta ulanishda multiplexing (HTTP/2, 77-dars).

### Ulanishlar soni

Bir ulanishda bir vaqtda bitta so'rov bajarilgani uchun parallellik uchun ko'proq ulanish ochiladi. RFC 9112 9.4 aniq maksimum bermaydi: klient serverga bir vaqtda ochiq ulanishlarni cheklashi, konservativ bo'lishi kerak, chunki har ulanish server resursini yeydi, ko'p ulanish tirbandlikni oshiradi va server ortiqcha ulanishni abuse deb rad etishi mumkin. Pool hajmini Little qonuni bilan baholash mumkin: bir vaqtda band ulanishlar soni = so'rov tezligi * bir so'rov davomiyligi. 400 RPS va 80 ms: `400 * 0.08 = 32` ulanish.

## Chuqurroq: idle timeout poygasi va Node.js

Ulanish idle holatda ham har ikki tomonda xotira va file descriptor egallaydi, shuning uchun server uni bir muddatdan keyin yopadi (`server.keepAliveTimeout`). Klient ulanishni pool'da saqlaydi va keyingi so'rovda qayta ishlatadi. Agar server yopish qarorini qabul qilgan paytda klient shu ulanishga so'rov yuborsa, poyga paydo bo'ladi: server tarafida ulanish yopilgan, so'rov yetganda kernel `RST` qaytaradi, klient esa `ECONNRESET` yoki `socket hang up` ko'radi. Bu xato server yoki tarmoq nosozligi emas, ikki tomonning timeout'lari kelishmaganining belgisi.

Node.js bu poygani kamaytirish uchun ikki bufer ishlatadi. Server idle ulanishni `keepAliveTimeout` ga qo'shimcha `keepAliveTimeoutBuffer` (default 1000 ms) dan keyin yopadi, ya'ni e'lon qilingan muddatdan sal keyin. Klient tarafida `http.Agent` serverning `Keep-Alive: timeout=N` ishorasidan `agentKeepAliveTimeoutBuffer` (default 1000 ms) ni ayiradi, ya'ni ulanishni serverdan oldinroq yopadi. Bu ikki bufer klientning idle muddatini serverning haqiqiy yopish vaqtidan ancha qisqa qiladi. Dokumentatsiyada `keepAliveTimeout` ning default qiymati v27 alpha nashrida 5000 dan 65000 ms ga o'zgargani yozilgan; shu mashinadagi Node.js 22 da `server.keepAliveTimeout` 5000. Ishlatayotgan versiyangizning qiymatini tekshiring. `http.globalAgent` Node.js 19 dan boshlab `keepAlive` yoqilgan, 5 soniyalik `timeout` bilan.

Idle poygani butunlay yo'q qilib bo'lmaydi: ulanish istalgan vaqtda uzilishi mumkin (RFC 9112 9.3.1). Shuning uchun klient idempotent so'rovni (73-dars) boshqa ulanishda qayta yuborishi kerak. Pool tuzilishi, `maxSockets`, `maxFreeSockets` va `scheduling: lifo` kabi parametrlar 60-darsda batafsil.

## Misol: o'lchovlar

Hamma real chiqishlar shu mashinadagi lokal Node.js serveridan, `127.0.0.1`. Loopback'da RTT nolga yaqin, shuning uchun vaqt farqi tarmoqda kattaroq bo'ladi; mexanizm esa bir xil.

### Ulanishni qayta ishlatish va Connection: close

`curl` bitta buyruqda ikki URL so'rasa, ikkinchisida ulanishni qayta ishlatadi:

```bash
curl -sv -o /dev/null -o /dev/null http://127.0.0.1:8075/a http://127.0.0.1:8075/b 2>&1 \
  | grep -E '^(> GET|< HTTP|< Connection|< Keep-Alive|\* Re-using)'
curl -sv -o /dev/null -H 'Connection: close' http://127.0.0.1:8075/a 2>&1 \
  | grep -E '^(> GET|> Connection|< HTTP|< Connection|\* Closing)'
```

```text
> GET /a HTTP/1.1
< HTTP/1.1 200 OK
< Connection: keep-alive
< Keep-Alive: timeout=5
* Re-using existing connection with host 127.0.0.1
> GET /b HTTP/1.1
< HTTP/1.1 200 OK
< Connection: keep-alive
< Keep-Alive: timeout=5
> GET /a HTTP/1.1
> Connection: close
< HTTP/1.1 200 OK
< Connection: close
* Closing connection
```

Birinchi buyruqda ikkinchi `GET` mavjud ulanishda ketdi (`Re-using existing connection`), server esa `Connection: keep-alive` va `Keep-Alive: timeout=5` ishorasini berdi. Ikkinchi buyruqda klient `Connection: close` yubordi, server javobda ham `close` qaytardi va ulanish yopildi.

### Idle timeout poygasi

Server `keepAliveTimeout = 1000` ms bilan ishga tushirildi. Python soketi bitta so'rov yuboradi, kutadi va yana so'rov yuboradi. Yonida `tcpdump -i lo -nn -tt 'tcp port 8077'` ishlaydi:

```bash
python3 stale.py   # 1) so'rov, 1.5 s uxlash, recv(), yana so'rov
```

```text
1. javob: HTTP/1.1 200 OK
2. idle vaqtida recv(): b''
3. recv(): b''
```

```text
 0.000  53528 > 8077  Flags [S]
 0.000  8077 > 53528  Flags [S.]
 0.000  53528 > 8077  Flags [.]
 0.003  53528 > 8077  Flags [P.]    so'rov
 0.003  8077 > 53528  Flags [.]
 0.006  8077 > 53528  Flags [P.]    javob
 0.006  53528 > 8077  Flags [.]
 2.009  8077 > 53528  Flags [F.]    server yopdi
 2.009  53528 > 8077  Flags [P.]    klient yangi so'rov yubordi
 2.009  8077 > 53528  Flags [R]     RST
```

Server `timeout=1` ishorasini yubordi, lekin `FIN` 2.009 soniyada keldi: 1000 ms `keepAliveTimeout` va yana 1000 ms `keepAliveTimeoutBuffer`. `FIN` dan keyin klient (u uni `recv()` bilan o'qigan zahoti) yangi so'rov yubordi va yopilgan ulanishdan `RST` oldi: javob yo'q (`b''` uchinchi qatorda). Bu yerda so'rov `FIN` o'qilgan zahoti yuborildi; real poygada so'rov `FIN` hali yo'lda bo'lganda ketadi, natija esa bir xil: yopilgan ulanishdan `RST`. Aynan shu `ECONNRESET` manbai: klientning "ulanish tirik" qarori `FIN` yetib kelgunicha qolgan.

Endi Node.js klienti. `Agent({ keepAlive: true, maxSockets: 1 })` bilan ketma-ket 3 so'rov yubordik va har javobda `res.socket.localPort` ni chiqardik. Avval server `timeout=1` ishorasi bilan (`keepAliveTimeout = 1000`), keyin `timeout=5` bilan:

```text
timeout=1 (server keepAliveTimeout 1000):   timeout=5 (server default):
0 35790 keep-alive                          0 36754 keep-alive
1 35798 keep-alive                          1 36754 keep-alive
2 35800 keep-alive                          2 36754 keep-alive
```

`timeout=1` da har so'rov boshqa lokal port'dan (boshqa ulanishdan) ketdi: agent ishoradan 1000 ms ni ayirib nolga tushdi va ulanishni darhol yopdi. `timeout=5` da uchala so'rov bitta ulanishda (port 36754). Server'ni qisqa idle timeout bilan sozlasangiz, klient reuse qilmaydi va siz buni faqat ulanishlar sonining o'sishidan sezasiz.

### Qancha tejaydi

Ikki xil klient 200 ta ketma-ket so'rov yuboradi: biri `keepAlive: false`, ikkinchisi `true`. Ulardan keyin `ss -tan | grep TIME-WAIT | grep -c '127.0.0.1:8075 '`:

```ts
const agent = new http.Agent({ keepAlive, maxSockets: 1 });
for (let i = 0; i < 200; i++) await get({ host: "127.0.0.1", port: 8075, path: "/a", agent });
```

```text
keepAlive: false   200 so'rov, 217 ms    TIME-WAIT: +200
keepAlive: true    200 so'rov,  82 ms    TIME-WAIT: +1
```

Yopilgan har ulanish TIME_WAIT (41-dars) qoldiradi: 200 ta ulanish 200 ta yozuv, bitta ulanish esa bittasi. Loopback'da ham vaqt 2.6 marta farq qildi (217 ms va 82 ms), real RTT'da farq ko'proq. Yuqori tezlikda yangi ulanishlar ephemeral port'larni tugatishi mumkin (62-dars).

### Simulyatorda handshake narxi

Laboratoriyada mijoz va server orasida RTT = 50 ms (mijoz-router 10 ms, router-server 15 ms, bir tomonga). 10 ta so'rov (300 bayt so'rov, 4000 bayt javob): birinchi variantda har so'rovga yangi ulanish, ikkinchisida bitta ulanish. Ikkala tomonda ham Nagle o'chirilgan (`nagle: false`): Node.js `http` ham sukut bo'yicha `noDelay` ishlatadi.

```net run
// Mijoz - router - server; RTT = 2 * (10 + 15) = 50 ms
function run(n: number, reuse: boolean) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 10, bandwidth: 100e6 }, { b: "10.0.1.1/24" });
  sim.connect(r, b, { delay: 15, bandwidth: 100e6 }, { a: "10.0.2.1/24" });
  const REQ = 300, RESP = 4000;
  b.tcp.listen(80, (c) => {
    let got = 0;
    c.on("data", (k) => { got += k; while (got >= REQ) { got -= REQ; c.write(RESP); } });
  }, { nagle: false });
  let done = 0, conn: ReturnType<typeof a.tcp.connect> | undefined, ends: number[] = [];
  function next() {
    if (done === n) return;
    if (!reuse || !conn) {
      conn = a.tcp.connect("10.0.2.2", 80, { nagle: false });
      let rx = 0;
      conn.on("data", (k) => { rx += k; if (rx >= RESP) { rx = 0; ends.push(sim.now); done++; if (!reuse) conn!.end(); conn = reuse ? conn : undefined; next(); } });
      conn.on("state", (s) => { if (s === "ESTABLISHED") conn!.write(REQ); });
    } else conn.write(REQ);
  }
  next();
  sim.run();
  return { ulanish: reuse ? "keep-alive (1 ta)" : "har so'rovga yangi", so_rovlar: n, birinchi_ms: ends[0].toFixed(1), oxirgi_ms: ends[n - 1].toFixed(1), har_biri_ms: ((ends[n - 1] - ends[0]) / (n - 1)).toFixed(1) };
}
net.table([run(10, false), run(10, true)]);
```

```text
 ulanish            | so_rovlar | birinchi_ms | oxirgi_ms | har_biri_ms
--------------------+-----------+-------------+-----------+-------------
 har so'rovga yangi | 10        | 100.5       | 1005.2    | 100.5
 keep-alive (1 ta)  | 10        | 100.5       | 555.1     | 50.5
```

Birinchi so'rov ikkala holatda 100.5 ms: handshake uchun 50 ms va so'rov-javob uchun 50 ms. Keyingilari reuse bilan 50.5 ms, yangi ulanish bilan yana 100.5 ms: handshake har safar yana bir RTT. 10 so'rovda 1005 ms bilan 555 ms. Bu modelda, TLS yo'q: real HTTPS'da yangi ulanishga yana kamida bir RTT qo'shiladi, farq kattalashadi.

### Pipelining va parallel ulanishlar

Python soketi `/slow` (300 ms kechikish) va `/fast` ni bitta yozishda yubordi va qaysi javob qachon kelganini o'lchadi:

```text
  305 ms  javob 1
  305 ms  javob 2
```

`/fast` o'zi bir zumda tayyor bo'lsa ham javobi `/slow` ni kutdi: ikkalasi ham 305 ms da keldi (Node.js pipelined so'rovlarni ketma-ket qayta ishlaydi, RFC esa safe metodlarda parallel ishlashga ruxsat beradi, lekin javoblar tartibini saqlash shart). Endi uchta strategiyani modelda solishtiramiz: 6 so'rov (birinchisi 300 ms, qolganlari 20 ms), RTT 50 ms, ulanishlar tayyor.

```net run
// 6 ta so'rov, server ishlov vaqti (ms): birinchisi sekin. RTT = 50 ms, ulanishlar tayyor (handshake yo'q).
const svc = [300, 20, 20, 20, 20, 20];
const RTT = 50;

// 1) bitta ulanish, har so'rov oldingi javobdan keyin
function sequential() {
  let t = 0;
  return svc.map((s) => (t += RTT + s));
}
// 2) bitta ulanish, pipelining: hammasi birdan yuboriladi, server ketma-ket ishlaydi, javoblar tartib bilan
function pipelined() {
  let f = RTT / 2; // birinchi so'rov serverga yetdi
  return svc.map((s) => (f += s) + RTT / 2);
}
// 3) har so'rov o'z ulanishida (oldindan ochilgan), parallel
function parallel() {
  return svc.map((s) => RTT + s);
}
const A = sequential(), B = pipelined(), C = parallel();
net.table(svc.map((s, i) => ({ so_rov: i + 1, ishlov_ms: s, ketma_ket: A[i], pipelining: B[i], parallel_ulanish: C[i] })));
net.table([{ strategiya: "jami (oxirgi javob)", ketma_ket: Math.max(...A), pipelining: Math.max(...B), parallel_ulanish: Math.max(...C) }]);
```

```text
 so_rov | ishlov_ms | ketma_ket | pipelining | parallel_ulanish
--------+-----------+-----------+------------+------------------
 1      | 300       | 350       | 350        | 350
 2      | 20        | 420       | 370        | 70
 3      | 20        | 490       | 390        | 70
 4      | 20        | 560       | 410        | 70
 5      | 20        | 630       | 430        | 70
 6      | 20        | 700       | 450        | 70
 strategiya          | ketma_ket | pipelining | parallel_ulanish
---------------------+-----------+------------+------------------
 jami (oxirgi javob) | 700       | 450        | 350
```

Pipelining ketma-ket yuborishdan yaxshi (450 ms va 700 ms): har so'rov alohida RTT to'lamaydi. Lekin mayda so'rovlar sekin so'rov ortida qoladi: ikkinchi so'rov 370 ms da keldi, parallel ulanishda esa 70 ms da. Parallel ulanishlar oxirgi javobni ham tezroq beradi (350 ms), lekin buning narxi: har ulanishga handshake (agar oldindan ochilmagan bo'lsa), server tarafida xotira va, yuqorida ko'rganimizdek, TIME_WAIT. HTTP/2 (77-dars) bu ikkalasini birlashtirdi: bitta ulanishda mustaqil stream'lar.

### Mashq: ulanishlar pool'i

`makespan` funksiyasini yozing: `k` ta ulanishli pool'da so'rovlar qachon tugashini hisoblasin. Starter 0 qaytaradi, shuning uchun hamma testlar yiqiladi.

```net run
function makespan(services: number[], k: number, rtt: number, warm: boolean): number {
  // TODO: har ulanishning bo'shash vaqtini kuzating; so'rovni birinchi bo'shagan ulanishga bering.
  return 0;
}

console.log(makespan([100, 100, 100, 100, 100, 100], 1, 50, false));
console.log(makespan([100, 100, 100, 100, 100, 100], 3, 50, false));
console.log(makespan([300, 20, 20, 20, 20, 20], 2, 50, true));
```

```net test
const six = [100, 100, 100, 100, 100, 100];
check("bitta yangi ulanish: handshake + 6 ta (rtt + service)", () => makespan(six, 1, 50, false) === 950);
check("uch yangi ulanish: handshake + ikki raund", () => makespan(six, 3, 50, false) === 350);
check("tayyor ulanishlarda handshake yo'q", () => makespan(six, 6, 50, true) === 150);
check("sekin so'rov: ikki ulanish, birinchisi 300 ms", () => makespan([300, 20, 20, 20, 20, 20], 2, 50, true) === 350);
check("ulanishlar so'rovlardan ko'p bo'lsa ortiqchasi ishlatilmaydi", () => makespan([40, 40], 10, 20, false) === 80);
check("boshqa RTT va ishlov vaqtlari: [10, 30, 20, 40, 5] va k = 2", () => makespan([10, 30, 20, 40, 5], 2, 25, false) === 145);
```

Oxirgi testdagi javobni qo'lda tekshirish mumkin: ikki ulanish 25 ms da ochiladi, 10 va 30 ms li so'rovlar ularga tushadi (60 va 80 ms), keyingi ikkitasi 105 va 145 ms gacha, beshinchisi esa 135 ms ga yetadi: oxirgisi 145 ms.

## Qachon qo'llamaslik kerak

- **Pool'ni cheksiz kattalashtirish.** "Ko'proq ulanish tezroq" faqat server va tarmoq ko'tarsa to'g'ri. Har ulanish server xotirasi, file descriptor va TIME_WAIT demak; ko'p parallel ulanishning initsial `cwnd`'lari birgalikda tirbandlik tug'dirishi mumkin (RFC 9112 9.4). Pool hajmini Little qonuni va o'lchov bilan tanlang va yuqori chegara qo'ying.
- **Har so'rovga yangi ulanish.** Ichki servislararo chaqiriqlarda `Connection: close` yoki `keepAlive: false` ga o'tish handshake va TIME_WAIT narxini to'laydi. Istisno: kamdan-kam so'rov (daqiqada bir) uchun pool'ni ochiq saqlash foyda bermaydi, idle timeout baribir yopadi.
- **Pipelining'ni yoqish.** Zamonaviy server va proxy'lar uni to'liq qo'llamaydi, noidempotent so'rovdan keyin xavfli, head-of-line blocking'ni hal qilmaydi. Ko'p parallel so'rov kerak bo'lsa HTTP/2 (77-dars).
- **`Keep-Alive: timeout=N` ni majburiyat deb o'ylash.** Bu ishora, RFC 9112 da emas. Ishoraga tayansangiz ham, ulanish istalgan vaqtda uzilishi mumkin: idempotent so'rovni qayta yuborishga tayyor bo'ling.
- **Idle timeout'ni klient va serverda tasodifiy qo'yish.** Klientning idle muddati serverniki (yoki load balancer'niki, 47 va 93-darslar) dan qisqa bo'lishi kerak. Aks holda har bir idle ulanish poyga manbai.
- **Katta `maxRequestsPerSocket` yoki uni yoqmaslik.** Ba'zi load balancer'larda uzoq yashaydigan ulanishlar trafikni notekis taqsimlaydi: bitta ulanish bitta server'ga yopishib qoladi. Ulanishni vaqti-vaqti bilan yangilash (Node.js'da `server.maxRequestsPerSocket`) trafikni qayta taqsimlash imkonini beradi.

## Production'da

- Har servis uchun **ulanishlar soni va yangi ulanishlar tezligi**ni o'lchang: `ss -tan state established '( dport = :8080 )' | wc -l` (ochiq ulanishlar), `ss -s` (umumiy jadval, `timewait` soni), `nstat -az TcpActiveOpens TcpPassiveOpens` (yangi ulanishlar hisoblagichi). So'rov tezligi bilan yangi ulanishlar tezligi bir xil tartibda bo'lsa, reuse ishlamayapti.
- **TIME_WAIT ning o'sishi** (`ss -tan state time-wait | wc -l`) mijoz tarafida `keepAlive` o'chirilgan yoki idle timeout juda qisqa degani. Uni 41 va 62-darslardagi chora bilan emas, birinchi navbatda reuse'ni tuzatib hal qiling.
- `ECONNRESET` va `socket hang up` hisoblagichini ajrating: yangi ulanishda (handshake'dan keyin darhol) yoki reuse qilingan ulanishda. Node.js'da `req.reusedSocket` shuni aytadi. Reuse qilingan ulanishda doimiy past darajadagi xato - idle timeout'lar kelishmagan. Chora: klient idle timeout'ini serverniki (va load balancer'niki) dan qisqa qilish, idempotent so'rovni qayta yuborish.
- Server tarafida `keepAliveTimeout` ni **load balancer'ning idle timeout'idan uzunroq** qiling (93-dars): aks holda load balancer ulanishni yopganida server hali ochiq hisoblaydi va aksincha.
- Pool hajmini formula bilan boshlang: `ulanishlar = RPS * p99 davomiylik` ga zaxira. So'ng o'lchang: pool navbati (kutayotgan so'rovlar soni) o'sayotgan bo'lsa, kattalashtiring; server `ss -tan` da ko'p ESTABLISHED ko'rsa, kamaytiring.
- Real jarayonni ko'rish: `curl -sv URL1 URL2` (reuse), `tcpdump -nn -i any 'tcp[tcpflags] & (tcp-syn|tcp-fin|tcp-rst) != 0 and port 8080'` (ulanish ochilishi, yopilishi va RST'lar vaqti).

## Xulosa

- HTTP/1.1 ulanishi default'da saqlanadi; `Connection: close` bu oxirgi so'rov ekanini bildiradi. Reuse yangi ulanishning 1 RTT (HTTPS'da ko'proq) narxini tejaydi: simulyatorda har so'rov 100.5 dan 50.5 ms ga tushdi, Node.js'da 200 so'rov 200 ta TIME_WAIT o'rniga bittasini qoldirdi.
- Idle ulanish serverda yopilayotgan paytda klient unga so'rov yuborsa, `FIN` ning orqasidan `RST` keladi (`ECONNRESET`). Davo: klient idle timeout'ini server va load balancer'nikidan qisqa qilish va idempotent so'rovni qayta yuborish.
- `Keep-Alive: timeout=N` ishora, majburiyat emas; Node.js agent undan 1000 ms ni ayiradi, shuning uchun juda qisqa timeout reuse'ni butunlay o'chirishi mumkin.
- Pipelining javoblar tartibini saqlash talabi sababli head-of-line blocking'ni hal qilmaydi va amalda ishlatilmaydi; bitta ulanishda bitta so'rov bajariladi.
- Parallellik uchun ko'proq ulanish kerak, lekin RFC konservativ bo'lishni tavsiya qiladi. Hajmni Little qonuni (RPS * davomiylik) bilan baholang va o'lchov bilan tuzating. Bu cheklovni HTTP/2 multiplexing yechadi (77-dars).
