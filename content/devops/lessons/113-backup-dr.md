---
n: 113
slug: backup-dr
title: "Backup va disaster recovery: RPO, RTO va tiklashni sinash"
summary: "Backup tayyor emas, tiklash sinalgan bo'lsa tayyor. RPO (qancha ma'lumot yo'qotish mumkin) va RTO (qancha vaqt ishlamaslik mumkin) maqsadlari strategiyani qanday tanlashi. PostgreSQL: pg_dump mantiqiy zaxirasi nega PITR uchun yaramaydi, pg_basebackup, WAL archiving (archive_command, archive_timeout) va point-in-time recovery (restore_command, recovery_target_time, timeline'lar). Kubernetes'da Velero (Backup, Schedule, Restore, TTL, hook'lar, snapshot va file system backup) va CloudNativePG (WAL archive, base backup, ScheduledBackup, yangi klasterga recovery). Real k3s'dagi PostgreSQL 18 da pg_dump/pg_restore va to'liq PITR: base backup, tasodifiy DROP TABLE, WAL'dan tiklash. Laboratoriyada RPO va RTO hisobi, restore drill natijalari va restore rejasini tanlash mashqi."
duration: 65
sources:
  - id: pg-backup
    note: "Continuous Archiving and PITR: WAL archiving, base backup, recovery sozlamalari, timeline'lar; pg_basebackup va pg_dump bo'limlari"
  - id: velero
    note: "How Velero Works, Backup, Schedule va Restore API turlari, backup hook'lari, File System Backup, TTL va restore xulqi"
  - id: cnpg
    note: "Backup va Recovery bo'limlari: WAL archive, base backup, ScheduledBackup, yangi klasterga bootstrap recovery, targetTime"
quiz:
  - q: "Jamoa PostgreSQL'ni har kecha 02:00 da pg_dump qiladi. Soat 17:00 da disk buzildi, tiklash 3 soat oladi. Bu holatda RPO va RTO qancha?"
    options:
      - "RPO 3 soat (tiklash davomiyligi), RTO 15 soat (oxirgi dump'dan beri)"
      - "RPO 0, chunki dump to'liq olingan; RTO 3 soat, ya'ni tiklash vaqti"
      - "RPO 24 soat (dump oralig'i), RTO 15 soat (avariyagacha o'tgan vaqt)"
      - "RPO 15 soat (02:00 dan 17:00 gacha), RTO 3 soat (tiklash)"
    answer: 3
    explain: "RPO yo'qotilgan ma'lumot oynasi: oxirgi muvaffaqiyatli zaxiradan avariyagacha, ya'ni 15 soat. RTO esa xizmat to'xtab turgan vaqt, bu yerda tiklash 3 soat va unga ogohlantirish, qaror va tekshiruv vaqti qo'shiladi. Eng yomon holat uchun RPO 24 soat bo'lardi (dump oldidan), bu holatda esa 15 soat."
  - q: "PostgreSQL hujjatiga ko'ra pg_dump natijasi PITR uchun nega ishlatilmaydi?"
    options:
      - "Bu mantiqiy zaxira: unga WAL replay qilib, ixtiyoriy vaqtga o'tib bo'lmaydi"
      - "pg_dump katta bazalarda ishlamaydi, PITR esa faqat katta bazalarda yoqiladi"
      - "pg_dump ishlayotganda yozuvlarni bloklaydi, shu sababli WAL segmentlari yozilmaydi"
      - "pg_dump bitta jadvalni oladi, PITR esa butun klasterni talab qiladi"
    answer: 0
    explain: "Continuous archiving fayl tizimi darajasidagi (physical) base backup va WAL ketma-ketligini talab qiladi. Mantiqiy dump esa SQL darajasidagi snapshot, uni WAL bilan 'davom ettirib' bo'lmaydi. pg_dump bazani bloklamaydi va katta bazalar uchun ham ishlaydi, lekin tiklash nuqtasi faqat dump boshlangan vaqt."
  - q: "WAL archiving yoqilgan, `archive_command` har safar xato bilan tugayapti (disk to'lgan). Bir necha soatdan keyin nima bo'ladi?"
    options:
      - "PostgreSQL arxivlanmagan eski WAL'ni o'chirib, odatdagidek ishlayveradi"
      - "Segmentlar `pg_wal/` da to'planadi, disk to'lsa server PANIC bilan to'xtaydi"
      - "Faqat arxiv to'xtaydi, `pg_wal/` hajmi o'smaydi va baza cheksiz ishlayveradi"
      - "PostgreSQL xatoni sezib, avtomatik yangi base backup oladi va davom etadi"
    answer: 1
    explain: "Hujjat: archive command nolga teng bo'lmagan status qaytarsa PostgreSQL segmentni arxivlanmagan deb hisoblaydi va qayta urinadi, pg_wal/ esa to'lib boradi. Fayl tizimi to'lsa PANIC to'xtash bo'ladi (kommit qilingan tranzaksiyalar yo'qolmaydi, lekin baza offline). Shu sababli arxivlash monitoring qilinadi."
  - q: "CloudNativePG'da PITR qanday amalga oshiriladi?"
    options:
      - "Mavjud klaster pod'iga `kubectl cp` bilan kerakli WAL fayllarini ko'chirib"
      - "Mavjud klasterga `recoveryTarget` qo'shib, uni joyida orqaga qaytarib"
      - "Arxivdan yangi Cluster'ni `bootstrap.recovery` va `targetTime` bilan yaratib"
      - "Velero bilan klaster PVC'larining eng yaqin paytdagi snapshot'ini restore qilib"
    answer: 2
    explain: "CNPG hujjati: recovery joyida bajarilmaydi, u yangi klasterni zaxiradan bootstrap qilish uchun. targetTime berilsa operator shu vaqtdan oldin tugagan eng yaqin base backup'ni tanlaydi. Eski klaster tekshirish uchun saqlanadi, trafik yangiga ko'chiriladi."
  - q: "Velero restore paytida namespace'dagi `Deployment` allaqachon mavjud, zaxiradagi nusxasi esa boshqacha. Default'da nima bo'ladi?"
    options:
      - "Mavjud Deployment o'chirilib, zaxiradagi nusxadan qayta yaratiladi"
      - "Restore konfliktga uchrab, birinchi mavjud resursda xato bilan to'xtaydi"
      - "Zaxiradagi nusxa boshqa nom bilan yoniga ikkinchi Deployment bo'lib yoziladi"
      - "Velero mavjud Deployment'ni o'tkazib yuboradi va o'zgartirmaydi"
    answer: 3
    explain: "Hujjat: Velero default'da buzmaydigan restore qiladi, mavjud resurs o'tkazib yuboriladi. Yangilash uchun `--existing-resource-policy` sozlanadi. Shuning uchun drill'ni bo'sh namespace'ga (`namespaceMapping`) o'tkazish xavfsiz."
  - q: "Backup job'i 'Completed' holatida, grafikda yashil. Jamoa tiklashni hech qachon sinamagan. Nega bu xavfli va nima qilish kerak?"
    options:
      - "Xavf yo'q: 'Completed' holati arxivdan tiklash mumkinligini ham kafolatlaydi"
      - "Sinalmagan zaxira faraz: muntazam restore drill qilib, RTO'ni o'lchash kerak"
      - "Xavf faqat hajmda: arxiv o'lchami keskin kamayganiga alert qo'yish yetarli"
      - "Xavf chastotada: zaxirani ikki baravar tez-tez olsa, tiklash kafolatlanadi"
    answer: 1
    explain: "Status faqat yozish tugaganini aytadi. WAL ketma-ketligidagi bo'shliq, ruxsat, shifrlash kaliti yoki versiya mos kelmasligi tiklashdagina ma'lum bo'ladi. Drill bo'sh muhitga tiklaydi, qatorlar sonini va ilova smoke test'ini tekshiradi va haqiqiy davomiylikni o'lchaydi."
  - q: "Velero'da `snapshotVolumes` yoqilgan va PostgreSQL pod'i yozish paytida snapshot olindi. Qaysi qo'shimcha chora Velero hujjatida taklif qilingan?"
    options:
      - "Backup hook'lari: snapshotdan oldin va keyin pod ichida buyruqlar bajarish"
      - "Snapshot'ni bekor qilib, ma'lumotlar bazasi volume'larini zaxiradan chiqarish"
      - "Qo'shimcha chora shart emas: volume snapshot ilova darajasida ham izchil"
      - "Snapshot'dan oldin Deployment'ni Velero'ning o'zi nolga tushirishini kutish"
    answer: 0
    explain: "Hujjat backup hook'lari pre va post annotation yoki Backup spec orqali beriladi va fsfreeze misoli bor. Hook shell'da ishlamaydi, default `on-error: Fail`, timeout 30 s. Ma'lumotlar bazasi uchun odatda uning o'z mexanizmi (WAL archiving, base backup) ishonchliroq."
  - q: "CNPG `ScheduledBackup` da `schedule: \"0 30 2 * * *\"` yozilgan. U qachon ishlaydi?"
    options:
      - "Har kuni 00:30 da"
      - "Har kuni 02:30:00 da: bu olti maydonli cron va birinchi maydon soniya"
      - "Har soat 30-daqiqada"
      - "Har 30 soniyada"
    answer: 2
    explain: "Hujjat ogohlantiradi: CNPG olti maydonli cron ishlatadi, birinchi maydon soniya (Go cron paketi). '0 30 2 * * *' soniya 0, daqiqa 30, soat 2, ya'ni har kuni 02:30:00. Oddiy Kubernetes CronJob'dagi besh maydonli yozuv bilan adashtirmang."
task:
  title: "PITR uchun base backup tanlash"
  prompt: |
    `planRestore(backups, wal, target)` funksiyasini yozing. `backups` - `{ id, start, end }` (daqiqalarda, `end` base backup tugagan vaqt), `wal` - arxivdagi uzluksiz WAL oralig'i `{ from, to }`, `target` - tiklash vaqti. Qaytadi `{ backup, reason }`:

    - `target > wal.to` bo'lsa `{ backup: null, reason: "wal-yetmaydi" }`.
    - Aks holda nomzodlar: `end < target` (qat'iy: tiklash nuqtasi base backup tugagandan keyin bo'lishi kerak) va `start >= wal.from` (WAL backup boshlanishidan beri uzluksiz). Nomzodlardan `end` si eng katta bo'lgani tanlanadi: `{ backup: id, reason: "ok" }`.
    - Nomzod yo'q bo'lsa `{ backup: null, reason: "backup-yoq" }`.

    Starter target'ni hisobga olmay oxirgi backup'ni qaytaradi. Testlar bir nechta holatni tekshiradi.
  lang: ts
  starter: |
    type Backup = { id: string; start: number; end: number };
    type Wal = { from: number; to: number };

    function planRestore(backups: Backup[], wal: Wal, target: number): { backup: string | null; reason: string } {
      // TODO: target, WAL oralig'i va qat'iy end < target shartini hisobga oling
      const last = [...backups].sort((a, b) => b.end - a.end)[0];
      return last ? { backup: last.id, reason: "ok" } : { backup: null, reason: "backup-yoq" };
    }

    const backups: Backup[] = [{ id: "b1", start: 0, end: 10 }, { id: "b2", start: 100, end: 110 }];
    console.log(planRestore(backups, { from: 0, to: 300 }, 105));
  solution: |
    type Backup = { id: string; start: number; end: number };
    type Wal = { from: number; to: number };

    function planRestore(backups: Backup[], wal: Wal, target: number): { backup: string | null; reason: string } {
      if (target > wal.to) return { backup: null, reason: "wal-yetmaydi" };
      const ok = backups
        .filter((b) => b.end < target && b.start >= wal.from)
        .sort((a, b) => b.end - a.end);
      return ok.length ? { backup: ok[0].id, reason: "ok" } : { backup: null, reason: "backup-yoq" };
    }

    const backups: Backup[] = [{ id: "b1", start: 0, end: 10 }, { id: "b2", start: 100, end: 110 }];
    console.log(planRestore(backups, { from: 0, to: 300 }, 105));
  solutionNotes: |
    - PostgreSQL hujjati: tiklash nuqtasi base backup tugash vaqtidan keyin bo'lishi kerak, backup davom etayotgan paytga tiklab bo'lmaydi. Shuning uchun `end < target` qat'iy.
    - WAL uzluksiz bo'lishi kerak: backup boshlanishidan tiklash nuqtasigacha. Arxiv `wal.from` dan boshlansa, undan oldin boshlangan backup yaroqsiz (arxivda uning boshlang'ich WAL'i yo'q).
    - Nomzodlardan eng yangisi tanlanadi, chunki unga kamroq WAL replay kerak: bu RTO'ni kamaytiradi. CNPG ham targetTime'dan oldin tugagan eng yaqin backup'ni oladi.
    - `target > wal.to` alohida holat: yaroqli backup bo'lsa ham arxivda kerakli WAL yo'q.
  checklist:
    - "target > wal.to bo'lsa 'wal-yetmaydi'"
    - "Nomzodlar end < target va start >= wal.from shartlarini bajaradi"
    - "Eng katta end li nomzod tanlanadi"
    - "Nomzod bo'lmasa 'backup-yoq'"
---

## Muammo

`ingest-api` telemetriyasi PostgreSQL'da saqlanadi. Jamoa har kecha `pg_dump` qiladi va fayl boshqa serverga ko'chiriladi, "backup bor" deb xotirjam. Kunduzi soat 17:00 da dasturchi migratsiyani noto'g'ri bazaga yurgizadi va `DROP TABLE readings` bajariladi. Jamoa kechagi dump'ni tiklaydi: tiklash 40 daqiqa oladi, lekin kecha 02:00 dan hozirgacha tushgan 15 soatlik koordinatalar yo'qoldi, va mijozlar o'tgan kunning trekini qayta ko'ra olmaydi. Boshqa safar disk buzilganda jamoa zaxira ochishga urinadi, fayl esa yarim yo'lda buzilgan ekan: hech kim uni sinab ko'rmagan edi.

Ikkala holatda ham backup bo'lgan, lekin yetarli bo'lmagan. "Backup bor" degani ikki savolga javob bermaydi: *qancha ma'lumotni yo'qotishimiz mumkin* (RPO) va *qancha vaqtda ishga qaytamiz* (RTO). Bu dars shu ikki maqsadni raqamga aylantiradi, PostgreSQL'da uzluksiz arxiv va point-in-time recovery (PITR) bilan RPO'ni soniyalarga tushirishni, Kubernetes'da Velero va CloudNativePG'ning qaysi qatlamni qanday zaxiralashini ko'rsatadi va eng muhimi, tiklashni muntazam sinash kerakligini isbotlaydi.

## Asosiy g'oya

### RPO va RTO

**RPO** (Recovery Point Objective) bu yo'qotish mumkin bo'lgan ma'lumot oynasi: oxirgi tiklanadigan nuqtadan avariyagacha o'tgan vaqt. RPO 15 daqiqa degani, eng ko'pi bilan 15 daqiqalik yozuvlar yo'qolishi mumkin. **RTO** (Recovery Time Objective) bu xizmat qaytguncha ruxsat etilgan to'xtash vaqti: avariyadan to foydalanuvchilar yana ishlay olguncha. Ikkalasi biznes qarori, texnik sozlama emas: har bir keyingi "to'qqiz" narx.

Bu ikki maqsad strategiyani belgilaydi. Kechalik `pg_dump` bilan RPO 24 soatgacha (dump vaqtidan avariyagacha). Uzluksiz WAL arxivi bilan RPO soniyalar yoki daqiqalar. RTO esa tiklash ishining hajmiga bog'liq: bazani ko'chirib olish, WAL'ni replay qilish, tekshirish, trafikni qaytarish. Bazaning hajmi o'sgani sari RTO ham o'sadi va maqsaddan oshib ketishi mumkin, buni faqat muntazam drill ko'rsatadi.

### Mantiqiy va fizik zaxira

PostgreSQL hujjati uch yondashuvni ajratadi: SQL dump, fayl tizimi darajasidagi zaxira va uzluksiz arxiv (continuous archiving). `pg_dump` bazaning dump boshlangan paytdagi izchil snapshot'ini oladi va boshqa operatsiyalarni bloklamaydi. Bu mantiqiy zaxira: jadvallar va qatorlar SQL ko'rinishida. U versiyalar orasida ko'chirishga va bitta jadvalni tiklashga qulay, lekin tiklash nuqtasi faqat dump boshlangan vaqt, katta bazada esa SQL'dan qayta qurish sekin.

Hujjatning muhim jumlasi: `pg_dump` va `pg_dumpall` fayl tizimi darajasidagi zaxira emas va uzluksiz arxiv bilan birga ishlatib bo'lmaydi: dump'da WAL replay uchun yetarli ma'lumot yo'q. PITR uchun fizik base backup va WAL kerak.

### WAL, base backup va PITR

PostgreSQL har o'zgarishni write-ahead log'ga (WAL) yozadi, bu asosan crash'dan tiklanish uchun. Hujjat g'oyasi: fayl tizimi nusxasini (base backup) arxivlangan WAL bilan birlashtirish. Tiklashda base backup ochiladi va WAL kerakli nuqtagacha qayta o'ynaladi. Natijada: base backup mukammal izchil bo'lishi shart emas (WAL replay nomuvofiqlikni tuzatadi); WAL'ni davom ettirib arxivlash orqali "uzluksiz" zaxira olinadi; replay istalgan nuqtada to'xtatilishi mumkin, ya'ni tiklash base backup'dan keyingi har qanday vaqtga qilinadi.

```mermaid
flowchart LR
  B["Base backup (pg_basebackup)"] --> W1["WAL segmentlari (arxiv)"]
  W1 --> W2["...davom etayotgan arxiv"]
  W2 --> X["Avariya: DROP TABLE"]
  W2 --> T["Maqsad vaqt T: avariyadan oldin"]
  B -. "tiklash: base + WAL T gacha" .-> T
```

Ikki qism albatta birga ishlaydi: CloudNativePG hujjatida aytilganidek, WAL arxivi o'zi foydasiz, base backup'siz klasterni tiklab bo'lmaydi.

## Chuqurroq: PostgreSQL arxivi va Kubernetes vositalari

### WAL archiving va base backup

Arxivlashni yoqish uchun (hujjat bo'yicha) `wal_level` `replica` yoki yuqori, `archive_mode = on` va `archive_command` (yoki `archive_library`) beriladi. `archive_command` da `%p` fayl yo'li, `%f` fayl nomi. Hujjatdagi sodda misol: `test ! -f /mnt/server/archivedir/%f && cp "%p" "/mnt/server/archivedir/%f"`. Qoidalar:

- Buyruq faqat muvaffaqiyatda 0 qaytarishi kerak: shu javob bo'yicha PostgreSQL segmentni arxivlangan deb hisoblab, uni qayta ishlatishga ruxsat beradi. Nolga teng bo'lmasa, qayta urinadi.
- Buyruq mavjud faylni ustidan yozmasligi kerak (shuning uchun `test ! -f`).
- Arxivlash orqada qolsa, `pg_wal/` to'lib boradi. Fayl tizimi to'lsa PostgreSQL PANIC bilan to'xtaydi (kommit qilingan tranzaksiyalar yo'qolmaydi, lekin baza offline). Arxivlashni monitoring qiling.
- Arxiv faqat to'lgan WAL segmentlarini (odatda 16 MB) yuboradi. Yuk kam bo'lsa tranzaksiya va uning arxivdagi nusxasi orasida uzoq vaqt o'tishi mumkin. `archive_timeout` segmentni majburan almashtiradi; hujjat "bir daqiqa atrofidagi" qiymatlarni oqilona deydi, juda kichik qiymat arxivni shishiradi (har almashtirilgan fayl to'liq o'lchamda).
- `postgresql.conf`, `pg_hba.conf` WAL bilan tiklanmaydi: sozlamalarni alohida zaxiralang.

Base backup uchun eng oson yo'l `pg_basebackup`. U ishlayotgan klasterdan zaxira oladi (klaster ichidagi boshqa mijozlarga ta'sir qilmaydi), replication protokoli orqali ulanadi, shuning uchun foydalanuvchida `REPLICATION` huquqi va `pg_hba.conf` da replication ulanishiga ruxsat, `max_wal_senders` esa yetarli bo'lishi kerak. Muhim default'lar (hujjatdan): format `plain`, WAL usuli `stream` (WAL zaxira davomida parallel oqim bilan olinadi, shuning uchun backup o'z-o'zidan yetarli bo'ladi), checkpoint `spread` (`--checkpoint=fast` bilan tezlashadi), manifest checksum `CRC32C`. Zaxira butun klasterni oladi, alohida bazani emas. PostgreSQL ning yangi versiyalarida `pg_basebackup` incremental backup ham oladi (`--incremental` eski manifest bilan), uni tiklash uchun avval birlashtirish kerak.

### Tiklash: restore_command va recovery target

Hujjatdagi tartib: serverni to'xtating; kerak bo'lsa joriy ma'lumotlar katalogini saqlab qo'ying; eski kataloglarni o'chiring; base backup'ni to'g'ri egalik va ruxsat bilan qaytaring; `pg_wal/` ichidagi eski fayllarni olib tashlang; sozlamalarni yozib, `recovery.signal` fayl yarating; serverni ishga tushiring. Server recovery rejimiga o'tadi, arxivdan WAL o'qiydi va tugagach `recovery.signal` ni o'chirib, normal ishlay boshlaydi.

Majburiy sozlama `restore_command` (masalan `cp "/mnt/server/archivedir/%f" "%p"`). Tiklash nuqtasi (recovery target) vaqt, nomlangan restore point yoki tranzaksiya ID bilan beriladi; hujjat amalda faqat vaqt va nomlangan nuqta qulay deydi, chunki tranzaksiya ID'ni aniq topish uchun vosita yo'q. Nuqta base backup tugash vaqtidan keyin bo'lishi kerak. Tiklash tugagach yangi **timeline** yaratiladi: WAL fayl nomidagi birinchi 8 hex raqam (`00000002...`) timeline ID. Bu ketma-ket tiklash tajribalari bir-birining WAL'ini bosib yubormasligi uchun kerak. Real tiklashda arxivning oxirida "fayl topilmadi" xabari va `.history` fayl so'rovlari normal.

### Velero

Velero Kubernetes obyektlarini va PV'larni zaxiralaydi. Har amal CRD: `Backup`, `Schedule` (cron bo'yicha takrorlanuvchi `Backup`), `Restore`. Backup obyektlarning tarball'ini object storage'ga yuklaydi va (default) PV snapshot'larini oladi. Hujjatning muhim nuqtalari:

- Klaster backup'i atomik emas: backup paytida o'zgargan obyektlar kirmasligi mumkin.
- `ttl` backup saqlash muddati; ko'rsatilmasa 30 kun. Muddati o'tgan backup va snapshot'lar garbage collection (default har soat) bilan o'chadi.
- Restore default'da buzmaydigan: mavjud resurs o'tkazib yuboriladi (`existingResourcePolicy`). `namespaceMapping` bilan boshqa namespace'ga tiklash mumkin, shuning uchun drill xavfsiz.
- Hook'lar: pod'da backup'dan oldin (`pre.hook.backup.velero.io/command`) va keyin (`post...`) buyruq bajariladi; default `on-error: Fail`, timeout 30 s, buyruq shell'da emas. Hujjat misoli fayl tizimini muzlatish (`fsfreeze`).
- File System Backup (kopia asosida, beta) snapshot qo'llab-quvvatlanmaydigan volume'lar uchun; u jonli fayl tizimidan o'qiydi, shuning uchun snapshot'ga qaraganda izchilligi past, bitta volume uchun FSB va snapshot bir vaqtda ishlatilmaydi.

```yaml
apiVersion: velero.io/v1
kind: Schedule
metadata: { name: prod-6h, namespace: velero }
spec:
  schedule: 0 */6 * * *
  template:
    includedNamespaces: [prod]
    ttl: 72h0m0s
    snapshotVolumes: true
```

Velero klaster obyektlari (Deployment, ConfigMap, PVC, Secret) uchun yaxshi. PostgreSQL ma'lumotlari uchun uning snapshot'i faqat crash-consistent bo'ladi (pod yiqilgandagi holat kabi). Ma'lumotlar bazasining o'z mexanizmi (WAL arxivi va base backup) RPO'ni va izchillikni yaxshiroq beradi, shuning uchun ular Velero'ning o'rnini emas, to'ldiruvchi.

### CloudNativePG

CloudNativePG (CNPG) PostgreSQL klasterini operator bilan boshqaradi va PostgreSQL'ning o'z fizik mexanizmlariga tayanadi: **WAL arxivi** va **base backup**. Hujjat `pg_dump`ni biznes davomiyligi uchun yaroqsiz va operator tomonidan boshqarilmaydigan mantiqiy zaxira deb ataydi. Versiya eslatmasi: 1.26 dan boshlab native object-storage backup (Barman Cloud) o'rniga CNPG-I plugin'lari (Barman Cloud Plugin) tavsiya qilinadi, native variant 1.32.0 da olib tashlanadi; Kubernetes `VolumeSnapshot` orqali backup esa qo'llab-quvvatlanadi.

Muntazam zaxira `ScheduledBackup` bilan, cron ifodasi **olti maydonli**, birinchisi soniya: `0 0 0 * * *` har kuni yarim tunda (Kubernetes CronJob'da bu `0 0 * * *`). Tiklash joyida emas, **yangi klaster** yaratadi:

```yaml
apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata: { name: pg-restored }
spec:
  instances: 3
  storage: { size: 20Gi }
  bootstrap:
    recovery:
      source: origin
      recoveryTarget:
        targetTime: "2026-12-16 16:59:00+00"
  externalClusters:
    - name: origin
      plugin:
        name: barman-cloud.cloudnative-pg.io
        parameters:
          barmanObjectName: pg-backups
          serverName: pg
```

`backupID` berilmasa va `targetTime` bor bo'lsa, operator shu vaqtdan oldin tugagan eng yaqin base backup'ni tanlaydi. Eski klaster tekshirish uchun qoladi, trafik yangi klasterga ko'chiriladi (63-darsdagi Service selector yoki DNS orqali). Bu yondashuv xavfsiz: noto'g'ri nuqta tanlasangiz, original buzilmaydi.

## Misol: RPO, RTO, restore drill va real PITR

### RPO: strategiyalar taqqoslanadi

Quyida bir haftalik tasodifiy avariya momentlari uchun har strategiyaning yo'qotish oynasi hisoblanadi: oxirgi **yakunlangan** zaxiradan avariyagacha o'tgan daqiqalar. Bu hisob modeli, real tizim emas: u zaxira muvaffaqiyatli tugaydi va arxiv uzilmaydi deb faraz qiladi.

```ops run
const rng = ops.prng(7);
const WEEK = 7 * 24 * 60; // daqiqa
// har strategiya: zaxira yakunlangan vaqtlar (daqiqa) = boshlanish + davomiylik
const every = (step: number, offset: number, dur: number) => {
  const pts: number[] = [];
  for (let t = offset; t < WEEK + step; t += step) pts.push(t + dur);
  return pts;
};
const strategies: Record<string, number[]> = {
  "pg_dump har kecha 02:00 (10 daq)": every(1440, 120, 10),
  "Velero har 6 soat (8 daq)": every(360, 0, 8),
  "pg_dump har soat (2 daq)": every(60, 0, 2),
  "WAL arxivi, archive_timeout 60 s": every(1, 0, 0.05),
};
const fails = Array.from({ length: 5000 }, () => 2880 + rng() * (WEEK - 2880)).sort((a, b) => a - b);
const rows = Object.entries(strategies).map(([name, pts]) => {
  let i = 0, max = 0, sum = 0;
  for (const f of fails) {
    while (i + 1 < pts.length && pts[i + 1] <= f) i++;
    const loss = f - pts[i];
    max = Math.max(max, loss); sum += loss;
  }
  return { strategiya: name, "maks yo'qotish (daq)": +max.toFixed(1), "o'rtacha (daq)": +(sum / fails.length).toFixed(1) };
});
ops.table(rows);
```

```text
 strategiya                       | maks yo'qotish (daq) | o'rtacha (daq)
----------------------------------+----------------------+----------------
 pg_dump har kecha 02:00 (10 daq) | 1439.5               | 720.1
 Velero har 6 soat (8 daq)        | 360                  | 180.6
 pg_dump har soat (2 daq)         | 60                   | 30.2
 WAL arxivi, archive_timeout 60 s | 1                    | 0.5
```

Kechalik dump'da eng yomon holat 24 soat (1440 daqiqa), o'rtacha uning yarmi, soatlik dump'da 60 daqiqa. Hatto 6 soatlik Velero nuqtasi (360 daqiqa) PostgreSQL ma'lumotlari uchun uzoq. WAL arxivi bilan yo'qotish 1 daqiqa atrofida: segment `archive_timeout` bo'yicha almashadi va yuklanadi. Real hayotda yo'qotish arxivlash orqada qolsa kengayadi, shuning uchun uni o'lchash kerak (quyida "Production'da").

### RTO: hajm, WAL va base backup davri

RTO bosqichlardan yig'iladi: yangi muhit tayyorlash, base backup'ni olib kelish, WAL replay, tekshiruv. Quyidagi parametrlar **misol sifatida** olingan, o'lchov emas: yuklab olish 100 MB/s, WAL replay 40 MB/s, kuniga 30 GB WAL, tayyorlash va tekshiruv 5 daqiqadan. O'z qiymatlaringizni drill'da o'lchaysiz.

```ops run
const GB = 1024 ** 3, MB = 1024 ** 2;
const p = { provision: 300, download: 100 * MB, replay: 40 * MB, verify: 300, walPerDay: 30 * GB };
const rto = (sizeGB: number, baseEveryDays: number) => {
  const restore = (sizeGB * GB) / p.download;
  const replay = (p.walPerDay * baseEveryDays) / p.replay;   // eng yomon holat: yangi base backup'dan oldin
  return { restore, replay, total: p.provision + restore + replay + p.verify };
};
const rows: any[] = [];
for (const sizeGB of [50, 500]) for (const days of [1, 7]) {
  const r = rto(sizeGB, days);
  rows.push({ "baza": `${sizeGB} GB`, "base backup har": `${days} kun`, "base olib kelish": ops.dur(Math.round(r.restore)), "WAL replay": ops.dur(Math.round(r.replay)), "RTO": ops.dur(Math.round(r.total)) });
}
ops.table(rows);
```

```text
 baza   | base backup har | base olib kelish | WAL replay | RTO
--------+-----------------+------------------+------------+--------
 50 GB  | 1 kun           | 8m32s            | 12m48s     | 31m20s
 50 GB  | 7 kun           | 8m32s            | 1h29m      | 1h48m
 500 GB | 1 kun           | 1h25m            | 12m48s     | 1h48m
 500 GB | 7 kun           | 1h25m            | 1h29m      | 3h4m
```

500 GB bazada asosiy vaqt base backup'ni olib kelish (1h25m), 50 GB da esa WAL replay yoki tayyorlash bilan bir xil tartibda. Base backup'ni haftada bir olish RPO'ga ta'sir qilmaydi (WAL baribir uzluksiz), lekin RTO'ni oshiradi: 7 kunlik WAL replay 1h29m, bir kunlik esa 12m48s. Shu sababli base backup davri RTO maqsadidan kelib chiqadi. Incremental backup va tezroq disk RTO'ni kamaytiradi.

### Backup retention: Velero schedule

Velero cron'i standart besh maydonli. Laboratoriyaning cron modeli (GitHub Actions uchun yozilgan, shu sintaksis bilan mos) ketma-ket vaqtlarni beradi, ulardan retention hisoblanadi.

```ops run
const times = ops.ci.cron("0 */6 * * *").next("2026-12-01T00:00:00Z", 5);
console.log(times.join("  "));
const perDay = 24 / 6;
for (const [name, ttlH] of [["ttl: 72h", 72], ["default ttl: 30 kun", 30 * 24]] as [string, number][]) {
  console.log(`${name}: ${ttlH / 6} ta tiklash nuqtasi, eng eskisi ${ops.dur(ttlH * 3600)} oldin`);
}
console.log(`kuniga ${perDay} ta backup`);
```

```text
2026-12-01T00:00Z  2026-12-01T06:00Z  2026-12-01T12:00Z  2026-12-01T18:00Z  2026-12-02T00:00Z
ttl: 72h: 12 ta tiklash nuqtasi, eng eskisi 3d oldin
default ttl: 30 kun: 120 ta tiklash nuqtasi, eng eskisi 30d oldin
kuniga 4 ta backup
```

6 soatlik jadval kuniga 4 ta backup beradi. `ttl: 72h` bilan 12 ta nuqta saqlanadi va eng eskisi 3 kun oldin, default 30 kunlik TTL bilan 120 ta. Uzoq saqlash ham mumkin, lekin xotirani va xavfni oshiradi: sizib chiqqan eski ma'lumotlar nusxasi ham uzoq yashaydi (compliance talablariga qarang). Muhim holat: noto'g'ri migratsiya yoki `DROP` darhol sezilmasa, eng yaxshi nuqta eskirgan bo'lishi mumkin. Retention'ni xato topish vaqtidan uzunroq qiling.

### Restore drill: RTO o'sishini kuzatish

Drill bo'sh muhitga tiklaydi, qatorlar sonini tekshiradi va davomiylikni o'lchaydi. Natijalar oyma-oy yoziladi va maqsad bilan solishtiriladi. Quyida modeldagi oltita oylik o'lchov (daqiqada) va RTO maqsadi 60 daqiqa.

```ops run
const measured = [22, 26, 31, 37, 44, 53];     // oylik drill natijalari (daqiqa)
const target = 60;
const growth = Math.pow(measured[5] / measured[0], 1 / 5);
let m = 0, v = measured[5];
while (v <= target) { v *= growth; m++; }
ops.table(measured.map((x, i) => ({ oy: i + 1, "tiklash (daq)": x, "maqsadning %": Math.round((x / target) * 100) })));
console.log(`oylik o'sish x${growth.toFixed(2)}; maqsad (${target} daq) ${m} oydan keyin buziladi: ${v.toFixed(0)} daq`);
```

```text
 oy | tiklash (daq) | maqsadning %
----+---------------+--------------
 1  | 22            | 37
 2  | 26            | 43
 3  | 31            | 52
 4  | 37            | 62
 5  | 44            | 73
 6  | 53            | 88
oylik o'sish x1.19; maqsad (60 daq) 1 oydan keyin buziladi: 63 daq
```

Tiklash vaqti oyiga 1.19 baravar o'sdi va 6-oyda maqsadning 88% ida. Shunday davom etsa, keyingi oyda (63 daqiqa) RTO maqsadi buziladi. Hech qanday backup xatosiz: faqat baza kattalashdi. Drill natijalari aynan shu tendentsiyani ko'rsatadi, va nega "backup Completed" yetarli emas ekanini ham: tiklash vaqtini faqat tiklab o'lchash mumkin.

### Real PostgreSQL 18: pg_dump, base backup va PITR

Haqiqiy tajriba k3s'da, `l113` namespace'dagi `postgres:18-alpine` (PostgreSQL 18.7) pod'ida o'tdi. Skript quyidagicha: 1000 qator yoziladi; `pg_dump` bilan mantiqiy zaxira olinib, yangi bazaga tiklanadi; `pg_basebackup` bilan base backup olinadi; yana 1000 qator yoziladi va shu paytning vaqti `T` yoziladi; bir soniyadan keyin `DROP TABLE readings`, WAL arxivlanadi; server to'xtatilib, baza base backup'dan tiklanadi va `recovery_target_time = T` bilan WAL replay qilinadi.

```bash
# arxivlash (postgresql.conf)
archive_mode = on
archive_command = 'test ! -f /tmp/l113/archive/%f && cp %p /tmp/l113/archive/%f'

pg_dump -Fc -d postgres -f /tmp/l113/readings.dump        # mantiqiy zaxira
createdb restored && pg_restore -d restored /tmp/l113/readings.dump
pg_basebackup -D /tmp/l113/base -Fp -X stream -c fast      # fizik base backup
# ... yana 1000 qator, T = SELECT now(), keyin DROP TABLE readings, pg_switch_wal()
# tiklash: base backupni data katalogiga qaytarib, pg_wal/ ni tozalash
restore_command = 'cp /tmp/l113/archive/%f %p'
recovery_target_time = '<T>'
recovery_target_action = 'promote'
# touch recovery.signal; pg_ctl start
```

```text
--- 0) mantiqiy zaxira: pg_dump va pg_restore
tiklangan bazada qatorlar: 1000
--- 1) base backup
START WAL LOCATION: 0/2000028 (file 000000010000000000000002)
CHECKPOINT LOCATION: 0/2000080
BACKUP METHOD: streamed
--- 2) base backupdan keyin yana 1000 qator, keyin avariya
maqsad vaqt: 2026-12-16 04:30:23.441031+00
--- 3) arxivdagi WAL fayllar
000000010000000000000001
000000010000000000000002
000000010000000000000002.00000028.backup
000000010000000000000003
--- 4) tiklash: base backup + WAL, maqsad vaqtgacha
qatorlar: 2000
LOG:  recovery stopping before commit of transaction 765, time 2026-12-16 04:30:24.454956+00
LOG:  redo done at 0/3032400 system usage: CPU: user: 0.00 s, system: 0.00 s, elapsed: 0.01 s
LOG:  selected new timeline ID: 2
LOG:  archive recovery complete
00000002.history
```

Natija: dump 1000 qatorni tiklay oldi (dump olingan paytdagi holat), PITR esa 2000 qatorni: base backup'dan keyingi 1000 ta yozuv ham WAL orqali qaytdi va `DROP TABLE` tranzaksiyasi (765) kommitidan oldin replay to'xtadi. Tiklashdan keyin yangi timeline (`00000002`) va `.history` fayl paydo bo'ldi: bu eski tarixni bosib yubormaslik uchun. `000...02.00000028.backup` fayl base backup boshlanish nuqtasini bildiradi. Barcha vaqtlar shu tajribadan, xuddi shu skript boshqa mashinada boshqa vaqt qiymatlarini beradi. Skript tugagach `l113` namespace o'chirildi.

### Mashq: tiklash uchun base backup tanlash

`planRestore` PITR uchun mos base backup'ni tanlaydi (qoidalar yuqorida, hujjatdan).

```ops run
type Backup = { id: string; start: number; end: number };
type Wal = { from: number; to: number };

function planRestore(backups: Backup[], wal: Wal, target: number): { backup: string | null; reason: string } {
  // TODO: target, WAL oralig'i va qat'iy end < target shartini hisobga oling
  const last = [...backups].sort((a, b) => b.end - a.end)[0];
  return last ? { backup: last.id, reason: "ok" } : { backup: null, reason: "backup-yoq" };
}

const backups: Backup[] = [{ id: "b1", start: 0, end: 10 }, { id: "b2", start: 100, end: 110 }];
console.log(planRestore(backups, { from: 0, to: 300 }, 105));
```

```ops test
const B = [{ id: "b1", start: 0, end: 10 }, { id: "b2", start: 100, end: 110 }];
check("target b2 tugagandan keyin: b2 tanlanadi", () => planRestore(B, { from: 0, to: 300 }, 150).backup === "b2");
check("target b2 davomida: b1 tanlanadi", () => planRestore(B, { from: 0, to: 300 }, 105).backup === "b1");
check("target backup tugash vaqtiga teng: qat'iy emas, b1", () => planRestore(B, { from: 0, to: 300 }, 110).backup === "b1");
check("target birinchi backup'dan oldin: backup-yoq", () => { const r = planRestore(B, { from: 0, to: 300 }, 5); return r.backup === null && r.reason === "backup-yoq"; });
check("WAL arxivi target'gacha yetmasa: wal-yetmaydi", () => { const r = planRestore(B, { from: 0, to: 300 }, 400); return r.backup === null && r.reason === "wal-yetmaydi"; });
check("WAL b1 boshlanishidan keyin boshlansa b1 yaroqsiz", () => planRestore([{ id: "b1", start: 0, end: 10 }, { id: "b2", start: 100, end: 110 }], { from: 50, to: 300 }, 90).reason === "backup-yoq");
```

## Qachon qo'llamaslik kerak

- **Faqat bitta strategiyaga ishonmang.** Kechalik `pg_dump` kichik bazalar va ko'chirish uchun yaxshi, lekin RPO sutkalab. WAL arxivi RPO'ni beradi, lekin versiyalararo ko'chirish uchun emas, va bitta jadvalni tiklash qiyin. Velero klaster obyektlarini qaytaradi, lekin PostgreSQL'ning izchilligini o'zi kafolatlamaydi.
- **Backup'ni xuddi shu joyda saqlamang.** Bir klaster, bir akkaunt va bir region ichidagi nusxa klaster yoki akkaunt buzilganda birga ketadi. Kamida bitta nusxa boshqa failure domain'da (75-dars), shifrlangan va yozishdan himoyalangan bo'lsin.
- **Replikatsiya backup emas.** Streaming replika (yoki ko'p zonali klaster) disk va node nosozligidan himoya qiladi, lekin `DROP TABLE` ni ham darhol replikaga ko'chiradi. Ikki mexanizm turli xavflarni yopadi.
- **PITR har joyda kerak emas.** Yo'qotilsa osongina qayta tiklanadigan ma'lumot (kesh, hosila jadvallar) uchun oddiy dump yetadi. PITR qimmat: arxiv hajmi va monitoring.
- **Velero bilan ma'lumotlar bazasini "sovuq" ushlash.** Hook'siz snapshot crash-consistent, PostgreSQL buni crash'dan tiklanish bilan ko'taradi, lekin bu ishonchli RPO emas.
- **Tiklash sinalmagan ekan, qo'shimcha zaxira olishning ma'nosi yo'q.** Avval drill, keyin backup chastotasi.

## Production'da

- **O'lchash:** PostgreSQL'da `pg_stat_archiver` (oxirgi arxivlangan va xato bo'lgan WAL, `failed_count`), `pg_wal/` hajmi, oxirgi muvaffaqiyatli base backup yoshi. CNPG'da `Backup` va `ScheduledBackup` status'lari va WAL arxivi holati. Velero'da `Backup` fazasi (`Completed`, `PartiallyFailed`, `Failed`).
- **Alert:** oxirgi base backup yoshi maqsad davridan oshsa; arxivlash xatolari yoki `pg_wal/` o'sishi; Velero backup `Failed`; oxirgi muvaffaqiyatli drill eskirgan bo'lsa.
- **Drill:** oyda bir marta, mumkin bo'lsa avtomatik: bo'sh muhitga tiklash (Velero `namespaceMapping`, CNPG yangi klaster), qatorlar soni va ilovaning smoke testi, haqiqiy davomiylik, RTO maqsadi bilan solishtirish. Natijalar tendentsiyasini yozing.
- **Xavfsizlik:** zaxiralar butun ma'lumotni o'z ichiga oladi: shifrlash, kalitni alohida saqlash, kirishni cheklash (hujjat arxiv katalogini boshqalar o'qiy olmaydigan qilishni aytadi). Arxivni ochish kaliti yo'qolsa, zaxira foydasiz.
- **Hujjat va rollar:** tiklash ketma-ketligi runbook'da (109-dars), kim qaror qiladi, qaysi vaqtga qaytiladi (RPO va "yaxshi" nuqta tanlash), foydalanuvchilarga nima deyiladi.
- **Checklist:** RPO va RTO yozilgan va biznes tomonidan tasdiqlangan; WAL arxivi va base backup bor; saqlash boshqa failure domain'da; retention xato topish vaqtidan uzun; oxirgi drill oxirgi oyda o'tgan va RTO maqsadi ichida.

## Xulosa

- RPO yo'qotish mumkin bo'lgan ma'lumot oynasi, RTO xizmat qaytguncha to'xtash vaqti: ikkalasi biznes qarori va strategiyani belgilaydi.
- `pg_dump` mantiqiy zaxira va PITR uchun yaroqsiz. PITR fizik base backup (`pg_basebackup`) va uzluksiz WAL arxivini (`archive_command`, `restore_command`, `recovery_target_time`) talab qiladi, tiklash yangi timeline yaratadi.
- Arxivlash xatosi `pg_wal/` ni to'ldirib, baza to'xtashiga olib keladi: arxivlashni monitoring qiling.
- Velero Kubernetes obyektlari va volume'larni `Backup`, `Schedule`, `Restore` CRD'lari bilan zaxiralaydi, restore default'da buzmaydi; ma'lumotlar bazalari uchun uning o'z mexanizmi ishonchliroq. CloudNativePG tiklashni yangi klasterga bootstrap qilish bilan bajaradi, `ScheduledBackup` cron'i olti maydonli.
- Real k3s'da PostgreSQL 18: dump 1000 qatorni, PITR 2000 qatorni qaytardi va `DROP TABLE` kommitidan oldin to'xtadi.
- Tiklanmagan backup farazdir: muntazam drill haqiqiy RTO'ni o'lchaydi va baza o'sishi bilan RTO maqsadi buzilayotganini oldindan ko'rsatadi.
