---
n: 91
slug: playbook-web-server
title: "Playbook: web server buzilishi"
summary: "Web serverda shubhali fayl yoki process ko'rinsa: dalilni saqlash, trafikdan chiqarish, shu server yetadigan sir va tizimlarni tekshirish, zaif joyni tuzatish va toza image'dan qayta deploy. Nega faylni o'chirish yetarli emas. Laboratoriyada sintetik web shell izi web va auditd loglaridan hamda fayl baseline'idan topiladi."
duration: 50
sources:
  - id: cisa-webshell
    note: "NSA va ASD qo'llanmasi: known-good nusxa bilan solishtirish, vaqt belgisiga ishonmaslik, file integrity monitoring, segmentatsiya, web trafik anomaliyasi"
  - id: attack-t1505-003
    note: "Web Shell: ta'rif va aniqlash strategiyasi (web katalogda kutilmagan fayl va web server process'idan bola process)"
  - id: nist-800-86
    note: "Dalil yig'ishda o'zgaruvchan ma'lumot ustunligi va yaxlitlikni hujjatlash"
  - id: k8s-security-context
    note: "readOnlyRootFilesystem: container ildiz fayl tizimi faqat o'qish uchun"
quiz:
  - q: "Yuklash katalogida kutilmagan `.php` fayl topildi. Birinchi harakat?"
    options:
      - "Faylni darhol o'chirib, web serverni tozalangan deb kartani yopish"
      - "Avval dalilni saqlab, keyin serverni trafikdan chiqarish"
      - "Serverni qayta yoqib, shubhali process va ulanishlarni to'xtatish"
      - "Faylga sinov so'rovi yuborib, nima qilishini javobidan bilish"
    answer: 1
    explain: "O'chirish yoki qayta yoqish dalilni yo'q qiladi va kirish yo'li ochiq qoladi. Noma'lum faylni ishga tushirish esa hech qachon."
  - q: "Faylning `mtime` qiymati oxirgi rejali deploy vaqtiga to'g'ri keladi. Bu nimani isbotlaydi?"
    options:
      - "Fayl qonuniy: u rejali deploy bilan kelgan"
      - "Fayl zararli: vaqt deploy'ga ataylab moslangan"
      - "Vaqtning o'zi hech narsani isbotlamaydi, mazmun solishtiriladi"
      - "Deploy pipeline buzilgan, chunki begona fayl faqat shu yo'l bilan shu vaqtni oladi"
    answer: 2
    explain: "NSA va ASD qo'llanmasi shubhali tizimdagi vaqt belgisiga ishonmaslikni aytadi. Uni faqat tartib belgisi sifatida ishlating."
  - q: "`php-fpm` process'i `/usr/bin/id` ni ishga tushirdi. Bu nega kuchli signal?"
    options:
      - "Web ilova runtime'i odatda bunday tizim utilitasini chaqirmaydi"
      - "`id` o'zi zararli dastur hisoblanadi"
      - "Har qanday bola process Linux'da kompromiss belgisi"
      - "auditd faqat hujum paytida yozuv qoldiradi"
    answer: 0
    explain: "Signal ota va bola juftligidan chiqadi. Ba'zi ilovalar haqiqatan tashqi process chaqiradi, shuning uchun baseline bilan solishtiriladi."
  - q: "Serverdagi web shell o'chirildi, zaiflik tuzatilmadi. Ertaga nima bo'lishi mumkin?"
    options:
      - "Hech narsa: hujumchining serverdagi yagona tayanchi shu fayl edi"
      - "Fayl shu yo'l bilan qaytishi, o'g'irlangan sirlar esa ishlayverishi mumkin"
      - "O'sha nomdagi fayl qaytmaydi: server uni endi rad etadi"
      - "Hujumchi IP'si bloklansa, zaiflik xavfsiz bo'ladi"
    answer: 1
    explain: "Fayl oqibat, kirish yo'li esa sabab. Redeploy, patch va sir almashtirish birga bajariladi."
  - q: "Web server ma'lumotlar bazasi parolini o'qiy oladi. Playbook'da `secrets` qadami nimani talab qiladi?"
    options:
      - "Faqat DB administratori parolini almashtirish"
      - "O'qish logi yo'q sirlarni xavfsiz deb hisoblash"
      - "Server yeta oladigan barcha sirlarni almashtirish"
      - "Sirlarni o'qish isbotlanmaguncha almashtirmay, loglarni kuchaytirilgan kuzatuvga olish"
    answer: 2
    explain: "Serverda buyruq bajarilgan bo'lsa, u yerdagi sirlar o'qilgan deb qabul qilinadi. O'qilmaganini isbotlash qiyin."
task:
  title: "Shubhali skriptlarni web logdan topish"
  prompt: |
    `suspects(reqs, knownGood)` funksiyasini yozing. Shubhali yo'l: `.php` bilan tugaydi, `knownGood` ro'yxatida yo'q va kamida bitta so'rovga 400 dan kichik status qaytgan. Natija yo'l bo'yicha saralangan `{ path, sources }` ro'yxati; `sources` - muvaffaqiyatli so'rov yuborgan manbalarning takrorsiz, saralangan ro'yxati.
  lang: ts
  starter: |
    type Req = { method: string; path: string; status: number; src: string };

    function suspects(reqs: Req[], knownGood: string[]) {
      // TODO: hozir har .php so'rovi shubhali
      return reqs.filter((r) => r.path.endsWith(".php")).map((r) => ({ path: r.path, sources: [r.src] }));
    }

    const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["web-shell"] });
    const reqs = d.of("web").map((e) => ({ method: e.data.method, path: e.data.path, status: e.data.status, src: e.src }));
    console.log(suspects(reqs, ["/index.php"]));
  solution: |
    type Req = { method: string; path: string; status: number; src: string };

    function suspects(reqs: Req[], knownGood: string[]) {
      const by = new Map<string, Set<string>>();
      for (const r of reqs) {
        if (r.status >= 400 || !r.path.endsWith(".php") || knownGood.includes(r.path)) continue;
        let s = by.get(r.path);
        if (!s) by.set(r.path, (s = new Set()));
        s.add(r.src);
      }
      return [...by].map(([path, s]) => ({ path, sources: [...s].sort() })).sort((a, b) => a.path.localeCompare(b.path));
    }

    const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["web-shell"] });
    const reqs = d.of("web").map((e) => ({ method: e.data.method, path: e.data.path, status: e.data.status, src: e.src }));
    console.log(suspects(reqs, ["/index.php"]));
  solutionNotes: |
    - Known-good ro'yxat asosiy filtr: qonuniy `index.php` ham 200 qaytaradi.
    - 404 so'rov faylning mavjudligini ko'rsatmaydi, u skanerlash izi bo'lishi mumkin.
    - Faqat kengaytma va status: bu triage yordamchisi, hukm emas. Fayl mazmuni diskda tekshiriladi.
  checklist:
    - "Known-good yo'llar chiqarib tashlanadi"
    - "Faqat muvaffaqiyatli javoblar"
    - "Manbalar takrorsiz"
    - "Natija saralangan"
---

## Muammo

`dev-panel` serverida tunda `www-data` foydalanuvchisi nomidan `id` va `uname` ishga tushgani haqida alert keladi. Server egasi "kimdir diagnostika qilayotgandir" deydi. Tahlilchi web logda `/uploads/` katalogidagi begona `.php` faylga so'rovlarni ko'radi. Kimdir faylni o'chirib, hodisani yopishni taklif qiladi. Ertasi kuni fayl yangi nom bilan qaytadi.

Web server internetga ochiq turadi va ko'pincha ma'lumotlar bazasi, ichki xizmat va sirlarga yo'l beradi. U buzilsa, javob fayl bilan tugamaydi: kirish yo'li, o'qilgan sirlar va tarqalish ham yopiladi.

## Asosiy g'oya

**Web shell** (ATT&CK `T1505.003`) - ochiq web serverga joylangan skript bo'lib, hujumchiga serverga so'rov orqali kirish darvozasi beradi va persistence vazifasini bajaradi. Kodining tafsiloti bu kursda yo'q: himoyachi uchun muhimi izlar.

| Iz | Qayerda | Cheklovi |
|---|---|---|
| Web katalogda kutilmagan fayl | FIM, known-good solishtirish | baseline bo'lmasa ko'rinmaydi |
| Yangi yo'lga `POST`, keyin shu yo'lga takroriy so'rov | web access log | so'rov tanasi odatda logga tushmaydi |
| Web process'idan `sh`, `id`, `curl` kabi bola process | auditd, Sysmon, EDR | ilova ichida bajarilsa yangi process bo'lmaydi |
| Web serverdan kutilmagan chiquvchi ulanish | flow, proxy, firewall | qonuniy tashqi API ham bor |
| Notanish user agent va manzil | web log | oson o'zgaradi |

ATT&CK'ning aniqlash strategiyasi ham shu zanjirga tayanadi: web katalogda fayl yaratilishi, undan keyin web server process'idan kutilmagan utilita. Bitta iz emas, ularning ketma-ketligi ishonch beradi.

## Chuqurroq: playbook va qayta deploy

### Tartib

Kurs playbook'i (`soc.ir.playbooks.webserver`): `evidence`, `isolate`, `scope`, `secrets`, `patch`, `redeploy`, `monitor`.

1. **Dalil.** Web va ilova loglari, fayl ro'yxati hash bilan, shubhali faylning nusxasi, ishlayotgan process'lar va tarmoq ulanishlari, imkon bo'lsa xotira. NIST SP 800-86 tez yo'qoladigan ma'lumotga ustunlik berishni eslatadi: avval xotira va ulanishlar, keyin disk. Fayllar va hash'lar qayerda, kim tomonidan olingani yoziladi (95-darsda chain of custody).
2. **Trafikdan chiqarish.** Load balancer'dan olib tashlash, firewall bilan cheklash yoki segmentni yopish. Bu tasdiq talab qiladi, chunki xizmat to'xtaydi. Shu serverga kiruvchi va chiquvchi trafikni birga cheklang.
3. **Qamrov.** Server qaysi sirlarni o'qiy oladi, qaysi ichki xizmatlarga ulanadi, boshqa serverlarda shu fayl yoki shu manzil ko'rinadimi (bir xil ilova nusxalari).
4. **Sirlar.** DB paroli, API kalit, sessiya kaliti, cloud roli: o'qilgan deb hisoblab almashtiriladi.
5. **Patch.** Kirish yo'li tuzatiladi: fayl yuklash tekshiruvi, eskirgan komponent, noto'g'ri huquq. Yo'l topilmagan bo'lsa, shuni ochiq yozing va serverni kuzatuvsiz qaytarmang.
6. **Qayta deploy** toza image'dan, keyin kuzatuv.

### Nega o'chirish yetarli emas

O'chirilgan fayl ko'pincha yagona iz emas. Hujumchi boshqa fayl, cron yozuvi yoki yangi SSH kaliti qoldirgan bo'lishi mumkin (54-dars). Shuning uchun **qayta deploy**, ya'ni toza, versiyalangan image'dan server yoki konteynerni qayta yaratish, "tozalash" dan ishonchli. Eski disk image dalil sifatida saqlanadi.

### Fayl va vaqt belgisi

NSA va ASD qo'llanmasi web shell'ni topishning eng yaxshi usuli sifatida ishlab turgan ilovani tekshirilgan **known-good** nusxa bilan solishtirishni keltiradi. Ular vaqt belgisiga ishonmaslikni ham ogohlantiradi: `mtime` qasddan o'zgartirilishi mumkin. Qo'shimcha himoya: web katalogga yozish huquqini cheklash, o'zgarishga FIM alerti, yuklash katalogida skript bajarilishini o'chirish (57 va 59-darslar).

### Dalilni olishda nimani buzmaslik kerak

Web server ishlab turadi, shuning uchun dalil yig'ishning o'zi holatni o'zgartiradi. Tartib yordam beradi: avval ishlayotgan process va ochiq ulanishlar ro'yxati, keyin xotira (vositasi tayyor bo'lsa), so'ng shubhali fayl va loglar nusxasi. Har nusxaga hash olinadi, olingan vaqti va kim olgani yoziladi. Nusxalar serverdan tashqaridagi, kirishi cheklangan joyga ketadi.

Loglar alohida e'tibor talab qiladi. Web server loglari rotatsiya bilan o'chishi mumkin, ilova loglari esa konteyner qayta yaratilganda yo'qoladi. Markaziy tizimga yuborilgan nusxa (19-dars) bu xavfni kamaytiradi va serverdagi logni o'zgartirgan hujumchidan ham himoya qiladi. Access logda URL, status, hajm va user agent bor, so'rov tanasi va ko'pincha sessiya ma'lumoti yo'q. Demak "nima yuborilgan edi" savoliga web log javob bermaydi: buni fayl, process va ma'lumotlar bazasi auditidan qidiring.

Web logda IP manzil ham ehtiyot bilan o'qiladi. Server oldida load balancer yoki proxy bo'lsa, haqiqiy manba `X-Forwarded-For` dan keladi va faqat ishonchli proxy qo'shgan qismiga ishoniladi (16-dars).

### Qamrov: bu server yagonami

Bir image'dan bir nechta server yaratilgan bo'lsa, zaiflik ham hammasida bir xil. Barcha nusxalarda shu fayl yo'li va shu manbadan so'rovlarni qidiring. Keyin serverdan ichkariga qarang: ma'lumotlar bazasi loglarida web foydalanuvchisidan noodatiy so'rov hajmi, ichki xizmatlarga yangi ulanishlar, cloud metadata yoki rol orqali qilingan API chaqiruvlar (92-dars). Server DMZ'da bo'lsa va ichki tarmoqqa keng yo'li bo'lsa, qamrov shu yo'l bo'ylab kengayadi (50-dars).

| Savol | Manba |
|---|---|
| Fayl qaysi serverlarda bor? | FIM, fayl inventari |
| Shu manba yana qayerga so'rov yuborgan? | barcha web va WAF loglari |
| Server qayerga chiqqan? | flow, proxy, firewall |
| Qaysi sirlar o'qilishi mumkin edi? | konfiguratsiya, muhit o'zgaruvchilari, sir saqlagich auditi |

### Kirishni ochish mezoni

Qayta deploy'dan keyin serverni trafikka qaytarishdan oldin: zaiflik tuzatilgani tekshirilgan, barcha sirlar almashtirilgan, FIM baseline yangi image uchun olingan, web runtime bolalari qoidasi ishlayapti va sinov hodisasi bilan tasdiqlangan. Kuzatuv davrida shu manzil va fayl yo'li bo'yicha alert saqlanadi. Hujumchi manzilini bloklash yordamchi chora, lekin mezon emas: u oson o'zgaradi.

### Konteynerda playbook qanday o'zgaradi

Konteynerlashtirilgan ilovada "serverni ajratish" boshqacha ko'rinadi. Pod'ni o'chirsangiz, orkestrator xuddi shu image'dan yangisini yaratadi va zaiflik qaytadi, yozilgan fayl esa yo'qoladi, ya'ni dalil ham ketadi. Shuning uchun avval trafikni to'xtatish (servis selektoridan chiqarish yoki tarmoq siyosati), keyin konteyner fayl tizimidagi image'dan farqni va loglarni saqlash, so'ng tuzatilgan image'ni deploy qilish kerak. Yozish mumkin bo'lmagan fayl tizimi (`readOnlyRootFilesystem`) va root bo'lmagan foydalanuvchi shu turdagi fayl joylashni qiyinlashtiradi, lekin yozish mumkin bo'lgan yuklash katalogi qolsa, u yerda bajarishni alohida cheklash kerak.

Pod xizmat akkauntining tokeni va muhit o'zgaruvchilaridagi sirlar ham "server yetadigan sirlar" ro'yxatiga kiradi (71-dars).

## Misol: web logdan fayl tizimigacha

> **Ta'lim maqsadida.** Web shell orqali serverga kirish bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["web-shell"] });
const reqs = d.of("web").filter((e) => String(e.data.path).startsWith("/upload") && e.data.status < 400);
for (const e of reqs) console.log(e.time.slice(11, 19), e.src, e.data.method, e.data.path, e.data.status);
console.log("web runtime bolalari:");
for (const e of d.of("auditd").filter((x) => String(x.data.ppidExe).includes("php-fpm")))
  console.log(e.time.slice(11, 19), e.user, e.data.exe);
```

```text
23:03:20 203.0.113.33 POST /upload/avatar 201
23:04:20 203.0.113.33 POST /uploads/avatar-81.php 200
23:04:45 203.0.113.33 POST /uploads/avatar-81.php 200
23:05:10 203.0.113.33 POST /uploads/avatar-81.php 200
23:05:35 203.0.113.33 POST /uploads/avatar-81.php 200
web runtime bolalari:
23:04:20 www-data /usr/bin/id
23:04:45 www-data /usr/bin/uname
23:05:10 www-data /usr/bin/cat
23:05:35 www-data /usr/bin/ps
```

Uch bosqich ketma-ket ko'rinadi: yuklash so'rovi, yangi yo'lga takroriy `POST` va har so'rov bilan bir soniyada web runtime'ning yangi bola process'i. Vaqtlar soatlar sinxron bo'lsagina ishonchli (10-dars). Skanerlash (404 to'lqini) bu ro'yxatga kirmaydi.

Endi diskdagi holat. `soc.host.snapshot` va `compare` baseline bilan farqni ko'rsatadi. Fayllar mazmuni sun'iy belgi.

```soc run
const base = soc.host.snapshot({
  "/var/www/html/index.php": { content: "v1" },
  "/var/www/html/config.php": { content: "cfg" },
});
const now = soc.host.snapshot({
  "/var/www/html/index.php": { content: "v1" },
  "/var/www/html/config.php": { content: "cfg-o'zgardi" },
  "/var/www/html/uploads/avatar-81.php": { content: "namuna", owner: "www-data" },
});
for (const c of soc.host.compare(base, now)) console.log(c.change, c.path);
```

```text
content /var/www/html/config.php
added /var/www/html/uploads/avatar-81.php
```

Yangi fayl kutilgan, lekin o'zgargan `config.php` ham bor: faqat yuklangan faylni o'chirgan tahlilchi buni ko'rmaydi. Baseline deploy vaqtida olingan va serverdan tashqarida saqlangan bo'lishi kerak (57-dars).

Uchinchi blok playbook'ni ijro etadi. `isolate` va `redeploy` tasdiqsiz o'tmaydi.

```soc run
const pb = soc.ir.playbooks.webserver;
const r = soc.ir.run(pb, { incident: "INC-91", targets: ["dev-panel"], approvals: ["isolate"] });
for (const l of r.log) console.log(l.step.padEnd(9), l.status);
```

```text
evidence  done
isolate   done
scope     done
secrets   done
patch     done
redeploy  waiting
monitor   blocked
```

`redeploy` tasdiq kutadi va `monitor` unga bog'liq holda bloklanadi. Xizmat egasi bilan kelishuv shu yerda bo'ladi: eski serverni o'chirmasdan, parallel yangisini tayyorlash mumkin.

### Mashq: shubhali skriptlar

```soc run
type Req = { method: string; path: string; status: number; src: string };

function suspects(reqs: Req[], knownGood: string[]) {
  // TODO: hozir har .php so'rovi shubhali
  return reqs.filter((r) => r.path.endsWith(".php")).map((r) => ({ path: r.path, sources: [r.src] }));
}

const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["web-shell"] });
const reqs = d.of("web").map((e) => ({ method: e.data.method, path: e.data.path, status: e.data.status, src: e.src }));
console.log(suspects(reqs, ["/index.php"]));
```

```soc test
const R = (path, status, src, method = "POST") => ({ method, path, status, src });
const good = ["/index.php"];
check("laboratoriya izida bitta yo'l", () => { const ds = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["web-shell"] }); const out = suspects(ds.of("web").map((e) => R(e.data.path, e.data.status, e.src, e.data.method)), good); return out.length === 1 && out[0].path === "/uploads/avatar-81.php" && out[0].sources.join() === "203.0.113.33"; });
check("known-good va 404 chiqariladi", () => suspects([R("/index.php", 200, "192.0.2.1"), R("/x.php", 404, "192.0.2.1")], good).length === 0);
check("manbalar takrorsiz va saralangan", () => suspects([R("/a.php", 200, "192.0.2.9"), R("/a.php", 200, "192.0.2.1"), R("/a.php", 200, "192.0.2.9")], good)[0].sources.join() === "192.0.2.1,192.0.2.9");
check("boshqa kengaytma hisobga olinmaydi", () => suspects([R("/a.png", 200, "192.0.2.1")], good).length === 0);
check("yo'llar saralangan", () => suspects([R("/z.php", 200, "192.0.2.1"), R("/b.php", 201, "192.0.2.1")], good).map((x) => x.path).join() === "/b.php,/z.php");
```

### Hodisa kartasiga nima yoziladi

Web server hodisasida karta keyingi odam uchun to'liq bo'lsin: birinchi ko'rilgan so'rov vaqti va manbasi, topilgan fayllarning yo'li va hash'i, bola process'lar ro'yxati, qaysi sirlar almashtirildi va qaysilari hali yo'q, kirish yo'li aniqlanganmi yoki gipotezami, qayta deploy qilingan image versiyasi. "Kirish yo'li aniqlanmadi" ham to'liq natija, faqat u kuzatuv muddatini uzaytiradi va xizmat egasiga qabul qilinadigan qoldiq xavf sifatida aytiladi. Alert qoidasi shu hodisadan yaxshilansa (masalan yangi bola process turi), o'zgarish detection backlog'iga kiradi va test namunasi bilan saqlanadi (35-dars).

Yana bir savol kartaga kiradi: bu server orqali mijoz ma'lumoti o'qilishi mumkinmidi. Javob "ha" yoki "aniqlab bo'lmaydi" bo'lsa, 88-darsdagi xabar berish qarori ochiladi va kim qaror qilgani qayd etiladi.

### Server egasi bilan ishlash

Containment qarorini SOC yolg'iz qabul qilmaydi. Ilova egasi xizmat to'xtashining narxini, muqobil yo'lni (zaxira nusxa, texnik ishlar sahifasi, yozishni o'chirib o'qishni qoldirish) va qaysi integratsiyalar uzilishini biladi. Unga dalil aniq ko'rsatiladi: qaysi so'rov, qaysi process, qaysi vaqtda. "Diagnostika qilayotgandir" degan taxmin esa tekshiriladigan savolga aylantiriladi: kim, qaysi akkauntdan, qaysi o'zgarish so'rovi bo'yicha? Tasdiqlangan javob bo'lmasa, faollik ruxsatsiz deb ko'riladi va bu qaror kartaga yoziladi.

## Qachon qo'llamaslik kerak

**Har bola processga playbook ishga tushirmang.** Ba'zi ilovalar rasm yoki hujjat qayta ishlash uchun tashqi utilita chaqiradi. Ota, bola va argumentni baseline bilan solishtiring va ilova egasidan so'rang.

**Ishlab turgan faylni "tekshirish" uchun ochib ko'rmang.** Shubhali skriptga brauzer yoki `curl` bilan so'rov yuborish uni ishga tushiradi, logni ifloslaydi va hujumchiga sizni ko'rsatadi.

**Konteyner va serverless'da boshqacha.** Konteynerni o'chirish dalilni ham o'chiradi: avval image, fayl tizimi farqi va loglarni saqlang.

**Toza image bor deb taxmin qilmang.** Image'ning o'zi buzilgan pipeline'dan chiqqan yoki eskirgan bog'liqlik bilan yig'ilgan bo'lsa, qayta deploy muammoni qaytaradi.

**Faqat web logga tayanmang.** So'rov tanasi va shifrlangan trafik ko'rinmaydi; process va fayl manbasi shart.

## Amalda nima qilish kerak

- web katalog uchun deploy vaqtida hash manifest yarating va serverdan tashqarida saqlang;
- web runtime bolalariga auditd yoki EDR qoidasi va ruxsat etilgan istisno ro'yxati yozing;
- yuklash katalogida skript bajarilishini o'chiring, yozish huquqini cheklang;
- serverning o'qiy oladigan sirlarini oldindan inventar qiling, shunda `secrets` qadami tez bo'ladi;
- redeploy'ni bitta buyruq bilan qilish mumkinligini mashq qiling.

## Xulosa

- Web server hodisasida dalil, trafikdan chiqarish, qamrov, sirlar, patch va toza qayta deploy birga bajariladi.
- Fayl yaratilishi va web process bolasi ketma-ketligi kuchli signal.
- Vaqt belgisiga emas, known-good nusxaga solishtiring.
- Sirlar o'qilgan deb hisoblanadi va almashtiriladi.
- Keyingi dars sizgan cloud kaliti playbook'i.
