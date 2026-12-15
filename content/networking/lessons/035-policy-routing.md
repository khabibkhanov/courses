---
n: 35
slug: policy-routing
title: "Policy routing: ip rule va bir nechta jadval"
summary: "Oddiy routing faqat manzilga qaraydi. Policy routing paketni source manzil, fwmark, protokol va port bo'yicha ham yo'naltiradi: routing policy database (RPDB), ip rule qoidalari pref tartibida tekshiriladi va har qoida o'z jadvaliga ishora qiladi. Ikki provayderli server, javobning to'g'ri provayderdan chiqishi, rp_filter, fwmark, suppress_prefixlength va bo'sh jadvaldan keyingi qoidaga o'tish real Linux'da ko'rsatiladi. Mashqda ip rule lookup modeli yoziladi."
duration: 50
sources:
  - id: man-ip-rule
    note: "RPDB tavsifi (qoidalar pref bo'yicha o'sish tartibida ko'riladi, action muvaffaqiyatli bo'lsa route yoki xato qaytadi va lookup tugaydi, aks holda keyingi qoida), standart qoidalar 0 / 32766 / 32767, qoida turlari (blackhole, unreachable, prohibit), selektorlar (from, to, iif, oif, fwmark, uidrange, ipproto, sport, dport), suppress_prefixlength"
  - id: man-ip-route
    note: "ip route get: berilgan source, mark va selektorlar bilan routing qarorini ko'rsatadi; table parametri, boshqa jadvalga yo'l qo'shish"
  - id: ip-sysctl
    note: "rp_filter (0, 1 strict, 2 loose; default 0, ba'zi distributivlar yoqadi), src_valid_mark, fwmark_reflect, tcp_fwmark_accept (default hammasi 0)"
quiz:
  - q: "Server'da `ip rule` ro'yxati: `1200: from 10.35.0.30 lookup 300` va `32766: from all lookup main`. 300-jadval umuman yaratilmagan. 10.35.0.30 manbali paket qayerga boradi?"
    options:
      - "Tashlanadi: mavjud bo'lmagan jadvalga yo'naltirilgan paket yo'qoladi"
      - "Kernel xato qaytaradi va ulanish ochilmaydi, chunki qoida yaroqsiz"
      - "Qoida natija bermagani uchun lookup keyingi qoidaga o'tadi va paket main jadvaldagi route bilan ketadi"
      - "Paket 300-jadval yaratilguncha kutadi"
    answer: 2
    explain: "Man sahifasiga ko'ra action muvaffaqiyat qaytarsagina lookup tugaydi, aks holda RPDB keyingi qoidaga o'tadi. Bo'sh yoki yo'q jadvalda yo'l topilmaydi, shuning uchun 32766 qoidasi ishlaydi. Laboratoriyada `ip route get ... from 10.35.0.30` main'dagi nexthop'ni berdi. Bu qulay, lekin jim xato ham: jadval nomini adashtirsangiz, trafik jimgina eski yo'ldan ketaveradi."
  - q: "Ikki qoida qo'shildi, avval `ip rule add fwmark 1 lookup 200 pref 1100`, keyin `ip rule add from 10.35.0.20 lookup 100 pref 1000`. Ikkala jadvalda ham default route bor. Paket manbasi 10.35.0.20 va mark 1. Qaysi jadval ishlaydi?"
    options:
      - "100-jadval: pref 1000 kichikroq, shuning uchun u oldin tekshiriladi, qo'shilish tartibi ahamiyatsiz"
      - "200-jadval: u birinchi qo'shilgan"
      - "200-jadval: fwmark selektori from'dan kuchliroq"
      - "Ikkalasi ham: kernel natijalarni birlashtiradi"
    answer: 0
    explain: "RPDB pref bo'yicha o'sish tartibida ko'riladi: kichik raqam yuqori ustuvorlik. Qo'shilish tartibi hech narsani o'zgartirmaydi va selektor turlari orasida 'kuchlilik' yo'q. Birinchi mos kelgan qoida (jadvalda yo'l topilsa) lookup'ni tugatadi."
  - q: "Mijoz `ip rule add lookup main suppress_prefixlength 0 pref 900` qo'shdi, undan keyin esa `from 10.35.0.10 lookup 200 pref 950` turibdi. main'da `default via 192.0.2.1` va `192.0.2.64/26 via 192.0.2.1` bor. 10.35.0.10 dan 203.0.113.9 ga paket qayerdan ketadi, 192.0.2.70 ga-chi?"
    options:
      - "Ikkalasi ham main orqali: main birinchi ko'riladi"
      - "Ikkalasi ham 200-jadval orqali: suppress hamma main yo'llarini rad etadi"
      - "203.0.113.9 main orqali, 192.0.2.70 200-jadval orqali"
      - "203.0.113.9 200-jadval orqali (main'dagi /0 default rad etildi), 192.0.2.70 main orqali (/26 prefiks uzunligi 0 dan katta, rad etilmaydi)"
    answer: 3
    explain: "suppress_prefixlength 0 prefiks uzunligi 0 yoki undan kichik yo'llarni, ya'ni default'ni rad etadi. Aniqroq yo'llar o'tadi. Laboratoriyada `ip route get 192.0.2.70 from 10.35.0.10` main orqali, `203.0.113.9` esa 200-jadval orqali chiqdi. Bu VPN klientlari ishlatadigan usul: lokal tarmoqlar main'da qoladi, qolgan hamma narsa tunnel jadvaliga ketadi."
  - q: "Server'ga ikki provayder ulangan, default route provayder A orqali. Mijoz serverning provayder B manzillaga (198.51.100.2) so'rov yubordi. Javob qayerdan chiqadi va nega bu muammo?"
    options:
      - "Provayder B orqali: kernel javobni so'rov kelgan interfeysga qaytaradi"
      - "Provayder A orqali: oddiy routing faqat manzilga qaraydi, javob B manzili source bilan A ga chiqadi va A ning anti-spoofing filtri uni tashlaydi. Yechim: `ip rule add from 198.51.100.2 lookup <B jadvali>` va shu jadvalda B orqali default route"
      - "Javob umuman chiqmaydi, chunki kernel ikki provayderni qo'llamaydi"
      - "Provayder A orqali, va bu hech qachon muammo bo'lmaydi: provayderlar source manzilni tekshirmaydi"
    answer: 1
    explain: "Kernel javob uchun routing qarorini manzil bo'yicha qabul qiladi: default route A orqali, demak javob A ga chiqadi, source esa B ning manzili. Ko'p provayderlar kirishda source manzilni o'z bloki bilan solishtiradi va begona source'li paketni tashlaydi. Modelimizda ISP A filtri javobni 'tashlandi' deb belgiladi. `from <manzil> lookup <jadval>` qoidasi javobni source bo'yicha to'g'ri provayderga yo'naltiradi."
  - q: "Policy routing sozlangandan keyin server'da `net.ipv4.conf.all.rp_filter=1` (strict) va ikki interfeys bor. Mijoz B interfeysi orqali keldi, lekin server uning manziliga javobni A orqali yuborar edi. Paket kirishda nima bo'ladi?"
    options:
      - "Hech narsa: rp_filter faqat chiquvchi paketlarni tekshiradi"
      - "Paket o'tadi, lekin log'ga ogohlantirish yoziladi"
      - "Faqat fwmark bo'lsa tekshiriladi"
      - "Strict rejimda kelgan interfeys manba manziliga qaytish uchun eng yaxshi yo'l bo'lmasa, paket default bo'yicha tashlanadi. Asimmetrik routing uchun hujjat loose rejimni (2) tavsiya qiladi"
    answer: 3
    explain: "Kernel hujjatiga ko'ra rp_filter=1 da har kirish paketi FIB bilan tekshiriladi va interfeys eng yaxshi teskari yo'l bo'lmasa, paket tashlanadi. Asimmetrik yoki murakkab routing bo'lsa loose rejim (2) tavsiya etiladi. Default 0, lekin ba'zi distributivlar uni startup skriptlarida yoqadi. Fwmark bilan routing qilinsa `src_valid_mark=1` ham kerak bo'lishi mumkin."
  - q: "`ip rule add from 10.35.0.99 blackhole pref 1300` qo'shilgan, 32766 da `lookup main` bor. 10.35.0.99 manbali paket uchun main jadvalda to'g'ri default route mavjud. Nima bo'ladi?"
    options:
      - "Paket jimgina tashlanadi: blackhole qoidasi mos kelsa lookup shu bilan tugaydi, 32766 qoidasiga o'tilmaydi"
      - "Paket main orqali ketadi: blackhole faqat jadval bo'sh bo'lganda ishlaydi"
      - "Paket tashlanadi va jo'natuvchiga ICMP 'Communication administratively prohibited' qaytadi"
      - "Qoida e'tiborga olinmaydi, chunki blackhole'ga table ko'rsatilmagan"
    answer: 0
    explain: "Man sahifasi turlarni shunday tasvirlaydi: blackhole paketni jimgina tashlaydi, unreachable 'Network is unreachable' xatosini, prohibit 'Communication is administratively prohibited' xatosini beradi. Bu action'lar muvaffaqiyatli (qaror qabul qilingan) hisoblanadi va lookup tugaydi. Bo'sh jadvalga o'tish bilan farqi: u 'natija yo'q', blackhole esa 'natija: tashla'."
task:
  title: "ip rule lookup modeli"
  prompt: |
    `lookup(rules, tables, pkt)` funksiyasini to'ldiring. U `ip rule` RPDB'ning qoida tanlash tartibini modellashtiradi va `"<jadval>:<via>"` ko'rinishidagi satr qaytaradi (masalan `"200:198.51.100.1"`), action bo'lsa `"blackhole"`, `"unreachable"` yoki `"prohibit"`, hech narsa topilmasa `"no route"`.

    Qoidalar `pref` bo'yicha o'sish tartibida ko'riladi (massivdagi tartib ahamiyatsiz). Qoida paketga mos kelishi uchun uning barcha ko'rsatilgan selektorlari mos bo'lishi kerak: `from` (source prefiks), `fwmark`, `ipproto` va `dport` (`[lo, hi]` oraliq; paketda `dport` bo'lmasa qoida mos kelmaydi). Starter'da `from` va `fwmark` tayyor, qolganini yozing:

    1. `ipproto` va `dport` selektorlari;
    2. `action` (blackhole, unreachable, prohibit): qoida mos kelsa jadvalga qaramasdan lookup shu natija bilan tugaydi;
    3. `suppress` (`suppress_prefixlength`): jadvaldan topilgan yo'lning prefiks uzunligi `rule.suppress` dan katta bo'lmasa, qoida natijasi rad etiladi va keyingi qoidaga o'tiladi.

    Jadvalda yo'l topilmasa (yoki jadval umuman yo'q bo'lsa) ham keyingi qoidaga o'tiladi: bu tayyor yozilgan. Testlar har selektorni, bo'sh jadvaldan keyingi qoidaga o'tishni, action'ni va pref tartibini tekshiradi.
  lang: ts
  starter: |
    type Pkt = { src: string; dst: string; mark?: number; proto?: "tcp" | "udp"; dport?: number };
    type Rule = {
      pref: number; from?: string; fwmark?: number; ipproto?: "tcp" | "udp"; dport?: [number, number];
      table: string; suppress?: number; action?: "blackhole" | "unreachable" | "prohibit";
    };
    type Route = { dst: string; via: string };
    type Tables = Record<string, Route[]>;

    // jadval ichida longest prefix match
    function lpm(routes: Route[], dst: string): Route | undefined {
      let best: Route | undefined;
      for (const r of routes) {
        const c = net.cidr(r.dst);
        if (c.contains(dst) && (!best || c.prefix > net.cidr(best.dst).prefix)) best = r;
      }
      return best;
    }

    // Natija: "<jadval>:<via>", "blackhole", "unreachable", "prohibit" yoki "no route"
    function lookup(rules: Rule[], tables: Tables, pkt: Pkt): string {
      for (const rule of [...rules].sort((a, b) => a.pref - b.pref)) {
        if (rule.from && !net.cidr(rule.from).contains(pkt.src)) continue;
        if (rule.fwmark !== undefined && (pkt.mark ?? 0) !== rule.fwmark) continue;
        // TODO: ipproto va dport selektorlari (dport - [lo, hi] oraliq; paketda dport yo'q bo'lsa qoida mos kelmaydi)
        // TODO: action (blackhole, unreachable, prohibit): qoida mos kelsa lookup jadvalga qaramasdan shu natija bilan tugaydi
        const r = lpm(tables[rule.table] ?? [], pkt.dst);
        if (!r) continue;                                             // jadvalda yo'l yo'q (yoki jadval yo'q): keyingi qoida
        // TODO: suppress_prefixlength: topilgan yo'lning prefiks uzunligi rule.suppress dan katta bo'lmasa, qoida natijasi rad etiladi (keyingi qoidaga o'ting)
        return `${rule.table}:${r.via}`;
      }
      return "no route";
    }

    const tables: Tables = {
      main: [{ dst: "0.0.0.0/0", via: "192.0.2.1" }],
      "200": [{ dst: "0.0.0.0/0", via: "198.51.100.1" }],
    };
    const rules: Rule[] = [
      { pref: 1050, ipproto: "tcp", dport: [443, 443], table: "200" },
      { pref: 32766, table: "main" },
    ];
    console.log(lookup(rules, tables, { src: "10.35.0.10", dst: "203.0.113.9", proto: "tcp", dport: 443 }));
    console.log(lookup(rules, tables, { src: "10.35.0.10", dst: "203.0.113.9", proto: "tcp", dport: 80 }));
  solution: |
    type Pkt = { src: string; dst: string; mark?: number; proto?: "tcp" | "udp"; dport?: number };
    type Rule = {
      pref: number; from?: string; fwmark?: number; ipproto?: "tcp" | "udp"; dport?: [number, number];
      table: string; suppress?: number; action?: "blackhole" | "unreachable" | "prohibit";
    };
    type Route = { dst: string; via: string };
    type Tables = Record<string, Route[]>;

    // jadval ichida longest prefix match
    function lpm(routes: Route[], dst: string): Route | undefined {
      let best: Route | undefined;
      for (const r of routes) {
        const c = net.cidr(r.dst);
        if (c.contains(dst) && (!best || c.prefix > net.cidr(best.dst).prefix)) best = r;
      }
      return best;
    }

    // Natija: "<jadval>:<via>", "blackhole", "unreachable", "prohibit" yoki "no route"
    function lookup(rules: Rule[], tables: Tables, pkt: Pkt): string {
      for (const rule of [...rules].sort((a, b) => a.pref - b.pref)) {
        if (rule.from && !net.cidr(rule.from).contains(pkt.src)) continue;
        if (rule.fwmark !== undefined && (pkt.mark ?? 0) !== rule.fwmark) continue;
        if (rule.ipproto && pkt.proto !== rule.ipproto) continue;
        if (rule.dport && !(pkt.dport !== undefined && pkt.dport >= rule.dport[0] && pkt.dport <= rule.dport[1])) continue;
        if (rule.action) return rule.action;                          // blackhole/unreachable/prohibit: lookup shu yerda tugaydi
        const r = lpm(tables[rule.table] ?? [], pkt.dst);
        if (!r) continue;                                             // jadvalda yo'l yo'q (yoki jadval yo'q): keyingi qoida
        if (rule.suppress !== undefined && net.cidr(r.dst).prefix <= rule.suppress) continue; // suppress_prefixlength
        return `${rule.table}:${r.via}`;
      }
      return "no route";
    }

    const tables: Tables = {
      main: [{ dst: "0.0.0.0/0", via: "192.0.2.1" }],
      "200": [{ dst: "0.0.0.0/0", via: "198.51.100.1" }],
    };
    const rules: Rule[] = [
      { pref: 1050, ipproto: "tcp", dport: [443, 443], table: "200" },
      { pref: 32766, table: "main" },
    ];
    console.log(lookup(rules, tables, { src: "10.35.0.10", dst: "203.0.113.9", proto: "tcp", dport: 443 }));
    console.log(lookup(rules, tables, { src: "10.35.0.10", dst: "203.0.113.9", proto: "tcp", dport: 80 }));
  solutionNotes: |
    - Selektorlar bir-biriga "va" bilan bog'lanadi: birortasi mos kelmasa `continue` va keyingi qoidaga o'tiladi. `dport` oralig'i yopiq (`lo <= dport <= hi`), paketda port bo'lmasa (masalan ICMP) port selektorli qoida mos kelmaydi.
    - Action'lar jadvalni umuman ko'rmaydi: qoida selektorlari mos kelsa, natija darrov `blackhole`, `unreachable` yoki `prohibit` bo'ladi va lookup tugaydi. Jadvalda yo'l topilmasligi esa "natija yo'q" va qoidalar davom etadi: bu ikkisini aralashtirmaslik kerak.
    - `suppress_prefixlength N` topilgan yo'lning prefiks uzunligi `N` yoki undan kichik bo'lsa natijani rad etadi. Shuning uchun N = 0 faqat default route'ni (/0) olib tashlaydi, aniqroq yo'llar qoladi.
    - Qoidalarni `[...rules].sort((a, b) => a.pref - b.pref)` bilan saralash kerak: kiruvchi massivni o'zgartirmaslik uchun nusxa olinadi. Testlar teskari tartibdagi massiv bilan ham tekshiradi.
  checklist:
    - "Qoidalar pref bo'yicha o'sish tartibida ko'riladi, massivdagi tartib hisobga olinmaydi"
    - "ipproto va dport selektorlari birga tekshiriladi, paketda port bo'lmasa mos kelmaydi"
    - "blackhole, unreachable va prohibit mos kelsa lookup jadvalga qaramay tugaydi"
    - "Bo'sh yoki mavjud bo'lmagan jadval lookup'ni to'xtatmaydi: keyingi qoidaga o'tiladi"
    - "suppress_prefixlength faqat prefiks uzunligi chegaradan katta yo'llarni o'tkazadi"
---

## Muammo

Serveringiz ikki provayderga ulangan: asosiy kanal va zaxira kanal. Default route asosiy provayder orqali. Bir kuni zaxira provayderning manziliga kelgan so'rovlar javobsiz qoladi: `tcpdump` so'rov kelganini ko'rsatadi, javob esa mijozga yetib bormaydi. Yoki boshqa holat: ofisdagi bitta mashinaning trafigi alohida kanal orqali chiqishi kerak, qolganlari odatdagidek. Yoki: VPN ulanganda barcha trafik tunnelga ketsin, lekin lokal tarmoq (printer, NAS) ishlashda davom etsin.

Uchala holatda ham oddiy routing yetmaydi, chunki u bitta savolga javob beradi: "bu manzilga qaysi nexthop?" Haqiqiy talab esa boshqacha: "**kimdan** kelgan paket **qaysi** jadval bo'yicha yo'naltirilsin?" Linux'da bu savolga **policy routing** javob beradi. U bir nechta routing jadval va ularni tanlovchi `ip rule` qoidalaridan iborat.

Production'da belgilari:

- so'rov bir provayderdan keladi, javob boshqasidan chiqadi va provayder uni tashlaydi;
- `ip route` ko'rsatgan yo'l to'g'ri, lekin paket boshqa interfeysdan chiqadi;
- `ip rule` qo'shilgan, lekin hech narsa o'zgarmaydi: jadval nomi yoki pref noto'g'ri, qoida jimgina "o'tkazib yuboriladi";
- VPN yoqilgach lokal tarmoq yo'qoladi.

Bu darsda RPDB qanday ishlashini, nega bo'sh jadval xato bermasligini va asimmetrik routing bilan `rp_filter` qanday to'qnashishini real Linux'da ko'ramiz, so'ng qoida tanlashni TypeScript'da o'zimiz yozamiz.

## Asosiy g'oya

### RPDB: qoidalar va jadvallar

Oddiy routing jadvali (routing table) manzil bo'yicha eng uzun prefiks qoidasi (longest prefix match) bilan ishlaydi. Policy routing'da bu jadval yolg'iz emas: kernel **routing policy database (RPDB)** deb ataladigan **qoidalar ro'yxatini** ko'radi. Har qoida ikki qismdan iborat: **selektor** (qaysi paketlarga tegishli) va **action** (nima qilinadi, odatda "shu jadvaldan yo'l qidir").

Qoidalar `pref` (priority) raqami bo'yicha o'sish tartibida ko'riladi: kichik raqam yuqori ustuvorlik (man sahifasi buni alohida ta'kidlaydi). Kernel ishga tushganda uchta standart qoida bor:

| pref | Selektor | Jadval | Vazifasi |
|---|---|---|---|
| 0 | hamma paket | `local` (255) | lokal va broadcast manzillar |
| 32766 | hamma paket | `main` (254) | oddiy `ip route` jadvali |
| 32767 | hamma paket | `default` (253) | odatda bo'sh |

`ip route add ...` buyrug'i `main` jadvalga yozadi, shuning uchun policy routing bilmay turib ham siz aslida bitta qoida (32766) bilan ishlab kelgansiz. Policy routing shu ro'yxatga qoidalar qo'shadi, odatda 0 va 32766 orasiga.

### Selektorlar va action'lar

`ip rule` quyidagi selektorlarni qo'llab-quvvatlaydi (man sahifasi): `from`, `to`, `tos`, `fwmark`, `iif`, `oif`, `uidrange`, `ipproto`, `sport`, `dport`. Eng ko'p ishlatiladiganlari:

- **`from <prefiks>`**: source manzil bo'yicha. Ikki provayderli server va "bu mashina boshqa kanaldan chiqsin" uchun.
- **`fwmark <son>`**: paketga iptables/nftables yoki socket (`SO_MARK`) qo'ygan belgi bo'yicha. Murakkab shartlarni (masalan "DSCP shu bo'lgan UDP") bir marta belgilab, routing'da bitta qoida bilan ushlash uchun.
- **`ipproto`, `dport`, `sport`**: protokol va port bo'yicha, masalan "faqat TCP/443 shu jadvalga".
- **`iif`**: kiruvchi interfeys. Man sahifasiga ko'ra `iif lo` faqat shu host'ning o'zi yaratgan paketlarga mos keladi: forward qilinayotgan va lokal trafik uchun alohida jadval qilish mumkin.
- **`uidrange`**: lokal jarayon egasining UID oralig'i bo'yicha.

Action: odatda `lookup <jadval>`. Qoida turi (`type`) bo'lishi ham mumkin: `blackhole` paketni jimgina tashlaydi, `unreachable` 'Network is unreachable' xatosini, `prohibit` 'Communication is administratively prohibited' xatosini beradi.

### Qoida natija bermasa

Man sahifasidagi muhim jumla: action muvaffaqiyatli bo'lsa, u route yoki xato qaytaradi va RPDB lookup **tugaydi**. Aks holda dastur **keyingi qoidaga o'tadi**. Amalda bu shuni bildiradi: `lookup 300` qoidasi mos kelsa-yu, 300-jadvalda paketning manziliga yo'l topilmasa (yoki jadval yo'q bo'lsa), lookup to'xtamaydi, keyingi qoida ko'riladi. Blackhole, unreachable va prohibit esa o'zi qaror: ular bilan lookup tugaydi. Bu ikki holatni aralashtirish eng ko'p uchraydigan xatolardan.

## Chuqurroq: javob qayerdan chiqadi

### Ikki provayder va asimmetrik javob

Ikki provayderli server `192.0.2.2` (provayder A bloki) va `198.51.100.2` (provayder B bloki) manzillariga ega. Default route A orqali. Mijoz B manziliga so'rov yubordi, so'rov B orqali yetib keldi. Server javob yaratadi: source `198.51.100.2`, manzil mijoz. Kernel javobni qayerga yo'naltiradi? Oddiy routing faqat manzilga qaraydi: default route A orqali. Javob A ga chiqadi, source esa B ning bloki.

Ko'pgina provayderlar kirishda source manzilni o'z bloki bilan solishtiradi (anti-spoofing) va begona source'li paketni tashlaydi. Natija: so'rov keladi, javob yo'qoladi. Yechim: javobni **source manzili** bo'yicha tanlash:

```bash
ip rule add from 198.51.100.2 lookup 200 pref 1000
ip route add default via 198.51.100.1 dev eth1 table 200
```

Endi manbasi `198.51.100.2` bo'lgan paketlar 200-jadvalga tushadi, u yerda default route B orqali. Boshqa paketlar odatdagidek `main` orqali.

### fwmark va sysctl

Source manzil bo'yicha bo'lish har doim yetmaydi. Shunda paketga **belgi** (fwmark) qo'yiladi: firewall qoidasi yoki dastur `SO_MARK` bilan. `ip rule add fwmark 1 lookup 200` shu belgili paketlarni 200-jadvalga yo'naltiradi. Kernel sozlamalari fwmark'ning javoblarda qanday ishlashini boshqaradi (hammasi default 0, ya'ni o'chiq):

- `tcp_fwmark_accept`: yoqilsa, belgisi yo'q tinglovchi socket'ga kelgan ulanish qabul qilingan socket'ga kiruvchi SYN paketining fwmark'ini oladi. Shunda shu ulanishning barcha javob paketlari (birinchi SYN-ACK'dan) o'sha belgi bilan ketadi va fwmark qoidasi javob uchun ham ishlaydi.
- `fwmark_reflect`: socket'ga bog'lanmagan kernel javoblari (TCP RST, ICMP echo reply) uchun. O'chiq bo'lsa ularning fwmark'i nol, yoqilsa javob qilinayotgan paketning belgisini oladi.
- `src_valid_mark`: teskari yo'l tekshiruvida (rp_filter) paketning fwmark'i hisobga olinsinmi. 0 bo'lsa olinmaydi, 1 bo'lsa olinadi va fwmark ikki yo'nalishda ham routing uchun ishlatilganda rp_filter shunga mos ishlaydi.

### rp_filter: asimmetrik routing bilan to'qnashuv

`net.ipv4.conf.*.rp_filter` kirish paketlarining source manzilini tekshiradi (kernel hujjati, RFC 3704 ga havola qiladi): 0 - tekshirmaydi, 1 - strict (kelgan interfeys manbaga qaytish uchun eng yaxshi yo'l bo'lishi shart, aks holda paket default bo'yicha tashlanadi), 2 - loose (manba biror interfeys orqali erishilsa yetadi). Hujjat strict rejimni IP spoofing'ga qarshi tavsiya qiladi, lekin asimmetrik yoki murakkab routing bo'lsa loose'ni tavsiya qiladi. Hujjatda yana: `all` va interfeys qiymatlaridan kattasi ishlatiladi, default 0, ba'zi distributivlar uni startup skriptlarida yoqadi.

Policy routing asimmetriyani ataylab yaratadi: paket bir interfeysdan keladi, javob boshqasidan ketadi. rp_filter=1 bilan bu kombinatsiya paketlarni jimgina tashlashi mumkin. Policy routing sozlagach rp_filter'ni tekshirish kerak.

### suppress_prefixlength

Yana bir tanish stsenariy: VPN. Hamma trafik tunnel jadvaliga ketishi kerak, lekin lokal tarmoq (masalan `192.168.1.0/24`) to'g'ridan-to'g'ri. `ip rule add lookup main suppress_prefixlength 0` qoidasi `main` jadvalni ko'radi, lekin prefiks uzunligi 0 yoki undan kichik yo'llarni, ya'ni default route'ni **rad etadi** (man: "reject routing decisions that have a prefix length of NUMBER or less"). Aniqroq yo'llar (lokal tarmoqlar) o'tadi. Rad etilgan natija "yo'l topilmadi" kabi: lookup keyingi qoidaga o'tadi, u esa tunnel jadvaliga yo'naltiradi. Bu real laboratoriyada ham ko'rinadi (quyida).

## Misol: ikki provayder va policy routing

### Real Linux'da ip rule

Laboratoriya: router/server `l35r` va ikki provayder namespace `l35a` (provayder A, `192.0.2.1`), `l35b` (provayder B, `198.51.100.1`). Serverning ilova manbalari `10.35.0.10`, `10.35.0.20`, `10.35.0.30`: ular `lo` interfeysga `/32` sifatida qo'yilgan (bu kernel'da `dummy` interfeys turi mavjud emas, shuning uchun `lo` ishlatildi). `main` jadvalda default route A orqali. 200-jadvalda default route B orqali. Uchta qoida qo'shamiz: `10.35.0.20` manbasi 200-jadvalga, `fwmark 1` ham 200-jadvalga va `10.35.0.30` manbasi 300-jadvalga (u jadval yaratilmagan).

```bash
ip route add default via 192.0.2.1 dev v35ra                    # main: provayder A
ip route add default via 198.51.100.1 dev v35rb table 200       # jadval 200: provayder B
ip rule add from 10.35.0.20 lookup 200 pref 1000
ip rule add fwmark 0x1 lookup 200 pref 1100
ip rule add from 10.35.0.30 lookup 300 pref 1200
ip rule show
```

```text
0:	from all lookup local
1000:	from 10.35.0.20 lookup 200
1100:	from all fwmark 0x1 lookup 200
1200:	from 10.35.0.30 lookup 300
32766:	from all lookup main
32767:	from all lookup default
```

Uchta standart qoida (0, 32766, 32767) va bizning uchtamiz pref bo'yicha tartiblangan. Endi `ip route get` bilan har bir manba uchun kernel qarorini so'raymiz (`from` source'ni, `mark` fwmark'ni beradi):

```bash
ip route get 203.0.113.9 from 10.35.0.10
ip route get 203.0.113.9 from 10.35.0.20
ip route get 203.0.113.9 from 10.35.0.30
ip route get 203.0.113.9 mark 1
ip route show table 300
```

```text
203.0.113.9 from 10.35.0.10 via 192.0.2.1 dev v35ra uid 0 
    cache 
203.0.113.9 from 10.35.0.20 via 198.51.100.1 dev v35rb table 200 uid 0 
    cache 
203.0.113.9 from 10.35.0.30 via 192.0.2.1 dev v35ra uid 0 
    cache 
203.0.113.9 via 198.51.100.1 dev v35rb table 200 src 198.51.100.2 mark 1 uid 0 
    cache 
Error: ipv4: FIB table does not exist.
Dump terminated
```

Natija: `10.35.0.10` hech qaysi qoidaga mos kelmadi va 32766 orqali A ga ketdi. `10.35.0.20` 1000-qoidaga mos keldi va chiqishda `table 200` yozuvi ko'rinadi. `mark 1` bilan 1100-qoida ishladi. Eng qiziq qator uchinchi: `10.35.0.30` 1200-qoidaga mos keldi, lekin 300-jadval mavjud emas (oxirgi buyruq buni tasdiqlaydi), shuning uchun lookup keyingi qoidaga o'tdi va paket `main` orqali A ga ketdi, `table` so'zi chiqmadi. Xato yo'q, ogohlantirish yo'q. Jadval raqamini yoki nomini adashtirsangiz shunday bo'ladi: trafik eski yo'ldan ketaveradi va siz buni faqat `ip route get` yoki `tcpdump` bilan topasiz.

Haqiqiy paket ham shu yo'ldan ketishini tekshiramiz. `ping -I 10.35.0.20 203.0.113.9` source manzilni majburlaydi, `tcpdump` esa provayder B tomonida ushlaydi:

```bash
ip netns exec l35b tcpdump -n -l -i v35b -c1 icmp &
ip netns exec l35r ping -c1 -I 10.35.0.20 203.0.113.9
```

```text
IP 10.35.0.20 > 203.0.113.9: ICMP echo request, id 2053, seq 1, length 64
```

Bu `ip route get` ning bashorati to'g'ri ekanini ko'rsatadi: paket real ravishda B interfeysidan chiqdi.

### Protokol, port va suppress

TCP/443 ni alohida jadvalga yo'naltirish:

```bash
ip rule add ipproto tcp dport 443 lookup 200 pref 1050
ip route get 203.0.113.9 from 10.35.0.10 ipproto tcp dport 443
ip route get 203.0.113.9 from 10.35.0.10 ipproto tcp dport 80
```

```text
203.0.113.9 from 10.35.0.10 via 198.51.100.1 dev v35rb table 200 uid 0 
    cache 
203.0.113.9 from 10.35.0.10 via 192.0.2.1 dev v35ra uid 0 
    cache 
```

Bir manba, ikki port: 443 B orqali, 80 A orqali. Endi `suppress_prefixlength`. main'ga aniq yo'l qo'shamiz (`192.0.2.64/26`), main uchun suppress qoidasini 900 ga qo'yamiz va `10.35.0.10` ni to'liq 200-jadvalga yo'naltiramiz:

```bash
ip route add 192.0.2.64/26 via 192.0.2.1 dev v35ra
ip rule add lookup main suppress_prefixlength 0 pref 900
ip rule add from 10.35.0.10 lookup 200 pref 950
ip rule show
ip route get 192.0.2.70 from 10.35.0.10
ip route get 203.0.113.9 from 10.35.0.10
```

```text
0:	from all lookup local
900:	from all lookup main suppress_prefixlength 0
950:	from 10.35.0.10 lookup 200
1000:	from 10.35.0.20 lookup 200
1050:	from all ipproto tcp dport 443 lookup 200
1100:	from all fwmark 0x1 lookup 200
1200:	from 10.35.0.30 lookup 300
32766:	from all lookup main
32767:	from all lookup default
192.0.2.70 from 10.35.0.10 via 192.0.2.1 dev v35ra uid 0 
    cache 
203.0.113.9 from 10.35.0.10 via 198.51.100.1 dev v35rb table 200 uid 0 
    cache 
```

900-qoida main'ni 950-dan oldin ko'radi, lekin default'ni rad etadi: `203.0.113.9` uchun main'da faqat `/0` bor, u suppress qilindi va lookup 950-qoidaga o'tdi (B orqali). `192.0.2.70` uchun main'da `/26` yo'l bor, uning uzunligi 0 dan katta va u rad etilmadi: paket A orqali, aniq yo'l bilan ketdi. Bitta qoida ikki xulq beradi. Suppress default'ni jadvaldan "ko'rinmas" qiladi, aniqroq yo'llar esa ishlashda qoladi.

### Qoidalarning modeli

Haqiqiy kernel'ni nusxalash o'rniga uning mantiqini modelda qayta yozamiz. Quyidagi kod hozirgi laboratoriyadagi sozlamani aks ettiradi (faqat `from` va `fwmark` selektori bilan) va xuddi shu to'rtta paket uchun qaysi qoida, qaysi jadval va nexthop tanlanishini ko'rsatadi:

```net run
// Bu lesson'dagi haqiqiy `ip rule` / `ip route` sozlamasining modeli (ip rule faqat from va fwmark selektori bilan)
type Pkt = { src: string; dst: string; mark?: number };
type Rule = { pref: number; from?: string; fwmark?: number; table: string };
type Route = { dst: string; via: string };
const tables: Record<string, Route[]> = {
  main: [{ dst: "0.0.0.0/0", via: "192.0.2.1" }],      // ISP A
  "200": [{ dst: "0.0.0.0/0", via: "198.51.100.1" }],  // ISP B; "300" jadvali umuman yo'q
};
const rules: Rule[] = [
  { pref: 1000, from: "10.35.0.20/32", table: "200" },
  { pref: 1100, fwmark: 1, table: "200" },
  { pref: 1200, from: "10.35.0.30/32", table: "300" },
  { pref: 32766, table: "main" },
];

function lpm(routes: Route[], dst: string): Route | undefined {
  let best: Route | undefined;
  for (const r of routes) {
    const c = net.cidr(r.dst);
    if (c.contains(dst) && (!best || c.prefix > net.cidr(best.dst).prefix)) best = r;
  }
  return best;
}
function lookup(pkt: Pkt) {
  for (const rule of [...rules].sort((a, b) => a.pref - b.pref)) {
    if (rule.from && !net.cidr(rule.from).contains(pkt.src)) continue;
    if (rule.fwmark !== undefined && (pkt.mark ?? 0) !== rule.fwmark) continue;
    const r = lpm(tables[rule.table] ?? [], pkt.dst);
    if (!r) continue;                      // jadvalda yo'l yo'q: keyingi qoida
    return { qoida: rule.pref, jadval: rule.table, via: r.via };
  }
  return { qoida: "-", jadval: "-", via: "no route" };
}
const pkts: [string, Pkt][] = [
  ["10.35.0.10 (qoida yo'q)", { src: "10.35.0.10", dst: "203.0.113.9" }],
  ["10.35.0.20 (from qoidasi)", { src: "10.35.0.20", dst: "203.0.113.9" }],
  ["10.35.0.10, mark 1", { src: "10.35.0.10", dst: "203.0.113.9", mark: 1 }],
  ["10.35.0.30 (jadval 300 yo'q)", { src: "10.35.0.30", dst: "203.0.113.9" }],
];
net.table(pkts.map(([nom, p]) => ({ paket: nom, ...lookup(p) })));
```

```text
 paket                        | qoida | jadval | via
------------------------------+-------+--------+--------------
 10.35.0.10 (qoida yo'q)      | 32766 | main   | 192.0.2.1
 10.35.0.20 (from qoidasi)    | 1000  | 200    | 198.51.100.1
 10.35.0.10, mark 1           | 1100  | 200    | 198.51.100.1
 10.35.0.30 (jadval 300 yo'q) | 32766 | main   | 192.0.2.1
```

Model real `ip route get` bilan mos: `10.35.0.30` uchun qoida 32766 ga tushdi, chunki jadval 300 yo'q. Modelda jadval yo'qligi `tables[rule.table] ?? []` bilan ifodalangan: bo'sh ro'yxatda yo'l topilmaydi, `continue` esa keyingi qoidaga o'tkazadi.

### Javob qayerdan chiqadi (model)

Endi ikki provayderli serverning asimmetrik javobi muammosini modellaymiz. Har provayder kirishda source manzilni o'z bloki bilan solishtiradi. Server javobni oddiy routing bilan (default route A orqali) yoki `from <manzil> lookup <jadval>` bilan yo'naltiradi:

```net run
// Server ikki provayderga ulangan. Ikkala provayder ham kirishda source manzilni tekshiradi
// (faqat o'z blokidagi source'ga ruxsat): bu keng tarqalgan anti-spoofing filtri.
type Uplink = { nom: string; manzil: string; blok: string; gw: string };
const A: Uplink = { nom: "ISP A", manzil: "192.0.2.2", blok: "192.0.2.0/30", gw: "192.0.2.1" };
const B: Uplink = { nom: "ISP B", manzil: "198.51.100.2", blok: "198.51.100.0/30", gw: "198.51.100.1" };
const uplinks = [A, B];

// Javob chiqadigan uplink: oddiy routing faqat dst'ga qaraydi (default route A orqali);
// policy routing esa "from <manzil> lookup <jadval>" bilan source'ga qaraydi.
function egress(src: string, policy: boolean): Uplink {
  if (policy) return uplinks.find((u) => net.cidr(u.blok).contains(src)) ?? A;
  return A;
}
function reply(requestVia: Uplink, policy: boolean) {
  const src = requestVia.manzil;                 // javob so'rov kelgan manzildan chiqadi
  const out = egress(src, policy);
  const ispOtkazadimi = net.cidr(out.blok).contains(src);
  return { so_rov_keldi: requestVia.nom, javob_source: src, javob_chiqdi: out.nom, filtr: ispOtkazadimi ? "o'tdi" : "tashlandi" };
}
console.log("-- policy routing yo'q (faqat default route ISP A)");
net.table(uplinks.map((u) => reply(u, false)));
console.log("\n-- ip rule from <manzil> lookup <jadval> bor");
net.table(uplinks.map((u) => reply(u, true)));
```

```text
-- policy routing yo'q (faqat default route ISP A)
 so_rov_keldi | javob_source | javob_chiqdi | filtr
--------------+--------------+--------------+-----------
 ISP A        | 192.0.2.2    | ISP A        | o'tdi
 ISP B        | 198.51.100.2 | ISP A        | tashlandi

-- ip rule from <manzil> lookup <jadval> bor
 so_rov_keldi | javob_source | javob_chiqdi | filtr
--------------+--------------+--------------+-------
 ISP A        | 192.0.2.2    | ISP A        | o'tdi
 ISP B        | 198.51.100.2 | ISP B        | o'tdi
```

Policy routing'siz B ga kelgan so'rovning javobi A ga chiqadi va A filtri uni tashlaydi: bu yuqorida tasvirlangan "so'rov keladi, javob yo'q". `from` qoidasi bilan javob so'rov kelgan provayderdan qaytadi. Model soddalashtirilgan: u provayderning haqiqiy filtri qanday tuzilganini (strict uRPF, ACL yoki boshqa) bilmaydi, faqat "begona source tashlanadi" qoidasini ishlatadi. Real provayderda bu siyosat provayderdan provayderga farq qiladi, shuning uchun uni ularning hujjatidan yoki sinovdan bilib olish kerak.

### Mashq: ip rule lookup

Oxirgi qadam: qoida tanlash mantig'ini to'liq yozing. Starter'da `from`, `fwmark`, bo'sh jadvaldan keyingi qoidaga o'tish tayyor, qolgan uchta qismi (`ipproto`/`dport`, `action`, `suppress`) `TODO` bilan belgilangan.

```net run
type Pkt = { src: string; dst: string; mark?: number; proto?: "tcp" | "udp"; dport?: number };
type Rule = {
  pref: number; from?: string; fwmark?: number; ipproto?: "tcp" | "udp"; dport?: [number, number];
  table: string; suppress?: number; action?: "blackhole" | "unreachable" | "prohibit";
};
type Route = { dst: string; via: string };
type Tables = Record<string, Route[]>;

// jadval ichida longest prefix match
function lpm(routes: Route[], dst: string): Route | undefined {
  let best: Route | undefined;
  for (const r of routes) {
    const c = net.cidr(r.dst);
    if (c.contains(dst) && (!best || c.prefix > net.cidr(best.dst).prefix)) best = r;
  }
  return best;
}

// Natija: "<jadval>:<via>", "blackhole", "unreachable", "prohibit" yoki "no route"
function lookup(rules: Rule[], tables: Tables, pkt: Pkt): string {
  for (const rule of [...rules].sort((a, b) => a.pref - b.pref)) {
    if (rule.from && !net.cidr(rule.from).contains(pkt.src)) continue;
    if (rule.fwmark !== undefined && (pkt.mark ?? 0) !== rule.fwmark) continue;
    // TODO: ipproto va dport selektorlari (dport - [lo, hi] oraliq; paketda dport yo'q bo'lsa qoida mos kelmaydi)
    // TODO: action (blackhole, unreachable, prohibit): qoida mos kelsa lookup jadvalga qaramasdan shu natija bilan tugaydi
    const r = lpm(tables[rule.table] ?? [], pkt.dst);
    if (!r) continue;                                             // jadvalda yo'l yo'q (yoki jadval yo'q): keyingi qoida
    // TODO: suppress_prefixlength: topilgan yo'lning prefiks uzunligi rule.suppress dan katta bo'lmasa, qoida natijasi rad etiladi (keyingi qoidaga o'ting)
    return `${rule.table}:${r.via}`;
  }
  return "no route";
}

const tables: Tables = {
  main: [{ dst: "0.0.0.0/0", via: "192.0.2.1" }],
  "200": [{ dst: "0.0.0.0/0", via: "198.51.100.1" }],
};
const rules: Rule[] = [
  { pref: 1050, ipproto: "tcp", dport: [443, 443], table: "200" },
  { pref: 32766, table: "main" },
];
console.log(lookup(rules, tables, { src: "10.35.0.10", dst: "203.0.113.9", proto: "tcp", dport: 443 }));
console.log(lookup(rules, tables, { src: "10.35.0.10", dst: "203.0.113.9", proto: "tcp", dport: 80 }));
```

```net test
const T: Tables = {
  main: [{ dst: "0.0.0.0/0", via: "192.0.2.1" }, { dst: "192.0.2.64/26", via: "192.0.2.1" }],
  "200": [{ dst: "0.0.0.0/0", via: "198.51.100.1" }],
};
const RULES: Rule[] = [
  { pref: 900, table: "main", suppress: 0 },
  { pref: 950, from: "10.35.0.10/32", table: "200" },
  { pref: 1050, ipproto: "tcp", dport: [443, 443], table: "200" },
  { pref: 1200, from: "10.35.0.30/32", table: "300" },
  { pref: 1300, from: "10.35.0.99/32", table: "main", action: "blackhole" },
  { pref: 32766, table: "main" },
];
const L = (p: Pkt, rs: Rule[] = RULES) => lookup(rs, T, p);

check("from selektori: 10.35.0.10 jadval 200 ga", () => L({ src: "10.35.0.10", dst: "203.0.113.9" }) === "200:198.51.100.1");
check("ipproto + dport: TCP/443 jadval 200 ga, TCP/80 va UDP/443 main ga", () =>
  L({ src: "10.35.0.50", dst: "203.0.113.9", proto: "tcp", dport: 443 }) === "200:198.51.100.1" &&
  L({ src: "10.35.0.50", dst: "203.0.113.9", proto: "tcp", dport: 80 }) === "main:192.0.2.1" &&
  L({ src: "10.35.0.50", dst: "203.0.113.9", proto: "udp", dport: 443 }) === "main:192.0.2.1");
check("suppress_prefixlength 0: main'dagi default rad etiladi, aniqroq yo'l o'tadi", () =>
  L({ src: "10.35.0.10", dst: "192.0.2.70" }) === "main:192.0.2.1" && L({ src: "10.35.0.10", dst: "203.0.113.9" }) === "200:198.51.100.1");
check("jadvalda yo'l bo'lmasa (jadval 300 yo'q) keyingi qoidaga o'tadi", () => L({ src: "10.35.0.30", dst: "203.0.113.9" }) === "main:192.0.2.1");
check("blackhole qoidasi lookup'ni tugatadi", () => L({ src: "10.35.0.99", dst: "203.0.113.9" }) === "blackhole");
check("qoidalar massivdagi tartibga emas, pref bo'yicha tekshiriladi", () =>
  L({ src: "10.35.0.10", dst: "203.0.113.9" }, [...RULES].reverse()) === "200:198.51.100.1");
```

## Qachon qo'llamaslik kerak

- **Faqat manzilga qarab yo'naltirish yetarli bo'lsa.** Bitta provayder yoki oddiy statik route'lar uchun policy routing keraksiz murakkablik: har qo'shimcha qoida diagnostikani qiyinlashtiradi.
- **Yo'l tanlashni dinamik qilish kerak bo'lsa.** `ip rule` statik: provayder yiqilsa, qoida o'zi boshqa yo'lni topmaydi. Bunday holda routing daemon (BGP, 32-dars) yoki health check bilan jadvalni yangilovchi skript kerak. Statik ECMP va multipath uchun 34-darsga qarang.
- **Murakkab trafik sinflari uchun.** Ko'p fwmark qiymatlari, har biri o'z jadvali va firewall bilan qo'shilgan qoidalar tezda boshqarib bo'lmaydigan bo'ladi. Shunday vaziyatda aniq naqshni (masalan "VPN uchun suppress + bitta tunnel jadval") qayd qiling va sinab ko'ring.
- **Container va kubernetes'da CNI allaqachon qoida qo'yayotgan bo'lsa.** CNI plagini o'z `ip rule` qoidalarini qo'shishi mumkin: o'zingiznikini qo'shishdan oldin `ip rule show` ni ko'ring va pref to'qnashmasligiga ishonch hosil qiling. Man sahifasi har qoida uchun noyob pref tavsiya qiladi.

## Production'da

- **Diagnostika.** Birinchi buyruq: `ip rule show`. Keyin `ip route get <manzil> from <src>` (kerak bo'lsa `mark`, `ipproto`, `dport`) va natijada `table N` yozuvi bormi yoki yo'qmi qarang. Bu haqiqiy paket yubormasdan kernel qarorini ko'rsatadi. Tasdiqlash uchun `tcpdump -i <interfeys>`.
- **Qoidalarni saqlab qolish.** `ip rule add` qayta yuklashda yo'qoladi. Ularni tarmoq konfiguratsiya vositasiga (NetworkManager, systemd-networkd, netplan) yoki startup skriptiga yozing. Tekshirish: reboot'dan keyin `ip rule show` ni oldingisi bilan solishtiring.
- **Jadval nomlari.** Jadval raqami o'rniga nom ishlatish mumkin (man sahifasi `/etc/iproute2/rt_tables` faylini tilga oladi), lekin yaratilmagan raqamli jadval xato bermaydi, qoida jimgina o'tkazib yuboriladi. Qo'shgandan keyin `ip route show table <N>` bilan jadval borligini tekshiring.
- **rp_filter.** Policy routing sozlagach `sysctl net.ipv4.conf.all.rp_filter` va interfeys qiymatlarini tekshiring (hujjatga ko'ra kattasi ishlatiladi). Asimmetrik routing uchun hujjat loose (2) ni tavsiya qiladi.
- **Provayder filtrlari.** Provayderning source manzil filtri bor-yo'qligini bilib oling. Bor bo'lsa, har provayder bloki uchun `from` qoidasi shart.
- **fwmark ishlatilsa.** `tcp_fwmark_accept`, `fwmark_reflect` va `src_valid_mark` default o'chiq: javoblarda belgi kerak bo'lsa ularni aniq yoqing va sinang.

## Xulosa

- Policy routing: oddiy routing jadvali o'rniga RPDB, ya'ni `pref` bo'yicha o'sish tartibida ko'riladigan qoidalar ro'yxati. Standart qoidalar 0 (`local`), 32766 (`main`), 32767 (`default`).
- Qoida selektori (`from`, `fwmark`, `ipproto`, `dport`, `iif` va boshqalar) mos kelsa action bajariladi. Jadvalda yo'l topilsa lookup tugaydi. Yo'l topilmasa (jadval bo'sh yoki yo'q) lookup jimgina keyingi qoidaga o'tadi: laboratoriyada 300-jadval yo'q bo'lsa ham xato bermadi.
- `blackhole`, `unreachable`, `prohibit` jadvalga qaramasdan natija beradi va lookup'ni tugatadi.
- Ikki provayderli serverda javob so'rov kelgan provayderdan chiqishi uchun `from <manzil> lookup <jadval>` qoidasi kerak, aks holda provayderning source filtri javobni tashlaydi.
- `suppress_prefixlength 0` main'ning default route'ini rad etadi, aniqroq yo'llar qoladi.
- `rp_filter` strict bo'lsa asimmetrik routing paketlarni tashlaydi. fwmark'li sozlamalarda `src_valid_mark`, `tcp_fwmark_accept` va `fwmark_reflect` ham hisobga olinadi.
- Tekshirish: `ip rule show`, `ip route get ... from <src>`, `tcpdump`.
