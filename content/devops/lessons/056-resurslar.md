---
n: 56
slug: resurslar
title: "Resources: requests, limits, QoS klasslari, OOMKilled va CPU throttling"
summary: "Requests scheduler uchun va CPU'ning kafolatlangan ulushi uchun, limits esa kernel tomonidan majburlanadigan chegara: CPU'da throttling, xotirada OOMKilled. Dars Kubernetes 1.37 manba kodi va real k3s klasteri bilan requests va limits cgroup fayllariga qanday aylanishini ko'rsatadi (cpu.shares, cfs quota, memory limit), QoS klasslari (Guaranteed, Burstable, BestEffort) qanday hisoblanishini va oom_score_adj formulasini ochadi, node-pressure eviction va allocatable'ni tushuntiradi. Laboratoriyada scheduler faqat requests'ga qarashi, xotira oqishi limit tufayli OOMKilled bo'lishi va CPU limit talabga yaqinlashganda kechikish oshishi o'lchanadi; real klasterda OOMKilled exit 137, 100m limitda 5 soniyada 50 ta throttled period va k3s'da Guaranteed pod'ning oom_score_adj qiymati tekshiriladi."
duration: 80
sources:
  - id: k8s-resources
    note: "Requests va limits, CPU birliklari (m), xotira birliklari (Mi), scheduler requests bo'yicha joylashtirishi, limit qanday majburlanishi"
  - id: k8s-qos
    note: "Guaranteed, Burstable va BestEffort klasslari, ularning eviction va OOM tartibiga ta'siri"
  - id: k-cgroup-v2
    note: "cpu.max, cpu.weight, memory.max va memory.events fayllari: requests va limits'ning kernel tomonidagi ifodasi"
  - id: k8s-node-pressure
    note: "Eviction signallari, default hard eviction chegaralari, pod'larni eviction tartibi, allocatable"
quiz:
  - q: "Konteynerda `requests: {cpu: 250m, memory: 128Mi}` va `limits: {cpu: 500m, memory: 256Mi}`. Pod'ning QoS klassi qaysi va scheduler uni node'ga joylashtirishda qaysi qiymatlarni hisoblaydi?"
    options:
      - "Guaranteed; scheduler limit'larni (500m va 256Mi) hisoblaydi"
      - "Burstable; scheduler requests'ni (250m va 128Mi) hisoblaydi"
      - "Burstable; scheduler node'dagi haqiqiy CPU va xotira sarfini hisoblaydi"
      - "BestEffort; scheduler hech narsani hisoblamaydi"
    answer: 1
    explain: "Request va limit teng emas, shuning uchun Burstable. Scheduler faqat requests yig'indisini node'ning allocatable qiymatiga solishtiradi. Limits joylashtirishga ta'sir qilmaydi va haqiqiy sarf (usage) umuman ishlatilmaydi. Guaranteed uchun har resursda request limit'ga teng bo'lishi shart."
  - q: "Ikki konteyner: birinchisi 100m limitli CPU'ni to'liq yutadi, ikkinchisi 256Mi limitli xotirani oshib ketadi. Har birida nima bo'ladi?"
    options:
      - "Ikkalasi ham limit oshgani uchun darhol o'ldirilib, qayta ishga tushiriladi"
      - "CPU konteyneri OOMKilled bo'ladi, xotira konteyneri esa swap'ga o'tib sekinlashadi"
      - "CPU konteyneri sekinlashadi, xotira konteyneri OOMKilled bo'ladi"
      - "Ikkalasi ham sekinlashadi: kernel limit oshganda jarayonni to'xtatib turadi"
    answer: 2
    explain: "CPU siqiladigan (compressible) resurs: CFS quota tugagach jarayon keyingi period'gacha to'xtatiladi. Xotira siqilmaydigan resurs: ajratilgan xotirani qaytarib olib bo'lmaydi, shuning uchun cgroup limit oshganda kernel OOM killer jarayonni o'ldiradi va kubelet `OOMKilled`, exit kodi 137 ni qayd etadi. Real klasterda 100m limitli busy-loop konteynerida 50 period'ning 50 tasi throttled bo'ldi."
  - q: "Node'da 4 CPU allocatable, ikki pod 2 CPU dan request qilgan, lekin haqiqiy sarf 3% atrofida. Yangi pod `cpu: 500m` request qiladi va `Pending` bo'lib qoladi: `0/1 nodes are available: 1 Insufficient cpu`. Nega?"
    options:
      - "Scheduler sarfni emas, requests yig'indisini hisoblaydi: 4 CPU band"
      - "metrics-server ishlamayapti, shuning uchun scheduler real sarfni bilolmaydi"
      - "Pod'da CPU limit yo'q, scheduler limit'siz pod'ni joylashtira olmaydi"
      - "Node'ning bo'sh CPU'si Guaranteed klassidagi pod'lar uchun zaxiralangan"
    answer: 0
    explain: "Scheduler joylashtirishni requests asosida hal qiladi (NodeResourcesFit): node'dagi pod'lar requests yig'indisi plus yangi request allocatable'dan oshmasligi kerak. Sarf past bo'lishi muhim emas. Shu sababli oshirib yuborilgan requests klasterni bo'sh turgan, lekin 'to'lgan' qiladi. Metrics-server joylashtirishda ishtirok etmaydi, limit esa talab emas."
  - q: "Burstable pod'ning konteyneri `memory: 512Mi` request qilgan, node xotirasi 8Gi (8192Mi). Kubelet manbasidagi formula bo'yicha konteyner jarayonining `oom_score_adj` qiymati qancha?"
    options:
      - "-997"
      - "1000"
      - "62"
      - "938"
    answer: 3
    explain: "Burstable uchun `1000 - (1000 * memoryRequest) / memoryCapacity` butun bo'linma bilan: `1000 - 1000*512/8192 = 1000 - 62 = 938`. -997 Guaranteed uchun, 1000 BestEffort uchun, 62 esa faqat ayirma. Qiymat qancha yuqori bo'lsa, node xotirasi tugaganda kernel shu jarayonni shuncha oldin o'ldiradi: kam request qilib ko'p ishlatuvchi pod birinchi nishon."
  - q: "Konteyner 100m CPU limitli (CFS period 100 ms, quota 10 ms). Bitta thread'li so'rov 30 ms sof CPU vaqti talab qiladi. Period boshida boshlangan so'rov qariyb qancha vaqtda tugaydi?"
    options:
      - "30 ms: CPU limit uzoq muddatli o'rtacha sarfni cheklaydi"
      - "210 ms: 3 x 10 ms ishlaydi, orada 2 x 90 ms kutadi"
      - "300 ms: har 1 ms CPU uchun 10 ms real vaqt ketadi"
      - "100 ms: bitta period kutib, qolgan ishni bir yo'la bajaradi"
    answer: 1
    explain: "Quota tugagach konteyner period oxirigacha to'xtatiladi. 30 ms CPU uchun uchta 10 ms quota kerak: ikki period to'liq throttling (2 x 90 ms) plus 3 x 10 ms ishlash, jami 210 ms. Ya'ni limit o'rtacha sarfni emas, har period'ga tushadigan ruxsat etilgan CPU vaqtini cheklaydi va past o'rtacha sarfda ham so'rovlar uzayishi mumkin."
  - q: "Pod'da faqat limits berilgan: `limits: {cpu: 500m, memory: 256Mi}`, requests yo'q. Pod'ning QoS klassi va sababi qaysi?"
    options:
      - "BestEffort: requests yozilmagan, limits QoS klassiga ta'sir qilmaydi"
      - "Burstable: request ko'rsatilmagan, demak nol va limit'ga teng emas"
      - "Guaranteed: ko'rsatilmagan request qiymati limit qiymatiga default bo'ladi"
      - "QoS aniqlanmaydi: requests'siz limits berilgan pod'ni API rad etadi"
    answer: 2
    explain: "Defaulting bosqichida request ko'rsatilmagan, limit esa ko'rsatilgan resursda request limit qiymatiga o'rnatiladi. Natijada cpu va memory'ning request'i limit'ga teng va nolga teng emas: Guaranteed. Faqat bitta resurs (masalan faqat memory) ko'rsatilsa, ikkinchisi nol/nol bo'lib, pod Burstable bo'ladi."
task:
  title: "QoS klassi va oom_score_adj ni hisoblash"
  prompt: |
    `podQos(cts, capacityMi)` funksiyasini yozing. `cts` konteynerlar ro'yxati: har biri `{ cpuReq?, cpuLim?, memReq?, memLim? }` (CPU millicores, xotira MiB, ko'rsatilmagan maydon `undefined`). `capacityMi` node'ning xotirasi MiB'da. Natija: `{ qos, oomScoreAdj }`, bu yerda `oomScoreAdj` har konteyner uchun alohida son.

    - Request ko'rsatilmagan, limit ko'rsatilgan resursda request limit'ga teng deb olinadi (API defaulting).
    - Har resurs uchun: request va limit teng emas bo'lsa `Burstable`; teng va nol bo'lsa `BestEffort`; teng va nolga teng emas bo'lsa `Guaranteed`.
    - Konteyner klassi: ikkala resurs bir xil bo'lsa shu klass, aks holda `Burstable`. Pod klassi: hamma konteynerlarning klassi bir xil bo'lsa shu klass, aks holda `Burstable`.
    - `oomScoreAdj`: Guaranteed pod'da `-997`, BestEffort pod'da `1000`. Burstable'da har konteyner uchun `1000 - floor(1000 * memReq / capacityMi)`, bunda `memReq` yuqoridagi defaulting'dan keyingi qiymat. Natija 3 dan kam bo'lsa `3`, 1000 ga teng bo'lsa `999`.

    Starter limit bor bo'lsa hamma narsani Guaranteed hisoblaydi va Burstable uchun doimiy qiymat qaytaradi. Testlar bir va ikki konteynerli pod'larni, faqat limit berilgan holni va chegara qiymatlarini tekshiradi.
  lang: ts
  starter: |
    type Ct = { cpuReq?: number; cpuLim?: number; memReq?: number; memLim?: number };

    function podQos(cts: Ct[], capacityMi: number) {
      // TODO: har resurs uchun request va limit shaklini solishtiring; Burstable uchun oom_score_adj formulasi kerak
      const hasLimits = cts.every((c) => c.cpuLim && c.memLim);
      const hasAny = cts.some((c) => c.cpuReq || c.cpuLim || c.memReq || c.memLim);
      const qos = hasLimits ? "Guaranteed" : hasAny ? "Burstable" : "BestEffort";
      const oomScoreAdj = cts.map(() => (qos === "Guaranteed" ? -997 : qos === "BestEffort" ? 1000 : 500));
      return { qos, oomScoreAdj };
    }

    console.log(JSON.stringify(podQos([{ cpuReq: 500, cpuLim: 500, memReq: 256, memLim: 256 }], 16384)));
    console.log(JSON.stringify(podQos([{}], 16384)));
    console.log(JSON.stringify(podQos([{ cpuReq: 250, cpuLim: 500, memReq: 128, memLim: 256 }], 16384)));
  solution: |
    type Ct = { cpuReq?: number; cpuLim?: number; memReq?: number; memLim?: number };

    function podQos(cts: Ct[], capacityMi: number) {
      const shape = (req: number | undefined, lim: number | undefined) => {
        const r = req ?? lim ?? 0; // request ko'rsatilmasa limit'ga teng (API defaulting)
        const l = lim ?? 0;
        if (r !== l) return "Burstable";
        return r === 0 ? "BestEffort" : "Guaranteed";
      };
      const perContainer = cts.map((c) => {
        const cpu = shape(c.cpuReq, c.cpuLim);
        const mem = shape(c.memReq, c.memLim);
        return cpu === mem ? cpu : "Burstable";
      });
      const qos = perContainer.every((q) => q === perContainer[0]) ? perContainer[0] : "Burstable";
      const oomScoreAdj = cts.map((c) => {
        if (qos === "Guaranteed") return -997;
        if (qos === "BestEffort") return 1000;
        const memReq = c.memReq ?? c.memLim ?? 0;
        let adj = 1000 - Math.floor((1000 * memReq) / capacityMi);
        if (adj < 3) adj = 3;
        if (adj === 1000) adj = 999;
        return adj;
      });
      return { qos, oomScoreAdj };
    }

    console.log(JSON.stringify(podQos([{ cpuReq: 500, cpuLim: 500, memReq: 256, memLim: 256 }], 16384)));
    console.log(JSON.stringify(podQos([{}], 16384)));
    console.log(JSON.stringify(podQos([{ cpuReq: 250, cpuLim: 500, memReq: 128, memLim: 256 }], 16384)));
  solutionNotes: |
    - `ComputePodQOS` (manba: `pkg/apis/core/v1/helper/qos/qos.go`) har resursni `resourceQOS` bilan baholaydi: request va limit teng emas bo'lsa Burstable, ikkalasi nol bo'lsa BestEffort, teng va nolga teng emas bo'lsa Guaranteed. Bir resurs Guaranteed, boshqasi BestEffort bo'lsa (masalan faqat memory berilgan) natija Burstable bo'ladi.
    - Request'ning limit'ga defaulting qilinishi API server tomonida bo'ladi (`SetDefaults_Pod`), shuning uchun faqat limits yozilgan pod Guaranteed. Funksiya buni `req ?? lim` bilan takrorlaydi.
    - `oom_score_adj` formulasi `GetContainerOOMScoreAdjust` (`pkg/kubelet/qos/policy.go`) dan: Burstable uchun `1000 - 1000*memRequest/memoryCapacity` (butun bo'linma), pastki chegara `1000 + (-997) = 3`, BestEffort bilan to'qnashmaslik uchun 1000 ning o'rniga 999.
    - Burstable pod'ning request'siz konteyneri 999 oladi: BestEffort (1000) dan bir pog'ona past, lekin boshqa Burstable konteynerlarning ko'pchiligidan yuqori, ya'ni ular orasida birinchi nishonlardan biri.
  checklist:
    - "Request ko'rsatilmasa limit'ga default qilinadi"
    - "Har resurs uchun request va limit solishtiriladi, ikki resurs va ko'p konteyner birlashtiriladi"
    - "Guaranteed -997, BestEffort 1000 oladi"
    - "Burstable uchun oom_score_adj formulasi va 3 hamda 999 chegaralari qo'llanadi"
---

## Muammo

`ingest-api` pod'i har bir necha soatda qayta ishga tushadi. `kubectl get pods` da `RESTARTS` ustuni o'sib boradi, ilova loglarida esa xato yo'q: log shunchaki to'xtaydi. `kubectl describe pod` da `Last State: Terminated, Reason: OOMKilled, Exit Code: 137` ko'rinadi. Jamoa xotira limitini 256Mi dan 512Mi ga oshiradi, pod endi ikki baravar uzoq yashaydi, lekin baribir o'ladi. Xotira oqishi bor edi, limit esa uni faqat kechiktirdi.

Ikkinchi holat boshqacha. Dashboard'da CPU sarfi 30% atrofida, lekin ba'zi so'rovlar 2 soniya oladi va p99 kechikish tushuntirib bo'lmaydigan darajada yomon. Pod'ning limiti `500m`, ilova esa bir necha thread bilan ishlaydi. Uchinchi holat: yangi pod `Pending`, hodisalarda `Insufficient cpu`, ammo `kubectl top nodes` node'ning bor-yo'g'i 3% CPU ishlatayotganini aytadi.

Bu uch holat bitta mexanizmning uch tomoni: `requests` va `limits`. Birinchisi scheduler'ga va CPU taqsimotiga ta'sir qiladi, ikkinchisi kernel tomonidan majburlanadi, CPU va xotira esa bu chegaraga butunlay boshqacha javob beradi: CPU sekinlashadi, xotira o'ldiradi. Bu darsda requests va limits kernel'ga qanday yetib borishini (real cgroup fayllari), QoS klasslari va `oom_score_adj` ni, OOMKilled va throttling'ni hamda node-pressure eviction'ni ko'ramiz.

## Asosiy g'oya

### Requests va limits nima uchun

Har konteyner uchun ikki turdagi son beriladi:

- **`requests`**: konteyner kamida shuncha resurs kerakligini e'lon qiladi. Scheduler pod'ni faqat shu qiymatlar sig'adigan node'ga qo'yadi. Kubelet CPU request'ini kernel'ning CPU taqsimlash og'irligiga (shares) aylantiradi: band node'da pod'lar bir-biridan o'z request'lari nisbatida CPU oladi.
- **`limits`**: konteyner hech qachon shundan ko'p olmasligi kerak. Kubelet bu qiymatni cgroup'ga yozadi va kernel majburlaydi.

Qiymatlar ikki resursda: CPU (`500m` = yarim yadro, `1` = bitta yadro, `0.5` = 500m) va xotira (`256Mi` = 256 x 1024 x 1024 bayt). Birliklar tuzog'i: `128M` o'nli (128 000 000 bayt), `128Mi` ikkilik (134 217 728 bayt). Farq 5% atrofida, lekin limitda har bayt muhim.

### CPU siqiladi, xotira siqilmaydi

Eng muhim farq shu. CPU **compressible** resurs: konteyner ko'p CPU xohlasa, kernel uni vaqtincha to'xtatadi (throttling), jarayon esa tirik qoladi, faqat sekinlashadi. Xotira **incompressible**: konteyner xotirani olgan bo'lsa, uni "keyinroq qaytarish" mumkin emas, sahifalar real ma'lumot saqlaydi. Limit oshganda kernel qaytarib olish uchun faqat bitta yo'l bor: jarayonni o'ldirish (OOM killer, Linux kursining 48 va 96-darslari).

| | CPU | Xotira |
|---|---|---|
| Limit oshsa | throttling: sekinlashadi | OOMKilled: jarayon o'ladi (exit 137) |
| Siqiladimi | ha | yo'q |
| Request ta'siri | CPU og'irligi (shares) va joylashtirish | faqat joylashtirish va OOM ustuvorligi |
| Limit yo'q bo'lsa | node'dagi bo'sh CPU'ni oladi | node xotirasi tugaguncha o'sadi |

### Scheduler faqat requests'ni ko'radi

Pod uchun "samarali request" konteynerlar request'lari yig'indisi (init konteynerlar bilan maksimum olinadi), node uchun esa **allocatable** qiymat. Allocatable = sig'im (capacity) minus `kube-reserved` minus `system-reserved` minus hard eviction chegarasi. Scheduler pod'larning requests yig'indisini allocatable'ga solishtiradi (`NodeResourcesFit`, 57-dars). Haqiqiy sarf bu hisobda yo'q. Shu sababli oshirib yuborilgan request'lar node'ni "to'lgan" qilib, aslida bo'sh turgan CPU'ni ishlatib bo'lmaydigan holga keltiradi. Teskarisi ham xavfli: juda past request'lar node'ni haddan tashqari to'ldirib, xotira yetishmovchiligiga olib keladi.

## Chuqurroq: kernel'ga qanday yetib boradi

### Kubelet manbasidagi konvertatsiya

`pkg/kubelet/cm/helpers_linux.go` (v1.37.3) milli-yadroni kernel qiymatlariga aylantiradi:

- **CPU request -> shares**: `shares = milliCPU * 1024 / 1000`, kamida 2 (`MinShares`), ko'pi bilan 262144. `250m` -> 256, `500m` -> 512, request yo'q (0) -> 2.
- **CPU limit -> CFS quota**: `quota = milliCPU * period / 1000`, period default 100 000 mikrosoniya (100 ms). `500m` -> 50 000 mks har 100 ms'da. Kamida 1000 mks (1 ms), ya'ni `10m` dan past limitning ma'nosi yo'q. Limit yo'q bo'lsa quota `-1` (cgroup v1) yoki `max` (v2).
- **Memory limit -> memory limit cgroup'i**: bayt soniga aylantiriladi, limit yo'q bo'lsa cheksiz.

cgroup v2'da fayllar boshqacha: `cpu.weight` (shares'ning v2 ko'rinishi, runtime konvertatsiya qiladi), `cpu.max` (`quota period`), `memory.max`. Production'da v2 odatiy; Linux kursining 95-99 darslarida ularning to'liq tavsifi bor. Bu darsning real klasteri (k3s) hybrid cgroup bilan ishlaydi, ya'ni v1 fayllari ko'rinadi: `cpu.shares`, `cpu.cfs_quota_us`, `memory.limit_in_bytes`. Mazmuni bir xil.

Uchta pod yaratdik: `best` (resursi yo'q), `burst` (request `250m` va `128Mi`, limit `500m` va `256Mi`), `guar` (request va limit ikkalasi `500m` va `256Mi`). Har birining ichidan cgroup fayllarini va `PID 1` ning `oom_score_adj` ini o'qiymiz:

```bash
for p in best burst guar; do
  printf "%-6s %-11s " $p $(kubectl -n l56 get pod $p -o jsonpath='{.status.qosClass}')
  kubectl -n l56 exec $p -- sh -c 'cd /sys/fs/cgroup; echo "oom_score_adj=$(cat /proc/1/oom_score_adj) shares=$(cat cpu/cpu.shares) quota=$(cat cpu/cpu.cfs_quota_us) mem=$(cat memory/memory.limit_in_bytes)"'
done
```

```text
best   BestEffort  oom_score_adj=1000 shares=2 quota=-1 mem=9223372036854771712
burst  Burstable   oom_score_adj=993 shares=256 quota=50000 mem=268435456
guar   Guaranteed  oom_score_adj=0 shares=512 quota=50000 mem=268435456
```

Formulalar real qiymatlar bilan mos: 250m -> 256 shares, 500m -> 512, resursi yo'q pod 2 shares va quota `-1` (cheksiz). Xotira limiti `268435456` aynan 256Mi. `best` pod'ning `memory.limit_in_bytes` qiymati v1'dagi "cheksiz" belgisi (`2^63` ga yaqin son).

### QoS klasslari

Pod'ning QoS klassini kubelet emas, API server hisoblaydi (`pod.status.qosClass`, manba `pkg/apis/core/v1/helper/qos/qos.go`). Har resurs (cpu, memory) uchun har konteynerda request va limit solishtiriladi:

- **Guaranteed**: har konteynerda ikkala resurs uchun request va limit teng va nolga teng emas. (Faqat limit berilsa, API request'ni limit'ga default qiladi, shuning uchun bu ham Guaranteed.)
- **BestEffort**: hech bir konteynerda cpu va memory uchun request yoki limit yo'q.
- **Burstable**: qolgan hamma holat. Masalan, bitta konteyner Guaranteed shaklida, boshqasi bo'sh bo'lsa, yoki faqat memory'ga ega bo'lsa.

QoS klassi uch joyda hal qiluvchi:

1. **OOM ustuvorligi**: `oom_score_adj` (pastda).
2. **Eviction tartibi**: node resursi tugaganda kubelet qaysi pod'ni birinchi chiqarishi (pastda).
3. **cgroup ierarxiyasi**: real klasterda jarayonlarning yo'li `/kubepods/besteffort/pod...`, `/kubepods/burstable/pod...`, Guaranteed esa to'g'ridan-to'g'ri `/kubepods/pod...` ostida.

### oom_score_adj formulasi

Kernel node'da xotira tugasa jarayonlarni `oom_score` bo'yicha tartiblab, eng yuqorisini o'ldiradi. Jarayonning ball'i xotira sarfiga tayanadi va `oom_score_adj` (-1000 dan 1000 gacha) bilan siljitiladi. Kubelet bu qiymatni QoS orqali belgilaydi (`pkg/kubelet/qos/policy.go`):

- Guaranteed: `-997` (deyarli o'ldirilmaydi).
- BestEffort: `1000` (birinchi nishon).
- Burstable: `1000 - (1000 * memoryRequest) / memoryCapacity` (butun bo'linma), pastki chegara 3, 1000 chiqsa 999.

Mantiq: o'z request'ining kichik ulushini oladigan konteyner himoyalanmagan (qiymat 1000 ga yaqin), node xotirasining katta qismini request qilgan konteyner esa himoyalangan. Real klasterda `burst` (128Mi request, node 16 GB) 993 oldi: `1000 - 1000*134217728/16868511744 = 993`.

Real klasterda Guaranteed pod 0 oldi, -997 emas. Sabab: k3s'ning containerd konfiguratsiyasida `restrict_oom_score_adj = true`. Bu sozlama konteynerning `oom_score_adj` ini containerd'ning o'z qiymatidan pastga tushirishga yo'l qo'ymaydi, k3s esa o'zi 0 qiymat bilan ishlaydi. Standart containerd o'rnatmasida (daemon odatda -999 bilan) Guaranteed pod -997 oladi. Real klaster har doim hujjat bo'yicha ishlamaydi: bu kabi farqlarni o'z klasteringizda `cat /proc/<pid>/oom_score_adj` bilan tekshiring.

### OOMKilled qanday ko'rinadi

Konteyner cgroup limitidan oshganda kernel shu cgroup ichida OOM killer'ni ishga tushiradi, jarayon SIGKILL oladi (exit 137 = 128 + 9). Kubelet buni konteyner holatida `reason: OOMKilled` deb yozadi, restart siyosatiga ko'ra (default `Always`) qayta ishga tushiradi va qayta-qayta o'lganda `CrashLoopBackOff` (50-dars) paydo bo'ladi. Muhim detallar:

- OOMKilled Kubernetes hodisasi (Event) emas, u faqat konteyner holatida. Real klasterda `kubectl get events` OOM haqida hech narsa ko'rsatmadi.
- SIGKILL jarayonga signal handler imkonini bermaydi: loglar to'satdan to'xtaydi, graceful shutdown yo'q (55-dars).
- Node darajasidagi OOM'da ham (node xotirasi tugab, kernel `oom_score_adj` bo'yicha jarayon tanlaganda) konteyner ko'pincha shu `OOMKilled` sababi bilan ko'rinadi. Ikkalasini ajratish uchun pod'ning o'z limitiga yaqinligini (`container_memory_working_set_bytes`) va node'ning xotira holatini solishtiring.
- Node.js'da limit 256Mi bo'lsa ham V8 heap'i o'z hisobida ishlaydi: `Buffer`, native modullar va stack heap'dan tashqarida (Linux kursining 50-darsi). Heap OOM xatosi chiqmasdan, kernel jarayonni o'ldirishi mumkin.

Real tajriba: `node:22-alpine` konteyneri har 200 ms da 8 MiB `Buffer` ajratadi, limit 64Mi, `restartPolicy: Never`:

```bash
kubectl -n l56 get pod leak
kubectl -n l56 logs leak | tail -2
kubectl -n l56 describe pod leak | sed -n '/State:/,/Ready:/p'
kubectl -n l56 get events 2>&1 | grep -i -c oom
```

```text
NAME   READY   STATUS      RESTARTS   AGE
leak   0/1     OOMKilled   0          2m38s
heap tashqarisida 40 MiB
heap tashqarisida 48 MiB
    State:          Terminated
      Reason:       OOMKilled
      Exit Code:    137
      Started:      Wed, 16 Dec 2026 04:09:01 +0000
      Finished:     Wed, 16 Dec 2026 04:09:02 +0000
    Ready:          False
0
```

Jarayon 64Mi limitiga yetib 56 MiB dan keyin (Node.js'ning o'z bazaviy sarfi ham qo'shilgan) 1 soniyada o'ldirildi. Log'ning oxirgi qatori 48 MiB: keyingi chiqarish bo'lmadi. `OOMKilled` faqat konteyner holatida ko'rinadi, `Events` da hech narsa yo'q (so'nggi son 0).

### CPU throttling: CFS bandwidth

CPU limit "shuncha yadro" emas, "har 100 ms period'da shuncha millisekund CPU vaqti" degani. `100m` limit: har 100 ms'ning faqat 10 ms'ida konteynerning jarayonlari ishlashi mumkin, qolgan 90 ms ular to'xtatiladi. Bu kvota **barcha thread'lar uchun umumiy**: to'rt thread parallel ishlasa, kvotani 2,5 ms da yeb bo'ladi va konteyner period'ning qolgan 97,5 ms'ida turib qoladi, garchi o'rtacha sarf kichik bo'lsa ham. Shuning uchun CPU grafigi 30% ko'rsatganda ham p99 kechikish yomon bo'lishi mumkin: o'rtacha sarf throttling'ni ko'rsatmaydi. Linux kursining 35-darsi buni batafsil ochadi.

Bitta thread'li so'rovning vaqti: C millisekund CPU kerak, quota q ms. So'rov `ceil(C/q)` ta quota'ni ishlatadi va har to'liq quota'dan keyin `100 - q` ms kutadi: `C + (ceil(C/q) - 1) * (100 - q)`. 30 ms CPU va 10 ms quota bo'lsa, `30 + 2 * 90 = 210` ms. Limitsiz bu so'rov 30 ms oladi.

Real klasterda `spin` pod'i (`while true; do :; done`, limit `100m`) ning `cpu.stat` ini 5 soniya oraliq bilan o'qiymiz:

```bash
kubectl -n l56 exec spin -- sh -c 'a=$(grep -E "^nr_(periods|throttled)" /sys/fs/cgroup/cpu/cpu.stat | tr "\n" " "); sleep 5; b=$(grep -E "^nr_(periods|throttled)" /sys/fs/cgroup/cpu/cpu.stat | tr "\n" " "); echo "t=0 $a"; echo "t=5 $b"'
```

```text
t=0 nr_periods 1340 nr_throttled 1325 
t=5 nr_periods 1390 nr_throttled 1375 
```

5 soniyada 50 ta period (har 100 ms), shundan 50 tasi throttled: har period'da konteyner quota'sini yeb bo'ldi va kutdi. Bu 100m limitida CPU'ga to'la talabning tabiiy natijasi. `kubectl top` esa shu pod uchun `101m` ko'rsatdi: sarf limitga yopishgan. Throttling'ni production'da `container_cpu_cfs_throttled_periods_total` va `container_cpu_cfs_periods_total` metrikalarining nisbati bilan kuzatadilar (cAdvisor).

### Node-pressure eviction va allocatable

Limit pod'ni o'zidan himoya qiladi. Node'ni **hamma** pod'lardan himoya qilish kubelet'ning vazifasi: **node-pressure eviction**. Kubelet signallarni (`memory.available`, `nodefs.available`, `imagefs.available`, `pid.available`) kuzatadi. Chegara buzilsa, node `MemoryPressure` kabi condition oladi va kubelet pod'larni chiqara boshlaydi. Default hard chegaralari (hujjat): `memory.available<100Mi`, `nodefs.available<10%`, `imagefs.available<15%`, `nodefs.inodesFree<5%`, `imagefs.inodesFree<5%`. Hard chegarada kubelet pod'larni grace period'siz o'chiradi, soft chegarada esa sozlangan grace period bilan.

Eviction tartibi: avval sarfi request'idan oshgan BestEffort va Burstable pod'lar (Priority bo'yicha, keyin oshish miqdori bo'yicha), oxirida Guaranteed va request'idan kam ishlatayotgan Burstable pod'lar. Shu tufayli request qilmaslik "hech kimga xalaqit bermaydi" degani emas: BestEffort birinchi nishon.

Evict qilingan pod `Failed` bo'ladi (`reason: Evicted`), controller (ReplicaSet) uning o'rniga boshqasini yaratadi. Bu OOMKilled'dan farqli: OOMKilled konteynerni qayta ishga tushiradi (pod o'sha node'da qoladi), eviction esa pod'ni butunlay o'chiradi.

Muhim real farq: hujjat bo'yicha, agar `evictionHard` dan **birorta** parametr o'zgartirilsa, qolganlari 0 ga tushadi (default'lar meros bo'lmaydi). k3s'ning kubelet'iga faqat disk chegaralari berilgan va real klasterda shuni ko'ramiz:

```bash
kubectl get --raw /api/v1/nodes/vm/proxy/configz | jq -c '.kubeletconfig | {cgroupDriver, cpuCFSQuota, cpuCFSQuotaPeriod, evictionHard}'
kubectl get node vm -o jsonpath='{.status.allocatable}{"\n"}'
```

```text
{"cgroupDriver":"cgroupfs","cpuCFSQuota":true,"cpuCFSQuotaPeriod":"100ms","evictionHard":{"imagefs.available":"5%","nodefs.available":"5%"}}
{"cpu":"4","ephemeral-storage":"257025515114","hugepages-1Gi":"0","hugepages-2Mi":"0","memory":"16473156Ki","pods":"110"}
```

Bu klasterda `memory.available` chegarasi yo'q: xotira tugasa kubelet pod chiqarmaydi, kernel OOM killer ishlaydi. Allocatable ham sig'imga teng: `kube-reserved` va `system-reserved` berilmagan. Kubeadm yoki bulut klasterlarida ko'pincha boshqacha. Node'ingizning `kubectl get --raw .../configz` ni ko'rib, o'z chegaralaringizni bilib oling.

## Misol: laboratoriya va real klaster

Birinchi blok scheduler'ning requests bilan ishlashini ko'rsatadi. 2 CPU va 4Gi li node'da to'rtta pod: Guaranteed `g` (500m), Burstable `b` (500m request, faqat xotira limiti), BestEffort `be` va `big` (1500m request, limitsiz). Jami request 2500m 2000m'dan ko'p, shuning uchun pod'lardan biri `Pending`. Haqiqiy CPU sarfi esa juda past.

```ops run
const { Cluster } = ops.k8s;
const P = (name: string, res: string) => `apiVersion: v1
kind: Pod
metadata: { name: ${name} }
spec:
  containers:
  - name: app
    image: api:v1
${res}`;
const c = new Cluster({ seed: 1, nodes: [{ name: "n1", cpu: 2, memory: "4Gi" }] });
c.app("api:v1", { startup: 1 });
const specs: [string, string][] = [
  ["g", "    resources: { requests: { cpu: 500m, memory: 512Mi }, limits: { cpu: 500m, memory: 512Mi } }"],
  ["b", "    resources: { requests: { cpu: 500m, memory: 256Mi }, limits: { memory: 1Gi } }"],
  ["be", ""],
  ["big", "    resources: { requests: { cpu: 1500m, memory: 256Mi } }"],
];
for (const [n, r] of specs) c.apply(P(n, r));
c.run(15);
ops.table(c.pods().map((p: any) => ({ pod: p.name, qos: p.qos, status: p.status, node: p.node ?? "-" })));
console.log(c.events({ reason: "FailedScheduling" })[0].message);
const desc = c.kubectl("describe node n1", { quiet: true }).split("\n");
console.log(desc.filter((l: string) => /^\s+(cpu|memory)\s+\d/.test(l)).join("\n"));
console.log(c.top("nodes", { quiet: true }));
```

```text
 pod | qos        | status  | node
-----+------------+---------+------
 b   | Burstable  | Running | n1
 be  | BestEffort | Running | n1
 big | Burstable  | Running | n1
 g   | Guaranteed | Pending | -
0/1 nodes are available: 1 Insufficient cpu. preemption: 0/1 nodes are available: 1 No preemption victims found for incoming pod.
  cpu        2 (100%)      0 (0%)
  memory     512Mi (12%)   1Gi (25%)
NAME   CPU(cores)   CPU(%)   MEMORY(bytes)   MEMORY(%)
n1     50m          2%       600Mi           14%
```

QoS klasslari spec'dan o'qilgan: `g` Guaranteed (request va limit teng), `b` va `big` Burstable, `be` BestEffort. Pending pod'ning sababi `Insufficient cpu`: node'ning 2 CPU'sini `b` (500m) va `big` (1500m) bandlagan, `g` ning 500m sig'madi. "Allocated resources" qatorida CPU request'lari 100%, `kubectl top nodes` esa haqiqiy sarfni atigi 2% ko'rsatadi. Joylashtirish requests'ga qaraydi, usage esa hisoblanmaydi. Qaysi pod Pending bo'lishi yaratilish tartibi va scheduler navbatiga bog'liq, muhimi yig'indi.

Ikkinchi blok xotira oqishini limit bilan o'lchaydi: `ingest-api` xotirasi `50 + 10 * t` MiB (har soniyada 10 MiB o'sadi). Limitlar 256Mi, 512Mi va 1Gi. Har birida birinchi OOMKilled vaqti va 300 soniyadagi restartlar soni:

```ops run
const { Cluster } = ops.k8s;
const DEP = (limit: string) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest }
spec:
  replicas: 1
  selector: { matchLabels: { app: ingest } }
  template:
    metadata: { labels: { app: ingest } }
    spec:
      containers:
      - name: ingest
        image: ingest:v1
        resources: { requests: { memory: 128Mi }, limits: { memory: ${limit} } }`;
function leak(limit: string) {
  const c = new Cluster({ seed: 2 });
  c.app("ingest:v1", { startup: 2, memory: (t: number) => 50 + t * 10 });
  c.apply(DEP(limit));
  let first = -1;
  for (let i = 0; i < 300; i++) { c.run(1); if (first < 0 && c.pods()[0].restarts > 0) first = c.now; }
  const p = c.pods()[0];
  return { c, row: { "memory limit": limit, "birinchi OOMKilled, s": first, "restart (300 s)": p.restarts, holat: p.status } };
}
const a = leak("256Mi"), b = leak("512Mi"), d = leak("1Gi");
ops.table([a.row, b.row, d.row]);
console.log(a.c.kubectl("get pods", { quiet: true }));
console.log(a.c.kubectl("describe pod", { quiet: true }).split("\n").filter((l: string) => /Last State|Reason|Exit Code|Restart Count/.test(l)).slice(0, 5).join("\n"));
```

```text
 memory limit | birinchi OOMKilled, s | restart (300 s) | holat
--------------+-----------------------+-----------------+-----------
 256Mi        | 28                    | 5               | OOMKilled
 512Mi        | 54                    | 4               | Running
 1Gi          | 105                   | 2               | Running
NAME                      READY   STATUS      RESTARTS       AGE
ingest-84dbd8fc57-rc6qj   0/1     OOMKilled   5 (119s ago)   5m
      Reason:       OOMKilled
      Exit Code:    137
    Last State:     Terminated
      Reason:       OOMKilled
      Exit Code:    137
```

Limitni oshirish OOM'ni yo'q qilmadi, faqat kechiktirdi: 256Mi'da pod birinchi marta 28 soniyada o'ldi, 512Mi'da 54 soniyada, 1Gi'da 105 soniyada. Vaqt `(limit - 50) / 10` soniyaga plus ishga tushish vaqtiga (modelda 8 soniya atrofida) yaqin, ya'ni oqish tezligiga to'g'ri proportsional. Oqish bo'lsa, to'g'ri yechim kodni tuzatish (heap snapshot, 50-dars), limitni emas. Restartlar orasidagi vaqt CrashLoopBackOff tufayli ham o'sadi (10 s, 20 s, ...), shuning uchun 256Mi'da 300 soniyada 5 ta restart: pod har safar bir xil sababga yana ishga tushadi. Ikkinchi chiqish: `describe pod` da `Reason: OOMKilled`, `Exit Code: 137`, ya'ni jadvaldagi `OOMKilled` holati kubectl'dagi holat bilan bir xil. Vaqtlar modelniki, real klasterda image pull va ishga tushish boshqacha bo'ladi.

Uchinchi blok CPU limitning kechikishga ta'sirini ko'rsatadi. Ilova har so'rovga `2m` CPU sarflaydi va `5m` bazaviy sarf bilan ishlaydi: sekundiga 60 so'rovda talab `5 + 2 * 60 = 125m`. Limit talabdan past, unga yaqin yoki ancha yuqori bo'lgan variantlar:

```ops run
const { Cluster } = ops.k8s;
const DEP = (res: string) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: api }
spec:
  replicas: 1
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
      - name: api
        image: api:v1
        ports: [{ containerPort: 8080 }]
        readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 1 }
${res}`;
const SVC = `apiVersion: v1
kind: Service
metadata: { name: api }
spec: { selector: { app: api }, ports: [{ port: 80, targetPort: 8080 }] }`;
const L = (m: string) => `        resources: { requests: { cpu: 100m }, limits: { cpu: ${m} } }`;
const rows: any[] = [];
for (const [label, res] of [["limit yo'q", ""], ["limit 1000m", L("1000m")], ["limit 250m", L("250m")], ["limit 170m", L("170m")], ["limit 100m", L("100m")]] as [string, string][]) {
  const c = new Cluster({ seed: 4 });
  c.app("api:v1", { startup: 1, cpuPerRps: 2, cpuBase: 5, latency: 0.02 });
  c.apply(DEP(res)); c.apply(SVC);
  c.run(10);
  c.traffic({ service: "api", rps: 60 });
  c.run(60);
  const r = c.metrics.traffic.filter((x) => x.t > c.now - 20);
  const avg = (k: string) => r.reduce((a, x: any) => a + x[k], 0) / r.length;
  const s = c.metrics.samples.filter((x) => x.t > c.now - 20);
  rows.push({
    variant: label,
    "p50, ms": Math.round(avg("p50") * 1000),
    "p99, ms": Math.round(avg("p99") * 1000),
    "xato %": Math.round((avg("errors") / 60) * 1000) / 10,
    throttled: s.length ? Math.round((s.reduce((a, x) => a + x.throttled, 0) / s.length) * 100) / 100 : "-",
  });
}
ops.table(rows);
```

```text
 variant     | p50, ms | p99, ms | xato % | throttled
-------------+---------+---------+--------+-----------
 limit yo'q  | 14      | 95      | 0      | 0
 limit 1000m | 16      | 105     | 0      | 0
 limit 250m  | 27      | 181     | 0      | 0
 limit 170m  | 51      | 338     | 0      | 0
 limit 100m  | 649     | 1353    | 87.4   | 0.13
```

Limit talab (125m) dan yuqori bo'lgan hamma variantda throttled nol, lekin p50 va p99 limit pasaygan sari oshadi: 250m'da p99 deyarli ikki baravar, 170m'da 3,5 baravar ko'p. Sabab navbat nazariyasi: xizmat tezligi `(limit - bazaviy) / so'rov narxi`, yuklama esa shu tezlikka yaqinlashgani sari kutish vaqti keskin o'sadi. 100m'da talab limitdan oshadi: throttled noldan katta, p50 0,65 soniya, p99 1,35 soniya va so'rovlarning 87% i timeout bilan tugaydi. Model o'rtacha sarf bo'yicha ishlaydi (M/M/1). Real CFS'da period ichidagi to'planish tufayli throttling o'rtacha sarf limitdan ancha past bo'lganda ham yuzaga chiqadi (yuqoridagi 210 ms hisobi), shuning uchun p99 real klasterda modeldan yomonroq bo'lishi mumkin.

### Mashq: QoS klassi va oom_score_adj

Mashqda API serverning QoS hisobi va kubelet'ning `oom_score_adj` formulasi funksiyaga aylantiriladi. Starter limit bor bo'lsa hamma pod'ni Guaranteed deb hisoblaydi.

```ops run
type Ct = { cpuReq?: number; cpuLim?: number; memReq?: number; memLim?: number };

function podQos(cts: Ct[], capacityMi: number) {
  // TODO: har resurs uchun request va limit shaklini solishtiring; Burstable uchun oom_score_adj formulasi kerak
  const hasLimits = cts.every((c) => c.cpuLim && c.memLim);
  const hasAny = cts.some((c) => c.cpuReq || c.cpuLim || c.memReq || c.memLim);
  const qos = hasLimits ? "Guaranteed" : hasAny ? "Burstable" : "BestEffort";
  const oomScoreAdj = cts.map(() => (qos === "Guaranteed" ? -997 : qos === "BestEffort" ? 1000 : 500));
  return { qos, oomScoreAdj };
}

console.log(JSON.stringify(podQos([{ cpuReq: 500, cpuLim: 500, memReq: 256, memLim: 256 }], 16384)));
console.log(JSON.stringify(podQos([{}], 16384)));
console.log(JSON.stringify(podQos([{ cpuReq: 250, cpuLim: 500, memReq: 128, memLim: 256 }], 16384)));
```

```ops test
const same2 = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("request va limit teng: Guaranteed, -997", () => same2(podQos([{ cpuReq: 500, cpuLim: 500, memReq: 256, memLim: 256 }], 16384), { qos: "Guaranteed", oomScoreAdj: [-997] }));
check("faqat limit berilgan: request limit'ga default, Guaranteed", () => same2(podQos([{ cpuLim: 500, memLim: 256 }], 16384), { qos: "Guaranteed", oomScoreAdj: [-997] }));
check("resursi yo'q ikki konteyner: BestEffort, 1000", () => same2(podQos([{}, {}], 16384), { qos: "BestEffort", oomScoreAdj: [1000, 1000] }));
check("request limitdan kichik: Burstable, 1000 - 7 = 993", () => same2(podQos([{ cpuReq: 250, cpuLim: 500, memReq: 128, memLim: 256 }], 16384), { qos: "Burstable", oomScoreAdj: [993] }));
check("Guaranteed va bo'sh konteyner aralashsa Burstable: [985, 999]", () => same2(podQos([{ cpuReq: 500, cpuLim: 500, memReq: 256, memLim: 256 }, {}], 16384), { qos: "Burstable", oomScoreAdj: [985, 999] }));
check("faqat memory berilsa Burstable; chegaralar 3 va 999", () => same2(podQos([{ memReq: 512, memLim: 512 }], 16384), { qos: "Burstable", oomScoreAdj: [969] }) && same2(podQos([{ cpuReq: 100, memReq: 16384, memLim: 20000 }], 16384), { qos: "Burstable", oomScoreAdj: [3] }) && same2(podQos([{ cpuReq: 100 }], 16384), { qos: "Burstable", oomScoreAdj: [999] }));
```

## Qachon qo'llamaslik kerak

- **CPU limit qo'ymaslik ham to'g'ri qaror bo'lishi mumkin.** Latency'ga sezgir servislarda limit throttling tufayli p99'ni yomonlashtiradi, request esa CPU og'irligi orqali adolatli taqsimotni baribir beradi. Ko'p jamoalar CPU uchun request qo'yadi va limit qo'ymaydi, xotira uchun esa ikkalasini qo'yadi. Kamchilik: shovqinli qo'shni node'ning bo'sh CPU'sini yeb qo'yishi mumkin va pod'ning kechikishi node yukiga bog'liq bo'ladi. Qaror o'lchovga asoslansin.
- **Xotira limitini request'dan ancha yuqori qilmang.** Request pod'ni "kichik" ko'rsatib joylashtirishga, limit esa katta o'sishga ruxsat beradi. Node'ning ko'p pod'lari bir vaqtda o'ssa, node xotirasi tugaydi va kernel (yoki kubelet eviction) o'ldiradi. Xotira uchun request = limit (Guaranteed yoki shunga yaqin) eng bashorat qilinadigan variant.
- **Limit oqishning davosi emas.** Laboratoriya ko'rsatganidek, limitni oshirish OOM'ni kechiktiradi. Oqishni heap snapshot va xotira grafigi bilan toping, limitni esa haqiqiy ish yukiga qo'ying.
- **BestEffort faqat tashlab ketsa bo'ladigan ishlar uchun.** Bu pod'larga hech narsa kafolatlanmaydi: node tor bo'lsa birinchi eviction va birinchi OOM nishoni. Production servislarga request qo'ying.
- **Requests'ni "ehtiyot shart" bilan oshirmang.** Scheduler faqat requests'ni ko'radi: kattalashtirilgan request'lar node'ni "to'lgan" qiladi (`Insufficient cpu`), bu esa keraksiz node va xarajat degani. Request'larni haqiqiy sarfning yuqori foizilariga qarab, p95 atrofida tanlang.
- **Limit konteyner ichidagi muhitni aytmaydi.** Runtime'larning default hisoblari (worker'lar soni, heap hajmi) limitga mos chiqmasligi mumkin: masalan, Node.js'da `os.cpus().length` node'ning hamma CPU'sini ko'rsatadi, default heap chegarasi esa kichik limitda undan baland qoladi (Linux kursi, 50-dars). Limit'ni ularga alohida bering (`--max-old-space-size`, thread pool o'lchami), aks holda ular limitdan oshib ketadi.

## Production'da

- Har servisga memory request va limit, hamda CPU request qo'ying. Dastlabki qiymatlarni ish yukida o'lchab tanlang: `kubectl top pod --containers`, Prometheus'da `container_memory_working_set_bytes` (OOM'ga yaqinlik shu metrika bo'yicha) va `container_cpu_usage_seconds_total`. Qiymatlarni vaqti-vaqti bilan qayta ko'rib chiqing (VPA tavsiya rejimi buni avtomatlashtiradi, 72-dars).
- OOMKilled'ni kuzating: `kubectl get pod -o jsonpath='{.status.containerStatuses[*].lastState.terminated.reason}'` va kube-state-metrics'dagi `kube_pod_container_status_last_terminated_reason` (Prometheus moduli, 95-dars va undan keyin). Sababi xotira bo'lsa, ilovaning heap va native xotirasini ajrating (50-dars).
- Throttling uchun `container_cpu_cfs_throttled_periods_total / container_cpu_cfs_periods_total` ni alert qiling. Bir necha foizdan yuqori bo'lib turgan throttling va p99 o'sishi limit'ni oshirish yoki olib tashlash belgisi. Ko'p thread'li ilovada limit CPU'ning 1-2 yadrosidan past bo'lsa, ayniqsa ehtiyot bo'ling.
- Scheduler'dagi `Insufficient cpu` / `Insufficient memory` hodisalarida `kubectl describe node` dagi "Allocated resources" ni qarang: request yig'indisi allocatable'ga yaqinmi. Haqiqiy sarf (`kubectl top nodes`) pastligi muammo emas, request'larni haddan tashqari katta qo'yganingiz belgisi.
- Node'ning `kube-reserved`, `system-reserved` va `evictionHard` qiymatlarini belgilang: aks holda kubelet va tizim jarayonlari pod'lar bilan resurs talashadi. O'zgartirsangiz, hujjatdagi qoida bo'yicha `evictionHard` ning hamma kerakli chegaralarini yozing, aks holda yozilmaganlari nolga tushadi (k3s'da `memory.available` yo'q holati shundan).
- Kritik servislarni Guaranteed qiling (yoki memory'da request = limit), `PriorityClass` bilan ustuvorlik bering, ommaviy va fon ishlarini BestEffort yoki past Burstable qoldiring: node tor bo'lganda avval ular ketadi.
- Kvota va default'lar: namespace darajasida `LimitRange` (default request/limit) va `ResourceQuota` (jami chegara) jamoalar bir-birining resursini yemasligi uchun kerak. Bilib qo'ying: namespace'da `LimitRange` bo'lsa, request/limit yozmagan pod'ga default beriladi va QoS klassi o'zgaradi.

## Xulosa

- `requests` scheduler'ga va CPU og'irligiga (cpu.shares) xizmat qiladi, `limits` kernel tomonidan majburlanadi. Real klasterda 250m -> 256 shares, 500m limit -> quota 50 000 mks per 100 ms, 256Mi limit -> 268 435 456 bayt; resursi yo'q pod 2 shares oladi.
- CPU siqiladi: limit oshsa CFS throttling sekinlashtiradi, jarayon yashaydi. Xotira siqilmaydi: limit oshsa kernel jarayonni o'ldiradi va konteyner `OOMKilled`, exit 137 holatida qoladi (Event'da emas, konteyner holatida).
- Scheduler faqat requests yig'indisini node allocatable'iga solishtiradi. Haqiqiy sarf past bo'lsa ham `Insufficient cpu` bo'lishi mumkin: bu requests'ning ortiqchaligi belgisi.
- QoS klassi request va limit shaklidan hisoblanadi: Guaranteed (har resursda teng, nol emas), BestEffort (hech narsa yo'q), Burstable (qolgani). Faqat limit yozilgan pod Guaranteed, chunki request limit'ga default qilinadi. Klass `oom_score_adj` (-997, 1000, yoki `1000 - 1000*req/capacity`), eviction tartibi va cgroup daraxtini belgilaydi.
- Limit o'rtacha sarfni emas, har CFS period'dagi CPU vaqtini cheklaydi: 100m limitda 30 ms CPU talab qiladigan so'rov 210 ms oladi, ko'p thread'li ilovada esa past o'rtacha sarfda ham throttling bo'ladi. `nr_throttled` va `container_cpu_cfs_throttled_periods_total` ni kuzating.
- Node-pressure eviction node'ni himoya qiladi: BestEffort va request'idan oshgan Burstable pod'lar birinchi chiqariladi. `evictionHard` qisman o'zgartirilsa, qolgan default'lar nolga tushadi: k3s'da `memory.available` chegarasi yo'q va real klasterda OOM'ni kernel hal qiladi.
