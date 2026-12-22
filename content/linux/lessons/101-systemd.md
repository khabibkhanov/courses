---
n: 101
slug: systemd
title: "systemd: unit, target va dependency"
summary: "Linux serverda xizmatlarni PID 1 bo'lgan systemd qanday boshqaradi: unit fayllar, ular qayerdan yuklanishi va drop-in bilan qanday o'zgartirilishi, enable nima qilishi. Requires/Wants (kim kimni tortadi) va After/Before (kim kimdan keyin boshlanadi) alohida o'qlar ekani, target'lar sinxronlash nuqtasi sifatida, network.target va network-online.target farqi. Real docker.service unit'i bo'yicha tranzaksiya to'lqinlari hisoblanadi, systemd-analyze verify xatolari va ordering tsikli ko'rsatiladi. Laboratoriyada dependency grafidan start tartibini topish."
duration: 60
sources:
  - id: man-systemd
    note: "DESCRIPTION (PID 1 sifatida ishlashi va unit'larni parallel boshlashi)"
  - id: man-systemd-unit
    note: "Unit File Load Path (jadvallar), drop-in kataloglari, Wants=, Requires=, Requisite=, BindsTo=, PartOf=, Upholds=, Conflicts=, Before=/After=, Default Dependencies, [Install] va .wants/ kataloglari"
  - id: man-systemd-special
    note: "default.target, multi-user.target, network.target, network-online.target, sysinit.target, basic.target"
  - id: man-systemctl
    note: "enable, is-enabled, cat, list-dependencies, daemon-reload, mask"
quiz:
  - q: "Developer `api.service` ichiga `Wants=postgresql.service` yozdi, `After=` yozmadi. Reboot'dan keyin API ba'zan `ECONNREFUSED` bilan yiqiladi, ba'zan ishlaydi. Sabab nima?"
    options:
      - "`Wants=` faqat birinchi boot'da hisobga olinadi, keyin systemd uni keshdan o'qimaydi"
      - "`Wants=` PostgreSQL'ni API ishga tushib bo'lgandan keyingina boshlashni belgilaydi"
      - "`Wants=` faqat target'larda ishlaydi, `.service` ichida yozilsa e'tiborsiz qoladi"
      - "`Wants=` unit'ni tortadi, lekin tartib bermaydi: ular parallel boshlanadi"
    answer: 3
    explain: "Requirement va ordering dependency'lar mustaqil: `Wants=` kimni tortishni, `After=` kim kimdan keyin boshlanishini aytadi. `After=` bo'lmasa ikki unit bir to'lqinda parallel boshlanadi va yutgan tomon tasodifga bog'liq. `Wants=` har boot'da ishlaydi va service'da ham yoziladi, tartibni esa hech qachon o'zi belgilamaydi."
  - q: "`After=postgresql.service` yozilgan, lekin `Wants=`/`Requires=` yo'q. `systemctl start api.service` qilinganda PostgreSQL ishlamayotgan edi. Nima bo'ladi?"
    options:
      - "Avval PostgreSQL ishga tushadi: `After=` uni ham tranzaksiyaga qo'shadi"
      - "API start bo'lmaydi: `After=` uchun `dependency failed` xatosi chiqadi"
      - "PostgreSQL ishga tushmaydi: `After=` faqat tartibni belgilaydi"
      - "Ikkalasi parallel ishga tushadi: `After=` unit'ni tortib keladi"
    answer: 2
    explain: "`After=` ordering dependency, u unit'ni tranzaksiyaga qo'shmaydi. Shu sabab tartib kerak bo'lsa ham, unit'ni tortish uchun alohida `Wants=` yoki `Requires=` yoziladi. `After=` PostgreSQL'ni o'zi ishga tushiradi yoki parallel tortib keladi degan fikr uni `Requires=`/`Wants=` bilan adashtiradi. `dependency failed` esa `Requires=` bo'lib, PostgreSQL ishga tushmay qolganda chiqardi."
  - q: "Servis `Requires=db.service` va `After=db.service` bilan yozilgan. `db.service` ishga tushishda xato bilan yiqildi. API haqida to'g'ri gap qaysi?"
    options:
      - "API boshlanmaydi: yiqilgan dependency'dan keyin u umuman start qilinmaydi"
      - "API baribir ishga tushadi: `Requires=` faqat tartibni belgilaydi, xolos"
      - "API avval ishga tushadi, so'ng systemd uni darhol to'xtatib qo'yadi"
      - "systemd `db.service` ni cheksiz qayta urinadi, API esa navbatda kutadi"
    answer: 0
    explain: "systemd.unit hujjatiga ko'ra `Requires=` bo'lgan dependency ishga tushmasa va unga `After=` qo'yilgan bo'lsa, bu unit boshlanmaydi. `Wants=` bo'lganda esa API baribir boshlanardi (laboratoriyadagi ikkinchi jadval). Qayta urinish `Restart=` bilan boshqariladi, dependency bilan emas."
  - q: "Node.js servisi tashqi API'ga start paytida DNS orqali murojaat qiladi. Developer `After=network.target` yozdi, lekin ba'zan boot'da `EAI_AGAIN` oladi. Nima to'g'ri tuzatish?"
    options:
      - "`After=network.target` o'rniga `Before=network.target` yozib, tartibni almashtirish"
      - "`network-online.target` ga `Wants=` va `After=`, ilovada esa qayta urinish"
      - "`Requires=network.target` qo'shish: shunda DNS tayyor bo'lguncha servis kutib turadi"
      - "`DefaultDependencies=no` qo'yib, servisni tarmoq bilan birga erta boshlash"
    answer: 1
    explain: "`network.target` passiv unit: start'ni deyarli kechiktirmaydi va interfeys sozlanganini kafolatlamaydi. Sozlangan tarmoq kerak bo'lsa `network-online.target` ga `Wants=` va `After=` yoziladi. Shunda ham ilova tashqi tarmoq uzilishiga chidamli bo'lishi kerak: target faqat boot paytidagi holatni bildiradi. `Before=` va `Requires=` bu masalani hal qilmaydi."
  - q: "Administrator `/usr/lib/systemd/system/api.service` faylini tahrir qilib `Environment=` qo'shdi. Paket yangilangandan keyin o'zgarish yo'qoldi. To'g'ri yo'l qaysi?"
    options:
      - "Faylga `chattr +i` qo'yib, paket menejeri uni qayta yoza olmaydigan qilish"
      - "Tahrirlangan faylni `/usr/lib` dan `/run/systemd/system/` ga ko'chirib qo'yish"
      - "`/etc/systemd/system/api.service.d/` da drop-in yozib, `daemon-reload` qilish"
      - "Paket menejerida bu paketni hold qilib, yangilanishini butunlay to'xtatish"
    answer: 2
    explain: "`/etc/systemd/system` yuklash yo'lida `/usr/lib/systemd/system` dan oldin turadi va paket yangilanishi unga tegmaydi. Drop-in fayl asosiy fayldan keyin o'qiladi va faqat o'zgarishni saqlaydi (`systemctl edit` shuni yaratadi). `/run` qayta yuklashda tozalanadi, `chattr` paket menejerini sindiradi."
  - q: "`systemctl enable api.service` bajarildi, lekin `systemctl start` qilinmadi. Server qayta yuklandi. Natija nima va nega?"
    options:
      - "Ishga tushmaydi: `enable` unit'ga qo'lda start qilishga ruxsat beradi, xolos"
      - "Faqat `default.target` grafik bo'lsa ishga tushadi, serverda esa o'chiq qoladi"
      - "Faqat unit'da `Restart=always` bo'lsa ishga tushadi, aks holda o'chiq qoladi"
      - "Ishga tushadi: `enable` yaratgan `.wants/` symlink'i boot paytida o'qiladi"
    answer: 3
    explain: "`enable` hozir hech narsani ishga tushirmaydi: u `[Install]` bo'limi bo'yicha symlink yaratadi. Boot'da `default.target` (odatda `multi-user.target` ni tortadi) `.wants/` katalogidagi har symlink'ni `Wants=` sifatida o'qiydi. Darsdagi `ls -l` chiqishidagi symlink'lar shu. `Restart=` boshqa vazifa (jarayon tushganda qayta ishga tushirish)."
  - q: "Ikki unit bir-birini `After=` bilan ko'rsatgan: `a.service` -> `After=b.service`, `b.service` -> `After=a.service`, ikkalasi `Wants=` bilan tortilgan. `systemd-analyze verify` nima ko'rsatadi?"
    options:
      - "Ordering tsikli xabari chiqadi: ikkala `After=` talabini birga bajarib bo'lmaydi"
      - "Hech narsa: systemd ikkalasidan birini ixtiyoriy tanlab, birinchi boshlaydi"
      - "`After=` lar bir-birini bekor qiladi va ikkalasi hech qanday xabarsiz parallel boshlanadi"
      - "`Requires=` yo'qligi sababli `After=` yaroqsiz degan sintaksis xatosi chiqadi"
    answer: 0
    explain: "Ordering grafi yo'naltirilgan va tsiklsiz bo'lishi kerak. Tsiklda hech bir unit birinchi bo'la olmaydi. Haqiqiy chiqishda systemd 'Found ordering cycle' va 'unfixable cyclic ordering dependency' deb yozadi; darsdagi tahlil ham shu holatni ko'rsatadi. Parallel boshlash faqat ordering bo'lmaganda bo'ladi."
task:
  title: "Start to'lqinlarini hisoblash"
  prompt: |
    `startWaves(files, start)` funksiyasini to'ldiring. `files` - `unit nomi -> fayl matni` (faqat `Requires=`, `Wants=`, `After=`, `Before=` o'qiladi, `parse` tayyor). Funksiya `start` unit'ini ishga tushirganda systemd tuzadigan tranzaksiyani va start tartibini qaytaradi.

    Qoidalar:

    1. Tranzaksiya: `start` va undan `Requires=`/`Wants=` bo'yicha (zanjir bo'ylab) yetib boriladigan unit'lar. Fayli yo'q unit ham tranzaksiyaga kiradi (bo'sh unit deb hisoblang).
    2. Ordering faqat tranzaksiya ichida: `A` da `After=B` bo'lsa va `B` tranzaksiyada bo'lsa, `B` oldin. `A` da `Before=B` bo'lsa, `A` oldin. Tranzaksiyada bo'lmagan unit'ga ordering e'tiborga olinmaydi va uni tortmaydi.
    3. Natija: to'lqinlar ro'yxati. Har to'lqinga o'sha paytda hamma shartlari bajarilgan unit'lar kiradi (to'lqin ichida nom bo'yicha tartiblang). Bir to'lqin unit'lari parallel boshlanadi.
    4. Ordering tsikl hosil qilsa `null` qaytaring.

    Starter hamma unit'ni bitta to'lqinga yig'adi. Testlar `After=`, `Before=`, tranzaksiyadan tashqari unit va tsiklni tekshiradi.
  lang: ts
  starter: |
    // Unit fayllari matn ko'rinishida. Faqat 4 ta direktiva o'qiladi.
    type Unit = { requires: string[]; wants: string[]; after: string[]; before: string[] };

    function parse(text: string): Unit {
      const u: Unit = { requires: [], wants: [], after: [], before: [] };
      for (const line of text.split("\n")) {
        const m = line.match(/^(Requires|Wants|After|Before)=(.*)$/);
        if (m) u[m[1].toLowerCase() as keyof Unit].push(...m[2].trim().split(/\s+/).filter(Boolean));
      }
      return u;
    }

    // start'dan Requires/Wants bo'yicha yetib boriladigan unit'lar to'lqinlar bo'yicha qaytadi:
    // bir to'lqindagilar parallel boshlanadi. Ordering (After/Before) tsiklga tushsa null.
    function startWaves(files: Record<string, string>, start: string): string[][] | null {
      const units: Record<string, Unit> = {};
      for (const [name, text] of Object.entries(files)) units[name] = parse(text);
      const inTx = new Set<string>([start]);
      const queue = [start];
      while (queue.length) {
        const u = units[queue.shift()!];
        if (!u) continue;
        for (const d of [...u.requires, ...u.wants]) if (!inTx.has(d)) { inTx.add(d); queue.push(d); }
      }
      // TODO: tranzaksiya ichidagi After=/Before= bo'yicha to'lqinlarga ajrating (Kahn algoritmi).
      // Tranzaksiyada bo'lmagan unit'ga After= e'tiborga olinmaydi. Tsikl bo'lsa null qaytaring.
      return [[...inTx].sort()];
    }

    const files = {
      "api.service": "Requires=db.service\nAfter=db.service cache.service\nWants=cache.service",
      "db.service": "After=network.target",
      "cache.service": "",
    };
    console.log(startWaves(files, "api.service"));
  solution: |
    // Unit fayllari matn ko'rinishida. Faqat 4 ta direktiva o'qiladi.
    type Unit = { requires: string[]; wants: string[]; after: string[]; before: string[] };

    function parse(text: string): Unit {
      const u: Unit = { requires: [], wants: [], after: [], before: [] };
      for (const line of text.split("\n")) {
        const m = line.match(/^(Requires|Wants|After|Before)=(.*)$/);
        if (m) u[m[1].toLowerCase() as keyof Unit].push(...m[2].trim().split(/\s+/).filter(Boolean));
      }
      return u;
    }

    // start'dan Requires/Wants bo'yicha yetib boriladigan unit'lar to'lqinlar bo'yicha qaytadi:
    // bir to'lqindagilar parallel boshlanadi. Ordering (After/Before) tsiklga tushsa null.
    function startWaves(files: Record<string, string>, start: string): string[][] | null {
      const units: Record<string, Unit> = {};
      for (const [name, text] of Object.entries(files)) units[name] = parse(text);
      const inTx = new Set<string>([start]);
      const queue = [start];
      while (queue.length) {
        const u = units[queue.shift()!];
        if (!u) continue;
        for (const d of [...u.requires, ...u.wants]) if (!inTx.has(d)) { inTx.add(d); queue.push(d); }
      }
      // needs[n]: n boshlanishidan oldin tugashi kerak bo'lgan unit'lar (faqat tranzaksiya ichida).
      const needs = new Map<string, Set<string>>();
      for (const n of inTx) needs.set(n, new Set());
      for (const n of inTx) {
        const u = units[n];
        if (!u) continue;
        for (const d of u.after) if (inTx.has(d)) needs.get(n)!.add(d);
        for (const d of u.before) if (inTx.has(d)) needs.get(d)!.add(n);
      }
      const waves: string[][] = [];
      const done = new Set<string>();
      while (done.size < inTx.size) {
        const ready = [...inTx].filter((n) => !done.has(n) && [...needs.get(n)!].every((d) => done.has(d))).sort();
        if (ready.length === 0) return null;
        waves.push(ready);
        ready.forEach((n) => done.add(n));
      }
      return waves;
    }

    const files = {
      "api.service": "Requires=db.service\nAfter=db.service cache.service\nWants=cache.service",
      "db.service": "After=network.target",
      "cache.service": "",
    };
    console.log(startWaves(files, "api.service"));
  solutionNotes: |
    - Ikki alohida bosqich: avval requirement (`Requires=`/`Wants=`) bo'yicha tranzaksiya, keyin faqat uning ichida ordering. Shu sabab `After=` tashqaridagi unit'ni tortmaydi.
    - `Before=` teskari yo'nalishda yoziladi: `A Before=B` bo'lsa `B` ning kutadigan to'plamiga `A` qo'shiladi. Faqat `After=` ni o'qiydigan yechim `Before=` testidan yiqiladi.
    - To'lqin algoritmi: har bosqichda hamma kutilganlari tugagan unit'lar olinadi. Bitta ham unit tayyor bo'lmasa, qolganlar tsiklda, shuning uchun `null`.
    - Natijani nom bo'yicha tartiblash deterministik chiqish uchun: haqiqiy systemd bir to'lqindagi unit'lar tartibini kafolatlamaydi.
  checklist:
    - "Tranzaksiya `Requires=` va `Wants=` bo'yicha zanjir bo'ylab yig'iladi"
    - "`After=` va `Before=` faqat tranzaksiya ichidagi unit'lar uchun hisobga olinadi"
    - "`Before=` teskari yo'nalishda ishlaydi"
    - "Tsikl bo'lsa `null` qaytadi, bo'lmasa to'lqinlar ro'yxati"
---

## Muammo

Node.js API servisini serverga deploy qildingiz. `node server.js` qo'lda ishlaydi, shuning uchun uni `rc.local` yoki `nohup` bilan boot'da ishga tushirdingiz. Birinchi reboot'da servis `ECONNREFUSED 127.0.0.1:5432` bilan yiqildi: PostgreSQL hali ko'tarilmagan edi. Siz `sleep 20` qo'shdingiz. Keyingi hafta DB uzoqroq tiklandi (journal replay) va muammo qaytdi. Yana bir kuni PostgreSQL sozlamasini o'zgartirib qayta ishga tushirdingiz, API esa eski ulanishlari bilan osilib qoldi, chunki hech kim uning DB'ga bog'liqligini bilmas edi.

Yana tipik holatlar: `systemctl enable` qilgan servis reboot'dan keyin ko'tarilmadi, paket yangilanishi sizning tahriringizni o'chirib yubordi, `After=network.target` yozilgan servis DNS bilan boot'da ba'zan yiqiladi, ikki unit orasida tsikl tufayli boot'da biri jimgina tashlab yuborildi.

Bu muammolarning ildizi bitta: "A ishga tushishidan oldin B tayyor bo'lsin" va "A ishlashi uchun B kerak" gaplari ikki xil gap, ularni jarayonlarni boshqaradigan dastur ko'rsatma bilan bilishi kerak. Linux'da buni PID 1 bo'lib ishlaydigan service manager, ko'pchilik distributivlarda systemd bajaradi. Bu darsda unit fayllarni, ularning dependency modelini, target'larni va start tartibi qanday hisoblanishini ko'ramiz. Servis faylini o'zini yozish (Restart, limitlar, sandboxing) 102-darsda.

## Asosiy g'oya

### PID 1 va unit

systemd - system and service manager: kernel birinchi user space jarayonini (PID 1) ishga tushirgach, boot'ning qolgan qismi shu jarayonning ishi. U xizmatlarni parallel boshlaydi, ularni cgroup'larda kuzatadi (95-96-darslar), jarayon tushsa qayta ishga tushiradi va to'xtatganda butun guruhini yig'adi. Bu mashinada PID 1 systemd emas, shuning uchun `systemctl` ishlamaydi (u bilan ishlaydigan buyruqlar quyida chiqishsiz keltiriladi); biz unit fayllarni va `systemd-analyze verify` kabi fayl bilan ishlaydigan asboblarni ishlatamiz.

Boshqariladigan har narsa **unit** deyiladi va u oddiy ini-uslubidagi matn fayl bilan tavsiflanadi. Unit turi fayl kengaytmasidan ma'lum: `service` (jarayon), `socket` (tinglovchi socket), `timer` (vaqt bo'yicha ishga tushirish, 104-dars), `mount` va `automount`, `swap`, `device`, `path` (fayl o'zgarishini kuzatish), `slice` va `scope` (cgroup guruhlari) hamda `target`. Fayl uch bo'limdan iborat bo'lishi mumkin: `[Unit]` (umumiy: tavsif, dependency'lar), turga xos bo'lim (`[Service]`, `[Timer]` va hokazo) va `[Install]` (unit'ni qanday yoqish).

Unit fayllar qidiriladigan kataloglar tartiblangan, oldingisi keyingisini bosib ketadi (systemd.unit hujjati). Bu mashinada `systemd-analyze unit-paths` ro'yxatni to'g'ridan-to'g'ri beradi:

```bash
systemd-analyze unit-paths
```

```text
/etc/systemd/system.control
/run/systemd/system.control
/run/systemd/transient
/run/systemd/generator.early
/etc/systemd/system
/etc/systemd/system.attached
/run/systemd/system
/run/systemd/system.attached
/run/systemd/generator
/usr/local/lib/systemd/system
/usr/lib/systemd/system
/run/systemd/generator.late
```

Amaliy qoida uch qatorga sig'adi: paket o'rnatgan unit'lar `/usr/lib/systemd/system` da (Ubuntu'da `/lib` shu katalogga symlink), administrator tahrirlari va yoqish symlink'lari `/etc/systemd/system` da, vaqtinchalik va generator yaratgan unit'lar `/run/systemd` da. Bir nomli fayl `/etc` da bo'lsa, u `/usr/lib` dagisini bosib ketadi.

### Drop-in: faylni tahrir qilmasdan o'zgartirish

Paket fayli `/usr/lib/systemd/system/api.service` ni tahrirlasangiz, keyingi paket yangilanishi uni qayta yozadi. Buning o'rniga **drop-in** ishlatiladi: `api.service` yoniga `api.service.d/` katalogi ochiladi va undagi hamma `*.conf` fayllar alifbo tartibida, asosiy fayldan keyin o'qiladi va birlashtiriladi. Faqat o'zgargan qatorlar yoziladi:

```ini
# /etc/systemd/system/api.service.d/override.conf
[Service]
Environment=NODE_ENV=production
ExecStart=
ExecStart=/opt/node22/bin/node /srv/api/server.js
```

`ExecStart=` ning bo'sh qiymati oldingi ro'yxatni tozalaydi (systemd.service hujjati: bo'sh qator ro'yxatni qayta o'rnatadi), shundan keyingi qator yangisini beradi. Bo'sh qatorsiz ikkinchi `ExecStart=` qo'shiladi va oddiy servis uchun bu xato. `systemctl edit api.service` drop-in faylni ochadi, `systemctl cat api.service` asosiy fayl va barcha drop-in'larni ketma-ket ko'rsatadi, fayl o'zgargach `systemctl daemon-reload` kerak, aks holda systemd eski ko'rinishni ishlatadi.

### Ikki mustaqil o'q: kim kerak va kim oldin

Hamma chalkashlik shu yerdan. Unit orasidagi bog'lanishlar ikki sinfga bo'linadi va ular bir-biriga bog'liq emas.

**Requirement dependency** - "bu unit ishga tushganda boshqasi ham ishga tushsin" degani va ular qanchalik qattiq bog'langanini belgilaydi:

| Direktiva | Ma'nosi |
|-----------|---------|
| `Wants=` | Yumshoq: ro'yxatdagilar ham tortiladi, lekin ular yiqilsa bu unit baribir ishlaydi |
| `Requires=` | Qattiq: ro'yxatdagi unit ishga tushmasa va `After=` ham yozilgan bo'lsa, bu unit boshlanmaydi; ro'yxatdagi unit qo'lda to'xtatilsa yoki qayta ishga tushirilsa, bu ham to'xtaydi |
| `Requisite=` | `Requires=` kabi, lekin dependency ishlamayotgan bo'lsa uni ishga tushirmaydi, darhol xato beradi |
| `BindsTo=` | `Requires=` dan kuchli: bog'langan unit o'z-o'zidan to'xtasa (jarayon tugadi, qurilma uzildi) bu ham to'xtaydi |
| `PartOf=` | Faqat to'xtatish va qayta ishga tushirish bir tomonlama uzatiladi |
| `Conflicts=` | Manfiy: biri ishga tushsa ikkinchisi to'xtatiladi |

Hujjat `Wants=` ni afzal ko'rishni tavsiya qiladi: u tizimni yiqilishga chidamliroq qiladi.

**Ordering dependency** - faqat start tartibi: `After=B` "B to'liq boshlangandan keyin boshla", `Before=B` teskarisi. Ordering unit'ni **tortmaydi**: A da `After=B` yozilgan, lekin hech kim B'ni tortmagan bo'lsa, B ishga tushmaydi va tartib ham qo'llanmaydi. Teskarisi ham to'g'ri: `Wants=B` bor, `After=` yo'q bo'lsa, ikkalasi parallel boshlanadi va qaysi biri oldin tayyor bo'lishi tasodif. Shuning uchun hamma amaliy yozuvlar juftlik bilan keladi: `Requires=db.service` va `After=db.service`. To'xtatishda tartib teskari: A `After=B` bo'lsa, A oldin to'xtaydi.

Dependency'ni qo'lda yozmasdan ham qo'shish mumkin: `app.service.wants/` (yoki `.requires/`) katalogidagi har symlink `app.service` ga `Wants=` (yoki `Requires=`) bo'lib qo'shiladi. Buni `enable` qiladi.

### Target: sinxronlash nuqtasi

**Target** o'zi hech narsa bajarmaydigan unit: u shunchaki "tizim shu holatga yetdi" belgisi va boshqa unit'lar uchun ushlagich vazifasini bajaradi. `multi-user.target` matnli ko'p foydalanuvchili tizim, `graphical.target` uni tortib GUI qo'shadi, `basic.target` va `sysinit.target` esa boot'ning erta bosqichlari. systemd boot'da `default.target` ni (odatda `multi-user.target` yoki `graphical.target` ga symlink) ishga tushiradi va uning ildizidan hamma narsa tortiladi. Bu mashinadagi tizim fayllarda (`cat /lib/systemd/system/multi-user.target`):

```ini
[Unit]
Description=Multi-User System
Requires=basic.target
Conflicts=rescue.service rescue.target
After=basic.target rescue.service rescue.target
AllowIsolate=yes
```

`multi-user.target` `basic.target` ga `Requires=` va `After=` bilan bog'langan, `basic.target` esa `sysinit.target` ga. Zanjir boot'ni bosqichlarga ajratadi: oldin tizim tayyorlash, keyin asosiy xizmatlar, keyin sizning servislaringiz.

Ikki target'ni alohida bilish kerak. `network.target` hujjatga ko'ra passiv unit: uni tarmoq funksiyasini beruvchi servis tortadi, iste'molchi emas, va u start'ni deyarli kechiktirmaydi. Shuning uchun `After=network.target` interfeys sozlanganini kafolatlamaydi (uning asosiy foydasi o'chirishda: undan keyin tartiblangan unit tarmoq to'xtatilishidan oldin to'xtaydi). Sozlangan tarmoq kerak bo'lsa, servis `Wants=network-online.target` va `After=network-online.target` yozadi: bu faol target tarmoq boshqaruvchi servisni tortib, u tayyor bo'lguncha keyingi start'ni kechiktiradi. Real `docker.service` shuni qiladi, quyida ko'ramiz. Narxi bor: `network-online` kutish boot'ni sekinlashtiradi, shuning uchun uni faqat start paytida tarmoq kerak bo'lgan servislarga yozing.

## Chuqurroq: tranzaksiya, job va default dependency'lar

### Tranzaksiya qanday tuziladi

`systemctl start api.service` aytilganda systemd bitta unit emas, **transaction** (tranzaksiya) tuzadi. Algoritm sodda:

1. `api.service` uchun start job yaratadi va unga requirement dependency'lar bo'yicha (`Requires=`, `Wants=`, `BindsTo=` va boshqalar) yetib boriladigan har unit uchun job qo'shadi. Bu zanjir bo'ylab rekursiv.
2. Tranzaksiya ichidagi unit'lar orasida ordering dependency'lardan yo'naltirilgan graf quradi. Tranzaksiyada bo'lmagan unit'ga `After=` bu bosqichda hech nima qilmaydi.
3. Graf tsiklsiz ekanini tekshiradi. Tsikl topilsa, systemd uni buzish uchun ba'zi job'larni o'chirib ko'radi, bo'lmasa butun tranzaksiya rad etiladi (pastda real chiqish bor).
4. Job'larni ordering bo'yicha parallel bajaradi: hamma kutilgan unit'lari "boshlangan" bo'lgan job ishga tushadi.

"Boshlangan" nima degani unit turiga bog'liq va bu chalg'ituvchi nuqta. `Type=simple` servis jarayon `fork()` qilingach darhol boshlangan hisoblanadi, ya'ni dastur 5432 portni ochmagan bo'lsa ham `After=` bilan kutayotgan unit boshlanadi (systemd.service hujjati: darhol keyingi unit'larga o'tadi). `Type=notify` servis esa `sd_notify` bilan "tayyorman" deguncha kutiladi. Shu sabab PostgreSQL kabi servislar tayyor bo'lganini xabar qiladi; sizning Node.js ilovangiz bunday qilmasa, `After=api.service` bilan kutayotgan unit uning portni ochganini kutmaydi. Bu 102-darsda `Type=` bilan birga.

### Default dependency'lar

Fayllarda ko'rinmaydigan dependency'lar ham bor: `DefaultDependencies=yes` (default) bo'lganda systemd o'zi qo'shadi. Service unit'lariga `sysinit.target` ga `Requires=` va `After=`, `basic.target` ga `After=`, `shutdown.target` ga `Conflicts=` va `Before=` qo'shiladi: oddiy servis asosiy tizim tayyor bo'lgandan keyin boshlanadi va o'chirishda tartibli to'xtatiladi. Target'lar esa o'zlariga tortilgan hamma `Wants=`/`Requires=` unit'lariga `After=` ni avtomatik qo'shadi. Shuning uchun `multi-user.target` o'zi tortgan hamma narsa tayyor bo'lgach "yetildi" deb hisoblanadi. Faqat erta boot yoki kech o'chirish servislari `DefaultDependencies=no` qo'yadi. Shu sabab tsikl ba'zan siz yozmagan satrlardan chiqadi: default dependency'lar qo'shilgach, `After=basic.target` kabi qirralar ham grafga kiradi.

### Boshqa mexanizmlar

- **`[Install]` va `enable`.** systemd normal ishlashda `[Install]` ni o'qimaydi. `systemctl enable` bu bo'limni o'qib, mos `.wants/` katalogida symlink yaratadi. Real chiqish bu mashinadan:

```bash
ls -l /etc/systemd/system/multi-user.target.wants
```

```text
total 0
lrwxrwxrwx 1 root root 42 Nov 20 10:56 containerd.service -> /usr/lib/systemd/system/containerd.service
lrwxrwxrwx 1 root root 38 Nov 20 10:56 docker.service -> /usr/lib/systemd/system/docker.service
lrwxrwxrwx 1 root root 40 Nov 20 10:56 e2scrub_reap.service -> /lib/systemd/system/e2scrub_reap.service
lrwxrwxrwx 1 root root 42 Nov 20 10:56 postgresql.service -> /usr/lib/systemd/system/postgresql.service
lrwxrwxrwx 1 root root 44 Nov 20 10:56 redis-server.service -> /usr/lib/systemd/system/redis-server.service
lrwxrwxrwx 1 root root 40 Nov 20 10:56 remote-fs.target -> /usr/lib/systemd/system/remote-fs.target
```

Har symlink `multi-user.target` ga `Wants=` degani: shu ro'yxat boot'da nima ko'tarilishini belgilaydi. `disable` symlink'ni o'chiradi, lekin qo'lda `start` ni to'xtatmaydi. **`mask`** esa unit nomini `/dev/null` ga symlink qiladi va uni umuman ishga tushirib bo'lmaydi (qo'lda ham, dependency orqali ham).
- **Socket activation.** `docker.socket` kabi socket unit'i systemd'ning o'zi ochgan tinglovchi socket: servis hali ishlamasa ham ulanishlar navbatda turadi va birinchi ulanishda servis ishga tushadi. Bu start tartibi muammosini ham yo'qotadi: mijoz socket'ga ulanadi, servis tayyor bo'lguncha ulanish kutadi.
- **Hodisaga reaksiya.** `OnFailure=` unit yiqilganda boshqa unit'ni ishga tushiradi (masalan ogohlantirish yuboruvchi), `Upholds=` tirik bo'lishini doimiy ta'minlaydi.

## Misol: docker.service dependency'lari va start to'lqinlari

### Unit fayllarni tekshirish

Bu mashinada Docker o'rnatilgan, uning unit fayllari haqiqiy. `docker.service` ning dependency satrlari (`grep` bilan olingan):

```bash
grep -E "^(Requires|Wants|After|Before)=" /usr/lib/systemd/system/docker.service
```

```text
After=network-online.target nss-lookup.target docker.socket firewalld.service containerd.service time-set.target
Wants=network-online.target containerd.service
Requires=docker.socket
```

Tahlil: `docker.socket` ga `Requires=` va `After=` bor (qattiq bog'lanish va tartib), `containerd.service` va `network-online.target` ga `Wants=` va `After=`, `nss-lookup.target`, `firewalld.service` va `time-set.target` ga faqat `After=`: ular tortilmaydi, faqat boshqa sabab bilan tizimda ishga tushayotgan bo'lsa Docker ulardan keyin boshlanadi. Bu "ordering tortmaydi" qoidasining real ko'rinishi.

Quyidagi laboratoriya shu matnlarni ishlatib tranzaksiya to'lqinlarini hisoblaydi. `parse` 4 ta direktivani o'qiydi, `plan` yuqoridagi to'rt qadamni bajaradi. `containerd.service` va `docker.socket` ning ordering satrlari ham haqiqiy fayllardan (`After=network.target dbus.service` va socket'da hech nima):

```os run
type Unit = { requires: string[]; wants: string[]; after: string[]; before: string[] };

function parse(text: string): Unit {
  const u: Unit = { requires: [], wants: [], after: [], before: [] };
  for (const line of text.split("\n")) {
    const m = line.match(/^(Requires|Wants|After|Before)=(.*)$/);
    if (m) u[m[1].toLowerCase() as keyof Unit].push(...m[2].trim().split(/\s+/).filter(Boolean));
  }
  return u;
}

function plan(files: Record<string, string>, start: string) {
  const units: Record<string, Unit> = {};
  for (const [name, text] of Object.entries(files)) units[name] = parse(text);
  const inTx = new Set<string>([start]);
  const queue = [start];
  while (queue.length) {
    const u = units[queue.shift()!];
    if (!u) continue;
    for (const d of [...u.requires, ...u.wants]) if (!inTx.has(d)) { inTx.add(d); queue.push(d); }
  }
  const needs = new Map<string, Set<string>>();
  for (const n of inTx) needs.set(n, new Set());
  const ignored: string[] = [];
  for (const n of inTx) {
    const u = units[n];
    if (!u) continue;
    for (const d of u.after) inTx.has(d) ? needs.get(n)!.add(d) : ignored.push(`${n} After=${d}`);
    for (const d of u.before) if (inTx.has(d)) needs.get(d)!.add(n);
  }
  const waves: string[][] = [];
  const done = new Set<string>();
  while (done.size < inTx.size) {
    const ready = [...inTx].filter((n) => !done.has(n) && [...needs.get(n)!].every((d) => done.has(d))).sort();
    if (ready.length === 0) return { waves, ignored, cycle: [...inTx].filter((n) => !done.has(n)).sort() };
    waves.push(ready);
    ready.forEach((n) => done.add(n));
  }
  return { waves, ignored, cycle: null };
}

const files = {
  "docker.service": [
    "After=network-online.target nss-lookup.target docker.socket firewalld.service containerd.service time-set.target",
    "Wants=network-online.target containerd.service",
    "Requires=docker.socket",
  ].join("\n"),
  "containerd.service": "After=network.target dbus.service",
  "docker.socket": "",
  "network-online.target": "After=network.target",
};
const r = plan(files, "docker.service");
r.waves.forEach((w, i) => console.log(`to'lqin ${i + 1}: ${w.join(", ")}`));
console.log("tortilmagan, shuning uchun e'tiborsiz:");
r.ignored.forEach((x) => console.log("  " + x));
```

```text
to'lqin 1: containerd.service, docker.socket, network-online.target
to'lqin 2: docker.service
tortilmagan, shuning uchun e'tiborsiz:
  docker.service After=nss-lookup.target
  docker.service After=firewalld.service
  docker.service After=time-set.target
  network-online.target After=network.target
  containerd.service After=network.target
  containerd.service After=dbus.service
```

Tranzaksiyaga to'rtta unit kirdi: `docker.service` va u tortgan uchtasi. Birinchi to'lqinda `containerd.service`, `docker.socket` va `network-online.target` parallel boshlanadi: ular orasida ordering yo'q. `docker.service` ikkinchi to'lqinda, hammasi tayyor bo'lgach. `nss-lookup.target`, `firewalld.service` va `time-set.target` ga `After=` tranzaksiyada bu unit'lar yo'qligi uchun jimgina tushib qoldi, `network.target` va `dbus.service` ga yozilgan tartib ham xuddi shunday. Haqiqiy tizimda ularni boshqa unit'lar tortgan bo'lishi mumkin, u holda ular tranzaksiyaga kiradi va tartib kuchga kiradi.

### Requires, Wants va failure

Endi "kim kerak" va "kim oldin" mustaqilligini ko'ramiz. Uchta variant: `api.service` db'ni `Requires=` + `After=` bilan, `Wants=` + `After=` bilan va faqat `Wants=` bilan tortadi. Har variant uchun `db.service` yiqilgan holatni ham hisoblaymiz. Qoidalar systemd.unit hujjatidan: `Requires=` + `After=` dependency yiqilganda unit boshlanmaydi, `Wants=` yiqilishga qaramaydi. Modelda faqat shu qoida bor, boshqa job semantikasi yo'q; `Requires=` ni `After=` siz yiqilish holatiga qo'shmaymiz, chunki hujjat u holat uchun aniq natija va'da qilmaydi.

```os run
type Unit = { requires: string[]; wants: string[]; after: string[] };

function parse(text: string): Unit {
  const u: Unit = { requires: [], wants: [], after: [] };
  for (const line of text.split("\n")) {
    const m = line.match(/^(Requires|Wants|After)=(.*)$/);
    if (m) u[m[1].toLowerCase() as keyof Unit].push(...m[2].trim().split(/\s+/).filter(Boolean));
  }
  return u;
}

// To'lqinlar: har bosqichda After= bo'yicha kutilganlari tugagan unit'lar.
function simulate(files: Record<string, string>, start: string, failing: string[]) {
  const units: Record<string, Unit> = {};
  for (const [n, t] of Object.entries(files)) units[n] = parse(t);
  const inTx = new Set<string>([start]);
  for (const d of [...units[start].requires, ...units[start].wants]) inTx.add(d);
  const wave = new Map<string, number>();
  const result = new Map<string, string>();
  const order = [...inTx].sort((a, b) => units[a].after.length - units[b].after.length);
  for (const n of order) {
    const u = units[n];
    const deps = u.after.filter((d) => inTx.has(d));
    wave.set(n, deps.length ? Math.max(...deps.map((d) => wave.get(d) ?? 0)) + 1 : 1);
    // Requires= + After= yiqilgan dependency'ga: boshlanmaydi. Wants= yiqilishga qaramaydi.
    const blocked = u.requires.some((d) => deps.includes(d) && result.get(d) !== "ishga tushdi");
    result.set(n, failing.includes(n) ? "yiqildi" : blocked ? "boshlanmadi" : "ishga tushdi");
  }
  return { wave, result };
}

const variants = [
  { nom: "Requires + After", api: "Requires=db.service\nAfter=db.service" },
  { nom: "Wants + After", api: "Wants=db.service\nAfter=db.service" },
  { nom: "Wants (After yo'q)", api: "Wants=db.service" },
];
const rows = variants.map((v) => {
  const files = { "api.service": v.api, "db.service": "" };
  const ok = simulate(files, "api.service", []);
  const bad = simulate(files, "api.service", ["db.service"]);
  return {
    variant: v.nom,
    "db to'lqini": ok.wave.get("db.service"),
    "api to'lqini": ok.wave.get("api.service"),
    "db yiqilsa: db": bad.result.get("db.service"),
    "db yiqilsa: api": bad.result.get("api.service"),
  };
});
os.table(rows);
```

```text
 variant            | db to'lqini | api to'lqini | db yiqilsa: db | db yiqilsa: api
--------------------+-------------+--------------+----------------+-----------------
 Requires + After   | 1           | 2            | yiqildi        | boshlanmadi
 Wants + After      | 1           | 2            | yiqildi        | ishga tushdi
 Wants (After yo'q) | 1           | 1            | yiqildi        | ishga tushdi
```

Birinchi qatorda ikkala dependency ham bor: `api` ikkinchi to'lqinda boshlanadi va `db` yiqilsa umuman boshlanmaydi. Ikkinchi qatorda `Wants=` yumshoq: tartib bor, lekin `db` yiqilsa ham `api` ishga tushadi va o'zi `ECONNREFUSED` bilan yiqiladi (shu yerda ilova tomonida qayta urinish kerak, 102-dars). Uchinchi qatorda ikkala unit bir to'lqinda (1 va 1): ordering yo'q, shuning uchun "db oldin tayyor bo'ladi" degan umid yo'q va Muammo bo'limidagi tasodifiy yiqilish aynan shu sinfdan.

### Tsikl: real systemd-analyze verify

Ikki unit bir-biriga `After=` desa nima bo'ladi? Bu mashinada ikki fayl yaratib, `systemd-analyze verify` bilan tekshirdik. `a.service` da `After=b.service`, `b.service` da `After=a.service` va `Wants=a.service`:

```bash
systemd-analyze verify ./l101-a.service ./l101-b.service 2>&1 | grep -v "Binding to IPv6"
```

```text
l101-a.service: Found ordering cycle on l101-b.service/start
l101-a.service: Found dependency on l101-a.service/start
l101-a.service: Job l101-a.service/start deleted to break ordering cycle starting with l101-a.service/start
l101-a.service: Found ordering cycle on l101-b.service/start
l101-a.service: Found dependency on l101-a.service/start
l101-a.service: Unable to break cycle starting with l101-a.service/start
Requested transaction contains an unfixable cyclic ordering dependency: Transaction order is cyclic. See system logs for details.
l101-b.service: Failed to create l101-b.service/start: Transaction order is cyclic. See system logs for details.
```

Tahlil: systemd avval bitta job'ni o'chirib tsiklni buzmoqchi bo'ldi ("deleted to break ordering cycle"), lekin ikkinchi urinishda uddalay olmadi va tranzaksiyani rad etdi. Haqiqiy boot'da bunday tsikl boshqa narsa bo'lib ko'rinadi: unit'lardan biri jimgina ishga tushmaydi, chunki systemd uni "tsiklni buzish uchun" tashlab yuborgan, va sababi faqat journal'da bo'ladi. Shu yerda `systemd-analyze verify` fayl bilan ishlaydi va systemd ishlamayotgan mashinada ham ishga tushadi: uni deploy'dan oldin CI'da bajarish arzon himoya.

Boshqa tekshiruvlar ham bor. Tuzilgan servis faylida `Descripton=` va `Restart=sometimes` deb yozsak:

```bash
systemd-analyze verify ./l101-bad.service 2>&1 | grep -v "Binding to IPv6"
```

```text
/tmp/l101/l101-bad.service:2: Unknown key name 'Descripton' in section 'Unit', ignoring.
/tmp/l101/l101-bad.service:6: Failed to parse service restart specifier, ignoring: sometimes
/tmp/l101/l101-bad.service:7: Unknown key name 'Typ' in section 'Service', ignoring.
```

Muhim jihat: noto'g'ri yozilgan direktiva xato emas, ogohlantirish, systemd uni e'tiborsiz qoldiradi. Yani `Restart=sometimes` bilan servis ishlaydi, faqat qayta ishga tushmaydi. Ogohlantirishlarni faqat `verify` yoki journal ko'rsatadi. `ExecStart=` yo'q servis esa rad etiladi (`Service has no ExecStart=, ExecStop=, or SuccessAction=. Refusing.`), va mavjud bo'lmagan ijro fayli ham `verify` da `Command ... is not executable: No such file or directory` xatosini beradi.

### Systemctl buyruqlari (chiqishsiz)

Ishlayotgan systemd'li serverda quyidagi buyruqlar shu dars tushunchalarini ko'rsatadi. Bu mashinada systemd PID 1 emas, shuning uchun ular chiqishi keltirilmaydi, ma'nosi systemctl hujjatidan:

```bash
systemctl list-dependencies docker.service       # Requires/Wants/BindsTo bo'yicha rekursiv daraxt
systemctl list-dependencies --after docker.service   # ordering bo'yicha
systemctl cat docker.service                     # asosiy fayl va drop-in'lar
systemctl is-enabled docker.service              # .wants/ symlink bormi
systemd-analyze critical-chain docker.service    # boot'da kechikishning zanjiri
```

`list-dependencies` default holda faqat target'larni rekursiv ochadi (`--all` hammasini); `--after` va `--before` ordering o'qini ko'rsatadi, ya'ni ikki o'q alohida so'raladi.

### Mashq: start to'lqinlarini hisoblash

`startWaves` ni yozing: starter tranzaksiyani yig'adi, lekin hamma unit'ni bitta to'lqinga tashlaydi, ordering'ni hisobga olmaydi va tsiklni bilmaydi.

```os run
// Unit fayllari matn ko'rinishida. Faqat 4 ta direktiva o'qiladi.
type Unit = { requires: string[]; wants: string[]; after: string[]; before: string[] };

function parse(text: string): Unit {
  const u: Unit = { requires: [], wants: [], after: [], before: [] };
  for (const line of text.split("\n")) {
    const m = line.match(/^(Requires|Wants|After|Before)=(.*)$/);
    if (m) u[m[1].toLowerCase() as keyof Unit].push(...m[2].trim().split(/\s+/).filter(Boolean));
  }
  return u;
}

// start'dan Requires/Wants bo'yicha yetib boriladigan unit'lar to'lqinlar bo'yicha qaytadi:
// bir to'lqindagilar parallel boshlanadi. Ordering (After/Before) tsiklga tushsa null.
function startWaves(files: Record<string, string>, start: string): string[][] | null {
  const units: Record<string, Unit> = {};
  for (const [name, text] of Object.entries(files)) units[name] = parse(text);
  const inTx = new Set<string>([start]);
  const queue = [start];
  while (queue.length) {
    const u = units[queue.shift()!];
    if (!u) continue;
    for (const d of [...u.requires, ...u.wants]) if (!inTx.has(d)) { inTx.add(d); queue.push(d); }
  }
  // TODO: tranzaksiya ichidagi After=/Before= bo'yicha to'lqinlarga ajrating (Kahn algoritmi).
  // Tranzaksiyada bo'lmagan unit'ga After= e'tiborga olinmaydi. Tsikl bo'lsa null qaytaring.
  return [[...inTx].sort()];
}

const files = {
  "api.service": "Requires=db.service\nAfter=db.service cache.service\nWants=cache.service",
  "db.service": "After=network.target",
  "cache.service": "",
};
console.log(startWaves(files, "api.service"));
```

```os test
const f = (o: Record<string, string>) => o;
check("docker misoli: ikki to'lqin, tashqaridagi After e'tiborsiz", () => {
  const r = startWaves(f({
    "docker.service": "After=network-online.target nss-lookup.target docker.socket containerd.service\nWants=network-online.target containerd.service\nRequires=docker.socket",
    "containerd.service": "After=network.target",
  }), "docker.service");
  return JSON.stringify(r) === JSON.stringify([["containerd.service", "docker.socket", "network-online.target"], ["docker.service"]]);
});
check("tranzaksiyadan tashqari unit'ga After=: tortilmaydi va tartib yo'q", () => {
  const r = startWaves(f({ "a.service": "Wants=b.service\nAfter=c.service", "b.service": "" }), "a.service");
  return JSON.stringify(r) === JSON.stringify([["a.service", "b.service"]]);
});
check("Before= teskari yo'nalishda ishlaydi", () => {
  const r = startWaves(f({ "x.service": "Wants=y.service", "y.service": "Before=x.service" }), "x.service");
  return JSON.stringify(r) === JSON.stringify([["y.service"], ["x.service"]]);
});
check("4 unit zanjiri: 4 to'lqin", () => {
  const r = startWaves(f({
    "a": "Requires=b\nAfter=b", "b": "Requires=c\nAfter=c", "c": "Wants=d\nAfter=d", "d": "",
  }), "a");
  return JSON.stringify(r) === JSON.stringify([["d"], ["c"], ["b"], ["a"]]);
});
check("ordering tsikli: null", () => startWaves(f({ "a": "Wants=b\nAfter=b", "b": "After=a" }), "a") === null);
check("start'dan yetib bo'lmaydigan unit natijaga kirmaydi", () => {
  const r = startWaves(f({ "a": "Wants=b", "b": "", "z": "Before=a" }), "a");
  return JSON.stringify(r) === JSON.stringify([["a", "b"]]);
});
```

Yechim ikki bosqichli: avval `Requires=`/`Wants=` bo'yicha tranzaksiya, keyin faqat uning ichidagi unit'lar orasida `After=` va `Before=` qirralaridan to'lqinlar. Yuqoridagi `plan` funksiyasi shu yo'ldan boradi. Eslatma: `Before=` ni `After=` ning ko'zgusi sifatida qo'shish kerak, aks holda `y.service` kabi unit o'zining `Before=x.service` bilan hech narsani cheklamaydi.

## Qachon qo'llamaslik kerak

- **`Requires=` ni "ehtiyot uchun" yozmang.** U dependency'ni tortadi, va uni qo'lda qayta ishga tushirsangiz bu ham qayta ishga tushadi. PostgreSQL'ni sozlama o'zgargani uchun restart qilsangiz API ham tushib ketadi. Hujjat ham `Wants=` ni afzal deydi. Qattiq bog'lanish faqat dependency'siz ishlay olmaydigan servis uchun.
- **`After=network-online.target` hamma servisga emas.** Har servis shuni yozsa, boot tarmoq sozlanishini kutadi. Faqat start paytida tarmoq talab qilinadigan servislarga yozing va ilovaga qayta urinishni qo'shing: target faqat boot paytidagi holatni bildiradi, keyingi uzilishlarni emas.
- **`After=` ni "tayyor" deb o'ylamang.** `Type=simple` servis `fork()` dan keyin darhol "boshlangan". Kutilayotgan servis haqiqatan tayyor bo'lishi kerak bo'lsa, `Type=notify`, socket activation yoki ilovada qayta urinish ishlatiladi.
- **`sleep` bilan tartib o'rnatmang.** `ExecStartPre=/bin/sleep 20` ham tasodifiy: DB 25 soniyada tiklansa yiqiladi, 2 soniyada tiklansa 18 soniya behuda kutadi.
- **Ordering tsikllarini `DefaultDependencies=no` bilan yopmang.** U sizning unit'ingizdan `basic.target` va `shutdown.target` ni oladi: servis erta boot'da ishlaydi va o'chirishda to'xtatilmasligi mumkin. Avval `systemd-analyze verify` bilan tsikl qayerdan kelayotganini toping.
- **`/usr/lib/systemd/system` dagi fayllarni tahrir qilmang.** Paket yangilanishi yo'qotadi. Drop-in va `/etc/systemd/system` ishlating.
- **systemd'ni konteyner ichida ishlatish odatda kerak emas.** Konteynerning PID 1'i bitta ilova (97-98-darslar), unit bo'lsa ham Kubernetes pod'i o'z tartibi va restart siyosatini boshqaradi. Dependency'larni init container yoki ilova kodida hal qiling.

## Production'da

- **Boshlanishdan oldin tekshiring.** `systemd-analyze verify /etc/systemd/system/api.service` CI'da: noma'lum kalitlar, mavjud bo'lmagan ijro fayllari, tsikllar. U systemd ishlamayotgan mashinada ham ishlaydi, ya'ni build agent'da.
- **Nima ko'tarilganini o'qing.** `systemctl list-dependencies <unit>` (requirement o'qi), `--after`/`--before` (ordering o'qi), `systemctl cat <unit>` (drop-in'lar bilan haqiqiy konfiguratsiya), `systemctl show -p Requires,Wants,After <unit>` (systemd'ning fayldan chiqargan natijasi, default dependency'lar bilan).
- **Boot sekin bo'lsa.** `systemd-analyze blame` unit'larni boshlanish vaqti bo'yicha, `systemd-analyze critical-chain` esa boot'ni kechiktirgan zanjirni ko'rsatadi.
- **Yiqilgan unit'lar.** `systemctl --failed` va `journalctl -u <unit> -b` (103-dars): dependency tufayli boshlanmagan unit sababi journal'da yoziladi.
- **O'zgartirish tartibi.** Drop-in yozing, `systemctl daemon-reload` qiling, keyin servisni qayta ishga tushiring: `daemon-reload` faqat fayllarni qayta o'qiydi, ishlayotgan jarayonga tegmaydi.
- **Yoqishni unutmang.** `enable` faqat boot uchun symlink yaratadi. Ishlab turgan tizimda ham yoqish uchun `systemctl enable --now`, ya'ni `enable` va `start` birga.

## Xulosa

- Unit - ini-uslubdagi fayl; yuklash tartibi `/etc/systemd/system` > `/run/systemd/system` > `/usr/lib/systemd/system`. O'zgartirishni drop-in (`.service.d/*.conf`) bilan qiling, paket faylini tahrir qilmang.
- Requirement (`Wants=`, `Requires=`, `BindsTo=`) kimni tortishni, ordering (`After=`/`Before=`) tartibni belgilaydi. Ular mustaqil: ordering tortmaydi, requirement tartib bermaydi, shuning uchun amalda ikkalasi juft yoziladi.
- systemd start'da requirement bo'yicha tranzaksiya, uning ichida ordering bo'yicha graf quradi va unit'larni to'lqinlar bilan parallel boshlaydi. Tsikl bo'lsa tranzaksiya rad etiladi.
- `Wants=` yumshoq, `Requires=` + `After=` dependency yiqilganda unit'ni boshlamaydi. Sozlangan tarmoq kerak bo'lsa `network-online.target`, `network.target` emas.
- "Boshlangan" `Type=` ga bog'liq: `simple` fork'dan keyin darhol, `notify` tayyor bo'lganda. `After=` tayyorlikni kafolatlamaydi.
- `enable` `[Install]` bo'yicha `.wants/` symlink yaratadi; `systemd-analyze verify` fayl bilan ishlaydi va systemd ishga tushmagan mashinada ham xato, tsikl va noma'lum kalitlarni topadi.
