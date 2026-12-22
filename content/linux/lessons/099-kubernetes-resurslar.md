---
n: 99
slug: kubernetes-resurslar
title: "Kubernetes resurslari Linux'da: requests, limits va QoS"
summary: "Kubernetes resurs mexanizmini o'zi o'ylab topmaydi: requests va limits kubelet va runtime orqali cgroup fayllariga aylanadi. CPU request cpu.shares (v2'da cpu.weight), CPU limit CFS quota va throttling, memory limit esa OOM kill; QoS sinfi (Guaranteed, Burstable, BestEffort) oom_score_adj va eviction tartibini belgilaydi. Dars bu o'tkazishni kubelet manba kodidan tekshirilgan formulalar bilan beradi, shu mashinada cpu.shares nisbatini va quota throttling'ni real o'lchaydi hamda ko'p thread'li ilova nega CPU bo'sh bo'lsa ham sekinlashishini modelda ko'rsatadi."
duration: 65
sources:
  - id: k8s-resources
    note: "Resource Management for Pods and Containers: CPU limit throttling bilan, memory limit OOM kill bilan; request cgroup'da vazn (weight) sifatida; OOMKilled sababi"
  - id: k8s-qos
    note: "Pod QoS sinflari: Guaranteed, Burstable, BestEffort mezonlari; node bosimida eviction tartibi; Memory QoS (memory.high formulasi, default o'chiq)"
  - id: k-cgroup-v2
    note: "cpu.weight va cpu.max, memory.max va memory.high semantikasi (v2 nomlari; bu mashinada v1 fayllari o'lchandi)"
  - id: k-sched-bwc
    note: "CFS Bandwidth Control: quota va period, har period boshida quota to'ldirilishi, tugaganda guruh throttle qilinishi, cpu.stat hisoblagichlari"
quiz:
  - q: "Konteyner `requests.cpu: 500m` bilan ishlaydi. cgroup v1 node'da kubelet va runtime `cpu.shares` ni qanday qo'yadi?"
    options:
      - "500"
      - "1024, chunki default qiymat"
      - "512 (milliCPU * 1024 / 1000)"
      - "50000"
    answer: 2
    explain: "kubelet manba kodidagi MilliCPUToShares: shares = milliCPU * 1024 / 1000, eng kami 2, eng ko'pi 262144. 500m uchun 512. Shares nisbiy vazn: u faqat CPU uchun bahs bo'lganda ahamiyatli, bo'sh CPU'ni cheklamaydi."
  - q: "Pod `limits.cpu: 1` (quota 100000, period 100000) bilan 4 thread'li ilovani ishga tushiradi. Metrikada o'rtacha CPU 30% atrofida, lekin p99 latency yomon va `nr_throttled` o'sib bormoqda. Sabab?"
    options:
      - "Quota har period'da 4 thread bilan tez tugab, qolgan vaqt ilova throttle bo'ladi"
      - "Limit o'rtacha sarfga qo'llanadi, `nr_throttled` esa bunga aloqasiz hisoblagich"
      - "Kubernetes CPU limit'ni kernel'ga bermaydi, sabab node'dagi boshqa pod'larda"
      - "`cpu.weight` juda past: scheduler bu pod'ga bo'sh yadrolarni ham bermayapti"
    answer: 0
    explain: "CFS bandwidth quota har period uchun beriladi, o'rtacha uchun emas. Quota yig'indi CPU vaqtini sanaydi: 4 thread bir vaqtda ishlasa u 4 barobar tez sarflanadi. Darsdagi modelda 3 thread, quota 100/100: tugash vaqti 100 ms o'rniga 233.3 ms bo'ldi."
  - q: "Pod'da bitta konteyner: `cpu` request=limit=1 va `memory` ko'rsatilmagan. QoS sinfi?"
    options:
      - "Guaranteed: cpu'da request va limit teng bo'lsa yetarli"
      - "BestEffort: memory ko'rsatilmasa, pod shu sinfga tushadi"
      - "Guaranteed: kamida bitta resursda limit borligi yetadi"
      - "Burstable: Guaranteed'ga cpu va memory ikkisi ham kerak"
    answer: 3
    explain: "kubelet'dagi mezon: har resurs (cpu va memory) uchun request va limit teng va noldan katta bo'lsa Guaranteed; hammasi bo'sh bo'lsa BestEffort; qolgan hamma holat Burstable. Resurslardan biri Guaranteed, ikkinchisi BestEffort bo'lsa ham natija Burstable."
  - q: "Konteyner CPU limitini oshirib ishlatdi va xotira limitini oshirib ishlatdi. Ikki holatda kernel nima qiladi?"
    options:
      - "Ikkala holatda ham limitdan oshgan jarayonni o'ldiradi"
      - "CPU'da throttle qiladi, xotirada OOM killer o'ldiradi"
      - "Ikkala holatda ham resurs bo'shaguncha kutdirib turadi"
      - "CPU'da jarayonni o'ldiradi, xotirada ajratishni kutdiradi"
    answer: 1
    explain: "Kubernetes hujjati: CPU limit throttling bilan, memory limit esa OOM kill bilan amalga oshiriladi; container runtime'lar ortiqcha CPU ishlatgani uchun konteynerni to'xtatmaydi. Shuning uchun CPU limit sekinlashtiradi, xotira limiti esa jarayonni yo'q qiladi (96-dars)."
  - q: "Node'da xotira tugadi va kernel OOM killer'ni ishga tushirdi. Jarayonlar: Guaranteed pod (oom_score_adj -997), Burstable pod (ko'pincha 3 va 999 oralig'ida) va BestEffort pod (1000). Qaysi biri birinchi nomzod?"
    options:
      - "Guaranteed: u ko'p xotira so'ragan"
      - "Burstable, chunki u o'rtada"
      - "BestEffort: eng yuqori oom_score_adj (1000)"
      - "Tasodifiy: oom_score_adj hisobga olinmaydi"
    answer: 2
    explain: "kubelet QoS sinfiga qarab oom_score_adj beradi: Guaranteed -997, BestEffort 1000, Burstable 1000 - 1000*request/sig'im (3 va 999 oralig'ida). oom_score_adj badness ballga qo'shiladi, yuqori ball kernel OOM'da birinchi qurbon. Bu node darajasidagi kernel OOM; kubelet eviction esa alohida mexanizm."
  - q: "`kubectl describe pod` da `Last State: Terminated, Reason: OOMKilled, Exit Code: 137` ko'rinmoqda. Node'da MemAvailable katta. Eng ehtimoliy sabab va chora?"
    options:
      - "`limits.memory` ga urilgan: haqiqiy sarfni o'lchab, limitni moslang"
      - "Kubelet node bosimi tufayli evict qilgan: node'ga xotira qo'shing"
      - "CPU limit past, so'rovlar to'planib qolgan: `limits.cpu` ni oshiring"
      - "Node'da swap tugagan: swap yoqing va pod'ni qayta ishga tushiring"
    answer: 0
    explain: "Hujjatga ko'ra `OOMKilled` konteyner xotira limitidan oshganini bildiradi (kernel cgroup OOM). Node'dagi bo'sh xotira bu qarorga ta'sir qilmaydi (96-dars). Chora: limitni real sarfga moslash, runtime heap limitini limitdan past qilish, sizishni topish."
  - q: "Kubelet `memoryThrottlingFactor: 0.9` bilan Memory QoS yoqilgan, Burstable konteyner: request 256 MiB, limit 1 GiB. `memory.high` qancha qo'yiladi?"
    options:
      - "256 MiB (request)"
      - "1 GiB (limit)"
      - "947 MiB atrofida: request + 0.9 * (limit - request)"
      - "Hech narsa: memory.high Kubernetes'da ishlatilmaydi"
    answer: 2
    explain: "k8s-qos hujjati formulasi: memory.high = requests + memoryThrottlingFactor * (limits - requests). 256 + 0.9 * (1024 - 256) = 947.2 MiB. Bu xususiyat default o'chiq (`memoryThrottlingFactor` nil), cgroup v2 kerak va faqat throttling beradi, OOM'ni emas."
task:
  title: "QoS sinfi va oom_score_adj"
  prompt: |
    Ikki funksiya yozing:

    `qosClass(containers)` - pod'dagi hamma konteynerlar bo'yicha QoS sinfi. Konteyner: `{ cpuReq, cpuLim, memReq, memLim }` (0 = berilmagan).
    - Konteynerning har bir resursi (cpu, memory) uchun: request va limit teng va noldan katta bo'lsa u resurs "G"; ikkalasi 0 bo'lsa "B" (best effort); aks holda "U" (burstable).
    - Pod `Guaranteed` bo'ladi, agar hamma konteynerning ikkala resursi "G" bo'lsa; `BestEffort`, agar hamma konteynerning ikkala resursi "B" bo'lsa; qolgan holatda `Burstable`.

    `oomScoreAdj(qos, memReq, capacity)` - kubelet formulasi. `Guaranteed` -> -997, `BestEffort` -> 1000. `Burstable` uchun: `adj = 1000 - floor(1000 * memReq / capacity)`; `adj < 3` bo'lsa 3; `adj` 1000 bo'lsa 999. `memReq` va `capacity` baytda (yoki bir xil birlikda).
  lang: ts
  starter: |
    type C = { cpuReq: number; cpuLim: number; memReq: number; memLim: number };
    type QoS = "Guaranteed" | "Burstable" | "BestEffort";

    function qosClass(containers: C[]): QoS {
      // TODO: har konteyner uchun cpu va memory: "G" (req = lim > 0), "B" (ikkalasi 0), "U" (qolgani)
      return "BestEffort";
    }

    function oomScoreAdj(qos: QoS, memReq: number, capacity: number): number {
      // TODO: Guaranteed -997, BestEffort 1000, Burstable: 1000 - floor(1000 * memReq / capacity), 3..999 oralig'ida
      return 0;
    }

    const api: C = { cpuReq: 500, cpuLim: 500, memReq: 256, memLim: 256 };
    console.log(qosClass([api]), oomScoreAdj("Burstable", 128, 8192));
  solution: |
    type C = { cpuReq: number; cpuLim: number; memReq: number; memLim: number };
    type QoS = "Guaranteed" | "Burstable" | "BestEffort";

    function shape(req: number, lim: number): "G" | "B" | "U" {
      if (req !== lim) return "U";
      return req > 0 ? "G" : "B";
    }

    function qosClass(containers: C[]): QoS {
      const shapes = containers.flatMap(c => [shape(c.cpuReq, c.cpuLim), shape(c.memReq, c.memLim)]);
      if (shapes.length > 0 && shapes.every(s => s === "G")) return "Guaranteed";
      if (shapes.every(s => s === "B")) return "BestEffort";
      return "Burstable";
    }

    function oomScoreAdj(qos: QoS, memReq: number, capacity: number): number {
      if (qos === "Guaranteed") return -997;
      if (qos === "BestEffort") return 1000;
      const adj = 1000 - Math.floor((1000 * memReq) / capacity);
      if (adj < 3) return 3;
      if (adj === 1000) return 999;
      return adj;
    }

    const api: C = { cpuReq: 500, cpuLim: 500, memReq: 256, memLim: 256 };
    console.log(qosClass([api]), oomScoreAdj("Burstable", 128, 8192));
  solutionNotes: |
    - Sinf resurs bo'yicha aniqlanadi, keyin konteynerlar bo'yicha birlashtiriladi. Resurslardan biri teng (G), ikkinchisi yo'q (B) bo'lsa, ikkala sinf aralashgani uchun natija Burstable: kubelet'ning `requirementsQOS` funksiyasi ham resurslar mos kelmasa shu natijani beradi.
    - `req !== lim` tekshiruvi eng avval: faqat limit yoki faqat request berilgan resurs "U" (Burstable). Hammasi bo'sh bo'lgandagina "B".
    - `oom_score_adj` Burstable uchun request'ga nisbatan: 10% xotira so'ragan konteyner 900 oladi (kubelet manba izohidagi misol). Request qancha katta bo'lsa, adj shuncha past, ya'ni o'ldirilish ehtimoli kam.
    - Ikkita chegara tekshiruvi: -997 Guaranteed bilan Burstable'ni aralashtirmaslik uchun pastki chegara 3 (1000 + (-997)); request 0 bo'lsa 1000 chiqadi, lekin bu BestEffort qiymati, shuning uchun 999 ga tushiriladi.
    - Haqiqiy kubelet sidecar konteynerlar va pod-darajadagi resurslarni ham hisobga oladi; bu model ularni qamramaydi.
  checklist:
    - "Resurs holati: G (req = lim > 0), B (ikkalasi 0), U (qolgani)"
    - "Guaranteed: hamma konteynerning ikkala resursi G"
    - "BestEffort: hamma narsa bo'sh; qolgani Burstable"
    - "Guaranteed -997, BestEffort 1000"
    - "Burstable: 1000 - floor(1000 * req / sig'im), 3 dan past emas, 1000 bo'lsa 999"
---

## Muammo

Pod'ga `limits.cpu: 500m` qo'ydingiz, "xavfsizlik uchun". Bir haftadan keyin p99 latency ikki baravar oshdi, lekin node CPU 30% va pod'ning o'zi ham o'rtacha 200m ishlatmoqda. Boshqa pod `OOMKilled` bilan qayta-qayta o'ldi, lekin node'da xotira bo'sh. Uchinchi holat: node bosim ostida qolganda ba'zi pod'lar darhol evict qilindi, ba'zilari tegilmadi, va buning sababi pod YAML'idagi bir nechta son bo'lib chiqdi.

Bu uch holat ham bitta savolga keladi: Kubernetes `requests` va `limits` ni Linux'da nimaga aylantiradi? Javobni bilmasdan turib, qiymatlarni "yaxshi ko'rinadigan" qilib tanlaymiz va javobni production'da topamiz. Bu darsda o'tkazishni kubelet manba kodidagi formulalar bilan beramiz, so'ng shu mashinada cgroup fayllarida (95 va 96-darslardagi mexanizmlarda) real o'lchaymiz.

## Asosiy g'oya

Kubernetes resurs izolyatsiyasining o'z mexanizmi yo'q: u cgroup va OOM'ni sozlaydi. Hujjatga ko'ra kubelet konteynerning memory va CPU requests/limits qiymatlarini container runtime'ga uzatadi, runtime esa cgroup'larni sozlaydi. Natija:

| Kubernetes | cgroup v1 | cgroup v2 | Ta'siri |
|---|---|---|---|
| `requests.cpu` | `cpu.shares` | `cpu.weight` | CPU uchun bahs bo'lganda nisbiy ulush; bo'sh CPU'ni cheklamaydi |
| `limits.cpu` | `cpu.cfs_quota_us` va `cpu.cfs_period_us` | `cpu.max` | qattiq tavan: oshganda throttling |
| `limits.memory` | `memory.limit_in_bytes` | `memory.max` | oshganda OOM kill (96-dars) |
| `requests.memory` | scheduler uchun | scheduler; v2'da ixtiyoriy `memory.min`/`memory.low` | node'ni to'g'ri to'ldirish, himoya |
| QoS sinfi | `oom_score_adj` va eviction tartibi | xuddi shunday | bosimda kim birinchi yo'qoladi |

Ikkita asosiy farqni yodda tuting. CPU siqiladigan resurs: ortiqcha talab sekinlashtiradi, o'ldirmaydi. Xotira siqilmaydi: ortiqcha talab jarayonni yo'q qiladi. Shu sababli limitlar bu ikki resursda butunlay boshqacha oqibat beradi.

## Chuqurroq: formulalar, QoS va throttling

### Requests va limits cgroup qiymatlariga qanday aylanadi

Kubelet manba kodi (`pkg/kubelet/cm/helpers_linux.go`, bu dars yozilganda master shoxi) quyidagi konstantalarni belgilaydi: `SharesPerCPU = 1024`, `MilliCPUToCPU = 1000`, `MinShares = 2`, `MaxShares = 262144`, `QuotaPeriod = 100000` mikrosekund (100 ms) va minimal quota 1000 mikrosekund. Formulalar:

- `shares = milliCPU * 1024 / 1000`, [2, 262144] oralig'ida. 500m uchun 512, 250m uchun 256, bo'sh request uchun 2 (kernel default 1024 emas, 2: "zero milliCPU uchun haqiqiy minimum").
- `quota = milliCPU * period / 1000`, kamida 1000 mikrosekund. 500m uchun 50000 (period 100000); bu 10m ga teng eng kichik limitni beradi.
- v2 uchun shares `cpu.weight` ga o'tkaziladi. Runtime kutubxonasi (opencontainers/cgroups) formulasi: `weight = ceil(10^((log2(shares)^2 + 125*log2(shares))/612 - 7/34))`, chegaralari 1..10000; 1024 shares 100 weight beradi, 2 shares 1 ni beradi.
- Pod qatlamida: Guaranteed pod uchun shares, quota va memory limit; Burstable uchun shares va (limit bo'lsa) quota va memory; BestEffort uchun faqat minimal shares (2).

Xotirada `limits.memory` konteyner cgroup'ining qattiq chegarasi: `memory.limit_in_bytes` (v1) yoki `memory.max` (v2). `requests.memory` esa avvalo scheduler uchun; hujjat v2'da runtime uni `memory.min` va `memory.low` ga ishora sifatida ishlatishi mumkinligini aytadi. Memory QoS xususiyati (default o'chiq) yoqilsa, Burstable konteyner uchun `memory.high = requests + memoryThrottlingFactor * (limits - requests)` o'rnatiladi: 256 MiB request va 1 GiB limit, factor 0.9 bo'lsa 947 MiB atrofida.

### QoS sinflari va oom_score_adj

Pod sinfi uning konteynerlari resurslariga qarab hisoblanadi (kubelet'dagi `ComputePodQOS`): har bir resurs (cpu, memory) bo'yicha request va limit teng va noldan katta bo'lsa u resurs "kafolatlangan"; ikkalasi nol bo'lsa best-effort; aks holda burstable. Pod `Guaranteed` bo'lishi uchun hamma konteynerning ikkala resursi kafolatlangan bo'lishi shart. Hammasi bo'sh bo'lsa `BestEffort`; qolgan har holat `Burstable`. Natija pod'ning `status.qosClass` maydonida ko'rinadi.

Kubelet har konteyner jarayoniga `oom_score_adj` beradi (`pkg/kubelet/qos/policy.go`): Guaranteed uchun -997, BestEffort uchun 1000, Burstable uchun `1000 - 1000 * memoryRequest / nodeMemoryCapacity` (kamida 3, 1000 bo'lib qolsa 999). Manba izohi: node xotirasining 10% ini so'ragan konteyner 900 oladi; request'dan ko'p ishlatgan konteyner esa amalda eng yuqori balli bo'ladi. Kernel hujjatiga ko'ra `oom_score_adj` badness ballga qo'shiladi va yuqori ball birinchi qurbon bo'ladi: BestEffort birinchi, Guaranteed oxirgi. Node bosimida kubelet eviction'i esa boshqa mexanizm: hujjatga ko'ra u QoS sinfiga emas, avval "ishlatish request'dan oshganmi", keyin pod priority va request'ga nisbatan sarfga qaraydi. Natijada request'dan oshgan BestEffort va Burstable pod'lar birinchi, Guaranteed va request'dan past Burstable pod'lar oxirgi evict qilinadi (QoS sinfi faqat taxminiy tartibni beradi).

### CPU throttling nima qiladi

Kernel hujjati (CFS Bandwidth Control) quota va period juftligini aniqlaydi: guruh har period boshida `quota` mikrosekund CPU vaqti oladi va uni sarflasa period oxirigacha to'xtatiladi (throttle). Bu ko'p yadroli mashinada jami CPU vaqti sanaladi: 4 thread bir vaqtda ishlasa quota 4 barobar tez tugaydi. `cpu.stat` da `nr_periods`, `nr_throttled`, `throttled_time` hisoblagichlari shuni ko'rsatadi. Natijada o'rtacha CPU past turib, ilova har period oxirida to'xtab qolishi mumkin; so'rovlar latency'si aynan shu bilan o'sadi. Request (shares) esa bunday tavan emas: u faqat bahs bo'lganda ulushni beradi.

## Misol: shares, quota va QoS'ni o'lchash

Bu mashinada cgroup v1 (95-dars). Ikki tajriba, hamma cgroup nomi `l99` bilan boshlanadi.

### cpu.shares: bahs bo'lganda nisbat

Ikkita cgroup, `shares` 1024 (1000m request) va 512 (500m request). Ikkala busy-loop bitta CPU'ga (`taskset -c 0`) yopishtirilgan, shuning uchun ular real bahs qiladi. 4 soniyadan keyin `cpuacct.usage` nisbatini o'qiymiz:

```bash
for c in cpu cpuacct; do for g in a b; do mkdir -p /sys/fs/cgroup/$c/l99$g; done; done
echo 1024 > /sys/fs/cgroup/cpu/l99a/cpu.shares
echo 512 > /sys/fs/cgroup/cpu/l99b/cpu.shares
for g in a b; do
  (echo $BASHPID > /sys/fs/cgroup/cpu/l99$g/cgroup.procs; echo $BASHPID > /sys/fs/cgroup/cpuacct/l99$g/cgroup.procs
   exec taskset -c 0 timeout 4 sh -c 'while :; do :; done') &
done
wait
a=$(cat /sys/fs/cgroup/cpuacct/l99a/cpuacct.usage); b=$(cat /sys/fs/cgroup/cpuacct/l99b/cpuacct.usage)
awk -v a=$a -v b=$b 'BEGIN{printf "a/b nisbati = %.1f, jami CPU = %.0f s\n", a/b, (a+b)/1e9}'
```

```text
a/b nisbati = 2.0, jami CPU = 4 s
```

Bitta CPU 4 soniya ishladi (jami 4 s) va uni cgroup'lar 2:1 nisbatda bo'lishdi: aynan shares nisbati. Bu "request" ning ma'nosi: kim qancha ulush oladi. Agar bitta cgroup to'xtasa, ikkinchisi butun CPU'ni oladi: ulush bo'sh vaqtni cheklamaydi.

### CPU quota: limit va throttling

Endi limit. 200m limit: quota 20000 mikrosekund, period 100000. Cgroup ichida busy-loop 3 soniya, so'ng CPU ulushi va throttle qilingan period ulushi:

```bash
for c in cpu cpuacct; do mkdir -p /sys/fs/cgroup/$c/l99; done
echo 20000 > /sys/fs/cgroup/cpu/l99/cpu.cfs_quota_us
(echo $BASHPID > /sys/fs/cgroup/cpu/l99/cgroup.procs; echo $BASHPID > /sys/fs/cgroup/cpuacct/l99/cgroup.procs
 echo "ichkarida nproc=$(nproc), node availableParallelism=$(node -e 'console.log(require("os").availableParallelism())')"; timeout 3 sh -c 'while :; do :; done')
u=$(cat /sys/fs/cgroup/cpuacct/l99/cpuacct.usage)
p=$(awk '/^nr_periods/{print $2}' /sys/fs/cgroup/cpu/l99/cpu.stat); t=$(awk '/^nr_throttled/{print $2}' /sys/fs/cgroup/cpu/l99/cpu.stat)
echo "CPU ulushi: $((u/30000000))%, throttle qilingan periodlar: $((t*100/p))%"
echo "tashqarida nproc=$(nproc)"
```

```text
ichkarida nproc=4, node availableParallelism=4
CPU ulushi: 20%, throttle qilingan periodlar: 100%
tashqarida nproc=4
```

Jarayon CPU'ni to'liq xohlagan holda aynan 20% oldi va deyarli har period throttle qilindi. Ikkinchi muhim topilma: `nproc` limit ichida ham 4, Node'ning `os.availableParallelism()` ham 4 (bu mashinadagi Node 22 va v1 cgroup bilan; boshqa runtime yoki versiyalar quota'ni hisobga olishi mumkin, buni tekshirmadik). Quota ko'rinadigan CPU sonini o'zgartirmaydi, shuning uchun thread pool o'lchamini yadrolar sonidan oladigan ilova 4 thread ochadi, quota esa ularni 20% ga siqadi. Throttling'ning klassik sababi shu.

Cgroup'larni tozalaymiz: jarayon qolmaganini tekshirib `rmdir`.

```bash
for c in cpu cpuacct; do for g in "" a b; do d=/sys/fs/cgroup/$c/l99$g; [ -d $d ] && [ -z "$(cat $d/cgroup.procs)" ] && rmdir $d; done; done; ls -d /sys/fs/cgroup/cpu/l99* 2>/dev/null | wc -l
```

```text
0
```

### Laboratoriyada: requests/limits tarjimasi

Kubelet formulalarini kodda yozamiz va to'rtta konteyner uchun cgroup qiymatlarini hisoblaymiz. `cpu.weight` hisobi yuqoridagi formuladan (Python bilan ham tekshirildi: 512 uchun 59, 256 uchun 35, 102 uchun 17).

```os run
type Ctr = { cpuReq: number; cpuLim: number; memReq: number; memLim: number }; // cpu: milliCPU, xotira: MiB (0 = berilmagan)
const toShares = (m: number) => (m === 0 ? 2 : Math.min(262144, Math.max(2, Math.floor((m * 1024) / 1000))));
// cgroup v1 shares -> v2 weight: ceil(10^((log2(s)^2 + 125*log2(s))/612 - 7/34)), chegaralar 1..10000
function toWeight(s: number): number {
  if (s <= 2) return 1;
  if (s >= 262144) return 10000;
  const l = Math.log2(s);
  return Math.ceil(10 ** ((l * l + 125 * l) / 612 - 7 / 34));
}
const toQuota = (m: number, period = 100000) => (m === 0 ? 0 : Math.max(1000, Math.floor((m * period) / 1000)));
function classOf(c: Ctr): string {
  if (!c.cpuReq && !c.cpuLim && !c.memReq && !c.memLim) return "BestEffort";
  const g = (r: number, l: number) => r === l && r > 0;
  return g(c.cpuReq, c.cpuLim) && g(c.memReq, c.memLim) ? "Guaranteed" : "Burstable";
}
const pods: [string, Ctr][] = [
  ["api: 500m/500m, 256Mi/256Mi", { cpuReq: 500, cpuLim: 500, memReq: 256, memLim: 256 }],
  ["worker: 250m/-, 128Mi/512Mi", { cpuReq: 250, cpuLim: 0, memReq: 128, memLim: 512 }],
  ["cron: 100m/200m, 64Mi/64Mi", { cpuReq: 100, cpuLim: 200, memReq: 64, memLim: 64 }],
  ["batch: hech narsa", { cpuReq: 0, cpuLim: 0, memReq: 0, memLim: 0 }],
];
os.table(pods.map(([nom, c]) => ({
  konteyner: nom,
  qos: classOf(c),
  "cpu.shares": toShares(c.cpuReq),
  "cpu.weight": toWeight(toShares(c.cpuReq)),
  "cpu.cfs_quota_us": c.cpuLim ? toQuota(c.cpuLim) : "-1 (yo'q)",
  "memory.max (MiB)": c.memLim || "max",
})));
console.log("weight(1024) =", toWeight(1024), "| weight(2) =", toWeight(2), "| weight(262144) =", toWeight(262144));
```

```text
 konteyner                   | qos        | cpu.shares | cpu.weight | cpu.cfs_quota_us | memory.max (MiB)
-----------------------------+------------+------------+------------+------------------+------------------
 api: 500m/500m, 256Mi/256Mi | Guaranteed | 512        | 59         | 50000            | 256
 worker: 250m/-, 128Mi/512Mi | Burstable  | 256        | 35         | -1 (yo'q)        | 512
 cron: 100m/200m, 64Mi/64Mi  | Burstable  | 102        | 17         | 20000            | 64
 batch: hech narsa           | BestEffort | 2          | 1          | -1 (yo'q)        | max
weight(1024) = 100 | weight(2) = 1 | weight(262144) = 10000
```

`api` Guaranteed: request va limit teng, shuning uchun shares 512 va quota 50000; `worker` CPU limit'siz (quota -1), shuning uchun u throttle qilinmaydi, lekin xotirasi 512 MiB limit bilan; `cron` Burstable: CPU request 100m, limit 200m. `batch` BestEffort: shares 2 (weight 1), CPU uchun bahs bo'lsa deyarli hech narsa olmaydi. Jadvaldagi sonlar yuqoridagi `cpu.shares` tajribasidagi tushunchaning davomi: 512 va 1024 nisbati 1:2.

Endi throttling'ning ko'p thread'li ilovaga ta'sirini modelda ko'ramiz. Bir so'rovni 3 thread parallel qayta ishlaydi, har birining ishi 100 ms CPU. Uch holat: limitsiz, 1000m (quota 100 ms har 100 ms), va 3000m.

```os run
// Bir so'rovni 3 ta thread parallel qayta ishlaydi, har biri 100 ms CPU.
const threads = (cg?: string) => [1, 2, 3].map(i => ({ name: `t${i}`, arrival: 0, burst: 100, ...(cg ? { cgroup: cg } : {}) }));
const cheksiz = os.sched.run(threads(), "cfs", { cpus: 4 });
const limit1 = os.sched.run(threads("pod"), "cfs", { cpus: 4, cgroups: { pod: { quota: 100, period: 100 } } });
const limit3 = os.sched.run(threads("pod"), "cfs", { cpus: 4, cgroups: { pod: { quota: 300, period: 100 } } });
const row = (nom: string, r: ReturnType<typeof os.sched.run>) => ({
  limit: nom,
  tugadi: Math.max(...r.tasks.map((t: any) => t.finish)),
  nr_periods: r.cgroups.pod?.nr_periods ?? "-",
  nr_throttled: r.cgroups.pod?.nr_throttled ?? "-",
});
os.table([row("yo'q", cheksiz), row("1000m (quota 100/100)", limit1), row("3000m (quota 300/100)", limit3)]);
```

```text
 limit                 | tugadi  | nr_periods | nr_throttled
-----------------------+---------+------------+--------------
 yo'q                  | 100     | -          | -
 1000m (quota 100/100) | 233.332 | 2          | 2
 3000m (quota 300/100) | 100     | 1          | 0
```

Limitsiz so'rov 100 ms da tugaydi (3 thread parallel). 1000m limit bilan 3 thread bir period ichida quotani ~33 ms da tugatadi, qolgan davrga throttle qilinadi, so'rov esa 233.3 ms da tugaydi: 2.3 barobar sekin, garchi uchala thread birgalikda atigi 300 ms CPU ishlatsa ham. 3000m limit bilan quota yetarli va so'rov 100 ms da tugaydi. Throttling o'rtacha emas, har period ichidagi oniy yig'indiga bog'liq.

### Mashq: QoS va oom_score_adj

Kubelet mantig'ini yozing: QoS sinfi (bir nechta konteyner bilan) va Burstable uchun `oom_score_adj`.

```os run
type C = { cpuReq: number; cpuLim: number; memReq: number; memLim: number };
type QoS = "Guaranteed" | "Burstable" | "BestEffort";

function qosClass(containers: C[]): QoS {
  // TODO: har konteyner uchun cpu va memory: "G" (req = lim > 0), "B" (ikkalasi 0), "U" (qolgani)
  return "BestEffort";
}

function oomScoreAdj(qos: QoS, memReq: number, capacity: number): number {
  // TODO: Guaranteed -997, BestEffort 1000, Burstable: 1000 - floor(1000 * memReq / capacity), 3..999 oralig'ida
  return 0;
}

const api: C = { cpuReq: 500, cpuLim: 500, memReq: 256, memLim: 256 };
console.log(qosClass([api]), oomScoreAdj("Burstable", 128, 8192));
```

```os test
check("req = lim > 0 (cpu va memory): Guaranteed", () => qosClass([api]) === "Guaranteed");
check("hamma narsa bo'sh: BestEffort", () => qosClass([{ cpuReq: 0, cpuLim: 0, memReq: 0, memLim: 0 }]) === "BestEffort");
check("cpu teng, memory yo'q: Burstable", () => qosClass([{ cpuReq: 1000, cpuLim: 1000, memReq: 0, memLim: 0 }]) === "Burstable");
check("ikki konteyner: biri Guaranteed, biri BestEffort: Burstable", () => qosClass([api, { cpuReq: 0, cpuLim: 0, memReq: 0, memLim: 0 }]) === "Burstable");
check("Guaranteed -997, BestEffort 1000", () => oomScoreAdj("Guaranteed", 100, 1000) === -997 && oomScoreAdj("BestEffort", 0, 1000) === 1000);
check("Burstable: 128 MiB / 8192 MiB = 985; juda katta request pastdan 3 ga; request 0 bo'lsa 999", () => oomScoreAdj("Burstable", 128, 8192) === 985 && oomScoreAdj("Burstable", 8190, 8192) === 3 && oomScoreAdj("Burstable", 0, 8192) === 999);
```

## Qachon qo'llamaslik kerak

CPU limit'ni "har ehtimolga" qo'ymang. Kechikishga sezgir (latency-sensitive) servislarda limit throttling beradi va bu o'rtacha CPU ko'rsatkichida ko'rinmaydi: yuqorida 3 thread 233 ms da tugadi. Tajriba ko'rsatgan ikkinchi tuzoq: quota ko'rinadigan CPU sonini o'zgartirmaydi (`nproc` va Node'ning `availableParallelism()` 4 qoldi), shuning uchun thread soni mashina yadrolaridan hisoblanadigan ilova limitdan ortiq thread ochadi. Limit foydali bo'ladigan joy: noisy neighbor himoyasi va ko'p ijarachili (multi-tenant) klaster; shunda ham uni throttling metrikasi bilan birga kuzating. Request esa har doim foydali: usiz scheduler node'ni noto'g'ri to'ldiradi va BestEffort bo'lib qolasiz.

Xotirada teskari: limit kerak, chunki limitsiz Burstable pod butun node xotirasini ishlatishi mumkin. Lekin limit'ni haqiqiy sarfdan past qo'ymang: u siqiladigan resurs emas, shuning uchun oshib ketish OOM kill (`OOMKilled`, `Exit Code 137`). Qoida: xotira uchun request va limit teng (Guaranteed xotira), CPU uchun request real sarfga yaqin va limit yo'q yoki juda keng. Bu umumiy yo'nalish, har yuklama uchun o'lchab ko'ring.

Va BestEffort'ni production'da ishlatmang: u eng yuqori `oom_score_adj` (1000), eng past CPU vazni (shares 2) bilan ishlaydi va bosimda birinchi evict qilinadi. Faqat qayta ishga tushirilishi zarar qilmaydigan batch ish uchun mos.

## Production'da

Kuzatish. CPU: `nr_throttled / nr_periods` va `throttled_time` (v2'da `throttled_usec`) `cpu.stat` da; Kubernetes'da bu cAdvisor orqali metrikaga chiqariladi (metrika nomlari versiyaga bog'liq, bu mashinada Kubernetes yo'q, shuning uchun tekshirilmadi). Throttling ulushi yuqori bo'lib CPU o'rtachasi past bo'lsa, limit oshiriladi yoki olib tashlanadi. Xotira: `memory.events` dagi `oom_kill`, working set (current minus inactive_file, 96-dars) va `kubectl describe pod` dagi `Last State: Terminated, Reason: OOMKilled`. QoS sinfi `kubectl get pod -o jsonpath='{.status.qosClass}'` bilan olinadi.

Sozlash. `requests` ni real sarfning p50-p90 oralig'ida qo'ying: scheduler node'ni shunga qarab to'ldiradi va CPU vazni (shares) ham shundan keladi. Node bosimi uchun kubelet eviction chegaralari va `system-reserved` / `kube-reserved` sozlanadi, chunki kubelet va runtime uchun xotira qoldirilmasa, node pod'lardan oldin yiqiladi. Kubelet manba kodidagi `KubeletOOMScoreAdj = -999` ham aynan shu uchun: node agentining o'zi OOM'da oxirgi o'ladi. Qiymatlarni o'zgartirishdan oldin yuklama ostida o'lchang; bu darsda ko'rgan modelning raqamlari yo'nalishni ko'rsatadi, aniq qiymatni emas.

Eslatma: Linux'da oom_score_adj'ni -997 gacha pasaytirish imtiyoz talab qiladi. Bu mashinada `echo -997 > /proc/self/oom_score_adj` `Permission denied` bilan rad etildi va effektiv capability to'plamida `cap_sys_resource` yo'q (ehtimol sabab shu). Kubelet va runtime shu uchun imtiyozli ishlaydi; oddiy konteynerning o'zi o'z `oom_score_adj` ini pasaytira olmaydi. Bu nuqtai nazar kernel xatti-harakati bo'yicha bu yerda to'liq tekshirilmadi.

## Xulosa

- Kubernetes resurs mexanizmini o'zi yaratmaydi: kubelet requests/limits ni cgroup fayllariga aylantiradi (`shares = milliCPU*1024/1000`, `quota = milliCPU*period/1000`, v2'da `cpu.weight` va `cpu.max`) va `oom_score_adj` beradi.
- CPU request nisbiy ulush (bu mashinada 1024:512 shares aniq 2:1 ulush berdi) va bo'sh CPU'ni cheklamaydi; CPU limit qattiq tavan va throttling (200m limit bilan jarayon 20% oldi, deyarli har period throttle qilindi), `nproc` esa o'zgarmadi.
- Throttling quota yig'indisiga bog'liq, o'rtachaga emas: 3 thread'li ilova 1000m limitda 100 ms o'rniga 233 ms da tugadi.
- Xotira limiti siqilmaydi: oshsa OOM kill (96-dars). QoS: Guaranteed (cpu va memory request = limit > 0), BestEffort (hammasi bo'sh), qolgani Burstable; oom_score_adj -997, 1000 va request'ga nisbatan 3..999.
- Amaliy yo'nalish: xotira request = limit, CPU request real sarfga, CPU limit yo'q yoki keng; throttling va OOM hisoblagichlarini kuzating.
