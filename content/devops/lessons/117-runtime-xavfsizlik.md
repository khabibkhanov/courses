---
n: 117
slug: runtime-xavfsizlik
title: "Konteyner runtime xavfsizligi: securityContext, capabilities, seccomp va read-only rootfs"
summary: "Pod ichidagi jarayon node'da nima qila oladi va uni qanday toraytirish kerak. `securityContext` maydonlari: `runAsNonRoot`, `runAsUser`, `allowPrivilegeEscalation` (no_new_privs), `readOnlyRootFilesystem`, `capabilities` (drop ALL, add), `seccompProfile` (RuntimeDefault, Localhost, Unconfined), `privileged`. k3s'da `plain` va `hardened` pod'lar `kubectl exec` bilan solishtiriladi: `/proc/1/status` dagi CapEff, CapBnd, NoNewPrivs va Seccomp maydonlari, `touch` bilan read-only rootfs, faqat seccomp `unshare -U` ni to'sishi, root bo'lmagan foydalanuvchi uchun `add: NET_BIND_SERVICE` effective to'plamga tushmasligi, `runAsNonRoot` bilan root image'ning ishga tushmasligi va `baseline` namespace'ida `privileged` pod'ning rad etilishi. Laboratoriya: capability bitmask'ini ochish, restricted profilga bosqichma-bosqich o'tish, effective to'plam modeli va pod'ni restricted'ga moslovchi funksiya."
duration: 65
sources:
  - id: k8s-security-context
    note: "`securityContext` maydonlari, `allowPrivilegeEscalation` va `no_new_privs`, `readOnlyRootFilesystem`, capabilities qo'shish, `seccompProfile` va `localhostProfile`"
  - id: k8s-seccomp
    note: "`RuntimeDefault` va `Localhost` profillari, `seccompDefault` sozlanmagan bo'lsa default `Unconfined`"
  - id: man-capabilities
    note: "Capability'lar to'plamlari (permitted, effective, bounding, ambient) va non-root jarayonda ularning xatti-harakati"
  - id: k8s-pss
    note: "Baseline'da ruxsat etilgan capability ro'yxati, restricted talablari (drop ALL, seccomp, non-root, allowPrivilegeEscalation)"
quiz:
  - q: "Pod root sifatida ishlaydi, default capability'lar bor, `securityContext`da faqat `seccompProfile: RuntimeDefault` berilgan. `unshare -U true` shu pod'da xato beradi, oddiy (`seccompProfile`siz) pod'da esa ishlaydi. Nima uchun?"
    options:
      - "`RuntimeDefault` default capability'larni, jumladan `CAP_SYS_ADMIN` ni, olib tashlaydi"
      - "Default seccomp profili user namespace ochadigan syscall'ni `CAP_SYS_ADMIN`siz to'sadi"
      - "`unshare` binary'si faqat `Unconfined` pod'larning filesystem'iga ulanadi"
      - "`RuntimeDefault` `runAsNonRoot` ni yoqib, jarayonni root bo'lmagan uid'ga o'tkazadi"
    answer: 1
    explain: "Laboratoriyada ikkala pod'da CapEff `a80425fb`, farqi faqat `Seccomp: 0` va `Seccomp: 2`. seccomp syscall filtri, capability'lar esa boshqa mexanizm: ular bir-birini to'ldiradi. Default'da (`seccompDefault` yoqilmagan bo'lsa) pod `Unconfined`, ya'ni filtrsiz."
  - q: "Konteyner `runAsUser: 10001`, `capabilities: { drop: [\"ALL\"], add: [\"NET_BIND_SERVICE\"] }` bilan ishga tushdi. `/proc/1/status` da `CapBnd: 0000000000000400`, `CapEff: 0000000000000000`. Bu nimani anglatadi?"
    options:
      - "Jarayon 80-portni capability tufayli ochadi, chunki `add` uni effective qiladi"
      - "Runtime xatosi: `CapBnd` da bor capability `CapEff` da ham chiqishi shart edi"
      - "Capability faqat bounding to'plamda: non-root jarayonda u ta'sir qilmaydi"
      - "PSA `add` ro'yxatini ishga tushishda o'chirib, effective to'plamni tozalagan"
    answer: 2
    explain: "Bounding to'plam yuqori chegara, effective to'plam esa jarayon hozir ishlata oladigan huquqlar. Root bo'lmagan uid'da `execve` effective to'plamni tozalaydi, ambient esa Kubernetes'da o'rnatilmaydi. Bu klasterda 1024 dan past portga baribir ulanish mumkin, chunki `ip_unprivileged_port_start` 0: ya'ni portga bog'liq muammo capability bilan emas, sysctl bilan hal bo'ladi."
  - q: "Ilova `readOnlyRootFilesystem: true` bilan joriy qilindi va darhol `Error`, keyin `CrashLoopBackOff`. Log: `can't create /var/run/app.pid: Read-only file system`. To'g'ri tuzatish qaysi?"
    options:
      - "`readOnlyRootFilesystem: false` qilish: barqarorlik uchun himoyadan voz kechish"
      - "Pod'ni `privileged` qilish, shunda jarayon read-only cheklovini chetlab o'tadi"
      - "`runAsUser: 0` berish, chunki root read-only rootfs'ga ham yoza oladi"
      - "Ilova yozadigan yo'llarga (`/var/run`, `/tmp`) `emptyDir` volume ulab qo'yish"
    answer: 3
    explain: "Read-only rootfs hujumchi binary almashtirishi yoki skript tashlashini qiyinlashtiradi. Ilovaning legitim yozuvlari uchun alohida yozuvli volume (`emptyDir`, kerak bo'lsa `medium: Memory`) ulanadi. `readOnlyRootFilesystem`ni o'chirish yoki huquqni kengaytirish muammoni emas, himoyani olib tashlaydi."
  - q: "Pod `restricted` profildan o'tdi (PSA `enforce: restricted`). Quyidagilardan qaysi biri shundan kelib chiqadi?"
    options:
      - "Root filesystem read-only qilingan va ilova unga yoza olmaydi"
      - "Pod non-root, seccomp'li, escalation va ortiqcha capability'siz"
      - "Pod hech qanday Secret'ni env yoki volume orqali ulay olmaydi"
      - "Pod'ning image'i ishonchli identity bilan imzolangan va tekshirilgan"
    answer: 1
    explain: "Restricted talablari: non-root, `allowPrivilegeEscalation: false`, `drop: [\"ALL\"]` (faqat `NET_BIND_SERVICE` qo'shish mumkin), seccomp, cheklangan volume turlari. `readOnlyRootFilesystem` talab emas (laboratoriyada 4-qadamda buzilish 0 bo'ldi, 5-qadam hech narsani o'zgartirmadi): uni alohida qo'yish kerak. Image imzosi 118-dars mavzusi."
  - q: "Developer `runAsNonRoot: true` qo'ydi, lekin image `USER`siz yig'ilgan (root). Pod'da nima ko'rinadi?"
    options:
      - "Pod ishga tushadi: kubelet jarayonni avtomatik non-root uid'ga o'tkazadi"
      - "Pod ishga tushadi, lekin `kubectl exec` root sifatida kirishni rad etadi"
      - "Pod `Running` bo'ladi, lekin API server so'rovlarini root uchun rad etadi"
      - "`CreateContainerConfigError`: kubelet bunday konteynerni umuman boshlamaydi"
    answer: 3
    explain: "`runAsNonRoot` foydalanuvchini o'zgartirmaydi, faqat tekshiradi: image root bo'lsa kubelet konteynerni yaratmaydi. Yechim: image'da raqamli `USER` (22-dars) yoki `runAsUser`. Raqamli bo'lmagan `USER` nomini kubelet tekshira olmaydi, shuning uchun `runAsUser` ni raqam bilan berish ishonchliroq."
  - q: "`allowPrivilegeEscalation: false` konteynerda `NoNewPrivs: 1` ko'rsatdi. U aynan nimani to'xtatadi?"
    options:
      - "`execve` orqali (setuid, fayl capability) ko'proq huquq olishni"
      - "Konteyner ichida `kubectl exec` bilan har qanday jarayon ochishni"
      - "Pod ServiceAccount'i orqali API'da yangi privileged pod yaratishni"
      - "Root jarayonning `setuid` chaqirib non-root foydalanuvchiga o'tishini"
    answer: 0
    explain: "Bu `no_new_privs` bayrog'i: bir marta yoqilgach, `setuid` binary yoki fayl capability yangi huquq bermaydi. Agar maydon berilmasa, hujjat bo'yicha default `true` (ya'ni huquq oshishiga ruxsat). `privileged` yoki `CAP_SYS_ADMIN` bilan birga `false` ni berib bo'lmaydi."
  - q: "`baseline` PSA namespace'iga `privileged: true` va `hostPID: true` bilan pod yuborildi. API server nima qaytaradi?"
    options:
      - "Pod yaratiladi, `baseline` buzilishi faqat `warn` xabarida ko'rsatiladi"
      - "Pod obyekti yaratiladi, lekin scheduler uni `Pending` holatida ushlab turadi"
      - "`Forbidden`: `violates PodSecurity \"baseline:latest\"` xatosi qaytib, pod yaratilmaydi"
      - "Pod yaratiladi, `privileged` va `hostPID` maydonlari esa jimgina o'chiriladi"
    answer: 2
    explain: "Baseline `privileged` va host namespace'larni taqiqlaydi, `enforce` rejimida bu pod'ni rad etadi (laboratoriyada xuddi shu xabar). Privileged konteyner host'ning deyarli hamma capability va qurilmalariga ega, shuning uchun konteyner chegarasi amalda yo'qoladi."
task:
  title: "Pod'ni restricted profilga moslash"
  prompt: |
    `hardenPod(pod)` funksiyasini yozing: Pod obyektini oladi va `restricted` profilga mos nusxasini qaytaradi. Kiruvchi obyektni o'zgartirmang.

    Talablar:

    - Pod darajasida: `runAsNonRoot: true`, `runAsUser` (berilgan bo'lsa saqlang, bo'lmasa `10001`), `seccompProfile.type: RuntimeDefault`.
    - Har konteyner (`initContainers` ham) uchun: `privileged: false`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]`. `capabilities.add` dan faqat `NET_BIND_SERVICE` qolsin.
    - Read-only rootfs ilovani buzmasligi uchun `/tmp` ga `tmp` nomli `emptyDir` ulang (konteynerda `/tmp` ulangan bo'lmasa), volume bir marta qo'shilsin.

    Starter faqat `runAsNonRoot` ni qo'yadi. Testlar `ops.policy.podSecurity(..., "restricted")` bilan tekshiradi.
  lang: ts
  starter: |
    // Pod obyektini `restricted` profilga mos qilib qaytaradi. Kiruvchi obyektni o'zgartirmang.
    function hardenPod(pod: any): any {
      const p = JSON.parse(JSON.stringify(pod));
      p.spec.securityContext = { ...p.spec.securityContext, runAsNonRoot: true };
      // TODO: seccomp, runAsUser (agar yo'q bo'lsa 10001), har konteyner uchun allowPrivilegeEscalation,
      //       readOnlyRootFilesystem, capabilities (drop ALL; faqat NET_BIND_SERVICE add qolishi mumkin),
      //       privileged olib tashlash va yozish kerak bo'lgan /tmp uchun emptyDir
      return p;
    }

    const pod = { apiVersion: "v1", kind: "Pod", metadata: { name: "api" },
      spec: { containers: [{ name: "app", image: "ingest-api:1.4", securityContext: { privileged: true, capabilities: { add: ["SYS_ADMIN"] } } }] } };
    const out = hardenPod(pod);
    console.log("restricted:", ops.policy.podSecurity(out, "restricted").allowed);
    console.log(ops.policy.podSecurity(out, "restricted").message || "buzilish yo'q");
  solution: |
    function hardenPod(pod: any): any {
      const p = JSON.parse(JSON.stringify(pod));
      const sc = p.spec.securityContext ?? {};
      p.spec.securityContext = { ...sc, runAsNonRoot: true, runAsUser: sc.runAsUser ?? 10001, seccompProfile: { type: "RuntimeDefault" } };
      let needTmp = false;
      for (const c of [...(p.spec.initContainers ?? []), ...p.spec.containers]) {
        const cs = c.securityContext ?? {};
        const add = (cs.capabilities?.add ?? []).filter((x: string) => x === "NET_BIND_SERVICE");
        c.securityContext = { ...cs, privileged: false, allowPrivilegeEscalation: false, readOnlyRootFilesystem: true,
          capabilities: { drop: ["ALL"], ...(add.length ? { add } : {}) } };
        c.volumeMounts = c.volumeMounts ?? [];
        if (!c.volumeMounts.some((m: any) => m.mountPath === "/tmp")) { c.volumeMounts.push({ name: "tmp", mountPath: "/tmp" }); needTmp = true; }
      }
      if (needTmp && !(p.spec.volumes ?? []).some((v: any) => v.name === "tmp")) p.spec.volumes = [...(p.spec.volumes ?? []), { name: "tmp", emptyDir: {} }];
      return p;
    }

    const pod = { apiVersion: "v1", kind: "Pod", metadata: { name: "api" },
      spec: { containers: [{ name: "app", image: "ingest-api:1.4", securityContext: { privileged: true, capabilities: { add: ["SYS_ADMIN"] } } }] } };
    const out = hardenPod(pod);
    console.log("restricted:", ops.policy.podSecurity(out, "restricted").allowed);
    console.log(ops.policy.podSecurity(out, "restricted").message || "buzilish yo'q");
  solutionNotes: |
    - Chuqur nusxa (`JSON.parse(JSON.stringify(...))`) kiruvchi obyektni saqlaydi; keyin hammasi nusxa ustida.
    - Konteyner darajasidagi mavjud sozlamalarni `...cs` bilan saqlab, faqat xavfsizlik maydonlarini ustidan yozamiz. `capabilities` esa butunlay qayta quriladi: `add` dan faqat `NET_BIND_SERVICE` o'tadi.
    - Pod darajasida `runAsUser ?? 10001`: foydalanuvchi o'zi tanlagan UID saqlanadi. `runAsNonRoot` yolg'iz yetmaydi, chunki image `USER`siz bo'lsa kubelet konteynerni boshlamaydi.
    - `readOnlyRootFilesystem` restricted talabi emas, lekin ilovani buzmaslik uchun `/tmp` ga `emptyDir` kerak. Volume nomi takrorlanmasligi uchun `needTmp` va mavjudlik tekshiruvi bor.
    - Init konteynerlar ham tekshiriladi, shuning uchun `[...initContainers, ...containers]`.
  checklist:
    - "Kiruvchi obyekt o'zgarmaydi (chuqur nusxa)"
    - "Pod darajasi: runAsNonRoot, runAsUser, seccomp RuntimeDefault"
    - "Har konteyner (init ham): privileged false, allowPrivilegeEscalation false, readOnlyRootFilesystem, drop ALL"
    - "Faqat NET_BIND_SERVICE add qolishi mumkin; /tmp uchun emptyDir bir marta qo'shiladi"
---

## Muammo

`ingest-api` image'i `node:22` asosida, `USER` ko'rsatilmagan: jarayon konteynerda root (uid 0). Dasturchi "ichkarida root, bu faqat konteyner-ku" deb o'ylaydi. Keyin dependency'dagi zaiflik orqali masofadan kod bajarish (RCE) topiladi. Hujumchi jarayon ichida: root, yozish mumkin bo'lgan fayl tizimi, 14 ta Linux capability, filtrsiz syscall'lar. U `/usr/local/bin/node`ni almashtiradi, `/tmp`ga skript tashlaydi, `unshare` bilan yangi namespace ochadi va yadroning (kernel) bir nechta sirtini sinaydi. Konteyner chegarasi (namespace va cgroup, 7-dars) buzilmagan, lekin hujumchining qo'lida ortiqcha qurol bor.

Runtime xavfsizligi savoli: **jarayon node'da nima qila oladi**, va uni ilova ishlashi uchun zarur minimumgacha qanday toraytirish kerak. Javob `securityContext` maydonlarida: kim sifatida (`runAsUser`), qanday huquqlar bilan (`capabilities`), qanday syscall'lar bilan (`seccompProfile`), yozish mumkinmi (`readOnlyRootFilesystem`) va huquq oshirish mumkinmi (`allowPrivilegeEscalation`). Bu darsda har bir maydon real pod'da `/proc/1/status` orqali o'lchanadi.

## Asosiy g'oya

### Qatlamli himoya

Hech bir sozlama yolg'iz yetarli emas. Ular bir-birining bo'shlig'ini yopadi:

| Qatlam | Maydon | Nimani cheklaydi |
|---|---|---|
| Foydalanuvchi | `runAsNonRoot`, `runAsUser`, `runAsGroup` | uid 0 huquqlari (fayl egaligi, capability'larning effective bo'lishi) |
| Huquq oshirish | `allowPrivilegeEscalation: false` | setuid binary va fayl capability orqali ko'proq huquq olish (`no_new_privs`) |
| Capability | `capabilities.drop`, `add` | root huquqining bo'laklari (`CAP_NET_ADMIN`, `CAP_SYS_ADMIN`, ...) |
| Syscall | `seccompProfile` | yadroga chaqiriladigan syscall'lar |
| Fayl tizimi | `readOnlyRootFilesystem` | image fayllarini o'zgartirish, skript tashlash |
| Izolyatsiyani yechish | `privileged`, `hostPID`, `hostNetwork`, `hostPath` | (taqiqlash kerak: ular chegarani olib tashlaydi) |

Bu maydonlar pod darajasida (`spec.securityContext`) va konteyner darajasida (`spec.containers[].securityContext`) beriladi; konteynerdagisi pod'dagini bosadi. Ba'zilari faqat bir darajada: `capabilities`, `allowPrivilegeEscalation`, `readOnlyRootFilesystem`, `privileged` konteyner darajasida.

### Capability'lar (Linux kursining 86-darsida batafsil)

Root huquqi yadroda ~40 ta alohida bo'lakka bo'lingan. Konteyner runtime'i (containerd) jarayonga **default to'plam** beradi: bu klasterda 14 ta capability (`CapBnd a80425fb`: `CHOWN`, `DAC_OVERRIDE`, `FOWNER`, `FSETID`, `KILL`, `SETGID`, `SETUID`, `SETPCAP`, `NET_BIND_SERVICE`, `NET_RAW`, `SYS_CHROOT`, `MKNOD`, `AUDIT_WRITE`, `SETFCAP`). `CAP_SYS_ADMIN`, `NET_ADMIN`, `SYS_PTRACE`, `SYS_MODULE` default'da yo'q: ularni `add` bilan qo'shish pod'ni efektiv "yarim privileged" qiladi.

Muhim to'plamlar (`man 7 capabilities`): **bounding** (yuqori chegara), **permitted**, **effective** (jarayon hozir ishlatadigan) va **ambient** (non-root jarayonga `execve` dan keyin ham saqlanadigan). Kubernetes `drop` va `add` bilan runtime'ga bounding to'plamni aytadi. Root uid'da effective to'plam bounding'ga teng bo'ladi, **root bo'lmagan uid'da esa effective to'plam bo'sh**, chunki Kubernetes ambient capability o'rnatmaydi. Demak `runAsUser: 10001` + `add: [NET_BIND_SERVICE]` bounding'ga kiradi, lekin jarayon uni ishlata olmaydi (pastda o'lchanadi).

`drop: ["ALL"]` default to'plamni to'liq olib tashlaydi, keyin `add` bilan kerakli bo'lakni qaytarasiz. Restricted profil aynan shuni talab qiladi: `drop: ["ALL"]` va `add` faqat `NET_BIND_SERVICE` bo'lishi mumkin.

### seccomp: syscall filtri (Linux kursining 90-darsida batafsil)

seccomp jarayonga ruxsat berilgan syscall'lar ro'yxatini beradi. `type: RuntimeDefault` konteyner runtime'ining default profili: odatiy ilovalar uchun kerakli syscall'lar ochiq, xavfli yoki kamdan-kam kerak bo'ladiganlari yopiq. `type: Localhost` node'dagi maxsus profil fayli (`localhostProfile`) bilan, `Unconfined` esa filtrsiz. Hujjat: kubelet'da `seccompDefault` yoqilmagan bo'lsa, `seccompProfile` ko'rsatilmagan pod'ning default'i **`Unconfined`**. Ko'pchilik klasterlarda shunday, shuning uchun har pod'da `RuntimeDefault`ni aniq yozish xavfsizroq.

### allowPrivilegeEscalation va no_new_privs

`allowPrivilegeEscalation: false` konteyner jarayonida Linux `no_new_privs` bayrog'ini o'rnatadi: `execve` setuid binary yoki fayl capability'si orqali ota jarayondan ko'p huquq bera olmaydi. Hujjat: maydon berilmasa default `true`. Uni `privileged: true` yoki `CAP_SYS_ADMIN` bilan birga `false` qilib bo'lmaydi.

### readOnlyRootFilesystem

Konteynerning root fayl tizimi (image qatlamlari) read-only ulanadi. Hujumchi binary'ni almashtira olmaydi, skript tashlay olmaydi. Ilovaning legitim yozuvlari (vaqtinchalik fayllar, PID fayl, kesh) uchun alohida yozuvli volume (`emptyDir`) ulanadi: yozuv faqat shu katalogga mumkin bo'ladi.

## Chuqurroq: nozik joylar

**`runAsNonRoot` foydalanuvchini o'zgartirmaydi, faqat tekshiradi.** Kubelet konteyner yaratishdan oldin image'ning foydalanuvchisini ko'radi: root bo'lsa konteyner ishga tushmaydi (`CreateContainerConfigError`). `USER node` kabi **nomli** foydalanuvchini kubelet raqamga aylantira olmaydi: manba kodida xabar `image has non-numeric user (...), cannot verify user is non-root`. Shuning uchun Dockerfile'da `USER 10001` yoki manifestda `runAsUser: 10001` yozing (22-dars).

**PSS restricted va read-only rootfs.** Restricted profil non-root, `allowPrivilegeEscalation: false`, `drop: ["ALL"]` va seccomp'ni talab qiladi, `readOnlyRootFilesystem`ni emas. Restricted'dan o'tgan pod yozuvli rootfs bilan bo'lishi mumkin: uni alohida yoqasiz (laboratoriyada ham ko'rinadi).

**Port 80 va capability.** Klassik tushuncha: 1024 dan past portni ochish uchun `NET_BIND_SERVICE` kerak. Bu klasterda `/proc/sys/net/ipv4/ip_unprivileged_port_start` qiymati 0, ya'ni root bo'lmagan jarayon ham 80-portga ulana oladi. Sysctl node va runtime'ga bog'liq: hujjatga tayanib `NET_BIND_SERVICE` yozish ham, uni tashlab yuborish ham xavfsiz emas: xatti-harakatni o'z klasteringizda tekshiring yoki ilovani 8080 da tinglatib, Service'da 80 ga map qiling (63-dars).

**`privileged: true` va host namespace'lar.** Privileged konteyner deyarli barcha capability va qurilmalarni oladi va ko'p himoya (seccomp, cheklangan qurilmalar) o'chadi. `hostPID`, `hostNetwork` va `hostPath` node'ning jarayon, tarmoq va fayllarini ochadi. Baseline profil shularni taqiqlaydi (116-dars).

**Pod darajasidagi qo'shimchalar.** `fsGroup` (volume egaligi), `supplementalGroups`, `sysctls`, SELinux va AppArmor profillari ham `securityContext`da; ularni bu darsda sinamadik.

## Misol: laboratoriya

Birinchi tajriba: `/proc/<pid>/status` dagi `CapEff` kabi maydonlar o'n oltilik bitmask. Laboratoriyada uni capability nomlariga ochamiz (raqamlar `linux/capability.h` tartibida). Quyidagi uchta qiymat keyingi bo'limdagi real pod'lardan olingan.

```ops run
// Linux capability raqamlari (linux/capability.h): bit tartibi shu ro'yxat tartibi.
const CAPS = ["CHOWN", "DAC_OVERRIDE", "DAC_READ_SEARCH", "FOWNER", "FSETID", "KILL", "SETGID", "SETUID", "SETPCAP", "LINUX_IMMUTABLE",
  "NET_BIND_SERVICE", "NET_BROADCAST", "NET_ADMIN", "NET_RAW", "IPC_LOCK", "IPC_OWNER", "SYS_MODULE", "SYS_RAWIO", "SYS_CHROOT", "SYS_PTRACE",
  "SYS_PACCT", "SYS_ADMIN", "SYS_BOOT", "SYS_NICE", "SYS_RESOURCE", "SYS_TIME", "SYS_TTY_CONFIG", "MKNOD", "LEASE", "AUDIT_WRITE",
  "AUDIT_CONTROL", "SETFCAP", "MAC_OVERRIDE", "MAC_ADMIN", "SYSLOG", "WAKE_ALARM", "BLOCK_SUSPEND", "AUDIT_READ", "PERFMON", "BPF", "CHECKPOINT_RESTORE"];
const decode = (hex: string) => CAPS.filter((_, i) => (BigInt("0x" + hex) >> BigInt(i)) & 1n);
// PSS baseline ruxsat bergan 13 ta capability (Kubernetes hujjati)
const BASELINE = ["AUDIT_WRITE", "CHOWN", "DAC_OVERRIDE", "FOWNER", "FSETID", "KILL", "MKNOD", "NET_BIND_SERVICE", "SETFCAP", "SETGID", "SETPCAP", "SETUID", "SYS_CHROOT"];
// /proc/1/status dan: oddiy pod (CapEff) va drop ALL bilan pod
for (const [nom, hex] of [["oddiy pod", "00000000a80425fb"], ["drop ALL", "0000000000000000"], ["drop ALL + NET_BIND_SERVICE", "0000000000000400"]]) {
  const caps = decode(hex);
  console.log(nom.padEnd(28), hex, caps.length + " ta");
}
const def = decode("00000000a80425fb");
console.log("default to'plam:", def.join(" "));
console.log("baseline ro'yxatidan tashqari:", def.filter((c) => !BASELINE.includes(c)));
console.log("default'da yo'q, xavfli:", ["SYS_ADMIN", "NET_ADMIN", "SYS_PTRACE", "SYS_MODULE"].filter((c) => !def.includes(c)).join(" "));
```

```text
oddiy pod                    00000000a80425fb 14 ta
drop ALL                     0000000000000000 0 ta
drop ALL + NET_BIND_SERVICE  0000000000000400 1 ta
default to'plam: CHOWN DAC_OVERRIDE FOWNER FSETID KILL SETGID SETUID SETPCAP NET_BIND_SERVICE NET_RAW SYS_CHROOT MKNOD AUDIT_WRITE SETFCAP
baseline ro'yxatidan tashqari: [
  "NET_RAW"
]
default'da yo'q, xavfli: SYS_ADMIN NET_ADMIN SYS_PTRACE SYS_MODULE
```

Default to'plamda 14 ta capability, ulardan 13 tasi PSS baseline ro'yxatida; faqat `NET_RAW` ro'yxatdan tashqarida (u ping uchun raw socket ochadi, shuningdek ARP/paket soxtalashtirishga imkon beradi). Baseline faqat `add` bilan *qo'shilishni* tekshiradi, shuning uchun default to'plamli oddiy pod baseline'dan o'tadi. `SYS_ADMIN` va `NET_ADMIN` default'da yo'q: ularni `add` bilan so'ragan pod baseline'dan o'tmaydi.

Ikkinchi tajriba: restricted profilga bosqichma-bosqich. Bitta pod, har qadamda bitta maydon qo'shamiz va laboratoriya buzilishlarni qaytaradi.

```ops run
const base: any = { apiVersion: "v1", kind: "Pod", metadata: { name: "api" }, spec: { containers: [{ name: "app", image: "ingest-api:1.4" }] } };
const clone = () => JSON.parse(JSON.stringify(base));
const steps: [string, (p: any) => void][] = [
  ["0. hech narsa", () => {}],
  ["1. + runAsNonRoot", (p) => { p.spec.securityContext = { ...p.spec.securityContext, runAsNonRoot: true, runAsUser: 10001 }; }],
  ["2. + seccomp RuntimeDefault", (p) => { p.spec.securityContext.seccompProfile = { type: "RuntimeDefault" }; }],
  ["3. + allowPrivilegeEscalation=false", (p) => { p.spec.containers[0].securityContext = { allowPrivilegeEscalation: false }; }],
  ["4. + drop ALL", (p) => { p.spec.containers[0].securityContext.capabilities = { drop: ["ALL"] }; }],
  ["5. + readOnlyRootFilesystem", (p) => { p.spec.containers[0].securityContext.readOnlyRootFilesystem = true; }],
];
const p = clone();
ops.table(steps.map(([nom, fn]) => {
  fn(p);
  const r = ops.policy.podSecurity(p, "restricted");
  return { qadam: nom, restricted_buzilish: r.violations.length, buzilganlar: r.violations.map((v) => v.check).join(",") };
}));
```

```text
 qadam                               | restricted_buzilish | buzilganlar
-------------------------------------+---------------------+-----------------------------------------------------------------------------------------
 0. hech narsa                       | 4                   | allowPrivilegeEscalation,capabilities_restricted,runAsNonRoot,seccompProfile_restricted
 1. + runAsNonRoot                   | 3                   | allowPrivilegeEscalation,capabilities_restricted,seccompProfile_restricted
 2. + seccomp RuntimeDefault         | 2                   | allowPrivilegeEscalation,capabilities_restricted
 3. + allowPrivilegeEscalation=false | 1                   | capabilities_restricted
 4. + drop ALL                       | 0                   |
 5. + readOnlyRootFilesystem         | 0                   |
```

Har maydon bittadan buzilishni yopadi va 4-qadamda nolga yetadi. 5-qadam (`readOnlyRootFilesystem`) restricted natijasini o'zgartirmadi: u profil talabi emas, shuning uchun uni profilga ishonib o'tkazib yuborish mumkin. Qarshi talabnoma sifatida har deployment shablonida u aniq yozilishi kerak.

Uchinchi tajriba: `add` va `drop` natijada qaysi to'plamlarni beradi. Modelning qoidasi: root bo'lmagan uid'da effective to'plam bo'sh. Hamma qiymatlar keyingi bo'limdagi real pod'larda tasdiqlangan (qiymatlar mos).

```ops run
// Konteyner runtime default to'plamidan (CapBnd a80425fb) boshlab: drop, keyin add. "ALL" hamma narsani olib tashlaydi.
const CAPS = ["CHOWN", "DAC_OVERRIDE", "DAC_READ_SEARCH", "FOWNER", "FSETID", "KILL", "SETGID", "SETUID", "SETPCAP", "LINUX_IMMUTABLE",
  "NET_BIND_SERVICE", "NET_BROADCAST", "NET_ADMIN", "NET_RAW", "IPC_LOCK", "IPC_OWNER", "SYS_MODULE", "SYS_RAWIO", "SYS_CHROOT", "SYS_PTRACE",
  "SYS_PACCT", "SYS_ADMIN", "SYS_BOOT", "SYS_NICE", "SYS_RESOURCE", "SYS_TIME", "SYS_TTY_CONFIG", "MKNOD", "LEASE", "AUDIT_WRITE",
  "AUDIT_CONTROL", "SETFCAP", "MAC_OVERRIDE", "MAC_ADMIN", "SYSLOG", "WAKE_ALARM", "BLOCK_SUSPEND", "AUDIT_READ", "PERFMON", "BPF", "CHECKPOINT_RESTORE"];
const toHex = (caps: string[]) => caps.reduce((m, c) => m | (1n << BigInt(CAPS.indexOf(c))), 0n).toString(16).padStart(16, "0");
const DEFAULT = ["CHOWN", "DAC_OVERRIDE", "FOWNER", "FSETID", "KILL", "SETGID", "SETUID", "SETPCAP", "NET_BIND_SERVICE", "NET_RAW", "SYS_CHROOT", "MKNOD", "AUDIT_WRITE", "SETFCAP"];
function bounding(add: string[] = [], drop: string[] = []) {
  const base = drop.includes("ALL") ? [] : DEFAULT.filter((c) => !drop.includes(c));
  return [...new Set([...base, ...add])];
}
// Effective to'plam: root bo'lmagan uchun (ambient yo'q) bo'sh, root uchun bounding'ga teng.
const effective = (bnd: string[], uid: number) => (uid === 0 ? bnd : []);
const cases: [string, string[], string[], number][] = [
  ["hech narsa, root", [], [], 0],
  ["hech narsa, uid 10001", [], [], 10001],
  ["drop ALL, root", [], ["ALL"], 0],
  ["drop ALL + add NET_BIND_SERVICE, root", ["NET_BIND_SERVICE"], ["ALL"], 0],
  ["drop ALL + add NET_BIND_SERVICE, uid 10001", ["NET_BIND_SERVICE"], ["ALL"], 10001],
];
ops.table(cases.map(([nom, add, drop, uid]) => {
  const b = bounding(add, drop);
  return { holat: nom, CapBnd: toHex(b), CapEff: toHex(effective(b, uid)) };
}));
```

```text
 holat                                      | CapBnd           | CapEff
--------------------------------------------+------------------+------------------
 hech narsa, root                           | 00000000a80425fb | 00000000a80425fb
 hech narsa, uid 10001                      | 00000000a80425fb | 0000000000000000
 drop ALL, root                             | 0000000000000000 | 0000000000000000
 drop ALL + add NET_BIND_SERVICE, root      | 0000000000000400 | 0000000000000400
 drop ALL + add NET_BIND_SERVICE, uid 10001 | 0000000000000400 | 0000000000000000
```

Eng muhim qatorlar: oxirgi ikkitasi. Root uchun `drop ALL` + `add NET_BIND_SERVICE` bounding va effective'da `0400`; non-root uchun bounding'da `0400`, effective'da `0`. Ya'ni "non-root + capability add" kombinatsiyasi ko'pincha kutilgan natijani bermaydi. Bu o'quv modeli (`bounding` va `effective` funksiyalari ikki soddalashtirish bilan: ambient yo'q, setuid/fayl capability yo'q), real tizim natijasi keyingi bo'limda.

### Mashq: pod'ni restricted profilga moslash

`hardenPod` funksiyasi pod obyektini oladi va restricted profildan o'tadigan nusxasini qaytaradi, shu bilan birga read-only rootfs uchun `/tmp`ga `emptyDir` ulaydi.

```ops run
// Pod obyektini `restricted` profilga mos qilib qaytaradi. Kiruvchi obyektni o'zgartirmang.
function hardenPod(pod: any): any {
  const p = JSON.parse(JSON.stringify(pod));
  p.spec.securityContext = { ...p.spec.securityContext, runAsNonRoot: true };
  // TODO: seccomp, runAsUser (agar yo'q bo'lsa 10001), har konteyner uchun allowPrivilegeEscalation,
  //       readOnlyRootFilesystem, capabilities (drop ALL; faqat NET_BIND_SERVICE add qolishi mumkin),
  //       privileged olib tashlash va yozish kerak bo'lgan /tmp uchun emptyDir
  return p;
}

const pod = { apiVersion: "v1", kind: "Pod", metadata: { name: "api" },
  spec: { containers: [{ name: "app", image: "ingest-api:1.4", securityContext: { privileged: true, capabilities: { add: ["SYS_ADMIN"] } } }] } };
const out = hardenPod(pod);
console.log("restricted:", ops.policy.podSecurity(out, "restricted").allowed);
console.log(ops.policy.podSecurity(out, "restricted").message || "buzilish yo'q");
```

```ops test
const mk = (c: any, spec: any = {}) => ({ apiVersion: "v1", kind: "Pod", metadata: { name: "t" }, spec: { ...spec, containers: [{ name: "app", image: "x:1", ...c }] } });
const ok = (p: any) => ops.policy.podSecurity(hardenPod(p), "restricted").allowed;
check("oddiy pod restricted'dan o'tadi", () => ok(mk({})));
check("privileged va SYS_ADMIN olib tashlanadi", () => { const o = hardenPod(mk({ securityContext: { privileged: true, capabilities: { add: ["SYS_ADMIN"] } } })).spec.containers[0].securityContext; return o.privileged !== true && !(o.capabilities.add ?? []).includes("SYS_ADMIN") && o.capabilities.drop.includes("ALL"); });
check("NET_BIND_SERVICE saqlanadi, NET_RAW olib tashlanadi", () => { const a = hardenPod(mk({ securityContext: { capabilities: { add: ["NET_BIND_SERVICE", "NET_RAW"] } } })).spec.containers[0].securityContext.capabilities.add; return a.length === 1 && a[0] === "NET_BIND_SERVICE"; });
check("berilgan runAsUser saqlanadi, bo'lmasa 10001", () => hardenPod(mk({}, { securityContext: { runAsUser: 2000 } })).spec.securityContext.runAsUser === 2000 && hardenPod(mk({})).spec.securityContext.runAsUser === 10001);
check("init konteyner ham tekshiriladi va /tmp bir marta ulanadi", () => { const p = mk({}); (p.spec as any).initContainers = [{ name: "init", image: "x:1" }]; const h = hardenPod(p); return ops.policy.podSecurity(h, "restricted").allowed && h.spec.volumes.filter((v: any) => v.name === "tmp").length === 1 && h.spec.containers[0].securityContext.readOnlyRootFilesystem === true; });
check("kiruvchi obyekt o'zgarmaydi", () => { const p = mk({}); const before = JSON.stringify(p); hardenPod(p); return JSON.stringify(p) === before; });
```

## Misol: real klasterda (k3s 1.37)

Ta'lim maqsadida va faqat o'z klasteringizda. `privileged` pod'dan node'ga chiqish yoki boshqa tizimda ruxsatsiz capability bilan ishlash Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: AppSec kursining 9-darsi. Bu yerda hech qanday "chiqish" ko'rsatilmaydi: faqat o'z namespace'imizdagi (`l117`) pod'lar, himoya qatlamlarining o'lchovi va rad etilgan `privileged` pod.

Namespace `l117`, busybox image'li pod'lar. `plain`: hech qanday `securityContext`siz. `hardened`: `runAsUser: 10001`, `runAsNonRoot`, `seccompProfile: RuntimeDefault`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `drop: ["ALL"]` va `/tmp` ga `emptyDir`. Ikkalasida `kubectl exec` bilan jarayon holati va yozish tekshiriladi:

```bash
for p in plain hardened; do echo "== $p"; kubectl exec -n l117 $p -- sh -c 'id; grep -E "^(CapEff|NoNewPrivs|Seccomp):" /proc/1/status | tr "\t" " "; touch /rootfile 2>&1 && echo "/: yozildi"; touch /tmp/ok && echo "/tmp: yozildi"'; done
```

```text
== plain
uid=0(root) gid=0(root) groups=0(root),10(wheel)
CapEff: 00000000a80425fb
NoNewPrivs: 0
Seccomp: 0
/: yozildi
/tmp: yozildi
== hardened
uid=10001 gid=10001 groups=10001
CapEff: 0000000000000000
NoNewPrivs: 1
Seccomp: 2
touch: /rootfile: Read-only file system
/tmp: yozildi
```

`plain`da jarayon root, `CapEff a80425fb` (laboratoriyadagi 14 ta), `NoNewPrivs 0`, `Seccomp 0` (filtrsiz), hamma joyga yoziladi. `hardened`da uid 10001, `CapEff 0`, `NoNewPrivs 1`, `Seccomp 2` (filter rejimi), rootfs yozilmaydi (`Read-only file system`), `/tmp` esa `emptyDir` hisobiga yoziladi.

Endi seccomp'ning alohida ta'siri. `seconly` pod'i root va default capability'lar bilan, faqat `seccompProfile: RuntimeDefault` qo'yilgan. `unshare -U` yangi user namespace yaratishga urinadi (92-dars):

```bash
for p in plain seconly; do echo "== $p"; kubectl exec -n l117 $p -- sh -c 'grep ^Seccomp: /proc/1/status | tr "\t" " "; unshare -U true 2>&1 && echo "unshare -U: ok"'; done
```

```text
== plain
Seccomp: 0
unshare -U: ok
== seconly
Seccomp: 2
unshare: unshare(0x10000000): Operation not permitted
command terminated with exit code 1
```

Bir xil capability'lar (CapEff ikkala pod'da `a80425fb`), lekin `plain`da `unshare` ishlaydi, `seconly`da `Operation not permitted`: yadro tomonidan emas, seccomp filtri tomonidan. `command terminated with exit code 1` `kubectl exec`ning komanda xatosi haqidagi qatori. Demak seccomp capability'lar bilan almashtirib bo'lmaydigan alohida qatlam.

Capability to'plamlari. `nbs-root`: root, `drop: ["ALL"], add: ["NET_BIND_SERVICE"]`. `nbs-user`: xuddi shu, lekin `runAsUser: 10001`. `user-nodrop`: faqat `runAsUser: 10001`:

```bash
for p in nbs-root nbs-user user-nodrop; do echo "== $p"; kubectl exec -n l117 $p -- sh -c 'grep -E "^(CapBnd|CapEff):" /proc/1/status | tr "\t" " "'; done
```

```text
== nbs-root
CapEff: 0000000000000400
CapBnd: 0000000000000400
== nbs-user
CapEff: 0000000000000000
CapBnd: 0000000000000400
== user-nodrop
CapEff: 0000000000000000
CapBnd: 00000000a80425fb
```

Uchinchi laboratoriya jadvali bilan bir xil: `nbs-user`da `CapBnd 0400`, lekin `CapEff 0`. `user-nodrop` ham ko'rsatadi: oddiy non-root jarayonning bounding to'plami hali 14 ta capability, effective esa bo'sh: ular `execve` bilan setuid yoki fayl capability orqali qaytishi mumkin, shuning uchun `allowPrivilegeEscalation: false` va `drop ALL` birga ishlatiladi.

`drop: ["ALL"]` ning amaliy ta'siri (`rootdrop` pod'i: root, `drop ALL`, `allowPrivilegeEscalation: false`, seccomp):

```bash
for p in plain rootdrop; do echo "== $p"; kubectl exec -n l117 $p -- sh -c 'touch /tmp/f; chown 1:1 /tmp/f 2>&1 && echo "chown: ok"; ping -c1 -W1 127.0.0.1 2>&1 | sed -n 2p'; done
```

```text
== plain
chown: ok
64 bytes from 127.0.0.1: seq=0 ttl=64 time=0.101 ms
== rootdrop
chown: /tmp/f: Operation not permitted
ping: permission denied (are you root?)
```

Root bo'lsa ham `drop ALL` bilan `chown` (`CAP_CHOWN`) va `ping` (raw socket, `CAP_NET_RAW`) ishlamaydi. Ilovangiz shulardan birini ishlatsa, u xato bilan yiqiladi: shuning uchun staging'da `drop ALL` bilan sinab, kerakli capability'ni `add` qiling.

Yana ikki xato holati. Root image va `runAsNonRoot: true`:

```bash
kubectl get pod nonroot-fail -n l117
kubectl get events -n l117 --field-selector involvedObject.name=nonroot-fail,reason=Failed -o jsonpath='{.items[0].message}'
```

```text
NAME           READY   STATUS                       RESTARTS   AGE
nonroot-fail   0/1     CreateContainerConfigError   0          56s
Error: container has runAsNonRoot and image will run as root (container: app)
```

Kubelet konteynerni yaratmaydi (`CreateContainerConfigError`) va sababni aniq aytadi. Ikkinchisi: `readOnlyRootFilesystem: true`, lekin ilova `/var/run/app.pid` ga yozadi:

```bash
kubectl get pod ro-writer -n l117
kubectl logs -n l117 ro-writer
```

```text
NAME        READY   STATUS   RESTARTS     AGE
ro-writer   0/1     Error    1 (7s ago)   8s
sh: can't create /var/run/app.pid: Read-only file system
```

Ilova birinchi yozuvdayoq yiqiladi va `CrashLoopBackOff` ga o'tadi (50-dars). Yechim: `/var/run` ga `emptyDir`.

Va nihoyat `baseline` profil. Namespace'ga `enforce=baseline` qo'yilib, `privileged: true` va `hostPID: true` pod'i yuborildi:

```bash
kubectl label ns l117 pod-security.kubernetes.io/enforce=baseline
kubectl apply -f priv.yaml
```

```text
namespace/l117 labeled
Error from server (Forbidden): error when creating "priv.yaml": pods "priv" is forbidden: violates PodSecurity "baseline:latest": host namespaces (hostPID=true), privileged (container "app" must not set securityContext.privileged=true)
```

Rad etildi. Xabar laboratoriyadagi `ops.policy.podSecurity` bilan bir xil. Ish tugagach `kubectl delete namespace l117` bilan hamma narsa o'chirildi.

## Qachon qo'llamaslik kerak

- **`readOnlyRootFilesystem` ni** yozuv yo'llarini aniqlamay yoqmang: ilova PID fayl, kesh yoki log'ni root fs'ga yozsa yiqiladi. Avval staging'da `emptyDir` bilan sinab, keyin production'ga.
- **`drop: ["ALL"]` ni** sinovsiz bermang: `chown`, `ping`, portga ulanish yoki `setuid` ishlatadigan entrypoint skriptlari kutilmaganda buziladi. Sinov: `kubectl logs` va `kubectl describe pod`.
- **Custom seccomp (`Localhost`)** profilini ilovani chuqur o'lchamasdan yozmang: unutilgan syscall production'da `EPERM` yoki `SIGSYS` beradi. `RuntimeDefault` ko'pchilik ilovalar uchun yetarli.
- **`runAsNonRoot` yolg'iz** yetarli emas: `add` capability'lar bounding'da qoladi, rootfs yoziladi, seccomp yo'q. Hammasi birga.
- **Konteyner xavfsizligi** yadro zaifligidan to'liq himoya qilmaydi: konteynerlar yadroni baham ko'radi. Yuqori xavfli yoki ishonchsiz kod uchun alohida sandbox runtime (gVisor, Kata) yoki alohida node'lar.
- **`privileged` ni** (CNI, storage driver kabi tizim komponentlaridan tashqari) hech qachon ilova pod'iga bermang. Debug uchun `kubectl debug` va vaqtinchalik ephemeral container, `privileged` emas.

## Production'da

- Har deployment shabloniga bitta "hardened" `securityContext` bloki (Helm values yoki Kustomize patch, 77-78-darslar) va namespace'larga PSA `restricted` (116-dars). Istisnolar sababi bilan hujjatlashtiriladi.
- Joriy holatni o'lchang: `kubectl get pods -A -o json | jq '.items[] | select(.spec.containers[].securityContext.privileged==true) | .metadata.name'` kabi so'rovlar; `kubectl exec <pod> -- grep -E "Cap|NoNewPrivs|Seccomp" /proc/1/status` bilan haqiqiy holatni tekshirish.
- Image tomondan: raqamli `USER`, minimal base image (distroless, 21-dars), kerak bo'lmagan binary'lar yo'q (shell, curl). Bu hujumchi uchun qurol sonini kamaytiradi.
- Hujum belgilari: pod ichida kutilmagan `exec` yoki shell, `Read-only file system` xatolarining to'satdan paydo bo'lishi (kimdir yozishga urinyapti), seccomp `SIGSYS`/`EPERM` log'lari. Runtime hodisalarini kuzatish uchun eBPF asosidagi observability mos (105-dars).
- Yangi capability yoki seccomp talabi: sababi bilan PR, review va `ops`-turidagi regression test (shu darsdagi `hardenPod` kabi).

## Xulosa

- Jarayonni toraytirish qatlamli: `runAsNonRoot` + `allowPrivilegeEscalation: false` + `drop: ["ALL"]` + `seccompProfile: RuntimeDefault` + `readOnlyRootFilesystem`.
- `/proc/1/status` dagi `CapBnd`, `CapEff`, `NoNewPrivs`, `Seccomp` maydonlari bu sozlamalarning haqiqiy natijasini ko'rsatadi; manifestga emas, jarayonga qarang.
- Seccomp capability'lar bilan almashtirilmaydi: default'da pod `Unconfined`, `RuntimeDefault`ni aniq yozing.
- Non-root uid'da `add` capability bounding'ga kiradi, effective to'plam esa bo'sh qoladi; `runAsNonRoot` esa foydalanuvchini o'zgartirmaydi, faqat root image'ni rad etadi.
- Restricted profil `readOnlyRootFilesystem`ni talab qilmaydi: uni alohida yoqing va yozuv kerak bo'lgan yo'llarga `emptyDir` ulang.
- `privileged`, `hostPID`, `hostNetwork`, `hostPath` konteyner chegarasini olib tashlaydi: baseline PSA ularni rad etadi.
