---
n: 28
slug: static-routing
title: "Static routing, default route va Linux ip route"
summary: "Marshrut jadvali qatorlari qayerdan keladi: ulangan tarmoq, qo'lda yozilgan static route va dinamik protokol. Default route, next hop, metric va floating static route, blackhole va unreachable marshrutlar, ip_forward va qaytish yo'li. Real Linux network namespace'larida ip route, ip route get va traceroute bilan zaxira yo'l, uzilgan link, noto'g'ri next hop va routing loop ko'riladi, simulyatorda esa shu topologiya route() bilan quriladi va marshrutni qo'lda kuzatuvchi funksiya mashq qilinadi."
duration: 45
sources:
  - id: man-ip-route
    note: "Marshrut turlari (unicast, blackhole, unreachable, prohibit, throw), onlink, metric/preference, proto va scope, ip route replace va ip route get"
  - id: rfc1812
    note: "7.4 (Static Routing): router statik marshrutni prefiks va metric bilan belgilash imkonini berishi kerak; 2.2.5.2: eng aniq (eng uzun prefiksli) marshrut tanlanadi"
  - id: kurose
    note: "Network layer control plane: forwarding va routing farqi, routing algoritmlariga kirish (fon sifatida)"
quiz:
  - q: "`ip route add 10.20.0.0/16 via 10.0.5.1` buyrug'i `Error: Nexthop has invalid gateway` bilan rad etildi. Server `10.0.7.0/24` tarmog'ida, interfeysi `10.0.7.4/24`. Sabab nima?"
    options:
      - "`/16` juda katta: Linux shlyuzli marshrutda `/24` dan keng prefiksni qabul qilmaydi"
      - "`10.20.0.0/16` private diapazon, shuning uchun uni shlyuz bilan jadvalga yozib bo'lmaydi"
      - "Next hop `10.0.5.1` serverning birorta ham ulangan tarmog'iga (`10.0.7.0/24`) kirmaydi"
      - "`ip_forward` yoqilmagan, shuning uchun kernel shlyuzli marshrut qo'shishga ruxsat bermaydi"
    answer: 2
    explain: "Next hop interfeys prefikslaridan biriga tegishli bo'lishi kerak: kernel paketni next hop'ning MAC manziliga link qatlamida yuboradi. `10.0.5.1` esa `10.0.7.0/24` tarmog'ida emas. Prefiks uzunligi cheklanmagan, private manzillar ham yoziladi va `ip_forward` marshrut qo'shishga emas, paketlarni uzatishga ta'sir qiladi."
  - q: "Jadvalda `default via 192.0.2.1 metric 1` va `10.20.0.0/16 via 10.0.5.1 metric 500` bor. `10.20.3.4` ga paket qaysi next hop'ga ketadi?"
    options:
      - "`10.0.5.1`: `/16` prefiksi `default` dan aniqroq, metric bu yerda hal qilmaydi"
      - "`192.0.2.1`: uning metric qiymati ancha kichik, shuning uchun u afzal ko'riladi"
      - "Ikkalasiga ham: kernel paketdan nusxa olib, har bir next hop'ga yuboradi"
      - "Jadvalga qaysi qator avval yozilgan bo'lsa, paket o'sha next hop'ga ketadi"
    answer: 0
    explain: "Birinchi qoida longest prefix match: `/16` qatori `/0` dan aniqroq. Metric faqat bir xil prefiks uchun bir nechta qator bo'lganda tanlaydi. Kernel paketni nusxalamaydi (ECMP bu boshqa mexanizm) va yozilish tartibi hal qilmaydi."
  - q: "`r1` da `10.28.2.0/24` uchun ikki static qator: `via r2 metric 10` va `via r3 metric 20`. `r2` ishlamay qoldi, lekin `r1` bilan link'i tirik (`r2` shunchaki paket uzatmayapti). Nima bo'ladi?"
    options:
      - "`r1` Hello paketlari to'xtaganidan `r2` o'lganini bilib, `r3` ga o'tadi"
      - "Kernel `r2` dan ICMP unreachable kutib, o'zi zaxira qatorga o'tib oladi"
      - "Metric 10 qatori vaqtincha o'chadi va 30 soniyadan keyin qayta tiklanadi"
      - "Hech narsa o'zgarmaydi: paketlar avvalgidek `r2` ga ketaveradi va yo'qoladi"
    answer: 3
    explain: "Static route next hop'ning ishlashini tekshirmaydi. Qator odatda interfeys o'chganda yoki manzil yo'qolganda o'zgaradi, bu ham sozlamaga bog'liq. Hello paketlari OSPF kabi protokollarning ishi, static routing'da bunday mexanizm yo'q, 30 soniyalik taymer ham yo'q."
  - q: "Ikkita marshrut: `unreachable 10.28.7.0/24` va `blackhole 10.28.8.0/24`. Klient ikkalasiga ping qilganda nima farq ko'radi?"
    options:
      - "Farq yo'q: ikkalasi ham ICMP xato qaytaradi, faqat xato kodi bir oz boshqacha"
      - "`unreachable` ICMP xato qaytaradi, `blackhole` esa paketni hech narsa demay tashlaydi"
      - "`blackhole` ICMP xato qaytaradi, `unreachable` esa paketni jimgina tashlab yuboradi"
      - "`unreachable` paketni boshqa router'ga buradi, `blackhole` esa uni jim tashlaydi"
    answer: 1
    explain: "`unreachable` paketni tashlaydi va yuboruvchiga ICMP xato yuboradi, shuning uchun dastur tez xato oladi. `blackhole` jim tashlaydi: yuboruvchi faqat timeout ko'radi, diagnostika qiyinlashadi. Hech biri paketni yo'naltirmaydi."
  - q: "Sizning ping javobingiz `From 10.28.12.2 icmp_seq=1 Time to live exceeded`. `tcpdump` shu paketni bir link'da TTL 5, 4, 3, 2, 1 bilan ko'rsatdi. Bu nimani bildiradi?"
    options:
      - "Yo'lda MTU kichik: paket har router'da yana bo'lakka bo'linyapti"
      - "Manzil server paketni oldi, lekin javobni TTL tugaguncha kechiktirdi"
      - "Routing loop: paket ikki router orasida TTL tugaguncha aylangan"
      - "Klient TTL'ni 5 qilib qo'ygan, manzil esa 6 hop uzoqlikda, loop yo'q"
    answer: 2
    explain: "Bir link'dan bitta paketning kamayib boruvchi TTL bilan qayta-qayta o'tishi loop belgisi: har uzatishda TTL 1 ga kamayadi, nolda router paketni tashlab ICMP time exceeded yuboradi. MTU muammosi 'fragmentation needed' beradi, server esa ICMP time exceeded yubormaydi."
  - q: "Linux server ikki tarmoq o'rtasida router vazifasida: marshrutlar to'g'ri, ikkala tomondan ping server o'zining manzillariga o'tadi, lekin tarmoqdan tarmoqqa paket o'tmayapti. Birinchi tekshiriladigan sozlama?"
    options:
      - "`net.ipv4.tcp_syn_retries`: uzatiladigan SYN'lar qayta yuborilishi soni"
      - "`net.ipv4.rp_filter`: uni 0 qilmasa, Linux umuman paket uzatmaydi"
      - "`net.ipv4.tcp_keepalive_time`: uzatilayotgan sessiyalarni tirik saqlaydi"
      - "`net.ipv4.ip_forward`: default 0 bo'lsa, kernel begona paketni uzatmaydi"
    answer: 3
    explain: "Marshrut jadvali yo'lni ko'rsatadi, uzatishni esa `ip_forward` yoqadi (default 0). `rp_filter` ba'zi paketlarni tashlashi mumkin, lekin avval uzatish yoqilgan bo'lishi kerak. TCP sozlamalari router'ning uzatishiga ta'sir qilmaydi."
  - q: "Server ikkita Internet provayderiga ulangan va jadvalda ikkita `default` bor (metric 100 va 200). Nega bu odatda 'ikki kanalni birga ishlatish' degani emas?"
    options:
      - "Linux bitta jadvalda ikkita default route'ni, metric har xil bo'lsa ham, qabul qilmaydi"
      - "Faqat kichik metric'li qator ishlaydi, ikkinchisi u yo'qolgandagina tanlanadi"
      - "Ikkalasi har paketga navbat bilan ishlaydi, lekin javoblar tartibsiz kelib tezlik pasayadi"
      - "Metric 200 qatori faqat IPv6 trafikka ishlatiladi, IPv4 esa metric 100 qatoridan ketadi"
    answer: 1
    explain: "Bir xil prefiks va har xil metric: kichigi tanlanadi, ikkinchisi zaxira. Tanlov tartibga emas, metric'ga qarab bo'ladi. Yuklamani bo'lish (ECMP) yoki manba manzilga qarab yo'l tanlash (policy routing) alohida sozlanadi."
task:
  title: "Static marshrutni qo'lda kuzatish"
  prompt: |
    `walk(routers, start, dst)` funksiyasini yozing: `start` router'idan boshlab paket `dst` manzilga qaysi router'lardan o'tishini kuzating.

    - Har `Router` da `addrs` (o'z manzillari) va `routes` ro'yxati bor. Qator: `prefix` (CIDR), `via` (`"direct"` yoki next hop IP), `metric`.
    - Joriy router `dst` manzilga ega bo'lsa yoki mos qator `via: "direct"` bo'lsa, natija `delivered`.
    - Mos qator yo'q yoki next hop manzili hech bir router'ga tegishli emas: `no-route`.
    - Mos qator tanlash `bestRoute` bilan (tayyor): eng uzun prefiks, teng bo'lsa kichik metric.
    - Router yo'lda ikkinchi marta uchrasa: `loop`, `path` oxirida takrorlangan router turadi.

    `path` - o'tilgan router nomlari, `start` dan boshlab. Testlar bir nechta topologiyada tekshiradi.
  lang: ts
  starter: |
    type Route = { prefix: string; via: string; metric: number }; // via: "direct" yoki next hop IP
    type Router = { addrs: string[]; routes: Route[] };
    type Result = { status: "delivered" | "no-route" | "loop"; path: string[] };

    // Mos keladigan eng uzun prefiksli qator; prefiks teng bo'lsa kichik metric.
    function bestRoute(routes: Route[], dst: string): Route | undefined {
      let best: Route | undefined;
      for (const r of routes) {
        const c = net.cidr(r.prefix);
        if (!c.contains(dst)) continue;
        const b = best && net.cidr(best.prefix);
        if (!best || c.prefix > b!.prefix || (c.prefix === b!.prefix && r.metric < best.metric)) best = r;
      }
      return best;
    }

    function walk(routers: Record<string, Router>, start: string, dst: string): Result {
      // TODO: router'dan router'ga yuring. Router dst manzilga ega bo'lsa yoki mos qator "direct"
      // bo'lsa: "delivered". Mos qator yo'q yoki next hop hech bir router'niki emas: "no-route".
      // Yo'lda router takrorlansa: "loop" (path oxirida takrorlangan router turadi).
      return { status: "no-route", path: [start] };
    }

    const T: Record<string, Router> = {
      R1: { addrs: ["10.0.1.1", "10.0.12.1"], routes: [
        { prefix: "10.0.1.0/24", via: "direct", metric: 0 }, { prefix: "10.0.12.0/30", via: "direct", metric: 0 },
        { prefix: "10.0.2.0/24", via: "10.0.12.2", metric: 10 }, { prefix: "0.0.0.0/0", via: "10.0.12.2", metric: 1 } ] },
      R2: { addrs: ["10.0.12.2", "10.0.2.1", "10.0.23.1"], routes: [
        { prefix: "10.0.12.0/30", via: "direct", metric: 0 }, { prefix: "10.0.2.0/24", via: "direct", metric: 0 },
        { prefix: "10.0.23.0/30", via: "direct", metric: 0 }, { prefix: "10.0.1.0/24", via: "10.0.12.1", metric: 10 },
        { prefix: "10.0.3.0/24", via: "10.0.23.2", metric: 10 } ] },
      R3: { addrs: ["10.0.23.2", "10.0.3.1"], routes: [
        { prefix: "10.0.23.0/30", via: "direct", metric: 0 }, { prefix: "10.0.3.0/24", via: "direct", metric: 0 },
        { prefix: "0.0.0.0/0", via: "10.0.23.1", metric: 1 } ] },
    };
    console.log(walk(T, "R1", "10.0.2.7"));
    console.log(walk(T, "R1", "10.0.3.9"));
  solution: |
    type Route = { prefix: string; via: string; metric: number }; // via: "direct" yoki next hop IP
    type Router = { addrs: string[]; routes: Route[] };
    type Result = { status: "delivered" | "no-route" | "loop"; path: string[] };

    // Mos keladigan eng uzun prefiksli qator; prefiks teng bo'lsa kichik metric.
    function bestRoute(routes: Route[], dst: string): Route | undefined {
      let best: Route | undefined;
      for (const r of routes) {
        const c = net.cidr(r.prefix);
        if (!c.contains(dst)) continue;
        const b = best && net.cidr(best.prefix);
        if (!best || c.prefix > b!.prefix || (c.prefix === b!.prefix && r.metric < best.metric)) best = r;
      }
      return best;
    }

    function walk(routers: Record<string, Router>, start: string, dst: string): Result {
      const path = [start];
      let cur = start;
      while (true) {
        const router = routers[cur];
        if (router.addrs.includes(dst)) return { status: "delivered", path };
        const route = bestRoute(router.routes, dst);
        if (!route) return { status: "no-route", path };
        if (route.via === "direct") return { status: "delivered", path };
        const next = Object.keys(routers).find((n) => routers[n].addrs.includes(route.via));
        if (!next) return { status: "no-route", path };
        path.push(next);
        if (path.indexOf(next) !== path.length - 1) return { status: "loop", path };
        cur = next;
      }
    }

    const T: Record<string, Router> = {
      R1: { addrs: ["10.0.1.1", "10.0.12.1"], routes: [
        { prefix: "10.0.1.0/24", via: "direct", metric: 0 }, { prefix: "10.0.12.0/30", via: "direct", metric: 0 },
        { prefix: "10.0.2.0/24", via: "10.0.12.2", metric: 10 }, { prefix: "0.0.0.0/0", via: "10.0.12.2", metric: 1 } ] },
      R2: { addrs: ["10.0.12.2", "10.0.2.1", "10.0.23.1"], routes: [
        { prefix: "10.0.12.0/30", via: "direct", metric: 0 }, { prefix: "10.0.2.0/24", via: "direct", metric: 0 },
        { prefix: "10.0.23.0/30", via: "direct", metric: 0 }, { prefix: "10.0.1.0/24", via: "10.0.12.1", metric: 10 },
        { prefix: "10.0.3.0/24", via: "10.0.23.2", metric: 10 } ] },
      R3: { addrs: ["10.0.23.2", "10.0.3.1"], routes: [
        { prefix: "10.0.23.0/30", via: "direct", metric: 0 }, { prefix: "10.0.3.0/24", via: "direct", metric: 0 },
        { prefix: "0.0.0.0/0", via: "10.0.23.1", metric: 1 } ] },
    };
    console.log(walk(T, "R1", "10.0.2.7"));
    console.log(walk(T, "R1", "10.0.3.9"));
  solutionNotes: |
    - Static jadvalda har qadam faqat joriy router va manzilga bog'liq, shuning uchun hech qanday holat saqlash shart emas: bir router'ga qaytish aylanish degani.
    - Tartib muhim: avval router `dst` manzilga egami, keyin `bestRoute`. `direct` qator manzil bevosita ulangan tarmoqda ekanini bildiradi, shuning uchun yo'l shu router'da tugaydi.
    - Next hop IP bo'yicha router'ni `addrs` dan topamiz. Topilmasa, marshrut bor, lekin yo'l yo'q: real jadvalda bu `Nexthop has invalid gateway` yoki `ENETUNREACH`ga o'xshash holat.
    - `path.indexOf(next) !== path.length - 1` takrorni aniqlaydi; takrorlangan router yo'l oxirida qoladi, shuning uchun `R3,R2,R3` ko'rinadi.
  checklist:
    - "Router o'z manzillarida `dst` bo'lsa darhol `delivered`"
    - "Eng uzun prefiks default route'dan ustun (`bestRoute` orqali)"
    - "`direct` qator yo'lni shu router'da tugatadi"
    - "Next hop hech bir router'ga tegishli bo'lmasa `no-route`"
    - "Takrorlangan router `loop` va `path` oxirida"
---

## Muammo

Yangi mikroservis sizning Linux serveringizda ishga tushdi va to'lov provayderining ichki tarmog'iga (`10.20.0.0/16`) ulanishi kerak. Server `10.0.5.0/24` tarmog'ida, provayder bilan VPN shlyuzi `10.0.5.1` orqali bog'langan. Siz `curl` qilasiz va ikki xil xato ko'rasiz: bir serverda darhol `Network is unreachable`, boshqasida esa 10 soniya osilib turib `ETIMEDOUT`. Ikkalasi ham "tarmoq ishlamayapti" ko'rinadi, lekin sabablari butunlay boshqa: birinchisida paket serverdan umuman chiqmadi, ikkinchisida chiqdi, lekin yo'lda qayerdadir yo'qoldi yoki javob qaytib kelmadi.

Boshqa tipik holatlar: Kubernetes pod'idan tashqariga chiqish ishlaydi, lekin bitta ichki tarmoqqa chiqmaydi; ikki Internet kanali bor serverda asosiy kanal tushganda zaxira kanalga o'tish bo'lmaydi; bitta noto'g'ri qator tufayli paketlar ikki router orasida aylanib yuradi. Bularning hammasi marshrut jadvalidagi qo'lda yozilgan qatorlar bilan bog'liq. Bu dars shu qatorlarning ma'nosini, Linux ularni qanday tanlashini va qo'lda yozilgan marshrutning chegarasi qayerda ekanini ko'rsatadi.

## Asosiy g'oya

Router (yoki oddiy host) har paket uchun bitta savolga javob beradi: "bu manzilga qaysi interfeysdan va qaysi qo'shniga yuboray?". Javob routing table'dan keladi, qatorni tanlash qoidasi longest prefix match (19-darsda batafsil): manzilga mos keladigan eng uzun prefiksli qator g'olib. Bu darsda jadvalga qatorlar qayerdan kelishi va ularni qo'lda yozish nimani anglatishi haqida gap ketadi.

Jadvalga qator uch yo'l bilan tushadi:

- **Connected (kernel) marshrutlar.** Interfeysga `10.28.1.1/24` manzil berilishi bilan kernel `10.28.1.0/24 dev eth0 proto kernel scope link` qatorini o'zi qo'shadi. Bu tarmoq to'g'ridan-to'g'ri ulangan: keyingi router kerak emas.
- **Static route.** Administrator qo'lda yozadi: `ip route add 10.28.2.0/24 via 10.28.12.2`. Marshrut jadvalda administrator o'chirmaguncha yoki interfeys yo'qolmaguncha turadi. RFC 1812 (7.4) router'dan prefiks va metric bilan static route belgilash imkonini talab qiladi. Dinamik protokollar (RIP, OSPF, BGP) bilan solishtirganda static route hech kim bilan gaplashmaydi: qo'shni router o'lganini ham, yo'l o'zgarganini ham bilmaydi.
- **Dinamik marshrutlar.** Routing protokoli (29-31-darslar) boshqa router'lardan o'rganib jadvalga yozadi. Linux'da ular `proto bgp`, `proto ospf` kabi belgi bilan ko'rinadi.

### Default route va next hop

Jadvalda `10.28.0.0/16` kabi aniq qatorlar ko'p bo'lishi mumkin, lekin butun Internet uchun qator yozib bo'lmaydi. Buning o'rniga **default route** bor: `0.0.0.0/0` prefiksi (Linux'da `default` deb yoziladi). U uzunligi nol bo'lgani uchun hamma manzilga mos keladi va longest prefix match'da doim oxirgi o'rinda turadi: boshqa hech qaysi qator mos kelmasa, shu ishlaydi. Oddiy host'da odatda ikki qator bor: ulangan tarmoq va `default via <shlyuz>`.

`via` dan keyingi manzil **next hop** deyiladi: paket ketadigan keyingi router. Muhim qoida: next hop ulangan tarmoqlardan birida bo'lishi kerak, ya'ni router unga ARP orqali (10-dars) to'g'ridan-to'g'ri yeta olishi shart. Aks holda kernel qatorni qabul qilmaydi: `Error: Nexthop has invalid gateway`. Bu xato ko'pincha manzil noto'g'ri yozilganda yoki interfeys hali ko'tarilmagan paytda chiqadi. Maxsus holat uchun `onlink` bayrog'i bor: man sahifasiga ko'ra u kernel'ga next hop shu link'ga bevosita ulangan deb hisoblashni buyuradi, garchi interfeys prefiksiga mos kelmasa ham (bulutlarda `/32` manzillar bilan ishlaganda kerak bo'ladi).

### Metric va floating static route

Bir xil prefiksga bir nechta qator bo'lsa, kernel kichik `metric` li qatorni tanlaydi (man sahifada bu `preference` bilan yoziladi, kichigi afzal). Metric faqat prefiks uzunligi teng bo'lganda hal qiladi: `10.20.0.0/16` qatori `metric 500` bo'lsa ham, `default` ning `metric 1` idan oldin ishlaydi, chunki u aniqroq.

Shu xususiyatdan **floating static route** chiqadi: asosiy yo'l kichik metric bilan, zaxira yo'l katta metric bilan yoziladi. Asosiy qator jadvaldan yo'qolsa, zaxira ishlay boshlaydi. Ammo asosiy qator qachon yo'qoladi? Faqat interfeys yoki manzil yo'qolganda. Agar next hop router o'chgan, lekin u bilan bog'lovchi link tirik bo'lsa, qator jadvalda qoladi va paketlar bo'shliqqa ketaveradi. Static route "next hop tirikmi?" degan savolga javob bermaydi. Buni quyida real Linux'da ham, modelda ham ko'ramiz.

### Maxsus turdagi marshrutlar

`ip route` faqat "via" marshrutlar bilan cheklanmaydi. Man sahifada to'rt maxsus tur bor:

- `blackhole`: paket jim tashlanadi, yuboruvchi hech narsa olmaydi (lokal dastur `EINVAL` oladi);
- `unreachable`: paket tashlanadi va yuboruvchiga ICMP "host unreachable" qaytadi (lokal dastur `EHOSTUNREACH`);
- `prohibit`: ICMP "administratively prohibited" bilan tashlanadi;
- `throw`: shu jadvaldagi qidiruvni to'xtatadi (35-darsda policy routing bilan birga ishlatiladi).

Ularning amaliy ishlatilishi: ichki manzillarni tashqariga chiqarib yubormaslik (`10.0.0.0/8` uchun `unreachable`, aniqroq qatorlar esa ustun turadi) va ma'lumot kelmaydigan prefikslarni summarize qilib e'lon qilganda loop'dan saqlanish.

## Chuqurroq: Linux'da marshrut qanday ishlaydi

### Routing va forwarding

Marshrut jadvali faqat yo'l ko'rsatadi, paketni uzatish esa alohida sozlama. Linux'da `net.ipv4.ip_forward` default qiymati 0: kernel o'zi manzili bo'lmagan paketni qabul qilsa, uni uzatmaydi va tashlaydi. Server router vazifasini bajarishi uchun bu qiymat 1 bo'lishi kerak (ip-sysctl hujjati). Marshrut to'g'ri, lekin `ip_forward=0` bo'lgan "router" sababli paketlar jim yo'qoladi va bu keng tarqalgan xato. Kubernetes tugunlari va VPN shlyuzlarida shu sozlama o'zi yoqiladi.

### Qaytish yo'li

Static routing'da eng ko'p unutiladigan narsa: marshrut ikki tomonlama bo'lishi kerak. Siz `10.28.2.0/24` ga yo'l yozdingiz, lekin `10.28.2.2` serveri javobni `10.28.1.2` ga qaytarishi uchun uning jadvalida ham mos qator (odatda default route) bo'lishi shart. Aks holda so'rov yetib boradi (tcpdump'da ko'rinadi), javob esa qaytmaydi va klientda faqat timeout qoladi. Boshqa tomondan, javob boshqa router orqali qaytsa (asymmetric routing), `rp_filter` yoqilgan interfeys uni tashlashi mumkin: `rp_filter=1` (strict) paket kelgan interfeys unga qaytish uchun eng yaxshi yo'l bo'lmasa tashlaydi, `2` (loose) esa manba manzil istalgan interfeys orqali yetib borsa yetarli deb hisoblaydi.

### Routing loop

Ikki router bir-biriga bir xil prefiks uchun "bu yo'l narigi tomonda" desa, paket ular orasida aylanadi. Kernel buni sezmaydi: har router o'z jadvaliga qarab to'g'ri ish qilayotgan bo'ladi. Loop'ni TTL to'xtatadi: har uzatishda TTL bittaga kamayadi, nolga yetganda paket tashlanadi va yuboruvchiga ICMP "time exceeded" qaytadi (21 va 22-darslar). Shuning uchun `traceroute` loop'da bir xil ikki manzilni navbat bilan ko'rsatadi. Loop paytida link'lar keraksiz yuklanadi, chunki har paket TTL ga qarab o'nlab marta link'dan o'tadi.

### Marshrut doimiy emas

`ip route add` kernel xotirasiga yozadi, qayta yuklashda yo'qoladi. Doimiy qilish uchun tarmoq boshqaruvchisining konfiguratsiyasi kerak (netplan, NetworkManager, systemd-networkd yoki konteyner/CNI plugin'i). Bundan tashqari interfeys tushib qayta ko'tarilganda unga bog'liq static marshrutlar o'chadi va o'zi qaytib kelmaydi: quyidagi tajribada shuni ko'ramiz.

## Misol: real Linux'da static routing

Laboratoriya (barchasi bu mashinadagi network namespace'larda): `h` host, uning shlyuzi `r1`; `r1` dan `s` serveriga ikki yo'l bor: `r2` orqali (`metric 10`) va `r3` orqali (`metric 20`, zaxira). Buyruqlar `ip netns exec` bilan, qisqartirib yozamiz.

```bash
ip route                      # r1 da
ip route                      # h da
ip route get 10.28.2.2        # h da: kernel qaysi qatorni tanlaydi
traceroute -n -w1 10.28.2.2   # h dan
```

```text
10.28.1.0/24 dev v28r1h proto kernel scope link src 10.28.1.1
10.28.2.0/24 via 10.28.12.2 dev v28r12 metric 10
10.28.2.0/24 via 10.28.13.2 dev v28r13 metric 20
10.28.12.0/30 dev v28r12 proto kernel scope link src 10.28.12.1
10.28.13.0/30 dev v28r13 proto kernel scope link src 10.28.13.1

default via 10.28.1.1 dev v28ha
10.28.1.0/24 dev v28ha proto kernel scope link src 10.28.1.2

10.28.2.2 via 10.28.1.1 dev v28ha src 10.28.1.2 uid 0
    cache
traceroute to 10.28.2.2 (10.28.2.2), 30 hops max, 60 byte packets
 1  10.28.1.1  0.044 ms  0.003 ms  0.002 ms
 2  10.28.12.2  0.216 ms  0.004 ms  0.002 ms
 3  10.28.2.2  0.039 ms  0.004 ms  0.002 ms
```

Birinchi uch qator `proto kernel`: ular manzil berilganda o'zi paydo bo'lgan. `r1` da `10.28.2.0/24` uchun ikkita qator bor, `r2` orqalisi metric 10 bilan. Host `h` da faqat default route va ulangan tarmoq: u hech qanday detalni bilmaydi, hamma narsani shlyuzga beradi. `ip route get` hech narsa yubormaydi, kernel hozir qaysi qatorni tanlashini ko'rsatadi. Traceroute yo'lni tasdiqlaydi: `r1`, keyin `r2`, keyin server.

Endi zaxira yo'l ishlashini tekshiramiz. `r2` ning `r1` bilan bog'lovchi interfeysini tushiramiz (kabel uzildi). Birinchi urinishda sozlama default holatda, ikkinchisida `ignore_routes_with_linkdown=1`:

```bash
ip link set v28r21 down                                  # r2 da
ip route show 10.28.2.0/24                               # r1 da
ping -c1 -W1 10.28.2.2                                   # h dan
sysctl -w net.ipv4.conf.all.ignore_routes_with_linkdown=1  # r1 da (v28r12 da ham)
ip route get 10.28.2.2                                   # r1 da
ping -c1 -W1 10.28.2.2                                   # h dan
```

```text
10.28.2.0/24 via 10.28.12.2 dev v28r12 metric 10 linkdown
10.28.2.0/24 via 10.28.13.2 dev v28r13 metric 20
1 packets transmitted, 0 received, 100% packet loss, time 0ms
net.ipv4.conf.all.ignore_routes_with_linkdown = 1
10.28.2.2 via 10.28.13.2 dev v28r13 src 10.28.13.1 uid 0
1 packets transmitted, 1 received, 0% packet loss, time 0ms
```

Natija kutilmagan: link tushganiga qaramay, `r1` uzilgan interfeys orqali yuborishda davom etdi va `linkdown` belgisi qatorda ko'rinib turibdi, lekin ping yo'qoldi. Sababi `ignore_routes_with_linkdown` sozlamasining default qiymati 0: kernel link'i tushgan qatorlarni ham qidiruvda ishlataveradi. Sozlamani 1 qilgandan keyingina zaxira qator tanlandi. Bu holat birinchi navbatda tarmoq jihozlari kernel'i bilan ishlaganda muhim: floating static route'ni sinab ko'rmasdan production'ga qo'ymang. Interfeys qayta ko'tarilganda esa unga bog'liq static qatorlar yo'qolgan bo'ladi (bizning tajribada `r2` ning `10.28.1.0/24` qatori shunday qayta qo'shildi).

Ikkinchi tajriba: link tirik, lekin `r2` o'zi paketlarni uzatmaydi (`ip_forward=0`):

```bash
sysctl -w net.ipv4.ip_forward=0   # r2 da
ip route get 10.28.2.2            # r1 da
ping -c2 -W1 10.28.2.2            # h dan
```

Bu holatda `r1` ning jadvali o'zgarmaydi (`via 10.28.12.2` qoladi), ping esa 100% yo'qoladi: static route "narigi tomon ishlayaptimi" deb so'ramaydi. Aynan shu sababdan katta tarmoqlarda marshrutlar dinamik protokollar yoki BFD kabi tekshiruvlar bilan boshqariladi (BFD bu kursda yo'q).

Xato holatlar:

```bash
ip route add 10.28.9.0/24 via 10.28.99.1
ip route add blackhole 10.28.8.0/24
ip route add unreachable 10.28.7.0/24
ping -c1 -W1 10.28.7.5    # h dan
ping -c1 -W1 10.28.8.5    # h dan
```

```text
Error: Nexthop has invalid gateway.
From 10.28.1.1 icmp_seq=1 Destination Host Unreachable
1 packets transmitted, 0 received, 100% packet loss, time 0ms
```

Birinchi qator: `10.28.99.1` ulangan tarmoqlarning birortasida emas, shuning uchun qator qabul qilinmadi. `unreachable` bo'yicha `h` darhol `Destination Host Unreachable` oldi (`r1` ICMP yubordi), `blackhole` bo'yicha esa hech narsa kelmadi: bu ikki holat `ETIMEDOUT` va tezkor xato o'rtasidagi farq. Diagnostikada `blackhole` yomon: nega javob yo'qligi sezilmaydi.

Loop: `r1` va `r2` ga `10.28.5.0/24` uchun bir-biriga ko'rsatuvchi qatorlar yozamiz, `h` dan TTL=6 bilan ping yuboramiz va `r1` ning `r2` bilan link'ida `tcpdump -v` bilan TTL'larni o'qiymiz:

```bash
ip route add 10.28.5.0/24 via 10.28.12.1   # r2 da
ip route add 10.28.5.0/24 via 10.28.12.2   # r1 da
ping -c1 -W2 -t 6 10.28.5.1                # h dan
```

```text
From 10.28.12.2 icmp_seq=1 Time to live exceeded
ttl 5 ttl 4 ttl 3 ttl 2 ttl 1 ttl 64 ttl 1
```

Bitta so'rov shu link'dan TTL 5, 4, 3, 2, 1 bilan o'tdi: paket ikki router orasida har safar bitta TTL yo'qotib aylandi, oxirida `r2` ICMP "time exceeded" yubordi (u ham shu link'dan qaytadi: `ttl 64` ICMP javobi `r2` dan chiqqanda, oxirgi `ttl 1` esa `r1` uni `h` ga uzatayotganda). Haqiqiy tarmoqda TTL odatda 64 yoki 255 dan boshlanadi, shuning uchun bitta paket link'dan o'nlab marta o'tadi.

## Misol: modelda static routing

Bu bo'limdagi bloklar simulyatorda xuddi shu topologiyani quradi. Simulyatorda `traceroute` yo'q, lekin `ping` ga `ttl` berib, har hop'dan qaytgan ICMP javobning manzilini yozib, traceroute'ni o'zimiz qilamiz.

```net run
function build() {
  const sim = new net.Sim({ seed: 1 });
  const h = sim.host("h", { ip: "10.28.1.2/24", gateway: "10.28.1.1" });
  const r1 = sim.router("r1"), r2 = sim.router("r2"), r3 = sim.router("r3");
  const s = sim.host("s", { ip: "10.28.2.2/24", gateway: "10.28.2.1" });
  sim.connect(h, r1, { delay: 1 }, { b: "10.28.1.1/24" });
  const l12 = sim.connect(r1, r2, { delay: 2 }, { a: "10.28.12.1/30", b: "10.28.12.2/30" });
  sim.connect(r1, r3, { delay: 5 }, { a: "10.28.13.1/30", b: "10.28.13.2/30" });
  sim.connect(r3, r2, { delay: 5 }, { a: "10.28.23.1/30", b: "10.28.23.2/30" });
  sim.connect(r2, s, { delay: 1 }, { a: "10.28.2.1/24" });
  r1.route("10.28.2.0/24", "10.28.12.2", 10);
  r1.route("10.28.2.0/24", "10.28.13.2", 20);
  r2.route("10.28.1.0/24", "10.28.12.1", 10);
  r2.route("10.28.1.0/24", "10.28.23.1", 20);
  r3.route("10.28.2.0/24", "10.28.23.2");
  r3.route("10.28.1.0/24", "10.28.13.1");
  return { sim, h, r1, r2, r3, s, l12 };
}
function trace(sim: any, src: any, dst: string, maxTtl = 6) {
  const hops: string[] = [];
  for (let ttl = 1; ttl <= maxTtl; ttl++)
    sim.after(ttl * 100, () => src.ping(dst, { ttl, id: ttl }, (r: any) => { hops[ttl - 1] = r.from + " " + r.type; }));
  sim.run({ until: maxTtl * 100 + 90 });
  return hops;
}
const t = build();
net.table(t.r1.routingTable());
console.log(trace(t.sim, t.h, "10.28.2.2", 4).map((x, i) => `${i + 1}  ${x}`).join("\n"));
```

```text
 prefix        | via        | iface | metric
---------------+------------+-------+--------
 10.28.1.0/24  |            | eth0  | 0
 10.28.12.0/30 |            | eth1  | 0
 10.28.13.0/30 |            | eth2  | 0
 10.28.2.0/24  | 10.28.12.2 |       | 10
 10.28.2.0/24  | 10.28.13.2 |       | 20
1  10.28.1.1 time-exceeded
2  10.28.12.2 time-exceeded
3  10.28.2.2 echo-reply
4  10.28.2.2 echo-reply
```

`routingTable()` real `ip route` ga o'xshash: ulangan tarmoqlar `metric 0`, static qatorlar `via` bilan. `trace` har TTL uchun alohida ping yuboradi: TTL 1 `r1` da tugaydi, 2 `r2` da, 3 da esa server o'zi javob beradi (TTL 4 ham javob oladi, chunki yo'l 3 hop).

Endi modelda zaxira yo'lning "yolg'on" xatti-harakatini ko'ramiz: `r1`-`r2` link'ini uzamiz, `r1` jadvali o'zgarmaydi, ping yo'qoladi; keyin operator eski qatorlarni o'chiradi va zaxira yo'l ishga tushadi. Oxirida loop: `r1` va `r2` bir-biriga ko'rsatadi.

```net run
function build() {
  const sim = new net.Sim({ seed: 1 });
  const h = sim.host("h", { ip: "10.28.1.2/24", gateway: "10.28.1.1" });
  const r1 = sim.router("r1"), r2 = sim.router("r2"), r3 = sim.router("r3");
  const s = sim.host("s", { ip: "10.28.2.2/24", gateway: "10.28.2.1" });
  sim.connect(h, r1, { delay: 1 }, { b: "10.28.1.1/24" });
  const l12 = sim.connect(r1, r2, { delay: 2 }, { a: "10.28.12.1/30", b: "10.28.12.2/30" });
  sim.connect(r1, r3, { delay: 5 }, { a: "10.28.13.1/30", b: "10.28.13.2/30" });
  sim.connect(r3, r2, { delay: 5 }, { a: "10.28.23.1/30", b: "10.28.23.2/30" });
  sim.connect(r2, s, { delay: 1 }, { a: "10.28.2.1/24" });
  r1.route("10.28.2.0/24", "10.28.12.2", 10);
  r1.route("10.28.2.0/24", "10.28.13.2", 20);
  r2.route("10.28.1.0/24", "10.28.12.1", 10);
  r2.route("10.28.1.0/24", "10.28.23.1", 20);
  r3.route("10.28.2.0/24", "10.28.23.2");
  r3.route("10.28.1.0/24", "10.28.13.1");
  return { sim, h, r1, r2, r3, s, l12 };
}
function trace(sim: any, src: any, dst: string, maxTtl = 6) {
  const hops: string[] = [];
  for (let ttl = 1; ttl <= maxTtl; ttl++)
    sim.after(ttl * 100, () => src.ping(dst, { ttl, id: ttl }, (r: any) => { hops[ttl - 1] = r.from + " " + r.type; }));
  sim.run({ until: maxTtl * 100 + 90 });
  return hops;
}
function ping(sim: any, src: any, dst: string, at: number, label: string, out: string[]) {
  sim.at(at, () => src.ping(dst, {}, (r: any) => out.push(`${label}: ${r.type} from ${r.from}, rtt ${r.rtt.toFixed(1)} ms`)));
}
const out: string[] = [];
const { sim, h, r1, r2, l12 } = build();
ping(sim, h, "10.28.2.2", 10, "normal", out);
sim.at(100, () => (l12.link.up = false)); // r1-r2 link uziladi, jadval o'zgarmaydi
ping(sim, h, "10.28.2.2", 200, "link uzilgan", out);
sim.run({ until: 1500 });
console.log(out.join("\n"));
console.log("javob olingan pinglar:", out.length, "/ 2");
console.log("r1 jadvali:", r1.routingTable().filter((r: any) => r.prefix === "10.28.2.0/24").map((r: any) => r.via + " m" + r.metric).join(", "));
// operator metric 10 li qatorlarni o'chiradi
r1.routes = r1.routes.filter((r: any) => !(r.via !== undefined && r.metric === 10));
r2.routes = r2.routes.filter((r: any) => !(r.via !== undefined && r.metric === 10));
ping(sim, h, "10.28.2.2", sim.now + 50, "zaxira yo'l", out);
sim.run({ until: sim.now + 1500 });
console.log(out[out.length - 1]);
// loop
const b = build();
b.r1.route("10.28.5.0/24", "10.28.12.2");
b.r2.route("10.28.5.0/24", "10.28.12.1");
b.h.ping("10.28.5.9", { ttl: 8 }, (r: any) => console.log("loop:", r.type, "from", r.from));
b.sim.run({ until: 500 });
console.log("r1 uzatdi:", b.r1.forwarded, "r2 uzatdi:", b.r2.forwarded);
```

```text
normal: echo-reply from 10.28.2.2, rtt 8.0 ms
javob olingan pinglar: 1 / 2
r1 jadvali: 10.28.12.2 m10, 10.28.13.2 m20
zaxira yo'l: echo-reply from 10.28.2.2, rtt 24.0 ms
loop: time-exceeded from 10.28.12.2
r1 uzatdi: 5 r2 uzatdi: 3
```

Birinchi ping `8.0 ms` da qaytdi: har tomonga `1 + 2 + 1` ms. Link uzilgandan keyin ikkinchi ping hech qachon qaytmadi (javob olingan pinglar 1 / 2), lekin `r1` jadvali bir xil: `metric 10` qatori turibdi. Operator qatorlarni olib tashlagach, ping zaxira yo'ldan `24.0 ms` da qaytdi (`1 + 5 + 5 + 1` ms har tomonga): static routing o'zi hech qachon bunday almashmaydi. Loop'da TTL 8 bilan yuborilgan paket `r1` va `r2` orasida aylandi, `r1` beshta, `r2` uchta paketni uzatdi (bu hisoblagichlarga ICMP xato paketlari ham kiradi), va `time-exceeded` javobi `r2` dan keldi.

### Mashq: marshrutni qo'lda kuzatish

`walk` funksiyasini yozing: u routerlar jadvallari asosida paket qaysi router'lardan o'tishini kuzatadi va natijada yetib bordimi, marshrut topilmadimi yoki loop bo'ldimi, aytadi. Shu bilan siz "ping nega ishlamayapti" savoliga jadvallarning o'zidan javob topasiz.

```net run
type Route = { prefix: string; via: string; metric: number }; // via: "direct" yoki next hop IP
type Router = { addrs: string[]; routes: Route[] };
type Result = { status: "delivered" | "no-route" | "loop"; path: string[] };

// Mos keladigan eng uzun prefiksli qator; prefiks teng bo'lsa kichik metric.
function bestRoute(routes: Route[], dst: string): Route | undefined {
  let best: Route | undefined;
  for (const r of routes) {
    const c = net.cidr(r.prefix);
    if (!c.contains(dst)) continue;
    const b = best && net.cidr(best.prefix);
    if (!best || c.prefix > b!.prefix || (c.prefix === b!.prefix && r.metric < best.metric)) best = r;
  }
  return best;
}

function walk(routers: Record<string, Router>, start: string, dst: string): Result {
  // TODO: router'dan router'ga yuring. Router dst manzilga ega bo'lsa yoki mos qator "direct"
  // bo'lsa: "delivered". Mos qator yo'q yoki next hop hech bir router'niki emas: "no-route".
  // Yo'lda router takrorlansa: "loop" (path oxirida takrorlangan router turadi).
  return { status: "no-route", path: [start] };
}

const T: Record<string, Router> = {
  R1: { addrs: ["10.0.1.1", "10.0.12.1"], routes: [
    { prefix: "10.0.1.0/24", via: "direct", metric: 0 }, { prefix: "10.0.12.0/30", via: "direct", metric: 0 },
    { prefix: "10.0.2.0/24", via: "10.0.12.2", metric: 10 }, { prefix: "0.0.0.0/0", via: "10.0.12.2", metric: 1 } ] },
  R2: { addrs: ["10.0.12.2", "10.0.2.1", "10.0.23.1"], routes: [
    { prefix: "10.0.12.0/30", via: "direct", metric: 0 }, { prefix: "10.0.2.0/24", via: "direct", metric: 0 },
    { prefix: "10.0.23.0/30", via: "direct", metric: 0 }, { prefix: "10.0.1.0/24", via: "10.0.12.1", metric: 10 },
    { prefix: "10.0.3.0/24", via: "10.0.23.2", metric: 10 } ] },
  R3: { addrs: ["10.0.23.2", "10.0.3.1"], routes: [
    { prefix: "10.0.23.0/30", via: "direct", metric: 0 }, { prefix: "10.0.3.0/24", via: "direct", metric: 0 },
    { prefix: "0.0.0.0/0", via: "10.0.23.1", metric: 1 } ] },
};
console.log(walk(T, "R1", "10.0.2.7"));
console.log(walk(T, "R1", "10.0.3.9"));
```

```net test
const clone = () => JSON.parse(JSON.stringify(T)) as Record<string, Router>;
check("aniq qator: R1 -> 10.0.2.7 R2 ga yetkaziladi", () => {
  const r = walk(T, "R1", "10.0.2.7");
  return r.status === "delivered" && r.path.join() === "R1,R2";
});
check("default route: R1 -> 10.0.3.9 R2 orqali R3 ga boradi", () => {
  const r = walk(T, "R1", "10.0.3.9");
  return r.status === "delivered" && r.path.join() === "R1,R2,R3";
});
check("kichik metric afzal: yomon metric ta'sir qilmaydi, yaxshisi yo'lni buzadi", () => {
  const a = clone(); a.R1.routes.push({ prefix: "10.0.2.0/24", via: "10.0.99.9", metric: 50 });
  const b = clone(); b.R1.routes.push({ prefix: "10.0.2.0/24", via: "10.0.99.9", metric: 3 });
  return walk(a, "R1", "10.0.2.7").status === "delivered" && walk(b, "R1", "10.0.2.7").status === "no-route";
});
check("loop: R3 -> 10.0.9.5 R3,R2,R3 va 'loop'", () => {
  const t = clone(); t.R2.routes.push({ prefix: "10.0.9.0/24", via: "10.0.23.2", metric: 5 });
  const r = walk(t, "R3", "10.0.9.5");
  return r.status === "loop" && r.path.join() === "R3,R2,R3";
});
check("default route yo'q: R2 -> 10.0.9.5 'no-route'", () => {
  const r = walk(T, "R2", "10.0.9.5");
  return r.status === "no-route" && r.path.join() === "R2";
});
check("boshqa tarmoq: R1 -> 10.0.23.2 R2 da 'direct' orqali yetkaziladi", () => {
  const r = walk(T, "R1", "10.0.23.2");
  return r.status === "delivered" && r.path.join() === "R1,R2";
});
```

Starter faqat "default route yo'q" testidan o'tadi. Har qadamda joriy router'ning o'zi `dst` ga egami, deb tekshiring; keyin `bestRoute` bilan qator tanlang; `via` dan keyingi router'ni manzillari bo'yicha toping. Loop'ni yo'l ro'yxatida takrorlanish bilan aniqlang: static jadvallarda qaror faqat router va manzilga bog'liq, shuning uchun bir marta kelgan router'ga qaytish aylanish degani.

## Qachon qo'llamaslik kerak

- **Ko'p router'li va o'zgaruvchan tarmoqlarda.** N ta router'da har prefiks uchun har router'ga qator yozish N kvadratiga yaqin ish. Har o'zgarishda hammasini qo'lda yangilash xato keltiradi. Bunday joyda dinamik protokol (OSPF, BGP) kerak (29-33-darslar).
- **Avtomatik failover kerak bo'lganda.** Floating static route faqat interfeys yo'qolganda ishlaydi, uzoqdagi router o'lganini sezmaydi, ba'zi sozlamalar bilan esa link tushganda ham ishlamaydi (yuqoridagi tajriba).
- **Ko'p default route'li host'larda.** Ikki Internet kanali bor serverga ikkita `default` yozsangiz, javob paketlari noto'g'ri interfeysdan chiqadi. Bunga policy routing bilan yechim topiladi (35-dars).
- **Konteynerda va bulutda.** Marshrutlarni CNI plugin yoki bulut provayderi boshqaradi; qo'lda qo'shilgan qator keyingi sinxronizatsiyada yo'qolishi mumkin.
- **Noto'g'ri tasavvur:** "marshrut bor, demak ishlaydi". Marshrut paket chiqishini ko'rsatadi, xolos. Qaytish yo'li, `ip_forward`, firewall va `rp_filter` ham ishlashi kerak.

## Production'da

- `ip route get <manzil>` kernel aynan qaysi qatorni tanlaganini ko'rsatadi (manba manzil bilan); `ip route show table all` boshqa jadvallarni ham (35-dars).
- "Network is unreachable" (`ENETUNREACH`) degani lokal jadvalda mos qator yo'q: muammo shu host'da. `ETIMEDOUT` degani paket chiqdi: yo'l bo'ylab `traceroute -n` yoki `mtr` bilan qaysi hop'dan keyin to'xtashini toping (7 va 22-darslar).
- Ikki yoqlama tekshiring: so'rov yetib bordimi (`tcpdump -ni <if> host <ip>` server tomonida), javob qaytdimi. So'rov bor, javob yo'q holatda qaytish marshrutini qidiring.
- Router sifatida ishlaydigan Linux'da `sysctl net.ipv4.ip_forward`, `net.ipv4.conf.*.rp_filter` va `ignore_routes_with_linkdown` ni tekshiring.
- Static marshrutni doimiy qiling va konfiguratsiyani versiya nazoratiga qo'ying; zaxira yo'lni haqiqiy uzilish bilan (kabelni emas, next hop'ni o'chirib) sinab ko'ring.

## Xulosa

- Marshrut jadvali qatorlari uch manbadan: kernel (ulangan tarmoqlar), administrator (static) va routing protokoli (dinamik). Tanlash qoidasi: eng uzun prefiks, teng bo'lsa kichik metric.
- `default` (`0.0.0.0/0`) hamma narsaga mos keladi va eng oxirgi o'rinda turadi. Next hop ulangan tarmoqda bo'lishi shart, aks holda `Nexthop has invalid gateway`.
- Static route next hop tirik yoki yo'qligini bilmaydi: floating static route faqat interfeys yo'qolganda ishlaydi, Linux'da esa `ignore_routes_with_linkdown` default 0 bo'lgani uchun link tushganda ham qator ishlatilishi mumkin.
- `unreachable` yuboruvchiga ICMP qaytaradi, `blackhole` jim tashlaydi. Marshrut ikki tomonlama bo'lishi va router'da `ip_forward=1` bo'lishi shart.
- Noto'g'ri marshrutlar loop yaratadi; uni faqat TTL to'xtatadi, `traceroute` esa ikki manzilning navbat bilan takrorlanishini ko'rsatadi.
