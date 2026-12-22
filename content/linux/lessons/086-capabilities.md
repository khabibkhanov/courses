---
n: 86
slug: capabilities
title: "Capabilities"
summary: "Root huquqini 41 ta alohida capability'ga bo'lish: har jarayonda permitted, effective, inheritable, bounding va ambient to'plamlari, ularning /proc/<pid>/status dagi 16-lik ko'rinishi. execve paytida capability'larning o'zgarish formulasi, fayl capability'lari (security.capability extended attribute) va ular nega non-root Node.js servisga 80-portni ochadi. Real mashinada setcap, ambient capability, bounding set bilan cheklangan root va no_new_privs sinaladi; laboratoriyada hex'lar ochiladi va execve formulasi hisoblanadi."
duration: 55
sources:
  - id: man-capabilities
    note: "capabilities(7): capability ro'yxati, thread to'plamlari, fayl capability'lari, execve'dagi transformatsiya formulasi, ambient va securebits"
  - id: man-capget
    note: "capget(2): capability'larni o'qish uchun 64-bitli to'plamlar (permitted, effective, inheritable) strukturasi"
  - id: k-no-new-privs
    note: "no_new_privs: setuid/setgid bitlari va fayl capability'lari execve'da yangi huquq bermaydi; prctl(PR_SET_NO_NEW_PRIVS)"
quiz:
  - q: "Konteyner ichida `id -u` 0 chiqadi, lekin `chown` va `mount` `Operation not permitted` beradi. Eng ehtimolli sabab?"
    options:
      - "Konteynerdagi root aslida host'dagi 1000-UID, `id` esa noto'g'ri ko'rsatadi"
      - "Konteyner fayl tizimi read-only ulangan, shu sabab ikkala amal ham rad etiladi"
      - "Docker daemon har bir syscall'ni to'xtatib, root'dan qaytadan ruxsat so'raydi"
      - "UID 0 yetarli emas: `CAP_CHOWN` va `CAP_SYS_ADMIN` olib tashlangan"
    answer: 3
    explain: "Kernel imtiyozli amallarni UID 0 ga emas, mos capability'ga bog'laydi. Bounding set capability yuqori chegarasi: u yerda yo'q capability hech qachon qaytib kelmaydi, hatto root uchun ham. Real mashinada `capsh --drop=cap_chown` qilingan UID 0 jarayon `chown` da `Operation not permitted` oldi."
  - q: "Non-root foydalanuvchi sifatida ishlaydigan Node.js 80-portni tinglashi kerak. Eng kam huquq beradigan to'g'ri yo'l qaysi?"
    options:
      - "Servisni root sifatida ishga tushirib, port ochilgach ham shunday qoldirish"
      - "`node` faylini `root` egaligiga o'tkazib, `chmod u+s` bilan setuid qo'yish"
      - "`CAP_NET_BIND_SERVICE` berish: ambient yoki fayl capability'si ko'rinishida"
      - "`CAP_SYS_ADMIN` berish: barcha tarmoq huquqlari aynan shuning ichiga kiradi"
    answer: 2
    explain: "80-port uchun yagona kerakli huquq `CAP_NET_BIND_SERVICE`. Root yoki setuid hamma narsani ochadi, `CAP_SYS_ADMIN` esa 'yangi root' deyiladigan juda katta capability. Real mashinada `setcap` qilingan node nusxasi non-root bilan 80-portni ochdi, oddiy nusxa `EACCES` berdi. Yana bir yo'l: `net.ipv4.ip_unprivileged_port_start` sysctl, lekin u butun tizimga ta'sir qiladi."
  - q: "Jarayonda `CapPrm: 0000000000000400` va `CapEff: 0000000000000000`. Bu jarayon 80-portni tinglay oladimi (`0x400` = `CAP_NET_BIND_SERVICE`)?"
    options:
      - "Ha: permitted'da bor capability'ni kernel `bind` paytida o'zi ishlatadi"
      - "Hozircha yo'q: effective'da emas, avval uni `capset` bilan yoqish kerak"
      - "Yo'q va keyin ham yo'q: permitted faqat ma'lumot uchun ko'rsatiladi"
      - "Ha: bounding set'da bo'lsa, effective'ning nol bo'lishi ahamiyatsiz"
    answer: 1
    explain: "Permitted - jarayon yoqishi mumkin bo'lgan huquqlar chegarasi, effective - kernel haqiqatda tekshiradigan to'plam. Dastur kerak bo'lganda capability'ni effective'ga yoqadi va ishi tugagach o'chiradi (setuid'dagi saved UID mantig'iga o'xshash). Fayl capability'sida `e` (effective) bayrog'i bo'lsa, exec shu qadamni avtomatik bajaradi."
  - q: "`setcap cap_net_bind_service=+ep node` qilingan, lekin uni `setpriv --no-new-privs node` orqali ishga tushirganda port ochilmadi. Nima uchun?"
    options:
      - "`no_new_privs` execve'da fayl capability'lari orqali huquq qo'shilishini taqiqlaydi"
      - "`setcap` bergan capability faqat root ishga tushirgan jarayonlarda kuchga kiradi"
      - "`no_new_privs` bounding set'ni tozalab, hamma capability'ni butunlay o'chiradi"
      - "`setpriv` faylni nusxalab ishga tushiradi va nusxada `xattr` saqlanib qolmaydi"
    answer: 0
    explain: "no_new_privs execve'ning yangi huquq berishini taqiqlaydi: setuid/setgid biti effective UID'ni o'zgartirmaydi, fayl capability'lari permitted'ni oshirmaydi (kernel hujjati). Real tekshiruvda non-root jarayon `no_new_privs` bilan `node` ni ishga tushirganda `CapPrm` nol bo'lib qoldi va `listen EACCES`. Konteynerlarda `no-new-privileges` bayrog'i shuning uchun fayl capability'siga tayangan imidjlarni buzishi mumkin."
  - q: "Servis `CAP_NET_BIND_SERVICE` ni *ambient* sifatida oldi. Servis `/usr/bin/node` ni exec qiladi (fayl capability'si yo'q). Natija?"
    options:
      - "Yo'qoladi: har qanday exec'da permitted va effective to'plamlar nolga tushadi"
      - "Faqat root'da saqlanadi: non-root exec qilganda ambient to'plam tozalanadi"
      - "Faqat bola jarayonlarga o'tadi: exec qilgan dasturning o'zida esa yo'qoladi"
      - "Saqlanadi: oddiy faylni exec qilganda u permitted va effective'ga ham o'tadi"
    answer: 3
    explain: "Ambient capability'lar aynan shu uchun ixtiro qilingan: oddiy (setuid/fayl capability'siz) dasturga exec qilinganda ham saqlanadi. Formula: `P'(ambient) = P(ambient)` (fayl privileged bo'lmasa), `P'(permitted) = ... | P'(ambient)`, `P'(effective) = F(effective) ? P'(permitted) : P'(ambient)`. Real mashinada ambient bilan ishga tushirilgan `node` da `CapPrm`, `CapEff` va `CapAmb` hammasi `0x400` bo'ldi. Ambient ga ko'tarish uchun capability permitted va inheritable'da bo'lishi kerak."
  - q: "`CapBnd: 000001fffeffffff` ko'rsatilgan root jarayonda `0x...feffffff` ning bitta biti yo'q. Bu nimani bildiradi?"
    options:
      - "`CAP_SYS_RESOURCE` (bit 24) olib tashlangan, exec uni qaytarmaydi"
      - "Jarayonda barcha 41 capability bor: `fe` faqat hizalash uchun nol bit"
      - "Buzuq qiymat: kernel bounding set'ni faqat to'liq maska shaklida beradi"
      - "Bitta capability ambient'ga ko'chgan va shu sabab bounding'da ko'rinmaydi"
    answer: 0
    explain: "`01ffffffffff` hamma 41 bitni bildiradi (0 dan 40 gacha). Berilgan qiymatda 24-bit nol: `CAP_SYS_RESOURCE`. Bounding set faqat kamayadi: undan olingan capability keyingi hamma exec'lar uchun yo'qoladi. `capsh --decode` yoki `os.caps.missing` bilan nomini topish mumkin."
task:
  title: "Capability auditi"
  prompt: |
    `capAudit(status, allowed)` funksiyasini yozing. `status` - `/proc/<pid>/status` matni, `allowed` - jarayonga ruxsat berilgan capability nomlari ro'yxati (masalan konteyner default'i). Funksiya obyekt qaytaradi:

    - `effective`: `CapEff` dagi capability nomlari (`os.caps.decode` bilan), `CAP_` prefiksi bilan, `os.caps.names` tartibida;
    - `excess`: `effective` ichida, lekin `allowed` ichida bo'lmagan nomlar (shu tartibda);
    - `ambient`: `CapAmb` dagi nomlar;
    - `nnp`: `NoNewPrivs` qiymati `1` bo'lsa `true`;
    - `bounded`: `CapBnd` da qancha capability bor (son).

    `status` ichida boshqa qatorlar ham bor, ular e'tiborsiz qoldiriladi. Qiymatlar 16-lik, 16 xonali. Tekshiruv boshqa matnlar bilan ham bajariladi.
  lang: ts
  starter: |
    type Audit = { effective: string[]; excess: string[]; ambient: string[]; nnp: boolean; bounded: number };

    function capAudit(status: string, allowed: string[]): Audit {
      // TODO: har qatorni "Nom:\tqiymat" ko'rinishida o'qing; CapEff, CapAmb, CapBnd, NoNewPrivs kerak
      const line = (name: string) => status.split("\n").find((l) => l.startsWith(name + ":"))?.split(":")[1].trim() ?? "";
      const effective = os.caps.decode(line("CapEff"));
      return { effective, excess: [], ambient: [], nnp: false, bounded: 0 };
    }

    const sample = `Name:\tnode
    Uid:\t1000\t1000\t1000\t1000
    CapInh:\t0000000000000400
    CapPrm:\t0000000000000400
    CapEff:\t0000000000000400
    CapBnd:\t00000000a80425fb
    CapAmb:\t0000000000000400
    NoNewPrivs:\t1`;
    console.log(capAudit(sample, ["CAP_CHOWN"]));
  solution: |
    type Audit = { effective: string[]; excess: string[]; ambient: string[]; nnp: boolean; bounded: number };

    function capAudit(status: string, allowed: string[]): Audit {
      const line = (name: string) => status.split("\n").find((l) => l.startsWith(name + ":"))?.split(":")[1].trim() ?? "";
      const decode = (v: string) => (v ? os.caps.decode(v) : []);
      const effective = decode(line("CapEff"));
      const ok = new Set(allowed);
      return {
        effective,
        excess: effective.filter((n) => !ok.has(n)),
        ambient: decode(line("CapAmb")),
        nnp: line("NoNewPrivs") === "1",
        bounded: decode(line("CapBnd")).length,
      };
    }

    const sample = `Name:\tnode
    Uid:\t1000\t1000\t1000\t1000
    CapInh:\t0000000000000400
    CapPrm:\t0000000000000400
    CapEff:\t0000000000000400
    CapBnd:\t00000000a80425fb
    CapAmb:\t0000000000000400
    NoNewPrivs:\t1`;
    console.log(capAudit(sample, ["CAP_CHOWN"]));
  solutionNotes: |
    - `/proc/<pid>/status` qatorlari `Nom:<tab>qiymat`. Qiymatni `:` bo'yicha bo'lib, bo'shliqlarni olib tashlaymiz; qator yo'q yoki bo'sh bo'lsa nollar kabi qaraymiz.
    - `os.caps.decode` 16-lik maskani `os.caps.names` tartibidagi nomlarga aylantiradi, shuning uchun `effective` va `excess` tartibi barqaror.
    - `excess` - effective capability'larning `allowed` ga kirmagan qismi: konteyner uchun "ortiqcha huquq" ro'yxati.
    - `bounded` capability soni: `popcount(CapBnd)`. To'liq to'plamda (`000001ffffffffff`) 41 ta.
  checklist:
    - "Kerakli maydonlar `/proc/<pid>/status` qatorlaridan o'qiladi"
    - "`CapEff` va `CapAmb` nomlarga aylantiriladi (`os.caps.decode`)"
    - "`excess` effective va allowed ayirmasi, tartibi saqlanadi"
    - "`NoNewPrivs: 1` bo'lsagina `nnp` true"
    - "`bounded` capability sonini beradi"
---

## Muammo

Node.js API servisingiz 80-portda ishlashi kerak. Eng oson yo'l - uni root bilan ishga tushirish, va u ishlaydi. Lekin servisda shell injection topilsa, hujumchi root oladi. Siz servisni `app` foydalanuvchisiga o'tkazasiz va `listen(80)` shu zahoti `EACCES` bilan yiqiladi. Docker'da esa teskari holat: konteyner ichida `id -u` 0, ya'ni "root", lekin `mount` yoki `chown` `Operation not permitted` beradi. "Root" ham ishlamaydi, "non-root" ham.

Ikkalasining sababi bir: kernel hozirgi paytda imtiyozli amallarni UID 0 ga emas, capability'larga bog'laydi. Root huquqi 41 ta (hozirgi kernelda) alohida huquqqa bo'lingan, va jarayon ulardan faqat keraklisini ushlab turishi mumkin. Bu darsda capability to'plamlarini, execve paytida ularning o'zgarishini va 80-portni root'siz ochishning to'g'ri yo'lini ko'ramiz.

## Asosiy g'oya

### Root bitta emas, 41 ta huquq

Eski UNIX'da kernel tekshiruvi "euid == 0 mi?" edi. Bu hamma-yoki-hech narsa modeli: `ping` raw socket ochish uchun root bo'lishi kerak edi va shu bilan birga butun diskni o'qiy oldi. Linux (2.2 dan) imtiyozlarni bo'ladi: capabilities(7) har birini alohida nom bilan sanaydi. Misollar: `CAP_NET_BIND_SERVICE` (1024 dan past portlarni bog'lash), `CAP_NET_RAW` (raw va packet socket), `CAP_CHOWN` (fayl egasini o'zgartirish), `CAP_DAC_OVERRIDE` (fayl ruxsat bitlarini chetlab o'tish, 84-dars), `CAP_KILL` (har qanday jarayonga signal), `CAP_SETUID` (UID almashtirish), `CAP_SYS_ADMIN` (mount, namespace yaratish va yana o'nlab narsalar: "yangi root" deb ataladigan eng katta capability), `CAP_SYS_PTRACE`, `CAP_BPF`, `CAP_PERFMON`. Bu mashinadagi kernelda `/proc/sys/kernel/cap_last_cap` 40 ni ko'rsatdi: ya'ni 0 dan 40 gacha 41 ta capability. Kernel `CAP_CHECKPOINT_RESTORE` (40), `CAP_BPF` va `CAP_PERFMON` kabi yangilarni asta-sekin `CAP_SYS_ADMIN` dan ajratgan (5.8, 5.9 versiyalarida), chunki bitta capability o'ta kattalashib ketgan edi.

Kernel UID 0 uchun hali ham maxsus munosabatda: root jarayon exec qilganda hamma capability'larni oladi (quyida). Ya'ni root "hamma capability'ga ega jarayon" degan oddiy qoida, UID esa shu qoidaning qulay yorlig'i.

### Jarayonning besh to'plami

Har jarayonda (aniqrog'i thread'da) capability to'plamlari bor. Ularning har biri 64 bitli maska (hozir 41 bit ishlatiladi) va `/proc/<pid>/status` da ko'rinadi:

| To'plam | Status maydoni | Ma'nosi |
|---------|----------------|---------|
| permitted | `CapPrm` | jarayon yoqishi mumkin bo'lgan huquqlar chegarasi |
| effective | `CapEff` | kernel haqiqatda tekshiradigan to'plam |
| inheritable | `CapInh` | exec orqali o'tkazilishi mumkin bo'lgan to'plam (fayl inheritable bilan kesishadi) |
| bounding | `CapBnd` | yuqori chegara: bu yerdan chiqarilgan capability hech qachon qaytmaydi |
| ambient | `CapAmb` | oddiy dastur exec'ida saqlanadigan capability'lar |

Tekshiruv faqat **effective** bo'yicha ketadi. Permitted - zaxira: dastur `capset` bilan kerakli capability'ni effective'ga yoqadi va tugagach o'chiradi (83-darsdagi saved UID g'oyasiga o'xshash: huquqni vaqtincha tashlab, qaytarib olish). Bounding set faqat kamayadi: konteyner runtime shu to'plamdan xavfli capability'larni olib tashlab, ichidagi jarayon (hatto UID 0) uni qaytara olmasligini kafolatlaydi. Ambient set fayl tizimidan mustaqil usul: 4.3 kernelda qo'shilgan, chunki o'sha paytgacha non-root jarayon oddiy skript yoki dasturga exec qilganda barcha capability yo'qolar edi.

`capget(2)` da ko'rinishi: permitted, effective va inheritable uchun uchta 64 bitli maska (ikkita 32 bitli so'zdan), bounding va ambient esa `prctl` orqali o'qiladi.

## Chuqurroq: execve'da transformatsiya va fayl capability'lari

### Formula

Jarayon yangi dastur exec qilganda yangi to'plamlar capabilities(7) bergan formuladan hisoblanadi (`P` - jarayonning exec'dan oldingi, `F` - fayl to'plamlari):

```text
P'(ambient)     = (fayl privileged) ? 0 : P(ambient)
P'(permitted)   = (P(inheritable) & F(inheritable)) | (F(permitted) & P(bounding)) | P'(ambient)
P'(effective)   = F(effective) ? P'(permitted) : P'(ambient)
P'(inheritable) = P(inheritable)
P'(bounding)    = P(bounding)
```

Bu formuladan uchta amaliy xulosa chiqadi. Birinchi: oddiy (fayl capability'siz) dastur exec'ida non-root jarayonning permitted va effective to'plamlari **yo'qoladi**, faqat ambient saqlanadi. Ikkinchi: fayl `F(permitted)` ga ega bo'lsa, jarayon uni bounding set cheklovi ichida oladi, ya'ni bounding o'zgartirilgan konteynerda fayl capability'si ham ishlamaydi. Uchinchi: setuid-root dastur ham xuddi shu mexanizm: root uchun fayl to'plamlari "hamma bit" deb hisoblanadi.

### Root uchun maxsus qoida

UID 0 (real yoki effective) bilan exec qilinganda kernel faylning inheritable va permitted to'plamini "hamma bit", effective bayrog'ini "yoqilgan" deb hisoblaydi (capabilities(7)): `P'(permitted) = P(inheritable) | P(bounding)`, `P'(effective) = P'(permitted)`. Shu qoida tufayli root exec'dan keyin bounding set ichidagi hammasini oladi, bounding'da yo'qini esa hech qachon. Securebits (`SECBIT_NOROOT` kabi) bu qoidani o'chirishga imkon beradi: "faqat capability, root maxsusligi yo'q" muhiti.

### Fayl capability'lari

`setcap` ijro etiladigan faylga capability yozadi: `security.capability` extended attribute'iga (85-dars; `security.*` namespace). Qiymat binar: `magic_etc` (u32, versiya va bayroqlar) va ikki so'z uchun permitted va inheritable maskalar. Bayroqlar bitida `VFS_CAP_FLAGS_EFFECTIVE` bo'lsa, formuladagi `F(effective)` 1 bo'ladi. Bu setuid-root dasturlarga muqobil: `ping`, `mtr` kabilar `cap_net_raw` bilan, root bo'lmasdan ishlaydi. Fayl capability'sini `getcap -r` bilan topish va auditda tekshirish kerak, xuddi `find -perm -4000` kabi (84-dars).

### no_new_privs

`prctl(PR_SET_NO_NEW_PRIVS)` dan keyin jarayon va uning avlodlari uchun `execve()` yangi huquq bera olmaydi: setuid/setgid bitlari UID'ni o'zgartirmaydi, fayl capability'lari permitted'ni oshirmaydi (kernel hujjati). Bit qaytarilmaydi, fork/exec bilan meros qoladi. Konteyner runtime'lari (`runc` default konfiguratsiyasida `noNewPrivileges: true`) va seccomp filtri o'rnatiladigan jarayonlar shu bitga tayanadi (90-dars).

## Misol: hex'lar, fayl capability'si va execve

### Maskalar nimani bildiradi

`os.caps` `/proc` dagi hex maskalarni nomlarga va teskarisiga aylantiradi. Bu mashinada root jarayonda `CapBnd: 000001fffeffffff`; non-root `node` jarayonida (pastda) `CapEff: 0000000000000400`. `runc spec` yaratgan default konfiguratsiyaning `capabilities` ro'yxati:

```bash
runc spec && python3 -c "import json; print(json.load(open('config.json'))['process']['capabilities']['bounding'])"
```

```text
['CAP_AUDIT_WRITE', 'CAP_KILL', 'CAP_NET_BIND_SERVICE']
```

Laboratoriyada uchalasini hex'ga aylantiramiz va aksincha:

```os run
const root = "000001fffeffffff";
console.log("root bounding'da yo'q:", os.caps.missing(root).join(", "), "| bit raqami:", os.caps.number("CAP_SYS_RESOURCE"));
console.log("0x400 =", os.caps.decode("0000000000000400").join(", "));
const runc = ["CAP_AUDIT_WRITE", "CAP_KILL", "CAP_NET_BIND_SERVICE"];
const hex = os.caps.encode(runc);
console.log("runc default maskasi:", hex, "->", os.caps.decode(hex).join(", "));
os.table([
  { to_plam: "root CapBnd", soni: os.caps.decode(root).length },
  { to_plam: "runc default", soni: runc.length },
  { to_plam: "hamma", soni: os.caps.names.length },
]);
```

```text
root bounding'da yo'q: CAP_SYS_RESOURCE | bit raqami: 24
0x400 = CAP_NET_BIND_SERVICE
runc default maskasi: 0000000020000420 -> CAP_KILL, CAP_NET_BIND_SERVICE, CAP_AUDIT_WRITE
 to_plam      | soni
--------------+------
 root CapBnd  | 40
 runc default | 3
 hamma        | 41
```

Root'da 40 ta capability bor: 41 dan `CAP_SYS_RESOURCE` (bit 24) yo'q, bu mashinaning sandbox'i uni olib tashlagan (`capsh --print` ham `Current: =ep cap_sys_resource-ep` ko'rsatdi). runc default ro'yxati esa atigi uchta: konteyner ichidagi "root" shu uchtadan boshqasini qila olmaydi (masalan `chown` yo'q). Docker o'zining kengroq default to'plamini ishlatadi, runc'ning o'zi esa minimal.

### Real: non-root va 80-port

Node.js nusxasiga fayl capability'si beramiz va non-root foydalanuvchi bilan 80-portni tinglaymiz. `bind.js` 80-portni ochib, darhol yopadi, `st.js` esa `/proc/self/status` dagi `Cap*` qatorlarini chop etadi:

```bash
su -s /bin/bash l86a -c '/tmp/l86/nocap /tmp/l86/bind.js'      # oddiy nusxa
setcap cap_net_bind_service=+ep node86
getcap node86; getfattr -d -m - -e hex node86
su -s /bin/bash l86a -c '/tmp/l86/node86 /tmp/l86/st.js'
```

```text
listen xato: EACCES
node86 cap_net_bind_service=ep
# file: node86
security.capability=0x0100000200040000000000000000000000000000

Uid:	30033	30033	30033	30033
CapInh:	0000000000000000
CapPrm:	0000000000000400
CapEff:	0000000000000400
CapBnd:	000001fffeffffff
CapAmb:	0000000000000000
NoNewPrivs:	0
```

UID hali ham 30033 (non-root), lekin exec'dan keyin permitted va effective to'plamlarda `0x400` paydo bo'ldi: bu `CAP_NET_BIND_SERVICE`. `security.capability` qiymatini ochamiz: u 20 bayt, little-endian:

```os run
const v = os.hex("0100000200040000000000000000000000000000");
const r = new os.Reader(v, 0, { little: true });
const magic = r.u32();
const version = (magic >>> 24) & 0xff;
const effective = (magic & 1) === 1;
const data = [{ permitted: r.u32(), inheritable: r.u32() }, { permitted: r.u32(), inheritable: r.u32() }];
const hex64 = (lo: number, hi: number) => (BigInt(hi) << BigInt(32) | BigInt(lo)).toString(16).padStart(16, "0");
const permitted = hex64(data[0].permitted, data[1].permitted), inheritable = hex64(data[0].inheritable, data[1].inheritable);
console.log("magic_etc: 0x" + magic.toString(16).padStart(8, "0"), "| versiya:", version, "| effective bayrog'i:", effective);
console.log("permitted:", permitted, "->", os.caps.decode(permitted).join(", "));
console.log("inheritable:", inheritable, "->", os.caps.decode(inheritable).join(", ") || "-");
console.log("uzunlik:", v.length, "bayt");
```

```text
magic_etc: 0x02000001 | versiya: 2 | effective bayrog'i: true
permitted: 0000000000000400 -> CAP_NET_BIND_SERVICE
inheritable: 0000000000000000 -> -
uzunlik: 20 bayt
```

`magic_etc` ning yuqori baytlari versiyani (`02` - `VFS_CAP_REVISION_2`), pastki biti effective bayrog'ini bildiradi. Permitted'da `CAP_NET_BIND_SERVICE`, inheritable bo'sh, effective yoqilgan: aynan `cap_net_bind_service=ep`. Hex ichidagi baytlar tartibi (`00040000`) little-endian bo'lgani uchun `0x00000400` ga aylanadi.

Endi uchta boshqa yo'l, hammasi real mashinada olingan. Birinchisi - bounding set'ni cheklash orqali root'ni cheklash:

```bash
capsh --drop=cap_chown -- -c 'id -u; chown 1:1 /tmp/l86/st.js'
```

```text
0
chown: changing ownership of '/tmp/l86/st.js': Operation not permitted
```

UID 0, lekin `CAP_CHOWN` bounding set'dan olingan va exec'da yangi shell uni qayta olmaydi: `chown` rad etildi. Ikkinchisi - ambient capability. Fayl capability'siz oddiy node nusxasi, lekin ambient'ga `net_bind_service` qo'yilgan:

```bash
setpriv --reuid=l86a --regid=l86a --clear-groups --inh-caps=+net_bind_service \
  --ambient-caps=+net_bind_service /tmp/l86/nocap /tmp/l86/st.js
```

```text
Uid:	30033	30033	30033	30033
CapInh:	0000000000000400
CapPrm:	0000000000000400
CapEff:	0000000000000400
CapBnd:	000001fffeffffff
CapAmb:	0000000000000400
NoNewPrivs:	0
```

Ambient to'plamdagi capability fayl capability'siz dastur exec'idan keyin ham permitted va effective'ga o'tdi. Ambient'ga ko'tarish uchun capability permitted va inheritable'da bo'lishi shart, shuning uchun `--inh-caps` ham berildi. systemd'da bu `AmbientCapabilities=CAP_NET_BIND_SERVICE` va `User=`. Uchinchisi - `no_new_privs`:

```bash
su -s /bin/bash l86a -c 'cd /tmp/l86; ./showid; setpriv --no-new-privs ./showid; setpriv --no-new-privs ./node86 ./st.js'
```

```text
real=30033 eff=0 saved=0
real=30033 eff=30033 saved=30033
Uid:	30033	30033	30033	30033
CapInh:	0000000000000000
CapPrm:	0000000000000000
CapEff:	0000000000000000
CapBnd:	000001fffeffffff
CapAmb:	0000000000000000
NoNewPrivs:	1
```

Setuid-root `showid` (84-dars) avval `eff=0` berdi, `no_new_privs` ostida esa effective UID oddiy foydalanuvchida qoldi. Fayl capability'li `node86` ham `CapPrm: 0` bilan ishga tushdi: bit yoqilgan jarayon fayl capability'sidan foyda ko'rmaydi. (Eslatma: `setpriv`ni root'dan `--reuid` bilan chaqirsangiz u permitted to'plamni to'liq tozalamasligi mumkin va natija boshqacha chiqadi; sinov uchun `su` orqali haqiqiy non-root jarayon oling.)

### execve formulasi hisoblanadi

Formulani TypeScript'da yozamiz va yuqoridagi uch real natijani qayta hosil qilamiz. Bu model, kernel'ning `cap_bprm_creds_from_file` funksiyasining soddalashtirilgan ko'rinishi: setuid va securebits yo'q, `no_new_privs` esa yangi huquq berilsa eski permitted bilan kesish sifatida qo'yilgan:

```os run
type Proc = { uid: number; perm: bigint; eff: bigint; inh: bigint; bnd: bigint; amb: bigint; nnp?: boolean };
type File = { perm: bigint; inh: bigint; eff: boolean } | null;
const ALL = (BigInt(1) << BigInt(41)) - BigInt(1);
const bit = (n: string) => BigInt(1) << BigInt(os.caps.number(n));
function exec(p: Proc, f: File) {
  const root = p.uid === 0;
  let perm: bigint, eff: boolean;
  if (!f && root) { perm = p.inh | p.bnd; eff = true; } // root: fayl to'plamlari "hamma bit"
  else { perm = f ? (p.inh & f.inh) | (f.perm & p.bnd) : BigInt(0); eff = !!f && f.eff; }
  if (p.nnp && (perm & ~p.perm)) perm &= p.perm; // no_new_privs: yangi huquq yo'q
  const amb = f ? BigInt(0) : p.amb;
  perm |= amb;
  return { perm, eff: eff ? perm : amb, inh: p.inh, bnd: p.bnd, amb };
}
const h = (v: bigint) => v.toString(16).padStart(16, "0");
const NB = bit("CAP_NET_BIND_SERVICE");
const user: Proc = { uid: 30033, perm: BigInt(0), eff: BigInt(0), inh: BigInt(0), bnd: ALL ^ bit("CAP_SYS_RESOURCE"), amb: BigInt(0) };
const fcap: File = { perm: NB, inh: BigInt(0), eff: true };
const sinovlar: [string, Proc, File][] = [
  ["non-root + oddiy fayl", user, null],
  ["non-root + fayl cap (ep)", user, fcap],
  ["non-root + fayl cap + no_new_privs", { ...user, nnp: true }, fcap],
  ["non-root, ambient + oddiy fayl", { ...user, perm: NB, inh: NB, amb: NB }, null],
  ["root + oddiy fayl", { ...user, uid: 0 }, null],
  ["root, bounding'da CAP_CHOWN yo'q", { ...user, uid: 0, bnd: ALL ^ bit("CAP_CHOWN") }, null],
];
os.table(sinovlar.map(([nom, p, f]) => {
  const r = exec(p, f);
  return { holat: nom, CapPrm: h(r.perm), CapEff: h(r.eff), CapAmb: h(r.amb), chown: (r.eff & bit("CAP_CHOWN")) !== BigInt(0) ? "ha" : "yo'q" };
}));
```

```text
 holat                              | CapPrm           | CapEff           | CapAmb           | chown
------------------------------------+------------------+------------------+------------------+-------
 non-root + oddiy fayl              | 0000000000000000 | 0000000000000000 | 0000000000000000 | yo'q
 non-root + fayl cap (ep)           | 0000000000000400 | 0000000000000400 | 0000000000000000 | yo'q
 non-root + fayl cap + no_new_privs | 0000000000000000 | 0000000000000000 | 0000000000000000 | yo'q
 non-root, ambient + oddiy fayl     | 0000000000000400 | 0000000000000400 | 0000000000000400 | yo'q
 root + oddiy fayl                  | 000001fffeffffff | 000001fffeffffff | 0000000000000000 | ha
 root, bounding'da CAP_CHOWN yo'q   | 000001fffffffffe | 000001fffffffffe | 0000000000000000 | yo'q
```

Jadval real natijalarni takrorlaydi: fayl capability'si `0x400` beradi, `no_new_privs` ostida esa nol; ambient capability oddiy faylda saqlanadi; root exec'dan keyin bounding'dagi hammasini oladi (`01fffeffffff`, `CAP_SYS_RESOURCE` yo'q), bounding'dan `CAP_CHOWN` chiqarilgan root esa `chown` qila olmaydi. Modelda securebits, setuid, namespace va `CapInh` bo'yicha murakkab holatlar yo'q: ular uchun capabilities(7) ga qarang.

### Mashq: capability auditi

`capAudit` funksiyasi `/proc/<pid>/status` matnidan effective, ambient va bounding capability'larni ajratadi va ruxsat etilgan ro'yxatga solishtiradi. Starter faqat `effective` ni to'ldiradi, qolgan maydonlarni to'ldirmaydi.

```os run
type Audit = { effective: string[]; excess: string[]; ambient: string[]; nnp: boolean; bounded: number };

function capAudit(status: string, allowed: string[]): Audit {
  // TODO: har qatorni "Nom:\tqiymat" ko'rinishida o'qing; CapEff, CapAmb, CapBnd, NoNewPrivs kerak
  const line = (name: string) => status.split("\n").find((l) => l.startsWith(name + ":"))?.split(":")[1].trim() ?? "";
  const effective = os.caps.decode(line("CapEff"));
  return { effective, excess: [], ambient: [], nnp: false, bounded: 0 };
}

const sample = `Name:\tnode
Uid:\t1000\t1000\t1000\t1000
CapInh:\t0000000000000400
CapPrm:\t0000000000000400
CapEff:\t0000000000000400
CapBnd:\t00000000a80425fb
CapAmb:\t0000000000000400
NoNewPrivs:\t1`;
console.log(capAudit(sample, ["CAP_CHOWN"]));
```

```os test
const st = (eff: string, amb: string, bnd: string, nnp: number) => `Name:\tapp\nUid:\t0\t0\t0\t0\nCapInh:\t0000000000000000\nCapPrm:\t${eff}\nCapEff:\t${eff}\nCapBnd:\t${bnd}\nCapAmb:\t${amb}\nNoNewPrivs:\t${nnp}\nSeccomp:\t0`;
const full = "000001ffffffffff";
const s1 = st("0000000000000400", "0000000000000000", "0000000000000400", 1);
const s2 = st("00000000a80425fb", "0000000000000000", "00000000a80425fb", 0);
const s3 = st("0000000000000000", "0000000000002000", full, 0);
check("effective nomlari os.caps tartibida", () => JSON.stringify(capAudit(s1, []).effective) === JSON.stringify(["CAP_NET_BIND_SERVICE"]));
check("excess allowed'dagilarni chiqarib tashlaydi", () => JSON.stringify(capAudit(s1, ["CAP_NET_BIND_SERVICE"]).excess) === "[]" && capAudit(s1, ["CAP_KILL"]).excess.length === 1);
check("14 ta capability'li to'plamda 'excess' tartibi saqlanadi", () => { const r = capAudit(s2, ["CAP_CHOWN", "CAP_KILL", "CAP_NET_RAW"]); return r.effective.length === 14 && r.excess.length === 11 && r.excess[0] === "CAP_DAC_OVERRIDE"; });
check("ambient alohida o'qiladi", () => JSON.stringify(capAudit(s3, []).ambient) === JSON.stringify(["CAP_NET_RAW"]) && capAudit(s3, []).effective.length === 0);
check("NoNewPrivs 1 bo'lsagina nnp true", () => capAudit(s1, []).nnp === true && capAudit(s2, []).nnp === false);
check("bounded - bounding set'dagi capability soni", () => capAudit(s3, []).bounded === 41 && capAudit(s1, []).bounded === 1);
```

## Qachon qo'llamaslik kerak

- **`CAP_SYS_ADMIN` ni "bo'ldi, ishlaydi" uchun berish.** Bu deyarli root: mount, namespace, ko'p qurilma amallari. Docker'da `--privileged` va `--cap-add SYS_ADMIN` ko'pincha shuning uchun xavfli. Kerakli aniq capability'ni topish uchun `strace` va xato (`EPERM`) dan boshlang.
- **Fayl capability'sini hamma joyda ishlatish.** `setcap` faylga bog'langan: dastur yangilanganda (yangi fayl, yangi inode) atribut yo'qoladi, package manager'lar uni saqlamasligi mumkin. Servis uchun systemd `AmbientCapabilities` yoki konteyner `--cap-add` barqarorroq.
- **Interpretator va skriptga `cap_*` berish.** `setcap` ni `node` yoki `python` binarisiga qo'ysangiz, o'sha binar bilan ishlaydigan har qanday kod shu huquqni oladi. Alohida nusxa yoki ambient'dan foydalaning, umumiy interpretatorni o'zgartirmang.
- **`no_new_privs` ni fayl capability'li imidjlar bilan aralashtirish.** Bit yoqilgan konteynerda `setcap` qilingan fayl ishlamaydi (yuqorida ko'rdik), `sudo` ham.
- **Capability'ni UID almashtirish o'rniga qo'yish.** Non-root foydalanuvchi uchun root capability berish, o'sha foydalanuvchining boshqa fayllaridagi huquqini o'zgartirmaydi: capability fayl egaligini emas, tekshiruvlarni chetlab o'tadi (`CAP_DAC_OVERRIDE` esa 84-darsdagi hamma ruxsatlarni chetlab o'tadi, shuning uchun u "kichik" emas).
- **Capability'ni sandbox deb hisoblash.** U faqat imtiyozli amallarni cheklaydi, tizim chaqiruvlarini filtrlamaydi (90-dars), fayl tizimini yopmaydi, resurs limitini ham qo'ymaydi.

## Production'da

Jarayonning haqiqiy to'plamlari: `grep Cap /proc/<pid>/status` va `capsh --decode=<hex>`; `getpcaps <pid>` nomlar bilan beradi. Tizimdagi fayl capability'lari: `getcap -r / 2>/dev/null`, setuid fayllar bilan birga audit qilinadi (84-dars). Konteynerda: `docker run --cap-drop=ALL --cap-add=NET_BIND_SERVICE --security-opt no-new-privileges ...` yoki Kubernetes `securityContext.capabilities.drop: [ALL]` va kerakli `add`. systemd'da `CapabilityBoundingSet=` va `AmbientCapabilities=` bilan to'plamlarni cheklang, `NoNewPrivileges=yes` ni yoqing. 80/443 portlar uchun alternativ: `net.ipv4.ip_unprivileged_port_start` sysctl (bu mashinada 1024) yoki reverse proxy (Nginx root bilan 80-portni oladi, Node 8080 da non-root ishlaydi). `EPERM`/`EACCES` chiqsa, `strace -f -e trace=bind,mount,... <cmd>` qaysi chaqiruv rad etilganini ko'rsatadi, `capabilities(7)` esa unga mos capability'ni topishga yordam beradi.

## Xulosa

- Kernel imtiyozlarni UID 0 ga emas, 41 ta alohida capability'ga bog'laydi; root - hamma capability'ga ega jarayon, bounding set cheklangan konteynerda esa UID 0 ham `chown` qila olmaydi.
- Besh to'plam: permitted (chegara), effective (haqiqiy tekshiruv), inheritable, bounding (qaytmas yuqori chegara), ambient (oddiy dastur exec'ida saqlanadi); hammasi `/proc/<pid>/status` da 16-lik maskada.
- execve formulasi: non-root jarayonning permitted/effective to'plamlari oddiy faylda yo'qoladi, faqat ambient va fayl capability'si (`security.capability`) qoladi.
- 80-portni non-root servisga berishning minimal yo'li - `CAP_NET_BIND_SERVICE`: systemd `AmbientCapabilities=`, konteyner `--cap-add` yoki alohida nusxaga `setcap`.
- `no_new_privs` setuid va fayl capability'larini execve'da bekor qiladi; konteyner va seccomp jarayonlari shu bitga tayanadi.
- Auditda `getcap -r`, `grep Cap /proc/<pid>/status` va `CAP_SYS_ADMIN`, `CAP_DAC_OVERRIDE`, `CAP_SETUID` kabi katta capability'larni qidiring.
