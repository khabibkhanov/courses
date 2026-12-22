---
n: 51
slug: cubic
title: "CUBIC"
summary: "Katta BDP'li tarmoqda Reno'ning har RTT da +1 segment o'sishi nega juda sekin va RTT'ga bog'liq adolatsiz. CUBIC (RFC 9438) cwnd'ni oxirgi yo'qotishdan o'tgan vaqtning kubik funksiyasi bilan boshqaradi: C = 0.4, beta = 0.7, K, concave va convex qismlar, Reno-friendly region va fast convergence. Laboratoriyada kubik egri hisoblanadi, NewReno bilan bitta yo'qotishdan keyingi tiklanish taqqoslanadi va o'quvchi cc opsiyasi orqali o'z CUBIC obyektini yozadi. Real ss -ti chiqishi o'qiladi."
duration: 50
sources:
  - id: rfc9438
    note: "4.2: W_cubic(t), K va target; 4.3: Reno-friendly W_est va alpha_cubic; 4.6: beta_cubic = 0.7 va ssthresh; 4.7: fast convergence; 5.1: C = 0.4"
  - id: ha-cubic
    note: "CUBIC'ning asl maqolasi: RTT'dan mustaqil, vaqtga bog'liq kubik o'sish g'oyasi va uning Reno bilan adolati"
  - id: rfc5681
    note: "Slow start va yo'qotishdagi ssthresh qoidalari: CUBIC faqat congestion avoidance qismini almashtiradi"
quiz:
  - q: "W_max = 1000 segment, C = 0.4, beta = 0.7. Yo'qotishdan keyin cwnd 700 ga tushdi. Kubik funksiyaga ko'ra oyna yana 1000 ga qancha vaqtda yetadi (K)?"
    options:
      - "0.7 soniya: beta'ga teng"
      - "9.1 soniya: K = cbrt((1000 - 700) / 0.4)"
      - "300 soniya: farq har soniyada 1 segment qo'shiladi"
      - "4.5 soniya: farqning kvadrat ildizi"
    answer: 1
    explain: "Formula bo'yicha K = cbrt((W_max - cwnd_epoch) / 0.4) = cbrt(300 / 0.4) = cbrt(750), bu 9.09 soniya. 300 soniya Reno qoidasi (har RTT da +1, RTT 1 s bo'lganda), kvadrat ildiz esa formulaga mos emas. K RTT'ga bog'liq emas, faqat farq va C ga."
  - q: "Ikki CUBIC oqimi bitta link'da, RTT'lari 20 ms va 100 ms. Oqimlar adolati Reno'ga nisbatan nega yaxshiroq (lekin to'liq teng emas)?"
    options:
      - "CUBIC uzun RTT oqimiga atayin ustuvorlik berib, qisqa RTT oqimini sekinlashtiradi"
      - "CUBIC har RTT'da cwnd'ni 2 baravar oshiradi, shuning uchun uzun RTT tez quvib yetadi"
      - "CUBIC yo'qotishga javob bermaydi, shuning uchun ikkala oqim ham bir xil o'sadi"
      - "Kubik qismda o'sish RTT'ga emas, yo'qotishdan o'tgan vaqtga bog'liq"
    answer: 3
    explain: "Reno'da o'sish 'har RTT da 1 segment', shuning uchun qisqa RTT tezroq o'sadi. CUBIC'da W(t) vaqt soniyada, ikki oqim bir xil t da bir xil oynaga intiladi. Reno-friendly region (W_est) hamon RTT bo'yicha o'sadi, shuning uchun to'liq teng emas. CUBIC yo'qotishga javob beradi (beta = 0.7) va slow start'dagi ikki baravar o'sish uning o'sish qoidasi emas."
  - q: "Kubik egrining t < K qismini 'concave' deb ataydilar. Bu qism nima uchun shunday loyihalangan?"
    options:
      - "W_max ga yaqinlashganda o'sish sekinlashsin: tarmoq oxirgi marta shu yerda to'lgan"
      - "Oyna W_max dan oshgandan keyin yangi bo'sh sig'imni tobora tezlashib qidirsin"
      - "Yo'qotishdan keyin slow start'dan silliq chiqib, ssthresh qiymatini aniqlasin"
      - "RTO sodir bo'lganda cwnd 1 segmentgacha bosqichma-bosqich, silliq tushsin"
    answer: 0
    explain: "Concave qism yo'qotishdan keyin tez o'sadi, W_max ga yaqinlashgan sari yassilanadi. W_max dan o'tgach (t > K) convex qism yangi sig'imni tez qidiradi. Slow start va RTO bu funksiyaning vazifasi emas."
  - q: "Yo'qotish paytida cwnd = 80 segment, avvalgi W_max = 100 edi (cwnd < W_max). Fast convergence yoqilgan, beta = 0.7. Yangi W_max nimaga teng?"
    options:
      - "80: har doim joriy cwnd"
      - "56: 80 x 0.7"
      - "68: 80 x (1 + 0.7) / 2"
      - "100: avvalgi qiymat saqlanadi"
    answer: 2
    explain: "RFC 9438 4.7: cwnd < W_max bo'lsa W_max = cwnd * (1 + beta) / 2 = 80 * 0.85 = 68. Maqsad: sig'im kamaygan (ehtimol yangi oqim kelgan), shuning uchun mavjud oqim kichikroq W_max bilan K'ni qisqartiradi va yangi oqimga joy bo'shatadi. 56 bu cwnd'ning yo'qotishdan keyingi qiymati (ssthresh)."
  - q: "10 Mbit/s link, RTT 40 ms (BDP 40 segment atrofida). CUBIC va Reno'ning tiklanish tezligi nega deyarli bir xil?"
    options:
      - "Kichik BDP'da CUBIC avtomatik o'chadi va Linux ulanishni Reno'ga o'tkazib qo'yadi"
      - "Reno-friendly region ishlaydi: W_est W_cubic dan katta, cwnd W_est bo'yicha o'sadi"
      - "CUBIC kubik funksiyani faqat 1 Gbit/s dan yuqori tezlikdagi linklarda qo'llaydi"
      - "Kichik BDP'da yo'qotish bo'lmaydi, shuning uchun ikkalasi ham tiklanmaydi"
    answer: 1
    explain: "RFC 9438 4.3: W_cubic < W_est bo'lsa cwnd = W_est. Kichik oynada kubik funksiya sekin boshlanadi va Reno-ga teng o'sish uni quvib o'tadi, shuning uchun amalda Reno xatti-harakati. CUBIC o'chmaydi va tezlik chegarasi yo'q; yo'qotish BDP'dan mustaqil sabablardan ham bo'ladi."
  - q: "O'z cc obyektingizda onLoss ichida `epoch = -1` yozishni unutdingiz. Keyingi congestion avoidance'da nima bo'ladi?"
    options:
      - "Hech narsa o'zgarmaydi: epoch faqat statistika uchun saqlanadigan maydon"
      - "cwnd 1 segmentga tushadi, chunki K eski qiymatdan manfiy bo'lib chiqadi"
      - "t eski epoch'dan sanaladi: target juda katta chiqib, cwnd sakrab o'sadi"
      - "Algoritm slow start'ga qaytadi va ssthresh'gacha qaytadan o'sib boradi"
    answer: 2
    explain: "Epoch yo'qotishdan keyingi congestion avoidance boshini belgilaydi. Eski epoch bilan t uzoq vaqt oldingi paytdan sanaladi, kubik funksiya convex qismda katta qiymat beradi va cwnd har ACK'da 1.5 baravar chegarasigacha o'sib, burst va yangi yo'qotish keltiradi. cwnd'ni 1 ga tushirish va slow start'ga qaytish faqat onTimeout'ning vazifasi."
task:
  title: "O'z CUBIC algoritmingiz"
  prompt: |
    `makeCubic(C, beta)` funksiyasini to'ldiring: u laboratoriya `cc` opsiyasiga beriladigan congestion control obyektini qaytaradi. Slow start, `onTimeout` va `onRecoveryExit` tayyor. Yozishingiz kerak:

    - epoch boshlanganda `k`: `wMax > seg` bo'lsa `cbrt((wMax - seg) / C)`, aks holda `k = 0` va `wMax = seg`;
    - congestion avoidance'da `target = C * (t - k)^3 + wMax` (segmentda), `1.5 * seg` dan oshmasin;
    - `onLoss`: `wMax = cwnd` (segment), `ssthresh = cwnd * beta` (kamida 2 MSS), `cwnd = ssthresh`.

    Testlar tayyor `lossRun` stendida (3 s dan keyin bitta paket tashlanadi) oynaning tushishi va avvalgi darajaga qaytish vaqtini tekshiradi, shu jumladan boshqa `C` va `beta` qiymatlari bilan.
  lang: ts
  starter: |
    // CUBIC (soddalashtirilgan): epoch, K va kubik target. Segment hisobida ishlaymiz.
    function makeCubic(C = 0.4, beta = 0.7) {
      let wMax = 0, epoch = -1, k = 0;
      return {
        name: "mycubic",
        init(c: any) {},
        onAck(c: any, acked: number) {
          if (c.inRecovery) return;
          if (c.cwnd < c.ssthresh) { c.cwnd += Math.min(acked, c.mss); return; } // slow start
          const seg = c.cwnd / c.mss;
          const now = c.sim.now / 1000; // soniya
          if (epoch < 0) {
            epoch = now;
            // TODO: K ni hisoblang (wMax > seg bo'lsa cbrt((wMax - seg) / C), aks holda k = 0 va wMax = seg)
          }
          const t = now - epoch + (c.srtt ?? 0) / 1000;
          let target = seg; // TODO: target = C * (t - k) ** 3 + wMax, 1.5 * seg bilan cheklang
          if (target > seg) c.cwnd += Math.max(1, Math.floor(((target - seg) / seg) * acked));
        },
        onLoss(c: any) {
          epoch = -1;
          // TODO: wMax = joriy cwnd (segment), ssthresh va cwnd = beta * cwnd
        },
        onTimeout(c: any) {
          epoch = -1;
          wMax = c.cwnd / c.mss;
          c.ssthresh = Math.max(Math.floor(c.cwnd * beta), 2 * c.mss);
          c.cwnd = c.mss;
        },
        onRecoveryExit(c: any) { c.cwnd = c.ssthresh; },
      };
    }

    // Stend: 3 s dan keyin bitta paket tashlanadi, ssthresh 100 segment.
    function lossRun(cc: any) {
      const sim = new net.Sim({ seed: 1 });
      const a = sim.host("a", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
      const r = sim.router("r");
      const b = sim.host("b", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
      sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.0.1/24" });
      let dropped = false;
      const drop = (pkt: any, n: number, dir: number) => {
        if (dropped || dir !== 0 || pkt.proto !== "tcp" || !(pkt.data?.len > 0) || sim.now < 3000) return false;
        dropped = true;
        return true;
      };
      sim.connect(r, b, { delay: 49, bandwidth: 20e6, queue: 200, drop }, { a: "10.0.1.1/24" });
      b.tcp.listen(80, undefined, { rcvBuf: 4 << 20 });
      const c = a.tcp.connect("10.0.1.2", 80, { cc, rcvBuf: 4 << 20 });
      c.ssthresh = 100 * 1460;
      c.on("state", (st: any) => { if (st === "ESTABLISHED") c.write(500e6); });
      sim.run({ until: 12000 });
      const seg = (x: number) => x / 1460;
      const before = seg(c.trace.filter((p: any) => p.t < 3000).pop().cwnd);
      const rec = c.trace.find((p: any) => p.state === "recovery");
      const after = seg(c.trace.find((p: any) => p.t > rec.t && p.state === "avoidance").cwnd);
      const back = c.trace.find((p: any) => p.t > rec.t && seg(p.cwnd) >= before);
      return { before, after, ratio: after / before, back: back ? back.t - rec.t : Infinity };
    }

    const mine = lossRun(makeCubic());
    console.log("o'zingiz:", mine.ratio.toFixed(2), Math.round(mine.back), "ms");
    console.log("newreno:", lossRun("newreno").ratio.toFixed(2), Math.round(lossRun("newreno").back), "ms");
  solution: |
    // CUBIC (soddalashtirilgan): epoch, K va kubik target. Segment hisobida ishlaymiz.
    function makeCubic(C = 0.4, beta = 0.7) {
      let wMax = 0, epoch = -1, k = 0;
      return {
        name: "mycubic",
        init(c: any) {},
        onAck(c: any, acked: number) {
          if (c.inRecovery) return;
          if (c.cwnd < c.ssthresh) { c.cwnd += Math.min(acked, c.mss); return; } // slow start
          const seg = c.cwnd / c.mss;
          const now = c.sim.now / 1000; // soniya
          if (epoch < 0) {
            epoch = now;
            if (wMax > seg) k = Math.cbrt((wMax - seg) / C);
            else { k = 0; wMax = seg; }
          }
          const t = now - epoch + (c.srtt ?? 0) / 1000;
          const target = Math.min(C * (t - k) ** 3 + wMax, 1.5 * seg);
          if (target > seg) c.cwnd += Math.max(1, Math.floor(((target - seg) / seg) * acked));
        },
        onLoss(c: any) {
          epoch = -1;
          wMax = c.cwnd / c.mss;
          c.ssthresh = Math.max(Math.floor(c.cwnd * beta), 2 * c.mss);
          c.cwnd = c.ssthresh;
        },
        onTimeout(c: any) {
          epoch = -1;
          wMax = c.cwnd / c.mss;
          c.ssthresh = Math.max(Math.floor(c.cwnd * beta), 2 * c.mss);
          c.cwnd = c.mss;
        },
        onRecoveryExit(c: any) { c.cwnd = c.ssthresh; },
      };
    }

    // Stend: 3 s dan keyin bitta paket tashlanadi, ssthresh 100 segment.
    function lossRun(cc: any) {
      const sim = new net.Sim({ seed: 1 });
      const a = sim.host("a", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
      const r = sim.router("r");
      const b = sim.host("b", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
      sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.0.1/24" });
      let dropped = false;
      const drop = (pkt: any, n: number, dir: number) => {
        if (dropped || dir !== 0 || pkt.proto !== "tcp" || !(pkt.data?.len > 0) || sim.now < 3000) return false;
        dropped = true;
        return true;
      };
      sim.connect(r, b, { delay: 49, bandwidth: 20e6, queue: 200, drop }, { a: "10.0.1.1/24" });
      b.tcp.listen(80, undefined, { rcvBuf: 4 << 20 });
      const c = a.tcp.connect("10.0.1.2", 80, { cc, rcvBuf: 4 << 20 });
      c.ssthresh = 100 * 1460;
      c.on("state", (st: any) => { if (st === "ESTABLISHED") c.write(500e6); });
      sim.run({ until: 12000 });
      const seg = (x: number) => x / 1460;
      const before = seg(c.trace.filter((p: any) => p.t < 3000).pop().cwnd);
      const rec = c.trace.find((p: any) => p.state === "recovery");
      const after = seg(c.trace.find((p: any) => p.t > rec.t && p.state === "avoidance").cwnd);
      const back = c.trace.find((p: any) => p.t > rec.t && seg(p.cwnd) >= before);
      return { before, after, ratio: after / before, back: back ? back.t - rec.t : Infinity };
    }

    const mine = lossRun(makeCubic());
    console.log("o'zingiz:", mine.ratio.toFixed(2), Math.round(mine.back), "ms");
    console.log("newreno:", lossRun("newreno").ratio.toFixed(2), Math.round(lossRun("newreno").back), "ms");
  solutionNotes: |
    - Epoch yo'qotishdan keyingi congestion avoidance'ning birinchi ACK'ida boshlanadi: shu daqiqada `K` bir marta hisoblanadi. `onLoss` va `onTimeout` epoch'ni `-1` qiladi, shuning uchun K har yo'qotishdan keyin yangilanadi.
    - `K = cbrt((W_max - cwnd_epoch) / C)`: farq qancha katta bo'lsa, shuncha uzoq (RFC 9438 4.2). `C` oshsa K kamayadi, tiklanish tezlashadi (testda C = 0.8).
    - `target` uchun `t` ga `srtt` qo'shiladi: RFC `W_cubic(t + RTT)` ni maqsad qiladi. `1.5 * seg` chegarasi bitta ACK'da cwnd portlab o'smasligi uchun.
    - Soddalashtirish: Reno-friendly region va fast convergence yo'q. Haqiqiy algoritmda (`net.cc.cubic`) ikkalasi bor; kichik BDP'da farq shundan.
    - O'sish `(target - seg) / seg * acked` baytga teng: har ACK'da farqning cwnd'ga nisbati bo'yicha, shuning uchun bir RTT davomida cwnd `target - seg` segmentga yaqin o'sadi.
  checklist:
    - "`K` epoch boshida bir marta hisoblanadi: `cbrt((wMax - seg) / C)`"
    - "`target` kubik funksiya va `1.5 * seg` chegarasi bilan"
    - "`onLoss`: wMax yangilanadi, ssthresh = beta * cwnd, epoch qayta boshlanadi"
    - "C va beta parametrlari natijaga ta'sir qiladi (C katta bo'lsa tezroq, beta kichik bo'lsa chuqurroq tushadi)"
---

## Muammo

Ikki mintaqa orasida ma'lumotlar bazasi replikasiyasi: 1 Gbit/s kanal, RTT 100 ms. Bir necha daqiqa tezlik 900 Mbit/s atrofida turadi, so'ng bitta paket yo'qoladi va tezlik 450 ga tushadi. Reno qoidasi bilan (50-dars) u har RTT da 1 segment qo'shib tiklanadi: yarim oynadan to'liq oynaga 4000 dan ortiq RTT, ya'ni 400 soniyadan ko'p. Kanal mavjud, lekin foydalanilmaydi. Bunday yo'qotishlar esa har bir necha daqiqada takrorlanadi.

Yana bir kuzatuv: bitta link'da ikkita oqim, RTT'lari 20 ms va 100 ms. Reno'da qisqa RTT oqimi ancha ko'p oladi (49-dars), chunki o'sish "har RTT da 1 segment" qoidasiga bog'langan. Katta BDP'li tarmoq (1 Gbit/s x 100 ms = 12.5 MB, 8500 segment atrofida) va RTT'ga bog'liq adolatsizlik: CUBIC shu ikki muammoga javob sifatida paydo bo'lgan. Linux'da u uzoq vaqt asosiy algoritm bo'lgan; endi RFC 9438 sifatida standartlashtirilgan.

## Asosiy g'oya

### Oyna vaqtning funksiyasi

Reno'da oyna ACK'lar soniga bog'liq: har ACK cwnd'ni ozgina oshiradi, shuning uchun RTT qisqa bo'lsa tezroq o'sadi. CUBIC cwnd'ni **oxirgi yo'qotishdan o'tgan vaqt** `t` ning kubik funksiyasi qilib belgilaydi (RFC 9438 4.2):

```text
W_cubic(t) = C * (t - K)^3 + W_max
K = cbrt((W_max - cwnd_epoch) / C)
```

Bu yerda `W_max` - oxirgi yo'qotish paytidagi oyna (segment), `cwnd_epoch` - yo'qotishdan keyin congestion avoidance boshlangandagi oyna, `C` - o'sish tezligi konstantasi (RFC 5.1: 0.4), `K` - oyna yana `W_max` ga yetadigan vaqt (soniya). `t` soniyada, RTT'ga emas, shuning uchun 20 ms va 100 ms RTT oqimlari bir xil egri chiziqni chizadi (RTT'ga bog'liqlik faqat o'lchash va ACK vaqtlarida qoladi).

Egri chiziqning uch qismi bor:

- **Yo'qotishdan keyin tez o'sish.** Oyna `W_max` ning 70% iga tushgan (multiplicative decrease, `beta = 0.7`, RFC 4.6; Reno'da 0.5), kubik funksiya boshida tik.
- **Concave (botiq) qism**, `t < K`: `W_max` ga yaqinlashgan sari o'sish sekinlashadi va `t = K` da deyarli yassi bo'ladi. Ya'ni CUBIC avvalgi yo'qotish nuqtasiga ehtiyotkorlik bilan yaqinlashadi: aynan shu yerda tarmoq oxirgi marta to'lgan.
- **Convex (qavariq) qism**, `t > K`: `W_max` dan o'tgach o'sish yana tezlashadi, ya'ni tarmoqda yangi sig'im paydo bo'lgan bo'lsa tez topadi.

```mermaid
flowchart LR
    A["Yo'qotish: W_max = cwnd, cwnd = 0.7 W_max"] --> B["Concave: tez o'sish, W_max ga yaqinlashganda sekinlashadi"]
    B --> C["t = K: yassi nuqta, cwnd = W_max"]
    C --> D["Convex: sekin boshlab tezlashadi, yangi sig'imni qidiradi"]
    D --> A
```

### Parametrlar va qoidalar

| Parametr | Qiymat | Ma'no |
|---|---|---|
| `C` | 0.4 | kubik o'sish konstantasi (RFC 9438 5.1, SHOULD) |
| `beta_cubic` | 0.7 | yo'qotishda `ssthresh = cwnd * 0.7` (RFC 4.6) |
| `alpha_cubic` | `3(1-beta)/(1+beta)` = 0.529 | Reno-friendly hisobi uchun (RFC 4.3) |
| target | `W_cubic(t + RTT)`, `[cwnd, 1.5 cwnd]` ichida | har ACK'da erishiladigan maqsad (RFC 4.2) |

Har yangi ACK'da yuboruvchi `target = W_cubic(t + RTT)` ni hisoblaydi va uni `cwnd` dan kamida 1x va ko'pi bilan 1.5x oralig'ida ushlaydi. cwnd har ACK'da `(target - cwnd) / cwnd` segmentga oshadi (RFC 4.4 va 4.5): maqsad uzoq bo'lsa tez o'sadi, yaqin bo'lsa sekin. Slow start Reno'nikidek qoladi: CUBIC faqat congestion avoidance'ni almashtiradi.

## Chuqurroq: Reno-friendly, fast convergence va chegaralar

**Reno-friendly region** (RFC 4.3). Kichik BDP'da kubik funksiya Reno'dan sekinroq o'sishi mumkin. Shuning uchun CUBIC parallel ravishda "agar Reno bo'lsam oyna qancha bo'lardi" degan `W_est` ni hisoblaydi (har ACK'da `alpha_cubic * ackedSegments / cwnd` qo'shadi, ya'ni 0.529 segment/RTT) va `W_cubic` undan kichik bo'lsa `cwnd = W_est` oladi. Natija: kichik BDP'li yo'llarda (ofis Wi-Fi, bir ma'lumotlar markazi ichida) CUBIC deyarli Reno kabi, katta BDP'da esa kubik qism hukmron.

**Fast convergence** (RFC 4.7). Yo'qotish paytida cwnd avvalgi `W_max` dan kichik bo'lsa (ya'ni sig'im kamaygan, ehtimol yangi oqim kelgan), `W_max = cwnd * (1 + beta) / 2` qilib qo'yiladi: kichikroq `W_max` kichikroq `K` va to'xtashi ertaroq degani, mavjud oqim joyni yangisiga tezroq bo'shatadi. RFC bu rejimni yolg'iz oqim bo'lgan tarmoqda o'chirishni tavsiya qiladi.

**Epoch.** `t` har yo'qotishdan keyin congestion avoidance boshlangan paytdan sanaladi; ilova oynani to'ldirmay yuborayotgan (application-limited) davrlar `t` ga kirmaydi. Bu ataylab: ilova sustligida cwnd behuda o'sib ketmasin.

**Yo'qotish va RTO.** 3 duplicate ACK'da `ssthresh = 0.7 * cwnd`, cwnd shunga tushadi (Reno'da 0.5). RTO'da cwnd 1 segmentga tushib, slow start qaytadan boshlanadi (50-dars).

**Adolat.** Bir xil RTT'da CUBIC oqimlari bir-biri bilan Reno kabi adolatli bo'linadi. Turli RTT'da cubic region RTT'dan mustaqil, shuning uchun Reno'ga nisbatan adolatsizlik kamroq; lekin Reno-friendly region RTT'ga bog'liq, shuning uchun chiqish to'liq bartaraf etilmaydi.

**Laboratoriya modeli** (`net.cc.cubic`) RFC 9438 ning asosiy qoidalarini (C = 0.4, beta = 0.7, target, W_est, fast convergence) bajaradi; Linux'ning butun sonli hisobi, HyStart kabi qo'shimchalari modellashtirilmagan.

### Congestion control obyekti

Laboratoriyada `cc` opsiyasiga o'z algoritmingizni obyekt sifatida berasiz. Interfeys oddiy:

```ts
type CongestionControl = {
  name: string;
  init(c): void;                                  // ulanish yaratilganda
  onAck(c, acked: number, rtt?: number): void;    // yangi ma'lumot tasdiqlandi (bayt)
  onLoss(c): void;                                // 3 duplicate ACK
  onTimeout(c): void;                             // RTO
  onRecoveryExit?(c): void;                       // fast recovery tugadi
  onEcn?(c): void;
};
```

`c` ulanish obyekti: `c.cwnd`, `c.ssthresh` (bayt), `c.mss`, `c.flightSize`, `c.srtt` (ms), `c.inRecovery`, `c.sim.now` (ms). Algoritm shu maydonlarni o'zgartiradi, yuborish mantig'i (retransmission, SACK, RTO) lab'da tayyor. `onAck` slow start'da ham chaqiriladi, shuning uchun algoritm `cwnd < ssthresh` ni o'zi tekshiradi; yuboruvchi oynani to'ldirmayotgan bo'lsa, `onAck` chaqirilmaydi (RFC 7661 g'oyasi).

## Misol: kubik egri va Reno bilan tiklanish

Birinchi tajriba - formulaning o'zi. `W_max = 1000` segment (katta BDP), RTT 100 ms. `cubic` - `W_cubic(t)`, `w_est` - Reno-friendly hisobi, `reno` - klassik Reno (yo'qotishdan keyin 500 dan har RTT da +1).

```net run
const C = 0.4, beta = 0.7, wMax = 1000, rtt = 0.1;
const K = Math.cbrt((wMax * (1 - beta)) / C);
const alpha = (3 * (1 - beta)) / (1 + beta);
const cubic = (t: number) => C * (t - K) ** 3 + wMax;
const wEst = (t: number) => wMax * beta + alpha * (t / rtt);
const reno = (t: number) => wMax * 0.5 + t / rtt;

console.log("K =", K.toFixed(2), "s, alpha =", alpha.toFixed(3));
const rows = [0, 2, 4, 6, 8, K, 10, 12, 30, 50].map((t) => ({
  t_s: +t.toFixed(2), cubic: Math.round(cubic(t)), w_est: Math.round(wEst(t)), reno: Math.round(reno(t)),
}));
net.table(rows);

const pts = (f: (t: number) => number) => Array.from({ length: 29 }, (_, i) => [i * 0.5, f(i * 0.5)] as [number, number]);
net.plot({ cubic: pts(cubic), reno: pts(reno) }, { width: 60, height: 12, title: "cwnd (segment), yo'qotishdan keyingi vaqt", xLabel: "s" });
```

```text
K = 9.09 s, alpha = 0.529
 t_s  | cubic | w_est | reno
------+-------+-------+------
 0    | 700   | 700   | 500
 2    | 858   | 711   | 520
 4    | 947   | 721   | 540
 6    | 988   | 732   | 560
 8    | 999   | 742   | 580
 9.09 | 1000  | 748   | 591
 10   | 1000  | 753   | 600
 12   | 1010  | 764   | 620
 30   | 4659  | 859   | 800
 50   | 28396 | 965   | 1000
cwnd (segment), yo'qotishdan keyingi vaqt
1047 |                                    * * * * * * *  * * * * *
     |             * * * * * * * *  * * *
     |      * *  *
     |  * *
     |*                                                  o o o o o
     |           o o o o o o o o o  o o o o o o o o o o
     |o o o o o
     |
     |
     |
     |
   0 |
     +------------------------------------------------------------
      0                                                         14  s
* cubic   o reno
```

`cubic` yo'qotishdan keyin 700 dan boshlanadi (0.7 x 1000), K = 9.09 s da aynan 1000 ga yetadi: 8 s dan 10 s gacha oyna deyarli o'zgarmaydi (999, 1000, 1000), keyin o'sish yana tezlashadi (12 s da 1010, 30 s da 4659). `reno` 500 dan boshlanadi va har soniyada 10 segment qo'shadi, 1000 ga 50 s da yetadi, ya'ni CUBIC'dan 5 baravardan ko'p sekin. `w_est` doim `cubic` dan kichik, demak bu oynada Reno-friendly region ishlamaydi va kubik qism hukmron. Kichik BDP uchun hisob teskari bo'ladi (pastdagi laboratoriyada ko'rasiz).

Ikkinchi tajriba - simulyatorda xuddi shu hodisa. 20 Mbit/s link, bir tomonga 49 ms (RTT 100 ms), navbat 200, `ssthresh` 100 segmentga qo'yilgan (slow start'dan chiqish uchun), 3 s dan keyingi birinchi ma'lumot paketi ataylab tashlanadi. NewReno va `net.cc.cubic` bir xil sharoitda. `qaytish_ms` - recovery boshlanganidan cwnd yo'qotishdan oldingi qiymatga qaytguncha vaqt.

```net run
function lossRun(cc: any) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("a", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const r = sim.router("r");
  const b = sim.host("b", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.0.1/24" });
  let dropped = false;
  const drop = (pkt: any, n: number, dir: number) => {
    if (dropped || dir !== 0 || pkt.proto !== "tcp" || !(pkt.data?.len > 0) || sim.now < 3000) return false;
    dropped = true;
    return true;
  };
  sim.connect(r, b, { delay: 49, bandwidth: 20e6, queue: 200, drop }, { a: "10.0.1.1/24" });
  b.tcp.listen(80, undefined, { rcvBuf: 4 << 20 });
  const c = a.tcp.connect("10.0.1.2", 80, { cc, rcvBuf: 4 << 20 });
  c.ssthresh = 100 * 1460;
  c.on("state", (st) => { if (st === "ESTABLISHED") c.write(500e6); });
  sim.run({ until: 12000 });
  const seg = (x: number) => x / 1460;
  const before = seg(c.trace.filter((p) => p.t < 3000).pop()!.cwnd);
  const rec = c.trace.find((p) => p.state === "recovery")!;
  const after = seg(c.trace.find((p) => p.t > rec.t && p.state === "avoidance")!.cwnd);
  const back = c.trace.find((p) => p.t > rec.t && seg(p.cwnd) >= before);
  return { c, before, after, back: back ? back.t - rec.t : Infinity };
}

const rows = [];
const series: Record<string, [number, number][]> = {};
for (const cc of ["newreno", "cubic"]) {
  const r = lossRun(cc);
  rows.push({ cc, oldin: +r.before.toFixed(1), keyin: +r.after.toFixed(1), ulush: +(r.after / r.before).toFixed(2), qaytish_ms: Math.round(r.back) });
  const last = new Map<number, number>();
  for (const p of r.c.trace) if (p.t >= 2500) last.set(Math.floor(p.t / 200), p.cwnd / 1460);
  series[cc] = [...last].map(([k, v]) => [k / 5, v] as [number, number]);
}
net.table(rows);
net.plot(series, { width: 64, height: 12, title: "cwnd (segment)", xLabel: "s" });
```

```text
 cc      | oldin | keyin | ulush | qaytish_ms
---------+-------+-------+-------+------------
 newreno | 121.6 | 63    | 0.52  | 6238
 cubic   | 111.1 | 81.4  | 0.73  | 3414
cwnd (segment)
146.82 |                                                           ** oo
       |                                                  *** **o ooo
       |** *                                    * *** ooo ooo oo
       |oo o         o ooo ooo ooo ooo oo ooo ooo ooo
       |        oo oo        * *** ***
       |    oo o    ** *** **
       |    ** *** *
       |
       |
       |
       |
     0 |
       +----------------------------------------------------------------
        2.40                                                       11.80  s
* newreno   o cubic
```

Jadval: yo'qotishdan keyin NewReno oynasi yarmiga (0.52), CUBIC esa 0.73 ga tushadi (0.7 va recovery'dagi o'sish). NewReno yo'qotishdan oldingi oynaga 6 soniyadan ko'proq vaqtda qaytadi, CUBIC 3.4 soniyada. Grafikda CUBIC yo'qotishdan keyin tez o'sadi, avvalgi darajaga yaqinlashganda yassilanadi, NewReno esa boshidan oxirigacha to'g'ri chiziq bo'ylab ko'tariladi. Bu bitta yo'qotish bo'yicha modeldagi o'lchov, aniq millisekundlar real tarmoq qiymati emas; farq yo'nalishi (katta BDP'da CUBIC tezroq tiklanadi) esa formuladan ham kelib chiqadi.

### Mashq: o'z CUBIC'ingizni yozing

Yuqoridagi `cc` interfeysi bilan CUBIC'ni yozing. Fast convergence va Reno-friendly region bu mashqda yo'q, faqat asosiy g'oya: epoch, `K`, `target = C*(t-K)^3 + W_max`, `beta` bilan kamayish.

```net run
// CUBIC (soddalashtirilgan): epoch, K va kubik target. Segment hisobida ishlaymiz.
function makeCubic(C = 0.4, beta = 0.7) {
  let wMax = 0, epoch = -1, k = 0;
  return {
    name: "mycubic",
    init(c: any) {},
    onAck(c: any, acked: number) {
      if (c.inRecovery) return;
      if (c.cwnd < c.ssthresh) { c.cwnd += Math.min(acked, c.mss); return; } // slow start
      const seg = c.cwnd / c.mss;
      const now = c.sim.now / 1000; // soniya
      if (epoch < 0) {
        epoch = now;
        // TODO: K ni hisoblang (wMax > seg bo'lsa cbrt((wMax - seg) / C), aks holda k = 0 va wMax = seg)
      }
      const t = now - epoch + (c.srtt ?? 0) / 1000;
      let target = seg; // TODO: target = C * (t - k) ** 3 + wMax, 1.5 * seg bilan cheklang
      if (target > seg) c.cwnd += Math.max(1, Math.floor(((target - seg) / seg) * acked));
    },
    onLoss(c: any) {
      epoch = -1;
      // TODO: wMax = joriy cwnd (segment), ssthresh va cwnd = beta * cwnd
    },
    onTimeout(c: any) {
      epoch = -1;
      wMax = c.cwnd / c.mss;
      c.ssthresh = Math.max(Math.floor(c.cwnd * beta), 2 * c.mss);
      c.cwnd = c.mss;
    },
    onRecoveryExit(c: any) { c.cwnd = c.ssthresh; },
  };
}

// Stend: 3 s dan keyin bitta paket tashlanadi, ssthresh 100 segment.
function lossRun(cc: any) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("a", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const r = sim.router("r");
  const b = sim.host("b", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  sim.connect(a, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.0.1/24" });
  let dropped = false;
  const drop = (pkt: any, n: number, dir: number) => {
    if (dropped || dir !== 0 || pkt.proto !== "tcp" || !(pkt.data?.len > 0) || sim.now < 3000) return false;
    dropped = true;
    return true;
  };
  sim.connect(r, b, { delay: 49, bandwidth: 20e6, queue: 200, drop }, { a: "10.0.1.1/24" });
  b.tcp.listen(80, undefined, { rcvBuf: 4 << 20 });
  const c = a.tcp.connect("10.0.1.2", 80, { cc, rcvBuf: 4 << 20 });
  c.ssthresh = 100 * 1460;
  c.on("state", (st: any) => { if (st === "ESTABLISHED") c.write(500e6); });
  sim.run({ until: 12000 });
  const seg = (x: number) => x / 1460;
  const before = seg(c.trace.filter((p: any) => p.t < 3000).pop().cwnd);
  const rec = c.trace.find((p: any) => p.state === "recovery");
  const after = seg(c.trace.find((p: any) => p.t > rec.t && p.state === "avoidance").cwnd);
  const back = c.trace.find((p: any) => p.t > rec.t && seg(p.cwnd) >= before);
  return { before, after, ratio: after / before, back: back ? back.t - rec.t : Infinity };
}

const mine = lossRun(makeCubic());
console.log("o'zingiz:", mine.ratio.toFixed(2), Math.round(mine.back), "ms");
console.log("newreno:", lossRun("newreno").ratio.toFixed(2), Math.round(lossRun("newreno").back), "ms");
```

```net test
const ref = lossRun("newreno");
const m1 = lossRun(makeCubic());
const m2 = lossRun(makeCubic(0.8));
const m3 = lossRun(makeCubic(0.4, 0.5));
check("yo'qotishdan keyin cwnd 0.7 ga yaqin (0.62-0.80)", () => m1.ratio > 0.62 && m1.ratio < 0.8);
check("yo'qotishdan oldingi oynaga qaytadi", () => Number.isFinite(m1.back));
check("Reno'dan tezroq qaytadi (katta BDP)", () => m1.back < ref.back);
check("qaytish vaqti K atrofida: 2-4.6 s", () => m1.back > 2000 && m1.back < 4600);
check("C = 0.8 bilan tezroq tiklanadi", () => m2.back < m1.back);
check("beta = 0.5 bilan oyna yarmiga yaqin tushadi (0.45-0.65)", () => m3.ratio > 0.45 && m3.ratio < 0.65);
```

## Qachon qo'llamaslik kerak

**Kichik BDP'da CUBIC ortiqcha.** Ofis tarmog'i yoki bitta ma'lumotlar markazi ichida (RTT millisekund, BDP o'nlab segment) Reno-friendly region hukmron va CUBIC deyarli Reno kabi ishlaydi: maksimal yutuq yo'q, lekin zarar ham yo'q.

**CUBIC loss-based.** U navbat to'lib paket tashlanguncha cwnd'ni oshiradi, shuning uchun u navbatni doim to'ldiradi. Katta buferli link'da bu bufferbloat: kechikish yuzlab millisekundga ko'tariladi (53-dars). BBR (52-dars) yoki AQM bunga javob.

**Tasodifiy yo'qotish.** Simsiz yoki nosoz kanalda tasodifiy yo'qotish har safar cwnd'ni 0.7 ga tushiradi va CUBIC ham Reno kabi past throughput beradi (54-dars: Mathis formulasi). BBR'ning bu yerda ustunligi bor.

**Adolat yo'q kafolati.** CUBIC va Reno bitta link'da bo'lsa, CUBIC ko'proq oladi (katta BDP'da o'sishi tezroq); CUBIC va BBR bir-biri bilan bahslashishi ham nozik (52-dars). Ilovangiz uchun muhim bo'lsa, ulushni link tomonidan (fair queueing, shaping) ta'minlang.

**Algoritmni ilovadan tanlash.** Linux'da `TCP_CONGESTION` socket parametri algoritmni ulanish bo'yicha belgilaydi (tcp(7)); oddiy foydalanuvchi faqat `tcp_allowed_congestion_control` ro'yxatidan tanlay oladi. Node.js `net` hujjatida bunday parametr yo'q: algoritm kernel sozlamasi (`sysctl`) yoki yo'nalish bo'yicha (`ip route ... congctl NAME`) belgilanadi.

## Production'da

Ulanishning algoritmi va oynasini `ss -ti` ko'rsatadi. Quyida shu mashinada olingan CUBIC socket namuna: loopback orqali 0.5 s yuborilgan ulanish (algoritm `TCP_CONGESTION` bilan tanlangan; loopback MSS'i 65483 bayt, RTT mikrosekund). Qatorlar ko'rinish uchun bo'lingan.

```bash
ss -tin state established '( dport = :15402 )'
```

```text
0      2163536     127.0.0.1:33914    127.0.0.1:15402
     cubic wscale:10,10 rto:204 rtt:0.208/0.129 mss:65483 pmtu:65535 rcvmss:536 advmss:65483
cwnd:66 ssthresh:66 bytes_sent:2205874634 bytes_retrans:459653 bytes_acked:2204240261
segs_out:42394 segs_in:9198 data_segs_out:42392 send 166226076923bps lastrcv:504 pacing_rate
226412162616bps delivery_rate 84950918912bps delivered:42375 busy:488ms rwnd_limited:176ms(36.1%)
unacked:18 retrans:0/8 dsack_dups:8 reordering:4 rcv_space:65495 rcv_ssthresh:65495 notsent:526779
minrtt:0.002 snd_wnd:1178624
```

`cubic` - algoritm; `cwnd:66 ssthresh:66` - oynalar segment (MSS) birligida va yo'qotishdan keyin `ssthresh` real qiymat olgan; `retrans:0/8` - joriy 0, jami 8 ta qayta yuborish; `delivery_rate`, `pacing_rate` - kernel baholari. Boshqa algoritm tanlash va tekshirish:

```bash
sysctl net.ipv4.tcp_congestion_control net.ipv4.tcp_available_congestion_control
```

```text
net.ipv4.tcp_congestion_control = bbr
net.ipv4.tcp_available_congestion_control = reno bbr cubic
```

Bu mashinada `bbr` sukut bo'yicha, `reno`, `bbr`, `cubic` mavjud. `tcp_allowed_congestion_control` oddiy jarayonlar uchun ruxsat etilgan ro'yxat. Nimani kuzatish: (1) yo'qotishdan keyin `cwnd` ning `ssthresh` ga yaqin tushishi (0.7 qoidasi); (2) uzoq masofali ulanishlarda yo'qotishdan keyingi tiklanish vaqti (`ss -ti` ni takrorlab oynani kuzating); (3) `nstat -az TcpExtTCPFastRetrans TcpExtTCPTimeouts`; (4) qisqa RTT va uzoq RTT oqimlari ulushi (alohida ulanishlarda `delivery_rate`).

## Xulosa

- CUBIC cwnd'ni oxirgi yo'qotishdan o'tgan vaqtning kubik funksiyasi bilan boshqaradi: `W(t) = C (t - K)^3 + W_max`, `C = 0.4`, `beta = 0.7` (RFC 9438). O'sish RTT'dan mustaqil.
- Egri chiziq concave (W_max ga ehtiyotkorlik bilan yaqinlashish, yassi nuqta) va convex (yangi sig'imni tez qidirish) qismlardan iborat. Katta BDP'da yo'qotishdan keyin Reno'dan bir necha baravar tez tiklanadi.
- Kichik BDP'da Reno-friendly region (`W_est`) ishlaydi va CUBIC Reno kabi o'sadi. Fast convergence yangi oqimga joy bo'shatadi.
- CUBIC loss-based: u navbatni to'ldirib paket tashlanguncha oshiradi, shuning uchun bufferbloat va tasodifiy yo'qotishda zaif.
- Laboratoriyada `cc` obyekti (`init`, `onAck`, `onLoss`, `onTimeout`, `onRecoveryExit`) bilan o'z algoritmingizni yozib, bir xil sharoitda boshqalar bilan taqqoslash mumkin.
- Real tizimda `ss -ti` algoritm nomini, `cwnd` va `ssthresh` ni ko'rsatadi; `sysctl net.ipv4.tcp_congestion_control` standartni belgilaydi.
