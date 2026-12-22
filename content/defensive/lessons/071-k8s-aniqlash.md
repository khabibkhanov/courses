---
n: 71
slug: k8s-aniqlash
title: "Kubernetes va konteyner aniqlash: audit log va runtime signallari"
summary: "Klaster ichidagi hujum izlari: service account bilan secret o'qish, pod ichiga exec, privileged pod. Audit log va Falco turidagi runtime signallari nimani ko'radi, Pod Security Standards bilan oldini olish va javob tartibi."
duration: 60
sources:
  - id: k8s-audit
    note: "Audit bosqichlari, darajalari, policy'siz hech narsa yozilmasligi"
  - id: falco-docs
    note: "Falco syscall'larni qoidalar bilan baholaydi: shell, /usr/bin ga yozish, kutilmagan tarmoq ulanishi"
  - id: attack-containers
    note: "ATT&CK Containers matritsasi: T1613, T1552.007, T1609, T1610, T1611"
  - id: k8s-pss
    note: "Baseline profili: privileged, host namespace'lar, hostPath va capability cheklovlari"
quiz:
  - q: "Audit logda `list` `secrets` `403` turibdi, subyekt ilova service account'i. Buni qanday o'qiysiz?"
    options:
      - "Rad etilgan so'rov hech narsa bermagan, shuning uchun uni shovqin deb filtrlash mumkin"
      - "Vazifadan tashqari so'rov: ruxsat tizimi ishlagan, lekin token begona qo'lda bo'lishi mumkin"
      - "`403` javobi RBAC qoidasi buzilganini bildiradi: ilova akkauntiga `secrets` ruxsatini qo'shish kerak"
      - "Secret'lar o'qib bo'lingan: `403` faqat audit yozuvi yaratilgandan keyin qaytgan javob"
    answer: 1
    explain: "403 himoya ishlaganini ko'rsatadi, so'rov esa nima uchun yuborilganini tushuntirishni talab qiladi. Ilova odatda boshqa namespace'larning secret'larini so'ramaydi."
  - q: "`secrets` uchun `list` ruxsati bor, `get` yo'q. Xavf qanday?"
    options:
      - "Xavfsiz: `list` faqat secret nomlarini qaytaradi, qiymatni olish uchun `get` shart"
      - "Xavfi cheklangan: `list` javobida metadata va label'lar keladi, `data` maydoni bo'sh qoladi"
      - "Xavfli: `list` javobida har bir secret'ning `data` maydoni, ya'ni tarkibi ham qaytadi"
      - "Faqat `watch` qo'shilsa xavfli: `list` bir martalik bo'lgani uchun mazmun qaytmaydi"
    answer: 2
    explain: "Kubernetes RBAC yo'riqnomasi list va watch ham secret mazmunini ochishini aytadi."
  - q: "`create` `pods` `exec` yozuvi bor. Konteyner ichida nima buyruq bajarilganini audit logdan bilasizmi?"
    options:
      - "Ha: exec sessiyasida terilgan har bir buyruq alohida audit yozuvi bo'lib tushadi"
      - "Qisman: boshlang'ich buyruq `requestURI` da ko'rinishi mumkin, sessiya ichidagilar esa yo'q"
      - "Ha, agar javob kodi `101` bo'lsa: protokol almashgandan keyingi oqim ham yozuvga qo'shiladi"
      - "Yo'q: exec kubelet orqali o'tadi va API serverda hech qanday yozuv qoldirmaydi"
    answer: 1
    explain: "Audit API so'rovini yozadi: `requestURI` da exec bilan berilgan boshlang'ich buyruq ko'rinishi mumkin, keyingi interaktiv oqim esa yozilmaydi. Ichkarini syscall darajasidagi signal ko'radi."
  - q: "`sa-pod-create` signali bor, lekin audit policy `Metadata` darajasida. Pod privileged ekanini qanday tekshirasiz?"
    options:
      - "Pod obyekti va admission loglarini tekshirib, `pods` yaratishga `Request` darajasini qo'shish"
      - "`Metadata` yozuvida `privileged` maydoni ko'rinmaydi, demak pod imtiyozsiz deb yopish"
      - "Pod'ni darhol o'chirib, spec'ni keyin audit logidan qayta tiklash va tekshirish"
      - "Service account nomi va namespace bo'yicha hukm chiqarish: spec faqat `RequestResponse`da bo'ladi"
    answer: 0
    explain: "Metadata darajasi so'rov tanasini yozmaydi. Yo'qligi xavfsizlik dalili emas; obyektning o'zi va keyinroq policy to'ldiriladi."
  - q: "Falco qoidasi \"konteynerda shell\" doimiy ishlab turibdi, chunki deploy skripti `sh` ishlatadi. To'g'ri yechim?"
    options:
      - "Deploy skripti qonuniy bo'lgani uchun \"konteynerda shell\" qoidasini butun klasterda o'chirish"
      - "Shu jamoaning barcha namespace'larini qoidadan chiqarib, boshqa jamoalarda qoldirish"
      - "Aniq image, parent va buyruq bo'yicha tor istisno, unga ega va tugash muddati yozilgan"
      - "`sh` nomli jarayonni istisno qilib, `bash` va boshqa shell'lar uchun alertni qoldirish"
    answer: 2
    explain: "Keng istisno ko'r nuqta ochadi. Tor istisno odatiy ishni ajratadi va g'ayrioddiysini saqlab qoladi."
  - q: "Namespace'ga Pod Security `baseline` majburiy qilindi. Nimani kafolatlaydi?"
    options:
      - "Namespace'dagi service account'lar boshqa namespace secret'larini o'qiy olmaydi"
      - "Profilga mos kelmaydigan ishlayotgan pod'lar darhol to'xtatilib, qayta yaratiladi"
      - "Konteyner ichidagi shell va tashqi ulanishlarni bloklaydi, runtime sensor kerak bo'lmaydi"
      - "Yangi pod'larda ma'lum imtiyoz oshirish sozlamalari admission bosqichida rad etiladi"
    answer: 3
    explain: "Pod Security Standards pod spec'iga tegishli. Kim secret o'qiy olishi RBAC masalasi."
task:
  title: "Pod spec'idagi xavfli sozlamalar"
  lang: ts
  prompt: |
    `podRisks(spec)` funksiyasini yozing. U Pod `spec` obyektidan Pod Security Standards `baseline` bo'yicha shu darsda sanalgan buzilishlarni qaytaradi (takrorsiz, shu tartibda):

    - `host-namespace`: `hostNetwork`, `hostPID` yoki `hostIPC` `true`;
    - `privileged`: `containers`, `initContainers` yoki `ephemeralContainers` ichida `securityContext.privileged`;
    - `hostpath`: `volumes` ichida `hostPath`;
    - `capability`: biror konteynerda `capabilities.add` ichida ruxsat etilganlar ro'yxatidan tashqari qiymat.
  starter: |
    type Spec = Record<string, any>;

    const ALLOWED = ["AUDIT_WRITE", "CHOWN", "DAC_OVERRIDE", "FOWNER", "FSETID", "KILL", "MKNOD", "NET_BIND_SERVICE", "SETFCAP", "SETGID", "SETPCAP", "SETUID", "SYS_CHROOT"];

    // Boshlang'ich kod: faqat asosiy konteynerlardagi privileged'ni ko'radi.
    export function podRisks(spec: Spec): string[] {
      return (spec.containers ?? []).some((c: any) => c.securityContext?.privileged) ? ["privileged"] : [];
    }

    console.log(podRisks({ hostPID: true, initContainers: [{ securityContext: { privileged: true } }] }));
  solution: |
    type Spec = Record<string, any>;

    const ALLOWED = ["AUDIT_WRITE", "CHOWN", "DAC_OVERRIDE", "FOWNER", "FSETID", "KILL", "MKNOD", "NET_BIND_SERVICE", "SETFCAP", "SETGID", "SETPCAP", "SETUID", "SYS_CHROOT"];

    export function podRisks(spec: Spec): string[] {
      const all: any[] = ["containers", "initContainers", "ephemeralContainers"].flatMap((k) => spec[k] ?? []);
      const out: string[] = [];
      if (spec.hostNetwork || spec.hostPID || spec.hostIPC) out.push("host-namespace");
      if (all.some((c) => c.securityContext?.privileged)) out.push("privileged");
      if ((spec.volumes ?? []).some((v: any) => v.hostPath)) out.push("hostpath");
      if (all.some((c) => (c.securityContext?.capabilities?.add ?? []).some((x: string) => !ALLOWED.includes(x)))) out.push("capability");
      return out;
    }

    console.log(podRisks({ hostPID: true, initContainers: [{ securityContext: { privileged: true } }] }));
  solutionNotes: |
    - `initContainers` va `ephemeralContainers` unutilmasin: imtiyoz u yerda ham beriladi.
    - Bu baseline'ning bir qismi: hostPort, Windows HostProcess, AppArmor, SELinux, `procMount`, seccomp va sysctl kabi boshqa bandlar ham bor.
    - Natija oldini olish (admission) va aniqlash (audit `Request` darajasi) uchun bir xil ishlatiladi.
  checklist:
    - "Uchta konteyner ro'yxati tekshiriladi"
    - "Uch host namespace hisobga olinadi"
    - "Ruxsat etilgan capability xavf emas"
    - "Bo'sh spec bo'sh natija beradi"
---

## Muammo

16:00 da `fleet-prod` namespace'idagi ilova service account'i pod'lar ro'yxatini so'radi, keyin boshqa namespace'larning secret'larini, so'ng `monitoring` dagi pod ichiga `exec` qildi va yangi pod yaratdi. Ilova kodi bunday qilmaydi. Lekin har bir so'rov API orqali, haqiqiy token bilan, ba'zilari muvaffaqiyatli.

18-darsda audit policy va darajalarni ko'rdik. Bu darsda savol boshqa: qaysi so'rovlar signal, ular nimani isbotlaydi va konteyner ichida nima bo'lganini kim ko'radi.

## Asosiy g'oya

### Ikki qatlam, ikki savol

| Qatlam | Nimani ko'radi | Nimani ko'rmaydi |
|---|---|---|
| Kubernetes audit (kube-apiserver) | API so'rovi: kim, qaysi resurs, natija | konteyner ichidagi process va fayllar |
| Runtime sensor (masalan Falco) | syscall: process, fayl, tarmoq ulanishi | API darajasidagi niyat va RBAC qarori |

Falco yadro syscall'larini kuzatib, qoidalar bilan baholaydi: konteynerda shell ishga tushishi, `/usr/bin` kabi kataloglarga yozish, kutilmagan tarmoq ulanishi. Audit so'rovni, sensor oqibatni ko'radi. Hodisani tiklash uchun ikkisi pod nomi, namespace va vaqt bo'yicha bog'lanadi.

### ATT&CK konteyner texnikalari

| ATT&CK | Iz |
|---|---|
| T1613 Container and Resource Discovery | ko'p `list` so'rovlari |
| T1552.007 Container API | secret'larni API orqali o'qish |
| T1609 Container Administration Command | `pods/exec`, `attach` |
| T1610 Deploy Container | kutilmagan pod yaratish |
| T1611 Escape to Host | privileged, hostPath kabi sozlamalar imkon beradi |

## Chuqurroq: signallar, chegara va oldini olish

### Audit signallari

Audit yozuvida kerakli maydonlar: `verb`, `user.username`, `sourceIPs`, `userAgent`, `objectRef` (`resource`, `namespace`, `name`, `subresource`), `responseStatus.code`. Kuchli signallar:

- **`secrets` uchun `get` yoki `list`** tizim bo'lmagan subyektdan. Kubernetes RBAC yo'riqnomasi `list` va `watch` ham secret mazmunini ochishini ogohlantiradi.
- **`pods/exec` va `pods/attach`**: prod'da odatda kam, har biri egasi bilan solishtiriladi. Qoidani `subresource` ga bog'lang, faqat `create` verb'iga emas: WebSocket orqali ulanadigan yangi mijozlarda so'rov HTTP `GET` bilan boshlanadi va yozuvda `get` turishi mumkin (18-dars).
- **Service account pod yaratishi**, ayniqsa privileged yoki `hostPath` bilan. Controller'lar (kube-system) buni muntazam qiladi, ilova akkaunti esa kamdan-kam.
- **Service account token o'zga manzildan**: token pod ichidan emas, tashqaridan ishlatilayotgani ehtimoli.
- **`system:anonymous` muvaffaqiyatli so'rovi**: klaster sozlamasi muammosi.

Rad etilgan (`403`) so'rovlar ham qimmat: ruxsat ishlagan, lekin kimdir o'z vazifasidan tashqariga urinayapti. `sourceIPs` ro'yxati `X-Forwarded-For` sarlavhasidan boshlanishi mumkin, ya'ni uni mijoz ta'sir qila oladigan qiymat sifatida ham qarang.

### Audit nima yozmaydi

Policy berilmasa audit umuman yo'q. `Metadata` darajasida pod spec'i yozilmaydi: privileged bo'lganini yozuvdan bilmaysiz. `secrets` uchun esa ataylab `Metadata` qoldiriladi, aks holda sir log omboriga ko'chadi. `pods` yaratish uchun `Request` darajasi foydali. Exec so'rovidagi boshlang'ich buyruq `requestURI` dagi `command=` parametrlarida ko'rinishi mumkin, lekin sessiya ochilgandan keyin terilgan buyruqlar audit'da yo'q: u yerda runtime sensor kerak.

### Falco turidagi qoidalar

Falco'ning standart qoidalarida konteynerda terminal shell, sezgir fayllarni o'qish, konteynerdan API serverga kutilmagan ulanish va asl image'da bo'lmagan binarni ishga tushirish kabi holatlar bor. Har birining istisnolari bor va sizning muhitingizga moslash kerak. Sensor o'zi ham nazorat ostida bo'lsin: har node'da ishlayaptimi, hodisalar yo'qolmayaptimi (30-darsdagi jim manba muammosi).

### Oldini olish: Pod Security Standards

Kubernetes uch profil belgilaydi: `Privileged` (cheklovsiz), `Baseline` (ma'lum imtiyoz oshirishlarni to'sadi) va `Restricted` (qattiqlashtirilgan). `Baseline` privileged konteynerlarni, `hostNetwork`, `hostPID`, `hostIPC` ni, `hostPath` volume'larni va ruxsat etilgan ro'yxatdan tashqari capability'larni taqiqlaydi. Aniqlashdan oldin admission darajasida rad etish arzonroq. Secret'ga kirish esa RBAC bilan cheklanadi: ilova akkauntiga klaster bo'ylab `secrets` ruxsati kerak emas, token avtomatik ulanishi ham kerak bo'lmagan pod'larda o'chiriladi.

### Javob tartibi

1. Service account va uning rol bog'lanishlarini yozib oling; tokenni bekor qilish yo'lini belgilang (akkaunt yoki pod'ni almashtirish).
2. Shubhali pod'ni o'chirishdan oldin spec, log va ishlayotgan process ro'yxatini saqlang; tarmoqni NetworkPolicy bilan cheklash pod'ni o'chirmasdan ajratadi.
3. O'qilgan secret'larni **hammasini almashtiring**: `list` muvaffaqiyatli bo'lsa, mazmun ko'rilgan deb hisoblanadi.
4. Yaratilgan pod, rol bog'lanishi va boshqa obyektlarni qidiring.
5. Node darajasiga chiqish ehtimoli bo'lsa, node ham tekshiriladi.

### Triage: kim, qayerdan, odatdami

Kubernetes signali ko'pincha qonuniy avtomatlashtirishdan keladi, shuning uchun hukmdan oldin uch savolga javob kerak.

Birinchisi, subyekt kim. Foydalanuvchi nomi `system:serviceaccount:<namespace>:<nom>` shaklida bo'lsa, bu dastur akkaunti: uning egasi jamoa va vazifasi ma'lum bo'lishi shart. Inson akkaunti bo'lsa, identifikatsiya tizimidagi kirish bilan solishtiring. Umumiy (bir nechta odam ishlatadigan) kubeconfig bo'lsa, yozuvdagi nom aniq shaxsni ko'rsatmaydi va buni hisobotda ochiq yozish kerak.

Ikkinchisi, qayerdan va nima bilan. `sourceIPs` va `userAgent` ni shu akkauntning o'tgan haftadagi qiymatlari bilan solishtiring. Ilova kutubxonasi o'rniga qo'l bilan ishlatiladigan mijoz paydo bo'lishi savol tug'diradi. `userAgent` ni mijozning o'zi yuboradi, shuning uchun u dalilni kuchaytiradi, lekin yakka o'zi isbot emas.

Uchinchisi, bu ish odatiymi. Akkauntning oddiy `verb` va resurs juftliklarini ro'yxat qilib qo'ying: masalan ilova faqat o'z namespace'idagi `configmaps` ni o'qiydi. Ro'yxatdan tashqari har juftlik yangilik. Bu 29-darsdagi baseline g'oyasi, faqat kichikroq va barqarorroq: dastur odamdan ko'ra bir xil ishlaydi.

| Signal | Ko'pincha qonuniy sabab | Tekshiruv |
|---|---|---|
| exec | navbatchi nosozlik qidirmoqda | ochiq tiket, vaqt, kim |
| secret o'qish | yangi operator o'rnatildi | deploy yozuvi, RBAC o'zgarishi |
| pod yaratish | rejali ish (Job) | controller yoki pipeline akkaunti |
| konteynerda shell | sog'liq tekshiruvi skripti | parent process, image versiyasi |

### RBAC: signalni kamaytiradigan asos

Aniqlash RBAC tartibsiz bo'lsa qiyinlashadi: hamma hamma narsaga haqli klasterda hech bir so'rov g'ayrioddiy ko'rinmaydi. Kubernetes yo'riqnomasi `escalate`, `bind` va `impersonate` kabi verb'larni alohida ehtiyotkorlik talab qiladigan ruxsatlar deb sanaydi, chunki ular egasiga o'zida yo'q huquqlarni olish yo'lini ochadi. Shu ruxsatlarga ega rol bog'lanishlarining yaratilishi va o'zgarishi alert bo'lsin.

Pod ichiga token kerak bo'lmasa, `automountServiceAccountToken: false` uni ulamaydi. Buni ServiceAccount yoki pod spec'ida berish mumkin, pod spec'i ustun turadi.

### Cheklash va tekshirish

NetworkPolicy faqat uni qo'llaydigan tarmoq plagini bo'lsa ishlaydi; aks holda obyekt yaratiladi, lekin hech narsani to'smaydi. Shuning uchun ajratish usulini hodisadan oldin sinab ko'ring.

Pod Security admission'da uch rejim bor: `enforce` buzuvchi pod'ni rad etadi, `audit` audit yozuviga izoh qo'shadi, `warn` foydalanuvchiga ogohlantirish beradi. Eski namespace'da avval `audit` va `warn` bilan nima buzilishini ko'ring, keyin `enforce` yoqing. `audit` rejimi hech narsani to'smasligini unutmang.

### Qaysi loglar birga kerak

Bitta klaster hodisasini tiklash uchun manbalarni oldindan ro'yxatga oling: API server audit logi, runtime sensor hodisalari, konteyner stdout loglari, admission rad javoblari, node'ning o'z loglari va klaster turgan cloud provayderning audit logi. Oxirgisi unutiladi: klasterdan tashqaridagi resursga chiqilgan bo'lsa, iz faqat o'sha yerda. Pod o'chirilganda uning ichidagi fayllar va qisqa umrli loglar ham ketadi, shuning uchun konteyner loglari markazga yuborib turilishi shart. Saqlash muddati tekshiruv kechikishini qoplasin: hodisa bir necha hafta o'tib ma'lum bo'lishi mumkin.

Audit logi qayerga yozilayotgani ham muhim. Klaster ichida saqlansa, klasterni egallagan subyekt unga ta'sir qilishi mumkin, shuning uchun tashqi omborga yuboriladi.

## Misol: bitta service account

> **Ta'lim maqsadida.** Service account token bilan secret o'qish bu yerda faqat himoyachi ko'radigan sintetik audit log sifatida berilgan; ruxsatsiz kirish va o'qish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`soc.cloud.k8s` kursning signal qoidalari. Odatiy manzil sifatida modelda bitta ichki IP beriladi.

```soc run
const d = soc.day({ scenarios: ["k8s-secrets"] });
const found = soc.cloud.k8s(d.events).filter((f) => f.rule !== "sa-source");
for (const f of found) console.log(`${soc.time.local(f.t).slice(11)} ${f.severity.padEnd(8)} ${f.rule.padEnd(14)} ${f.detail}`);
const src = soc.cloud.k8s(d.events).filter((f) => f.rule === "sa-source");
console.log(`begona manzildan SA so'rovi: ${src.length}`);
console.log(`tinch kunda signal: ${soc.cloud.k8s(soc.day().events).length}`);
```

```text
16:00:10 medium   secret-read    list kube-system/secrets (403)
16:00:14 medium   secret-read    list default/secrets (403)
16:00:18 high     secret-read    list monitoring/secrets (200)
16:01:00 high     pod-exec       monitoring/prometheus-0 (101)
16:02:20 high     sa-pod-create  monitoring/node-helper (spec audit darajasiga qarab yozilmasligi mumkin)
begona manzildan SA so'rovi: 6
tinch kunda signal: 0
```

Hikoya tartibda: ikki rad javobi (`403`), keyin `monitoring` dagi muvaffaqiyatli secret ro'yxati, `exec` (kod 101, protokol almashishi) va yangi pod. Uchinchi so'rovning 200 javobi eng muhim: shu namespace'ning secret'lari ko'rilgan. Barcha so'rov 10.20.20.77 dan kelgan, odatiy manzil esa 10.20.20.20, bu token boshqa joydan ishlatilayotganiga ishora.

Yaratilgan pod privileged bo'lganmi? Audit darajasiga bog'liq. Spec yozilgan holatni modelda ko'ramiz:

```soc run
const make = (spec?: object) => {
  const d = soc.make.k8s(1, "system:serviceaccount:fleet-prod:api-sa", "create", "pods", "monitoring", "node-helper", { code: 201 });
  if (spec) (d.data as any).requestObject = { spec };
  return soc.dataset([{ d }]).events;
};
for (const [name, ev] of [
  ["Metadata darajasi", make()],
  ["Request, oddiy pod", make({ containers: [{ securityContext: {} }] })],
  ["Request, privileged", make({ containers: [{ securityContext: { privileged: true } }] })],
] as const) console.log(`${name}: ${soc.cloud.k8s([...ev], { trustedSources: ["10.20.20.20"] }).map((f) => `${f.rule}/${f.severity}`).join(", ")}`);
```

```text
Metadata darajasi: sa-pod-create/high
Request, oddiy pod: sa-pod-create/high
Request, privileged: privileged-pod/critical
```

Birinchi ikkisi bir xil signal beradi: model oddiy spec va yozilmagan spec'ni farqlamaydi. Tahlilchi ham farqlamasligi mumkin, shuning uchun "tanani yozganmizmi" savoli tekshiruv ro'yxatida turishi kerak. Modelning yana bir ko'r nuqtasi: `privileged-pod` qoidasi `privileged` belgisini faqat asosiy `containers` ichidan qidiradi, `initContainers`, `ephemeralContainers`, `hostIPC` va qo'shimcha capability'larni ko'rmaydi. Mashqda shu bo'shliqni yopasiz.

Endi konteyner ichidagi signallar. Quyidagi yozuvlar Falco formati emas, uning g'oyasini ko'rsatuvchi o'quv shakli.

```soc run
const signals = [
  { pod: "api-7f9", process: "/usr/local/bin/api", dst: "10.20.20.5" },
  { pod: "prometheus-0", process: "/bin/sh", parent: "runc" },
  { pod: "prometheus-0", process: "/bin/cat", parent: "sh", file: "/var/run/secrets/kubernetes.io/serviceaccount/token" },
  { pod: "node-helper", process: "/usr/bin/curl", dst: "203.0.113.45" },
];
for (const s of soc.cloud.runtime(signals)) console.log(`${s.pod}: ${s.process} - ${s.rules.join("; ")}`);
```

```text
prometheus-0: /bin/sh - konteynerda shell
prometheus-0: /bin/cat - shell orqali SA tokenini o'qish
node-helper: /usr/bin/curl - cluster tashqarisiga ulanish
```

Oddiy ilova jarayoni jim, qolgan uchtasi har xil sababdan ko'tarildi. Audit `exec` borligini aytadi, bu signallar esa ichkarida token o'qilganini va klasterdan tashqariga ulanishni ko'rsatadi.

### Xulosani qanday yozamiz

Bu misolda isbotlangani: `api-sa` tokeni bilan uch namespace'ning secret'lari so'ralgan, birida ro'yxat qaytgan, bitta pod ichiga exec ochilgan va pod yaratilgan. Isbotlanmagani: token qanday qo'lga kiritilgan, exec ichida nima qilingan (bu uchun runtime yozuvi kerak) va yaratilgan pod nima uchun ishlatilgan. Hisobotda ikkalasini alohida yozing. Tinch kunda signal soni nol chiqqani ham qoidalar to'liq degani emas: bu faqat shu sintetik kunda yolg'on ijobiy yo'qligini ko'rsatadi.

### Mashq: pod spec'ini tekshiring

Boshlang'ich kod faqat asosiy konteynerlardagi `privileged` ni ko'radi.

```soc run
type Spec = Record<string, any>;

const ALLOWED = ["AUDIT_WRITE", "CHOWN", "DAC_OVERRIDE", "FOWNER", "FSETID", "KILL", "MKNOD", "NET_BIND_SERVICE", "SETFCAP", "SETGID", "SETPCAP", "SETUID", "SYS_CHROOT"];

// Boshlang'ich kod: faqat asosiy konteynerlardagi privileged'ni ko'radi.
export function podRisks(spec: Spec): string[] {
  return (spec.containers ?? []).some((c: any) => c.securityContext?.privileged) ? ["privileged"] : [];
}

console.log(podRisks({ hostPID: true, initContainers: [{ securityContext: { privileged: true } }] }));
```

```soc test
const same = (a: string[], b: string[]) => a.join() === b.join();
check("init konteyner va hostPID", () => same(podRisks({ hostPID: true, initContainers: [{ securityContext: { privileged: true } }] }), ["host-namespace", "privileged"]));
check("hostPath volume", () => same(podRisks({ volumes: [{ name: "r", hostPath: { path: "/var/log" } }] }), ["hostpath"]));
check("ruxsat etilgan capability xavf emas", () => same(podRisks({ containers: [{ securityContext: { capabilities: { add: ["NET_BIND_SERVICE"] } } }] }), []));
check("NET_ADMIN ruxsat etilmagan", () => same(podRisks({ containers: [{ securityContext: { capabilities: { add: ["NET_ADMIN"] } } }] }), ["capability"]));
check("ephemeral privileged va hostNetwork", () => same(podRisks({ hostNetwork: true, ephemeralContainers: [{ securityContext: { privileged: true } }] }), ["host-namespace", "privileged"]));
check("bo'sh spec", () => same(podRisks({}), []));
```

## Qachon qo'llamaslik kerak

- **Hamma narsaga `RequestResponse` qo'ymang:** hajm katta va secret mazmuni logga tushadi.
- **Keng `None` qoidalari bilan shovqinni o'chirmang:** shu akkaunt nomidan qilingan harakat ham yo'qoladi.
- **Shubhali pod'ni darhol o'chirib tashlamang:** dalil (fayl tizimi, process) yo'qoladi.
- **Runtime sensorni admission o'rniga ishlatmang:** rad etish mumkin bo'lganni keyin aniqlash qimmat.
- **Managed klasterda hamma audit sozlanadi deb o'ylamang:** provayder qaysi loglarni berishini tekshiring.

## Amalda nima qilish kerak

1. Audit policy: `secrets` uchun `Metadata`, `pods` yaratish va `pods/exec` uchun `Request`; loglar klasterdan tashqariga yuborilsin.
2. Namespace'larga Pod Security `baseline` (imkon bo'lsa `restricted`) qo'ying, istisnolarni ro'yxatga oling.
3. Alert: secret o'qish tizim bo'lmagan subyektdan, exec prod'da, privileged pod, token o'zga manzildan.
4. Har service account'ga eng kam RBAC, kerak bo'lmagan pod'larda token ulashni o'chiring.
5. Runtime sensorni sinov hodisasi bilan tekshiring va qamrovini node soni bilan solishtiring.
6. Playbook'da secret almashtirish tartibini oldindan yozing.

## Xulosa

- Audit API so'rovini, runtime sensor konteyner ichini ko'radi.
- `list secrets` mazmunni ochadi; `403` ham signal.
- Spec'ni bilish uchun audit darajasi yetarli bo'lishi kerak.
- Baseline profili xavfli sozlamalarni yaratishdan oldin rad etadi.
- Keyingi dars SaaS ilovalariga beriladigan OAuth ruxsatlariga o'tadi.
