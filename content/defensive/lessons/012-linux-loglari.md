---
n: 12
slug: linux-loglari
title: "Linux loglari: journald, auth.log, sudo va SSH yozuvlari"
summary: "Linux'da autentifikatsiya izlari qayerda va qanday ko'rinadi: journald trusted maydonlari, sshd xabarlarining shakli, sudo yozuvi va sshd LogLevel ko'r nuqtasi. Laboratoriyada muvaffaqiyatli va muvaffaqiyatsiz kirishlar ajratiladi, soxta matnli yozuv esa trusted maydon bilan fosh qilinadi."
duration: 50
sources:
  - id: man-journalctl
    note: "journalctl filtrlari (FIELD=VALUE), --since, --identifier, -o json, --verify va FSS"
  - id: man-systemd-journald
    note: "Journal qayerdan yig'adi, metadata soxtalashtirib bo'lmaydigan tarzda qo'shilishi, saqlash joylari va kirish huquqi"
  - id: man-sshd
    note: "sshd ulanish, autentifikatsiya va tugashini tizim logiga yozishi, -T bilan amaldagi konfiguratsiyani chiqarish"
  - id: openssh-src
    note: "auth.c, auth_log: xabar shakli Accepted/Failed/Partial, invalid user va yozilish darajasi (INFO yoki VERBOSE) shartlari"
  - id: man-journal-fields
    note: "`_` prefiksli trusted maydonlarni journald qo'shishi va mijoz kodi o'zgartira olmasligi, _COMM, _EXE, _AUDIT_LOGINUID ma'nosi"
quiz:
  - q: "`journalctl -t sshd` natijasida `Accepted password for root` satri ko'rindi. Uni sshd yozganini nima isbotlaydi?"
    options:
      - "`SYSLOG_IDENTIFIER=sshd`: uni journald jarayon nomidan o'zi belgilaydi"
      - "Matnning `auth.c` chiqaradigan xabar shakliga harfma-harf mosligi"
      - "Journald o'zi qo'shgan `_COMM`, `_EXE`, `_UID` kabi maydonlar"
      - "Satr auth toifasida: unga faqat root xizmatlari yoza oladi"
    answer: 2
    explain: "Identifikator va matnni yozuvchi jarayonning o'zi tanlaydi. `_` prefiksli maydonlarni journald qo'shadi va mijoz kodi ularni o'zgartira olmaydi. -t faqat identifikator bo'yicha filtrlaydi."
  - q: "`sshd` LogLevel INFO bo'lib, haqiqiy foydalanuvchiga ikki marta noto'g'ri SSH kaliti bilan urinildi. Logda nima bo'ladi?"
    options:
      - "Ikkala urinish ham INFO'da yoziladi: har rad etish xato sanaladi"
      - "VERBOSE darajada yoziladi, INFO sozlamasida ko'rinmasligi mumkin"
      - "Kalit urinishlari hech qaysi darajada yozilmaydi, faqat parol"
      - "Ular faqat sudo jurnalida ko'rinadi: kalit root nomidan tekshiriladi"
    answer: 1
    explain: "auth.c da muvaffaqiyat, partial, mavjud bo'lmagan foydalanuvchi, parol usuli yoki MaxAuthTries yarmiga yetgan urinishlar INFO'ga ko'tariladi. Qolgani VERBOSE. Parol emas, kalit urinishi bo'lsa va soni kam bo'lsa, INFO'da ko'rinmaydi."
  - q: "Server logida `Failed password for invalid user admin`. `invalid user` nimani anglatadi?"
    options:
      - "Akkaunt bor va SSH'ga ruxsatli, faqat parol noto'g'ri"
      - "Akkaunt ko'p urinishdan keyin PAM tomonidan qulflangan"
      - "Nomda taqiqlangan belgi bor, parol umuman tekshirilmagan"
      - "sshd bu nomni yaroqli foydalanuvchi deb qabul qilmagan"
    answer: 3
    explain: "Ko'pincha bunday akkaunt umuman yo'q, internet shovqinining katta qismi shu. Mavjud akkaunt sshd qoidasi (masalan `DenyUsers`) bilan rad etilganda ham shu so'z yoziladi. `invalid user` siz xato urinish yaroqli akkauntga qaratilgan va muhimroq."
  - q: "`sudo` satri: `deploy : PWD=/home/deploy ; USER=root ; COMMAND=/usr/bin/id`. Undan nimani bilib bo'lmaydi?"
    options:
      - "Kim qaysi buyruqni kimning nomidan ishga tushirganini"
      - "Manba IP'ni va sessiya qaysi usulda ochilganini"
      - "Buyruq paytida foydalanuvchi qaysi papkada turganini"
      - "Buyruqqa qanday argumentlar berilganini"
    answer: 1
    explain: "sudo satrida manzil yo'q. Uni SSH satri bilan vaqt va foydalanuvchi bo'yicha, yaxshisi sessiya identifikatori yoki auditd `ses` orqali bog'lash kerak (13 va 28-darslar)."
  - q: "`journalctl --verify` xatosiz o'tdi. Nima isbotlandi?"
    options:
      - "Fayllar ichki tuzilishi izchil; FSS'siz haqiqiylik isbotlanmaydi"
      - "Hech bir yozuv o'chirilmagan yoki qo'shilmagan, hatto root tomonidan"
      - "Serverdagi yozuvlar SIEM nusxasi bilan satrma-satr bir xil"
      - "Serverga ruxsatsiz kirilmagan, chunki sessiyalar ham solishtiriladi"
    answer: 0
    explain: "--verify ichki izchillikni tekshiradi. Haqiqiylik faqat FSS yoqilgan va verify kaliti berilganda tekshiriladi. Root huquqiga ega hujumchi yozuvlarni boshqacha yo'l bilan yo'qotishi mumkin, shuning uchun tashqi nusxa kerak (20-dars)."
  - q: "Persistent journal yo'q, faqat `/run/log/journal` bor. Server qayta yoqilsa nima bo'ladi?"
    options:
      - "journald o'chishdan oldin hammasini `/var/log/journal` ga ko'chiradi"
      - "Hech narsa: `/run` ham diskda, faqat hajmiga chegara qo'yilgan"
      - "Journal yozuvlari yo'qoladi: `/run` vaqtinchalik joy"
      - "journald ularni SIEM'ga yuborib, tasdiq kelgach qayta yuklaydi"
    answer: 2
    explain: "Volatile saqlash qayta yuklashda yo'qoladi. Hodisadan keyin server o'chirilgan bo'lsa, dalil ketgan bo'lishi mumkin. Storage sozlamasini oldindan tekshiring."
task:
  title: "Trusted maydon bilan SSH kirishlarini saralash"
  prompt: |
    `sshLogins(lines)` funksiyasini yozing. `lines` - `journalctl -o json` uslubidagi JSON satrlar. Natija: `{ accepted: {user, src, method}[], failed: number, forged: number }`.

    - Faqat `MESSAGE` `soc.logs.parseAuth` bo'yicha SSH hodisasi bo'lgan yozuvlar qaraladi.
    - Yozuv ishonchli hisoblanadi: `_COMM` `sshd` yoki `sshd-session` va `_UID` `"0"`. Aks holda `forged` ga qo'shiladi va boshqa hisobga kirmaydi.
    - Ishonchli `success` yozuvlari `accepted` ga (tartib saqlanadi), `failure` lar `failed` ga sanaladi.
  lang: ts
  starter: |
    function sshLogins(lines: string[]) {
      const accepted: { user: string; src: string; method: string }[] = [];
      let failed = 0;
      let forged = 0;
      for (const line of lines) {
        const msg = JSON.parse(line).MESSAGE;
        // TODO: trusted maydonlarni tekshiring, muvaffaqiyat va muvaffaqiyatsizlikni ajrating
        if (String(msg).startsWith("Accepted")) failed++;
      }
      return { accepted, failed, forged };
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
    const lines = day.of("linux").filter((e) => e.host === "www").map((e) => soc.logs.journal(e));
    console.log(sshLogins(lines));
  solution: |
    function sshLogins(lines: string[]) {
      const accepted: { user: string; src: string; method: string }[] = [];
      let failed = 0;
      let forged = 0;
      for (const line of lines) {
        const { trusted, claimed } = soc.logs.parseJournal(line);
        const auth = soc.logs.parseAuth(claimed.MESSAGE ?? "");
        if (!auth || auth.event !== "ssh") continue;
        const real = (trusted._COMM === "sshd" || trusted._COMM === "sshd-session") && trusted._UID === "0";
        if (!real) forged++;
        else if (auth.result === "success") accepted.push({ user: auth.user, src: auth.src, method: auth.method });
        else failed++;
      }
      return { accepted, failed, forged };
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
    const lines = day.of("linux").filter((e) => e.host === "www").map((e) => soc.logs.journal(e));
    console.log(sshLogins(lines));
  solutionNotes: |
    - Ishonch yozuv matniga emas, journald qo'shgan maydonlarga tayanadi.
    - `sudo` va boshqa xabarlar `parseAuth` bo'yicha SSH emas, shuning uchun o'tkazib yuboriladi.
    - `forged` sanog'i 0 bo'lishi "soxtalashtirish yo'q" degani emas: root huquqiga ega tomon boshqacha ta'sir qilishi mumkin. Bu nazorat faqat oddiy foydalanuvchi darajasidagi soxtalikni ushlaydi.
    - Real tizimda `_EXE` va `_SYSTEMD_UNIT` ham tekshiriladi, chunki `_COMM` qisqa nom.
  checklist:
    - "faqat SSH xabarlari sanaladi"
    - "ishonchsiz yozuv accepted va failed ga qo'shilmaydi"
    - "sshd-session ham ishonchli"
    - "natijada manba IP va usul bor"
---

## Muammo

Kechasi `www` serveridagi loglarda `Accepted password for root from 10.0.0.5` satri topildi. Yangi boshlagan tahlilchi darhol "root bilan kirishdi" deb incident ochadi. Tajribali hamkasbi oldin boshqa savol beradi: bu satrni kim yozgan? Oddiy foydalanuvchining dasturi ham aynan shu matnli, hatto `sshd` identifikatorli xabar yuborishi mumkin. Aksincha holat ham bor: haqiqiy urinishlar logda umuman ko'rinmasligi mumkin, chunki sshd ularni standart sozlamada past darajada yozadi.

Linux autentifikatsiya loglari SOC'ning eng ko'p o'qiladigan matnlari. Ularning shakli va chegarasini bilmasdan xulosa chiqarish ikki tomonga xato qiladi.

## Asosiy g'oya

### journald

`systemd-journald` kernel xabarlari, `syslog(3)` chaqiruvlari, native Journal API, xizmatlarning stdout va stderr oqimi va kernel audit yozuvlarini yig'ib, indekslangan **journal** ga yozadi. Har yozuvga u jarayon haqidagi metadata qo'shadi va hujjat bu ma'lumot soxtalashtirib bo'lmaydigan tarzda yig'ilishini aytadi.

Maydonlar ikki guruhga bo'linadi:

| Guruh | Misol | Kim qo'yadi |
|---|---|---|
| Trusted (`_` prefiksi) | `_PID`, `_UID`, `_COMM`, `_EXE`, `_CMDLINE`, `_SYSTEMD_UNIT`, `_AUDIT_LOGINUID` | journald, mijoz kodi o'zgartira olmaydi |
| Jarayon yozgan | `MESSAGE`, `SYSLOG_IDENTIFIER`, `PRIORITY` | yozuvchi jarayon |

Shu sabab "`MESSAGE` nima deydi" va "xabarni kim yozdi" alohida savollar. Birinchisiga matn, ikkinchisiga trusted maydonlar javob beradi.

Saqlash joyi: doimiy `/var/log/journal/` yoki vaqtinchalik `/run/log/journal/` (qayta yuklashda yo'qoladi). `Storage=auto` sozlamasida `/var/log/journal/` papkasi mavjud bo'lsa doimiy saqlanadi, aks holda vaqtinchalik. Standart qiymat distributiv yig'ilishiga bog'liq, shuning uchun amaldagisini tekshiring. Journal fayllarini o'qish `systemd-journal` guruhiga berilgan.

Ko'p distributivda journald bilan yonma-yon syslog daemon ham ishlaydi va xabarlarni `/var/log/auth.log` kabi matn fayliga yozadi. Matn faylida trusted maydonlar yo'q, faqat satr. Tergovda ikkalasini solishtirish mumkin.

### journalctl bilan savol berish

```bash
journalctl _COMM=sshd _COMM=sshd-session --since "2026-03-10 00:00:00" -o json
journalctl -t sshd -t sudo --since today
journalctl --verify
```

`FIELD=VALUE` ko'rinishidagi filtrlar maydon bo'yicha ishlaydi, bitta maydon ikki marta berilsa "yoki" deb tushuniladi; `-t` (`--identifier`) esa jarayon o'zi yozgan identifikator bo'yicha. Dalil sifatida `_COMM` kabi trusted maydon ustuvor. `--verify` journal fayllarining ichki izchilligini tekshiradi; Forward Secure Sealing (FSS) yoqilgan va verify kaliti berilgan bo'lsa, haqiqiyligini ham.

## Chuqurroq: sshd va sudo

### sshd xabar shakli

`sshd` ulanishning boshlanishi, autentifikatsiyasi va tugashini tizim logiga yozadi. Autentifikatsiya satri `auth.c` dagi bitta joydan chiqadi:

```text
<natija> <usul> for [invalid user ]<foydalanuvchi> from <IP> port <port> ssh2[: <qo'shimcha>]
```

Natija `Accepted`, `Failed`, `Partial` yoki `Postponed`; usul `password`, `publickey`, `keyboard-interactive/pam` va boshqalar; `publickey` uchun qo'shimcha qismda kalit turi va fingerprint bo'ladi. `invalid user` sshd bu nomni yaroqli foydalanuvchi deb qabul qilmaganini bildiradi: odatda tizimda bunday akkaunt yo'q, lekin mavjud akkaunt `AllowUsers` yoki `DenyUsers` kabi qoida tufayli, yoki shell fayli yo'qligi yoki bajarilmasligi sabab rad etilganda ham shunday yoziladi. MaxAuthTries oshib ketsa alohida `maximum authentication attempts exceeded` xabari chiqadi.

Yangi OpenSSH'da (9.8 dan) `sshd` ikki dasturga bo'lingan: tinglovchi `sshd` va har sessiya uchun `sshd-session`, shuning uchun ayrim xabarlar `sshd-session` nomi bilan keladi. Qoidangiz faqat `sshd` ni qidirsa, yangilanishdan keyin jim qoladi.

### Yozilish darajasi: muhim ko'r nuqta

`auth_log` funksiyasida har satr avval `VERBOSE` darajada turadi va faqat quyidagi holatlarda `INFO` ga ko'tariladi:

- autentifikatsiya muvaffaqiyatli yoki qisman muvaffaqiyatli;
- foydalanuvchi yaroqsiz (`invalid user`);
- usul `password`;
- muvaffaqiyatsiz urinishlar `MaxAuthTries` ning yarmiga yetgan.

Demak `INFO` sozlamasida mavjud foydalanuvchiga bir necha marta noto'g'ri kalit bilan qilingan urinish logga tushmaydi. Qoidaning ko'r nuqtasini yopish uchun sshd'da `LogLevel VERBOSE` yoqing: shunda past darajada qoladigan bu urinishlar ham yoziladi (muvaffaqiyatli kirishdagi kalit fingerprinti `INFO` da ham bor). Hajm oshishini hisobga oling va o'zgarishni sinab ko'ring.

Amaldagi sozlamani taxmin qilmang, so'rab oling. `sshd -T` konfiguratsiyani tekshirib, kuchda bo'lgan qiymatlarni chiqaradi:

```bash
sudo sshd -T | grep -i -E "loglevel|passwordauthentication|permitrootlogin|maxauthtries"
```

Natija faylda yozilgani emas, dastur qabul qilgan sozlama: `Include` bilan ulangan boshqa fayl yoki standart qiymat hisobga olinadi. `Match` bloklari bor bo'lsa, ma'lum ulanish shartlari uchun qiymat boshqacha bo'lishi mumkin.

### sudo

Oddiy `sudo` satri:

```text
deploy : PWD=/home/deploy ; USER=root ; COMMAND=/usr/bin/id
```

Chapda buyruqni bergan foydalanuvchi, `USER` qaysi nomdan ishlagani, `COMMAND` buyruqning o'zi. Satrda manba IP yo'q; SSH satri bilan vaqt va foydalanuvchi bo'yicha bog'lash evristika. Aniqroq bog'lash audit tizimidagi sessiya identifikatori orqali (13-dars). `sudo` ruxsatsiz urinishlarni ham yozadi, shuning uchun muvaffaqiyatsiz holatlar uchun alohida qoida qo'ying.

### Yo'qolish va cheklovlar

Journal to'liq nusxa emas. Ikki sababni eslang. Birinchisi **rate limiting**: journald juda ko'p yozadigan xizmatning xabarlarini sozlangan chegaradan keyin tashlaydi, va aynan shovqin payti (masalan ko'p urinish) eng ko'p yozuv paydo bo'ladi. Chegara qiymati sozlamada beriladi: uni muhim xizmatlar uchun tekshiring va tashlangan xabarlar haqida jurnalda qanday iz qolishini sinov bilan aniqlang. Ikkinchisi **disk chegarasi**: journal belgilangan hajmga yetgach eski yozuvlar o'chiriladi. Shuning uchun hodisadan bir oy keyin so'ralgan satr serverda topilmasligi mumkin.

Uchinchi holat jim qolishdir: yig'uvchi agent to'xtasa yoki fayl aylantirilgandan keyin yangi faylni o'qimay qolsa, SIEM'da sukut bo'ladi, sukut esa "hech narsa bo'lmadi" degani emas. `www` dan kelayotgan autentifikatsiya hodisalari soni nolga tushishi ham alert sharti bo'lishi kerak (30-dars).

### Tergovda savollar tartibi

Bitta shubhali `Accepted` satri uchun quyidagi tartib ko'p vaqtni tejaydi.

| Savol | Qayerdan | Nima javob beradi |
|---|---|---|
| Satrni kim yozgan | trusted maydonlar | soxta emasligi |
| Manba tanishmi | shu akkauntning oldingi kirishlari | yangi IP yoki usul |
| Oldidan urinishlar bo'lganmi | shu manbaning `Failed` satrlari | tanlash izi |
| Keyin nima qilingan | `sudo`, audit yozuvlari | ta'sir darajasi |
| Kalit bilanmi | qo'shimcha qismdagi fingerprint | qaysi kalit, egasi kim |

Kalit fingerprinti alohida qimmat: kalit egasi inventari bo'lsa (4-dars), `publickey` kirishi ham "kim" savoliga javob beradi. Inventar bo'lmasa, xizmat akkaunti ostida besh odam ishlatgan kalit hech narsa demaydi.

### Markazga nimani yuborish kerak

Har serverdagi butun journalni yuborish shart emas. SOC uchun boshlang'ich to'plam:

| Hodisa | Nega kerak |
|---|---|
| sshd autentifikatsiyasi (`Accepted`, `Failed`, `invalid user`) | kirish urinishi va natijasi |
| sessiya ochilishi va yopilishi | sessiya davomiyligi |
| `sudo` buyruqlari va rad etishlari | huquq oshirish |
| akkaunt va guruh o'zgarishlari | yangi yoki kengaytirilgan huquq |
| xizmat ishga tushishi va to'xtashi, jumladan log agentining o'zi | jim qolish va o'zgarishlar |

Har yozuv bilan host nomi, trusted maydonlar va qabul vaqti ketsin. Yuborish ro'yxati qoidalardan kelib chiqsin: ro'yxatdagi hodisa uchun savol bo'lmasa, u faqat hajm qo'shadi.

## Misol: kirishlarni o'qish

> **Ta'lim maqsadida.** SSH parol tanlash izi va xodim kirishlari bu yerda himoyachi ko'radigan sintetik log sifatida berilgan; ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini), xodim loglarini esa faqat vakolat va zarur hajmda ko'ring (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

### Muvaffaqiyatli kirishlar manzarasi

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const rows: { vaqt: string; host: string; user: string; usul: string; src: string }[] = [];
let failed = 0, unknown = 0;
for (const ev of day.of("linux")) {
  const auth = soc.logs.parseAuth(String(ev.data.message));
  if (!auth || auth.event !== "ssh") continue;
  if (auth.result === "failure") { failed++; if (auth.invalidUser) unknown++; continue; }
  rows.push({ vaqt: soc.time.local(ev.t).slice(11), host: ev.host!, user: auth.user, usul: auth.method, src: auth.src });
}
soc.table(rows);
console.log(`muvaffaqiyatsiz: ${failed}, shundan mavjud bo'lmagan akkauntga: ${unknown}`);
```

```text
 vaqt     | host | user      | usul      | src
----------+------+-----------+-----------+--------------
 03:07:23 | www  | deploy    | password  | 203.0.113.20
 13:03:44 | db01 | a.karimov | publickey | 10.20.10.103
 13:17:31 | db01 | deploy    | publickey | 10.20.20.40
 13:31:12 | www  | deploy    | publickey | 10.20.20.40
 13:33:47 | db01 | a.karimov | publickey | 10.20.10.103
 13:50:12 | db01 | deploy    | publickey | 10.20.20.40
 16:20:13 | www  | deploy    | publickey | 10.20.20.40
muvaffaqiyatsiz: 200, shundan mavjud bo'lmagan akkauntga: 45
```

Qatorlarni bir qarashda o'qish mumkin: bittadan boshqa hamma kirish ichki manbadan va kalit bilan; o'sha bittasi tashqi manzildan, parol bilan, soat 03:07 da. Bu farq shubhani kuchaytiradi. Muvaffaqiyatsizlarning ko'pi mavjud foydalanuvchiga qaratilgan (ssenariy `deploy` nomini tanlagan), mavjud bo'lmaganlari esa internet shovqini.

### Journal yozuvi va soxta matn

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const real = day.of("linux").find((e) => String(e.data.message).startsWith("Accepted password"))!;
const line = soc.logs.journal(real);
const other = JSON.stringify({
  __REALTIME_TIMESTAMP: "1773094200000000", _HOSTNAME: "www", _UID: "1001", _COMM: "logger",
  SYSLOG_IDENTIFIER: "sshd", MESSAGE: "Accepted password for root from 10.20.10.103 port 40000 ssh2",
});
for (const l of [line, other]) {
  const j = soc.logs.parseJournal(l);
  console.log(`matn: ${j.claimed.MESSAGE}`);
  console.log(`  identifikator=${j.claimed.SYSLOG_IDENTIFIER} _COMM=${j.trusted._COMM} _UID=${j.trusted._UID}`);
}
console.log("auth.log ko'rinishi:", soc.logs.render(real));
```

```text
matn: Accepted password for deploy from 203.0.113.20 port 51514 ssh2
  identifikator=sshd _COMM=sshd _UID=0
matn: Accepted password for root from 10.20.10.103 port 40000 ssh2
  identifikator=sshd _COMM=logger _UID=1001
auth.log ko'rinishi: Mar  9 22:07:23 www sshd[4200]: Accepted password for deploy from 203.0.113.20 port 51514 ssh2
```

Ikkala yozuv ham `sshd` identifikatorli. Faqat trusted maydonlar farqni ko'rsatadi: ikkinchisini `_UID` 1001 bo'lgan `logger` dasturi yozgan. Matn faylida (`auth.log` ko'rinishi, oxirgi satr) bunday farq ko'rinmaydi, va RFC 3164 vaqti yil hamda mintaqasiz (11-dars). Bu satrdagi 22:07:23 UTC, jadvaldagi 03:07:23 esa o'sha lahzaning Toshkent vaqti. Model soddalashtirilgan: real journal yozuvida maydonlar ko'proq va `_COMM` yangi versiyalarda `sshd-session` bo'lishi mumkin.

### Mashq: trusted maydon bilan saralash

Starter matnning boshiga qarab sanaydi va natijani teskari chiqaradi.

```soc run
function sshLogins(lines: string[]) {
  const accepted: { user: string; src: string; method: string }[] = [];
  let failed = 0;
  let forged = 0;
  for (const line of lines) {
    const msg = JSON.parse(line).MESSAGE;
    // TODO: trusted maydonlarni tekshiring, muvaffaqiyat va muvaffaqiyatsizlikni ajrating
    if (String(msg).startsWith("Accepted")) failed++;
  }
  return { accepted, failed, forged };
}

const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const lines = day.of("linux").filter((e) => e.host === "www").map((e) => soc.logs.journal(e));
console.log(sshLogins(lines));
```

```soc test
const rec = (comm: string, uid: string, msg: string) => JSON.stringify({ __REALTIME_TIMESTAMP: "1", _COMM: comm, _UID: uid, SYSLOG_IDENTIFIER: "sshd", MESSAGE: msg });
const ok = "Accepted publickey for a.karimov from 10.20.10.103 port 5 ssh2: ED25519 SHA256:abc";
const bad = "Failed password for invalid user admin from 203.0.113.9 port 6 ssh2";
check("ssenariyda bitta muvaffaqiyatli parolli kirish", () => sshLogins(lines).accepted.some((a) => a.method === "password" && a.src === "203.0.113.20" && a.user === "deploy"));
check("muvaffaqiyatsizlar soni mos", () => sshLogins(lines).failed === day.of("linux").filter((e) => e.host === "www" && String(e.data.message).startsWith("Failed password")).length);
check("sshd-session ham ishonchli", () => sshLogins([rec("sshd-session", "0", ok)]).accepted.length === 1);
check("boshqa dastur yozgani soxta", () => { const r = sshLogins([rec("logger", "1001", ok), rec("sshd", "1001", bad)]); return r.forged === 2 && r.accepted.length === 0 && r.failed === 0; });
check("sudo satri hisobga olinmaydi", () => { const r = sshLogins([rec("sudo", "0", "  deploy : PWD=/x ; USER=root ; COMMAND=/usr/bin/id")]); return r.forged === 0 && r.failed === 0 && r.accepted.length === 0; });
```

### "Yangi manba" signalining false positive'lari

Jadvaldagi ikkinchi savol eng ko'p signal beradi, lekin yolg'on signal ham beradi. CI serveri yangi manzilga ko'chirilgan, administrator uydan VPN'siz ulangan, NAT manzili o'zgargan, yangi server `deploy` kalitini birinchi marta ishlatmoqda: bularning hammasi "yangi manba". Shuning uchun signalni ikkita fakt bilan kuchaytiring: usul odatdagidan farqli (kalit o'rniga parol) va oldidan urinishlar bor. Faqat yangi manbaning o'zi ko'rib chiqish navbatiga past ustuvorlikda tushsin. O'zgarishlar jurnali (deploy, tarmoq ishlari) tahlilchiga ochiq bo'lsa, bunday holat bir necha daqiqada yopiladi. Yopishda sababni yozing: keyingi safar shu manba "tanish" ro'yxatiga kim va qanday asos bilan qo'shilgani bilinsin.

### Muammodagi savolga javob

Boshidagi `root` satri uchun tahlilchi trusted maydonlarni ko'radi: `_COMM` `sshd` yoki `sshd-session` bo'lmasa yoki `_UID` `0` bo'lmasa, satr root kirishi dalili emas. Bu holatda savol o'zgaradi: kim va nega shunday xabar yozgan? Test skripti bo'lishi ham, log oqimini chalkashtirishga urinish ham mumkin; ikkalasi ham tekshiriladi va qaror yoziladi. Maydonlar haqiqiy sshd'ga mos kelsa, keyingi qadam jadvaldagi savollar: manba `10.0.0.5` kimga tegishli va root kirishi umuman ruxsat etilganmi.

## Qachon qo'llamaslik kerak

**Matn satriga ko'r ishonish.** Trusted maydonlar mavjud bo'lsa, ulardan foydalaning. Markaziy yig'ishda faqat matnni yuborsangiz, bu farqni yo'qotasiz: agent JSON maydonlarini yuborsin.

**Har `Failed password` ga alert.** Ochiq SSH'da bu doimiy shovqin. Alert muvaffaqiyat, yangi manba va parol usuli kabi kontekst bilan qurilsin (1-darsdagi voronka).

**`auth.log` yo'qligi bo'yicha "kirish bo'lmagan" xulosasi.** Fayl aylantirilgan, journal vaqtinchalik yoki LogLevel past bo'lishi mumkin. Yo'qlik dalil emas.

**Journal'ni o'zgarmas dalil deb bilish.** Root huquqiga ega tomon yozuvlarga ta'sir qila oladi. Tashqi nusxa va tekshiruvsiz u faqat mahalliy manba (20-dars).

**Foydalanuvchi faoliyatini keragidan ko'p yig'ish.** Autentifikatsiya hodisalari bilan butun shell tarixini yig'ish bir xil emas, ikkinchisi alohida asos talab qiladi.

## Amalda nima qilish kerak

- Har serverda journal doimiy saqlanishini (`/var/log/journal/`) va disk chegarasini tekshiring.
- sshd'da `LogLevel VERBOSE` ni, avval sinab, ishga tushiring.
- Qoidalaringizda `sshd` va `sshd-session` ikkalasini kiriting; OpenSSH yangilanishidan keyin sinov yozuvi bilan tekshiring.
- Markaziy yig'ishda `_COMM`, `_UID`, `_SYSTEMD_UNIT`, `_EXE` maydonlarini ham yuboring.
- Internetga ochiq SSH'da parol bilan kirishni o'chirishni talab qiling: log tahlili yaxshi, lekin hujum yuzasini kamaytirish undan ham yaxshi.
- Kirish alerti uchun uchta belgini yozing: yangi manba, parol usuli, ish vaqtidan tashqari.

## Xulosa

- journald `_` maydonlarini o'zi qo'shadi; `MESSAGE` va identifikator jarayonniki va soxta bo'lishi mumkin.
- sshd autentifikatsiya satri aniq shaklga ega; `invalid user`, usul va manba shu yerda.
- `INFO` darajada ba'zi muvaffaqiyatsiz urinishlar ko'rinmaydi, `VERBOSE` ko'r nuqtani yopadi.
- `sudo` satrida manba yo'q, bog'lash uchun sessiya identifikatori kerak.
- Keyingi dars Linux audit tizimi: syscall darajasidagi iz va `auid`.
