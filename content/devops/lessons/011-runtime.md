---
n: 11
slug: runtime
title: "Container runtime'lar: containerd, runc, shim va CRI"
summary: "`docker run` bitta dastur emas, to'rt-besh jarayondan iborat zanjir: Docker CLI, dockerd, containerd, containerd-shim va runc. Dars bu zanjirni real jarayonlar daraxti, `ctr` va `runc` buyruqlari bilan ochadi: yuqori darajali runtime (containerd) image, snapshot va hayot siklini boshqaradi, quyi darajali (runc) OCI `config.json` bo'yicha namespace va cgroup yaratadi, shim esa konteyner jarayonining ota jarayoni bo'lib containerd'dan mustaqil yashaydi. Kubernetes bilan bog'lanish CRI orqali, k3s'dagi containerd sozlamasi real chiqarib ko'rsatiladi. runc'ni qo'lda boshqarib `created`, `running`, `stopped` holatlari va xato xabarlari ko'riladi. Laboratoriyada image'dan `config.json` yasaladi, mashqda runc holat mashinasi yoziladi."
duration: 65
sources:
  - id: containerd
    note: "containerd arxitekturasi: content store, snapshotter, task, shim v2, namespace'lar, CRI plugin va konfiguratsiya"
  - id: runc
    note: "runc: OCI bundle bilan create/start/kill/delete, --root, konteyner holatlari"
  - id: oci-runtime-spec
    note: "Runtime spec: lifecycle operatsiyalari (create, start, kill, delete) va holatlar (creating, created, running, stopped)"
  - id: k8s-cri
    note: "CRI: kubelet va runtime orasidagi gRPC API (RuntimeService, ImageService), container runtime endpoint"
quiz:
  - q: "Node'da `ps` konteyner jarayonining ota jarayoni (PPID) `containerd-shim`, shim'ning o'zining PPID'i esa 1 ekanini ko'rsatdi. containerd'ni yangilash uchun qayta ishga tushirsangiz konteynerlar nima bo'ladi?"
    options:
      - "Ishlashda davom etadi: ularni shim ushlab turadi, containerd qayta ulanadi"
      - "Hammasi to'xtaydi: containerd ularning ota jarayoni bo'lib, o'zi bilan o'ldiradi"
      - "Shim ularni qayta ishga tushiradi, shunda yoziladigan qatlamdagi ma'lumot yo'qoladi"
      - "Kubernetes pod'lari tirik qoladi, Docker konteynerlari esa containerd bilan birga o'ladi"
    answer: 0
    explain: "Shim daemon'ga aylantirilgan va PID 1 ostiga o'tgan, konteyner jarayoni uning farzandi. containerd o'chib yonsa ham shim va konteyner tirik qoladi, ularning stdio'si va chiqish holati shim'da. Dockerd'ni qayta ishga tushirish esa alohida masala: `live-restore` o'chiq bo'lsa Docker konteynerlarni to'xtatadi."
  - q: "`kubectl get node -o wide` ustunida `CONTAINER-RUNTIME` qiymati `containerd://2.3.7-k3s1`. Dasturchi node'ga kirib `docker ps` yozdi: bo'sh yoki 'command not found'. Bu muammomi?"
    options:
      - "Ha: node'da Docker daemon ishlashi shart, usiz pod'lardagi konteynerlar tirik qolmaydi"
      - "Ha: Docker bo'lmagani uchun containerd Docker formatidagi image'larni torta olmaydi"
      - "Yo'q: kubelet containerd bilan CRI orqali gaplashadi, `crictl ps` ishlating"
      - "Yo'q: `docker ps` containerd konteynerlarini `sudo` bilan ishga tushirilsa ko'rsatadi"
    answer: 2
    explain: "Kubernetes runtime bilan CRI (gRPC) orqali gaplashadi. Docker o'zi containerd ustiga qurilgan, lekin kubelet uni oraliq qatlam sifatida ishlatmaydi. Node'dagi konteynerlar containerd'ning `k8s.io` namespace'ida, Docker esa `moby` namespace'ini ko'radi: ular bir-birining konteynerlarini ko'rmaydi."
  - q: "`runc` bilan konteyner `create` qilindi, `ps` jarayon nomini `runc:[2:INIT]` ko'rsatdi. Keyin `start` qilindi va nom `sleep`ga o'zgardi, PID bir xil. Bu nimani anglatadi?"
    options:
      - "`start` yangi `sleep` jarayonini yaratib, unga o'chirilgan init'ning PID raqamini bergan"
      - "`runc` kutish holatida dasturni emulyatsiya qiladi, `start` esa emulyatsiyani o'chiradi"
      - "`create` va `start` ikki konteyner yaratadi va ular bitta PID'ni navbat bilan ishlatadi"
      - "`create` muhitni tayyorlaydi, `start` init jarayonini buyruqqa `exec` qiladi"
    answer: 3
    explain: "OCI lifecycle ikki bosqichga bo'lingan: `create` hamma izolyatsiyani yaratadi, lekin foydalanuvchi dasturini ishga tushirmaydi (`created`), `start` shu jarayonni `exec` bilan kerakli buyruqqa aylantiradi (`running`). Bu ajratish runtime'larga `create`dan keyin, `start`dan oldin tarmoq va hook'lar sozlash imkonini beradi (Kubernetes CNI aynan shunday ishlaydi)."
  - q: "`runc delete` ishlab turgan konteyner uchun `cannot delete container ... that is not stopped: running` xatosini berdi. Qanday to'g'ri harakat qilinadi?"
    options:
      - "`runc delete` buyrug'ini jarayon o'zi tugaguncha qayta-qayta urinib ko'rish"
      - "Avval `runc kill` bilan to'xtatib, keyin `delete` (yoki `delete -f`)"
      - "Konteynerning bundle katalogini qo'lda o'chirib, `runc` holatni o'zi tozalashini kutish"
      - "Avval `runc pause` bilan muzlatib, holat `paused` bo'lgach oddiy `delete` berish"
    answer: 1
    explain: "OCI qoidasi: o'chirish faqat to'xtatilgan (yoki hali ishga tushmagan) konteynerga ruxsat. `kill` signal yuboradi, jarayon tugagach holat `stopped`. `delete -f` signal yuborib kutadi va o'chiradi. Katalogni qo'lda o'chirish runtime holatini (`--root` ostida) yetim qoldiradi."
  - q: "containerd'da `ctr -n moby containers ls` Docker'ning konteynerlarini ko'rsatadi, `ctr -n k8s.io containers ls` Kubernetes'nikini. Bu 'namespace'lar nima?"
    options:
      - "Linux namespace'lari (pid, mnt, net) to'plamiga shu nomlar berib qo'yilgan"
      - "Kubernetes namespace'lari, `default` va `kube-system` kabi klaster obyektlari"
      - "containerd ichida mijozlarning resurslarini ajratadigan mantiqiy bo'limlar"
      - "Registry'dagi repository prefikslari bo'lib, image qayerdan tortilganini bildiradi"
    answer: 2
    explain: "Bu nomlar bir xil, lekin ular ikki xil tushuncha. containerd namespace'i resurslarni (container, image, snapshot, content) mijozlar bo'yicha guruhlaydi. Bir namespace'da tortilgan image boshqasida ko'rinmaydi: `ctr` bilan default namespace'ga tortilgan image Kubernetes'ga tegishli emas."
  - q: "k3s node'ida `config.toml`da `SystemdCgroup = false`. Kubelet esa systemd cgroup driver bilan sozlangan. Nima kutiladi?"
    options:
      - "Muammo yo'q: kubelet va runtime cgroup'larni mustaqil boshqaradi, driver farqi sezilmaydi"
      - "Driver'lar mos emas: pod'lar yaratilmasligi yoki resurs hisobi buzilishi mumkin bo'ladi"
      - "Limitlar qo'llanmaydi, lekin pod'lar normal ishlaydi va log'ga ogohlantirish yoziladi"
      - "Runtime kubelet sozlamasini CRI orqali o'qib, systemd driver'ga o'zi moslashib oladi"
    answer: 1
    explain: "Kubernetes hujjatiga ko'ra kubelet va container runtime bir xil cgroup driver'ni (`cgroupfs` yoki `systemd`) ishlatishi kerak. `SystemdCgroup = false` runc'ning cgroupfs driver'ini yoqadi. Qo'lda o'rnatilgan klasterda bu tekshiriladigan klassik xato manbai."
task:
  title: "runc holat mashinasi"
  prompt: |
    `runcStep(state, cmd, id)` funksiyasini yozing. U OCI lifecycle'ni runc'ning real xatti-harakati bo'yicha modellaydi. `state` - `"none"` (konteyner yo'q), `"created"`, `"running"` yoki `"stopped"`, `cmd` - `"create"`, `"start"`, `"kill"` yoki `"delete"`. Yangi holatni qaytaring yoki quyidagi xabar bilan `Error` tashlang:

    - `create`: `none` bo'lsa `created`; aks holda `container with given ID already exists`.
    - `start`: `created` bo'lsa `running`; `running` bo'lsa `cannot start an already running container`; `stopped` bo'lsa `cannot start a container that has stopped`; `none` bo'lsa `container does not exist`.
    - `kill` (signal jarayonni o'ldiradi deb hisoblang): `created` yoki `running` bo'lsa `stopped`; `stopped` bo'lsa `container not running`; `none` bo'lsa `container does not exist`.
    - `delete`: `created` yoki `stopped` bo'lsa `none`; `running` bo'lsa `cannot delete container <id> that is not stopped: running`; `none` bo'lsa `container does not exist`.

    Starter faqat muvaffaqiyatli o'tishlarni biladi va noto'g'ri holatda jim `state`ni qaytaradi. Testlar yuqoridagi barcha holatlarni va ketma-ketlikni tekshiradi.
  lang: ts
  starter: |
    type State = "none" | "created" | "running" | "stopped";
    type Cmd = "create" | "start" | "kill" | "delete";

    // runc holat mashinasi: yangi holat yoki xato.
    function runcStep(state: State, cmd: Cmd, id: string): State {
      // TODO: noto'g'ri holatlarda runc xabari bilan Error tashlang
      if (cmd === "create") return "created";
      if (cmd === "start") return "running";
      if (cmd === "kill") return "stopped";
      return "none";
    }

    let s: State = "none";
    for (const c of ["create", "start", "kill", "delete"] as Cmd[]) {
      s = runcStep(s, c, "box");
      console.log(c, "->", s);
    }
  solution: |
    type State = "none" | "created" | "running" | "stopped";
    type Cmd = "create" | "start" | "kill" | "delete";

    // runc holat mashinasi: yangi holat yoki xato.
    function runcStep(state: State, cmd: Cmd, id: string): State {
      const missing = "container does not exist";
      if (cmd === "create") {
        if (state !== "none") throw new Error("container with given ID already exists");
        return "created";
      }
      if (state === "none") throw new Error(missing);
      if (cmd === "start") {
        if (state === "running") throw new Error("cannot start an already running container");
        if (state === "stopped") throw new Error("cannot start a container that has stopped");
        return "running";
      }
      if (cmd === "kill") {
        if (state === "stopped") throw new Error("container not running");
        return "stopped";
      }
      if (state === "running") throw new Error(`cannot delete container ${id} that is not stopped: running`);
      return "none";
    }

    let s: State = "none";
    for (const c of ["create", "start", "kill", "delete"] as Cmd[]) {
      s = runcStep(s, c, "box");
      console.log(c, "->", s);
    }
  solutionNotes: |
    - Avval `create`ni alohida ko'ring: u yagona buyruq, `none` holatidan boshlanadi. Qolgan buyruqlar uchun avval "konteyner yo'q" tekshiriladi, shunda har bir buyruq ichida `none` shartini takrorlash kerak emas.
    - `start` faqat `created`dan o'tadi. `stopped` konteynerni qayta ishga tushirib bo'lmaydi: runc yangi konteyner yaratishni talab qiladi.
    - `kill` `created` holatidagi konteynerga ham ruxsat beradi (real o'lchovda `stopped`ga o'tdi), `stopped` bo'lsa xato.
    - `delete` yolg'iz `running`da rad etiladi. `created` konteyner ham o'chiriladi, buni real runc'da tekshirdik. Xato xabariga konteyner `id`si kiradi.
  checklist:
    - "create faqat none holatidan o'tadi, aks holda 'already exists' xatosi"
    - "start faqat created'dan o'tadi, running va stopped uchun alohida xabarlar"
    - "kill created va running'dan stopped'ga o'tadi, stopped'da 'container not running'"
    - "delete running'dan tashqari hamma holatda none beradi, running'da id bilan xato"
---

## Muammo

Platforma jamoasi Kubernetes node'larini yangiladi. Dasturchi node'ga kirib odatiy `docker ps` yozdi va bo'sh ro'yxat ko'rdi, vaholanki `kubectl get pods` o'nlab pod'larni ko'rsatadi. Boshqa kuni containerd'ni yangilash kerak bo'ldi va jamoa "hamma pod qayta ishga tushadi" deb qo'rqib kechasi ish rejalashtirdi. Natijada ishlab turgan pod'lar hech narsani sezmadi. Uchinchi kuni `docker rm` qilingan konteyner o'rniga yangisi paydo bo'ldi va "konteyner qayerda yashaydi, kim uning ota jarayoni" degan savol tug'ildi.

Bu holatlarning hammasi bitta narsani bildirmaydi: `docker run` bitta dastur emas. Docker bir nechta qatlamga bo'lingan zanjir: Docker CLI buyruqni `dockerd`ga yuboradi, dockerd containerd'ga, containerd shim'ga, shim esa runc'ga. Kubernetes bu zanjirning yuqori qismini (Docker'ni) chetlab o'tadi va containerd bilan to'g'ridan-to'g'ri CRI orqali gaplashadi. Qatlamlarning har biri nima qilishini bilmasdan, node'dagi muammoni (konteyner ishga tushmayapti, jarayon "yetim" qoldi, `docker ps` bo'sh) tashxis qilib bo'lmaydi.

## Asosiy g'oya

Zanjirdagi bo'g'inlar va ularning vazifasi:

| Bo'g'in | Vazifa | Eslatma |
|---|---|---|
| Docker CLI | Foydalanuvchi buyrug'i, `dockerd`ga REST so'rov yuboradi | |
| `dockerd` | Docker API, build, tarmoq, volume'lar; konteynerlarni containerd'ga topshiradi | Kubernetes'da kerak emas |
| containerd | Yuqori darajali runtime: image pull, content store, snapshot'lar, konteyner (task) hayot sikli | Docker va Kubernetes ikkalasi ham ishlatadi |
| `containerd-shim-runc-v2` | Konteyner jarayonining ota jarayoni, stdio va chiqish holatini ushlaydi | containerd'dan mustaqil yashaydi |
| `runc` | Quyi darajali runtime: OCI `config.json` bo'yicha namespace, cgroup, mount yaratadi va jarayonni ishga tushiradi | Ishga tushirgach chiqib ketadi |

"Yuqori" va "quyi" darajalar farqi muhim. Quyi darajali runtime bitta ish qiladi: tayyor bundle'ni (`config.json` + `rootfs`, 8-dars) oladi va undan izolyatsiyalangan jarayon yasaydi. Image tortish, qatlamlarni ochish, snapshot yaratish, `config.json` yozish va hayot siklini kuzatish esa yuqori darajali runtime (containerd) ishi.

```mermaid
sequenceDiagram
  participant CLI as docker run
  participant D as dockerd
  participant C as containerd
  participant S as shim
  participant R as runc
  participant P as konteyner jarayoni
  CLI->>D: REST: create + start
  D->>C: container + task yaratish (gRPC)
  C->>C: snapshot (overlayfs) va config.json tayyorlash
  C->>S: shim'ni ishga tushirish
  S->>R: runc create (bundle)
  R->>P: namespace, cgroup, pivot_root, init kutadi
  S->>R: runc start
  R->>P: exec: foydalanuvchi buyrug'i
  R-->>S: runc chiqib ketadi
  P-->>S: chiqish holati (exit kodi)
  S-->>C: TaskExit hodisasi
```

### Shim: nega kerak

Agar containerd o'zi konteyner jarayonining ota jarayoni bo'lsa, containerd qayta ishga tushganda barcha konteynerlar yetim qoladi. Shim shu muammoni yechadi: u har konteyner (Docker'da) yoki har pod (CRI'da) uchun alohida jarayon, o'zini daemon qilib PID 1 ostiga o'tkazadi va konteyner jarayonining ota jarayoniga aylanadi. Shim uchta vazifani bajaradi: stdio (log) oqimlarini ushlab turadi, konteyner tugaganda `wait` bilan chiqish kodini oladi va containerd'ga xabar beradi, containerd qayta ishga tushganda unga qayta ulanishga imkon beradi. Real tizimda buni darhol ko'ramiz.

### runc: qisqa umr

runc daemon emas. U buyruq bajaradi va chiqadi: `runc create` izolyatsiyani yaratib `runc init` jarayonini kutish holatida qoldiradi, `runc start` uni foydalanuvchi buyrug'iga `exec` qiladi, runc esa o'zi chiqib ketadi. Konteyner holati diskda (`--root` katalogi, Docker'da `/run/docker/runtime-runc/moby`) saqlanadi, shuning uchun alohida runc chaqiruvlari bir-birining konteynerlarini ko'rishi mumkin. Lifecycle OCI runtime-spec bo'yicha: `creating`, `created`, `running`, `stopped` holatlari va `create`, `start`, `kill`, `delete` operatsiyalari. Bu tuzilmani Linux kursining 98-darsida runc bilan qo'lda ham ko'rgansiz.

### CRI: Kubernetes va runtime orasida

Kubelet konteyner yaratish uchun Docker API'ni emas, **CRI** (Container Runtime Interface) degan gRPC API'ni ishlatadi. U ikki xizmatdan iborat: `RuntimeService` (pod sandbox va konteynerlarni yaratish, ishga tushirish, to'xtatish) va `ImageService` (image tortish va ro'yxat). Kubelet unix socket orqali runtime'ga ulanadi. containerd CRI'ni o'z ichidagi plugin sifatida beradi, shuning uchun alohida Docker daemon kerak emas. Kubernetes 1.24 versiyasidan oldin kubelet ichida `dockershim` bor edi (CRI'ni Docker API'ga o'giruvchi qatlam), 1.24'da u olib tashlangan. Boshqa CRI runtime: CRI-O (faqat Kubernetes uchun yozilgan).

## Chuqurroq: containerd'ning tuzilishi va sozlamalari

**containerd namespace'lari.** containerd resurslarni (container, image, snapshot, content) mijozlar bo'yicha mantiqiy namespace'larda saqlaydi. Docker `moby` namespace'ini, kubelet esa `k8s.io` namespace'ini ishlatadi. Bu **Linux namespace'lar emas** (7-dars), nomi to'qnashadi xolos. `ctr -n moby ...` va `ctr -n k8s.io ...` turli ro'yxatlarni beradi, default namespace'da `ctr images pull` qilingan image Kubernetes'ga ko'rinmaydi.

**Plugin'lar.** containerd plagin arxitekturasiga ega: content store (bloblar, 9-dars), snapshotter (`overlayfs`, 10-dars), runtime (`io.containerd.runc.v2` shim'i), CRI plugin, image service. Docker 29 ham containerd image store orqali shu snapshotter'dan foydalanadi.

**Shim v2 va boshqa runtime'lar.** `io.containerd.runc.v2` shim'i runc'ni chaqiradi. Boshqa OCI-mos runtime'lar ham ulanadi: `crun` va `youki` (runc'ga o'xshash, boshqa tilda yozilgan), gVisor (`runsc`, foydalanuvchi fazosidagi kernel) va Kata Containers (har pod uchun yengil virtual mashina). Ularni Kubernetes'da `RuntimeClass` obyekti orqali tanlanadi. Izolyatsiya kuchayadi, narxi esa ishga tushish vaqti va ba'zi imkoniyatlarning yo'qligi.

**Shim har konteynerga yoki har pod'ga.** Docker (moby namespace) har konteyner uchun alohida shim ishga tushiradi. CRI'da shim v2 har pod sandbox uchun bitta: ichidagi hamma konteynerlarni boshqaradi. Quyidagi chiqishda shim `-id` argumenti Docker'da konteyner ID'si, k3s'da esa pod sandbox ID'si ekanini ko'rasiz.

**cgroup driver.** runc cgroup'ni ikki usulda boshqaradi: `cgroupfs` (to'g'ridan-to'g'ri fayllarga yozadi) va `systemd` (systemd orqali). Kubernetes hujjatiga ko'ra kubelet va runtime bir xil driver ishlatishi shart. containerd'da bu `SystemdCgroup` parametri bilan belgilanadi.

## Misol: real zanjirni ochish

Bu muhitdagi Docker `moby` namespace'ida ishlaydi. 64 MiB limitli konteyner ishga tushiramiz va zanjirni jarayonlar daraxtida ko'ramiz (`pgrep` bilan jarayon ID'larini topamiz):

```bash
docker run -d --name l11-demo --memory 64m l7-alpine:3.22 sleep 300 >/dev/null
ID=$(docker inspect -f '{{.Id}}' l11-demo); CPID=$(docker inspect -f '{{.State.Pid}}' l11-demo)
SHIM=$(pgrep -f "containerd-shim-runc-v2 -namespace moby -id $ID")
ps -o pid,ppid,comm -p $(pgrep -x dockerd),$(pgrep -f '^/usr/bin/containerd --config'),$SHIM,$CPID
```

```text
  PID  PPID COMMAND
 1524     1 dockerd
 1534  1524 containerd
21723     1 containerd-shim
21749 21723 sleep
```

`dockerd` PID 1 ostida, `containerd` uning farzandi. Shim esa `containerd`ning farzandi **emas**: PPID 1. Konteyner jarayoni (`sleep`) shim'ning farzandi. Shuning uchun containerd o'chib yonsa ham konteyner va shim tirik qoladi. `runc` ro'yxatda yo'q: u ishga tushirgach chiqib ketgan. Endi containerd nuqtai nazari (`ctr` containerd'ning o'z CLI'si, socket Docker'ning ichki containerd'iga ulangan):

```bash
CT="ctr -a /run/docker/containerd/containerd.sock -n moby"
$CT containers ls 2>/dev/null | grep -E "^(CONTAINER|$ID)" | sed "s/$ID/<id>/" | awk '{print $1, $2, $3}'
$CT tasks ls 2>/dev/null | grep -E "^(TASK|$ID)" | sed "s/$ID/<id>/" | awk '{print $1, $2, $3}'
runc --root /run/docker/runtime-runc/moby list | grep -E "^(ID|$ID)" | awk '{print substr($1,1,12), $2, $3}'
```

```text
CONTAINER IMAGE RUNTIME
<id> docker.io/library/l7-alpine:3.22 io.containerd.runc.v2
TASK PID STATUS
<id> 21749 RUNNING
ID PID STATUS
4ddd11ee9dc6 21749 running
```

containerd'da "container" (metadata: image, runtime, spec) va "task" (ishlayotgan jarayon, PID 21749) alohida tushunchalar. Docker'ning runc'si ham shu PID'ni `running` deb biladi. Runtime'ga berilgan bundle ham diskda turibdi:

```bash
B=/run/docker/containerd/daemon/io.containerd.runtime.v2.task/moby/$ID
ls $B | tr '\n' ' '; echo
jq -c '{ociVersion, args: .process.args, root: (.root.path | sub("[0-9a-f]{64}"; "<id>")), cgroupsPath: (.linux.cgroupsPath | sub("[0-9a-f]{64}"; "<id>")), memory: .linux.resources.memory.limit, namespaces: [.linux.namespaces[].type]}' $B/config.json
```

```text
bootstrap.json config.json init.pid log log.json options.json rootfs runtime s shim-binary-path work 
{"ociVersion":"1.3.0","args":["sleep","300"],"root":"/var/lib/docker/rootfs/overlayfs/<id>","cgroupsPath":"/docker/<id>","memory":67108864,"namespaces":["mount","network","time","uts","pid","ipc"]}
```

Bu runc kutadigan bundle: `config.json` va `rootfs`. `--memory 64m` (7-dars) `linux.resources.memory.limit` bo'ldi, `cgroupsPath` 7-darsda ko'rgan `/docker/<id>` cgroup'i. Namespace ro'yxatida `user` yo'q: user namespace default'da ulashilgan. Endi Kubernetes tomoni, k3s'ning containerd'i:

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl get node -o wide | awk '{print $1, $2, $NF}'
ps -eo ppid,args | grep "containerd-shim-runc-v2 -namespace k8s.io" | grep -v grep | head -1 | sed -E 's#/var/lib/rancher/k3s/data/[0-9a-f]+/bin/##; s/-id [0-9a-f]{64}/-id <id>/'
grep -E 'snapshotter|SystemdCgroup|runc.v2' /var/lib/rancher/k3s/agent/etc/containerd/config.toml
```

```text
NAME STATUS CONTAINER-RUNTIME
vm Ready containerd://2.3.7-k3s1
    1 containerd-shim-runc-v2 -namespace k8s.io -id <id> -address /run/k3s/containerd/containerd.sock
  snapshotter = "overlayfs"
  runtime_type = "io.containerd.runc.v2"
  SystemdCgroup = false
```

K3s'da `CONTAINER-RUNTIME` ustuni `containerd://2.3.7-k3s1`: Docker yo'q. Shim xuddi shunday (PPID 1) va `-namespace k8s.io`, lekin socket boshqa: `/run/k3s/containerd/containerd.sock`, ya'ni k3s o'zining containerd'ini ishga tushirgan va u Docker'nikidan alohida (Docker `moby`, k3s `k8s.io` va ikki xil daemon). Config'da CRI plugin'ning `overlayfs` snapshotter'i, `io.containerd.runc.v2` runtime'i va `SystemdCgroup = false` (cgroupfs driver) ko'rinadi.

### runc'ni qo'lda boshqarish

runc'ning o'zi nima qilishini zanjirsiz ko'ramiz. Alpine rootfs'ini `docker export` bilan olamiz, `runc spec` default `config.json` yaratadi, biz uni `sleep 300` bilan o'zgartiramiz va holatlar bo'ylab o'tkazamiz:

```bash
mkdir -p /tmp/l11/bundle/rootfs && cd /tmp/l11/bundle
docker create --name l11-export l7-alpine:3.22 >/dev/null
docker export l11-export | python3 -c 'import tarfile,sys; tarfile.open(fileobj=sys.stdin.buffer, mode="r|").extractall("rootfs", filter="fully_trusted")'
docker rm l11-export >/dev/null
runc spec && jq '.process.terminal=false | .process.args=["sleep","300"] | .root.readonly=false' config.json > c.json && mv c.json config.json
R="--root /tmp/l11/state"
runc $R create l11-box >/dev/null 2>&1 </dev/null
st() { runc $R state l11-box | jq -r '"\(.status) pid=\(.pid)"'; }
pp() { ps -o pid,ppid,comm -p $(runc $R state l11-box | jq .pid) | tail -1; }
st; pp
runc $R start l11-box; st; pp
runc $R start l11-box
runc $R delete l11-box
runc $R kill l11-box KILL; sleep 1; st
runc $R start l11-box
runc $R delete l11-box; runc $R state l11-box
```

```text
created pid=23458
23458     1 runc:[2:INIT]
running pid=23458
23458     1 sleep
time="2026-12-16T03:32:26Z" level=error msg="cannot start an already running container"
time="2026-12-16T03:32:26Z" level=error msg="cannot delete container l11-box that is not stopped: running"
stopped pid=0
time="2026-12-16T03:32:27Z" level=error msg="cannot start a container that has stopped"
time="2026-12-16T03:32:27Z" level=error msg="container does not exist"
```

`create`dan keyin konteyner `created` holatida, jarayon (PID 23458) `runc:[2:INIT]` nomi bilan kutadi: namespace'lar, mount'lar va cgroup tayyor, foydalanuvchi dasturi hali yo'q. `start`dan keyin xuddi shu PID `sleep` bo'ldi (`exec`), holat `running`. Shim yo'qligi uchun ota jarayon PID 1 (Docker'da bu o'rinni shim egallaydi). Qayta `start`, ishlab turgan konteynerni `delete`, `stopped` konteynerni `start` va o'chirilgan konteyner holatini so'rash runc xabarlari bilan rad etildi. Xuddi shu qoidalarni mashqda modellaymiz. Tozalash: `cd / && rm -rf /tmp/l11`.

### Laboratoriya: image'dan bundle'gacha

containerd image'ni runtime'ga berishdan oldin uni bundle'ga aylantiradi. Model buni ko'rsatadi: image config'dagi `Entrypoint`, `Cmd`, `Env`, `WorkingDir` va `User` (`/etc/passwd` bo'yicha uid/gid'ga o'giriladi) `config.json`ning `process` bo'limiga, limitlar `linux.resources`ga, layer'lar birlashtirilib `rootfs`ga tushadi:

```ops run
const img = ops.oci.image({
  layers: [
    ops.oci.layer({ "/bin/node": { content: "ELF", mode: 0o755, size: 40_000_000 }, "/etc/passwd": "root:x:0:0::/root:/bin/sh\nnode:x:1000:1000::/home/node:/bin/sh\n" }),
    ops.oci.layer({ "/app/server.js": "console.log('ok')\n" }),
  ],
  config: { Env: ["NODE_ENV=production", "PORT=3000"], Entrypoint: ["node"], Cmd: ["server.js"], WorkingDir: "/app", User: "node" },
});
const rootfs = ops.overlay.merge(img.layers);

function resolveUser(user: string | undefined): { uid: number; gid: number } {
  if (!user) return { uid: 0, gid: 0 };
  const [name, group] = user.split(":");
  const line = (rootfs.get("/etc/passwd")?.content ?? "").split("\n").find((l) => l.split(":")[0] === name || l.split(":")[2] === name);
  const f = line ? line.split(":") : [];
  return { uid: Number(f[2] ?? name), gid: Number(group ?? f[3] ?? 0) };
}

function toBundle(image: any, limits: { memory?: string; cpus?: number; pids?: number }) {
  const c = image.config.config;
  const res: any = {};
  if (limits.memory) res.memory = { limit: ops.memBytes(limits.memory) };
  if (limits.cpus) res.cpu = { quota: Math.round(limits.cpus * 100000), period: 100000 };
  if (limits.pids) res.pids = { limit: limits.pids };
  return {
    process: { user: resolveUser(c.User), args: [...(c.Entrypoint ?? []), ...(c.Cmd ?? [])], env: c.Env, cwd: c.WorkingDir || "/" },
    root: { path: "rootfs" },
    linux: { namespaces: ["pid", "network", "ipc", "uts", "mount"], resources: res },
  };
}
const b = toBundle(img, { memory: "64Mi", cpus: 0.5, pids: 100 });
console.log(JSON.stringify(b.process));
console.log(JSON.stringify(b.linux.resources));
console.log("rootfs fayllari:", [...rootfs.values()].filter((e) => e.type === "file").map((e) => e.path).join(" "));
console.log("image User:", (img.config as any).config.User, "->", b.process.user.uid + "/" + b.process.user.gid);
```

```text
{"user":{"uid":1000,"gid":1000},"args":["node","server.js"],"env":["NODE_ENV=production","PORT=3000"],"cwd":"/app"}
{"memory":{"limit":67108864},"cpu":{"quota":50000,"period":100000},"pids":{"limit":100}}
rootfs fayllari: /bin/node /etc/passwd /app/server.js
image User: node -> 1000/1000
```

`Entrypoint` va `Cmd` bitta `args` ro'yxatiga birlashadi, `User: node` image'ning o'z `/etc/passwd`idan 1000/1000 ga o'giriladi (runc nomni emas, raqamni kutadi), `64Mi` baytga aylanadi, 0.5 CPU esa `quota 50000 / period 100000` bo'ladi. 7-darsda ko'rgan `docker run --memory 64m --cpus 0.5` flag'lari aynan shu yo'l bilan runc'ga yetadi. Modelda real containerd'ning bir qancha qadamlari yo'q (seccomp profili, capability'lar, mount ro'yxati, snapshot yaratish).

### Mashq: runc holat mashinasi

runc'ning real xatti-harakatini funksiyaga aylantiring. Starter faqat muvaffaqiyatli o'tishlarni bilib, noto'g'ri holatda jim davom etadi:

```ops run
type State = "none" | "created" | "running" | "stopped";
type Cmd = "create" | "start" | "kill" | "delete";

// runc holat mashinasi: yangi holat yoki xato.
function runcStep(state: State, cmd: Cmd, id: string): State {
  // TODO: noto'g'ri holatlarda runc xabari bilan Error tashlang
  if (cmd === "create") return "created";
  if (cmd === "start") return "running";
  if (cmd === "kill") return "stopped";
  return "none";
}

let s: State = "none";
for (const c of ["create", "start", "kill", "delete"] as Cmd[]) {
  s = runcStep(s, c, "box");
  console.log(c, "->", s);
}
```

```ops test
const err = (state: any, cmd: any, id = "box") => { try { runcStep(state, cmd, id); return ""; } catch (e: any) { return e.message; } };
check("create: none'dan created, mavjud bo'lsa xato", () => runcStep("none", "create", "box") === "created" && err("created", "create") === "container with given ID already exists" && err("running", "create") === "container with given ID already exists");
check("start: created'dan running; running va stopped uchun xabarlar", () => runcStep("created", "start", "box") === "running" && err("running", "start") === "cannot start an already running container" && err("stopped", "start") === "cannot start a container that has stopped");
check("kill: created va running'dan stopped, stopped'da xato", () => runcStep("running", "kill", "box") === "stopped" && runcStep("created", "kill", "box") === "stopped" && err("stopped", "kill") === "container not running");
check("delete: running'da id bilan xato, boshqa holatda none", () => err("running", "delete", "l11-box") === "cannot delete container l11-box that is not stopped: running" && runcStep("stopped", "delete", "box") === "none" && runcStep("created", "delete", "box") === "none");
check("mavjud bo'lmagan konteyner: start, kill, delete", () => ["start", "kill", "delete"].every((c) => err("none", c) === "container does not exist"));
check("to'liq ketma-ketlik create, start, kill, delete", () => { let s: any = "none"; for (const c of ["create", "start", "kill", "delete"]) s = runcStep(s, c as any, "box"); return s === "none"; });
```

## Qachon qo'llamaslik kerak

- **Kubernetes node'ida Docker'ga tayanish.** Node'da `docker ps` konteynerlarni ko'rsatmaydi, `docker` socket'iga ulangan monitoring agent'lari yoki CI'dagi "node'da image yig'ish" yondashuvlari ishlamaydi (Kubernetes 1.24 dan beri). Node'dagi konteynerlarni `crictl` yoki `ctr -n k8s.io` bilan tekshiring, image'ni esa CI'da yig'ing.
- **`ctr` va `docker`ni aralashtirish.** Ularning namespace'lari alohida. `ctr images pull`dan keyin Kubernetes yoki Docker image'ni ko'rmaydi (mos namespace belgilanmagan bo'lsa). `ctr` past darajali debug vositasi, ilova ishga tushirish uchun emas.
- **runc'ni to'g'ridan-to'g'ri production'da ishlatish.** runc faqat bitta konteynerni ishga tushiradi: image tortmaydi, tarmoq sozlamaydi, log yig'maydi, qayta ishga tushirmaydi. U containerd ostidagi quyi qatlam, o'rnini bosuvchi emas.
- **"Alohida runtime xavfsizroq" deb faraz qilish.** crun yoki youki runc bilan bir xil izolyatsiya modeliga ega (umumiy kernel). Haqiqiy chegara uchun gVisor yoki Kata kabi sandbox runtime kerak, ularning narxi ishga tushish vaqti va mos kelmaydigan system call'lar (7-darsda).
- **Runtime versiyalari va cgroup driver'larini e'tiborsiz qoldirish.** Kubelet va runtime cgroup driver'i mos bo'lmasa (`SystemdCgroup`) pod'lar yaratilmaydi yoki resurs hisobi buziladi.

## Production'da

- **Node'dagi runtime'ni aniqlash:** `kubectl get node -o wide` (`CONTAINER-RUNTIME` ustuni) yoki `kubectl get node <nom> -o jsonpath='{.status.nodeInfo.containerRuntimeVersion}'`. Runtime versiyasi klaster yangilash rejasiga kiradi (76-dars).
- **Konteynerni node'da tashxis qilish:** `crictl ps`, `crictl inspect <id>`, `crictl logs <id>`, `crictl pods`. Kubelet ulanadigan socket `--container-runtime-endpoint` yoki k3s'da `/run/k3s/containerd/containerd.sock`. Past daraja: `ctr -n k8s.io containers ls`, `ctr -n k8s.io tasks ls`.
- **"Yetim" jarayonlar:** `ps -eo pid,ppid,args | grep containerd-shim`. Shim bor, lekin containerd'da mos task yo'q bo'lsa, containerd yoki kubelet bilan nomuvofiqlik bor. Shim'siz konteyner jarayoni bo'lmasligi kerak.
- **containerd log'lari:** `journalctl -u containerd` (k3s'da `k3s` birligi). Image pull xatolari (`ErrImagePull`), snapshot va runc xatolari shu yerda: `runc create failed: ... executable file not found in $PATH` kabi xabar image'dagi `Cmd` noto'g'riligini ko'rsatadi.
- **Sozlash nuqtalari:** `config.toml`da `snapshotter`, runtime'lar va `SystemdCgroup`, `RuntimeClass` bilan alohida runtime (gVisor, Kata) tanlash, kubelet bilan bir xil cgroup driver.
- **Checklist:** runtime va versiyasi ma'lum, node'larda bir xil runtime, kubelet va runtime cgroup driver'i mos, tashxis uchun `crictl` mavjud, image'lar CI'da yig'iladi (node'da emas).

Darsda yaratilgan konteynerni tozalaymiz:

```bash
docker rm -f l11-demo >/dev/null
```

## Xulosa

- `docker run` zanjir: Docker CLI, `dockerd`, containerd, shim va runc. Yuqori darajali containerd image, snapshot va hayot siklini, quyi darajali runc esa OCI bundle bo'yicha izolyatsiyani boshqaradi.
- Shim konteyner jarayonining ota jarayoni va PID 1 ostida yashaydi: containerd qayta ishga tushsa ham konteynerlar tirik qoladi. runc esa jarayonni ishga tushirib chiqib ketadi.
- OCI lifecycle `create` (izolyatsiya tayyor, `runc:[2:INIT]` kutadi), `start` (`exec` bilan foydalanuvchi buyrug'i), `kill` va `delete`dan iborat; `delete` faqat to'xtatilgan konteynerga ruxsat.
- Kubernetes runtime bilan CRI (gRPC) orqali gaplashadi, containerd uni plugin sifatida beradi. Shuning uchun node'da Docker kerak emas (1.24'dan dockershim yo'q) va node'dagi konteynerlar `crictl` yoki `ctr -n k8s.io` bilan ko'riladi.
- containerd namespace'lari (`moby`, `k8s.io`) Linux namespace'lari emas: ular mijozlar resurslarini ajratadi.
- Runtime almashtirish (crun, gVisor, Kata) `RuntimeClass` va containerd sozlamasi orqali, kubelet va runtime cgroup driver'i esa bir xil bo'lishi shart.
- Keyingi dars (12) zanjirning tashqi tomonini ko'radi: registry'ga image qanday yuboriladi va olinadi.
