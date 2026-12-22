---
n: 71
slug: dns-amaliyot
title: "DNS amaliyoti: Kubernetes ndots, search domain, Node.js dns.lookup va dns.resolve"
summary: "Bitta nom uchun nega 8 ta DNS so'rovi ketadi: /etc/resolv.conf dagi search ro'yxati va ndots qoidasi, Kubernetes pod'idagi ndots:5, A va AAAA juftligi, NXDOMAIN'li urinishlar va oxiridagi nuqta. Node.js'da dns.lookup (getaddrinfo, libuv threadpool, /etc/hosts va search ishlaydi) bilan dns.resolve (to'g'ridan-to'g'ri tarmoq, threadpool, search va hosts ishlatmaydi) farqi. Lokal DNS server bilan olingan real so'rovlar, threadpool o'lchovi, nomzod nomlar va so'rovlar sonini hisoblash mashqi."
duration: 50
sources:
  - id: node-dns
    note: "Implementation considerations: dns.lookup getaddrinfo(3) orqali libuv threadpool'da ishlaydi va /etc/hosts, nsswitch.conf, resolv.conf'ga bo'ysunadi; dns.resolve* har doim tarmoqqa chiqadi, threadpool ishlatmaydi va /etc/hosts'ni o'qimaydi; order va verbatim parametrlari tarixi"
  - id: k8s-dns
    note: "Pod'ning resolv.conf'i: search <namespace>.svc.<cluster-domain> svc.<cluster-domain> <cluster-domain> va options ndots:5; dnsConfig (searches, options) bilan sozlash, search ro'yxati chegarasi"
  - id: man-resolvconf
    note: "search va ndots: nuqtalar soni ndots'dan kam bo'lmasa nom avval absolyut so'raladi; ndots default 1, 15 bilan cheklanadi; timeout va attempts; search ro'yxati chegarasi tarixi"
quiz:
  - q: "Kubernetes pod'ida (ndots:5, search: default.svc.cluster.local svc.cluster.local cluster.local) Node.js `fetch('https://api.example.com/')` chaqirdi. Ilova `api.example.com` ni birinchi marta hal qilmoqda va nom faqat oxirgi nomzodda mavjud. Resolver nechta DNS so'rovi yuboradi?"
    options:
      - "2 ta: A va AAAA"
      - "4 ta: har search nomi uchun bittadan"
      - "8 ta: to'rt nomzodning har biri uchun A va AAAA"
      - "6 ta: faqat uchta search nomi, nomning o'zi keshdan olinadi"
    answer: 2
    explain: "`api.example.com` da 2 nuqta bor, ndots:5 dan kam, shuning uchun search nomlari avval so'raladi: uchta NXDOMAIN va oxirida nomning o'zi. Har nomzod uchun A va AAAA ketadi: 4 x 2 = 8. Darsdagi lokal serverda aynan shu 8 qator ko'rindi."
  - q: "Xuddi shu pod'da kod `api.example.com.` (oxirida nuqta) bilan chaqirildi. Nima o'zgaradi?"
    options:
      - "Hech narsa o'zgarmaydi: oxirgi nuqta DNS'da e'tiborga olinmaydi"
      - "Resolver oxirgi nuqtani bo'sh label deb, xato qaytaradi"
      - "Nom absolyut hisoblanadi: search ishlatilmaydi, faqat A va AAAA ketadi"
      - "Search qo'llanadi, lekin AAAA ketmay, faqat A so'raladi"
    answer: 2
    explain: "Oxiridagi nuqta nomni to'liq qiladi va search ro'yxati qo'llanmaydi: 2 so'rov (o'lchovda 220 ms o'rniga 60 ms). Narxi: nuqtali nom Host sarlavhasi va sertifikat tekshiruvida nomga qo'shiladigan holatlarda muammo berishi mumkin, shuning uchun uni faqat DNS qatlamida ishlating va tekshirib ko'ring."
  - q: "Node.js'da `dns.resolve4('shop.internal')` `ENOTFOUND` berdi, `dns.lookup('shop.internal')` esa `192.0.2.99` qaytardi. Sabab nima?"
    options:
      - "`dns.lookup` Node ichidagi keshdan o'qiydi, `dns.resolve4` esa keshsiz ishlaydi"
      - "`dns.lookup` /etc/hosts'ni ham ko'radi, `dns.resolve4` esa faqat DNS'dan so'raydi"
      - "`dns.resolve4` AAAA yozuvlarini so'raydi, `shop.internal` da esa faqat A bor"
      - "`.internal` maxsus suffiks: DNS kutubxonasi uni rad etadi, getaddrinfo qabul qiladi"
    answer: 1
    explain: "`dns.lookup` operatsion tizim resolver'idan foydalanadi (nsswitch.conf: files, keyin dns), `dns.resolve*` esa tizim resolver'ini chetlab, to'g'ridan-to'g'ri tarmoqqa chiqadi. Darsdagi tajribada `shop.internal` faqat /etc/hosts'da bor edi. "
  - q: "Servis `UV_THREADPOOL_SIZE` ni o'zgartirmagan. 4 ta parallel `dns.lookup` sekin DNS serverga (har javob 300 ms) ketdi. Darsdagi o'lchovda ular qancha vaqtda tugadi va bundan nima kelib chiqadi?"
    options:
      - "300 ms: to'rtala lookup bir vaqtda ishlaydi, chunki DNS kutish thread band qilmaydi"
      - "1200 ms: lookup'lar bitta thread'da ketma-ket bajariladi, parallel so'rov bo'lmaydi"
      - "600 ms: ikkitadan ishladi; sekin DNS threadpool'dagi boshqa ishni kutdiradi"
      - "300 ms: lekin lookup'lar event loop'ni bloklaydi va HTTP so'rovlar kutib qoladi"
    answer: 2
    explain: "O'lchovda default sozlamada 4 ta lookup 600 ms oldi; `dns.resolve4` esa threadpool'siz 300 ms. `dns.lookup` sinxron getaddrinfo'ni threadpool'da bajaradi, shuning uchun sekin resolver boshqa ishlarni ham kechiktiradi. Aniq parallellik soni kutubxona ichki qoidalariga bog'liq: dars buni o'lchab ko'rsatadi, sababini tekshirmagan."
  - q: "Jamoa ndots:5 tufayli DNS yuklamasini kamaytirmoqchi. Qaysi yechim servis nomlarini (`payments`, `payments.prod`) buzmaydi va tashqi nomlar uchun ortiqcha so'rovlarni kamaytiradi?"
    options:
      - "`dnsConfig` da `ndots` ni 2 qilib, tashqi nomlarni oxiridagi nuqta bilan yozish"
      - "`/etc/resolv.conf` dan nameserver qatorini olib tashlab, tizim default'iga o'tish"
      - "Hamma joyda `dns.resolve4` ga o'tish: search'siz ham qisqa servis nomlari ishlaydi"
      - "`ndots` ni 0 qilish: nuqtasiz servis nomlari ham absolyut nom sifatida topiladi"
    answer: 0
    explain: "ndots:2 da `payments` va `payments.prod` (0 va 1 nuqta) hali search orqali hal bo'ladi, `api.example.com` (2 nuqta) esa avval o'zi so'raladi. Nuqta bilan yozilgan nom search'ni to'liq o'chiradi. `dns.resolve4` search ishlatmaydi, shuning uchun `payments` ni hal qilmaydi; ndots:0 esa `payments` ni ham absolyut so'raydi va servis nomlarini buzadi."
  - q: "Production'da pod ichida `dns.lookup` ning sekinligini tekshirmoqchisiz. Qaysi birinchi qadam eng ko'p ma'lumot beradi?"
    options:
      - "Node jarayonini qayta ishga tushirib, sekinlik yo'qolishini kuzatish"
      - "resolv.conf'ni o'qib, port 53 ga ketayotgan so'rovlarni kuzatish"
      - "`dns.getServers()` natijasiga qarash: u search va ndots'ni ko'rsatadi"
      - "`UV_THREADPOOL_SIZE` ni 128 qilib, keyin kechikishni qayta o'lchash"
    answer: 1
    explain: "Muammo ko'pincha so'rovlar soni (ndots va search) yoki sekin resolver. resolv.conf va port 53 trafigi buni to'g'ridan-to'g'ri ko'rsatadi. `dns.getServers()` faqat nameserver manzillarini beradi. Threadpool'ni kattalashtirish simptomni yengillashtirishi mumkin, lekin so'rovlar sonini kamaytirmaydi."
task:
  title: "Search domain va ndots: nomzodlar va so'rovlar soni"
  prompt: |
    Ikki funksiyani yozing.

    - `candidates(name, conf)` resolver so'raydigan nomzod nomlarni tartib bilan qaytaradi. Oxirida nuqta bo'lsa faqat nomning o'zi (nuqtasiz). Aks holda: nomdagi nuqtalar soni `conf.ndots` dan kam bo'lmasa avval nomning o'zi, keyin `nom.search` nomlari; kam bo'lsa avval `nom.search` nomlari (ro'yxat tartibida), oxirida nomning o'zi.
    - `queryCount(name, conf, exists)` DNS'ga ketgan so'rovlar sonini qaytaradi. Nomzodlar ketma-ket so'raladi va birinchi mavjud nomda (`exists` ro'yxatida bor) to'xtaydi; har nomzod uchun A va AAAA ketadi (2 ta). Hech biri mavjud bo'lmasa hamma nomzod aylanadi.

    Testlar Kubernetes konfiguratsiyasi va o'zgartirilgan ndots bilan ishlaydi.
  lang: ts
  starter: |
    // resolv.conf: search ro'yxati va ndots bo'yicha resolver qaysi nomlarni, qaysi tartibda so'raydi?
    type Conf = { search: string[]; ndots: number };
    const k8s: Conf = { search: ["default.svc.cluster.local", "svc.cluster.local", "cluster.local"], ndots: 5 };

    // Nomzod nomlar tartibi (oxiridagi nuqta bo'lsa faqat nomning o'zi).
    function candidates(name: string, conf: Conf): string[] {
      // TODO: nuqtalar soni ndots'dan kam bo'lsa avval search nomlari, aks holda avval nomning o'zi.
      return [name];
    }

    // Nomzodlar ketma-ket so'raladi, birinchi mavjud nomda to'xtaydi; har nomzod uchun A va AAAA ketadi.
    // `exists` - zonada yozuvi bor nomlar (oxirgi nuqtasiz). Yuborilgan DNS so'rovlari sonini qaytaring.
    function queryCount(name: string, conf: Conf, exists: string[]): number {
      // TODO
      return 0;
    }

    console.log(candidates("api.example.com", k8s));
    console.log(queryCount("api.example.com", k8s, ["api.example.com"]));
  solution: |
    type Conf = { search: string[]; ndots: number };
    const k8s: Conf = { search: ["default.svc.cluster.local", "svc.cluster.local", "cluster.local"], ndots: 5 };

    function candidates(name: string, conf: Conf): string[] {
      if (name.endsWith(".")) return [name.slice(0, -1)];
      const dots = name.split(".").length - 1;
      const expanded = conf.search.map((s) => `${name}.${s}`);
      return dots >= conf.ndots ? [name, ...expanded] : [...expanded, name];
    }

    function queryCount(name: string, conf: Conf, exists: string[]): number {
      const list = candidates(name, conf);
      const hit = list.findIndex((c) => exists.includes(c));
      const tried = hit === -1 ? list.length : hit + 1;
      return tried * 2;
    }

    console.log(candidates("api.example.com", k8s));
    console.log(queryCount("api.example.com", k8s, ["api.example.com"]));
  solutionNotes: |
    - Nuqtalar soni `name.split(".").length - 1`. Oxiridagi nuqta alohida holat: nom absolyut, search qo'llanmaydi, DNS'ga nuqtasiz yuboriladi.
    - Nomzodlar tartibi bitta shartga bog'liq: `dots >= ndots`. Katta bo'lsa nomning o'zi birinchi, aks holda oxirgi. Shu sabab `api.example.com` (2 nuqta) ndots:5 da 3 ta ortiqcha NXDOMAIN oladi, ndots:1 da esa yo'q.
    - `queryCount` da `findIndex` birinchi mavjud nomzodni topadi; topilmasa hamma nomzod so'ralgan. Har nomzod 2 ta so'rov (A va AAAA).
    - Model soddalashtirilgan: haqiqiy resolver NODATA va xatolarni ham alohida ko'radi, bu yerda faqat mavjud/mavjud emas.
  checklist:
    - "Oxiridagi nuqta search'ni o'chiradi"
    - "ndots chegarasi `>=` bilan tekshiriladi"
    - "Search nomlari ro'yxat tartibida qoladi"
    - "Birinchi mavjud nomzodda so'rovlar to'xtaydi"
    - "Har nomzod uchun A va AAAA (2 ta) hisoblanadi"
---

## Muammo

Servis Kubernetes'da ishlaydi. Tashqi to'lov API'siga `fetch('https://api.example.com/...')` qilinganda birinchi so'rov kutilganidan sekin, CoreDNS esa kutilganidan ko'p so'rov oladi, ularning katta qismi `NXDOMAIN` bilan tugaydi. Bir vaqtning o'zida ilovada fayl o'qish va `crypto` chaqiruvlari ham vaqti-vaqti bilan tiqilib qoladi. Kod oddiy, nomning o'zi ham to'g'ri. Sabab nomning o'zida emas: nom resolver'ga yetguncha o'zgaradi, undan keyin Node.js uni ikki xil usulda hal qila oladi va bu usullarning xatti-harakati bir xil emas.

Bu dars ikki narsani bayt va log darajasida ko'rsatadi: `/etc/resolv.conf` dagi `search` va `ndots` bitta nomni nechta so'rovga aylantirishi va Node.js'da `dns.lookup` bilan `dns.resolve` ning farqi.

## Asosiy g'oya

### search va ndots

Resolver kutubxonasi (glibc) sozlamalarni `/etc/resolv.conf` dan o'qiydi. Bu darsga tegishli uch qator:

- `nameserver` - so'rov yuboriladigan resolver manzili;
- `search` - nomga ketma-ket qo'shiladigan domenlar ro'yxati. Qisqa nom (`payments`) shu bilan to'ldiriladi;
- `options ndots:n` - chegara: nomda kamida `n` ta nuqta bo'lsa, nom avval to'liq (absolyut) holida so'raladi, keyin search nomlari sinab ko'riladi; nuqta kam bo'lsa tartib teskari. `ndots` ning default qiymati 1, qiymat 15 bilan cheklanadi (resolv.conf(5)).

Qoida: oxirida nuqta bo'lgan nom (`api.example.com.`) to'liq hisoblanadi va search qo'llanmaydi. Search ro'yxati chegarasi glibc 2.25 gacha oltita domen edi, 2.26 dan beri cheklanmagan.

### Kubernetes'da ndots:5

Kubernetes kubelet har pod uchun `resolv.conf` yozadi. Standart ko'rinish:

```text
nameserver 10.32.0.10
search <namespace>.svc.cluster.local svc.cluster.local cluster.local
options ndots:5
```

Sabab: servis nomlari qisqa yozilsin. `payments` (o'z namespace'ingizda) yoki `payments.prod` (boshqa namespace'da) `search` orqali `payments.prod.svc.cluster.local` ga aylanadi. Buning narxi: tashqi nom `api.example.com` da faqat 2 ta nuqta bor, bu 5 dan kam, shuning uchun resolver uni avval uchta cluster ichidagi nom bilan sinaydi. Har biri `NXDOMAIN` oladi, faqat to'rtinchi urinish (nomning o'zi) haqiqiy javob beradi. Har nomzod uchun A va AAAA so'rovi ketadi: 4 x 2 = 8 so'rov bitta nom uchun.

### Node.js: ikki xil hal qilish

`dns.lookup()` operatsion tizim imkoniyatidan foydalanadi: JavaScript nuqtai nazaridan asinxron, lekin ichida libuv threadpool'da bajariladigan sinxron `getaddrinfo(3)` chaqiruvi. Natijada u `ping` kabi hal qiladi: `nsswitch.conf` (odatda avval `files`, ya'ni `/etc/hosts`, keyin `dns`), `resolv.conf` dagi `search` va `ndots` qo'llanadi. `net.connect`, `http` va `fetch` kutubxonalari ham nomni odatda shu yo'l bilan hal qiladi, shuning uchun `fetch(...)` yuqoridagi 8 so'rovni keltiradi.

`dns.resolve*()` esa hujjatga ko'ra `getaddrinfo` ishlatmaydi, har doim tarmoqqa chiqadi, threadpool ishlatmaydi va `/etc/hosts` ni o'qimaydi. Darsdagi tajribada u `search` ro'yxatini ham qo'llamadi: nom o'zgarmasdan so'raldi (quyida real log).

## Chuqurroq: so'rovlar, kechikish va threadpool

### Har nomzod uchun ikki so'rov

`getaddrinfo` odatda manzil oilasi belgilanmagan so'rovda har nomzod uchun A va AAAA yuboradi. Ular bir vaqtda ketadi, shuning uchun kechikishni so'rovlar soni emas, nomzodlar soni belgilaydi: nomzodlar ketma-ket, ya'ni oldingisi `NXDOMAIN` qaytarmaguncha keyingisi so'ralmaydi. Kechikish `nomzodlar soni x RTT` ga yaqin. Darsdagi o'lchovda har so'rov 50 ms kechiktirilganda ndots:5 bilan `api.example.com` 220 ms, nuqtali shakli 60 ms oldi.

### Natijaning tartibi va oilalar

Node.js 22 da `dns.lookup` ning `order` parametri default `verbatim`: manzillar resolver qaytargan tartibda, saralanmasdan beriladi (v17.0.0 dan default). `net` modulida `autoSelectFamily` default yoqilgan (v20 dan): bir nechta manzil bo'lsa ketma-ket urinadi. Bu mashinada Node `v22.23.5` da `dns.getDefaultResultOrder()` `verbatim` va `net.getDefaultAutoSelectFamily()` `true` qaytardi.

### Threadpool

`dns.lookup` threadpool'da ishlagani uchun uning sekinligi boshqa threadpool ishlariga (fayl tizimi, `zlib`, `crypto`) ta'sir qiladi. Quyidagi o'lchovda lokal DNS serveri har javobni 300 ms ushlab turadi va 4 ta parallel so'rov yuboriladi. Bu o'lchov `UV_THREADPOOL_SIZE` ning turli qiymatlarida olindi.

```bash
for p in 1 2 4 8; do for k in lookup resolve4; do
  UV_THREADPOOL_SIZE=$p RES_OPTIONS=ndots:1 ip netns exec l71ns node pool.js $k 4; done; done
RES_OPTIONS=ndots:1 ip netns exec l71ns node pool.js lookup 4     # default
```

```text
UV_THREADPOOL_SIZE=1 lookup x4 jami 1200 ms
UV_THREADPOOL_SIZE=1 resolve4 x4 jami 300 ms
UV_THREADPOOL_SIZE=2 lookup x4 jami 1200 ms
UV_THREADPOOL_SIZE=2 resolve4 x4 jami 300 ms
UV_THREADPOOL_SIZE=4 lookup x4 jami 600 ms
UV_THREADPOOL_SIZE=4 resolve4 x4 jami 300 ms
UV_THREADPOOL_SIZE=8 lookup x4 jami 300 ms
UV_THREADPOOL_SIZE=8 resolve4 x4 jami 300 ms
default lookup x4 jami 600 ms
```

`resolve4` hamma holatda 300 ms: bir vaqtda ketadi, threadpool'ga bog'liq emas. `lookup` esa threadpool kichik bo'lganda ketma-ketlashadi. Default sozlamada 4 ta so'rov 600 ms oldi, ya'ni bir vaqtda ikkitasi ishladi (`size=2` da 1200 ms, `size=4` da 600 ms, `size=8` da 300 ms). Sababi bu darsda tekshirilmagan: o'lchov faqat shuni ko'rsatadi, `UV_THREADPOOL_SIZE` ning o'zi parallellik sonini emas, yuqori chegarasini beradi. Sekin DNS resolver bo'lsa, threadpool band bo'ladi va ilovadagi fayl o'qish kabi ishlar ham kutadi.

## Misol: real so'rovlar va hisob

Tajriba network namespace'da o'tdi: ichida Python'da yozilgan kichik UDP DNS server (har kelgan so'rovni chop etadi), `nameserver 127.0.0.1`, Kubernetes'dagi `search` va `options ndots:5`. `api.example.com` va `pay.example.net` ga A javobi bor, qolgan hamma narsa `NXDOMAIN`, `shop.internal` esa faqat `/etc/hosts` da.

```bash
node lookup.js api.example.com        # dns.lookup, ndots:5
```

```text
lookup api.example.com -> "192.0.2.10"
api.example.com.default.svc.cluster.local A
api.example.com.default.svc.cluster.local AAAA
api.example.com.svc.cluster.local A
api.example.com.svc.cluster.local AAAA
api.example.com.cluster.local A
api.example.com.cluster.local AAAA
api.example.com A
api.example.com AAAA
```

Sakkiz qator: uchta `NXDOMAIN` urinish va nomning o'zi. Server logida A va AAAA tartibi har ishga tushirishda o'zgarishi mumkin, chunki ular bir vaqtda yuboriladi. Endi yechimlar:

```bash
RES_OPTIONS=ndots:1 node lookup.js api.example.com      # ndots 1 ga tushirildi
node lookup.js api.example.com.                         # oxirida nuqta
node resolve.js api.example.com                         # dns.resolve4
```

```text
lookup api.example.com -> "192.0.2.10"
api.example.com A
api.example.com AAAA
---
lookup api.example.com. -> "192.0.2.10"
api.example.com A
api.example.com AAAA
---
resolve4 api.example.com -> ["192.0.2.10"]
api.example.com A
```

Birinchi ikkisi 2 so'rov beradi. `dns.resolve4` bitta A so'rovi yubordi: u search ro'yxatini ham, AAAA'ni ham o'zi qo'shmaydi (faqat so'ralgan tur ketadi). Va hosts fayli bilan farq:

```text
lookup shop.internal -> "192.0.2.99"
resolve4 shop.internal -> ENOTFOUND
shop.internal A
```

`dns.lookup` `/etc/hosts` dan javob oldi, DNS'ga hech narsa ketmadi. `dns.resolve4` hosts'ni ko'rmadi, DNS serverga A so'rovi yubordi va `ENOTFOUND` oldi. Shuning uchun lokal override'larga (hosts, `extra_hosts`, testlardagi alias) tayangan kod `resolve*` bilan ishlamaydi.

Endi bu hisobni laboratoriyada qaytaramiz. Birinchi blok resolv.conf qoidasini kodga soladi va turli nomlar uchun nomzodlar sonini chiqaradi.

```net run
// Kubernetes pod'idagi /etc/resolv.conf: search 3 ta, ndots:5.
const search = ["default.svc.cluster.local", "svc.cluster.local", "cluster.local"];
const ndots = 5;

// resolv.conf(5): nomda ndots'dan kam nuqta bo'lsa avval search ro'yxati, keyin nomning o'zi; oxirida nuqta bo'lsa faqat o'zi.
function candidates(name: string): string[] {
  if (name.endsWith(".")) return [name.slice(0, -1)];
  const dots = name.split(".").length - 1;
  const expanded = search.map((s) => `${name}.${s}`);
  return dots >= ndots ? [name, ...expanded] : [...expanded, name];
}

const names = ["payments", "payments.prod", "api.example.com", "api.example.com.", "a.b.c.d.example.com"];
net.table(names.map((n) => ({ nom: n, nuqta: n.split(".").length - 1, nomzod: candidates(n).length, "A+AAAA so'rov": candidates(n).length * 2 })));
console.log(candidates("api.example.com").join("\n"));
```

```text
 nom                 | nuqta | nomzod | A+AAAA so'rov
---------------------+-------+--------+---------------
 payments            | 0     | 4      | 8
 payments.prod       | 1     | 4      | 8
 api.example.com     | 2     | 4      | 8
 api.example.com.    | 3     | 1      | 2
 a.b.c.d.example.com | 5     | 4      | 8
api.example.com.default.svc.cluster.local
api.example.com.svc.cluster.local
api.example.com.cluster.local
api.example.com
```

Nuqtalar soni 0, 1 va 2 bo'lgan nomlar uchun ham, 5 nuqtali nom uchun ham nomzodlar soni 4 (uch search nomi va nomning o'zi), farq tartibda: 5 nuqtali nomda o'zi birinchi, qolganlarda oxirgi. Jadvaldagi son eng yomon holat: `payments` kabi mavjud servis nomi birinchi nomzodda topiladi va qolganlari so'ralmaydi. Eng yomon holat qisqa nuqtali tashqi nom (`api.example.com`): har safar 3 ta ortiqcha `NXDOMAIN`. Oxirgi nuqtali nom bitta nomzod, ya'ni 2 so'rov (jadvalda oxirgi nuqta ham sanalgan, qoida shunda ham o'zgarmaydi).

Ikkinchi blok shu nomzodlar sonini RTT ga ko'paytiradi. Bu model, o'lchov emas: nomzodlar ketma-ket, A va AAAA bir vaqtda.

```net run
// Modelda: har nomzod ketma-ket so'raladi (NXDOMAIN kelmaguncha keyingisi yuborilmaydi), A va AAAA esa bir vaqtda ketadi.
// Natija = nomzodlar soni * RTT. Haqiqiy chiqish: o'lchovda so'rov kechikishi 50 ms bo'lganda 220 ms va 60 ms chiqdi.
const search = ["default.svc.cluster.local", "svc.cluster.local", "cluster.local"];
const rows = [];
for (const rtt of [1, 5, 50]) {
  const nxdomainBeforeHit = (ndots: number, name: string) => {
    const dots = name.split(".").length - 1;
    return name.endsWith(".") ? 0 : dots >= ndots ? 0 : search.length; // api.example.com uchun bo'sh urinishlar soni
  };
  rows.push({
    "RTT, ms": rtt,
    "ndots:5": (nxdomainBeforeHit(5, "api.example.com") + 1) * rtt,
    "ndots:1": (nxdomainBeforeHit(1, "api.example.com") + 1) * rtt,
    "api.example.com.": (nxdomainBeforeHit(5, "api.example.com.") + 1) * rtt,
  });
}
net.table(rows);
```

```text
 RTT, ms | ndots:5 | ndots:1 | api.example.com.
---------+---------+---------+------------------
 1       | 4       | 1       | 1
 5       | 20      | 5       | 5
 50      | 200     | 50      | 50
```

RTT 1 ms bo'lganda 4 ms farq sezilmaydi. RTT 50 ms bo'lganda (masalan, CoreDNS boshqa zonadan upstream so'rayotganda) farq 200 ms va 50 ms. Bu yuqoridagi real o'lchovga mos: 50 ms ushlab turishda 220 ms va 60 ms. Farq kesh bo'lmagan birinchi so'rovda ko'rinadi: resolver keshi ham `NXDOMAIN` javoblarini ushlab turadi (68-dars), Node.js esa `dns.lookup` natijasini o'zi keshlamaydi: har chaqiruv `getaddrinfo` ga boradi.

### Mashq: nomzodlar va so'rovlar soni

Starter hozir faqat nomning o'zini qaytaradi va so'rovlarni hisoblamaydi. `candidates` va `queryCount` ni yozing.

```net run
// resolv.conf: search ro'yxati va ndots bo'yicha resolver qaysi nomlarni, qaysi tartibda so'raydi?
type Conf = { search: string[]; ndots: number };
const k8s: Conf = { search: ["default.svc.cluster.local", "svc.cluster.local", "cluster.local"], ndots: 5 };

// Nomzod nomlar tartibi (oxiridagi nuqta bo'lsa faqat nomning o'zi).
function candidates(name: string, conf: Conf): string[] {
  // TODO: nuqtalar soni ndots'dan kam bo'lsa avval search nomlari, aks holda avval nomning o'zi.
  return [name];
}

// Nomzodlar ketma-ket so'raladi, birinchi mavjud nomda to'xtaydi; har nomzod uchun A va AAAA ketadi.
// `exists` - zonada yozuvi bor nomlar (oxirgi nuqtasiz). Yuborilgan DNS so'rovlari sonini qaytaring.
function queryCount(name: string, conf: Conf, exists: string[]): number {
  // TODO
  return 0;
}

console.log(candidates("api.example.com", k8s));
console.log(queryCount("api.example.com", k8s, ["api.example.com"]));
```

```net test
check("api.example.com (2 nuqta) avval search nomlari, oxirida o'zi", () => {
  const c = candidates("api.example.com", k8s);
  return c.length === 4 && c[0] === "api.example.com.default.svc.cluster.local" && c[3] === "api.example.com";
});
check("oxiridagi nuqta search'ni o'chiradi", () => candidates("api.example.com.", k8s).join() === "api.example.com");
check("5 nuqtali nom avval o'zi so'raladi", () => candidates("a.b.c.d.example.com", k8s)[0] === "a.b.c.d.example.com");
check("ndots:1 da api.example.com 2 ta so'rov", () => queryCount("api.example.com", { ...k8s, ndots: 1 }, ["api.example.com"]) === 2);
check("service nomi birinchi nomzodda topiladi: 2 so'rov", () => queryCount("payments", k8s, ["payments.default.svc.cluster.local"]) === 2);
check("mavjud bo'lmagan nom hamma nomzodni aylanadi", () => queryCount("nope.example.net", k8s, []) === 8);
```

## Qachon qo'llamaslik kerak

- **ndots'ni ko'r-ko'rona 1 qilish.** Qisqa servis nomlari (`payments.prod`, bitta nuqtali) ndots:1 da avval absolyut so'raladi, bu bitta ortiqcha so'rov; ndots:0 esa `payments` ni ham to'g'ridan-to'g'ri so'raydi va `search` ga umuman tushmaydi. Ichki nomlarni tekshiring. Kubernetes hujjatidagi misol `ndots:2` ni ishlatadi.
- **Hamma joyda oxiriga nuqta qo'yish.** Nuqtali nom DNS qatlamida to'g'ri, lekin ilova HTTP `Host` sarlavhasi yoki TLS sertifikat nomini shu qiymatdan olsa, mos kelmasligi mumkin. Kod yo'llarida (SNI, `Host`) tekshirib, keyin qo'llang.
- **`dns.resolve` ga o'tish orqali hammasini hal qilish.** U search va hosts'ni ishlatmaydi, shuning uchun qisqa servis nomlari va lokal override ishlamaydi. Uni nomni to'liq (FQDN) bilgan va tizim sozlamalariga bog'liq bo'lmagan hollarda qo'llang; `net.connect` va `fetch` esa baribir `lookup` ishlatadi, agar sozlanmasa.
- **`UV_THREADPOOL_SIZE` ni oshirish.** Bu navbatni qisqartiradi, lekin sekin resolver yoki ortiqcha nomzodlarni tuzatmaydi. Avval so'rovlar sonini va resolver kechikishini kamaytiring.
- **Ilova kodida kesh yozish.** Resolver (CoreDNS, node-local cache) TTL bilan keshlaydi. Ilova ichidagi o'z keshi TTL'ni e'tiborsiz qoldirsa, manzil o'zgarganda eskirgan IP'ga ulanadi.
- **Boshqa libc.** Bu dars glibc (Ubuntu 24.04, 2.39) da o'lchandi. Alpine'dagi musl search va parallel so'rovlarni boshqacharoq bajarishi mumkin; ularda alohida tekshiring.

## Production'da

- **Pod'ning /etc/resolv.conf'ini o'qing.** `cat /etc/resolv.conf` nameserver, search va ndots'ni beradi. `dnsConfig` dagi `options` bilan `ndots` ni servis bo'yicha sozlash mumkin, `searches` bilan qo'shimcha domenlar qo'shiladi (hujjatga ko'ra 32 tagacha).
- **Nomzodlarni ko'ring.** Pod'dan `getent ahosts api.example.com` ni DNS serverning logi yoki `tcpdump -nn -i any udp port 53` bilan birga ishga tushiring: nechta so'rov, qaysi nomlar, nechta `NXDOMAIN`. Tajriba uchun `RES_OPTIONS=ndots:1` muhit o'zgaruvchisi glibc sozlamasini vaqtincha almashtiradi.
- **NXDOMAIN ulushi.** Resolver (CoreDNS) tomonida `NXDOMAIN` javoblarining ulushi yuqori bo'lsa, ko'pincha ortiqcha search urinishlari sababchi. Ichki bo'lmagan nomlarni oxiridagi nuqta bilan yozing yoki ndots'ni pasaytiring.
- **Threadpool'ni kuzating.** Fayl va crypto kechikishlari DNS sekin bo'lgan paytda oshsa, `dns.lookup` threadpool'ni band qilayotgan bo'lishi mumkin. Kritik yo'llarda manzilni oldindan hal qilish yoki `dns.resolve` bilan o'z lookup funksiyangizni berish (hujjat `socket.connect` da default `lookup` almashtirilishi mumkinligini aytadi) variantlar.
- **Resolver timeout'lari.** `resolv.conf` dagi `options timeout:n attempts:m` bitta nameserver ishlamaganda ham har nomzod uchun kutish vaqtini ko'paytiradi: ndots:5 bilan birga bu soniyalarga yetishi mumkin.

## Xulosa

- `search` va `ndots` qisqa nomni nomzodlar ro'yxatiga aylantiradi: nuqtalar soni `ndots` dan kam bo'lsa avval search nomlari, aks holda avval nomning o'zi; oxirida nuqta bo'lsa search ishlamaydi.
- Kubernetes'da `ndots:5` tufayli `api.example.com` kabi tashqi nom 4 nomzod va 8 DNS so'rovi (A va AAAA) bo'ladi, shundan 6 tasi `NXDOMAIN`.
- Kechikish nomzodlar soni x RTT: tashqi nomlarni nuqtali yozish, `ndots` ni pasaytirish (masalan 2) yoki node-local cache bu narxni kamaytiradi.
- `dns.lookup` tizim resolver'idan foydalanadi (hosts, nsswitch, search), `getaddrinfo` ni libuv threadpool'da bajaradi; sekin DNS threadpool va boshqa ishlarni kechiktiradi.
- `dns.resolve*` tizim resolver'ini chetlab to'g'ridan-to'g'ri tarmoqqa chiqadi: threadpool, `/etc/hosts` va search ishlatmaydi.
- Muammoni avval o'lchang: `resolv.conf`, port 53 trafigi va NXDOMAIN ulushi javobni beradi.
