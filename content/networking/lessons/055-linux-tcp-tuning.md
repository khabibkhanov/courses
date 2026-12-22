---
n: 55
slug: linux-tcp-tuning
title: "Linux TCP tuning: sysctl va ss -i ni o'qish"
summary: "Tuning o'lchovdan boshlanadi: ss -ti qatoridan ulanishni nima cheklayotganini (cwnd, qabul oynasi, ilova) o'qish va faqat shundan keyin sozlama tanlash. Real ulanishlarda cwnd, rtt va minrtt, send va delivery_rate farqi, snd_wnd, rwnd_limited, app_limited ko'rsatiladi; SO_RCVBUF autotuning'ni qanday o'chirishi, tcp_rmem va tcp_wmem, tcp_congestion_control, tcp_ecn, tcp_slow_start_after_idle kabi sysctl'lar jadvali (bu konteyner yadrosida o'qilgan qiymatlar bilan) beriladi. Simulyatorda ss ko'zgusi va bufer hisoblagichi bor. Mashqda ss -ti qatorini maydonlarga ajratadigan parser va cheklovchini aniqlaydigan funksiya yoziladi."
duration: 60
sources:
  - id: ip-sysctl
    note: "tcp_rmem, tcp_wmem (SO_RCVBUF va SO_SNDBUF autotuning'ni o'chirishi), tcp_moderate_rcvbuf, tcp_window_scaling, tcp_congestion_control, tcp_slow_start_after_idle, tcp_notsent_lowat, tcp_no_metrics_save, tcp_ecn, tcp_pacing_ss_ratio va tcp_pacing_ca_ratio bo'yicha standart qiymatlar va ta'riflar"
  - id: man-ss
    note: "-i (--info) bo'limi: hujjatlangan maydonlar ro'yxati (wscale, rto, rtt, mss, cwnd, ssthresh, send, pacing_rate, rcv_space va boshqalar); unacked, retrans, delivery_rate, minrtt, snd_wnd, notsent, busy, rwnd_limited va app_limited bu sahifada yo'q"
  - id: man-tcp7
    note: "tcp_rmem va tcp_wmem standart qiymatlari va maksimum formulasi, SO_RCVBUF va SO_SNDBUF bilan sozlash (rmem_max va wmem_max), tcp_moderate_rcvbuf, tcp_slow_start_after_idle, tcp_ecn va TCP_CONGESTION"
quiz:
  - q: "Yuboruvchi qatori: `cwnd:39 unacked:39 snd_wnd:1763328 rtt:36.759/3.825 minrtt:0.033 delivery_rate 9570912bps`, link 10 Mbit/s. Ulanishni nima cheklaydi?"
    options:
      - "Qabul qiluvchi oynasi: `snd_wnd` chiqqani yuboruvchi oynaga qotganini bildiradi"
      - "Ilova: u yetarli ma'lumot bermayapti, shuning uchun `unacked` kichik qolgan"
      - "Tarmoq: yo'ldagi paketlar `cwnd` ga teng, link to'lgan va navbat `rtt` ni oshirgan"
      - "Yuborish buferi: `tcp_wmem` kichik bo'lgani uchun `cwnd` bundan o'sa olmayapti"
    answer: 2
    explain: "`unacked` `cwnd` ga teng: yuboruvchi congestion control ruxsat bergancha yubormoqda. `snd_wnd` 1.7 MB, `unacked * mss` esa 56 KB: qabul qiluvchi cheklamayapti. `app_limited` belgisi yo'q va `notsent` katta: ilova ham cheklamayapti. `delivery_rate` link tezligiga yaqin."
  - q: "Ilova qabul qiluvchi socket'ida `setsockopt(SO_RCVBUF)` chaqirdi. `tcp_rmem` ning maksimumini 32 MiB ga ko'tardik. Bu socket uchun nima o'zgaradi?"
    options:
      - "Hech narsa: autotuning o'chgan, `tcp_rmem` maksimumi qo'llanmaydi"
      - "Bufer yuklama ostida avtomatik ravishda 32 MiB gacha o'sa boshlaydi"
      - "Kernel `SO_RCVBUF` qiymatini bekor qilib, autotuning'ni qayta yoqadi"
      - "Window Scale o'chadi va oyna 65535 baytdan katta bo'la olmay qoladi"
    answer: 0
    explain: "Kernel hujjati: `SO_RCVBUF` bilan sozlash socket'ning avtomatik sozlanishini o'chiradi va bu holda `tcp_rmem` ning maksimumi e'tiborga olinmaydi. `socket(7)`: kernel qiymatni ikkiga ko'paytiradi va `rmem_max` bilan cheklaydi."
  - q: "`send 12290215bps` va `delivery_rate 9570912bps` bir ulanishda. Linkning tezligi 10 Mbit/s. Qaysi son tezlikning o'lchovi va nega ikkinchisi katta?"
    options:
      - "`send` o'lchov, `delivery_rate` esa hisob: navbat tufayli hisob past chiqqan"
      - "Ikkalasi ham o'lchov: farq ikki xil taymerning oddiy o'lchov xatosidan kelib chiqqan"
      - "Ikkalasi ham hisob: `send` katta, chunki unga qayta yuborilgan baytlar qo'shilgan"
      - "`delivery_rate` o'lchov; `send` esa `cwnd * mss * 8 / rtt` formulasidan chiqqan hisob"
    answer: 3
    explain: "`send` = `39 * 1448 * 8 / 0.036759` = 12.29 Mbit/s: bu `cwnd` va rtt dan hisoblangan baho. Kernel hujjati ham pacing uchun `cwnd * mss / srtt` ni shunday ta'riflaydi. `delivery_rate` esa haqiqatda yetkazilgan tezlikni o'lchaydi."
  - q: "Qatorda `cwnd:15 unacked:6 mss:1448 snd_wnd:8688 rwnd_limited:2984ms(100.0%)`. Nima qilish kerak?"
    options:
      - "Yuboruvchi tomonda congestion control'ni BBR'ga almashtirib, `cwnd` ni tezroq o'stirish"
      - "Qabul tomonida `SO_RCVBUF` ni olib tashlash yoki BDP bo'yicha kattalashtirish"
      - "Yuboruvchida `tcp_slow_start_after_idle` ni 0 qilib, `cwnd` ni saqlab qolish"
      - "Link tezligini oshirish, chunki ulanish barcha vaqt tarmoq sig'imiga tiralib turibdi"
    answer: 1
    explain: "`6 * 1448 = 8688 = snd_wnd`: yo'ldagi baytlar qabul qiluvchi oynasiga teng, `cwnd` esa to'lmagan. Ulanish barcha vaqt oynaga qotgan. Cheklash qabul qiluvchi tomonda, shuning uchun sozlama ham shu yerda."
  - q: "`rtt:36.759/3.825` va `minrtt:0.033` farqi nimani bildiradi?"
    options:
      - "Yo'lning fizik uzunligi 36 ms, `minrtt` esa faqat handshake vaqtini bildiradi"
      - "Jitter 3.8 ms, `minrtt` bilan farq esa shu jitter'ning to'plangan qiymati"
      - "Yuklama paytida 36 ms atrofida standing queue turgan, `minrtt` esa navbatsiz"
      - "`minrtt` o'lchov xatosi: RTT 33 mikrosekund bo'lishi amalda mumkin emas"
    answer: 2
    explain: "`minrtt` kernel kuzatgan eng kichik RTT (navbatsiz yo'l), `rtt` esa joriy o'rtacha. Farq navbatdagi kutish: 60 000 baytlik `tbf` navbati 10 Mbit/s da eng ko'pi bilan 48 ms qo'shadi, o'lchangan 37 ms shunga mos (53-dars)."
  - q: "Konteynerda `tcp_rmem` maksimumi 33554432, `rmem_max` esa 4194304. Bu zid emasmi?"
    options:
      - "Zid emas: `rmem_max` faqat `SO_RCVBUF` so'rovini, autotuning'ni esa `tcp_rmem` cheklaydi"
      - "Zid: kernel ikkalasidan kichigini oladi, shuning uchun autotuning 4 MiB da to'xtaydi"
      - "Zid: `rmem_max` keyin o'qiladi va `tcp_rmem` maksimumini o'z qiymatiga tushiradi"
      - "Zid: ikkisi bitta sozlamaning ikki nomi, oxirgi yozilgan qiymat amal qiladi"
    answer: 0
    explain: "`tcp_rmem` ning maksimumi avtomatik sozlanadigan buferlar uchun, `rmem_max` va `wmem_max` esa `SO_RCVBUF` va `SO_SNDBUF` bilan so'raladigan qiymatlar uchun (`tcp(7)`). Ular turli yo'llarni cheklaydi."
  - q: "`net.ipv4.tcp_ecn = 2` (standart). Bu nimani anglatadi?"
    options:
      - "ECN butunlay o'chiq: kiruvchida ham, chiquvchida ham ishlatilmaydi"
      - "Kiruvchida so'ralsa ECN qabul qilinadi, chiquvchida esa so'ralmaydi"
      - "ECN chiquvchida so'raladi, kiruvchida so'ralsa esa rad etiladi"
      - "Ikkala yo'nalishda ham ECN so'raladi va peer'dan talab qilinadi"
    answer: 1
    explain: "`tcp(7)` bo'yicha `0` o'chiq, `1` kiruvchida qabul qiladi va chiquvchida so'raydi, `2` esa kiruvchida qabul qiladi, lekin chiquvchida so'ramaydi (Linux 2.6.31 dan standart). ECN o'zi 53-darsda."
task:
  title: "ss qatorini o'qiydigan kod"
  prompt: |
    `parseSs(line)` va `limiter(info)` funksiyalarini yozing. `line` `ss -tin` ning ikkinchi qatori (yuboruvchi tomon).

    `parseSs` quyidagi qoidalar bilan `Info` obyektini qaytaradi:

    - `kalit:son` juftlik son bo'ladi (`cwnd:39` bo'yicha `cwnd = 39`); son bo'lmasa (masalan `bbr:(...)`) matn bo'lib qoladi;
    - `rtt:o'rtacha/og'ish` ikkiga ajraladi: `rtt` va `rttvar`;
    - `wscale:a,b` ikkiga ajraladi: `wscaleSnd` va `wscaleRcv`;
    - `kalit:MSms(FOIZ%)` (masalan `rwnd_limited:2984ms(100.0%)`) ikki maydon beradi: `rwnd_limited = 2984` va `rwnd_limited_pct = 100`; `busy:3640ms` oddiy son (3640);
    - `send`, `pacing_rate` va `delivery_rate` qiymatni keyingi so'zda beradi (`send 12290215bps`): `bps` siz son;
    - `FLAGS` ro'yxatidagi yalang so'zlar (`ts`, `sack`, `app_limited` va boshqalar) `true` bo'ladi, boshqa yalang so'z `cc` (algoritm nomi).

    `limiter` ulanishni nima cheklayotganini aytadi, tekshirish tartibi shunday: oyna (`unacked * mss + mss > snd_wnd` bo'lsa `"rwnd"`), keyin `cwnd` (`unacked >= cwnd` bo'lsa `"cwnd"`), keyin `app_limited` belgisi (`"app"`), aks holda `"unknown"`. Yo'q maydonlar 0 deb olinadi. `rwnd_limited` maydoni `ss(8)` da hujjatlanmagan, shuning uchun `snd_wnd` ga tayaning.
  lang: ts
  starter: |
    type Info = Record<string, number | string | boolean>;
    type Limiter = "rwnd" | "cwnd" | "app" | "unknown";
    const FLAGS = new Set(["ts", "sack", "ecn", "ecnseen", "fastopen", "app_limited"]);

    // Haqiqiy `ss -tin` chiqishi (yuboruvchi tomon), bir qatorga keltirilgan.
    const BULK = "cubic wscale:10,10 rto:240 rtt:36.759/3.825 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:39 ssthresh:28 bytes_sent:4429408 bytes_retrans:7240 bytes_acked:4365697 segs_out:3061 segs_in:1988 data_segs_out:3059 send 12290215bps lastrcv:3640 pacing_rate 14748200bps delivery_rate 9570912bps delivered:3016 busy:3640ms unacked:39 retrans:0/5 rcv_space:14480 rcv_ssthresh:64088 notsent:130320 minrtt:0.033 snd_wnd:1763328";
    const RWND = "cubic wscale:0,10 rto:208 rtt:7.25/0.054 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:15 bytes_sent:3582352 bytes_acked:3573665 segs_out:2476 segs_in:825 data_segs_out:2474 send 23966897bps lastsnd:4 lastrcv:2984 lastack:4 pacing_rate 47928832bps delivery_rate 9594696bps delivered:2469 busy:2984ms rwnd_limited:2984ms(100.0%) unacked:6 rcv_space:14480 rcv_ssthresh:64088 notsent:40544 minrtt:0.016 snd_wnd:8688";
    const APP = "cubic wscale:10,10 rto:204 rtt:0.198/0.032 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:10 bytes_sent:490000 bytes_acked:490001 segs_out:394 segs_in:118 data_segs_out:392 send 585050505bps lastsnd:4 lastrcv:1980 lastack:4 pacing_rate 1167153648bps delivery_rate 2896000000bps delivered:393 app_limited busy:8ms rcv_space:14480 rcv_ssthresh:64088 minrtt:0.016 snd_wnd:81920";

    // ss -ti qatorini maydonlarga ajratadi. Hozir faqat `kalit:qiymat` juftliklarini matn sifatida oladi.
    function parseSs(line: string): Info {
      const info: Info = {};
      for (const tok of line.trim().split(/\s+/)) {
        const i = tok.indexOf(":");
        if (i > 0) info[tok.slice(0, i)] = tok.slice(i + 1);
      }
      return info;
    }

    // Ulanishni nima cheklayotganini aytadi: "rwnd", "cwnd", "app" yoki "unknown".
    function limiter(info: Info): Limiter {
      return "unknown";
    }

    for (const [nom, line] of [["BULK", BULK], ["RWND", RWND], ["APP", APP]] as const) {
      const f = parseSs(line);
      console.log(nom, "cc:", f.cc, "cwnd:", f.cwnd, "rtt:", f.rtt, "->", limiter(f));
    }
  solution: |
    type Info = Record<string, number | string | boolean>;
    type Limiter = "rwnd" | "cwnd" | "app" | "unknown";
    const FLAGS = new Set(["ts", "sack", "ecn", "ecnseen", "fastopen", "app_limited"]);

    // Haqiqiy `ss -tin` chiqishi (yuboruvchi tomon), bir qatorga keltirilgan.
    const BULK = "cubic wscale:10,10 rto:240 rtt:36.759/3.825 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:39 ssthresh:28 bytes_sent:4429408 bytes_retrans:7240 bytes_acked:4365697 segs_out:3061 segs_in:1988 data_segs_out:3059 send 12290215bps lastrcv:3640 pacing_rate 14748200bps delivery_rate 9570912bps delivered:3016 busy:3640ms unacked:39 retrans:0/5 rcv_space:14480 rcv_ssthresh:64088 notsent:130320 minrtt:0.033 snd_wnd:1763328";
    const RWND = "cubic wscale:0,10 rto:208 rtt:7.25/0.054 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:15 bytes_sent:3582352 bytes_acked:3573665 segs_out:2476 segs_in:825 data_segs_out:2474 send 23966897bps lastsnd:4 lastrcv:2984 lastack:4 pacing_rate 47928832bps delivery_rate 9594696bps delivered:2469 busy:2984ms rwnd_limited:2984ms(100.0%) unacked:6 rcv_space:14480 rcv_ssthresh:64088 notsent:40544 minrtt:0.016 snd_wnd:8688";
    const APP = "cubic wscale:10,10 rto:204 rtt:0.198/0.032 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:10 bytes_sent:490000 bytes_acked:490001 segs_out:394 segs_in:118 data_segs_out:392 send 585050505bps lastsnd:4 lastrcv:1980 lastack:4 pacing_rate 1167153648bps delivery_rate 2896000000bps delivered:393 app_limited busy:8ms rcv_space:14480 rcv_ssthresh:64088 minrtt:0.016 snd_wnd:81920";

    // ss -ti qatorini maydonlarga ajratadi.
    function parseSs(line: string): Info {
      const info: Info = {};
      const toks = line.trim().split(/\s+/);
      for (let k = 0; k < toks.length; k++) {
        const tok = toks[k];
        if (tok === "send" || tok === "pacing_rate" || tok === "delivery_rate") {
          info[tok] = parseFloat(toks[++k]); // "12290215bps"
          continue;
        }
        const i = tok.indexOf(":");
        if (i < 0) {
          if (FLAGS.has(tok)) info[tok] = true;
          else info.cc = tok;
          continue;
        }
        const key = tok.slice(0, i);
        const val = tok.slice(i + 1);
        if (key === "rtt") {
          const [avg, dev] = val.split("/");
          info.rtt = parseFloat(avg);
          info.rttvar = parseFloat(dev);
        } else if (key === "wscale") {
          const [snd, rcv] = val.split(",");
          info.wscaleSnd = parseFloat(snd);
          info.wscaleRcv = parseFloat(rcv);
        } else {
          const pct = val.match(/^([\d.]+)ms\(([\d.]+)%\)$/);
          if (pct) {
            info[key] = parseFloat(pct[1]);
            info[key + "_pct"] = parseFloat(pct[2]);
          } else {
            const num = parseFloat(val);
            info[key] = Number.isNaN(num) ? val : num;
          }
        }
      }
      return info;
    }

    // Ulanishni nima cheklayotganini aytadi: "rwnd", "cwnd", "app" yoki "unknown".
    function limiter(info: Info): Limiter {
      const n = (k: string) => (typeof info[k] === "number" ? (info[k] as number) : 0);
      const inflight = n("unacked") * n("mss");
      if (n("snd_wnd") > 0 && inflight + n("mss") > n("snd_wnd")) return "rwnd";
      if (n("cwnd") > 0 && n("unacked") >= n("cwnd")) return "cwnd";
      if (info.app_limited === true) return "app";
      return "unknown";
    }

    for (const [nom, line] of [["BULK", BULK], ["RWND", RWND], ["APP", APP]] as const) {
      const f = parseSs(line);
      console.log(nom, "cc:", f.cc, "cwnd:", f.cwnd, "rtt:", f.rtt, "->", limiter(f));
    }
  solutionNotes: |
    - `send`, `pacing_rate` va `delivery_rate` qiymati alohida so'zda keladi (`send 12290215bps`), ikki nuqtasiz: shuning uchun tokenlar bo'yicha indeks bilan yurib, keyingi tokenni olish kerak. `parseFloat("12290215bps")` raqamni oladi.
    - `rtt:36.759/3.825`, `wscale:10,10` va `rwnd_limited:2984ms(100.0%)` maxsus shakllar: har biri alohida tarmoq. Oddiy `parseFloat` bu hollarda faqat birinchi sonni olardi.
    - Yalang so'zlar ikki xil: `FLAGS` ro'yxatidagilar `true`, qolgani congestion control nomi (`cc`). `cubic` yoki `bbr` ro'yxatda yo'qligi uchun qoida "boshqa yalang so'z" shaklida yozilgan, nomlar ro'yxati kerak emas.
    - `limiter` da tekshirish tartibi muhim: oyna ham, `cwnd` ham to'lgan bo'lsa `rwnd` ustun, chunki cheklovchi qabul qiluvchi: `cwnd` ni oshirish yordam bermaydi. `unacked * mss + mss > snd_wnd` sharti oynaga "bitta segment sig'maydigan" holatni ham qamraydi.
    - `unacked` yo'q (`APP` qatori) bo'lsa 0 deb olinadi, shuning uchun `unacked >= cwnd` yolg'on bo'ladi va tekshirish `app_limited` ga o'tadi.
  checklist:
    - "`rtt`, `wscale` va `rwnd_limited` maxsus shakllari ajratilgan"
    - "`send`, `pacing_rate`, `delivery_rate` keyingi tokendan olinadi va `bps` siz son"
    - "Yalang so'zlar: `FLAGS` bo'yicha `true`, qolgani `cc`"
    - "`limiter` tartibi: `rwnd`, `cwnd`, `app`, `unknown`"
    - "Yo'q maydonlar (`unacked`, `snd_wnd`) xato bermaydi"
---

## Muammo

Mijoz shikoyat qiladi: serverdan 2 GB lik fayl yuklab olish 1 Gbit/s kanalda ham bir necha minut oladi. Jamoadagi kimdir internetdan "yuqori tezlik uchun TCP sozlamalari" topib, `net.ipv4.tcp_rmem` va `tcp_wmem` ga yuzlab megabayt yozib chiqadi. Hech narsa o'zgarmaydi. Boshqa serverda esa aksincha: bir xil sozlama yordam beradi, lekin xotira tugab qoladi.

Muammo sozlamalarda emas, tartibda. Tuning "bu raqamlarni qo'ying" emas, o'lchov, gipoteza va bitta o'zgarish. Linux bu o'lchovni har ulanish uchun beradi: `ss -ti` ulanishning `cwnd`, `rtt`, `snd_wnd`, `pacing_rate` va boshqa ichki holatini ko'rsatadi. Bu dars ikki narsani o'rgatadi: qaysi `sysctl` nimani boshqaradi, va `ss -ti` qatoridan ulanishni nima cheklayotganini qanday o'qish kerak. Chiqishlar shu mashinadagi lokal network namespace'lardan olingan.

## Asosiy g'oya

### O'lchov, cheklovchi, bitta o'zgarish

Bitta ulanishning tezligini 54-darsda ko'rgan uch chegara belgilaydi: link, oyna va yo'qolish. `ss -ti` yuboruvchi tomonda oyna chegarasining ikkala yarmini ko'rsatadi: yuboruvchining `cwnd`'i va qabul qiluvchi e'lon qilgan `snd_wnd`. Ulanishni to'rt narsa cheklashi mumkin:

- **cwnd:** yo'ldagi (`unacked`) paketlar soni `cwnd` ga teng. Yuboruvchi congestion control ruxsat bergancha yubormoqda. Sabab odatda tarmoq: link to'lgan yoki yo'qolish bor.
- **rwnd:** yo'ldagi baytlar qabul qiluvchi oynasiga (`snd_wnd`) teng. Qabul qiluvchi buferi kichik. Sozlamani qabul qiluvchi tomonda o'zgartirasiz.
- **app (app-limited):** ilova yetarli ma'lumot bermayapti. `ss` buni `app_limited` belgisi bilan ko'rsatadi. Kernel sozlamasi yordam bermaydi.
- **send buffer yoki CPU:** ilova yozayapti, lekin yuboruvchi buferi to'lgan yoki mashina band. `notsent` va `Send-Q` shuni bildiradi.

Faqat shundan keyin sozlama tanlanadi. Teskari tartib (avval sozlama, keyin umid) ishlamaydi: kerak bo'lmagan sozlama yaxshi holda zarar bermaydi, lekin foyda ham bermaydi.

### Qaysi sysctl nimani boshqaradi

`sysctl` kernel parametrlari. TCP uchun asosiylari quyidagi jadvalda. Oxirgi ustundagi qiymatlar shu darsdagi konteynerning yadrosida (6.18) o'qilgan.

| Sozlama | Nima qiladi | Bu konteyner yadrosida |
|---|---|---|
| `net.ipv4.tcp_rmem` | `min default max` qabul buferi, bayt. `max` avtomatik sozlash chegarasi | `4096 131072 33554432` |
| `net.ipv4.tcp_wmem` | `min default max` yuborish buferi | `4096 16384 4194304` |
| `net.ipv4.tcp_moderate_rcvbuf` | qabul buferini avtomatik sozlash (autotuning) | `1` |
| `net.core.rmem_max`, `wmem_max` | `SO_RCVBUF` va `SO_SNDBUF` bilan so'ralgan buferning chegarasi | `4194304` |
| `net.ipv4.tcp_window_scaling` | RFC 7323 Window Scale (45-dars) | `1` |
| `net.ipv4.tcp_congestion_control` | yangi ulanishlar uchun standart algoritm | `bbr` |
| `net.ipv4.tcp_ecn` | `0` o'chiq, `1` so'raydi va qabul qiladi, `2` faqat so'ralsa qabul qiladi | `2` |
| `net.ipv4.tcp_slow_start_after_idle` | RTO'dan uzoq jim turgandan keyin cwnd'ni qisqartirish | `1` |
| `net.ipv4.tcp_notsent_lowat` | yuborilmagan baytlar shu qiymatdan kam bo'lgandagina `poll` yozishga tayyor deydi (standart: cheksiz) | `4294967295` |
| `net.ipv4.tcp_no_metrics_save` | `1` bo'lsa ulanish yopilganda o'lchovlar route cache'ga saqlanmaydi (`0`: saqlanadi) | `0` |

Bu qiymatlar mashinaga bog'liq: `tcp(7)` bo'yicha `tcp_rmem` ning standart maksimumi `max(87380, min(4 MB, tcp_mem[1] * PAGE_SIZE / 128))`, ya'ni odatda 4 MB gacha, bu konteynerda esa 32 MiB. Boshqa serverning qiymatini ko'chirib bo'lmaydi: avval o'zingiznikini o'qing.

## Chuqurroq: buferlar va `ss -ti`

### Qabul buferi, autotuning va SO_RCVBUF

`tcp_rmem` ning o'rta qiymati (131072) yangi ulanishning boshlang'ich buferi. Kernel hujjatiga ko'ra bu qiymat 65535 baytlik boshlang'ich oynani beradi: bufer to'liq oyna sifatida e'lon qilinmaydi, bir qismi xizmat ma'lumotlari uchun ajratiladi. Shuning uchun oyna W bo'lsin desangiz, bufer ikki baravar atrofida bo'lishi kerak (ikkitadan bittasi). Ulanish boshlangach `tcp_moderate_rcvbuf=1` bo'lsa, kernel buferni yo'lning o'zi talab qilgan o'lchamgacha o'stiradi, lekin `tcp_rmem` ning maksimumidan oshirmaydi. Yuborish buferi uchun ham shu: `tcp_wmem`.

Ilova `setsockopt(SO_RCVBUF)` chaqirsa, autotuning shu socket uchun o'chadi va `tcp_rmem` ning maksimumi e'tiborga olinmaydi. `socket(7)` bo'yicha kernel so'ralgan qiymatni ikkiga ko'paytiradi va `rmem_max` bilan cheklaydi. Shu sababdan "ehtiyot shart" `SO_RCVBUF` odatda zarar qiladi: 54-darsdagi 8 KiB tajribada oyna qotib qolgan edi. Ma'lumot oqimi uchun buferni ilovada qo'lda belgilash faqat o'lchangan BDP asosida to'g'ri.

Bufer qancha bo'lishi kerak? Oyna kamida BDP bo'lishi kerak, bufer esa yuqoridagi nisbat bo'yicha uning ikki baravari atrofida. Pastdagi hisoblagich buni va xotira narxini ko'rsatadi.

### `ss -ti` maydonlari

`ss -ti` har TCP ulanish uchun ikki qator beradi: birinchisida holat va manzillar, ikkinchisida `tcp_info` dan olingan maydonlar. `-n` nomlarni hal qilmaydi. `ss(8)` quyidagi maydonlarni hujjatlaydi: `ts`, `sack`, `ecn`, `ecnseen`, `fastopen` (belgilar), congestion algoritm nomi, `wscale`, `rto`, `backoff`, `rtt:<o'rtacha>/<og'ish>`, `ato`, `mss`, `cwnd`, `pmtu`, `ssthresh`, `bytes_acked`, `bytes_received`, `segs_out`, `segs_in`, `send`, `lastsnd`, `lastrcv`, `lastack`, `pacing_rate` va `rcv_space`. Real chiqishda yana ko'p maydon bor (`unacked`, `retrans`, `delivery_rate`, `minrtt`, `snd_wnd`, `notsent`, `busy`, `rwnd_limited`, `app_limited`, `rcv_ssthresh`), ular `ss(8)` da yo'q. Ularning ma'nosini nomidan va o'lchovlardan oldim: har birini quyida mos sonlar bilan tekshiraman.

Muhim farq: man sahifasi `wscale:<snd_wscale>:<rcv_wscale>` deydi (ikki nuqta bilan), real chiqish `wscale:10,10` (vergul bilan) ko'rsatadi. Bunday farqlar uchun hujjatga emas, o'zingizning `ss` versiyangizning chiqishiga tayaning.

## Misol: real ulanishni o'qish

### Sozlamalarni o'qish

Avval shu konteynerdagi qiymatlarni `sysctl` bilan o'qiymiz.

```bash
ip netns exec l53c sysctl net.ipv4.tcp_rmem net.ipv4.tcp_wmem net.ipv4.tcp_moderate_rcvbuf \
  net.ipv4.tcp_window_scaling net.ipv4.tcp_congestion_control net.ipv4.tcp_available_congestion_control \
  net.ipv4.tcp_ecn net.ipv4.tcp_slow_start_after_idle net.ipv4.tcp_notsent_lowat \
  net.ipv4.tcp_no_metrics_save net.core.rmem_max net.core.wmem_max
```

```text
net.ipv4.tcp_rmem = 4096    131072  33554432
net.ipv4.tcp_wmem = 4096    16384   4194304
net.ipv4.tcp_moderate_rcvbuf = 1
net.ipv4.tcp_window_scaling = 1
net.ipv4.tcp_congestion_control = bbr
net.ipv4.tcp_available_congestion_control = reno bbr cubic
net.ipv4.tcp_ecn = 2
net.ipv4.tcp_slow_start_after_idle = 1
net.ipv4.tcp_notsent_lowat = 4294967295
net.ipv4.tcp_no_metrics_save = 0
net.core.rmem_max = 4194304
net.core.wmem_max = 4194304
```

`tcp_rmem` ning maksimumi (32 MiB) `rmem_max` (4 MiB) dan katta. Bu ziddiyat emas: `rmem_max` faqat `SO_RCVBUF` bilan so'raladigan buferni cheklaydi, autotuning esa `tcp_rmem` ning maksimumigacha o'sadi.

### Katta yuklash paytidagi ulanish

Ikki namespace orasida 10 Mbit/s `tbf` link (navbat 60 000 bayt), yuboruvchi CUBIC bilan 6 soniya uzluksiz yozadi. Ulanishning boshida (0.15 s) va barqaror holatda (3.65 s) yuboruvchi tomonda `ss -tin` oldik. `-n` nomlarni hal qilmaydi, `dst` esa faqat shu ulanishni ko'rsatadi.

```bash
ip netns exec l53c tc qdisc replace dev v53c root tbf rate 10mbit burst 15000 limit 60000
ip netns exec l53c python3 l053-send.py cubic 6 &      # uzluksiz sendall(), CUBIC
sleep 3.65
ip netns exec l53c ss -tin dst 192.0.2.2:5301
```

```text
State Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
ESTAB 0      186792     192.0.2.1:37714    192.0.2.2:5301
     cubic wscale:10,10 rto:240 rtt:36.759/3.825 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:39 ssthresh:28 bytes_sent:4429408 bytes_retrans:7240 bytes_acked:4365697 segs_out:3061 segs_in:1988 data_segs_out:3059 send 12290215bps lastrcv:3640 pacing_rate 14748200bps delivery_rate 9570912bps delivered:3016 busy:3640ms unacked:39 retrans:0/5 rcv_space:14480 rcv_ssthresh:64088 notsent:130320 minrtt:0.033 snd_wnd:1763328
```

Maydonlarni birin-ketin o'qiymiz.

- `cubic`: bu ulanishning congestion control algoritmi (51-dars).
- `rtt:36.759/3.825`: o'rtacha RTT 36.8 ms, og'ish 3.8 ms. `minrtt:0.033`: kernel kuzatgan eng kichik RTT 0.033 ms. Farq 36.7 ms: bu yo'l emas, `tbf` navbati. `ss -ti` da `rtt` bilan `minrtt` ni solishtirish standing queue'ni ko'rishning eng tez yo'li (53-dars). 60 000 baytlik navbat 10 Mbit/s da eng ko'pi bilan 48 ms qo'shadi, o'lchangan 37 ms shunga mos.
- `cwnd:39` va `unacked:39`: yo'lda 39 ta segment, cwnd to'lgan. `39 * 1448 = 56 472` bayt, bu `tbf` navbatiga (60 000) deyarli teng: yuboruvchi navbatni to'ldirgan. `ssthresh:28`: oldingi yo'qolishdan keyingi chegara.
- `snd_wnd:1763328`: qabul qiluvchi e'lon qilgan oyna, 1.7 MB. `cwnd * mss` (56 KB) undan ancha kichik, ya'ni qabul qiluvchi cheklamayapti. Qiymat 1024 ga bo'linadi (`wscale:10`), 7323 dagi masshtab shu.
- `send 12290215bps`: `cwnd * mss * 8 / rtt` = `39 * 1448 * 8 / 0.036759` = 12.29 Mbit/s. Bu yuborish tezligining bahosi, o'lchov emas. Haqiqiy tezlik `delivery_rate 9570912bps`: 9.57 Mbit/s, link tezligi. `send` kattaroq chiqdi, chunki rtt navbat hisobiga oshgan.
- `pacing_rate 14748200bps`: kernel paketlarni shu tezlikda tarqatib yuboradi. Kernel hujjati bo'yicha u `cwnd * mss / srtt` ga `tcp_pacing_ca_ratio` (standart 120%) yoki slow start'da `tcp_pacing_ss_ratio` (200%) ni qo'llab hisoblanadi: `14748200 / 12290215` = 1.2.
- `bytes_retrans:7240` va `retrans:0/5`: beshta segment qayta yuborilgan (`5 * 1448 = 7240`), hozir yo'lda qayta yuborilgani yo'q. Qayta yuborish ulushi `7240 / 4429408`, 0.16%.
- `notsent:130320` va `Send-Q 186792`: ilova yozgan, lekin hali yuborilmagan baytlar. Ilova tezroq yozyapti, shuning uchun u cheklovchi emas.
- `busy:3640ms`: ulanish bandligi (yuboriladigan narsa bor edi). Aniq tavsifi `ss(8)` da yo'q; qiymat o'lchov vaqtiga (3.65 s) deyarli teng.
- `rcv_space`, `rcv_ssthresh`: qabul buferini avtomatik sozlashning ichki o'zgaruvchilari (`ss(8)` `rcv_space` ni shunday ta'riflaydi). Yuboruvchini tahlil qilishda kerak emas.

Xulosa: bu ulanishni `cwnd` cheklaydi, ya'ni tarmoq (10 Mbit/s link). Sozlama yordam bermaydi: kanalni kengaytirish yoki navbatni boshqarish (AQM) kerak.

### Oynaga qotgan ulanish

Endi qabul qiluvchi `SO_RCVBUF = 8192` bilan ochiq (54-dars). Xuddi shu link, yuboruvchi shu.

```bash
ip netns exec l53s python3 l054-recv.py 5401 8192 5 &    # qabul qiluvchi SO_RCVBUF=8192
ip netns exec l53c python3 l054-send.py 5401 6 &
sleep 3
ip netns exec l53c ss -tin dst 192.0.2.2:5401
```

```text
State Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
ESTAB 0      49232      192.0.2.1:57906    192.0.2.2:5401
     cubic wscale:0,10 rto:208 rtt:7.25/0.054 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:15 bytes_sent:3582352 bytes_acked:3573665 segs_out:2476 segs_in:825 data_segs_out:2474 send 23966897bps lastsnd:4 lastrcv:2984 lastack:4 pacing_rate 47928832bps delivery_rate 9594696bps delivered:2469 busy:2984ms rwnd_limited:2984ms(100.0%) unacked:6 rcv_space:14480 rcv_ssthresh:64088 notsent:40544 minrtt:0.016 snd_wnd:8688
```

Farqlarga qarang. `snd_wnd:8688` kichik: `6 * 1448 = 8688`, ya'ni `unacked * mss` aynan `snd_wnd` ga teng. `cwnd:15` hali to'lmagan (`unacked` 6). `rwnd_limited:2984ms(100.0%)`: ulanish barcha vaqt qabul qiluvchi oynasi bilan cheklangan. `wscale:0,10`: birinchi son 0 chiqdi, chunki bu ulanishda buferi kichik qabul qiluvchi masshtablamadi (oldingi qatorda ikkalasi 10 edi). `rtt:7.25` ham `minrtt:0.016` dan ancha katta: 8688 bayt oyna `tbf` dan 7 ms ga uzatiladi.

Bu holatda yuboruvchi tomonda hech nima sozlanmaydi. Chora qabul qiluvchida: `SO_RCVBUF` ni olib tashlash yoki o'lchangan BDP asosida kattalashtirish va `tcp_rmem` ning maksimumini tekshirish.

### Ilova bermayapti

Uchinchi holat: ilova har 20 ms da 5000 bayt yozadi (250 KB/s, 2 Mbit/s atrofida), link esa 10 Mbit/s.

```bash
ip netns exec l53c python3 l055-app.py &    # har 20 ms da sendall(5000 bayt)
sleep 2
ip netns exec l53c ss -tin dst 192.0.2.2:5301
```

```text
State Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
ESTAB 0      0          192.0.2.1:33074    192.0.2.2:5301
     cubic wscale:10,10 rto:204 rtt:0.198/0.032 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:10 bytes_sent:490000 bytes_acked:490001 segs_out:394 segs_in:118 data_segs_out:392 send 585050505bps lastsnd:4 lastrcv:1980 lastack:4 pacing_rate 1167153648bps delivery_rate 2896000000bps delivered:393 app_limited busy:8ms rcv_space:14480 rcv_ssthresh:64088 minrtt:0.016 snd_wnd:81920
```

`app_limited` belgisi bor, `unacked` va `notsent` yo'q (`Send-Q 0`: yo'lda ham, buferda ham hech narsa yo'q), `busy:8ms` (yuboriladigan ma'lumot bo'lgan vaqt atigi 8 ms), `rtt:0.198` (navbat yo'q). `send 585 Mbit/s` va `delivery_rate` 2.9 Gbit/s kabi katta sonlarga aldanmang: `send` `cwnd / rtt` ning hisobi, `delivery_rate` esa ilova cheklagan ulanishda ishonchli emas. Bu ulanish haqiqatda 2 Mbit/s atrofida yubordi.

### Algoritm `ss` da

`tcp_congestion_control` yangi ulanishlarning standartini belgilaydi, `ss` esa har ulanishning haqiqiy algoritmini ko'rsatadi. Bu konteynerda standart `bbr`. Yuboruvchi ikki xil standart bilan ishlaganda `ss -ti` quyidagini ko'rsatdi (`sysctl -w net.ipv4.tcp_congestion_control=...`, shu namespace'da).

```bash
ip netns exec l53c sysctl -w net.ipv4.tcp_congestion_control=bbr    # keyin reno
ip netns exec l53c python3 l055-send.py default 3 &    # setsockopt'siz: standartdan oladi
sleep 2.2
ip netns exec l53c ss -tin dst 192.0.2.2:5301 | tail -1
```

```text
# tcp_congestion_control=bbr
bbr  rtt:17.703/2.989  cwnd:18  ssthresh:138 bbr:(bw:9638128bps,mrtt:0.035,pacing_gain:1,cwnd_gain:2) pacing_rate 9541752bps delivery_rate 9461904bps minrtt:0.035
# tcp_congestion_control=reno
reno  rtt:14.777/0.326  cwnd:52 pacing_rate 81523640bps delivery_rate 9607960bps minrtt:4.833
```

BBR qatorida yana `bbr:(bw:...,mrtt:...,pacing_gain:...,cwnd_gain:...)` maydoni bor: BBR modeli (52-dars) o'zining bandwidth bahosi 9.64 Mbit/s va eng kichik RTT'ni ko'rsatadi. `cwnd:18` kichik: BBR navbatni to'ldirmaydi. Reno qatorida bu maydon yo'q. Bu yerda `cubic` ni standart qilib bo'lmadi: sysctl "Operation not permitted" qaytardi, `reno` va `bbr` esa o'rnatildi (sababi tekshirilmagan; bu namespace'da `tcp_allowed_congestion_control` `reno bbr`). Ilova esa `setsockopt(TCP_CONGESTION)` bilan socket uchun algoritmni o'zi tanlay oladi, shu bilan oldingi tajribalarda `cubic` ishlatildi.

### Modelda: `ss` ko'zgusi

Simulyatorda xuddi shu kattaliklarni `c.cwnd`, `c.srtt`, `c.rto` va `c.stats` dan o'qiymiz. 10 Mbit/s link, RTT 22 ms atrofida, Reno, navbat 100 paket. Har 250 ms da `ss`ga o'xshash ko'rinish chiqaramiz.

```net run
const sim = new net.Sim({ seed: 1 });
const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
const r = sim.router("r1");
const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.1.1/24" });
const { link: bottleneck } = sim.connect(r, b, { delay: 9, bandwidth: 10e6, queue: 100 }, { a: "10.0.2.1/24" });
b.tcp.listen(80, () => {}, { rcvBuf: 1_000_000 });
const c = a.tcp.connect("10.0.2.2", 80, { cc: "reno" });
c.on("state", (s) => { if (s === "ESTABLISHED") c.write(50_000_000); });

// Modelda `ss -ti` ga o'xshash ko'rinish: har 250 ms da ulanish holatini o'qiymiz.
const rows: any[] = [];
let prev = 0;
for (let t = 250; t <= 3000; t += 250) {
  sim.at(t, () => {
    rows.push({
      t_ms: t,
      cwnd: (c.cwnd / c.mss).toFixed(0),
      ssthresh: c.ssthresh === Infinity ? "inf" : (c.ssthresh / c.mss).toFixed(0),
      rtt_ms: c.srtt!.toFixed(1),
      rto_ms: c.rto.toFixed(0),
      send_Mbit: ((c.cwnd * 8) / (c.srtt! / 1000) / 1e6).toFixed(1),
      delivered_Mbit: (((c.stats.bytesAcked - prev) * 8) / 0.25 / 1e6).toFixed(1),
      retrans: c.stats.retransmits,
    });
    prev = c.stats.bytesAcked;
  });
}
sim.run({ until: 3000 });
net.table(rows);
console.log("bottleneck navbati:", bottleneck.queueLength(0), "paket, tashlandi:", bottleneck.stats[0].queueDrops);
```

```text
 t_ms | cwnd | ssthresh | rtt_ms | rto_ms | send_Mbit | delivered_Mbit | retrans
------+------+----------+--------+--------+-----------+----------------+---------
 250  | 91   | inf      | 27.8   | 200    | 38.2      | 7.6            | 0
 500  | 89   | 89       | 46.9   | 218    | 22.0      | 8.0            | 0
 750  | 89   | 89       | 58.2   | 277    | 17.9      | 11.5           | 59
 1000 | 92   | 89       | 69.3   | 269    | 15.4      | 9.7            | 59
 1250 | 94   | 89       | 82.4   | 246    | 13.3      | 9.7            | 59
 1500 | 96   | 89       | 89.2   | 229    | 12.6      | 9.7            | 59
 1750 | 98   | 89       | 95.1   | 214    | 12.0      | 9.7            | 59
 2000 | 100  | 89       | 100.1  | 202    | 11.7      | 9.7            | 59
 2250 | 102  | 89       | 104.5  | 200    | 11.4      | 9.8            | 59
 2500 | 104  | 89       | 108.4  | 200    | 11.2      | 9.7            | 59
 2750 | 106  | 89       | 112.0  | 200    | 11.1      | 9.7            | 59
 3000 | 108  | 89       | 115.3  | 200    | 10.9      | 9.7            | 59
bottleneck navbati: 90 paket, tashlandi: 59
```

Modelda ham real chiqishdagi qonuniyat ko'rinadi. Boshida (250 ms) `send` 38 Mbit/s: cwnd katta, rtt hali kichik, link esa 10 Mbit/s. Navbat to'lgach (`retrans` 59, bir marta yo'qolish) rtt 28 dan 115 ms gacha o'sadi, cwnd esa 89 dan 108 gacha: `send` 10.9 ga tushib linkka yaqinlashadi, o'lchangan `delivered` esa doim 9.7 Mbit/s atrofida. Demak `send` va `cwnd / rtt` navbat to'lganda link tezligiga yaqinlashadi, lekin ular tezlik o'lchovi emas. Tezlik uchun `delivery_rate` yoki `bytes_acked` farqini oling. Modelda tashlangan paketlar soni (59) va `retrans` ham mos keladi.

### Bufer hisoblagichi

Qabul buferini sozlashdan oldin yo'l uchun kerakli o'lchamni hisoblang. Qoida yuqoridagi hujjat misolidan: oyna uchun bufer ikki baravar atrofida. Bu mening baholashim, kafolat emas, shuning uchun natijani doim `ss -ti` bilan tekshiring.

```net run
type P = { nom: string; bw: number; rtt: number }; // bit/s, ms
const paths: P[] = [
  { nom: "ofis LAN", bw: 1e9, rtt: 1 },
  { nom: "mintaqa 1 Gbit/s", bw: 1e9, rtt: 20 },
  { nom: "qit'a 1 Gbit/s", bw: 1e9, rtt: 150 },
  { nom: "qit'a 10 Gbit/s", bw: 10e9, rtt: 150 },
];
const MAX_DEFAULT = 4 * 1024 * 1024; // tcp(7): standart tcp_rmem max, odatda 4 MB gacha
net.table(
  paths.map((p) => {
    const bdp = (p.bw * p.rtt) / 1000 / 8; // bayt
    const bufer = 2 * bdp; // oyna uchun bufer ~ 2 * oyna
    return {
      yol: p.nom,
      BDP_KB: (bdp / 1024).toFixed(0),
      bufer_MB: (bufer / 1024 / 1024).toFixed(1),
      "4MB_yetadimi": bufer <= MAX_DEFAULT ? "ha" : "yo'q",
      "1000_ulanish_GB": ((1000 * bufer) / 1024 ** 3).toFixed(1),
    };
  }),
);
```

```text
 yol              | BDP_KB | bufer_MB | 4MB_yetadimi | 1000_ulanish_GB
------------------+--------+----------+--------------+-----------------
 ofis LAN         | 122    | 0.2      | ha           | 0.2
 mintaqa 1 Gbit/s | 2441   | 4.8      | yo'q         | 4.7
 qit'a 1 Gbit/s   | 18311  | 35.8     | yo'q         | 34.9
 qit'a 10 Gbit/s  | 183105 | 357.6    | yo'q         | 349.2
```

Faqat ofis LAN'da standart maksimum (4 MB) yetadi. Mintaqada (20 ms) bufer 4.8 MB kerak, ya'ni standartdan biroz ko'p: bitta ulanish 1 Gbit/s ni to'ldirolmaydi. Qit'alararo 1 Gbit/s yo'lda BDP 18 MB, bufer 36 MB atrofida, 10 Gbit/s da esa 358 MB. Oxirgi ustun ogohlantiradi: 1000 ta shunday ulanish eng yomon holda 1 Gbit/s da 35 GB, 10 Gbit/s da 349 GB xotira talab qiladi. Maksimumni yo'lingiz talab qiladigan darajada qo'ying, "ehtiyot shart" bilan emas.

### Mashq: ss qatorini o'qiydigan kod

Real `ss -ti` qatorlarini avtomat o'qish monitoring skriptlarining asosi. `parseSs` qatorni maydonlarga ajratsin, `limiter` esa 1-bo'limdagi qoidalar bo'yicha cheklovchini aytsin. Uchta namuna (`BULK`, `RWND`, `APP`) yuqoridagi real qatorlar.

```net run
type Info = Record<string, number | string | boolean>;
type Limiter = "rwnd" | "cwnd" | "app" | "unknown";
const FLAGS = new Set(["ts", "sack", "ecn", "ecnseen", "fastopen", "app_limited"]);

// Haqiqiy `ss -tin` chiqishi (yuboruvchi tomon), bir qatorga keltirilgan.
const BULK = "cubic wscale:10,10 rto:240 rtt:36.759/3.825 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:39 ssthresh:28 bytes_sent:4429408 bytes_retrans:7240 bytes_acked:4365697 segs_out:3061 segs_in:1988 data_segs_out:3059 send 12290215bps lastrcv:3640 pacing_rate 14748200bps delivery_rate 9570912bps delivered:3016 busy:3640ms unacked:39 retrans:0/5 rcv_space:14480 rcv_ssthresh:64088 notsent:130320 minrtt:0.033 snd_wnd:1763328";
const RWND = "cubic wscale:0,10 rto:208 rtt:7.25/0.054 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:15 bytes_sent:3582352 bytes_acked:3573665 segs_out:2476 segs_in:825 data_segs_out:2474 send 23966897bps lastsnd:4 lastrcv:2984 lastack:4 pacing_rate 47928832bps delivery_rate 9594696bps delivered:2469 busy:2984ms rwnd_limited:2984ms(100.0%) unacked:6 rcv_space:14480 rcv_ssthresh:64088 notsent:40544 minrtt:0.016 snd_wnd:8688";
const APP = "cubic wscale:10,10 rto:204 rtt:0.198/0.032 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:10 bytes_sent:490000 bytes_acked:490001 segs_out:394 segs_in:118 data_segs_out:392 send 585050505bps lastsnd:4 lastrcv:1980 lastack:4 pacing_rate 1167153648bps delivery_rate 2896000000bps delivered:393 app_limited busy:8ms rcv_space:14480 rcv_ssthresh:64088 minrtt:0.016 snd_wnd:81920";

// ss -ti qatorini maydonlarga ajratadi. Hozir faqat `kalit:qiymat` juftliklarini matn sifatida oladi.
function parseSs(line: string): Info {
  const info: Info = {};
  for (const tok of line.trim().split(/\s+/)) {
    const i = tok.indexOf(":");
    if (i > 0) info[tok.slice(0, i)] = tok.slice(i + 1);
  }
  return info;
}

// Ulanishni nima cheklayotganini aytadi: "rwnd", "cwnd", "app" yoki "unknown".
function limiter(info: Info): Limiter {
  return "unknown";
}

for (const [nom, line] of [["BULK", BULK], ["RWND", RWND], ["APP", APP]] as const) {
  const f = parseSs(line);
  console.log(nom, "cc:", f.cc, "cwnd:", f.cwnd, "rtt:", f.rtt, "->", limiter(f));
}
```

```net test
const near = (a: unknown, b: number, tol = 1e-9) => typeof a === "number" && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
check("sonli maydonlar son bo'ladi, cc va wscale ajratiladi", () => {
  const f = parseSs(BULK);
  return f.cc === "cubic" && f.cwnd === 39 && f.mss === 1448 && f.snd_wnd === 1763328 && f.wscaleSnd === 10 && f.wscaleRcv === 10;
});
check("rtt:o'rtacha/og'ish ikkiga ajraladi; send, pacing_rate, delivery_rate bps'siz son", () => {
  const f = parseSs(BULK);
  return near(f.rtt, 36.759) && near(f.rttvar, 3.825) && f.send === 12290215 && f.pacing_rate === 14748200 && f.delivery_rate === 9570912;
});
check("rwnd_limited:ms(foiz) va busy:ms", () => {
  const f = parseSs(RWND);
  return f.rwnd_limited === 2984 && near(f.rwnd_limited_pct, 100) && f.busy === 2984 && f.wscaleSnd === 0 && f.wscaleRcv === 10;
});
check("bayroqlar true bo'ladi, boshqa yalang so'z cc", () => {
  const f = parseSs("bbr wscale:7,7 ts sack ecn rtt:1/0.5 cwnd:10");
  return f.cc === "bbr" && f.ts === true && f.sack === true && f.ecn === true && f.fastopen === undefined && f.cwnd === 10;
});
check("limiter: uchta haqiqiy qator uchun cwnd, rwnd, app", () => limiter(parseSs(BULK)) === "cwnd" && limiter(parseSs(RWND)) === "rwnd" && limiter(parseSs(APP)) === "app");
check("limiter: oyna ham, cwnd ham to'lgan bo'lsa rwnd ustun; hech biri bo'lmasa unknown", () => {
  const a = parseSs("cubic mss:1000 cwnd:20 unacked:20 snd_wnd:15000 rtt:20/5");
  const b = parseSs("reno mss:1000 cwnd:10 unacked:10 snd_wnd:500000 rtt:5/1");
  const c = parseSs("cubic mss:1448 cwnd:10 unacked:3 snd_wnd:65535 rtt:5/1");
  return limiter(a) === "rwnd" && limiter(b) === "cwnd" && limiter(c) === "unknown";
});
```

## Qachon qo'llamaslik kerak

- **Blogdan ko'chirilgan sysctl ro'yxati.** Har bir qiymat kimningdir yo'li uchun tanlangan. O'lchamay (`ss -ti`, `nstat`) qo'yilgan `tcp_rmem` / `tcp_wmem` maksimumi foyda bermaydi, xotirani esa ishlatadi.
- **`SO_RCVBUF` / `SO_SNDBUF` ni "ehtiyot shart" o'rnatish.** U autotuning'ni o'chiradi va qiymatni `rmem_max` bilan cheklaydi. Faqat o'lchangan BDP asosida va ma'lum sababga ko'ra.
- **Sysctl bilan tarmoq muammosini hal qilish.** Yo'lda yo'qolish bo'lsa (54-dars), link to'lgan bo'lsa yoki router'da standing queue bo'lsa (53-dars), bufer sozlamalari yordam bermaydi. `ss -ti` da `cwnd`-cheklangan ulanishni bufer bilan tuzatib bo'lmaydi.
- **`ss -ti` ni bitta o'lchov sifatida o'qish.** Bu lahzalik surat: `cwnd` va `rtt` har soniyada o'zgaradi. Bir necha marta oling yoki `watch` bilan kuzating.
- **Chiqish formatiga ishonish.** `ss` versiyalari orasida maydonlar qo'shiladi va o'zgaradi (hujjatdagi `wscale:a:b` va haqiqiy `wscale:a,b` misoli). Parser yozsangiz, noma'lum maydonlarni e'tiborsiz qoldiring.
- **Hamma narsani bitta namespace misoliga ko'chirish.** Bu yerdagi raqamlar bir mashinadagi veth juftligidan. Mutlaq qiymatlar boshqa yo'lda boshqacha bo'ladi, faqat qoidalar o'xshash.

## Production'da

- **Avval o'lchang.** Sekin ulanish uchun yuboruvchi tomonda `ss -tin dst <manzil>` ni bir necha marta oling. `unacked` va `cwnd` (cwnd-cheklangan), `snd_wnd` va `unacked * mss` (oynaga qotgan), `app_limited` (ilova) belgilaridan cheklovchini toping. Qabul qiluvchi tomonda `ss` ning `rcv_space` va `Recv-Q` maydonlarini ham tekshiring.
- **Navbatni ko'ring.** `rtt` bilan `minrtt` farqi yo'lda standing queue borligini bildiradi. Katta farq sozlama emas, AQM yoki shaping masalasi (53-dars).
- **Yo'qolishni sanang.** `nstat -az TcpRetransSegs TcpOutSegs` qayta yuborilgan segmentlar ulushini beradi. `bytes_retrans / bytes_sent` har ulanish uchun shuni beradi. Natijani Mathis formulasiga qo'ying (54-dars).
- **Bitta sozlamani o'zgartiring va qayta o'lchang.** Vaqtincha `sysctl -w net.ipv4.tcp_rmem="4096 131072 33554432"` bilan sinang. `sysctl -w` qayta ishga tushirishda yo'qoladi; sinovdan keyin doimiy qilish uchun `/etc/sysctl.d/` dagi `.conf` faylga yozing va o'zgarishni kod bilan birga versiyalang.
- **Xotirani hisoblang.** Maksimum bufer qiymatini ulanishlar soniga ko'paytiring (yuqoridagi hisoblagich). `tcp_mem` TCP'ning umumiy xotira chegaralarini belgilaydi.
- **Konteynerlarda ehtiyot bo'ling.** Bu yerda `sysctl` namespace ichida o'qildi va `tcp_congestion_control` ni o'zgartirish ba'zi qiymatlarda ruxsat berilmadi. Qaysi sozlama konteynerga tegishli, qaysi biri xost bilan umumiyligini o'z muhitingizda tekshiring.
- **Ilovada algoritmni tanlang.** Muayyan xizmat uchun `TCP_CONGESTION` ni socket'da o'rnatish butun mashina standartini o'zgartirishdan xavfsizroq.

## Xulosa

- Tuning o'lchovdan boshlanadi: `ss -ti` qatorida `cwnd` va `unacked`, `snd_wnd`, `app_limited` ulanishni nima cheklayotganini ko'rsatadi, sozlama esa faqat shundan keyin tanlanadi.
- `send` ustuni `cwnd * mss * 8 / rtt` ning hisobi, o'lchov emas. Tezlik uchun `delivery_rate`. `rtt` va `minrtt` farqi standing queue.
- `SO_RCVBUF` autotuning'ni o'chiradi (8 KiB bilan `snd_wnd:8688` va `rwnd_limited` 100%). Qabul buferi oyna uchun ikki baravar atrofida katta bo'lishi kerak va maksimum xotira narxi bilan tanlanadi.
- `tcp_rmem`, `tcp_wmem`, `tcp_congestion_control`, `tcp_ecn`, `tcp_slow_start_after_idle` kabi sozlamalar mashinaga bog'liq. Qiymatni o'zingizdan o'qing, o'zgartiring, qayta o'lchang.
- `ss(8)` hamma maydonni hujjatlamaydi va formati o'zgaradi. Parser yozsangiz, noma'lum maydonlarni e'tiborsiz qoldiring.
- Navbat va yo'qolish muammolari (53 va 54-darslar) sysctl bilan tuzalmaydi: avval `ss -ti` bilan ularning belgisini ko'ring.
