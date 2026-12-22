---
n: 98
slug: linux-artefaktlari
title: "Linux artefaktlari: login tarixi, shell tarixi, paketlar va journal"
summary: "Linux serverda kim kirgan, nima yozgan va nima o'rnatilganini wtmp, lastlog, bash tarixi, dpkg.log va journal'dan o'qish, har birining ishonch chegarasi va o'chirilgan, lekin hali ochiq fayl. Laboratoriyada wtmp baytlarini o'qiysiz, tarixdagi buyruqlarni sessiyaga bog'laysiz."
duration: 50
sources:
  - id: man-utmp
    note: "utmp va wtmp yozuv tuzilmasi, ut_type qiymatlari, logout va reboot yozuvlari, fayl formati mashinaga bog'liqligi, yozish huquqi ogohlantirishi"
  - id: man-bash-history
    note: "HISTFILE, HISTCONTROL, HISTTIMEFORMAT, histappend, tarix shell chiqishida yozilishi, vaqt belgisi qatorlari"
  - id: dpkg-log
    note: "/var/log/dpkg.log qator shakllari: startup, status, action va conffile"
  - id: man-journalctl
    note: "--since, --utc, --list-boots, --verify (FSS bilan haqiqiylik tekshiruvi)"
  - id: man-proc
    note: "/proc/pid orqali ishlab turgan process va ochiq fayllar"
  - id: man-proc-pid-exe
    note: "/proc/pid/exe havolasi va o'chirilgan faylda (deleted) qo'shimchasi"
  - id: man-unlink
    note: "ochiq fayl oxirgi deskriptor yopilguncha saqlanishi"
  - id: debian-13-notes
    note: "last, lastb va lastlog olib tashlangani, o'rniga wtmpdb va lastlog2"
quiz:
  - q: "`~/.bash_history` da shubhali buyruq yo'q. Bundan nima kelib chiqadi?"
    options:
      - "Buyruq ishlatilmagan: bash uni darhol yozardi"
      - "Hujumchi interaktiv kirmagan: har qanday login tarixda iz qoldiradi"
      - "Hech narsa isbotlanmaydi: tarix sozlamaga va foydalanuvchiga bog'liq"
      - "Tarix fayli bo'sh emas, demak server toza"
    answer: 2
    explain: "Bash HISTCONTROL va HISTFILE sozlamalariga qarab yozadi, ro'yxat odatda shell tugaganda faylga tushadi, fayl egasining nazoratida. Mustaqil manba (auditd execve, jarayon loglari) kerak."
  - q: "wtmp da `pts/1` uchun USER_PROCESS yozuvi bor, DEAD_PROCESS yo'q. Eng to'g'ri talqin?"
    options:
      - "Sessiya ochiq yoki logout yozilmagan: boshqa manba bilan tasdiqlash kerak"
      - "Foydalanuvchi albatta hozir ham tizimda"
      - "Yozuv soxta: haqiqiy login har doim o'z juftligi bilan birga yoziladi"
      - "Login muvaffaqiyatsiz, shuning uchun logout yo'q"
    answer: 0
    explain: "Juftlik yo'qligi noma'lumlik. Ishlab turgan tizimda process ro'yxati, journal va reboot yozuvlari bilan solishtiriladi."
  - q: "`ls -l /proc/4242/exe` natijasida `(deleted)` ko'rindi. Bu nimani anglatadi?"
    options:
      - "Process tugagan, `/proc` da qoldig'i turibdi"
      - "Fayl nomi o'chirilgan, lekin process uni ishlatmoqda"
      - "Fayl tizimi shikastlangan: yadro faylni topa olmayapti va uni yo'qolgan deb ko'rsatyapti"
      - "Bu zararli dastur belgisi: qonuniy xizmatning fayli ishlab turganda o'chmaydi"
    answer: 1
    explain: "unlink semantikasi: ochiq fayl oxirgi deskriptor yopilguncha qoladi. Paket yangilanishidan keyin ham shunday bo'ladi, shuning uchun hukm emas."
  - q: "wtmp faylidagi manba manzili 203.0.113.20. Keyingi to'g'ri qadam?"
    options:
      - "Manzilni bloklab, hodisani yopish"
      - "Tashqi manzil, demak hujum tasdiqlandi"
      - "wtmp'dagi manzilni ofisning ma'lum manziliga tahrirlash"
      - "sshd logi, buyruq izi va odatiy manbalar bilan solishtirish"
    answer: 3
    explain: "wtmp faqat login yozuvini beradi: usul, buyruq va odat boshqa manbalarda. Bitta manba asosida yopilmaydi."
  - q: "dpkg.log vaqti mahalliy, auditd esa Unix soniyasida. Birlashtirishdan oldin nima qilinadi?"
    options:
      - "Ikkala fayl satrlarini birlashtirib, matn sifatida alifbo tartibida saralash"
      - "Server vaqt mintaqasini aniqlab, ikkalasini UTC'ga keltirish"
      - "Mahalliy vaqtli `dpkg.log` ni timeline'dan butunlay chiqarish"
      - "Har doim auditd vaqtiga 5 soat qo'shib, `dpkg.log` bilan tenglashtirish"
    answer: 1
    explain: "Mintaqani yozib qo'yish shart; taxminiy siljish qo'shish noto'g'ri tartib beradi."
  - q: "`journalctl --verify` muvaffaqiyatli o'tdi. Bu nimani isbotlaydi?"
    options:
      - "Har bir log yozuvidagi xabar matni haqiqatan rost ekanini"
      - "Hodisa oralig'idagi hech bir journal fayli o'chirilmaganini"
      - "Journal fayllari ichki jihatdan izchil ekanini"
      - "Server buzilmagan va hujumchi root huquqini olmaganini"
    answer: 2
    explain: "man: verify fayl ichki izchilligini tekshiradi, FSS va --verify-key bilan haqiqiylikni. O'chirilgan butun fayl yoki manbada o'zgartirilgan xabar uchun markaziy nusxa kerak."
task:
  title: "Tarixdagi buyruqni sessiyaga bog'lang"
  prompt: |
    `attribute(sessions, entries, user)` funksiyasini yozing. `sessions` - `{ user, host, start, end }` (`end` ochiq sessiyada `null`), `entries` - `{ time, cmd }` (`time` `null` bo'lishi mumkin). Har yozuv uchun tartib bilan bitta satr qaytaring:

    - `"vaqtsiz"`: `time` yo'q;
    - `"sessiyasiz"`: shu foydalanuvchining hech bir sessiyasi vaqtni qamramaydi (chegaralar kiradi);
    - `"noaniq"`: birdan ortiq sessiya qamraydi;
    - aks holda o'sha sessiyaning `host` qiymati.
  lang: ts
  starter: |
    type Session = { user: string; host: string; start: string; end: string | null };
    type Entry = { time: string | null; cmd: string };

    function attribute(sessions: Session[], entries: Entry[], user: string): string[] {
      // TODO: vaqtni foydalanuvchi sessiyalari bilan solishtiring
      return entries.map(() => "sessiyasiz");
    }

    const F = soc.forensics;
    const sessions = F.sessions(F.wtmpRead(F.sampleWtmp()));
    const history = F.bashHistory("#1772511060\nid\n#1772511600\nls -la /etc/cron.d\n#1772513400\ncat /etc/hostname\n");
    console.log(attribute(sessions, history.entries, "deploy"));
  solution: |
    type Session = { user: string; host: string; start: string; end: string | null };
    type Entry = { time: string | null; cmd: string };

    function attribute(sessions: Session[], entries: Entry[], user: string): string[] {
      return entries.map((e) => {
        const t = e.time;
        if (t === null) return "vaqtsiz";
        const hit = sessions.filter((s) => s.user === user && s.start <= t && (s.end === null || t <= s.end));
        if (!hit.length) return "sessiyasiz";
        return hit.length > 1 ? "noaniq" : hit[0].host;
      });
    }

    const F = soc.forensics;
    const sessions = F.sessions(F.wtmpRead(F.sampleWtmp()));
    const history = F.bashHistory("#1772511060\nid\n#1772511600\nls -la /etc/cron.d\n#1772513400\ncat /etc/hostname\n");
    console.log(attribute(sessions, history.entries, "deploy"));
  solutionNotes: |
    - Faqat shu foydalanuvchining sessiyalari olinadi: boshqa odamning oynasi hisoblanmaydi.
    - Ochiq sessiya (`end: null`) boshlanishidan keyin hamma vaqtni qamraydi.
    - ISO 8601 UTC matnlarini to'g'ridan-to'g'ri solishtirish mumkin.
    - Ikki sessiya ustma-ust tushsa, tarix fayli qaysi oynadan yozilganini aytmaydi: "noaniq" - halol javob.
  checklist:
    - "vaqtsiz yozuv alohida belgilanadi"
    - "boshqa foydalanuvchi sessiyasi hisoblanmaydi"
    - "ochiq sessiya to'g'ri ishlanadi"
    - "ustma-ust sessiyalar noaniq deb qaytadi"
---

## Muammo

Avtopark MChJ'ning `www` serverida kechasi noma'lum manzildan kirish bo'lgani aytiladi. Admin `~/.bash_history` ni ochadi: unda faqat `ls` va `cd`. U "hech narsa qilmagan" deydi. Ikkinchi xodim `last` chiqishiga qaraydi va boshqa narsani ko'radi. Uchinchisi `apt` tarixini tekshirmaydi ham, chunki buyruqlar orasida o'rnatish yo'q edi.

Uchala manba ham o'z savoliga javob beradi va o'z chegarasi bor. Ularni bir-birining o'rniga ishlatish noto'g'ri xulosaga olib keladi.

## Asosiy g'oya

### Manbalar xaritasi

| Artefakt | Savol | Asosiy chegara |
|---|---|---|
| `/var/run/utmp` | Hozir kim tizimda | Hamma dastur yozmaydi |
| `/var/log/wtmp` | Login, logout, reboot tarixi | Mashinaga bog'liq ikkilik format; yozadigan dastur yozmasa bo'sh |
| `/var/log/lastlog` | Har foydalanuvchining oxirgi kirishi | Faqat oxirgisi, tarix emas |
| `~/.bash_history` | Shellda yozilgan buyruqlar | Foydalanuvchi nazoratida, sozlamaga bog'liq |
| `/var/log/dpkg.log` | Paket o'rnatish, yangilash, o'chirish | Faqat paket menejeri orqali |
| journal | Xizmatlar va tizim xabarlari | Saqlash muddati va sozlama chegaralaydi |

## Chuqurroq: har manbaning ishonch chegarasi

### wtmp va lastlog

`utmp(5)` wtmp'ning formati utmp bilan bir xil ekanini aytadi: ikkilik yozuvlar ketma-ketligi. Har yozuvda `ut_type` (masalan `USER_PROCESS` = 7, `DEAD_PROCESS` = 8, `BOOT_TIME` = 2), process id, terminal, foydalanuvchi, masofaviy host va vaqt bor. Logout bo'sh foydalanuvchi nomli yozuv, `~` terminali va `reboot` yoki `shutdown` nomi tizim yuklanishini bildiradi. `wtmp` ni `login`, `init` va ayrim `getty` yuritadi; ular faylni yaratmaydi, fayl o'chirilsa qayd qilish to'xtaydi.

Man sahifasi ikki ogohlantirish beradi: format mashinaga bog'liq va boshqa foydalanuvchilar yoza oladigan utmp soxta loglarga yo'l ochadi. Demak fayl tahlili qaysi arxitekturada ekanini bilib qilinadi.

`lastlog` har foydalanuvchining oxirgi kirishini saqlaydi. `lastlog(8)` uni sparse fayl deb ta'riflaydi va aylantirmaslikni aytadi: katta UID'lar bo'lsa `ls -l` haqiqiy hajmdan ancha katta son ko'rsatadi.

Distributiv versiyasini ham tekshiring. Bu formatlar 2038-yil muammosiga ega, shuning uchun Debian 13 `last`, `lastb` va `lastlog` buyruqlarini olib tashlagan: o'rniga alohida o'rnatiladigan `wtmpdb` va `lastlog2` paketlari taklif qilinadi. Bunday serverda klassik fayl yo'qligi yoki eskirib qolgani o'zi shubhali belgi emas, login tarixi journal va markaziy logdan olinadi.

### Shell tarixi

Bash tarixni default `~/.bash_history` da saqlaydi (`HISTFILE`). Muhim nozikliklar:

- ro'yxat odatda shell tugaganda faylga yoziladi (`histappend` bo'lsa qo'shiladi), shuning uchun ochiq sessiyaning buyruqlari diskda bo'lmasligi mumkin;
- `HISTCONTROL` va `HISTIGNORE` ayrim qatorlarni saqlamaydi, `HISTFILE` bo'sh bo'lsa tarix umuman yozilmaydi;
- `HISTTIMEFORMAT` o'rnatilgan bo'lsa, fayldagi `#` va raqam qatori keyingi yozuv vaqtini bildiradi; aks holda vaqt yo'q.

Demak tarixda buyruq yo'qligi dalil emas. Ko'r nuqtani yopish uchun buyruqlarni mustaqil manbadan yozing: auditd `execve` qoidasi (13-dars) va markaziy log. Ular foydalanuvchi qo'lida emas.

### Paketlar va journal

`dpkg.log` qatorlari `YYYY-MM-DD HH:MM:SS` bilan boshlanadi: `startup`, `status`, amal (`install`, `upgrade`, `remove`, `purge` va boshqalar) va `conffile`. Vaqt mahalliy, shuning uchun server mintaqasi yozilmasa timeline xato bo'ladi.

Journal uchun `journalctl --since`, `--utc` va `--list-boots` asosiy filtrlar. `--verify` fayl ichki izchilligini, FSS (Forward Secure Sealing) yoqilgan va tekshiruv kaliti bo'lsa haqiqiylikni ham tekshiradi.

```bash
journalctl --utc --since "2026-03-03 00:00:00" -u ssh
journalctl --list-boots
last -F
ls -l /proc/*/exe 2>/dev/null | grep '(deleted)'
```

### O'chirilgan, lekin ochiq fayl

Linux'da faylni o'chirish uning nomini olib tashlaydi. Agar biror process uni hali ochiq tutgan bo'lsa, tarkib oxirgi deskriptor yopilguncha saqlanadi. Ishlab turgan processning bajariladigan fayli o'chirilsa, `/proc/<pid>/exe` havolasi `(deleted)` qo'shimchasini ko'rsatadi. Himoyachi uchun xulosa: processni darhol o'ldirmang, avval `/proc/<pid>` orqali ma'lumot va fayl nusxasini oling (95-darsdagi tartib). Zararsiz sabab ham ko'p: paket yangilangan, xizmat esa hali eski versiyada ishlayapti.

### Uch manbani birga o'qish

Alohida artefakt kam gapiradi, ammo ustma-ust qo'yilganda savollar aniqlashadi. Oddiy tekshirish tartibi:

| Savol | Birinchi manba | Tasdiq |
|---|---|---|
| Kim, qachon, qayerdan kirdi | `wtmp`, sshd logi | `lastlog`, markaziy log |
| Qaysi usul bilan kirdi | sshd xabari (parol yoki kalit) | `authorized_keys` o'zgarishi |
| Kirgach nima ishga tushdi | auditd `execve` | shell tarixi, `sudo` logi |
| Nima o'rnatildi | `dpkg.log` | fayl vaqtlari, journal |
| Nima qoldirildi | persistence inventari (54-dars) | baseline farqi |

Tasdiq ustunidagi manba birinchisidan mustaqil bo'lishi shart. `wtmp` va `lastlog` bitta login jarayoni yozadi, shuning uchun ularning mosligi kuchsiz tasdiq; markaziy logdagi sshd satri esa boshqa joyda saqlanadi.

Login yozuvi bo'lib, buyruq izi umuman yo'q bo'lsa, ikki narsani o'ylang. Birinchisi: kirish interaktiv shell emas, masalan fayl uzatish yoki tunnel bo'lishi mumkin, unda tarix yozilmaydi. Ikkinchisi: buyruqlar yozilgan, lekin manba yoqilmagan. Ikkalasida ham javob "hech narsa qilinmagan" emas, "bu manbalar buni ko'rmaydi".

### Manbani himoyalash

Bu artefaktlarning hammasi tekshirilayotgan hostda turadi, ya'ni root huquqini olgan odam ularni o'zgartira oladi. Himoya choralari oldindan qilinadi: muhim loglar real vaqtda boshqa serverga yuboriladi (19-dars), saqlash joyi o'zgarmas rejimda bo'ladi (20-dars), log yuborish to'xtashi alohida alert beradi (30-dars). Tergov paytida esa mahalliy nusxa va markaziy nusxa solishtiriladi: faqat markazda bor satrlar mahalliy faylda yo'qligi o'zi topilma.

Buning uchun qoidalar ham kerak: `wtmp` yo'q bo'lib qolsa yoki hajmi birdan kichraysa, journal fayllari kamaysa, auditd to'xtasa. Bular hodisa isboti emas, ammo ko'rish qobiliyati yo'qolayotganini bildiradi va shu sababli yuqori ustuvorlik oladi.

### Journal va log saqlash muddati

Artefaktdan javob kutishdan oldin u qancha orqaga borishini tekshiring. Journal faqat xotirada saqlanayotgan bo'lsa, qayta yuklash uni yo'qotadi; diskda saqlanayotgan bo'lsa ham hajm va muddat chegarasi eski yozuvlarni o'chiradi. `journalctl --list-boots` qaysi yuklanishlar mavjudligini va ularning birinchi va oxirgi yozuv vaqtini ko'rsatadi: hodisa sanasi ro'yxatda bo'lmasa, bu manbadan javob yo'q.

```bash
journalctl --disk-usage
journalctl --list-boots
ls -l /var/log/wtmp* /var/log/dpkg.log*
```

Log aylantirish (rotation) tufayli eski yozuvlar `.1` yoki siqilgan fayllarda bo'ladi. Ularni ham yig'ing, aks holda timeline boshlanishi sun'iy ravishda hodisaga to'g'ri kelib qoladi va "bundan oldin hech narsa bo'lmagan" degan noto'g'ri taassurot beradi. Hisobotga har manbaning birinchi yozuv vaqtini yozib qo'ying: bu o'quvchiga ko'rinish qayerdan boshlanishini ko'rsatadi. Saqlash muddati hodisa aniqlanadigan odatiy vaqtdan qisqa bo'lsa, buni tizim egasiga chora sifatida bildiring.

### Zararsiz tushuntirishlarni tekshirish

Har topilmaga avval oddiy izoh qidiring, keyin uni dalil bilan rad eting yoki tasdiqlang. Tashqi manzildan kirish ofisdan tashqarida ishlayotgan administrator bo'lishi mumkin: undan so'raladi, lekin javob mustaqil manba bilan tekshiriladi (VPN yozuvi, MFA hodisasi, navbatchilik jadvali), chunki akkaunt egasining "bu men emasman" yoki "menman" degani ham bir manba. Tungi `dpkg` amallari avtomatik yangilanish bo'lishi mumkin: `startup` qatorlari va jadval shuni ko'rsatadi. `(deleted)` bilan turgan xizmat yangilanishdan keyin qayta ishga tushirilmagan bo'lishi mumkin.

Izoh topilsa ham yozib qo'ying: nima ko'rilgan, qaysi izoh tekshirilgan va nimaga asoslanib qabul qilingan. Shunda o'sha signal keyingi safar kelganda boshqa tahlilchi noldan boshlamaydi, qoida egasi esa istisno kerakmi degan qarorni dalil bilan qiladi (36-dars). Izoh topilmasa, topilma ochiq qoladi va severity qarori shu noaniqlik bilan qabul qilinadi.

## Misol: uch artefakt

> **Ta'lim maqsadida.** Begona manzildan kirish va undan keyingi buyruqlar bu yerda sintetik yozuvlar. Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasiga tushishi mumkin (kurs talqini); login va shell tarixi shaxsga doir ma'lumot, ularni vakolat va zarur hajm doirasida o'qing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

`soc.forensics.sampleWtmp()` x86_64 joylashuvidagi 384 baytlik yozuvlar yasaydi. Avval baytlarni o'qib sessiyalarni juftlaymiz.

```soc run
const F = soc.forensics;
const bytes = F.sampleWtmp();
const recs = F.wtmpRead(bytes);
console.log(`${bytes.length} bayt, ${recs.length} yozuv`);
for (const s of F.sessions(recs)) console.log(`${s.user.padEnd(9)} ${s.line} ${s.host.padEnd(13)} ${s.start.slice(11, 19)}-${s.end ? s.end.slice(11, 19) : "ochiq"}`);
try { F.wtmpRead(bytes.slice(1)); } catch (e) { console.log((e as Error).message.replace(/^.*?: /, "")); }
```

```text
2304 bayt, 6 yozuv
a.karimov pts/0 10.20.10.103  04:00:00-04:25:00
deploy    pts/1 203.0.113.20  04:10:00-04:40:00
deploy    pts/0 10.20.30.5    05:00:00-ochiq
uzunlik 384 ga karrali emas: 2303
```

`deploy` bitta kunda ikki manbadan kirgan: tashqi 203.0.113.20 dan va ichki 10.20.30.5 dan. Ikkinchi sessiyada logout yo'q. Oxirgi qator kesilgan fayl holatini ko'rsatadi: bir bayt yetishmasa, o'qish rad etiladi, jimgina noto'g'ri yozuv berilmaydi. Model faqat x86_64 glibc va IPv4 ni ko'radi.

Endi shell tarixi va paket jurnali.

```soc run
const F = soc.forensics;
const h = F.bashHistory("whoami\n#1772511060\nid\n#1772511600\nls -la /etc/cron.d\n#1772511000\nuname -a\n");
for (const e of h.entries) console.log(e.time ? e.time.slice(11, 19) : "vaqtsiz ", e.cmd);
for (const w of h.warnings) console.log("ogohlantirish:", w);
const log = "2026-03-03 09:12:40 startup archives unpack\n2026-03-03 09:12:41 install jq:amd64 <none> 1.7\n2026-03-03 09:12:43 status installed jq:amd64 1.7";
for (const r of F.dpkgLog(log, 5)) if (r.action !== "startup") console.log(r.time, r.action, r.pkg, r.state ?? r.available);
```

```text
vaqtsiz  whoami
04:11:00 id
04:20:00 ls -la /etc/cron.d
04:10:00 uname -a
ogohlantirish: vaqt orqaga ketgan: 2026-03-03T04:10:00Z < 2026-03-03T04:20:00Z
ogohlantirish: 1 ta yozuvda vaqt yo'q
2026-03-03T04:12:41Z install jq:amd64 1.7
2026-03-03T04:12:43Z status jq:amd64 installed
```

Ikki ogohlantirish: vaqtsiz yozuv va vaqt orqaga ketishi. Ikkalasi ham "tahrirlangan" degani emas (bir nechta shell faylni qo'shib yozishi mumkin), lekin tartibga ishonmaslik sababi. `dpkgLog` ning ikkinchi argumenti server mintaqasi (UTC+5): 09:12 mahalliy vaqt UTC'da 04:12 bo'lib chiqadi. Shu vaqt wtmp'dagi tashqi sessiya ichiga tushadi, lekin `a.karimov` sessiyasi ham shu daqiqani qamraydi, va kim o'rnatganini paket jurnali aytmaydi.

### Mashq: tarixdagi buyruqni sessiyaga bog'lang

Har buyruq qaysi login sessiyasiga mos kelishini aniqlang. Mos kelmaslik o'zi muhim signal.

```soc run
type Session = { user: string; host: string; start: string; end: string | null };
type Entry = { time: string | null; cmd: string };

function attribute(sessions: Session[], entries: Entry[], user: string): string[] {
  // TODO: vaqtni foydalanuvchi sessiyalari bilan solishtiring
  return entries.map(() => "sessiyasiz");
}

const F = soc.forensics;
const sessions = F.sessions(F.wtmpRead(F.sampleWtmp()));
const history = F.bashHistory("#1772511060\nid\n#1772511600\nls -la /etc/cron.d\n#1772513400\ncat /etc/hostname\n");
console.log(attribute(sessions, history.entries, "deploy"));
```

```soc test
const S = (user: string, host: string, a: string, b: string | null) => ({ user, host, start: `2026-03-03T${a}:00Z`, end: b ? `2026-03-03T${b}:00Z` : null });
const E = (t: string | null) => ({ time: t ? `2026-03-03T${t}:00Z` : null, cmd: "id" });
const two = [S("deploy", "h1", "10:00", "11:00"), S("deploy", "h2", "10:30", null), S("ali", "h3", "08:00", "09:00")];
check("misoldagi buyruqlar", () => attribute(sessions, history.entries, "deploy").join() === "203.0.113.20,203.0.113.20,sessiyasiz");
check("vaqtsiz yozuv", () => attribute(two, [E(null)], "deploy")[0] === "vaqtsiz");
check("ustma-ust sessiya noaniq", () => attribute(two, [E("10:45")], "deploy")[0] === "noaniq");
check("ochiq sessiya keyingi vaqtni qamraydi", () => attribute(two, [E("23:00")], "deploy")[0] === "h2");
check("boshqa foydalanuvchi sessiyasi hisoblanmaydi", () => attribute(two, [E("08:30")], "deploy")[0] === "sessiyasiz");
check("chegara kiradi", () => attribute(two, [E("11:00"), E("10:00")], "deploy").join() === "noaniq,h1");
```

## Qachon qo'llamaslik kerak

**Bitta artefakt bilan hukm qilmang.** wtmp login borligini, tarix esa yozilgan qatorlarni ko'rsatadi; ikkalasi ham nima bo'lganini to'liq aytmaydi.

**Shaxsiy tarixni keraksiz o'qimang.** Shell tarixida parol va shaxsiy manzillar bo'lishi mumkin. Faqat hodisa qamrovidagi akkaunt va oraliq.

**Buzilgan hostdagi vositalarga ishonmang.** `last` yoki `ls` natijasi almashtirilgan dasturdan chiqishi mumkin; faylni ko'chirib, ishonchli muhitda o'qing (95-dars).

**Konteynerda bu fayllar ko'pincha bo'sh yoki yo'q.** Konteyner uchun host va orkestrator loglari asosiy manba.

**Loglarni "tozalash" yoki tahrirlash bilan tekshirmang.** Tekshiruv faqat nusxada.

## Amalda nima qilish kerak

- Serverlarda auditd `execve` qoidasini yoqing va natijani markazga yuboring;
- `wtmp`, `lastlog`, journal va `dpkg.log` ni triage to'plamiga qo'shing (96-dars);
- journal'ning diskda saqlanishi va muddatini tekshiring, muhim xizmatlar uchun FSS haqida qaror qiling;
- `HISTTIMEFORMAT` ni administratorlar uchun standart qiling, lekin uni dalil kafolati deb emas, qulaylik deb biling;
- server mintaqasini inventarga yozing yoki hamma serverni UTC'ga o'tkazing;
- `(deleted)` processni topsangiz, o'ldirishdan oldin nusxa rejasini ishlating.

## Xulosa

- wtmp login va logout'ni, lastlog faqat oxirgi kirishni, dpkg.log paket amallarini beradi; har biri o'z savoliga.
- Shell tarixi foydalanuvchi qo'lida: yo'qligi dalil emas.
- Vaqtlar birlashtirishdan oldin UTC'ga keltiriladi.
- O'chirilgan, lekin ochiq fayl process tugaguncha qoladi: avval nusxa, keyin to'xtatish.
- Keyingi dars Windows artefaktlarida "ishga tushganmi" savolini ko'radi.
