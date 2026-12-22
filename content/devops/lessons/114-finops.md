---
n: 114
slug: finops
title: "Xarajat (FinOps): requests narxi va right-sizing"
summary: "Kubernetes hisobi kamdan-kam kutilgan summada keladi, chunki to'lov usage'ga emas, ajratilgan resursga (node) beriladi, scheduler esa faqat requests'ga qaraydi. FinOps nima: muhandislik, moliya va biznes hamkorligi (Inform, Optimize, Operate). OpenCost hisoblash usuli: workload narxi max(request, usage) x vaqt x narx, klaster idle narxi node narxi minus workload narxlari. Nega oshirilgan request pul yeydi, right-sizing request'ni usage asosida qanday o'zgartiradi (VPA, 72-dars), nega request kamaytirish node soni kamaymaguncha hisobni o'zgartirmaydi (bin packing va node autoscaling), memory'ni usage'ga yaqin qilishning xavfi va showback bilan idle xarajatni jamoalarga taqsimlash. Laboratoriyada hisob va real k3s'da request va usage solishtiriladi. Barcha narxlar misol, real narx emas."
duration: 55
sources:
  - id: finops
    note: "FinOps ta'rifi: muhandislik, moliya va biznes hamkorligi bilan texnologiyadan eng ko'p biznes qiymat olish; Inform, Optimize, Operate bosqichlari (nomlari)"
  - id: opencost
    note: "Workload narxi max(request, usage) bo'yicha, klaster idle va overhead narxi, shared cost taqsimlash usullari (teng, proporsional, o'zgaruvchan metrika)"
  - id: k8s-resources
    note: "Requests va limits ma'nosi, requests bo'yicha scheduling, QoS klasslari (56-darsga havola)"
quiz:
  - q: "Pod'ning CPU request'i 500m, o'lchangan o'rtacha sarfi esa 800m. OpenCost usuliga ko'ra bu pod CPU uchun qaysi qiymat bo'yicha hisoblanadi?"
    options:
      - "500m: request band qilingan sig'im, undan oshgan sarf bepul"
      - "800m + 500m: request va sarf alohida hisoblanib qo'shiladi"
      - "650m: request va sarfning o'rtachasi, ya'ni (500 + 800) / 2"
      - "800m: max(request, usage), ya'ni ikkalasidan kattasi"
    answer: 3
    explain: "OpenCost allocation narxini har resurs uchun request va usage'dan kattasi bo'yicha hisoblaydi. Request sarfdan katta bo'lsa, ortiqcha qism baribir band qilingan sig'im sifatida to'lanadi. Sarf requestdan oshsa, haqiqiy sarf hisoblanadi."
  - q: "`ingest-api` 6 replika, har birida request 1 CPU, sarf 120m. Klasterda 4 ta node bor. Faqat request'larni 200m ga tushirdik, lekin oy oxirida hisob o'zgarmadi. Nega?"
    options:
      - "Hisob node'lar uchun keladi, node soni esa o'zgarmadi"
      - "Cloud provider pod sarfi uchun hisoblaydi, sarf 120m ligicha qoldi"
      - "Scheduler eski request'ni oy oxirigacha eslab, node'larni shunga qarab tutadi"
      - "Request kamayganda limit o'zgarmadi, hisob esa limit bo'yicha keladi"
    answer: 0
    explain: "Bulut hisobi node'lar (va disk, tarmoq) uchun keladi. Request kamayishi bo'sh joy ochadi, lekin node'larni o'zi olib tashlamaydi: default scheduler pod'larni tarqatadi. Laboratoriyada 4 node'dagi pod'lar request kamaytirilgandan keyin ham 4 node'da qoldi, zich joylashtirish esa 2 node yetishini ko'rsatdi."
  - q: "Jamoa tejash uchun `worker` ning memory request va limit'ini o'rtacha sarfga (480 MiB) tenglashtirdi. Bir haftadan keyin pod'lar `OOMKilled` bo'la boshladi. Nega?"
    options:
      - "Kubernetes memory sarfini kechikib o'lchaydi va sog'lom pod'larni ham o'ldiradi"
      - "Node'da xotira tugagan: request kamaygani uchun limit'ning ahamiyati yo'qolgan"
      - "Limit cho'qqidan past: memory siqilmaydi, limitdan oshgan jarayonni kernel o'ldiradi"
      - "Request limit'ga teng bo'lgani uchun pod Guaranteed bo'lib, birinchi o'ldiriladi"
    answer: 2
    explain: "CPU siqiladi (throttling), memory siqilmaydi: limit oshganda kernel jarayonni o'ldiradi (56-dars). VPA recommender memory uchun 24 soatlik cho'qqini oladi va zaxira qo'shadi (72-dars), aynan shu sababli. Right-sizing CPU'da o'rtacha va percentile, memory'da cho'qqi bilan ishlaydi."
  - q: "Laboratoriyadagi klasterda node narxi $537 (misol), workload'lar $240. Ayirma $297 (55%) nima va qaysi qiymat uni kamaytiradi?"
    options:
      - "Overhead: Kubernetes komponentlari sarfi, uni hech qanday yo'l bilan kamaytirib bo'lmaydi"
      - "Idle: ajratilmagan node sig'imi; bin packing, autoscaling va aniq request kamaytiradi"
      - "Hisob xatosi: workload narxi node narxiga teng chiqishi shart, ma'lumotni qayta yig'ish kerak"
      - "Showback: jamoalarga hisoblangan to'lov; uni kamaytirish uchun label'larni to'g'rilash kerak"
    answer: 1
    explain: "OpenCost bo'yicha klaster idle narxi = node (asset) narxlari minus workload narxlari. U ikki manbadan: ortiqcha node va workload ichidagi ortiqcha request. Overhead alohida kategoriya (OpenCost total formulasida workload, idle va overhead alohida)."
  - q: "Klaster idle narxi $100. A jamoaning allocation narxi $150, B jamoaniki $50. Idle'ni allocation'ga proporsional taqsimlasak, har jamoaning idle ulushi qancha?"
    options:
      - "A $50, B $50 (teng bo'linadi)"
      - "A $75, B $25"
      - "A $100, B $0, chunki A kattaroq"
      - "A $25, B $75, chunki B kam ishlatgan"
    answer: 1
    explain: "OpenCost shared cost uchun uch usulni sanaydi: teng bo'lish, har ijarachining sarfiga proporsional va o'zgaruvchan metrika bo'yicha (masalan, tarmoq trafigi). Proporsional: A 150/200 = 75%, B 25%, ya'ni $75 va $25. Proporsional adolatliroq ko'rinadi, lekin kichik jamoani sig'imning qimmatini bilmay qoldirishi mumkin."
  - q: "Laboratoriyada right-sizing'dan keyin FFD (zich joylashtirish) 85% to'ldirish bilan 2 node yetishini ko'rsatdi. Nima uchun production'da shu 2 node'ga o'tish xavfli bo'lishi mumkin?"
    options:
      - "Xavfsiz: FFD 85% to'ldirishda hisoblangani uchun 15% zaxira hamma holatga yetadi"
      - "Kubernetes production klasterida 3 tadan kam worker node'ni qo'llab-quvvatlamaydi"
      - "Zona yo'qolishi, rollout surge va cho'qqi yuk uchun hech qanday zaxira joy qolmaydi"
      - "2 node'ga o'tishda scheduler request'larni yana avvalgi qiymatga oshirib yuboradi"
    answer: 2
    explain: "Bin packing faqat o'rtacha request'larni sig'dirishni hisoblaydi. Production'da 111-darsdagi zaxira, zona yo'qolishi (75-dars), rolling update paytidagi qo'shimcha pod'lar va PDB (58-dars) kerak. Xarajat va ishonchlilik o'rtasidagi tanlov: tejash maqsadi ishonchlilik talablarini buzmasligi kerak."
task:
  title: "Allocation narxi va idle taqsimoti"
  prompt: |
    Ikki funksiya yozing:

    - `allocationCost(pods, price, hours)` - har pod uchun CPU va xotira bo'yicha `max(request, usage)` ni hisoblab, jami narxni qaytaradi. `pods` elementi: `{ reqCpu, useCpu, reqMemGiB, useMemGiB }` (CPU milliyadroda, xotira GiB'da). `price` = `{ cpu, ramGiB }` (yadro-soatiga va GiB-soatiga narx). Narx: `(max(reqCpu, useCpu) / 1000 x price.cpu + max(reqMemGiB, useMemGiB) x price.ramGiB) x hours`, hamma pod'lar yig'indisi.
    - `showback(allocations, idle)` - `allocations` `{ jamoa: narx }` obyekti, `idle` jami idle narx. Har jamoaga idle'ni uning allocation ulushiga proporsional taqsimlab, `{ jamoa: { allocation, idle, total } }` qaytaradi (qiymatlar 2 xonagacha yaxlitlanadi). Jami allocation 0 bo'lsa idle teng taqsimlanadi.

    Starter faqat request'ni hisoblaydi va idle'ni teng bo'ladi. Testlar qo'lda hisoblangan qiymatlarni tekshiradi.
  lang: ts
  starter: |
    type Pod = { reqCpu: number; useCpu: number; reqMemGiB: number; useMemGiB: number };

    function allocationCost(pods: Pod[], price: { cpu: number; ramGiB: number }, hours: number): number {
      // TODO: max(request, usage) qoidasi
      return pods.reduce((s, p) => s + ((p.reqCpu / 1000) * price.cpu + p.reqMemGiB * price.ramGiB) * hours, 0);
    }

    function showback(allocations: Record<string, number>, idle: number) {
      const names = Object.keys(allocations);
      const out: Record<string, { allocation: number; idle: number; total: number }> = {};
      for (const n of names) {
        // TODO: idle'ni allocation ulushiga proporsional taqsimlang
        const share = idle / names.length;
        out[n] = { allocation: allocations[n], idle: share, total: allocations[n] + share };
      }
      return out;
    }

    const pods: Pod[] = [{ reqCpu: 1000, useCpu: 120, reqMemGiB: 1, useMemGiB: 0.2 }];
    console.log(allocationCost(pods, { cpu: 0.03, ramGiB: 0.004 }, 730));
    console.log(showback({ platform: 150, data: 50 }, 100));
  solution: |
    type Pod = { reqCpu: number; useCpu: number; reqMemGiB: number; useMemGiB: number };

    function allocationCost(pods: Pod[], price: { cpu: number; ramGiB: number }, hours: number): number {
      return pods.reduce(
        (s, p) => s + ((Math.max(p.reqCpu, p.useCpu) / 1000) * price.cpu + Math.max(p.reqMemGiB, p.useMemGiB) * price.ramGiB) * hours,
        0,
      );
    }

    function showback(allocations: Record<string, number>, idle: number) {
      const names = Object.keys(allocations);
      const total = names.reduce((s, n) => s + allocations[n], 0);
      const r2 = (x: number) => Math.round(x * 100) / 100;
      const out: Record<string, { allocation: number; idle: number; total: number }> = {};
      for (const n of names) {
        const share = total > 0 ? (idle * allocations[n]) / total : idle / names.length;
        out[n] = { allocation: allocations[n], idle: r2(share), total: r2(allocations[n] + share) };
      }
      return out;
    }

    const pods: Pod[] = [{ reqCpu: 1000, useCpu: 120, reqMemGiB: 1, useMemGiB: 0.2 }];
    console.log(allocationCost(pods, { cpu: 0.03, ramGiB: 0.004 }, 730));
    console.log(showback({ platform: 150, data: 50 }, 100));
  solutionNotes: |
    - OpenCost allocation narxi har resurs uchun `max(request, usage)`: request sarfdan katta bo'lsa band qilingan sig'im to'lanadi, sarf oshsa haqiqiy sarf. CPU va xotira alohida solishtiriladi.
    - CPU milliyadroda berilgan, narx yadro-soatida: avval 1000 ga bo'lish kerak, aks holda narx 1000 baravar katta chiqadi.
    - Proporsional taqsimot: `idle x allocation / jami allocation`. Jami nol bo'lsa nolga bo'lish bo'lmasligi uchun teng bo'lish.
    - Yaxlitlash faqat chiqishda: oraliq qiymatlarni yaxlitlash jamlashda xato yig'adi.
  checklist:
    - "CPU va xotira uchun max(request, usage) alohida olinadi"
    - "CPU milliyadrodan yadroga o'tkaziladi"
    - "Idle allocation ulushiga proporsional taqsimlanadi"
    - "Jami allocation nol bo'lsa idle teng bo'linadi, chiqish 2 xonagacha yaxlitlanadi"
---

## Muammo

Oy oxirida bulut hisobi keldi: Kubernetes klasteri uchun kutilganidan ikki baravar ko'p. `kubectl top nodes` esa node'larda CPU sarfi 15-20% ekanini ko'rsatadi. Moliya bo'limi "nega bunchalik to'laymiz" deb so'raydi, jamoa "hech narsa o'zgarmadi" deydi. Bir tomondan hamma to'g'ri: bulut node'lar uchun pul oladi, node qancha ishlatilgani uchun emas. Ikkinchi tomondan, node'lar ko'p, chunki scheduler pod'larni **request**'lariga qarab joylashtiradi (57-dars), `ingest-api` esa har replikada `requests: cpu: "1"` yozilgan, haqiqiy sarfi esa 120 mCPU.

Request'ni qisqartirib "tejaymiz" desak, hisob baribir o'zgarmaydi: node'lar o'z joyida turadi. Xarajatni boshqarish uchun uch narsani bilish kerak: pul qayerga ketayotganini qanday hisoblash (kim qancha sig'im band qilgan), qaysi tutqich (request, replika, node) hisobni haqiqatan o'zgartiradi va natijani jamoalarga qanday ko'rsatish. Bu darsda shu uchtasini hisoblaymiz. Narxlar hamma joyda **misol**: dars mexanizmni ko'rsatadi, sizning bulutingiz narxlari boshqacha.

## Asosiy g'oya

### FinOps nima

FinOps Foundation ta'rifiga ko'ra bu texnologiyadan eng ko'p biznes qiymat olishga qaratilgan madaniy amaliyot va ish tartibi: muhandislik, moliya va biznes hamkorlikda ma'lumotga asoslangan qaror qiladi va xarajat uchun birgalikda mas'ul bo'ladi. Sahifa uch bosqichni Inform, Optimize va Operate deb ataydi. Amaliyotda buni shunday tushunish mumkin (bu bizning talqinimiz): avval xarajat ko'rinadigan va jamoalarga bog'lanadigan bo'lishi kerak, keyin optimallashtiriladi, keyin jarayon sifatida doimiy yuritiladi. Bu DevOps'dagi Measurement va Sharing (1-dars) g'oyalarining pul uchun versiyasi: o'lchanmaydigan narsani boshqarib bo'lmaydi, va o'lchov faqat bir jamoada qolmasligi kerak.

FinOps "xarajatni qisqartirish" bilan bir xil emas. Maqsad qiymat: ba'zan ko'proq pul sarflash to'g'ri (masalan, zonalar bo'yicha zaxira, 111-dars), ba'zan ortiqcha sarf (idle) yo'qotish.

### Kubernetes'da pul qayerdan keladi

Bulut hisobi odatda node'lar (virtual mashinalar), disk, tarmoq trafigi va boshqa xizmatlar uchun keladi. Pod'lar uchun alohida hisob yo'q. Kubernetes'da pod'ning xarajati degan narsa **taqsimot**: umumiy node narxini pod'lar o'rtasida qandaydir qoida bilan bo'lish. Eng ko'p qo'llaniladigan qoida resursni band qilish (allocation): pod qancha CPU va xotira "ushlab" turgan bo'lsa, node narxining shu ulushi unga yoziladi. Ushlab turish esa request bilan o'lchanadi, chunki scheduler va 56-darsdagi QoS mantig'i request'ga qaraydi.

Shundan uchta natija: (1) request haqiqatdan katta bo'lsa, siz foydalanmaydigan sig'im uchun to'laysiz; (2) request sarfdan kichik bo'lsa, sarf boshqalarning sig'imidan olinadi va node bosim ostida qoladi; (3) hech bir pod ushlamagan node sig'imi hech kimniki emas, u idle.

### OpenCost hisoblash usuli

OpenCost (CNCF loyihasi) Kubernetes'da xarajatni taqsimlash uchun ochiq usul va spetsifikatsiya beradi. Hujjatdagi asosiy formulalar:

- **Workload narxi** har resurs uchun: `max(request, usage) x davomiylik x narx`. CPU uchun yadro-soat, xotira uchun GiB-soat. Request sarfdan katta bo'lsa request, sarf katta bo'lsa sarf hisoblanadi. Ya'ni "ushlab turgan" va "ishlatgan" dan kattasi.
- **Klaster idle narxi** = node (asset) narxlari minus workload narxlari. Idle ulushi `idle / allocation narxlari`. Workload darajasidagi idle esa request qilingan, ammo ishlatilmagan sig'imning narxlangan ulushi: uni pod, namespace yoki label bo'yicha guruhlash mumkin.
- **Umumiy narx** = workload + idle + overhead (klaster darajasidagi qo'shimcha narxlar).
- **Shared cost** (umumiy xizmatlar: monitoring, ingress, `kube-system`) uchun hujjat taqsimlash usullarini sanaydi: ijarachilar o'rtasida teng, ularning sarfiga proporsional yoki o'zgaruvchan metrika bo'yicha (masalan, tarmoq trafigi).

Bu darsda faqat CPU va RAM; disk, tarmoq va load balancer'lar ham narxga kiradi, lekin mexanizm bir xil.

```mermaid
flowchart LR
  N["Node (asset) narxi"] --> W["Workload: max(request, usage) x narx"]
  N --> I["Idle: node narxi minus workload"]
  N --> O["Overhead va shared cost"]
  W --> S["Showback: jamoa, namespace, label"]
  I --> S
```

## Chuqurroq: right-sizing, bin packing va xavflar

### Right-sizing: request'ni sarfga moslash

Right-sizing request'ni haqiqiy sarfga mos qiladi. 72-darsda VPA bu ishni qanday qilishi ko'rsatilgan: CPU uchun taqsimotning yuqori percentili va 15% zaxira, xotira uchun 24 soatlik cho'qqi. Qo'lda ham shunday: tarixiy sarfni oling (bir hafta va undan ko'p, kunlik va haftalik tsiklni qamrab oladigan), cho'qqiga zaxira qo'shing va yumaloqlang. Qoida: **CPU request'ni o'rtacha sarfga yaqin** (CPU siqilishi throttling beradi, o'ldirmaydi), **memory request'ni cho'qqiga yaqin** (limit oshganda `OOMKilled`).

### Request kamaytirish node soni kamaymaguncha pul tejamaydi

Request kamaytirilganda node'lar bo'shaydi, lekin hisob faqat node soni kamaysagina o'zgaradi. Default scheduler pod'larni tarqatadi (57-dars), shuning uchun request'lar kamaygandan keyin ham pod'lar barcha node'larda "yupqa" turadi va hech bir node bo'sh emas. Ikki yo'l: **bin packing** (pod'larni zich joylashtirish, scheduler `MostAllocated` strategiyasi yoki consolidation qiladigan autoscaler) va **node autoscaling** (73-dars: Cluster Autoscaler va Karpenter bo'sh yoki kam yuklangan node'larni olib tashlaydi). Request'ni to'g'rilash bu bosqichning shartidir, lekin o'zi yetarli emas.

### Replikalar va vaqt

Yuk kun bo'yi bir xil emas: HPA (71-dars) kechasi replika sonini kamaytiradi, node autoscaler esa keraksiz node'ni olib tashlaydi. Qat'iy cho'qqiga mo'ljallangan sig'im kechasi idle bo'ladi. Shuning uchun tejashda ikkita zanjir: (replika sonini yukka moslash) -> (node soni replikaga moslashadi).

### Qarshi tomon: ortiqcha qisqartirish xavfi

Har tejash qaroridan keyin ishonchlilik tekshiriladi: memory'ni o'rtachaga tenglash `OOMKilled` beradi; CPU request'ni haqiqiy sarfdan past qo'yish node bosimini ko'taradi va HPA'ning foizini sun'iy oshiradi (foiz request'ga nisbatan olinadi, 71-dars); 2 ta node'ga zich joylashtirish zona va rolling update zaxirasini yo'q qiladi (111 va 75-darslar). Qiymat va ishonchlilik o'rtasidagi tanlovni SLO belgilaydi (106-dars).

## Misol: allocation, right-sizing, showback va avtomatik masshtab

Hamma narxlar misol: CPU $0.03 yadro-soatiga, RAM $0.004 GiB-soatiga, oyda 730 soat; node 4 CPU va 16 GiB.

### Allocation narxi: request va usage

Modeldagi 4 node'li klaster: `ingest-api` (6 replika, request 1 CPU va 1 GiB), `worker` (4 replika, 500m va 512 MiB), `dashboard` (3 replika, 500m va 1 GiB). Pod sarfi `top` dan o'qiladi, narx `max(request, usage)` bo'yicha.

```ops run
const price = { cpu: 0.03, ramGiB: 0.004 }, HOURS = 730, GiB = 1024 ** 3;
const c = new ops.k8s.Cluster({ seed: 1, nodes: ["n1", "n2", "n3", "n4"].map((name) => ({ name, cpu: 4, memory: "16Gi" })) });
c.app("ingest-api:1", { startup: 2, cpuBase: 120, memory: 180 }).app("worker:1", { startup: 2, cpuBase: 450, memory: 480 }).app("dashboard:1", { startup: 2, cpuBase: 60, memory: 220 });
const dep = (n: string, r: number, cpu: string, mem: string) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: ${n} }
spec:
  replicas: ${r}
  selector: { matchLabels: { app: ${n} } }
  template:
    metadata: { labels: { app: ${n} } }
    spec:
      containers:
      - { name: c, image: "${n}:1", resources: { requests: { cpu: ${cpu}, memory: ${mem} } } }`;
c.apply(dep("ingest-api", 6, "1", "1Gi")); c.apply(dep("worker", 4, "500m", "512Mi")); c.apply(dep("dashboard", 3, "500m", "1Gi"));
c.run(30);
const usage = new Map(c.top("pods", { quiet: true }).split("\n").slice(1).filter(Boolean).map((l) => { const [n, cpu, mem] = l.trim().split(/\s+/); return [n, { cpu: ops.cpuMilli(cpu), mem: ops.memBytes(mem) }] as const; }));
const cost = (cpuMilli: number, mem: number) => ((cpuMilli / 1000) * price.cpu + (mem / GiB) * price.ramGiB) * HOURS;
const sum: Record<string, { req: number; use: number; alloc: number }> = {};
for (const p of c.pods()) {
  const r = c.get("Pod", p.name).spec.containers[0].resources.requests, u = usage.get(p.name)!, w = p.name.replace(/-[a-z0-9]+-[a-z0-9]+$/, "");
  const rc = ops.cpuMilli(r.cpu), rm = ops.memBytes(r.memory), x = (sum[w] ??= { req: 0, use: 0, alloc: 0 });
  x.req += cost(rc, rm); x.use += cost(u.cpu, u.mem); x.alloc += cost(Math.max(rc, u.cpu), Math.max(rm, u.mem));
}
const rows = Object.entries(sum).map(([w, x]) => ({ workload: w, "request $": +x.req.toFixed(2), "usage $": +x.use.toFixed(2), "allocation $": +x.alloc.toFixed(2), "samaradorlik %": Math.round((x.use / x.alloc) * 100) }));
ops.table(rows);
const asset = 4 * cost(4000, 16 * GiB), wl = rows.reduce((a, r) => a + r["allocation $"], 0);
console.log(`node'lar $${asset.toFixed(2)}, workload $${wl.toFixed(2)}, idle $${(asset - wl).toFixed(2)} (${Math.round(((asset - wl) / asset) * 100)}%)`);
```

```text
 workload   | request $ | usage $ | allocation $ | samaradorlik %
------------+-----------+---------+--------------+----------------
 dashboard  | 41.61     | 5.82    | 41.61        | 14
 ingest-api | 148.92    | 18.85   | 148.92       | 13
 worker     | 49.64     | 44.89   | 49.64        | 90
node'lar $537.28, workload $240.17, idle $297.11 (55%)
```

`ingest-api` va `dashboard` samaradorligi 13-14%: ular request qilingan sig'imning atigi 1/7 qismini ishlatadi, `worker` esa 90%. Allocation narxi hamma uchun request bilan bir xil, chunki sarf requestdan oshmagan. Moliya bo'limi ko'rgan 55% idle ikki qismdan: workload ichidagi ortiqcha request va hech bir pod'ga ajratilmagan node sig'imi (9.5 CPU request, 16 CPU node'larda). Ikkala qismni ham kamaytirish mumkin, lekin turli tutqichlar bilan.

### Right-sizing va zich joylashtirish

Yangi request'lar sarf x 1.3 zaxira bilan: CPU 50m, xotira 64 MiB yuqoriga yaxlitlangan. Keyin ikki narsa ko'riladi: default scheduler pod'larni qanday taqsimlaydi va minimal node soni qancha (FFD, ya'ni kattalaridan boshlab birinchi sig'adigan node'ga joylashtirish, har node 85% gacha).

```ops run
const price = { cpu: 0.03, ramGiB: 0.004 }, HOURS = 730, GiB = 1024 ** 3, MiB = 1024 ** 2;
const nodeCost = (4 * price.cpu + 16 * price.ramGiB) * HOURS;
const rightSize = (cpuUse: number, memUse: number) => [`${Math.ceil((cpuUse * 1.3) / 50) * 50}m`, `${Math.ceil((memUse * 1.3) / 64) * 64}Mi`];
const mk = (req: Record<string, string[]>) => {
  const c = new ops.k8s.Cluster({ seed: 1, nodes: ["n1", "n2", "n3", "n4"].map((name) => ({ name, cpu: 4, memory: "16Gi" })) });
  c.app("ingest-api:1", { startup: 2, cpuBase: 120, memory: 180 }).app("worker:1", { startup: 2, cpuBase: 450, memory: 480 }).app("dashboard:1", { startup: 2, cpuBase: 60, memory: 220 });
  const reps: Record<string, number> = { "ingest-api": 6, worker: 4, dashboard: 3 };
  for (const [n, [cpu, mem]] of Object.entries(req)) c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ${n} }
spec:
  replicas: ${reps[n]}
  selector: { matchLabels: { app: ${n} } }
  template:
    metadata: { labels: { app: ${n} } }
    spec:
      containers:
      - { name: c, image: "${n}:1", resources: { requests: { cpu: ${cpu}, memory: ${mem} } } }`);
  c.run(30);
  return c;
};
const reqs = (c: any) => c.pods().map((p: any) => { const r = c.get("Pod", p.name).spec.containers[0].resources.requests; return { node: p.node as string, cpu: ops.cpuMilli(r.cpu), mem: ops.memBytes(r.memory) }; });
const ffd = (items: { cpu: number; mem: number }[]) => {
  const nodes: { cpu: number; mem: number }[] = [];
  for (const it of [...items].sort((a, b) => b.cpu - a.cpu)) {
    const n = nodes.find((x) => x.cpu + it.cpu <= 3400 && x.mem + it.mem <= 16 * GiB * 0.85);
    if (n) { n.cpu += it.cpu; n.mem += it.mem; } else nodes.push({ cpu: it.cpu, mem: it.mem });
  }
  return nodes.length;
};
const before = mk({ "ingest-api": ["1", "1Gi"], worker: ["500m", "512Mi"], dashboard: ["500m", "1Gi"] });
const after = mk({ "ingest-api": rightSize(120, 180), worker: rightSize(450, 480), dashboard: rightSize(60, 220) });
const nodeOf = (c: any) => { const m: Record<string, number> = {}; for (const r of reqs(c)) m[r.node] = (m[r.node] ?? 0) + r.cpu; return Object.entries(m).sort().map(([n, cpu]) => `${n}: ${cpu}m`).join("  "); };
console.log("request/node oldin :", nodeOf(before));
console.log("request/node keyin :", nodeOf(after));
const nb = ffd(reqs(before)), na = ffd(reqs(after));
console.log(`zich joylashtirishda: oldin ${nb} node, keyin ${na} node`);
console.log(`oyiga: 4 node $${(4 * nodeCost).toFixed(0)}, ${nb} node $${(nb * nodeCost).toFixed(0)}, ${na} node $${(na * nodeCost).toFixed(0)}`);
```

```text
request/node oldin : n1: 3000m  n2: 2000m  n3: 2500m  n4: 2000m
request/node keyin : n1: 1100m  n2: 900m  n3: 1000m  n4: 900m
zich joylashtirishda: oldin 4 node, keyin 2 node
oyiga: 4 node $537, 4 node $537, 2 node $269
```

Right-sizing'dan keyin ham scheduler pod'larni to'rtala node'ga tarqatadi (har node'da 900-1100m request): to'rt node'ning narxi o'zgarmadi, $537. Zich joylashtirishda esa 2 node yetadi: $269. Ya'ni tejamning yarmi request'larni to'g'rilashdan, yarmi node'larni olib tashlashdan keladi, va ikkinchisi autoscaler yoki scheduler strategiyasisiz o'z-o'zidan bo'lmaydi. Bu faqat model hisobi: 2 node'ga o'tishdan oldin zaxira va zonani hisoblang (savol va "Qachon qo'llamaslik kerak" bo'limiga qarang).

### Showback: idle'ni jamoalarga taqsimlash

Showback xarajatni jamoalarga ko'rsatadi (hisob yozmaydi, bu chargeback). `ingest-api` `platform` jamoasiniki, `worker` `data`, `dashboard` `web`. Idle'ni teng va allocation'ga proporsional bo'lish natijalari:

```ops run
const price = { cpu: 0.03, ramGiB: 0.004 }, HOURS = 730;
const nodeHour = 4 * price.cpu + 16 * price.ramGiB;
const alloc: Record<string, number> = { platform: 148.92, data: 49.64, web: 41.61 };   // 1-blokdagi allocation narxlari
const total = Object.values(alloc).reduce((a, b) => a + b, 0);
const idle = 4 * nodeHour * HOURS - total;
ops.table(Object.entries(alloc).map(([team, a]) => ({
  jamoa: team, "allocation $": a, "idle (teng) $": +(idle / 3).toFixed(2),
  "idle (proporsional) $": +((idle * a) / total).toFixed(2), "jami (proporsional) $": +(a + (idle * a) / total).toFixed(2),
})));
console.log("idle:", idle.toFixed(2));
```

```text
 jamoa    | allocation $ | idle (teng) $ | idle (proporsional) $ | jami (proporsional) $
----------+--------------+---------------+-----------------------+-----------------------
 platform | 148.92       | 99.04         | 184.23                | 333.15
 data     | 49.64        | 99.04         | 61.41                 | 111.05
 web      | 41.61        | 99.04         | 51.47                 | 93.08
idle: 297.11
```

Teng bo'lishda `web` jamoasi (41.61) $99 idle to'laydi, `platform` esa (148.92) o'sha $99, ya'ni kichik jamoaga nisbatan haddan tashqari. Proporsional bo'lishda har jamoa o'z ulushiga mos: `platform` $184, `web` $51. Qaysi usul to'g'ri, texnik savol emas: OpenCost bunga o'zgaruvchan metrika (masalan, tarmoq trafigi) ham qo'shadi. Muhimi, qoida oldindan kelishilgan va ochiq bo'lsin, aks holda raqamlarga ishonch yo'qoladi.

### Yuk bilan masshtab: replika va node

Kunduzi 12 replika, kechasi 2, ular orasida 6 ta (HPA'ning natijasi deb faraz qilamiz). Har replika 1 CPU va 1 GiB request qiladi, node'ga 3 replika sig'adi (85% to'ldirish). Qat'iy sig'im cho'qqiga mo'ljallangan, autoscaler esa har soat kerakli node'ni qoldiradi.

```ops run
const price = { cpu: 0.03, ramGiB: 0.004 }, HOURS = 730;
const nodeHour = 4 * price.cpu + 16 * price.ramGiB;
const replicas = Array.from({ length: 24 }, (_, h) => (h < 6 ? 2 : h < 9 ? 6 : h < 20 ? 12 : h < 23 ? 6 : 2));
const perNode = 3;
const nodesAt = (r: number) => Math.ceil(r / perNode);
const fixed = Math.max(...replicas.map(nodesAt));
const auto = replicas.reduce((a, r) => a + nodesAt(r), 0) / 24;
console.log(`qat'iy ${fixed} node, avtomatik o'rtacha ${auto.toFixed(2)} node`);
console.log(`oyiga: $${(fixed * nodeHour * HOURS).toFixed(0)} va $${(auto * nodeHour * HOURS).toFixed(0)}, tejam ${Math.round((1 - auto / fixed) * 100)}%`);
```

```text
qat'iy 4 node, avtomatik o'rtacha 2.63 node
oyiga: $537 va $353, tejam 34%
```

Node'lar 4 tadan o'rtacha 2.63 taga tushsa, oylik hisob 34% kamayadi. Bu tejam faqat node autoscaling'ning o'zi kerakli tezlikda ishlashiga bog'liq: yangi node daqiqalar ichida keladi, shuning uchun cho'qqiga oldindan tayyorlik (zaxira) ham kerak (73-dars). Real hisobda node'ni bir daqiqa ushlab turish uchun bulut to'liq soat yoki daqiqa tarifini hisoblashi mumkin, tarifingizni tekshiring.

### Real k3s: request va usage

Real klasterda ham xuddi shu manzara. `l114` namespace'da `nginx:alpine` bilan uch replikali `ingest-api`: har pod'da `requests: cpu: 500m, memory: 512Mi`, hech qanday yuk yo'q.

```bash
kubectl -n l114 get pods -o custom-columns=POD:.metadata.name,CPU_REQ:.spec.containers[0].resources.requests.cpu,MEM_REQ:.spec.containers[0].resources.requests.memory
kubectl -n l114 top pods
```

```text
POD                           CPU_REQ   MEM_REQ
ingest-api-6c9c565c94-pkrmd   500m      512Mi
ingest-api-6c9c565c94-rtrdt   500m      512Mi
ingest-api-6c9c565c94-smmxm   500m      512Mi
NAME                          CPU(cores)   MEMORY(bytes)   
ingest-api-6c9c565c94-pkrmd   0m           4Mi             
ingest-api-6c9c565c94-rtrdt   0m           4Mi             
ingest-api-6c9c565c94-smmxm   0m           4Mi             
```

Uch pod 1500m CPU va 1.5 GiB ajratilgan, sarfi esa 0m va 12 MiB. OpenCost usulida, misol narxlar bilan: `1.5 x 0.03 x 730 = $32.85` CPU va `1.5 x 0.004 x 730 = $4.38` RAM, jami $37.23 oyiga. Foydalanish qiymati esa $0.04 dan kam (sarf 12 MiB va 0 CPU). Bu klasterda metrics-server ishlaydi (`kubectl top` shundan). `top` faqat ayni vaqt sarfini ko'rsatadi: right-sizing uchun bir necha kunlik tarix (Prometheus, 95-dars) kerak. Tajribadan keyin `l114` namespace o'chirildi.

### Mashq: allocation narxi va idle taqsimoti

```ops run
type Pod = { reqCpu: number; useCpu: number; reqMemGiB: number; useMemGiB: number };

function allocationCost(pods: Pod[], price: { cpu: number; ramGiB: number }, hours: number): number {
  // TODO: max(request, usage) qoidasi
  return pods.reduce((s, p) => s + ((p.reqCpu / 1000) * price.cpu + p.reqMemGiB * price.ramGiB) * hours, 0);
}

function showback(allocations: Record<string, number>, idle: number) {
  const names = Object.keys(allocations);
  const out: Record<string, { allocation: number; idle: number; total: number }> = {};
  for (const n of names) {
    // TODO: idle'ni allocation ulushiga proporsional taqsimlang
    const share = idle / names.length;
    out[n] = { allocation: allocations[n], idle: share, total: allocations[n] + share };
  }
  return out;
}

const pods: Pod[] = [{ reqCpu: 1000, useCpu: 120, reqMemGiB: 1, useMemGiB: 0.2 }];
console.log(allocationCost(pods, { cpu: 0.03, ramGiB: 0.004 }, 730));
console.log(showback({ platform: 150, data: 50 }, 100));
```

```ops test
const price = { cpu: 0.03, ramGiB: 0.004 };
check("request katta bo'lsa request: 1 CPU + 1 GiB, 730 soat = 24.82", () => Math.abs(allocationCost([{ reqCpu: 1000, useCpu: 120, reqMemGiB: 1, useMemGiB: 0.2 }], price, 730) - 24.82) < 1e-6);
check("sarf katta bo'lsa sarf hisoblanadi (CPU 800m > 500m)", () => Math.abs(allocationCost([{ reqCpu: 500, useCpu: 800, reqMemGiB: 1, useMemGiB: 0.2 }], price, 100) - (0.8 * 0.03 + 0.004) * 100) < 1e-9);
check("CPU va xotira alohida solishtiriladi", () => Math.abs(allocationCost([{ reqCpu: 200, useCpu: 400, reqMemGiB: 2, useMemGiB: 1 }], price, 10) - (0.4 * 0.03 + 2 * 0.004) * 10) < 1e-9);
check("pod'lar yig'indisi", () => { const p = { reqCpu: 500, useCpu: 100, reqMemGiB: 1, useMemGiB: 0.5 }; return Math.abs(allocationCost([p, p, p], price, 1) - 3 * (0.5 * 0.03 + 0.004)) < 1e-9; });
check("showback proporsional: 150 va 50, idle 100 -> 75 va 25", () => { const s = showback({ a: 150, b: 50 }, 100); return s.a.idle === 75 && s.b.idle === 25 && s.a.total === 225 && s.b.total === 75; });
check("showback: jami allocation 0 bo'lsa idle teng bo'linadi", () => { const s = showback({ a: 0, b: 0 }, 90); return s.a.idle === 45 && s.b.idle === 45; });
```

## Qachon qo'llamaslik kerak

- **Faqat tejash maqsad bo'lib qolganda.** Request'ni cho'qqiga zaxirasiz qisqartirish, 2 node'ga zichlash, hamma jamoada limit'ni sarfga tenglash qisqa muddatda hisobni kamaytiradi va birinchi cho'qqida incident beradi. Xarajat va SLO (106-dars) birga ko'riladi.
- **Kichik klasterda murakkab tizim.** Oyiga bir necha yuz dollarlik klasterda OpenCost, showback va maxsus avtomatlashga sarflangan muhandis vaqti tejamdan qimmat bo'lishi mumkin. Avval eng katta uchta workload'ning request'ini qo'lda to'g'rilang.
- **Showback'ni jazoga aylantirmang.** Jamoaga "siz eng ko'p pul yeysiz" deb ko'rsatish, ularni xavfsizlik zaxirasini kesishga undaydi. Ma'lumot qaror qilish uchun, ayblash uchun emas.
- **Idle'ni nolga tushirishga intilmang.** Zaxira (headroom) ataylab bo'sh sig'im: cho'qqi, rolling update va zona yo'qolishi uchun (111 va 75-darslar). Idle 0% bo'lsa ishonchlilik 0.
- **Keskin o'zgarishlarni bir marta qilmang.** Request'larni 50-70% ga kamaytirish o'rniga bosqichma-bosqich, har safar sarf va xatoliklarni ko'rib o'ting.
- **Narx hisobini real hisob bilan adashtirmang.** Allocation modeli taqsimot, bulut hisobi esa instance, disk, tarmoq va chegirmalarni (reserved, spot) ham o'z ichiga oladi. OpenCost'ning real narxlari uchun bulut billing ma'lumotlari ulanishi kerak.

## Production'da

- **O'lchash:** har workload uchun request va haqiqiy sarf (Prometheus'da `container_cpu_usage_seconds_total` va `container_memory_working_set_bytes`, 95-darsdagi metrikalar) va request'ning sarfga nisbati; klaster darajasida allocated va usage nisbati; node soni va idle ulushi.
- **Label'lar:** har workload'ga `team` yoki `app` label'i (OpenCost va showback shu bo'yicha guruhlaydi). Label'siz xarajat "kimniki emas" bo'lib qoladi.
- **Right-sizing sikli:** oyda bir marta yoki VPA `Off` rejimida (72-dars) tavsiyalarni ko'rib chiqish: samaradorligi past eng katta workload'lardan boshlab. CPU o'rtacha va percentile, memory cho'qqi bo'yicha, har o'zgarishdan keyin OOM va throttling kuzatiladi.
- **Node'lar:** autoscaler bo'sh node'ni olib tashlaydimi, bin packing yoqilganmi, node o'lchamlari pod'larga mosmi (katta pod uchun katta node'ni tanlash bo'laklanishni kamaytiradi).
- **Signal:** idle ulushi ortib borayotgan, `request / usage` nisbati 3 dan katta workload'lar, to'xtatilgan lekin o'chirilmagan namespace'lar, hajmi o'sgan lekin ishlatilmayotgan PV'lar (68-dars).
- **Checklist:** label'lar qo'yilgan; allocation va idle ko'rinadi; jamoalar o'z showback'ini ko'radi; right-sizing sikli va javobgar bor; tejash qarorlari SLO va zaxira talablari bilan solishtirilgan.

## Xulosa

- Bulut hisobi node'lar uchun keladi, pod xarajati esa taqsimot: scheduler request bo'yicha joylashtiradi va node sig'imining shu ulushi pod'ga yoziladi.
- OpenCost usuli: workload narxi `max(request, usage)` x vaqt x narx, idle = node narxi minus workload narxlari, umumiy narx = workload + idle + overhead.
- Right-sizing request'ni sarfga moslaydi (CPU o'rtacha va percentile, memory cho'qqi), lekin hisob faqat node soni kamayganda o'zgaradi: buning uchun bin packing va node autoscaling kerak.
- Laboratoriyada `ingest-api` va `dashboard` request'larini 5 baravar kamaytirish pod'larni baribir 4 node'da qoldirdi, zich joylashtirish esa 2 node yetishini ko'rsatdi. Yuk bilan masshtab (HPA va node autoscaling) esa node'larni o'rtacha 2.63 taga tushirdi.
- Showback idle'ni jamoalar o'rtasida taqsimlaydi (teng, proporsional yoki metrika bo'yicha) va qoidasi oldindan kelishilgan bo'lishi kerak. Maqsad ayblash emas, qaror uchun ko'rinish.
- Tejash ishonchlilikni buzmasligi kerak: memory'ni o'rtachaga tenglash `OOMKilled`, 2 node'ga zichlash zaxira va zonani yo'qotish beradi. Narxlar bu darsda misol, o'zingizniki bilan hisoblang.
