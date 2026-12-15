---
n: 95
slug: netfilter
title: "Linux paket yo'li: netfilter, nftables va conntrack"
summary: "Linux kernel paketni qabul qilgandan yuborgunicha beshta netfilter hook'dan o'tkazadi: prerouting, input, forward, output va postrouting. Dars nftables jadvallari, base chain'lar, priority va verdict'larni, conntrack'ning original va reply tuple'larini, ct state holatlarini, DNAT va masquerade'ni real namespace'larda ko'rsatadi: drop va reject farqi, tashlangan SYN conntrack'da iz qoldirmasligi, nft trace, /proc/net/nf_conntrack yozuvlari va table full muammosi. Laboratoriyada conntrack va filtr modeli hamda simulyatordagi NAT jadvali ishlatiladi."
duration: 50
sources:
  - id: nftables-wiki
    note: "nftables tuzilishi (table, chain, rule, base chain), netfilter hook'lari va priority tushunchasi, conntrack'dan foydalanish (ct state), nat zanjirlari"
  - id: man-nft
    note: "nft(8): address family'lar, base chain'ning type/hook/priority/policy parametrlari, verdict'lar (accept, drop, jump, goto, return), ct state qiymatlari, reject, masquerade, dnat"
  - id: ip-sysctl
    note: "Linux kernel IP sysctl hujjati bilan birga ko'riladigan net.netfilter.* sozlamalari: nf_conntrack_max, nf_conntrack_buckets va timeout'lar (dars kernel nf_conntrack-sysctl hujjatidagi default qiymatlarni ham ishlatadi)"
  - id: rfc3022
    note: "Traditional NAT: manzil va port almashtirish va sessiya jadvali g'oyasi (conntrack bilan taqqoslash uchun, NAT'ning o'zi 23-darsda)"
quiz:
  - q: "Firewall'da default policy drop. Mijoz yopiq portga ulanganda `curl` 3 soniyadan keyin `Connection timed out` (exit 28) bilan tugadi. Xuddi shu qoida `reject with tcp reset` ga almashtirilganda nima o'zgaradi?"
    options:
      - "Hech narsa o'zgarmaydi: ikkala holatda ham mijoz timeout oladi"
      - "Mijoz darhol `Connection refused` (exit 7) oladi, chunki reject mijozga RST yuboradi; drop esa jim tashlaydi va mijoz SYN'ni qayta yuborib kutadi"
      - "Mijoz darhol timeout oladi, chunki reject paketni tezroq tashlaydi"
      - "Server RST yuboradi, shuning uchun reject faqat serverda ishlaydi"
    answer: 1
    explain: "drop paketni jimgina tashlaydi: yuboruvchi javob ko'rmaydi va SYN'ni qayta yuborib timeout'gacha kutadi (laboratoriyada 3 soniya). reject firewall'ning o'zi TCP RST yuboradi, shuning uchun mijoz bir necha mikrosekundda 'connection refused' oladi. Timeout va refused farqi diagnostikada eng foydali signal: timeout odatda drop (yoki yo'qolgan yo'l), refused esa portda tinglovchi yo'qligi yoki reject degani."
  - q: "Default policy drop bo'lgan firewall'dan o'tmagan SYN uchun `/proc/net/nf_conntrack` da yozuv yo'q, ruxsat berilgan ulanish uchun esa bor. Sababi nima?"
    options:
      - "conntrack faqat TCP ulanishlarni kuzatadi va SYN paketni hisobga olmaydi"
      - "Yozuv 120 soniyada o'chib ketgan"
      - "Tashlangan paketlar conntrack'ga kirmaydi, chunki root faqat ESTABLISHED yozuvlarni ko'rsatadi"
      - "Yozuv prerouting'da unconfirmed holatda yaratiladi va faqat paket oxirigacha yetib borsa (confirm bosqichi) jadvalga kiradi; drop qilingan paketning yozuvi yo'qoladi"
    answer: 3
    explain: "Kernel paket kelganda yozuvni yaratadi, lekin jadvalga qo'shishni (confirm) paket hook zanjirining oxirida bajaradi. Paket oldin tashlansa, yozuv ham tashlanadi. Shuning uchun drop qilinadigan skanerlash trafigi conntrack'ni to'ldirmaydi. Yozuv 120 soniyadan keyin emas, SYN_SENT holatida ham jadvalga kirmagan edi; root huquqi ko'rinishga ta'sir qilmaydi."
  - q: "Node'da prerouting'da `tcp dport 80 dnat to 10.95.2.2:8080` bor. forward zanjirida ruxsat berish uchun qaysi qoida mos keladi?"
    options:
      - "`tcp dport 8080 ...`: forward'ga kelganda paket manzili DNAT bilan allaqachon o'zgargan, port 8080"
      - "`tcp dport 80 ...`: forward zanjiri asl manzilni ko'radi"
      - "Ikkalasi ham ishlaydi, chunki conntrack asl va yangi manzilni birga saqlaydi"
      - "forward zanjirida qoida kerak emas, DNAT paketni avtomatik ruxsat qiladi"
    answer: 0
    explain: "dstnat priority (-100) filter priority'dan (0) oldin ishlaydi, shuning uchun forward zanjiri allaqachon o'zgargan manzil va portni ko'radi. Asl manzilni tekshirish kerak bo'lsa `ct original proto-dst` yoki `ct status dnat` ishlatiladi. DNAT ruxsat bermaydi: paket baribir forward policy'siga duch keladi."
  - q: "Production'da yangi ulanishlar vaqti-vaqti bilan timeout bo'ladi, mavjud ulanishlar esa ishlayapti. `dmesg` da 'nf_conntrack: table full, dropping packet'. Nima sodir bo'lgan?"
    options:
      - "Bandwidth tugagan: tarmoq kartasi paketlarni tashlayapti"
      - "Mavjud yozuvlar o'chiriladi, shuning uchun ularning ulanishlari uziladi"
      - "Conntrack jadvali `nf_conntrack_max` ga yetgan: yangi yozuv yaratib bo'lmaydigan paketlar (yangi ulanishlar) tashlanadi, mavjud yozuvlar esa ishlashda davom etadi"
      - "Firewall qoidalari soni limitga yetgan"
    answer: 2
    explain: "Yozuv har yangi flow uchun kerak. Jadval to'lsa, yozuvi yo'q paket yangi yozuv ola olmaydi va tashlanadi; yozuvi bor paketlar o'tadi. Shuning uchun belgisi 'yangi ulanish timeout, eskilari ishlaydi' bo'ladi. `nf_conntrack_count` ni `nf_conntrack_max` bilan solishtirish, `/proc/net/stat/nf_conntrack` da `drop` va `insert_failed` ustunlarini kuzatish kerak."
  - q: "Ikkita base chain bir xil forward hook'da: biri priority 0 va `accept`, ikkinchisi priority 10 va `drop` qoidasiga ega. Paket ikkinchi chain'ning drop qoidasiga mos keladi. Natija nima?"
    options:
      - "Paket qabul qilinadi: birinchi accept hamma narsani to'xtatadi"
      - "Paket tashlanadi: accept faqat o'z chain'ida baholashni tugatadi, keyingi priority'dagi chain baribir paketni ko'radi va drop qila oladi"
      - "Qaysi chain avval yaratilgan bo'lsa, o'sha hal qiladi"
      - "Ikkala chain'dagi qoidalar ziddiyatda bo'lgani uchun nft ularni yuklamaydi"
    answer: 1
    explain: "nft man sahifasiga ko'ra accept faqat joriy chain'dagi baholashni tugatadi, paket keyingi hook va boshqa base chain'lardan ham o'tadi. drop esa hamma joyda yakuniy. Shu sababli bir necha dastur (Docker, kube-proxy, o'zingizning ruleset) bir xil hook'ga zanjir qo'shsa, birining ruxsati boshqasining taqiqini bekor qilmaydi."
  - q: "Shlyuzda ulanish soni sekundiga 1000 ta qisqa TCP so'rov. Har ulanish tugagach conntrack yozuvi TIME_WAIT holatida 120 soniya turadi (default). Barqaror holatda TIME_WAIT yozuvlari soni qancha bo'ladi va `nf_conntrack_max=262144` yetadimi?"
    options:
      - "120 000 ta atrofida (1000 * 120), yetadi, lekin zaxira ikki martadan kam: ulanish tezligi ikki baravar oshsa jadval to'ladi"
      - "1000 ta: yozuv ulanish yopilishi bilan o'chadi"
      - "432 000 000 ta: har yozuv 5 kun turadi"
      - "60 000 ta: TIME_WAIT 60 soniya"
    answer: 0
    explain: "Yozuv ulanish yopilgandan keyin ham timeout tugaguncha turadi: kelish tezligi * yashash vaqti = 1000 * 120. Laboratoriyada mijoz ulanishni yopgach yozuv 119-120 soniya qiymati bilan TIME_WAIT'da ko'rindi. 432000 soniya faqat ESTABLISHED holatiga tegishli. 60 soniya socket'ning TIME_WAIT'i (Linux), conntrack timeout'i esa alohida sozlama."
task:
  title: "nft zanjirini baholash"
  prompt: |
    `evalChain(chain, pkt, ct)` funksiyasini yozing. U nft base chain'ining baholash mantig'ini modellashtiradi: qoidalar yuqoridan pastga tekshiriladi, birinchi mos kelgan qoidaning verdict'i yakuniy bo'ladi; hech qaysi qoida mos kelmasa, chain'ning `policy` si qo'llanadi.

    - `chain.rules` ning har bir qoidasida ixtiyoriy shartlar bor: `iif` (kiruvchi interfeys nomi), `dport` (port), `ct` (ruxsat etilgan ct state'lar ro'yxati). Berilmagan shart har qanday qiymatga mos keladi. Bir qoidaning hamma berilgan shartlari bajarilsa, qoida mos.
    - `pkt` - `{ iif, dport }`, `ct` - paketning conntrack holati (`"new"`, `"established"`, `"invalid"`, ...).
    - Natija: `{ verdict, rule }`, bunda `rule` - mos kelgan qoidaning indeksi, policy ishlatilsa `-1`.

    Testlar zanjirning turli kombinatsiyalarini tekshiradi.
  lang: ts
  starter: |
    type Rule = { iif?: string; dport?: number; ct?: string[]; verdict: "accept" | "drop" };
    type Chain = { policy: "accept" | "drop"; rules: Rule[] };
    type Pkt = { iif: string; dport: number };

    const chain: Chain = {
      policy: "drop",
      rules: [
        { ct: ["invalid"], verdict: "drop" },
        { ct: ["established", "related"], verdict: "accept" },
        { iif: "eth0", dport: 8080, ct: ["new"], verdict: "accept" },
      ],
    };

    // Zanjirni paket va uning ct holati uchun baholaydi.
    function evalChain(chain: Chain, pkt: Pkt, ct: string): { verdict: string; rule: number } {
      // TODO: qoidalarni yuqoridan pastga tekshiring, birinchi mosi yakuniy.
      return { verdict: chain.policy, rule: -1 };
    }

    console.log(evalChain(chain, { iif: "eth0", dport: 8080 }, "new"));
    console.log(evalChain(chain, { iif: "eth0", dport: 22 }, "new"));
  solution: |
    type Rule = { iif?: string; dport?: number; ct?: string[]; verdict: "accept" | "drop" };
    type Chain = { policy: "accept" | "drop"; rules: Rule[] };
    type Pkt = { iif: string; dport: number };

    const chain: Chain = {
      policy: "drop",
      rules: [
        { ct: ["invalid"], verdict: "drop" },
        { ct: ["established", "related"], verdict: "accept" },
        { iif: "eth0", dport: 8080, ct: ["new"], verdict: "accept" },
      ],
    };

    // Zanjirni paket va uning ct holati uchun baholaydi.
    function evalChain(chain: Chain, pkt: Pkt, ct: string): { verdict: string; rule: number } {
      for (let i = 0; i < chain.rules.length; i++) {
        const r = chain.rules[i];
        if (r.iif !== undefined && r.iif !== pkt.iif) continue;
        if (r.dport !== undefined && r.dport !== pkt.dport) continue;
        if (r.ct !== undefined && !r.ct.includes(ct)) continue;
        return { verdict: r.verdict, rule: i };
      }
      return { verdict: chain.policy, rule: -1 };
    }

    console.log(evalChain(chain, { iif: "eth0", dport: 8080 }, "new"));
    console.log(evalChain(chain, { iif: "eth0", dport: 22 }, "new"));
  solutionNotes: |
    - Baholash qoidalar ro'yxati bo'ylab chiziqli o'tadi va birinchi mos qoidada to'xtaydi: nft'dagi `accept` va `drop` shu zanjir uchun yakuniy verdict.
    - Berilmagan shart (`undefined`) hech narsani cheklamaydi, shuning uchun har shart alohida `continue` bilan tekshiriladi va faqat hammasi o'tgan qoida mos hisoblanadi.
    - `ct` shartida ro'yxatdan biri yetarli: `ct state established,related` nft'da shunday ishlaydi.
    - Tartib muhim: `invalid` qoidasi eng tepada bo'lgani uchun u 8080 portga kelgan invalid paketni ham tashlaydi, keyingi `accept` qoidasiga yetmasdan.
    - Hech qaysi qoida mos kelmasa, policy ishlaydi va `rule` `-1` bo'ladi. Real nft'da policy faqat base chain'da bor, regular chain'da esa `return` chaqiruvchiga qaytaradi.
  checklist:
    - "Qoidalar yuqoridan pastga tekshiriladi, birinchi mosi yakuniy"
    - "Berilmagan shart (iif, dport, ct) har qanday qiymatga mos keladi"
    - "ct sharti ro'yxat: unga kirgan har qiymat mos"
    - "Hech qoida mos kelmasa policy va rule = -1 qaytadi"
---

## Muammo

Servisingiz yangi firewall qoidalari bilan deploy qilindi. Ertasiga ikki xil shikoyat keladi. Birinchisi: yopiq portga ulanishga urinayotgan klient 30 soniya osilib turadi va faqat keyin `ETIMEDOUT` oladi, avval esa `ECONNREFUSED` darhol qaytardi. Ikkinchisi: NAT qiladigan shlyuzda trafik oshganda yangi so'rovlar vaqti-vaqti bilan timeout bo'ladi, lekin ochiq turgan ulanishlar muammosiz ishlayveradi. Server CPU'si bo'sh, ilova logida xato yo'q. `dmesg` da esa bitta qator: `nf_conntrack: table full, dropping packet`.

Ikkala holatda ham paketlarga ilova ko'rmaydigan joyda nimadir qilinyapti: Linux kernel paketni tarmoq kartasidan olgandan keyin ilovaga (yoki boshqa interfeysga) berguncha bir necha bosqichdan o'tkazadi. Shu bosqichlarni bilmasdan "nega bu paket tashlandi", "nega manba IP o'zgardi", "nega Docker qoidalarim ishlamayapti" kabi savollarga javob berib bo'lmaydi. Bu dars bu bosqichlarni (netfilter hook'lari), ularda qoida yozish tilini (nftables) va kernel'ning ulanishlar jadvalini (conntrack) real namespace'larda ko'rsatadi. Keyingi darslar (container tarmog'i, Kubernetes Service) shu mexanizmlar ustiga quriladi.

## Asosiy g'oya

### Netfilter hook'lari

**Netfilter** - Linux kernel'ining paket yo'lidagi tayanch nuqtalar (**hook**) to'plami. Kernel IPv4 paketini qayta ishlayotganda besh joyda to'xtab, shu joyga ulangan funksiyalarni chaqiradi:

```mermaid
flowchart LR
  NIC["kirish interfeysi"] --> PRE["prerouting"]
  PRE --> RT{"routing qarori"}
  RT -->|"manzil shu host"| IN["input"]
  IN --> APP["lokal jarayon"]
  APP --> OUT["output"]
  OUT --> POST["postrouting"]
  RT -->|"boshqa manzil"| FWD["forward"]
  FWD --> POST
  POST --> NIC2["chiqish interfeysi"]
```

- `prerouting` - paket kirishi bilan, routing qarori qabul qilinishidan oldin.
- `input` - paket shu host'ga mo'ljallangan (routing shunday qaror qildi).
- `forward` - paket boshqa manzilga mo'ljallangan va host router sifatida uni uzatadi.
- `output` - shu host'dagi jarayon yaratgan paket, routing'dan oldin.
- `postrouting` - paket interfeysdan chiqishdan oldin (forward va output ikkalasi ham shu yerdan o'tadi).

Muhim tafsilot: DNAT paket manzilini prerouting'da o'zgartirgani uchun routing qarori allaqachon yangi manzil bo'yicha qabul qilinadi. Shuning uchun "paket menga keldi" yoki "uzatiladi" degan qaror hook'lar orasida emas, prerouting'dan keyin tushadi.

### nftables: jadval, chain, qoida

**nftables** - netfilter hook'lariga qoida ulaydigan zamonaviy til va kernel quyi tizimi (`nft` buyrug'i). U eski `iptables` o'rnini bosadi: bu muhitda ham `iptables` aslida `nf_tables` ustida ishlaydi (`iptables v1.8.10 (nf_tables)`). Ierarxiya uch qavat:

- **table** - bitta address family'ga tegishli konteyner: `ip` (IPv4), `ip6`, `inet` (IPv4 va IPv6 birga), `arp`, `bridge`, `netdev`.
- **chain** - qoidalar ro'yxati. Hook'ga ulangan chain **base chain** deyiladi va uch narsa bilan e'lon qilinadi: `type` (`filter`, `nat`, `route`), `hook` (yuqoridagi beshtadan biri) va `priority` (butun son yoki nom). Hook'ga ulanmagan chain faqat `jump` yoki `goto` bilan chaqiriladi.
- **rule** - shartlar (`ip daddr`, `tcp dport`, `iifname`, `ct state`) va ular bajarilganda amal (verdict yoki `counter`, `log`, `dnat` kabi statement).

Verdict'lar: `accept` (shu chain'dagi baholashni tugatadi), `drop` (paket yakuniy tashlanadi), `reject` (tashlaydi va yuboruvchiga ICMP yoki TCP RST yuboradi), `jump` va `goto` (boshqa chain'ga o'tish), `return`. Base chain'da `policy` bor: hech qoida hal qilmasa, shu qo'llanadi.

Bir hook'ga bir nechta base chain ulanishi mumkin (har biri alohida jadvalda, ko'pincha turli dasturlardan: Docker, kube-proxy, sizning ruleset'ingiz). Ular `priority` bo'yicha kichikdan kattaga tartiblanadi. `accept` faqat o'z chain'ini tugatadi: paket keyingi priority'dagi chain'lardan baribir o'tadi va u yerda `drop` qilinishi mumkin. Bu mexanizm nega bir dastur qo'shgan ruxsat boshqasining taqiqini bekor qila olmasligini tushuntiradi.

### Priority: kim oldin ishlaydi

Nomli priority'lar `ip` family uchun (kernel sarlavhasi `linux/netfilter_ipv4.h` va `nft -n list` chiqishi bilan tekshirilgan):

| Nom | Qiymat | Ma'no |
|---|---|---|
| `raw` | -300 | conntrack'dan oldin, `notrack` shu yerda |
| (conntrack) | -200 | kernel conntrack yozuvini topadi yoki yaratadi |
| `mangle` | -150 | paket maydonlarini o'zgartirish |
| `dstnat` | -100 | DNAT (prerouting) |
| `filter` | 0 | oddiy filtrlash |
| `security` | 50 | SELinux kabi |
| `srcnat` | 100 | SNAT, masquerade (postrouting) |
| (confirm) | eng katta | conntrack yozuvini jadvalga yozadi |

Ikki xulosa. Birinchisi: `raw` zanjirlari conntrack'dan oldin ishlaydi, shuning uchun u yerda `ct state` hali ma'noga ega emas. Ikkinchisi: DNAT filtrdan oldin (-100 < 0), SNAT esa filtrdan keyin (100 > 0). Shuning uchun filter zanjiri DNAT'dan keyingi manzilni ko'radi.

### Conntrack: kernel ulanishni qanday eslab qoladi

Stateless filtr har paketni alohida ko'radi. Stateful firewall esa "bu paket ilgari ruxsat etilgan ulanishning javobi" deya oladi, buning uchun **conntrack** (connection tracking) bor. U har **flow** uchun yozuv saqlaydi va yozuvda ikki tuple (manba IP, manba port, manzil IP, manzil port, protokol) turadi:

- **original tuple** - ulanishni boshlagan tomonning paketi qanday ko'ringan;
- **reply tuple** - javob paketi qanday ko'rinishi kutiladi.

Oddiy ulanishda reply tuple original'ning teskarisi. NAT bo'lganda ular farq qiladi, va aynan shu farq kernel'ga javobni qaytarib o'girish imkonini beradi. Paket kelganda kernel tuple bo'yicha yozuvni qidiradi va paketga `ct state` beradi: `new` (bu flow'ning birinchi paketi), `established` (ikki tomondan paket ko'rilgan), `related` (mavjud flow bilan bog'liq yangi flow, masalan ICMP xatosi), `invalid` (hech bir holatga sig'maydi), `untracked` (`notrack` bilan kuzatuvdan chiqarilgan).

Yozuvning ikki bosqichi bor: paket prerouting (yoki output) da conntrack hook'iga kelganda yozuv **unconfirmed** yaratiladi, lekin umumiy jadvalga paket zanjirdan o'tib postrouting oxirida (**confirm**) yozuladi. Zanjirda tashlangan paketning yozuvi jadvalga kirmaydi. Laboratoriyada buni ko'ramiz.

## Chuqurroq: conntrack parametrlari va TCP holatlari

Conntrack TCP uchun o'zining holat mashinasiga ega (SYN_SENT, SYN_RECV, ESTABLISHED, FIN_WAIT, CLOSE_WAIT, LAST_ACK, TIME_WAIT, CLOSE). Bu kernel socket holatlari emas: conntrack paketlarni yo'ldan o'tayotganda kuzatadi va hech qaysi socket'ga tegishli bo'lishi shart emas, shuning uchun u router'larda ham ishlaydi. Har holatning timeout'i bor (`net.netfilter.nf_conntrack_tcp_timeout_*`). Kernel hujjatidagi va shu muhitda `sysctl` bilan tekshirilgan default qiymatlar:

| Sozlama | Qiymat |
|---|---|
| `nf_conntrack_tcp_timeout_established` | 432000 s (5 kun) |
| `nf_conntrack_tcp_timeout_time_wait` | 120 s |
| `nf_conntrack_tcp_timeout_syn_sent` | 120 s |
| `nf_conntrack_udp_timeout` | 30 s |
| `nf_conntrack_udp_timeout_stream` | 120 s |
| `nf_conntrack_icmp_timeout` | 30 s |
| `nf_conntrack_generic_timeout` | 600 s |

UDP'da ulanish yo'q, lekin conntrack baribir flow yozuvi yuritadi: ikki tomonga paket ko'rilgan flow `stream` timeout'iga o'tadi. Shuning uchun UDP DNS javobi NAT'dan faqat so'rov yozuvi yashab turgan vaqtda qaytadi (30 soniya, laboratoriyadagi simulyator ham shu g'oyani modellashtiradi).

Jadval hajmi `nf_conntrack_max` bilan cheklangan. Kernel hujjatiga ko'ra uning default qiymati xotiraga qarab hisoblanadigan `nf_conntrack_buckets` ga teng, va buckets xotira / 16384 formulasi bilan 1024 va 262144 oralig'ida tanlanadi. Bu muhitda ikkalasi 262144. Yozuv soni `nf_conntrack_count` da. Jadval to'lganda yangi yozuv yaratib bo'lmaydi va kernel paketni tashlaydi (`table full, dropping packet`). Mavjud yozuvli paketlar o'tishda davom etadi, shuning uchun alomat "yangi ulanishlar timeout, eskilari ishlaydi".

`nf_conntrack_tcp_loose` default 1: conntrack ulanish o'rtasidan boshlangan paketlarni ham "ushlab" oladi, SYN ko'rmagan bo'lsa ham. Bu yangi ulanish uchun SYN tekshirmaydigan oddiy `ct state new accept` qoidasi tasodifiy ACK paketlarni ham o'tkazib yuborishini bildiradi (laboratoriyada ko'ramiz).

NAT ham conntrack ustida ishlaydi. `nat` turidagi chain'lar faqat flow'ning birinchi paketi uchun ishlaydi: DNAT yoki SNAT qarori yozuvga saqlanadi va keyingi paketlarga o'zi qo'llanadi, javob paketlari esa reply tuple bo'yicha qaytarib o'giriladi. NAT'ning o'zi (PAT, port tanlash, RFC 3022) 23-darsda.

## Misol: uch namespace'dagi firewall

Laboratoriyada topologiya: `l95c` (mijoz, `10.95.1.2`) - `l95f` (firewall, ikki interfeys) - `l95s` (server, `10.95.2.2`, port 8080 da `python3 -m http.server`). Firewall'da `net.ipv4.ip_forward=1`. Quyidagi ruleset forward zanjirida default policy drop, ulanishning javob paketlariga ruxsat va faqat 8080 portga yangi ulanishga ruxsat beradi:

```bash
ip netns exec l95f nft -f - <<'EOF'
table inet fw {
    chain forward {
        type filter hook forward priority filter; policy drop;
        ct state invalid drop
        ct state established,related counter accept
        iifname "v95fc" tcp dport 8080 ct state new counter accept
        counter comment "default"
    }
}
EOF
ip netns exec l95c curl -s -m 2 -o /dev/null -w "8080: HTTP %{http_code}\n" http://10.95.2.2:8080/
ip netns exec l95c curl -s -m 2 -o /dev/null -w "9090: HTTP %{http_code}\n" http://10.95.2.2:9090/; echo "9090 exit=$?"
ip netns exec l95f nft list chain inet fw forward
ip netns exec l95f cat /proc/net/nf_conntrack
```

```text
8080: HTTP 200
9090: HTTP 000
9090 exit=28
table inet fw {
	chain forward {
		type filter hook forward priority filter; policy drop;
		ct state invalid drop
		ct state established,related counter packets 11 bytes 4863 accept
		iifname "v95fc" tcp dport 8080 ct state new counter packets 1 bytes 60 accept
		counter packets 2 bytes 120 comment "default"
	}
}
ipv4     2 tcp      6 117 TIME_WAIT src=10.95.1.2 dst=10.95.2.2 sport=53378 dport=8080 src=10.95.2.2 dst=10.95.1.2 sport=8080 dport=53378 [ASSURED] mark=0 zone=0 use=2
```

Natijani o'qiymiz:

- Porti 8080 bo'lgan so'rov o'tdi. Hisoblagichlar: `new` qoidasi bitta paketni (SYN, 60 bayt) ko'rdi, qolgan 11 paket (SYN-ACK, ACK'lar, HTTP so'rov va javob, FIN'lar) `established` qoidasiga tushdi.
- 9090 portga SYN hech qaysi ruxsat qoidasiga mos kelmadi va `default` hisoblagichiga tushdi: 2 paket, ya'ni SYN va uning bitta qayta yuborilishi (`curl -m 2`). Klient `exit=28` (timeout) oldi: drop jimgina tashlaydi.
- `/proc/net/nf_conntrack` da faqat 8080 ulanishi bor. 9090 uchun yozuv yo'q: tashlangan paket confirm bosqichigacha yetmadi.
- Yozuvdagi maydonlar: `tcp 6` (protokol raqami), `117` (holat timeout'iga qolgan soniya), `TIME_WAIT` (mijoz ulanishni yopgan), birinchi `src=... dst=... sport=... dport=...` guruhi original tuple, ikkinchisi reply tuple, `[ASSURED]` ikki tomondan trafik ko'rilganini bildiradi.

Yozuv `TIME_WAIT` da 120 soniyadan boshlab sanaydi: shu sababli sekundiga ko'p qisqa ulanish ochadigan servis ulanish tezligi * 120 ta yozuv yaratadi (kvizdagi hisob).

Ochiq ulanish uchun yozuv boshqacha ko'rinadi. Python'da ulanishni ochib turib firewall'da o'qiganimizda:

```text
ipv4     2 tcp      6 431999 ESTABLISHED src=10.95.1.2 dst=10.95.2.2 sport=48132 dport=8080 src=10.95.2.2 dst=10.95.1.2 sport=8080 dport=48132 [ASSURED] mark=0 zone=0 use=2
```

`ESTABLISHED` da timeout 432000 soniyadan sanaydi (5 kun): jim turgan ulanish yozuvi kunlab saqlanadi. Aynan shu NAT va firewall'lar ortida "idle ulanish jim uziladi" muammosiga olib keladigan qiymat emas (u yerda oraliq qurilmaning qisqa timeout'i bor, 47-darsda), lekin jadvalni to'ldiruvchi asosiy manba ochiq, jim ulanishlar.

### drop va reject

Ikkinchi marta shu default qoidani `reject with tcp reset` bilan almashtirib, 9090 ga ulandik:

```bash
ip netns exec l95c curl -sS -o /dev/null -m 3 http://10.95.2.2:9090/; echo "exit=$?"
```

```text
curl: (7) Failed to connect to 10.95.2.2 port 9090 after 0 ms: Couldn't connect to server
exit=7
```

`reject` darhol `Connection refused` beradi (0 ms), `drop` bilan esa 3 soniya timeout bo'ldi (`curl: (28) Connection timed out after 3002 milliseconds`). Production'da bu farq diagnostik signal: ilova logidagi `ETIMEDOUT` va `ECONNREFUSED` farqi firewall tashlaganmi yoki port yopiqmi degan savolga javobning yarmi (63-darsda xatolar jadvali).

### Tasodifiy ACK: ct state new

Endi forward chain'ga hisoblagichli to'rt qoida qo'yamiz (`invalid`, `new`, `established`, hammasi uchun) va mijozdan oldin hech qanday ulanish bo'lmagan, faqat `ACK` bayrog'li bitta TCP paket yuboramiz (raw socket bilan):

```bash
ip netns exec l95c python3 l95-rawack.py 10 10.95.2.2   # faqat ACK bayrog'i
ip netns exec l95f nft list chain inet fw forward
```

```text
table inet fw {
	chain forward {
		type filter hook forward priority filter; policy drop;
		ct state invalid counter packets 0 bytes 0 drop
		ct state new counter packets 1 bytes 40
		ct state established counter packets 0 bytes 0
		counter packets 1 bytes 40
	}
}
```

Yolg'iz ACK `invalid` emas, `new` deb hisoblandi (`nf_conntrack_tcp_loose=1` tufayli). Demak `ct state new` o'zi "SYN keldi" degani emas. Qattiq filtr kerak bo'lsa, qoidaga `tcp flags syn` qo'shiladi. Bu tasodifiy paketni server baribir RST bilan rad etadi, lekin firewall uni ichkariga o'tkazgan bo'ladi.

### nft trace: paket qaysi chain'lardan o'tadi

Bir paketning yo'lini ko'rish uchun raw priority'da `meta nftrace set 1` qoidasi yoziladi va `nft monitor trace` tinglanadi:

```bash
ip netns exec l95f nft -f - <<'EOF'
table inet fw {
    chain trace_in {
        type filter hook prerouting priority raw; policy accept;
        iifname "v95fc" tcp dport 8080 meta nftrace set 1
    }
}
EOF
ip netns exec l95f nft monitor trace | sed -E 's/ ip ttl .*//'
```

```text
trace id a668f19b inet fw trace_in packet: iif "v95fc" ip saddr 10.95.1.2 ip daddr 10.95.2.2
trace id a668f19b inet fw trace_in rule iifname "v95fc" tcp dport 8080 meta nftrace set 1 (verdict continue)
trace id a668f19b inet fw trace_in policy accept 
trace id a668f19b inet fw forward packet: iif "v95fc" oif "v95fs" ip saddr 10.95.1.2 ip daddr 10.95.2.2
trace id a668f19b inet fw forward rule iifname "v95fc" tcp dport 8080 ct state new counter packets 0 bytes 0 accept (verdict accept)
```

Bu bitta SYN'ning yo'li (`trace id` bir xil): avval prerouting'dagi `trace_in` chain (`oif` hali yo'q, chunki routing qarori qabul qilinmagan), keyin routing qarori, so'ng forward chain'da (`oif "v95fs"` paydo bo'ldi) uchinchi ruxsat qoidasi mos kelgan. Hook tartibi mermaid diagrammasidagidek.

### DNAT va masquerade

Firewall'ning o'zida 80 portga kelgan so'rovni serverning 8080 portiga yo'naltiramiz (DNAT) va chiqishda manba manzilni firewall'ning ichki interfeys manziliga almashtiramiz (masquerade). Avval faqat DNAT, keyin masquerade qo'shilgan holda server logiga qaraymiz va conntrack yozuvini ko'ramiz:

```bash
ip netns exec l95f nft add table ip nat
ip netns exec l95f nft 'add chain ip nat prerouting { type nat hook prerouting priority dstnat; }'
ip netns exec l95f nft add rule ip nat prerouting iifname v95fc tcp dport 80 dnat to 10.95.2.2:8080
ip netns exec l95c curl -s -o /dev/null http://10.95.1.1:80/
# server logi: kimdan keldi?   conntrack: dport=80 yozuvi
ip netns exec l95f nft 'add chain ip nat postrouting { type nat hook postrouting priority srcnat; }'
ip netns exec l95f nft add rule ip nat postrouting oifname v95fs masquerade
ip netns exec l95c curl -s -o /dev/null http://10.95.1.1:80/
```

```text
10.95.1.2 - - [15/Dec/2026 15:57:00] "GET / HTTP/1.1" 200 -
ipv4     2 tcp      6 119 TIME_WAIT src=10.95.1.2 dst=10.95.1.1 sport=57010 dport=80 src=10.95.2.2 dst=10.95.1.2 sport=8080 dport=57010 [ASSURED] mark=0 zone=0 use=2
10.95.2.1 - - [15/Dec/2026 15:57:00] "GET / HTTP/1.1" 200 -
ipv4     2 tcp      6 119 TIME_WAIT src=10.95.1.2 dst=10.95.1.1 sport=57012 dport=80 src=10.95.2.2 dst=10.95.2.1 sport=8080 dport=57012 [ASSURED] mark=0 zone=0 use=2
```

Ikkita ulanishni solishtiring:

- Original tuple ikkalasida bir xil: mijoz `10.95.1.2:sport` dan `10.95.1.1:80` ga yuborgan.
- Reply tuple'da manzillar farq qiladi, va NAT shu yerda ko'rinadi. Birinchisida javob `10.95.2.2:8080` dan mijoz IP'siga keladi (DNAT: manzil `10.95.1.1:80` dan `10.95.2.2:8080` ga o'zgargan). Ikkinchisida javob `10.95.2.2:8080` dan `10.95.2.1` ga (firewall'ning ichki interfeysi) keladi: masquerade manbani almashtirgan.
- Server logi buni tasdiqlaydi: DNAT'dan keyin server haqiqiy mijoz `10.95.1.2` ni ko'radi, masquerade qo'shilgach esa `10.95.2.1` ni. Ilovangiz klient IP'ni kerak qilsa (rate limit, audit), shu zanjirda u yo'qolgan bo'lishi mumkin va `X-Forwarded-For` yoki PROXY protocol kerak bo'ladi (93-dars).
- `forward` chain'dagi `dport 8080` qoidasi shu paketni o'tkazdi: DNAT filtrdan oldin ishlagani uchun filtr 8080 ni ko'rdi.

### Conntrack modeli

Hozirgi ruleset'ning mantig'ini va conntrack yozuvi qachon paydo bo'lishini kichik modelda qayta yaratamiz. Model real kernel emas: u faqat qaror qabul qilish tartibini (state aniqlash, zanjirni baholash, accept bo'lsa yozuvni tasdiqlash) ko'rsatadi.

```net run
// Kichik conntrack + filter modeli: nft'dagi forward zanjirining mantig'i.
type Pkt = { iif: string; src: string; sport: number; dst: string; dport: number; flags: string };

const ct = new Map<string, { seenReply: boolean }>();
const fwd = (p: Pkt) => `${p.src}:${p.sport}>${p.dst}:${p.dport}`;
const rev = (p: Pkt) => `${p.dst}:${p.dport}>${p.src}:${p.sport}`;

function ctState(p: Pkt): "new" | "established" {
  const e = ct.get(fwd(p));
  if (e) return e.seenReply ? "established" : "new";
  if (ct.has(rev(p))) return "established"; // javob yo'nalishi
  return "new";
}

// ct state established accept
// iifname "v95fc" tcp dport 8080 ct state new accept
// policy drop
function forward(p: Pkt, st: string): { verdict: string; rule: string } {
  if (st === "established") return { verdict: "accept", rule: "ct established" };
  if (p.iif === "v95fc" && p.dport === 8080 && st === "new") return { verdict: "accept", rule: "dport 8080 new" };
  return { verdict: "drop", rule: "policy" };
}

function step(p: Pkt) {
  const st = ctState(p);
  const r = forward(p, st);
  if (r.verdict === "accept") {
    // paket postrouting'dan o'tdi: yozuv "confirmed" bo'ladi
    if (ct.has(fwd(p))) { /* davom */ }
    else if (ct.has(rev(p))) ct.get(rev(p))!.seenReply = true;
    else ct.set(fwd(p), { seenReply: false });
  }
  return { paket: `${p.src}:${p.sport} > ${p.dst}:${p.dport} [${p.flags}]`, st, ...r };
}

const C = "10.95.1.2", S = "10.95.2.2";
const rows = [
  step({ iif: "v95fc", src: C, sport: 40000, dst: S, dport: 8080, flags: "S" }),
  step({ iif: "v95fs", src: S, sport: 8080, dst: C, dport: 40000, flags: "SA" }),
  step({ iif: "v95fc", src: C, sport: 40000, dst: S, dport: 8080, flags: "A" }),
  step({ iif: "v95fc", src: C, sport: 40001, dst: S, dport: 9090, flags: "S" }),
  step({ iif: "v95fc", src: C, sport: 40001, dst: S, dport: 9090, flags: "S" }),
  step({ iif: "v95fs", src: S, sport: 22, dst: C, dport: 50000, flags: "S" }),
];
net.table(rows, ["paket", "st", "verdict", "rule"]);
console.log("conntrack yozuvlari:", [...ct].map(([k, v]) => `${k} seenReply=${v.seenReply}`));
```

```text
 paket                                 | st          | verdict | rule
---------------------------------------+-------------+---------+----------------
 10.95.1.2:40000 > 10.95.2.2:8080 [S]  | new         | accept  | dport 8080 new
 10.95.2.2:8080 > 10.95.1.2:40000 [SA] | established | accept  | ct established
 10.95.1.2:40000 > 10.95.2.2:8080 [A]  | established | accept  | ct established
 10.95.1.2:40001 > 10.95.2.2:9090 [S]  | new         | drop    | policy
 10.95.1.2:40001 > 10.95.2.2:9090 [S]  | new         | drop    | policy
 10.95.2.2:22 > 10.95.1.2:50000 [S]    | new         | drop    | policy
conntrack yozuvlari: [
  "10.95.1.2:40000>10.95.2.2:8080 seenReply=true"
]
```

Jadval real tajribani takrorlaydi. SYN `new` bo'lib 8080 qoidasidan o'tadi va yozuv yaratadi; SYN-ACK reply tuple bo'yicha topilib `established` bo'ladi; keyingi ACK ham `established`. 9090 ga SYN ikki marta `policy` ga tushadi, yozuv yaratilmaydi. Oxirgi qator: server tomondan mijozga o'zi boshlagan ulanish (`dport 50000`) hech qanday qoidaga mos kelmaydi va tashlanadi. Aynan shu "ichkaridan boshlangan trafik chiqadi, tashqaridan boshlangani kirmaydi" stateful firewall xususiyati. Model nuqtalarda soddalashgan (masalan `invalid` holatlari, timeout'lar yo'q).

### NAT jadvali va yozuvning eskirishi

Simulyatorda NAT tuguni ham xuddi shunday yozuv yuritadi (faqat NAPT'ning chiqish yo'nalishi, DNAT yo'q). Ikkita ichki host bir xil `4000` manba portidan UDP yuboradi, tashqarida esa firewall ularni turli portlarga ajratadi. Yozuvga hech kim so'ramagan javob kelganda va yozuv jim turib eskirganda nima bo'lishini ham ko'ramiz:

```net run
const sim = new net.Sim({ seed: 1 });
const a = sim.host("a", { ip: "192.168.0.2/24", gateway: "192.168.0.1" });
const b = sim.host("b", { ip: "192.168.0.3/24", gateway: "192.168.0.1" });
const sw = sim.switch("sw");
const nat = sim.nat("fw", { publicIp: "203.0.113.5" });
const srv = sim.host("srv", { ip: "203.0.113.80/24", gateway: "203.0.113.5" });
sim.connect(a, sw, { delay: 1 });
sim.connect(b, sw, { delay: 1 });
sim.connect(sw, nat, { delay: 1 }, { b: "192.168.0.1/24" });
sim.connect(nat, srv, { delay: 5 }, { a: "203.0.113.5/24" });

let got = 0;
for (const h of [a, b]) h.udpBind(4000, () => { got++; });
srv.udpBind(5000, (m) => {
  console.log(`t=${sim.now} ms: server ko'rdi src=${m.src}:${m.srcPort}`);
  srv.udpSend(m.src, m.srcPort, "javob", { srcPort: 5000 });
  // 40 soniyadan keyin shu yozuvga yana javob: yozuv bo'sh turib eskirgan
  sim.after(40000, () => srv.udpSend(m.src, m.srcPort, "kechikkan", { srcPort: 5000 }));
});
sim.at(10, () => a.udpSend("203.0.113.80", 5000, "x", { srcPort: 4000 }));
sim.at(20, () => b.udpSend("203.0.113.80", 5000, "y", { srcPort: 4000 }));
sim.run({ until: 1000 });
console.log("1 soniyada qaytgan javoblar:", got);
net.table(nat.natTable());

sim.run({ until: 41000 });
console.log("41 soniyada jami javoblar:", got, "| NAT tashlaganlar:", nat.dropped.map((d: any) => d.reason));
```

```text
t=21 ms: server ko'rdi src=203.0.113.5:61000
t=31 ms: server ko'rdi src=203.0.113.5:61001
1 soniyada qaytgan javoblar: 2
 proto | inside           | outside           | idleMs
-------+------------------+-------------------+--------
 udp   | 192.168.0.2:4000 | 203.0.113.5:61000 | 974
 udp   | 192.168.0.3:4000 | 203.0.113.5:61001 | 964
41 soniyada jami javoblar: 2 | NAT tashlaganlar: [
  "no NAT mapping",
  "no NAT mapping"
]
```

Server ikkala so'rovni ham `203.0.113.5` dan ko'radi, faqat manba portlari boshqa (`61000`, `61001`): birinchisi `a`, ikkinchisi `b` ga tegishli. Shu jadval simulyatorning conntrack'i. Javoblar yozuv bo'yicha ichkariga qaytdi (2 ta). 40 soniyadan keyingi "kechikkan" javob esa yozuv eskirgani uchun (simulyatorda 30 soniya idle timeout) `no NAT mapping` sababi bilan tashlandi: server `a` va `b` ga hech narsa yetkaza olmadi. Real Linux'da ham xuddi shunday: UDP yozuvi `nf_conntrack_udp_timeout` (30 soniya) tugagach o'chadi va kech kelgan javob yo'qoladi. Shuning uchun uzoq jim turadigan UDP oqimlari (DNS, VoIP, WireGuard) NAT ortida keepalive yuboradi.

### Mashq: nft zanjirini baholash

`evalChain` funksiyasini yozing: nft base chain qoidalarini yuqoridan pastga tekshirib, birinchi mos qoidaning verdict'ini yoki policy'ni qaytarsin. Testlar qoidalar tartibi, berilmagan shartlar va policy'ni tekshiradi.

```net run
type Rule = { iif?: string; dport?: number; ct?: string[]; verdict: "accept" | "drop" };
type Chain = { policy: "accept" | "drop"; rules: Rule[] };
type Pkt = { iif: string; dport: number };

const chain: Chain = {
  policy: "drop",
  rules: [
    { ct: ["invalid"], verdict: "drop" },
    { ct: ["established", "related"], verdict: "accept" },
    { iif: "eth0", dport: 8080, ct: ["new"], verdict: "accept" },
  ],
};

// Zanjirni paket va uning ct holati uchun baholaydi.
function evalChain(chain: Chain, pkt: Pkt, ct: string): { verdict: string; rule: number } {
  // TODO: qoidalarni yuqoridan pastga tekshiring, birinchi mosi yakuniy.
  return { verdict: chain.policy, rule: -1 };
}

console.log(evalChain(chain, { iif: "eth0", dport: 8080 }, "new"));
console.log(evalChain(chain, { iif: "eth0", dport: 22 }, "new"));
```

```net test
check("yangi ulanish 8080 ga: 3-qoida ruxsat beradi", () => {
  const r = evalChain(chain, { iif: "eth0", dport: 8080 }, "new");
  return r.verdict === "accept" && r.rule === 2;
});
check("established paket istalgan portda 2-qoida bilan o'tadi", () => {
  const r = evalChain(chain, { iif: "eth1", dport: 5432 }, "established");
  return r.verdict === "accept" && r.rule === 1;
});
check("invalid paket 8080 da ham birinchi qoida bilan tashlanadi", () => {
  const r = evalChain(chain, { iif: "eth0", dport: 8080 }, "invalid");
  return r.verdict === "drop" && r.rule === 0;
});
check("hech qoida mos kelmasa policy va rule=-1", () => {
  const r = evalChain(chain, { iif: "eth0", dport: 22 }, "new");
  return r.verdict === "drop" && r.rule === -1;
});
check("boshqa interfeysdan 8080 ga yangi ulanish policy'ga tushadi", () => {
  const r = evalChain(chain, { iif: "eth1", dport: 8080 }, "new");
  return r.verdict === "drop" && r.rule === -1;
});
check("policy accept va birinchi mos qoida ustun", () => {
  const c: Chain = { policy: "accept", rules: [{ dport: 80, verdict: "drop" }, { dport: 80, verdict: "accept" }] };
  const a = evalChain(c, { iif: "x", dport: 80 }, "new");
  const b = evalChain(c, { iif: "x", dport: 81 }, "new");
  return a.verdict === "drop" && a.rule === 0 && b.verdict === "accept" && b.rule === -1;
});
```

Starter hamma paketga policy qaytaradi, shuning uchun birinchi test o'tmaydi. Har qoida uchun uchta ixtiyoriy shartni alohida tekshiring, birortasi mos kelmasa keyingi qoidaga o'ting.

## Qachon qo'llamaslik kerak

- **conntrack hamma joyda kerak emas.** Faqat trafik tashiydigan yoki yuqori tezlikda bir xil paketlarni qayta ishlaydigan host'da (masalan, CDN tugunida yoki load balancer'da) har paketni yozuv bilan kuzatish CPU va xotira narxi. Bunday trafik uchun raw priority'da `notrack` ishlatib, kuzatuvni o'chirish mumkin: lekin `ct state` va NAT shu trafik uchun ishlamaydi.
- **`ct state new accept` hamma narsani o'tkazmaydi deb o'ylamang.** Laboratoriyada ko'rdik: tasodifiy ACK ham `new`. SYN'ni qattiq talab qilish kerak bo'lsa, `tcp flags syn` qo'shing.
- **drop va reject'ni aralashtirmang.** Ichki tarmoqda reject tezroq xato beradi va debugging'ni yengillashtiradi. Tashqi tarmoqqa qaragan interfeysda esa drop skanerlovchiga kamroq ma'lumot beradi. Ammo drop klient kutubxonasining timeout'i tugaguncha ulanish urinishini ushlab turadi.
- **Bir hook'dagi bir nechta base chain'ga ishonmang.** Ruxsat bir chain'da bor, boshqa dastur (Docker, kube-proxy, CNI plugin) tomonidan qo'shilgan chain'da esa taqiq bo'lishi mumkin. `nft list ruleset` ni to'liq o'qing, faqat o'zingiz yozgan jadvalni emas.
- **`iptables` va `nft` qoidalarini aralashtirish.** `iptables-nft` o'z qoidalarini nftables jadvallarida saqlaydi. Eski `iptables-legacy` esa alohida kernel mexanizmi, ikkalasi bir host'da bir vaqtda ishlasa, qoidalar bir-birini ko'rmaydi. Bu muhitda ikkala ikkilik fayl ham o'rnatilgan.
- **Keraksiz uzun timeout.** `nf_conntrack_tcp_timeout_established` ni 5 kundan ancha qisqa qilish zarar ham beradi: sekin ishlaydigan ulanish yozuvi o'chib, keyingi paket `invalid` yoki `new` bo'lib qoladi. O'zgartirishdan oldin idle ulanish haqiqatda qancha turishini o'lchang.

## Production'da

- **Jadval to'lishi.** `cat /proc/sys/net/netfilter/nf_conntrack_count` va `nf_conntrack_max` nisbatini monitoring qiling: 80 foizdan oshsa ogohlantiring. `dmesg | grep conntrack` da `table full, dropping packet` qatori bo'lsa, muammo tasdiqlangan. Chora: `nf_conntrack_max` va (sezilarli oshirilsa) `nf_conntrack_buckets` ni oshirish, keraksiz flow'larni `notrack` qilish, timeout'larni qisqartirish, ulanishlarni qayta ishlatish (keep-alive va ulanish pullari, 60 va 75-darslar).
- **Statistika.** `/proc/net/stat/nf_conntrack` da ustunlar: `entries`, `found`, `invalid`, `insert_failed`, `drop`, `early_drop` va boshqalar. Bu muhitda sarlavha: `entries clashres found new invalid ignore delete chainlength insert insert_failed drop early_drop icmp_error expect_new expect_create expect_delete search_restart`. `drop` va `insert_failed` nolga teng bo'lmasa, conntrack paket tashlayapti. `conntrack-tools` paketidagi `conntrack -L` va `conntrack -S` shu ma'lumotni qulayroq ko'rsatadi (bu muhitda o'rnatilmagan, shuning uchun darsda `/proc` dan foydalandik).
- **Qoida tekshiruvi.** Muammoli paketni topish uchun `nft monitor trace` + `meta nftrace set 1` (faqat kerakli filtr bilan, trafik hajmini cheklab). Hisoblagichlar (`counter`) har qoidada ko'rinadi: `nft list ruleset` ni ikki marta olib farqlarni solishtirish eng oddiy usul.
- **Qoidalarni alohida jadvalga yozing.** Jadval nomi bilan (`table inet fw`) boshqaruv aniq: `nft delete table inet fw` faqat sizning qoidalaringizni olib tashlaydi, boshqa dasturlarning jadvallariga tegmaydi. `nft flush ruleset` esa hammasini, Docker va kube-proxy qoidalarini ham o'chiradi.
- **Timeout va refused'ni ajrating.** Klientdagi xato kodlari (63-dars) firewall tashlaganmi yoki port yopiqmi degan savolning birinchi javobi, tcpdump (99-dars) esa ikkinchisi: SYN chiqdimi va javob qaytdimi.

## Xulosa

- Netfilter paket yo'lida besh hook beradi: prerouting, input, forward, output, postrouting. nftables jadvallari, base chain'lari (type, hook, priority, policy) shu hook'larga qoida ulaydi.
- Priority tartibni hal qiladi: raw (-300) conntrack'dan oldin, DNAT (-100) filtrdan oldin, filter 0, SNAT (100) filtrdan keyin. `accept` faqat o'z chain'ini tugatadi, boshqa base chain paketni baribir tashlashi mumkin.
- Conntrack har flow uchun original va reply tuple saqlaydi, paketga `ct state` beradi. Yozuv zanjir oxirida confirm qilinadi, shuning uchun tashlangan paket yozuv qoldirmaydi.
- `drop` jim tashlaydi (klient timeout oladi), `reject` darhol `refused` beradi. `ct state new` faqat SYN degani emas: `tcp_loose=1` da yolg'iz ACK ham `new`.
- DNAT va masquerade conntrack yozuvidagi reply tuple orqali javobni qaytarib o'giradi. Server DNAT'dan keyin ham asl klient IP'sini ko'radi, masquerade'dan keyin esa firewall manzilini.
- Jadval hajmi cheklangan (`nf_conntrack_max`): to'lganda yangi ulanishlar tashlanadi. `nf_conntrack_count`, `/proc/net/stat/nf_conntrack` va `dmesg` ni kuzating.
