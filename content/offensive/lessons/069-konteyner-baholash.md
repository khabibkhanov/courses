---
n: 69
slug: konteyner-baholash
title: "Konteynerni baholash: privileged, capability'lar va mount'lar"
summary: "Konteyner izolyatsiyasini konfiguratsiya auditi sifatida baholash: privileged, host namespace'lar, capability'lar, hostPath va runtime soketi. Har topilma uchun dalil, xavf va tuzatish, Pod Security Standards bo'yicha baseline va restricted tekshiruvi. Laboratoriyada o'quv klasterining uchta pod'i tahlil qilinadi va natija hisobot topilmasiga aylantiriladi."
duration: 55
sources:
  - id: man-capabilities
    note: "Capability'lar ro'yxati va vazifalari, CAP_SYS_ADMIN'ning haddan tashqari yuklanganligi, bounding to'plami"
  - id: docker-run-privileges
    note: "privileged bayrog'i: barcha capability'lar, host qurilmalari, AppArmor va SELinux cheklovlarining yumshatilishi"
  - id: k8s-pss
    note: "Baseline va restricted nazoratlari, ruxsat etilgan capability ro'yxati, hostPath va host namespace taqiqlari"
  - id: attack-t1611
    note: "Escape to Host: privilege escalation taktikasi; privileged konteyner, host fayl tizimi va boshqaruv soketi misollari"
quiz:
  - q: "Auditda `ci` namespace'idagi build pod'ida `privileged: true` topildi. Jamoa: \"bu vaqtinchalik build pod, bir necha daqiqa yashaydi\". To'g'ri baho qaysi?"
    options:
      - "Past risk: pod bir necha daqiqa yashaydi, hujumchi privileged holatdan foydalanishga ulgurmaydi"
      - "Yuqori: build pod begona kod bajaradi, privileged esa node chegarasini amalda yo'qotadi"
      - "Muammo restricted namespace'da bo'lsagina bor, `ci` namespace'ida privileged ruxsat etiladi"
      - "Topilma emas: privileged bayrog'i Docker'da xavfli, Kubernetes esa konteynerni baribir ajratadi"
    answer: 1
    explain: "Build pod tashqi kodni bajaradigan joy, ya'ni buzilish ehtimoli yuqoriroq. Privileged konteyner himoya mexanizmlarining ko'pini o'chiradi, pod qancha yashashidan qat'i nazar. Qisqa umr aniqlashni ham qiyinlashtiradi."
  - q: "Pod `capabilities.add: [NET_ADMIN]` so'raydi, `privileged` yo'q. Baseline profil nima deydi?"
    options:
      - "O'tadi: baseline profili `privileged` ni taqiqlaydi, qo'shimcha capability'larni cheklamaydi"
      - "O'tadi: `NET_ADMIN` faqat tarmoq sozlamalariga oid, baseline uni xavfsiz deb ruxsat beradi"
      - "Rad etadi: `NET_ADMIN` baseline ruxsat bergan capability ro'yxatida yo'q"
      - "Baseline ogohlantirish bilan o'tkazadi, pod'ni esa faqat restricted profili rad etadi"
    answer: 2
    explain: "Baseline `capabilities.add` uchun aniq ro'yxat beradi (CHOWN, NET_BIND_SERVICE, SYS_CHROOT va boshqalar). NET_ADMIN unda yo'q. Restricted yana qattiqroq: `drop: [ALL]` va faqat NET_BIND_SERVICE."
  - q: "Node'dagi log'larni yig'uvchi agent `/var/log` ni `hostPath` bilan `readOnly: true` ulagan. Qaysi xulosa to'g'ri?"
    options:
      - "Read-only mount tufayli topilma yo'q: agent node'da hech narsani o'zgartira olmaydi"
      - "`hostPath` borligi sabab critical: agentni darhol o'chirib, mount'ni olib tashlash kerak"
      - "Read-only mount privileged bilan teng xavf: agent orqali node to'liq egallanishi mumkin"
      - "Yozib bo'lmaydi, lekin o'qish xavfi bor: tor yo'l va alohida istisnoli namespace kerak"
    answer: 3
    explain: "Read-only yozishni yopadi, oshkor bo'lishni yopmaydi: log'larda token va shaxsiy ma'lumot uchraydi. Risk yo'lga bog'liq, shuning uchun topilmada aniq yo'l va uning mazmuni yoziladi."
  - q: "Manifestda `securityContext` umuman yo'q. Bu pod haqida nima deyish mumkin?"
    options:
      - "Restricted'dan o'tadi: pod hech qanday xavfli huquq yoki capability so'ramagan"
      - "Baseline'dan o'tishi mumkin, restricted esa aniq maydonlarni talab qiladi"
      - "Pod avtomatik privileged bo'ladi, chunki cheklovchi maydonlar ko'rsatilmagan"
      - "Kubernetes bunday manifestni yaroqsiz deb topadi va pod'ni ishga tushirmaydi"
    answer: 1
    explain: "Baseline default sozlamali pod'ga ruxsat beradi, ya'ni ma'lum xavfli narsalarni so'ramasa yetadi. Restricted esa himoya maydonlarining aniq qiymatini talab qiladi."
  - q: "Hisobotda `pod/ci/ci-build` uchun dalil sifatida nima yozilishi kerak?"
    options:
      - "Konteynerdan node'ga chiqish qadamlarining to'liq ketma-ketligi, topilma ishonarli bo'lsin"
      - "\"Pod xavfsiz emas\" degan qisqa xulosa va skaner qo'ygan jiddiylik darajasi, tafsilotsiz"
      - "Aniq xavfli maydonlar, ular olingan manifest yoki API javobi, ta'sir va tuzatish"
      - "Ta'sirni isbotlash uchun node'dan ko'chirib olingan sirlar va ularning to'liq qiymatlari"
    answer: 2
    explain: "Konfiguratsiya auditida dalil sozlamaning o'zi. U tekshiriladigan va qayta sinaladigan. Chiqib ketishni namoyish etish yoki sir yig'ish scope va minimal dalil qoidalarini buzadi (8-dars)."
  - q: "Jamoa `pod-security.kubernetes.io/enforce=baseline` label'ini `ci` namespace'iga qo'ydi. Hozir ishlayotgan privileged pod'ga nima bo'ladi?"
    options:
      - "Ishlashda davom etadi: tekshiruv yangi yaratiladigan pod'larga qo'llanadi"
      - "Label qo'yilishi bilan admission uni darhol to'xtatib, namespace'dan o'chiradi"
      - "Kubernetes pod'dan `privileged` bayrog'ini avtomatik olib tashlab, qayta yoqadi"
      - "Label rad etiladi, chunki namespace'da profilga zid keladigan pod allaqachon bor"
    answer: 0
    explain: "Pod Security Admission yaratish va yangilashda ishlaydi, ishlayotgan pod'ni to'xtatmaydi. `--dry-run=server` bilan label qo'yish buzayotgan pod'larni ogohlantirish sifatida ko'rsatadi (DevOps kursining 116-darsi)."
task:
  title: "Baseline buzilishlarini topish"
  prompt: |
    `baselineViolations(pod)` funksiyasini yozing. U soddalashtirilgan Pod obyektini oladi va buzilgan baseline nazoratlarining nomlarini **takrorsiz va alifbo tartibida** qaytaradi:

    - `"Host Namespaces"`: `hostNetwork`, `hostPID` yoki `hostIPC` true.
    - `"HostPath Volumes"`: biror volume'da `hostPath` bor.
    - `"Privileged Containers"`: biror konteynerda `privileged: true`.
    - `"Capabilities"`: `capabilities.add` da ruxsat etilgan ro'yxatdan (`ALLOWED`) tashqari nom bor.

    `containers` bilan birga `initContainers` ham tekshiriladi.
  lang: ts
  starter: |
    const ALLOWED = "AUDIT_WRITE CHOWN DAC_OVERRIDE FOWNER FSETID KILL MKNOD NET_BIND_SERVICE SETFCAP SETGID SETPCAP SETUID SYS_CHROOT".split(" ");

    function baselineViolations(pod: any): string[] {
      const out: string[] = [];
      // TODO: host namespace, hostPath, capabilities va initContainers
      for (const c of pod.spec.containers) {
        if (c.securityContext?.privileged) out.push("Privileged Containers");
      }
      return out;
    }

    const [, build] = pt.k8s.samplePods();
    console.log(baselineViolations(build));
  solution: |
    const ALLOWED = "AUDIT_WRITE CHOWN DAC_OVERRIDE FOWNER FSETID KILL MKNOD NET_BIND_SERVICE SETFCAP SETGID SETPCAP SETUID SYS_CHROOT".split(" ");

    function baselineViolations(pod: any): string[] {
      const found = new Set<string>();
      const s = pod.spec;
      if (s.hostNetwork || s.hostPID || s.hostIPC) found.add("Host Namespaces");
      if ((s.volumes ?? []).some((v: any) => v.hostPath !== undefined)) found.add("HostPath Volumes");
      for (const c of [...s.containers, ...(s.initContainers ?? [])]) {
        const sc = c.securityContext ?? {};
        if (sc.privileged) found.add("Privileged Containers");
        if ((sc.capabilities?.add ?? []).some((cap: string) => !ALLOWED.includes(cap))) found.add("Capabilities");
      }
      return [...found].sort();
    }

    const [, build] = pt.k8s.samplePods();
    console.log(baselineViolations(build));
  solutionNotes: |
    - `Set` bir nazorat bir necha konteynerda buzilsa ham nomni bir marta saqlaydi; hisobotda esa har joy alohida dalil bo'ladi.
    - `initContainers` asosiy konteynerlardan oldin ishlaydi va o'sha node'da, shu huquqlar bilan. Uni tekshirmagan audit teshik qoldiradi.
    - `hostPath` mavjudligi tekshiriladi, qiymati emas: baseline har qanday host yo'lini taqiqlaydi.
    - Haqiqiy baseline'da yana host port, AppArmor, SELinux, `/proc` mount, seccomp, sysctl va HostProcess nazoratlari bor; mashq eng ko'p uchraydigan to'rttasini oladi.
  checklist:
    - "Toza pod uchun bo'sh massiv qaytadi"
    - "initContainers ham tekshiriladi"
    - "Ruxsat etilgan capability (masalan NET_BIND_SERVICE) topilma emas"
    - "Natija takrorsiz va tartiblangan"
---

## Muammo

Avtopark MChJ jamoasi aytadi: "Hammasi konteynerda ishlaydi, shuning uchun bitta servis buzilsa ham qolganiga ta'sir qilmaydi." Baholash vaqtida esa boshqa manzara chiqadi. CI build pod'i `privileged: true` bilan ishlaydi va node'dagi Docker soketini ulab olgan. Monitoring agenti node'ning butun `/` katalogini ko'radi. API servisi esa to'g'ri sozlangan. Uchalasi ham "konteyner", lekin izolyatsiya darajasi bir-biridan tubdan farq qiladi.

Konteyner virtual mashina emas. U host kernelidagi oddiy jarayon bo'lib, namespace, cgroup, capability va syscall filtri bilan cheklangan (DevOps kursining 7 va 11-darslari). Bu cheklovlarning har birini manifestdagi bitta qator o'chirib qo'yishi mumkin. Baholovchi uchun savol "konteynerdan chiqa olamanmi" emas, balki "qaysi sozlama chegarani olib tashlagan, buning dalili nima va qanday tuzatiladi".

Bu dars va keyingisi konteyner va klaster baholashini konfiguratsiya auditi sifatida o'rgatadi. Chiqib ketish qadamlari kursda yo'q: mijozga qadamlar emas, sababni yo'qotadigan tavsiya kerak.

## Asosiy g'oya

### Izolyatsiya qatlamlari va ularni nima o'chiradi

Audit har konteyner uchun bir xil savollar ro'yxatidan boshlanadi:

| Qatlam | Nima beradi | Zaiflashtiradigan sozlama |
|---|---|---|
| Namespace'lar (PID, tarmoq, IPC) | konteyner host jarayon va tarmog'ini ko'rmaydi | `hostPID`, `hostNetwork`, `hostIPC` |
| Capability'lar | root huquqining faqat kerakli bo'laklari | `capabilities.add`, `privileged` |
| Fayl tizimi | faqat image va ulangan volume'lar | `hostPath`, runtime soketi |
| seccomp, AppArmor, SELinux | syscall va obyekt darajasida filtr | `Unconfined`, `privileged` |
| Foydalanuvchi | uid 0 emas | `runAsUser: 0`, `runAsNonRoot` yo'qligi |

Muhim xulosa: izolyatsiya yig'indi. Bitta qatlam yo'qolsa, qolganlari hali yordam beradi, lekin ba'zi sozlamalar bir nechta qatlamni birdan olib tashlaydi.

### privileged

Docker hujjatiga ko'ra `--privileged` konteynerga barcha capability'larni beradi, host qurilmalariga kirishni ochadi va AppArmor yoki SELinux cheklovlarini shunday qayta sozlaydiki, konteyner hostdagi jarayonlarga deyarli teng kirishga ega bo'ladi. Kubernetes'dagi `securityContext.privileged: true` ham shu ma'noda ishlatiladi, va Pod Security Standards uni himoya mexanizmlarining ko'pini o'chiradigan sozlama sifatida baseline darajasida taqiqlaydi. Auditda bu yagona eng og'ir bayroq: u topilsa, qolgan `securityContext` maydonlari amalda ahamiyatini yo'qotadi.

### Capability'lar

Linux root huquqini alohida bo'laklarga ajratadi (Linux kursining 86-darsi). Runtime har konteynerga kichik default to'plam beradi, manifest esa `add` va `drop` bilan uni o'zgartiradi. Audit `add` ro'yxatidagi har nomni alohida baholaydi:

| Capability | Nega diqqat talab qiladi |
|---|---|
| `CAP_SYS_ADMIN` | man sahifasi uni haddan tashqari yuklangan deb ataydi: mount va ko'p boshqaruv amallari bitta nom ostida |
| `CAP_SYS_PTRACE` | boshqa jarayonlarni kuzatish; `hostPID` bilan birga host jarayonlariga tegishli bo'ladi |
| `CAP_SYS_MODULE` | kernel modulini yuklash va tushirish, ya'ni barcha konteynerlar uchun umumiy kernel |
| `CAP_NET_ADMIN` | tarmoq sozlamalarini o'zgartirish; `hostNetwork` bilan birga node tarmog'iga tegadi |
| `CAP_DAC_READ_SEARCH` | fayl o'qish ruxsat tekshiruvlarini chetlab o'tadi |

Baholashda capability yakka emas, birikmada o'qiladi: `SYS_PTRACE` alohida konteyner ichida cheklangan ta'sirga ega, `hostPID` bilan birga esa butunlay boshqa risk.

### Mount'lar

`hostPath` node fayl tizimining bir qismini pod ichiga ulaydi. Auditda uchta savol beriladi: qaysi yo'l, yozish mumkinmi va u yerda nima bor. `/` yoki `/etc` eng og'ir holat. `/var/log` kabi tor, faqat o'qish uchun ulanish kamroq, lekin log'larda token va shaxsiy ma'lumot uchraydi.

Alohida holat: **runtime soketi** (`/var/run/docker.sock` yoki containerd soketi). Soketga yozish imkoni runtime'ga buyruq berish imkonidir, runtime esa yangi konteynerlarni istalgan sozlama bilan yarata oladi. Ya'ni soket ulangan konteyner amalda node'ni boshqaradi, hatto o'zi privileged bo'lmasa ham. Faylni `readOnly: true` bilan ulash soket orqali yuboriladigan so'rovlarni cheklamaydi.

## Chuqurroq: ATT&CK, standart darajalari va topilmaning og'irligi

MITRE ATT&CK'da bu risk **T1611 Escape to Host** (privilege escalation taktikasi) ostida turadi: konteyner yoki virtual muhitdan hostga chiqish. Sahifada misol sifatida host fayl tizimi ulangan konteyner, privileged konteyner va boshqaruv soketi ulangan konteyner keltirilgan. Hisobotda texnika identifikatorini yozish mijoz SOC jamoasiga aniqlash qoidalarini qaysi xatar uchun yozishni ko'rsatadi.

Pod Security Standards uch profil beradi: privileged (cheklovsiz), baseline (ma'lum huquq oshirishlarni to'sadi) va restricted (mustahkamlash amaliyoti). Audit uchun ular tayyor mezon: "xavfli" degan sub'ektiv so'z o'rniga "baseline'ning Host Namespaces nazorati buzilgan" deb yoziladi. Baseline nazoratlariga HostProcess, host namespace'lar, privileged, capability ro'yxati, `hostPath`, host portlar, probe va hook'lardagi `host` maydoni (v1.34 dan), AppArmor, SELinux, `/proc` mount turi, seccomp va sysctl'lar kiradi. Restricted unga volume turlari, `allowPrivilegeEscalation: false`, non-root, seccomp'ning aniq qiymati va `drop: [ALL]` talabini qo'shadi.

Og'irlikni belgilashda profil buzilishi yetmaydi. Uchta kontekst qo'shiladi:

1. **Kim kodni bajaradi.** CI build pod'i begona kodni (dependency, pull request) ishga tushiradi, ichki cron job esa faqat o'z kodini.
2. **Kimga ochiq.** Internetdan so'rov qabul qiladigan servisdagi xavfli sozlama ichki agentnikidan og'irroq.
3. **Node'da yana nima bor.** Agar xuddi shu node'da production Secret'lari bor pod'lar ishlasa, ta'sir butun muhitga yetadi.

Tuzatish ham darajalanadi. `privileged` o'rniga ko'pincha bitta aniq capability yoki maxsus qurilma ruxsati yetadi. Docker soketi o'rniga image yig'ish uchun rootless yoki alohida builder ishlatiladi. Agent node fayllariga haqiqatan muhtoj bo'lsa, u alohida namespace'da, tor yo'l va faqat o'qish bilan, yozma asoslangan istisno sifatida qoladi.

Image'ning o'zi ham tekshiriladi: `USER` root bo'lsa, manifest aytmaguncha jarayon root bo'lib ishlaydi (DevOps kursining 9 va 117-darslari). Seccomp bo'yicha esa `seccompProfile` yozilmagan pod, kubelet'da `seccompDefault` yoqilmagan bo'lsa, `Unconfined` bo'ladi.

### Audit tartibi: qaysi manbaga ishonasiz

Bitta workload haqida uch xil "haqiqat" bor va ular farq qilishi mumkin:

1. **Repozitoriydagi manifest** (yoki Helm chart). Jamoa niyatini ko'rsatadi, lekin klasterda nima ishlayotganini kafolatlamaydi.
2. **Klasterdagi obyekt.** Mutating admission webhook sidecar qo'shishi yoki maydonlarni o'zgartirishi, kimdir qo'lda `kubectl edit` qilishi mumkin. Baholashda hukm shu obyektga tayanadi.
3. **Node'dagi haqiqiy konteyner.** Runtime sozlamasi, kubelet'dagi default'lar (masalan `seccompDefault`) va image'ning `USER` qiymati manifestda ko'rinmaydi.

Shuning uchun tartib shunday: scope'dagi namespace'lar ro'yxatini oling; klasterdagi pod'larni o'qing; har xavfli maydonni egasigacha (Deployment, DaemonSet, CronJob) kuzating, chunki tuzatish pod'da emas, shablonda qilinadi; repozitoriy bilan farqni (drift) alohida yozing. `initContainers` va debug uchun qo'shilgan `ephemeralContainers` ni unutmang: ular ham xuddi shu node'da ishlaydi. Docker Compose yoki yakka Docker host'da bir xil savollar `privileged`, `cap_add`, `volumes` va `network_mode: host` kalitlariga beriladi (DevOps kursining 26 va 29-darslari).

Topilma bitta o'qishda tushunarli bo'lishi kerak. Qisqa namunasi:

```text
Topilma:  ci/ci-build pod'ida konteyner izolyatsiyasi o'chirilgan (critical)
Dalil:    spec.containers[0].securityContext.privileged = true
          spec.volumes[0].hostPath.path = /var/run/docker.sock
Ta'sir:   build'da bajariladigan begona kod buzilsa, node va undagi workload'lar xavf ostida
Tuzatish: privileged'ni olib tashlash; soket o'rniga rootless yoki alohida builder
Retest:   restricted tekshiruvi va jonli pod maydonlari
```

Yana bir keng tarqalgan bahs: "hujumchi avval ilovani buzishi kerak, demak bu nazariy". Konteyner sozlamasi aynan shu taxmin ustiga quriladi: ilova buzilishi mumkin deb olinadi va savol keyin nima bo'lishi haqida. Shuning uchun topilma ilova zaifligiga bog'lanmaydi, lekin og'irlik bahosida hisobga olinadi.

## Misol: o'quv klasterining uch pod'i

Laboratoriyadagi `pt.k8s.samplePods()` uchta manifest beradi: `fleet-prod` dagi `api`, `ci` dagi `ci-build` va `monitoring` dagi `node-agent`. Bu darsdagi tekshiruv manifest obyektlari ustida sof hisob: hech qayerga so'rov ketmaydi. Real ishda manifest mijoz bergan repozitoriydan yoki klasterdan yozma ruxsat bilan o'qiladi.

```pt run
for (const p of pt.k8s.samplePods()) {
  const base = pt.k8s.checkPod(p, "baseline").violations.length;
  const strict = pt.k8s.checkPod(p, "restricted").violations.length;
  console.log(`${p.metadata.namespace}/${p.metadata.name}`.padEnd(24), "baseline:", base, " restricted:", strict);
}
```

```text
fleet-prod/api           baseline: 0  restricted: 0
ci/ci-build              baseline: 2  restricted: 6
monitoring/node-agent    baseline: 5  restricted: 11
```

`api` ikkala profildan o'tadi. Qolgan ikkitasi baseline'dan ham o'tmaydi: bu "yaxshilash mumkin" emas, ma'lum xavfli sozlama. Restricted soni kattaroq, chunki u baseline nazoratlariga qo'shimcha talablarni ham sanaydi.

Endi `node-agent` buzilishlarini dalil sifatida chiqaramiz:

```pt run
const agent = pt.k8s.samplePods()[2];
for (const v of pt.k8s.checkPod(agent, "baseline").violations)
  console.log(`${v.control}: ${v.field} = ${JSON.stringify(v.value)}`);
```

```text
Host Namespaces: spec.hostNetwork = true
Host Namespaces: spec.hostPID = true
HostPath Volumes: spec.volumes[0].hostPath = {"path":"/"}
Capabilities: spec.containers[0].securityContext.capabilities.add = "SYS_ADMIN"
Capabilities: spec.containers[0].securityContext.capabilities.add = "SYS_PTRACE"
```

Har qator hisobotga tayyor dalil: nazorat nomi, maydon yo'li va qiymati. `hostPID` va `SYS_PTRACE` birga turgani, `/` ulangani esa topilmani kritik qiladi. Profil nazorati bitta-bitta aytadi, birikmani baholovchi ko'radi.

`auditPod()` esa xavfni inson tilida va tuzatish bilan beradi:

```pt run
const build = pt.k8s.samplePods()[1];
for (const x of pt.k8s.auditPod(build))
  console.log(`[${x.severity}] ${x.issue}\n    tuzatish: ${x.fix}`);
```

```text
[critical] builder: privileged - node qurilmalari va kerneliga keng kirish
    tuzatish: privileged: false, kerakli bitta capability'ni bering
[low] builder: root fayl tizimi yoziladigan
    tuzatish: readOnlyRootFilesystem: true
[critical] hostPath /var/run/docker.sock: container runtime soketi - node'ni boshqarish imkoni
    tuzatish: hostPath'ni olib tashlang (emptyDir, PVC yoki projected volume)
[medium] service account token avtomatik ulanadi
    tuzatish: API kerak bo'lmasa automountServiceAccountToken: false
```

`ci-build` da ikkita mustaqil kritik sozlama bor. Bittasini olib tashlash yetmaydi: `privileged` o'chirilsa ham soket qoladi va aksincha. Retest ikkalasini alohida tekshiradi.

### Tuzatishni tasdiqlash

Tavsiya berishdan oldin u ishlashini ko'rsating. Quyida build pod'ining tuzatilgan varianti tekshiriladi:

```pt run
const build = pt.k8s.samplePods()[1];
build.spec.volumes = [{ name: "work", emptyDir: {} }];
build.spec.automountServiceAccountToken = false;
build.spec.containers[0].securityContext = {
  allowPrivilegeEscalation: false, runAsNonRoot: true, readOnlyRootFilesystem: true,
  capabilities: { drop: ["ALL"] }, seccompProfile: { type: "RuntimeDefault" },
};
console.log("restricted:", pt.k8s.checkPod(build, "restricted").pass);
console.log("audit topilmalari:", pt.k8s.auditPod(build).length);
```

```text
restricted: true
audit topilmalari: 0
```

Model faqat manifestni tekshiradi. Real klasterda build vositasi soketsiz ishlashi uchun uni almashtirish kerak bo'ladi, buni jamoa bilan sinov muhitida tasdiqlang. Image root talab qilsa, pod `CreateContainerConfigError` bilan to'xtaydi: bu ham tavsiyada eslatiladi.

### Mashq: baseline nazoratlari

Starter faqat `privileged` ni va faqat asosiy konteynerlarni ko'radi. To'liq qoidalarni yozing.

```pt run
const ALLOWED = "AUDIT_WRITE CHOWN DAC_OVERRIDE FOWNER FSETID KILL MKNOD NET_BIND_SERVICE SETFCAP SETGID SETPCAP SETUID SYS_CHROOT".split(" ");

function baselineViolations(pod: any): string[] {
  const out: string[] = [];
  // TODO: host namespace, hostPath, capabilities va initContainers
  for (const c of pod.spec.containers) {
    if (c.securityContext?.privileged) out.push("Privileged Containers");
  }
  return out;
}

const [, build] = pt.k8s.samplePods();
console.log(baselineViolations(build));
```

```pt test
const pods = pt.k8s.samplePods();
const same = (p: any) => JSON.stringify(baselineViolations(p)) === JSON.stringify([...new Set(pt.k8s.checkPod(p, "baseline").violations.map((v) => v.control))].sort());
check("to'g'ri sozlangan api pod'ida topilma yo'q", () => baselineViolations(pods[0]).length === 0);
check("build pod'i model bilan bir xil", () => same(pods[1]));
check("node agenti model bilan bir xil", () => same(pods[2]));
check("initContainers ham tekshiriladi", () => same({ metadata: { name: "i" }, spec: { containers: [{ name: "a", image: "x" }], initContainers: [{ name: "b", image: "x", securityContext: { capabilities: { add: ["NET_ADMIN"] } } }] } }));
check("ruxsat etilgan capability topilma emas", () => baselineViolations({ metadata: { name: "n" }, spec: { containers: [{ name: "a", image: "x", securityContext: { capabilities: { add: ["NET_BIND_SERVICE"] } } }] } }).length === 0);
check("hostIPC ham host namespace", () => same({ metadata: { name: "h" }, spec: { hostIPC: true, containers: [{ name: "a", image: "x" }] } }));
```

## Qachon qo'llamaslik kerak

- **Chiqib ketishni namoyish qilish.** Konfiguratsiya dalili yetarli. Production node'da sinov boshqa mijozlar va jamoalar ma'lumotiga tegadi va 2-darsdagi modifikatsiya va sabotaj xatarlarini tug'diradi.
- **Ruxsatsiz klaster o'qish.** Pod ro'yxatini `kubectl` bilan olish ham klasterdan foydalanish. Scope'da klaster va namespace aniq yozilmagan bo'lsa, so'ramang.
- **Boshqariladigan klasterlarda provayder komponentlari.** CNI, storage va monitoring DaemonSet'lari ko'pincha yuqori huquq talab qiladi. Ularni "kritik" deb ro'yxatga tiqish mijozni charchatadi: egasi kim, asosi nima va o'zgartirish mumkinmi, shuni yozing.
- **Profil o'tdi, demak xavfsiz, degan xulosa.** Restricted'dan o'tgan pod'da ham zaif kutubxona, keng RBAC (keyingi dars) yoki ochiq Secret bo'lishi mumkin.
- **Admission'ni birdan `enforce` qilish.** Ishlayotgan workload'lar keyingi deploy'da to'xtashi mumkin. Avval `warn` va `audit`, keyin `enforce`.
- **Sandbox runtime bor, deb tekshirmaslik.** gVisor yoki Kata kabi qatlam riskni kamaytiradi, lekin qaysi pod'lar haqiqatan unda ishlashini tasdiqlang.

## Himoyachi nuqtai nazaridan

Eng arzon himoya pod yaratilishidan oldin: Pod Security Admission yoki policy engine (DevOps kursining 116 va 118-darslari). `audit` rejimi buzilishni rad etmay, audit log'ga `pod-security.kubernetes.io/audit-violations` annotatsiyasini yozadi: bu SOC uchun tayyor signal. Klaster egasi mavjud holatni quyidagicha inventarizatsiya qiladi:

```bash
# privileged konteyneri bor pod'lar
kubectl get pods -A -o json | jq -r '.items[] | select(any(.spec.containers[]; .securityContext.privileged == true)) | "\(.metadata.namespace)/\(.metadata.name)"'
# hostPath ishlatadigan pod'lar va yo'llar
kubectl get pods -A -o json | jq -r '.items[] | .metadata as $m | .spec.volumes[]? | select(.hostPath) | "\($m.namespace)/\($m.name) \(.hostPath.path)"'
# enforce yoqilsa nima buziladi (hech narsa o'zgarmaydi)
kubectl label --dry-run=server --overwrite ns ci pod-security.kubernetes.io/enforce=baseline
```

Ishlash vaqtida kuzatiladigan hodisalar: yangi privileged yoki `hostPath` pod yaratilishi (audit log'da `create pods`, so'rov tanasi yozilsa maydonlar ko'rinadi), build node'ida kutilmagan konteynerlar paydo bo'lishi, agent pod'ida `pods/exec` chaqiruvlari. Audit log sozlamasi 71-darsda batafsil.

Mustahkamlash tartibi: privileged va soket ulanishlarini olib tashlash; `baseline` ni hamma namespace'da `enforce`, `restricted` ni `warn`; istisnolarni ro'yxatga olib, egasi va muddati bilan saqlash; sezgir workload'larni alohida node pool'ga ajratish. Hisobotda har topilma uchun maydon, ta'sir, tuzatish va retest usuli yoziladi.

## Xulosa

- Konteyner host kernelidagi cheklangan jarayon; manifestdagi bitta qator bu cheklovni olib tashlashi mumkin.
- Eng og'ir belgilar: `privileged`, runtime soketi, `hostPath: /`, host namespace bilan birga keladigan kuchli capability.
- Capability va mount'lar birikmada baholanadi; egasi, ochiqligi va node'dagi qo'shnilar og'irlikni belgilaydi.
- Pod Security Standards sub'ektiv bahoni tekshiriladigan mezonga aylantiradi; retest shu mezon bilan qilinadi.
- Audit dalil, xavf va tuzatish bilan tugaydi: chiqib ketish qadamlari sinalmaydi va yozilmaydi.
