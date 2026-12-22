---
n: 99
slug: debugging
title: 'Tarmoq debugging metodologiyasi: qatlam bo''yicha qidirish va tcpdump filtrlari'
summary: 'Tarmoq muammosini tizimli qidirish: belgini o''lchovga aylantirish, qatlam bo''yicha va yo''lni ikkiga bo''lib toraytirish, har qatlam uchun savol va asbob jadvali, xato belgisidan qatlamni topish (tez ECONNREFUSED, uzoq timeout, kech javob, ECONNRESET). curl -w bilan vaqtni DNS, connect va ttfb''ga bo''lish. tcpdump filtrlari (pcap-filter): host, port, tcp[tcpflags], baytlar bo''yicha ifodalar, greater, IPv6 cheklovi va muhim bayroqlar. Haqiqiy ushlangan uch holat (yopiq port, firewall drop, sekin server) va TTL bilan yo''lni bo''lish simulyatorda ko''rsatiladi.'
duration: 60
sources:
- id: pcap-filter
  note: tcp[tcpflags] va tcp-syn/tcp-rst/tcp-push nomlari, proto[expr:size] sintaksisi, less/greater (len <= va >=), portrange, 'port 80' va 'tcp port 80' farqi, IPv6'da transport offset ifodalari ishlamasligi
- id: tcpdump-man
  note: -n, -i any, -c, -w, -r, -s (standart 262144), -tt/-ttt/-tttt, -e, -X/-XX, -S, -Q, -v bayroqlari va Flags harflari ([S.] - SYN va ACK)
- id: man-ss
  note: ss bilan ulanish holatini tekshirish (production bo'limidagi ss -s va holat filtrlari)
- id: ip-sysctl
  note: tcp_syn_linear_timeouts (standart 4, SYN RTO'lar 1, 1, 1, 1, 1, 2, 4, ...), tcp_syn_retries (6), tcp_rto_min_us (200000)
quiz:
- q: Servisga ulanishda ilova 0 ms ichida `ECONNREFUSED` oldi. Server tomonda `tcpdump` nimani ko'rsatishi kutiladi?
  options:
  - '`SYN` ga javob yo''q, mijoz `SYN`ni 1 soniya oralig''ida qayta yuboradi'
  - '`SYN-ACK`, undan keyin mijozning `RST`i'
  - '`SYN`ga javoban server `RST+ACK` ([R.]) yuboradi'
  - '`SYN` serverga yetmaydi, oraliq router `ICMP time exceeded` yuboradi'
  answer: 2
  explain: '`ECONNREFUSED` - mijoz `SYN`iga javoban `RST` kelgani: host tirik, lekin portda tinglovchi yo''q (yoki firewall `reject` qiladi). Javobsiz qayta yuborilgan `SYN`lar timeout belgisi. `SYN-ACK` kelsa ulanish o''rnatilgan bo''lardi. `time exceeded` TTL tugaganda yuboriladi va bu holatga aloqasi yo''q.'
- q: '`curl -w` natijasi: `dns=0.000030 connect=0.000160 ttfb=2.400000 total=2.400400`. Qaysi xulosa to''g''ri?'
  options:
  - "DNS sekin: 2.4 soniyaning asosiy qismi nomni hal qilishga ketgan"
  - "Tarmoq va TCP joyida, 2.4 soniya esa asosan server javobini kutishga ketgan"
  - "Paket yo'qolgan: `SYN` bir necha marta qayta yuborilib, vaqt ketgan"
  - "TLS handshake sekin: sertifikat zanjirini tekshirish 2.4 s olgan"
  answer: 1
  explain: '`dns` va `connect` mikrosekundlar, demak nom va TCP ulanish yaxshi. Farq `ttfb`da: so''rov yuborilgandan keyin birinchi bayt 2.4 s da keldi. Yo''qolish `connect`ni oshirardi. HTTP (TLS yo''q) uchun TLS bosqichi umuman bo''lmaydi.'
- q: Server tomonda `tcpdump 'tcp[tcpflags] == tcp-syn'` bir xil mijoz porti va bir xil `seq` bilan 1 soniya oraliqda takrorlanayotgan `SYN`larni ko'rsatadi, `SYN-ACK` esa chiqmayapti. Eng to'g'ri keyingi qadam?
  options:
  - "Mijozning DNS sozlamasini tekshirish: takroriy `SYN` noto'g'ri IP'dan dalolat"
  - "Mijozda MTU'ni kamaytirish: takrorlanayotgan `SYN` yo'ldagi MTU'ga sig'mayapti"
  - "Load balancer'da keepalive'ni o'chirish: u eski ulanishni qayta ochyapti"
  - "Serverdagi `nft` qoidalari va backlog'ni tekshirish: `SYN` yetib kelgan"
  answer: 3
  explain: '`SYN` serverda ko''rindi, demak yo''l ishlayapti. Javob chiqmasa, host ichida paket tashlanayotgan joy qidiriladi: firewall `drop`, to''lgan SYN yoki accept queue (57-dars). DNS bu holatda allaqachon hal bo''lgan (IP bilan ulanilyapti), MTU `SYN` kabi kichik paketga ta''sir qilmaydi, keepalive o''rnatilmagan ulanishga aloqador emas.'
- q: '`tcpdump ''tcp[tcpflags] & tcp-syn != 0''` va `tcpdump ''tcp[tcpflags] == tcp-syn''` farqi nima?'
  options:
  - "Farq yo'q: ikkalasi ham `SYN` biti yoqilgan bir xil paketlarni tanlaydi"
  - "Birinchisi `SYN` va `SYN-ACK`ni, ikkinchisi sof `SYN`ni tanlaydi"
  - "Birinchisi mijoz yuborgan `SYN`ni, ikkinchisi `SYN` va `SYN-ACK`ni tanlaydi"
  - "Birinchisi IPv4'dagi `SYN`ni, `==` yozilgani esa IPv6'dagi `SYN`ni tanlaydi"
  answer: 1
  explain: '`& tcp-syn != 0` faqat `SYN` biti yoqilganini tekshiradi, boshqa bitlar qanday bo''lsa ham. `== tcp-syn` butun flag baytini solishtiradi: faqat `SYN`, `ACK`siz. Shuning uchun birinchisi `SYN-ACK`ni ham oladi. IPv6''da esa har ikkisi ham ishlamaydi (pcap-filter(7)).'
- q: Mijoz va server o'rtasida `ping` ishlaydi, 5 router orqali ulanish ba'zan osilib qoladi. `ping -c1 -M do -s 1472 <server>` javob bermaydi, `-s 1372` javob beradi. Eng ehtimoliy sabab?
  options:
  - "Yo'lda MTU 1500 dan kichik link bor, DF bitli katta paket u yerdan o'ta olmaydi"
  - "Server ilovasi sekin ishlayapti, shuning uchun katta javoblarda `ttfb` o'sadi"
  - "DNS keshi eskirgan va katta so'rovlar boshqa, sekin serverga yo'naltirilyapti"
  - "`tcp_syn_linear_timeouts` juda katta, shuning uchun qayta yuborish kechikyapti"
  answer: 0
  explain: DF bilan yuborilgan katta paket yo'qolib, kichigi o'tishi yo'l MTU'si kichikligining klassik belgisi (20-dars). Ilova sekinligi `ping`ga ta'sir qilmaydi. DNS ping'da IP bilan sinalganda ishtirok etmaydi. SYN timer'lari ma'lumot paketlari o'lchamiga aloqador emas.
- q: '`tcpdump -nn -ttt -r x.pcap` da so''rov va javob orasida `00:00:01.000911` oralig''i bor, undan oldin va keyin barcha oraliqlar mikrosekundlar. Bu oraliq nimani anglatadi va nega?'
  options:
  - "Tarmoq kechikishi: signal Toshkentdan Frankfurtgacha borishiga 1 soniya ketgan"
  - "Mijoz sekin ishlagan: javobga `ACK` yuborishni 1 soniyaga kechiktirib turgan"
  - "Server ilovasi so'rovni 1 soniya ishlagan, `ACK` esa darhol kelgan"
  - "Paket yo'qolgan va TCP uni RTO tugagach, 1 soniyadan keyin qayta yuborgan"
  answer: 2
  explain: 'Agar yo''qolish bo''lganida bir xil `seq` qayta yuborilgan qator ko''rinardi. Bu yerda serverning bo''sh `ACK`i mikrosekundlarda keldi (kernel so''rovni qabul qilgan), ma''lumotli javob esa 1 soniyadan keyin: ilova ishlagan vaqt. Propagation kechikish 1 soniya bo''la olmaydi, mijoz esa so''rovni yuborgan va javobni kutayotgan.'
task:
  title: pcap'dan diagnoz
  prompt: |-
    `diagnose(pcap)` funksiyasini yozing. Argument - `tcpdump -w` bilan yozilgan pcap fayl baytlari (bir ulanishga tegishli). Funksiya quyidagilardan birini qaytaradi:

    - `"refused"` - server tomondan `RST` kelgan;
    - `"blackhole"` - server tomondan umuman paket yo'q (faqat mijoz yuborgan `SYN`lar);
    - `"server-slow"` - handshake bor, mijozning birinchi ma'lumotli paketidan (so'rov) keyin serverning birinchi ma'lumotli paketi (javob) kamida 0.5 soniyadan keyin kelgan;
    - `"ok"` - qolgan holatlar.

    Mijoz manzili - birinchi paketning manba manzili. Testlar sizning kodingizni starterdagi ikki namunadan tashqari yana ikkita haqiqiy ushlash bilan tekshiradi.
  lang: ts
  starter: |
    const refused = net.hex(`
      a1b2c3d400020004000000000000000000040000000000016b216399000b00ec
      0000004a0000004a32a16a195e3e8ac9964e01f908004500003c655640004006
      80e0c633640ac6336414b372238204c27ea900000000a002faf054b400000204
      05b40402080a9b2a5484000000000103030a6b216399000b0105000000360000
      00368ac9964e01f932a16a195e3e080045000028000040004006e64ac6336414
      c633640a2382b3720000000004c27eaa5014000000ea0000`);
    const blackhole = net.hex(`
      a1b2c3d400020004000000000000000000040000000000016b21639c0004a9c8
      0000004a0000004a32a16a195e3e8ac9964e01f908004500003cff8740004006
      e6aec633640ac63364149d181f911f3910d800000000a002faf054b400000204
      05b40402080a20c2a871000000000103030a6b21639d0004d4020000004a0000
      004a32a16a195e3e8ac9964e01f908004500003cff8840004006e6adc633640a
      c63364149d181f911f3910d800000000a002faf054b40000020405b40402080a
      20c2ac64000000000103030a6b21639e000532170000004a0000004a32a16a19
      5e3e8ac9964e01f908004500003cff8940004006e6acc633640ac63364149d18
      1f911f3910d800000000a002faf054b40000020405b40402080a20c2b0640000
      00000103030a6b21639f000590cb0000004a0000004a32a16a195e3e8ac9964e
      01f908004500003cff8a40004006e6abc633640ac63364149d181f911f3910d8
      00000000a002faf054b40000020405b40402080a20c2b464000000000103030a`);

    type Verdict = "ok" | "refused" | "blackhole" | "server-slow";

    // pcap baytlarini o'qib, ulanish nega ishlamayotganini (yoki nega sekin ekanini) aytadi.
    function diagnose(pcap: Uint8Array): Verdict {
      const cap = net.pcap.parse(pcap);
      const pkts = cap.packets.map((p) => {
        const ip = net.ipv4.decode(net.ethernet.decode(p.data).payload);
        const tcp = net.tcp.decode(ip.payload, ip);
        return { ts: p.ts, from: ip.src, rst: tcp.flags.RST, len: tcp.payload.length };
      });
      const client = pkts[0].from;
      // TODO: server tomondan RST kelsa "refused"; server umuman javob bermasa "blackhole";
      // so'rovdan keyin birinchi javob ma'lumoti 500 ms dan keyin kelsa "server-slow"; aks holda "ok".
      return "ok";
    }

    console.log("refused  :", diagnose(refused));
    console.log("blackhole:", diagnose(blackhole));
  solution: |
    const refused = net.hex(`
      a1b2c3d400020004000000000000000000040000000000016b216399000b00ec
      0000004a0000004a32a16a195e3e8ac9964e01f908004500003c655640004006
      80e0c633640ac6336414b372238204c27ea900000000a002faf054b400000204
      05b40402080a9b2a5484000000000103030a6b216399000b0105000000360000
      00368ac9964e01f932a16a195e3e080045000028000040004006e64ac6336414
      c633640a2382b3720000000004c27eaa5014000000ea0000`);
    const blackhole = net.hex(`
      a1b2c3d400020004000000000000000000040000000000016b21639c0004a9c8
      0000004a0000004a32a16a195e3e8ac9964e01f908004500003cff8740004006
      e6aec633640ac63364149d181f911f3910d800000000a002faf054b400000204
      05b40402080a20c2a871000000000103030a6b21639d0004d4020000004a0000
      004a32a16a195e3e8ac9964e01f908004500003cff8840004006e6adc633640a
      c63364149d181f911f3910d800000000a002faf054b40000020405b40402080a
      20c2ac64000000000103030a6b21639e000532170000004a0000004a32a16a19
      5e3e8ac9964e01f908004500003cff8940004006e6acc633640ac63364149d18
      1f911f3910d800000000a002faf054b40000020405b40402080a20c2b0640000
      00000103030a6b21639f000590cb0000004a0000004a32a16a195e3e8ac9964e
      01f908004500003cff8a40004006e6abc633640ac63364149d181f911f3910d8
      00000000a002faf054b40000020405b40402080a20c2b464000000000103030a`);

    type Verdict = "ok" | "refused" | "blackhole" | "server-slow";

    // pcap baytlarini o'qib, ulanish nega ishlamayotganini (yoki nega sekin ekanini) aytadi.
    function diagnose(pcap: Uint8Array): Verdict {
      const cap = net.pcap.parse(pcap);
      const pkts = cap.packets.map((p) => {
        const ip = net.ipv4.decode(net.ethernet.decode(p.data).payload);
        const tcp = net.tcp.decode(ip.payload, ip);
        return { ts: p.ts, from: ip.src, rst: tcp.flags.RST, len: tcp.payload.length };
      });
      const client = pkts[0].from;
      const server = pkts.filter((p) => p.from !== client);
      if (server.some((p) => p.rst)) return "refused";
      if (server.length === 0) return "blackhole";
      const req = pkts.find((p) => p.from === client && p.len > 0);
      const resp = req && server.find((p) => p.len > 0 && p.ts > req.ts);
      if (req && resp && resp.ts - req.ts >= 0.5) return "server-slow";
      return "ok";
    }

    console.log("refused  :", diagnose(refused));
    console.log("blackhole:", diagnose(blackhole));
  solutionNotes: |-
    - Mijozni birinchi paketning manbasidan aniqlaymiz, qolgan paketlar server tomoni. Barcha qaror shu ikki guruhga qarab olinadi.
    - Tartib muhim: avval `RST` (aniq belgi), keyin "server paketi yo'q", faqat shundan keyin vaqt bo'yicha tahlil. Tartib teskari bo'lsa `refused` ham `blackhole` bo'lib ketishi mumkin.
    - `ts` sekundlarda (kasr bilan), shuning uchun chegara 0.5 soniya. Birinchi ma'lumotli server paketini so'rovdan KEYIN qidirish kerak, aks holda handshake paketlari adashtiradi (ularning `len`i 0, shuning uchun `len > 0` sharti ham shart).
    - Bu mantiq `tcpdump -ttt` ni ko'z bilan o'qishning avtomatlashtirilgan ko'rinishi: kim jim va qancha vaqt.
  checklist:
  - Server tomonda `RST` bor bo'lsa `refused`
  - Server tomondan hech narsa yo'q bo'lsa `blackhole`
  - So'rov va javob ma'lumotli paketlari (`payload > 0`) aniqlanadi, bo'sh `ACK`lar hisobga olinmaydi
  - Javob so'rovdan keyingi birinchi ma'lumotli server paketi, farq 0.5 s dan katta bo'lsa `server-slow`
  - Tez javobli ulanish `ok` qaytaradi
---

## Muammo

Kechqurun monitoring "treker API sekin" deb signal beradi. Jamoada besh xil taxmin: DNS, ma'lumotlar bazasi, load balancer, firewall, Node.js event loop. Har kim o'zi yaqin bilgan joyni tekshiradi, ikki soatdan keyin ham javob yo'q. Ilova logida esa faqat `ETIMEDOUT` yoki "so'rov 3 soniya oldi".

Muammo asbob yetishmasligida emas: bu kursning 7-darsida ko'rgan `ping`, `ss`, `dig`, `curl` yetarli. Muammo tartibda: bitta belgi (timeout) o'nlab sabablarga ega, tasodifiy tekshiruvlar esa har gal boshqa joyni ko'rsatadi. Tizimli yondashuv savolni toraytiradi: har qadam bitta qatlamni yoki yo'lning yarmini chiqarib tashlaydi. Bu darsda shu tartib va uning asosiy qurolini, `tcpdump` filtrlarini ko'ramiz.

## Asosiy g'oya

### Uch qoida

1. **Belgini o'lchovga aylantiring.** "Sekin" - bu o'lchov emas. "Ulanish o'rnatish 1 soniya oldi" yoki "ulanish 0 ms da `ECONNREFUSED` bilan tugadi" - o'lchov. Birinchi qadam: xato matni, vaqt qayerda ketgani, qaysi manzildan qaysi manzilga.
2. **Qatlam bo'yicha bo'ling.** Har qatlam o'zidan pastdagi qatlamlar ishlayotganini taxmin qiladi: HTTP so'rov TCP ulanishsiz bo'lmaydi, TCP ulanish IP yetkazib berishsiz. Shuning uchun bitta qadam butun pastki qatlamlarni tasdiqlaydi yoki rad etadi. Yo'l uzun bo'lsa (client, router'lar, load balancer, server) uni ham o'rtasidan ikkiga bo'ling (divide and conquer): o'rtadagi hop'gacha ishlasa, muammo ikkinchi yarmida.
3. **Bir vaqtda bitta narsani o'zgartiring va farazni bitta o'lchov bilan tekshiring.** "Ehtimol MTU" degan faraz uchun `ping -M do -s ...`, "ehtimol firewall" uchun server tomonda `tcpdump`: paket keldimi, yo'qmi.

### Qatlamlar bo'yicha savollar

Pastdan yuqoriga ketma-ketlik. Har qatorda: savol, asbob va yaxshi javob qanday ko'rinadi.

| Qatlam | Savol | Asbob | Javob |
|---|---|---|---|
| Link | Interfeys ko'tarilganmi, xato bormi? | `ip -br link`, `ip -s link` | `UP`, `errors`/`dropped` o'smayapti |
| IP manzil | Manzil bormi, to'g'rimi? | `ip -br addr` | kutilgan prefix |
| Qo'shni (L2) | Keyingi hop MAC manzili topildimi? | `ip neigh` | `REACHABLE`/`STALE`, `FAILED` emas (10-dars) |
| Routing | Paket qaysi interfeys va gateway orqali ketadi? | `ip route get <manzil>` | kutilgan `dev` va `via` (19-dars) |
| IP yetib borish | Manzilga yetamizmi, qayergacha? | `ping`, `traceroute`, `mtr` | javob bor; `traceroute` oxirigacha (22-dars) |
| MTU | Katta paket o'tadimi? | `ping -M do -s <o'lcham>` | javob bor (14, 20-darslar) |
| Nom | Nom to'g'ri IP'ga o'giriladimi, qancha vaqtda? | `dig` | to'g'ri javob, kichik vaqt (71-dars) |
| TCP | Ulanish o'rnatiladimi? | `curl -v`, `nc -vz`, `ss`, `tcpdump` | `SYN`, `SYN-ACK`, `ACK` (40-dars) |
| TLS | Handshake tugaydimi? | `openssl s_client` | sertifikat zanjiri to'g'ri (91-dars) |
| HTTP | Server javob beradimi, qancha vaqtda? | `curl -w` | kutilgan status, `ttfb` |

Bu ro'yxatni mexanik bajarish shart emas. Tajriba bilan belgidan to'g'ri qatlamga sakraysiz. Quyidagi jadval shu sakrashni qisqartiradi.

### Belgidan qatlamga

| Belgi | Paketda nima ko'rinadi | Ehtimoliy joy |
|---|---|---|
| Darhol `ECONNREFUSED` (millisekundlar) | `SYN` ga `RST` qaytadi | manzil to'g'ri, host tirik, portda hech kim tinglamayapti (yoki firewall `reject` qilyapti) |
| Uzoq `ETIMEDOUT` / "connect timeout" | `SYN` qayta yuboriladi, javob yo'q | paket yo'lda yo'qolyapti: firewall `drop`, routing, uzilgan yo'l, server `SYN`ni ko'rmayapti (57-dars: backlog) |
| Ulanish o'rnatiladi, javob kechikadi | `SYN-ACK` tez, so'rovdan keyin uzoq pauza | server ilovasi sekin (DB, lock, GC), tarmoq emas |
| Ulanish o'rnatiladi, kichik so'rovlar tez, katta javoblar osiladi | katta segmentlar qayta yuboriladi | MTU/PMTUD (20-dars) yoki yo'qolish (44-dars) |
| `ECONNRESET` | `RST` ulanish o'rtasida | server yoki oraliq qurilma (proxy, load balancer, NAT) ulanishni uzdi (47, 63-darslar) |
| Faqat ba'zi so'rovlar sekin, kechikish 200 ms, 1 s yoki 5 s ga to'g'ri keladi | qayta yuborishlar | RTO (44-dars), SYN qayta yuborish, DNS timeout |

Oxirgi qator muhim: **qiymatlarning o'zi diagnoz beradi.** 200 ms atrofidagi kechikish Linux'ning minimal RTO'siga (`tcp_rto_min_us` standart 200000 mikrosekund) yoki delayed ACK'ka (46-dars) to'g'ri keladi, 1 s - SYN uchun boshlang'ich RTO, 5 s - glibc resolver'ning standart timeout'i (`resolv.conf(5)`, 71-dars).

### Vaqtni bo'lish

Ilova darajasida "so'rov 1 soniya oldi" qatlamlarga ajratilmasa yordam bermaydi. `curl -w` har bosqich tugagan vaqtni beradi. Ikkita endpoint: biri darhol, biri server tomonda 1 soniya kutadigan. Ikkalasi bir xil serverda, bir xil tarmoqda.

```bash
cat > fmt.txt <<'EOF'
dns=%{time_namelookup} connect=%{time_connect} ttfb=%{time_starttransfer} total=%{time_total}\n
EOF
curl -s -o /dev/null -w @fmt.txt http://198.51.100.20:8080/slow
curl -s -o /dev/null -w @fmt.txt http://198.51.100.20:8080/
```

```text
dns=0.000028 connect=0.000157 ttfb=1.002795 total=1.002888
dns=0.000032 connect=0.000165 ttfb=0.001206 total=0.001251
```

Ikkala holatda `dns` va `connect` mikrosekundlar: tarmoq va nom aybdor emas. Farq `ttfb` (birinchi baytgacha vaqt) da: 1.0028 s ga qarshi 1.2 ms. Demak so'rov serverga yetgan, javob serverda 1 soniya kechikkan. Bu bitta o'lchov DNS, routing va TCP'ni chiqarib tashladi. Agar `connect` katta bo'lganda edi, `tcpdump` bilan `SYN` qayta yuborilayotganini tekshirardik.

## Chuqurroq: tcpdump filtrlari

`tcpdump` ning kuchi filtrda. Filtr (BPF, pcap-filter(7)) kernel ichida ishlaydi: kerak bo'lmagan paketlar umuman dasturga yetmaydi. Shuning uchun ish serverida yuqori trafik bo'lganda ham aniq filtr bilan ushlash xavfsiz, filtrsiz esa paketlar tashlanadi.

### Asosiy primitiv'lar

- **Manzil:** `host 198.51.100.20`, `net 198.51.100.0/24`. Yo'nalish: `src host ...`, `dst host ...`. Yo'nalish ko'rsatilmasa `src or dst`.
- **Port:** `port 8080`, `dst port 8081`, `portrange 6000-6008`. Eslatma: `port 80` o'zi `(tcp or udp or sctp) port 80` degani; faqat TCP kerak bo'lsa `tcp port 80`.
- **Protokol:** `tcp`, `udp`, `icmp`, `arp`, `esp`. Mantiq: `and`, `or`, `not` va qavslar (shell uchun filtrni bitta qo'shtirnoqqa oling).
- **Uzunlik:** `less N` va `greater N`: paket uzunligi `<= N` yoki `>= N` (link header bilan).

### Baytlar bo'yicha filtr: proto[offset:size]

Tayyor primitiv yetmasa, istalgan sarlavha baytini o'qiy olasiz: `proto[offset:size]`, `size` 1, 2 yoki 4 (kelishuv bo'yicha 1). Offset sarlavha boshidan sanaladi: `tcp[0]` TCP header'ning birinchi baytidan, `ip[6:2]` IP header'ning 6-baytidan boshlab 2 bayt (flags va fragment offset).

- **TCP flag'lar:** `tcp[tcpflags]` TCP header'ning 13-bayti (flag'lar). Nomlar: `tcp-fin`, `tcp-syn`, `tcp-rst`, `tcp-push`, `tcp-ack`, `tcp-urg`. Ikki xil shakl bor va ular farq qiladi:
  - `tcp[tcpflags] & tcp-syn != 0` - `SYN` biti yoqilgan har qanday paket (`SYN` va `SYN-ACK`);
  - `tcp[tcpflags] == tcp-syn` - faqat `SYN` yoqilgan (ya'ni faqat mijozning birinchi paketi, `ACK`siz).
- **Ilova ma'lumoti:** TCP payload boshlanishi TCP header uzunligiga bog'liq (options bor-yo'qligi), shuning uchun offset hisoblanadi: `tcp[((tcp[12] & 0xf0) >> 2):4]` payload'ning birinchi 4 baytini beradi. `= 0x47455420` ("GET ") bo'lsa, HTTP GET so'rovlar.
- **IPv4 fragmentlar:** `ip[6:2] & 0x1fff != 0` fragment offset noldan farqli paketlar (fragmentatsiya bo'lgan).

**IPv6 haqida ogohlantirish:** pcap-filter(7) bo'yicha `tcp[0]` kabi ifodalar IPv6 paketlarda ishlamaydi, `tcp`, `udp`, `icmp` so'zlari ham IPv6'ni tanimaydi. IPv6 uchun `ip6`, `icmp6` va `ip6 protochain` ishlatiladi.

### tcpdump bayroqlari

- `-nn` - manzil va port nomlarga o'girilmaydi: teskari DNS so'rovlari yuborilmaydi, chiqish tezroq va aniqroq.
- `-i any` - Linux'da barcha interfeyslar; lekin link header boshqacha bo'ladi, shuning uchun `-e` bilan MAC ko'rib bo'lmaydi. Aniq interfeys afzal.
- `-c N` - N paketdan keyin to'xtash, `-w fayl.pcap` - faylga yozish, `-r fayl.pcap` - fayldan o'qish va filtr qo'llash.
- `-ttt` - har qatorda oldingi paketdan o'tgan vaqt; `-tttt` - sana va vaqt. Sekin so'rovni qidirishda `-ttt` eng foydali: katta qiymat darhol ko'rinadi.
- `-s` - saqlanadigan bayt (snaplen); standart 262144, ya'ni butun paket.
- `-X`/`-XX` - hex va ASCII (`-XX` link header bilan); `-S` - mutlaq sequence raqamlar; `-v` - IP header maydonlari (TTL, ID); `-Q in|out` - yo'nalish (hamma platformada emas); `-e` - MAC manzillar.
- `Flags [S.]` ni o'qish: `S` - SYN, `.` - ACK, `P` - PSH, `F` - FIN, `R` - RST. `[S.]` - SYN va ACK, ya'ni server javobi.

### Qayerda ushlash kerak

Paket yo'qolishida "yuboruvchi chiqardi, qabul qiluvchi oldi" juftligi hal qiladi. Mijoz va serverda bir vaqtda ushlang: paket mijozda chiqib, serverda ko'rinmasa, yo'lda yo'qolgan. Ikkalasida ham ko'rinsa-yu ilova javob bermasa, muammo host ichida (firewall, ilova). Konteyner va namespace'larda (96-dars) interfeys tegishli namespace ichida bo'lishi kerak: `ip netns exec <ns> tcpdump ...`.

## Misol: uch holatni paketdan ajratish

Ikki namespace (`198.51.100.10` mijoz, `198.51.100.20` server). Serverda 8080 portda HTTP, 8081 portga kelgan `SYN`lar `nft` bilan tashlanadi, 9090 portda hech kim tinglamaydi:

```bash
ip netns exec l99s nft add table inet l99f
ip netns exec l99s nft 'add chain inet l99f in { type filter hook input priority 0; }'
ip netns exec l99s nft add rule inet l99f in tcp dport 8081 drop
ip netns exec l99c curl -s -m4 -o /dev/null http://198.51.100.20:8081/    # exit 28 (timeout)
ip netns exec l99c curl -s -m3 -o /dev/null http://198.51.100.20:9090/    # exit 7 (refused)
```

Ilova nuqtai nazaridan ikkalasi ham "ulanib bo'lmadi". Paketda esa butunlay boshqa (har holda `-ttt` bilan):

```text
== 9090 (tinglovchi yo'q)
 00:00:00.000000 IP 198.51.100.10.45938 > 198.51.100.20.9090: Flags [S], seq 79855273, win 64240, length 0
 00:00:00.000025 IP 198.51.100.20.9090 > 198.51.100.10.45938: Flags [R.], seq 0, ack 79855274, win 0, length 0
== 8081 (firewall drop)
 00:00:00.000000 IP 198.51.100.10.40216 > 198.51.100.20.8081: Flags [S], seq 523833560, win 64240, length 0
 00:00:01.010810 IP 198.51.100.10.40216 > 198.51.100.20.8081: Flags [S], seq 523833560, win 64240, length 0
 00:00:01.024085 IP 198.51.100.10.40216 > 198.51.100.20.8081: Flags [S], seq 523833560, win 64240, length 0
 00:00:01.024244 IP 198.51.100.10.40216 > 198.51.100.20.8081: Flags [S], seq 523833560, win 64240, length 0
```

(`options` maydoni qisqartirilgan.) Birinchi holat: `SYN`ga 25 mikrosekundda `RST+ACK` qaytdi: server tirik, port yopiq. Ikkinchi holatda hech kim javob bermaydi; mijoz bir xil `SYN`ni (bir xil `seq`) 1 soniya atrofidagi oraliqda qayta yuboradi. Ikkinchi `-ttt` qiymatlari 1.01, 1.02, 1.02 s: oraliq oshmayapti. Bu Linux'ning yangi xatti-harakati: `net.ipv4.tcp_syn_linear_timeouts` ning standart qiymati 4, ya'ni dastlabki to'rt qayta yuborish chiziqli (1 s oralig'ida), undan keyin exponential backoff boshlanadi (ip-sysctl hujjatida shunday: 1, 1, 1, 1, 1, 2, 4, ...). Bu yadroda (6.18) sysctl shunday:

```bash
sysctl net.ipv4.tcp_syn_linear_timeouts net.ipv4.tcp_syn_retries
```

```text
net.ipv4.tcp_syn_linear_timeouts = 4
net.ipv4.tcp_syn_retries = 6
```

Qiymatlarni o'z yadroingizda `sysctl` bilan tekshiring. Endi shu ushlangan faylni laboratoriyada o'qiymiz. Eslatma: Linux `tcpdump` pcap faylni little-endian yozadi. Bu va keyingi fayllarning sarlavhalari big-endian'ga o'tkazilgan (paket baytlari o'zgarmagan). pcap formati ikkala tartibni ham qabul qiladi: fayl boshidagi magic qiymat (`a1b2c3d4` yoki `d4c3b2a1`) o'quvchiga qaysi tartib ishlatilganini aytadi (pcap-savefile(5)).

```net run
const blackhole = net.hex(`
  a1b2c3d400020004000000000000000000040000000000016b21639c0004a9c8
  0000004a0000004a32a16a195e3e8ac9964e01f908004500003cff8740004006
  e6aec633640ac63364149d181f911f3910d800000000a002faf054b400000204
  05b40402080a20c2a871000000000103030a6b21639d0004d4020000004a0000
  004a32a16a195e3e8ac9964e01f908004500003cff8840004006e6adc633640a
  c63364149d181f911f3910d800000000a002faf054b40000020405b40402080a
  20c2ac64000000000103030a6b21639e000532170000004a0000004a32a16a19
  5e3e8ac9964e01f908004500003cff8940004006e6acc633640ac63364149d18
  1f911f3910d800000000a002faf054b40000020405b40402080a20c2b0640000
  00000103030a6b21639f000590cb0000004a0000004a32a16a195e3e8ac9964e
  01f908004500003cff8a40004006e6abc633640ac63364149d181f911f3910d8
  00000000a002faf054b40000020405b40402080a20c2b464000000000103030a`);

const cap = net.pcap.parse(blackhole);
let prev = cap.packets[0].ts;
const rows = cap.packets.map((p, i) => {
  const ip = net.ipv4.decode(net.ethernet.decode(p.data).payload);
  const tcp = net.tcp.decode(ip.payload, ip);
  const row = { n: i + 1, t_ms: +((p.ts - cap.packets[0].ts) * 1000).toFixed(0), oldingidan_ms: +((p.ts - prev) * 1000).toFixed(0),
    yo_nalish: `${ip.src}:${tcp.srcPort} > ${ip.dst}:${tcp.dstPort}`, flag: tcp.flagString, seq: tcp.seq };
  prev = p.ts;
  return row;
});
net.table(rows);
const fromServer = cap.packets.filter((p) => net.ipv4.decode(net.ethernet.decode(p.data).payload).src === "198.51.100.20").length;
console.log(`server paketlari: ${fromServer}, SYN'lar: ${rows.length}`);
```

```text
 n | t_ms | oldingidan_ms | yo_nalish                                | flag | seq
---+------+---------------+------------------------------------------+------+-----------
 1 | 0    | 0             | 198.51.100.10:40216 > 198.51.100.20:8081 | S    | 523833560
 2 | 1011 | 1011          | 198.51.100.10:40216 > 198.51.100.20:8081 | S    | 523833560
 3 | 2035 | 1024          | 198.51.100.10:40216 > 198.51.100.20:8081 | S    | 523833560
 4 | 3059 | 1024          | 198.51.100.10:40216 > 198.51.100.20:8081 | S    | 523833560
server paketlari: 0, SYN'lar: 4
```

Jadval hammasini aytadi: bitta ulanish (bir xil port va `seq`), 4 ta `SYN`, server paketlari 0. Qayta yuborish oraliqlari 1011, 1024, 1024 ms. Server hech narsa jo'natmagan: `RST` ham, `SYN-ACK` ham. Port yopiq bo'lganda server `RST` qaytargan edi. Bu yerda umuman javob yo'q: demak paketlar serverga yetmayapti yoki server ularni jim tashlayapti (`drop`).

### Yo'lni ikkiga bo'lish

Bir nechta router orqali yo'lda uzilgan link bor. `ping` har bir qadamda TTL'ni bittadan oshirib yuborish (`traceroute` usuli, 22-dars) uzilish joyini topadi. Simulyatorda:

```net run
function path(downAt: number) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("a", { ip: "10.99.0.2/24", gateway: "10.99.0.1" });
  const r1 = sim.router("r1"), r2 = sim.router("r2"), r3 = sim.router("r3");
  const b = sim.host("b", { ip: "10.99.3.2/24", gateway: "10.99.3.1" });
  const links = [
    sim.connect(a, r1, { delay: 2 }, { b: "10.99.0.1/24" }).link,
    sim.connect(r1, r2, { delay: 2 }, { a: "10.99.1.1/24", b: "10.99.1.2/24" }).link,
    sim.connect(r2, r3, { delay: 2 }, { a: "10.99.2.1/24", b: "10.99.2.2/24" }).link,
    sim.connect(r3, b, { delay: 2 }, { a: "10.99.3.1/24" }).link,
  ];
  r1.route("10.99.2.0/23", "10.99.1.2");
  r2.route("10.99.3.0/24", "10.99.2.2"); r2.route("10.99.0.0/24", "10.99.1.1");
  r3.route("10.99.0.0/23", "10.99.2.1");
  if (downAt >= 0) links[downAt].up = false;
  return { sim, a };
}
function probe(downAt: number) {
  const rows: object[] = [];
  for (let ttl = 1; ttl <= 5; ttl++) {
    const { sim, a } = path(downAt);
    let res = "javob yo'q";
    a.ping("10.99.3.2", { ttl }, (x) => (res = `${x.type} dan ${x.from}`));
    sim.run({ until: 500 });
    rows.push({ ttl, natija: res });
  }
  net.table(rows);
}
console.log("sog'lom yo'l:");
probe(-1);
console.log("r2-r3 link uzilgan:");
probe(2);
```

```text
sog'lom yo'l:
 ttl | natija
-----+-----------------------------
 1   | time-exceeded dan 10.99.0.1
 2   | time-exceeded dan 10.99.1.2
 3   | time-exceeded dan 10.99.2.2
 4   | echo-reply dan 10.99.3.2
 5   | echo-reply dan 10.99.3.2
r2-r3 link uzilgan:
 ttl | natija
-----+-----------------------------
 1   | time-exceeded dan 10.99.0.1
 2   | time-exceeded dan 10.99.1.2
 3   | javob yo'q
 4   | javob yo'q
 5   | javob yo'q
```

Sog'lom yo'lda TTL 1, 2, 3 da har router `time-exceeded` qaytaradi, TTL 4 da manzilning o'zi javob beradi. `r2-r3` uzilganda TTL 3 dan boshlab javob yo'q: oxirgi javob bergan hop `10.99.1.2` (r2), demak uzilish r2 dan keyingi link'da. Bu mantiq `mtr` va `traceroute` ning ham asosi: javob berishdan to'xtagan joydan keyingi bo'lak gumonli. (Haqiqiy tarmoqda ba'zi router'lar `time-exceeded`ni umuman yubormaydi yoki cheklaydi, shuning uchun "javob yo'q" doim uzilish degani emas: keyingi hop'larda javob qaytishi uni inkor etadi.)

### Filtr qanday ishlaydi

`tcpdump` filtri har paketga bayt darajasida qo'llanadi. 4-6 paketli kichik namuna ustida (so'rov `/slow` endpoint'iga) uning "ichini" ko'ramiz:

```net run
const slow = net.hex(`
  a1b2c3d400020004000000000000000000040000000000016b2163a2000db1f2
  0000004a0000004a32a16a195e3e8ac9964e01f908004500003c25af40004006
  c087c633640ac6336414eb861f90d3d3450700000000a002faf054b400000204
  05b40402080a63ff749a000000000103030a6b2163a2000db2120000004a0000
  004a8ac9964e01f932a16a195e3e08004500003c000040004006e636c6336414
  c633640a1f90eb86b0894f89d3d34508a012fe8854b40000020405b40402080a
  dfede91463ff749a0103030a6b2163a2000db21f000000420000004232a16a19
  5e3e8ac9964e01f908004500003425b040004006c08ec633640ac6336414eb86
  1f90d3d34508b0894f8a8010003f54ac00000101080a63ff749adfede9146b21
  63a2000db25d000000970000009732a16a195e3e8ac9964e01f9080045000089
  25b140004006c038c633640ac6336414eb861f90d3d34508b0894f8a8018003f
  550100000101080a63ff749adfede914474554202f736c6f7720485454502f31
  2e310d0a486f73743a203139382e35312e3130302e32303a383038300d0a5573
  65722d4167656e743a206375726c2f382e352e300d0a4163636570743a202a2f
  2a0d0a0d0a6b2163a2000db26200000042000000428ac9964e01f932a16a195e
  3e080045000034ae664000400637d8c6336414c633640a1f90eb86b0894f8ad3
  d3455d8010004054ac00000101080adfede91463ff749a6b2163a3000db5f100
  0000b2000000b28ac9964e01f932a16a195e3e0800450000a4ae674000400637
  67c6336414c633640a1f90eb86b0894f8ad3d3455d80180040551c0000010108
  0adfedecfd63ff749a485454502f312e3120323030204f4b0d0a536572766572
  3a2042617365485454502f302e3620507974686f6e2f332e31332e31380d0a44
  6174653a205475652c2031352044656320323032362031353a35383a32372047
  4d540d0a436f6e74656e742d4c656e6774683a20330d0a0d0a`);

// tcpdump filtri tcp[tcpflags] TCP header'ning 13-baytini (flag'lar) o'qiydi. Nomlar shu baytdagi bitlar.
const FLAG = { "tcp-fin": 0x01, "tcp-syn": 0x02, "tcp-rst": 0x04, "tcp-push": 0x08, "tcp-ack": 0x10 };
const cap = net.pcap.parse(slow);
const rows = cap.packets.map((p, i) => {
  const ip = net.ipv4.decode(net.ethernet.decode(p.data).payload);
  const tcp = net.tcp.decode(ip.payload, ip);
  const b13 = ip.payload[13]; // tcp[13]
  return {
    n: i + 1,
    "tcp[13]": "0x" + b13.toString(16).padStart(2, "0"),
    "== tcp-syn": b13 === FLAG["tcp-syn"] ? "ha" : "",
    "& tcp-syn != 0": (b13 & FLAG["tcp-syn"]) !== 0 ? "ha" : "",
    "& tcp-push != 0": (b13 & FLAG["tcp-push"]) !== 0 ? "ha" : "",
    "len": p.length,
    "greater 100": p.length >= 100 ? "ha" : "",
    payload: tcp.payload.length,
  };
});
net.table(rows);
```

```text
 n | tcp[13] | == tcp-syn | & tcp-syn != 0 | & tcp-push != 0 | len | greater 100 | payload
---+---------+------------+----------------+-----------------+-----+-------------+---------
 1 | 0x02    | ha         | ha             |                 | 74  |             | 0
 2 | 0x12    |            | ha             |                 | 74  |             | 0
 3 | 0x10    |            |                |                 | 66  |             | 0
 4 | 0x18    |            |                | ha              | 151 | ha          | 85
 5 | 0x10    |            |                |                 | 66  |             | 0
 6 | 0x18    |            |                | ha              | 178 | ha          | 112
```

`tcp[13]` har paketda flag'lar baytini beradi: `0x02` - faqat `SYN`, `0x12` - `SYN+ACK`, `0x10` - `ACK`, `0x18` - `PSH+ACK`. `== tcp-syn` faqat birinchi paketga mos keladi, `& tcp-syn != 0` ikkinchisini ham oladi. `greater 100` ikki ma'lumotli paketni (so'rov va javob) tanlaydi, chunki ularning to'liq uzunligi (151 va 178 bayt) 100 dan katta, bo'sh `ACK`lar 66-74 bayt.

Shu filtrlarni 30 paketli umumiy faylda (to'rt ulanish: yopiq port, `drop`, sekin va tez so'rov) real `tcpdump -r` bilan sinab, nechta paket mos kelishini sanaymiz:

```bash
for f in "tcp[tcpflags] == tcp-syn" "tcp[tcpflags] & tcp-syn != 0" "tcp[tcpflags] & tcp-rst != 0" \
         "tcp port 8080" "dst port 8081" "tcp port 8080 and greater 100" "host 198.51.100.20"; do
  printf "%-34s %s\n" "$f" "$(tcpdump -nn -r all.pcap "$f" 2>/dev/null | wc -l)"
done
```

```text
tcp[tcpflags] == tcp-syn           7
tcp[tcpflags] & tcp-syn != 0       9
tcp[tcpflags] & tcp-rst != 0       1
tcp port 8080                      24
dst port 8081                      4
tcp port 8080 and greater 100      4
host 198.51.100.20                 30
```

Faylda 7 ta boshlang'ich `SYN` (1 ta yopiq portga, 4 tasi `drop` bo'lgan portga: asl va 3 ta qayta yuborish, 2 tasi 8080 ga), 2 ta `SYN-ACK` (faqat 8080 ulanishlari), 1 ta `RST`. `SYN` qayta yuborishlarini topish uchun `tcp[tcpflags] == tcp-syn` filtri eng qulay: bir xil port juftligidagi takroriy qatorlar "paket yo'lda yo'qolyapti" belgisi. HTTP so'rovlarini topish: `tcp[((tcp[12] & 0xf0) >> 2):4] = 0x47455420`.

```bash
tcpdump -nn -r all.pcap 'tcp[((tcp[12] & 0xf0) >> 2):4] = 0x47455420' | sed 's/, options.*, length/, length/'
```

```text
15:59:06.396313 IP 198.51.100.10.56286 > 198.51.100.20.8080: Flags [P.], seq 832346710:832346795, ack 1236289605, win 63, length 85: HTTP: GET /slow HTTP/1.1
15:59:07.428826 IP 198.51.100.10.56296 > 198.51.100.20.8080: Flags [P.], seq 60048902:60048983, ack 2560886308, win 63, length 81: HTTP: GET / HTTP/1.1
```

### Mashq: pcap'dan diagnoz

`diagnose(pcap)` funksiyasini yozing: u ushlangan faylni o'qib, yuqorida ko'rgan holatlardan qaysisi ekanini aytsin. Starterda ikki namuna (`refused` va `blackhole`) bor.

```net run
const refused = net.hex(`
  a1b2c3d400020004000000000000000000040000000000016b216399000b00ec
  0000004a0000004a32a16a195e3e8ac9964e01f908004500003c655640004006
  80e0c633640ac6336414b372238204c27ea900000000a002faf054b400000204
  05b40402080a9b2a5484000000000103030a6b216399000b0105000000360000
  00368ac9964e01f932a16a195e3e080045000028000040004006e64ac6336414
  c633640a2382b3720000000004c27eaa5014000000ea0000`);
const blackhole = net.hex(`
  a1b2c3d400020004000000000000000000040000000000016b21639c0004a9c8
  0000004a0000004a32a16a195e3e8ac9964e01f908004500003cff8740004006
  e6aec633640ac63364149d181f911f3910d800000000a002faf054b400000204
  05b40402080a20c2a871000000000103030a6b21639d0004d4020000004a0000
  004a32a16a195e3e8ac9964e01f908004500003cff8840004006e6adc633640a
  c63364149d181f911f3910d800000000a002faf054b40000020405b40402080a
  20c2ac64000000000103030a6b21639e000532170000004a0000004a32a16a19
  5e3e8ac9964e01f908004500003cff8940004006e6acc633640ac63364149d18
  1f911f3910d800000000a002faf054b40000020405b40402080a20c2b0640000
  00000103030a6b21639f000590cb0000004a0000004a32a16a195e3e8ac9964e
  01f908004500003cff8a40004006e6abc633640ac63364149d181f911f3910d8
  00000000a002faf054b40000020405b40402080a20c2b464000000000103030a`);

type Verdict = "ok" | "refused" | "blackhole" | "server-slow";

// pcap baytlarini o'qib, ulanish nega ishlamayotganini (yoki nega sekin ekanini) aytadi.
function diagnose(pcap: Uint8Array): Verdict {
  const cap = net.pcap.parse(pcap);
  const pkts = cap.packets.map((p) => {
    const ip = net.ipv4.decode(net.ethernet.decode(p.data).payload);
    const tcp = net.tcp.decode(ip.payload, ip);
    return { ts: p.ts, from: ip.src, rst: tcp.flags.RST, len: tcp.payload.length };
  });
  const client = pkts[0].from;
  // TODO: server tomondan RST kelsa "refused"; server umuman javob bermasa "blackhole";
  // so'rovdan keyin birinchi javob ma'lumoti 500 ms dan keyin kelsa "server-slow"; aks holda "ok".
  return "ok";
}

console.log("refused  :", diagnose(refused));
console.log("blackhole:", diagnose(blackhole));
```

```net test
const slow = net.hex(`
  a1b2c3d400020004000000000000000000040000000000016b2163a2000db1f2
  0000004a0000004a32a16a195e3e8ac9964e01f908004500003c25af40004006
  c087c633640ac6336414eb861f90d3d3450700000000a002faf054b400000204
  05b40402080a63ff749a000000000103030a6b2163a2000db2120000004a0000
  004a8ac9964e01f932a16a195e3e08004500003c000040004006e636c6336414
  c633640a1f90eb86b0894f89d3d34508a012fe8854b40000020405b40402080a
  dfede91463ff749a0103030a6b2163a2000db21f000000420000004232a16a19
  5e3e8ac9964e01f908004500003425b040004006c08ec633640ac6336414eb86
  1f90d3d34508b0894f8a8010003f54ac00000101080a63ff749adfede9146b21
  63a2000db25d000000970000009732a16a195e3e8ac9964e01f9080045000089
  25b140004006c038c633640ac6336414eb861f90d3d34508b0894f8a8018003f
  550100000101080a63ff749adfede914474554202f736c6f7720485454502f31
  2e310d0a486f73743a203139382e35312e3130302e32303a383038300d0a5573
  65722d4167656e743a206375726c2f382e352e300d0a4163636570743a202a2f
  2a0d0a0d0a6b2163a2000db26200000042000000428ac9964e01f932a16a195e
  3e080045000034ae664000400637d8c6336414c633640a1f90eb86b0894f8ad3
  d3455d8010004054ac00000101080adfede91463ff749a6b2163a3000db5f100
  0000b2000000b28ac9964e01f932a16a195e3e0800450000a4ae674000400637
  67c6336414c633640a1f90eb86b0894f8ad3d3455d80180040551c0000010108
  0adfedecfd63ff749a485454502f312e3120323030204f4b0d0a536572766572
  3a2042617365485454502f302e3620507974686f6e2f332e31332e31380d0a44
  6174653a205475652c2031352044656320323032362031353a35383a32372047
  4d540d0a436f6e74656e742d4c656e6774683a20330d0a0d0a`);
const fast = net.hex(`
  a1b2c3d400020004000000000000000000040000000000016b2163a6000720a8
  0000004a0000004a32a16a195e3e8ac9964e01f908004500003c50ec40004006
  954ac633640ac63364148c461f90d7287e1400000000a002faf054b400000204
  05b40402080ab0293ab8000000000103030a6b2163a6000720bf0000004a0000
  004a8ac9964e01f932a16a195e3e08004500003c000040004006e636c6336414
  c633640a1f908c46cffaf4bad7287e15a012fe8854b40000020405b40402080a
  9b80c4fcb0293ab80103030a6b2163a6000720c8000000420000004232a16a19
  5e3e8ac9964e01f908004500003450ed400040069551c633640ac63364148c46
  1f90d7287e15cffaf4bb8010003f54ac00000101080ab0293ab89b80c4fc6b21
  63a6000721fd000000930000009332a16a195e3e8ac9964e01f9080045000085
  50ee4000400694ffc633640ac63364148c461f90d7287e15cffaf4bb8018003f
  54fd00000101080ab0293ab99b80c4fc474554202f20485454502f312e310d0a
  486f73743a203139382e35312e3130302e32303a383038300d0a557365722d41
  67656e743a206375726c2f382e352e300d0a4163636570743a202a2f2a0d0a0d
  0a6b2163a60007220500000042000000428ac9964e01f932a16a195e3e080045
  0000343f0f40004006a72fc6336414c633640a1f908c46cffaf4bbd7287e6680
  10004054ac00000101080a9b80c4fdb0293ab96b2163a60007237d000000b200
  0000b28ac9964e01f932a16a195e3e0800450000a43f1040004006a6bec63364
  14c633640a1f908c46cffaf4bbd7287e6680180040551c00000101080a9b80c4
  fdb0293ab9485454502f312e3120323030204f4b0d0a5365727665723a204261
  7365485454502f302e3620507974686f6e2f332e31332e31380d0a446174653a
  205475652c2031352044656320323032362031353a35383a333020474d540d0a
  436f6e74656e742d4c656e6774683a20330d0a0d0a`);
check("RST kelgan ulanish: refused", () => diagnose(refused) === "refused");
check("javobsiz SYN'lar: blackhole", () => diagnose(blackhole) === "blackhole");
check("handshake bor, javob 1 s dan keyin: server-slow", () => diagnose(slow) === "server-slow");
check("tez javob: ok", () => diagnose(fast) === "ok");
```

Mijoz manzili birinchi paketning manbasi. Server paketlari orasida `RST` bor bo'lsa `refused`; server tomondan umuman paket bo'lmasa `blackhole`. Aks holda mijozning birinchi ma'lumotli paketi (so'rov) bilan serverning undan keyingi birinchi ma'lumotli paketi (javob) orasidagi vaqtni solishtiring.

## Qachon qo'llamaslik kerak

- **Hamma narsani ushlab, keyin qidirish.** Filtrsiz `tcpdump -i any` yuqori trafikda paketlarni tashlaydi, fayl katta bo'ladi, shaxsiy ma'lumotlar (token, parol, GPS koordinatalari) diskka tushadi. Avval savolni toraytiring, keyin aniq filtr bilan ushlang.
- **Shifrlangan trafikda ilova ma'lumotini qidirish.** TLS ichini `tcpdump` ko'rsatmaydi. U baribir juda foydali: handshake'ning vaqti, qayta yuborishlar, `RST`, `FIN` kim yuborgani. Ilova darajasida esa ilova logi yoki `SSLKEYLOGFILE` kerak (86, 91-darslar).
- **Paket ko'rinadi, demak muammo tarmoqda deb xulosa qilish.** Ko'pincha tcpdump aynan tarmoq aybsizligini isbotlaydi (`ttfb` serverda ketgan). Natijani qatlamga mos izohlang.
- **Offload'dan chalg'ish.** Xost'da ushlangan paket uzunligi (TSO/GRO sababli 1500 dan katta) yoki loopback'da noto'g'ri checksum haqiqiy simdagi paket emas. Gumon bo'lsa, boshqa host'da yoki `ethtool -k` bilan tekshiring.
- **Bitta ushlash yetarli deb o'ylash.** Yo'qolish masalasida bir tomondan ko'rinish chalg'itadi: ikkala uchda ham ushlang.

## Production'da

- Birinchi daqiqada ilovaning o'zida vaqtni bo'laklarga ajrating: DNS, connect, TLS, ttfb, yuklash. `curl -w` bilan qo'lda, ilovada esa har bosqich metrikasi (1, 60-darslar).
- Sekin so'rov ushlansa: `tcpdump -nn -ttt -i <if> 'host <ip> and port <port>' -w x.pcap`, keyin `-r x.pcap` bilan ko'rib, oldingi paketdan eng katta oraliqni qidiring. Oraliq qaysi tomondan keyin boshlangani (mijoz so'radi, server uzoq jim, yoki bir xil `seq` qayta yuborildi) diagnozni beradi.
- Takroriy `SYN`lar uchun: `tcpdump -nn 'tcp[tcpflags] == tcp-syn'`; serverda `SYN`lar ko'rinib, `SYN-ACK` chiqmasa - ilova yoki backlog (57-dars), `SYN` umuman ko'rinmasa - yo'lda yoki firewall.
- Tizim hisoblagichlari: `nstat -az TcpRetransSegs TcpExtListenOverflows` va `ss -s`. Retransmit ko'paygan paytlarni ilova kechikishi bilan solishtiring.
- Ushlashni qisqa va chegaralangan qiling: `-c`, `timeout 30 tcpdump ...`, fayl hajmi uchun `-C`/`-G`. Faylni ishonchsiz joyga yubormang: ichida mijoz ma'lumoti bo'lishi mumkin.
- Natijani yozib boring: qaysi farazni qaysi o'lchov rad etdi. Bir haftadan keyin shu yozuv keyingi hodisada vaqtni tejaydi.

## Xulosa

- Diagnostika tartibli bo'lishi kerak: belgini o'lchovga aylantiring, qatlam bo'yicha va yo'lni ikkiga bo'lib toraytiring, bir vaqtda bitta narsani o'zgartiring.
- Xato turi qatlamni ko'rsatadi: tez `ECONNREFUSED` - server tirik, port yopiq (`RST`); uzoq timeout - `SYN` javobsiz (paket yo'qolgan yoki tashlangan); ulanish bor, javob kech - server ilovasi.
- Kechikish qiymatlari ham diagnoz: 200 ms, 1 s va 5 s aniq timer'larga to'g'ri keladi (minimal RTO, boshlang'ich RTO, DNS timeout).
- `tcpdump` filtri kernel'da ishlaydi. `tcp[tcpflags] == tcp-syn` va `& tcp-syn != 0` har xil narsani tanlaydi; `port` faqat TCP emas; IPv6'da byte-offset ifodalar ishlamaydi.
- `-ttt` bilan paketlar orasidagi oraliqni ko'ring: eng katta oraliqning boshlanishi va kim jim ekanligi sababni ko'rsatadi.
- Ikki uchda ushlang va natijani qatlam bo'yicha izohlang: tarmoq aybsiz ekanini isbotlash ham natija.
