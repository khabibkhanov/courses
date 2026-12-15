# Dars yozish qoidalari (PostgreSQL ichidan kursi)

Bu fayl `/postgres` kursidagi har bir darsni yozish uchun yagona standart. Format Clean Code, Go, Rust va DSA kurslari bilan bir xil (`format: clean-code`): har dars bitta `.md` fayl, test va topshiriq frontmatter ichida. Tuzilma namunasi: `content/postgres/lessons/001-arxitektura.md` (frontmatter, bo'limlar va laboratoriya bloklari uchun).

## Fayl

- Yo'l: `content/postgres/lessons/NNN-slug.md` (NNN - uch xonali raqam, slug - `course.yaml`dagi bilan bir xil).
- Frontmatter sxemasi: `src/lib/content/loaders/clean-code.ts` (`n`, `slug`, `title`, `summary`, `duration`, `sources`, `quiz`, `task`). `title` `course.yaml`dagi bilan aynan bir xil. `sources` dagi id'lar `course.yaml`dagi shu dars uchun berilganlar (kerak bo'lsa `sources.yaml`dagi boshqa id ham qo'shish mumkin).
- Tekshiruv (repo ildizida, ikkalasi ham xatosiz o'tishi shart):
  - `npx tsx scripts/validate.ts postgres N M` - struktura, so'z soni, taqiqlangan tirelar, quiz formati, lug'at.
  - `npx tsx scripts/pg-check.mjs content/postgres/lessons/NNN-*.md` - har bir ` ```pg run ` blokni brauzerdagi bilan bir xil PostgreSQL 19 (PGlite) da ishga tushiradi va chiqishni keyingi ` ```text ` blok bilan solishtiradi; mashqda starter testdan yiqilishini va `task.solution` testlardan o'tishini tekshiradi. `--print` bilan har blok chiqishini ko'rsatadi: ` ```text ` blokni shu chiqishdan nusxalang, o'zingiz yozmang.
- Agent faqat o'z dars fayllarini va o'z lug'at faylini yozadi. `course.yaml`, `sources.yaml`, skriptlar va boshqa darslarga tegmaydi. git, npm install va build ishga tushirmaydi. Yangi manba kerak bo'lsa, hisobotda so'raydi (id, sarlavha, muallif, yil, kind, tekshirilgan URL).

## Til va uslub

- O'zbek tili, lotin yozuvi. Apostrof oddiy `'` (o', g', ma'no).
- Texnik terminlar inglizcha: tuple, page, buffer, snapshot, vacuum, dead tuple, bloat, checkpoint, WAL, LSN, planner, executor, cost, selectivity, lock, deadlock, replication slot. Birinchi uchraganda qisqa o'zbekcha izoh berish mumkin. SQL kalit so'zlari va funksiya, view, parametr nomlari `inline code` ichida.
- **Em-dash (—) va en-dash (–) taqiqlangan.** Faqat oddiy defis `-`. Oraliqlar ham defis bilan: "8-16 darslar". Validator tekshiradi.
- Emoji yo'q. Maqtov va bo'sh so'zlar yo'q. To'g'ridan-to'g'ri, aniq. "deylik", "taxminan", "xotiradan" so'zlari yo'q.
- O'quvchi: SQL yozadigan, backend'da PostgreSQL ishlatgan dasturchi. `SELECT`, `JOIN`, indeks yaratish, tranzaksiya nima ekanini tushuntirmang. PostgreSQL ichidagi har bir mexanizmni esa to'liq tushuntiring: nima, nega shunday loyihalangan, qanday ko'rinadi (laboratoriyada ko'rsating), qachon muammo beradi, nimani sozlash mumkin.
- Har yangi mexanizm uchun tartib: (1) real muammo yoki savol (production'da nima ko'rinadi), (2) mexanizmning o'zi va nega shunday, (3) laboratoriyada isbot (` ```pg run ` blok va natijasi), (4) chegara holatlar va narxi, (5) amaliy xulosa: nimani monitoring qilish, nimani sozlash.
- Avvalgi darslarda o'rgatilmagan tushunchaga tayanmang; kerak bo'lsa "(20-darsda batafsil)" deb havola bering va bir gap bilan izoh qo'shing. Havola raqami va mavzusi `course.yaml`ga mos bo'lsin.
- Misollar domeni: backend dasturchi duch keladigan vaziyatlar (buyurtmalar, to'lovlar, foydalanuvchilar, GPS telemetriya, log'lar, job queue, migratsiyalar). Kompaniya nomi yo'q. foo/bar yo'q. "iQuariX" so'zi taqiqlangan. Ilova kodi kerak bo'lsa Node.js (`pg`, Prisma, Kysely) oddiy ` ```ts ` blokda (ishga tushirilmaydi).

## Versiya

- Kurs PostgreSQL 19 bo'yicha. Har bir parametr, funksiya, view ustuni va xatti-harakat PostgreSQL 19 hujjati yoki manba kodi bilan tekshiriladi.
- Imkoniyat qaysi versiyada qo'shilgani muhim bo'lsa yozing ("PostgreSQL 17 dan beri"), lekin faqat release notes (`/home/user/refs/postgres/doc/src/sgml/release-*.sgml` yoki hujjatdagi aniq gap) bilan tasdiqlangan bo'lsa.
- Default qiymatlar (`shared_buffers`, `autovacuum_vacuum_scale_factor`, `random_page_cost` va h.k.) faqat `doc/src/sgml/config.sgml` yoki `src/backend/utils/misc/postgresql.conf.sample` dan olinadi.

## Aniqlik va manbalar

- Birlamchi manbalar ustun: PostgreSQL 19 hujjatlari va manba kodi.
- **Offline nusxa (avval shundan foydalaning, `grep` bilan): `/home/user/refs/postgres/`** - PostgreSQL `REL_19_STABLE` repozitoriysi:
  - `doc/src/sgml/*.sgml` - rasmiy hujjatning manbasi. Sahifa nomi `id="..."` atributidan: `id="storage-page-layout"` -> `https://www.postgresql.org/docs/19/storage-page-layout.html`. `config.sgml` - barcha parametrlar va default'lar; `ref/*.sgml` - SQL buyruqlar; `release-19.sgml` (yoki `release.sgml` ichida) - o'zgarishlar.
  - `src/backend/access/nbtree/README`, `src/backend/access/heap/README.HOT`, `README.tuplock`, `src/backend/access/transam/README`, `src/backend/storage/lmgr/README`, `README-SSI`, `src/backend/storage/buffer/README`, `src/backend/optimizer/README`, `src/backend/executor/README` - mexanizmlarning mualliflar yozgan tavsifi.
  - `src/include/storage/bufpage.h`, `src/include/access/htup_details.h`, `src/backend/utils/misc/postgresql.conf.sample`, `src/backend/access/heap/heapam_visibility.c` va boshqa kod - tuzilma va konstantalar uchun.
- Kitoblar (Rogov "PostgreSQL 14 Internals", Suzuki "The Internals of PostgreSQL", Winand "Use The Index, Luke") offline yo'q. Ulardan faqat o'zingiz hujjat yoki kod bilan tekshira oladigan narsani oling; `note`da bob nomini faqat aniq bilsangiz yozing. Rogov kitobi PostgreSQL 14 bo'yicha: undagi har bir fakt 19 da o'zgarmaganini hujjat yoki kod bilan tekshiring.
- Offline bo'lmagan sahifa uchun Kernel cloud brauzeri (`mcp__Kernel__*`), WebFetch emas. Sessiya nomi `pg-lesson-<raqamlar>`, tugagach o'chiring. Kerak bo'lmasa ochmang.
- Raqamlar (ms, MB, TPS) faqat o'zingiz laboratoriyada o'lchagan yoki hujjatda yozilgan bo'lsa. PGlite (WASM, bitta jarayon) da o'lchangan vaqtni real server tezligi sifatida taqdim etmang. Buffer soni, sahifa soni, qator soni, cost kabi deterministik qiymatlar laboratoriyadan olinadi.
- Mualliflik huquqi: manbadan uzun iqtibos yo'q. Bitta manbadan ko'pi bilan bitta, 15 so'zdan qisqa iqtibos. README va hujjat matnini ko'chirmang: o'z so'zingiz bilan tushuntiring.

## Tuzilma (majburiy `##` bo'limlar, shu tartibda)

1. `## Muammo` - production'da ko'rinadigan aniq vaziyat yoki savol: nima sekinlashdi, nima o'sdi, qaysi xato chiqdi. Mexanizmni bilmasdan nega hal qilib bo'lmasligi.
2. `## Asosiy g'oya` - mexanizmning o'zi, nega shunday loyihalangan. Kerak bo'lsa `###` kichik bo'limlar.
3. `## Chuqurroq: ...` - ichki tafsilotlar (struktura maydonlari, algoritm qadamlari, konstantalar), chegara holatlar, versiyalar orasidagi farqlar, parametrlar.
4. `## Misol: ...` - laboratoriya: ` ```pg run ` bloklar va ularning natijasi, har natija bo'yicha izoh (qaysi ustun nimani ko'rsatadi, nega shu qiymat). Shu bo'lim ichida (yoki undan keyin `### Mashq: ...`) bitta mashq: ` ```pg run ` starter + ` ```pg test ` testlar.
5. `## Qachon qo'llamaslik kerak` - mexanizm yoki sozlama zarar qiladigan holatlar, noto'g'ri tasavvurlar, trade-off'lar, alternativalar. Halol va aniq. (Ba'zi mavzularda sarlavha shu bo'lib qoladi, mazmuni "qachon bu sozlamani o'zgartirmaslik kerak" yoki "keng tarqalgan noto'g'ri qarorlar" bo'lishi mumkin.)
6. `## Production'da` (tavsiya etiladi) - nimani monitoring qilish (qaysi view, qaysi ustun), qaysi signal muammo belgisi, nimani sozlash.
7. `## Xulosa` - 4-6 ta qisqa band.

- Matn hajmi: kamida 1100 so'z (kod bloklarisiz), maqsad 1500-2200. Og'ir mavzularda (MVCC visibility, SSI, B-tree, planner statistikasi, WAL va recovery) ko'proq.
- Mermaid diagramma (` ```mermaid `) jarayonlar, sahifa tuzilishi, holat o'tishlari, replikatsiya oqimini ko'rsatishda. Oddiy sintaksis: `graph TD`, `flowchart LR`, `sequenceDiagram`. Tugun matnida qavs yoki maxsus belgi bo'lsa qo'shtirnoqqa oling: `A["pg_xact (CLOG)"]`.
- Jadval: ikki sessiyali vaziyatlar (vaqt bo'yicha "Sessiya A / Sessiya B" ustunlari), parametrlar va ularning ma'nosi, taqqoslashlar.

## Laboratoriya (` ```pg run `)

Brauzerda haqiqiy PostgreSQL 19 ishlaydi (PGlite 0.6.3, WASM). Runner: `src/components/playground/runners.ts` (`PG_WORKER`), tekshiruv: `scripts/pg-check.mjs`.

- Har ishga tushirishda **yangi, bo'sh baza** (template ma'lumotsiz): blok o'zi kerakli jadvallarni yaratadi va to'ldiradi (`generate_series`). Bloklar bir-biriga bog'liq emas: har blok to'liq.
- Buyruqlar **psql kabi bittadan** yuboriladi: har biri o'z tranzaksiyasida (autocommit), `BEGIN ... COMMIT` qo'lda yoziladi. Xatodan keyin keyingi buyruqlar bajarilaveradi; xato chiqish ichida `ERROR: ...` bo'lib ko'rinadi. Xato atayin ko'rsatilsa, keyingi ` ```text ` blokda u bo'lishi shart (aks holda pg-check yiqiladi).
- **Bitta sessiya.** Ikki parallel sessiya (lock kutish, izolyatsiya anomaliyalari, deadlock) laboratoriyada ko'rsatilmaydi: buni vaqt bo'yicha jadval (Sessiya A / Sessiya B) va oddiy ` ```sql ` bloklar bilan yozing. Bitta sessiyada ko'rsatsa bo'ladiganini esa ko'rsating: `pg_current_xact_id()`, `pg_current_snapshot()`, `xmin`/`xmax`, savepoint, `pg_locks` (o'z qulflari), `FOR UPDATE` dan keyin tuple'dagi `xmax`.
- Natija: jadval yoki `EXPLAIN` matni. psql meta-buyruqlari (`\d`, `\timing`, `\gset`) ishlamaydi: o'rniga katalog so'rovlari (`pg_class`, `pg_attribute`, `pg_indexes`) ishlating.
- Extension'lar: kodda nomi uchrasa yuklanadi, lekin `CREATE EXTENSION nom;` baribir yozilishi shart. Mavjudlari: `pageinspect`, `pg_walinspect`, `pg_visibility`, `pg_buffercache`, `pg_freespacemap`, `amcheck`, `pg_trgm`, `btree_gin`, `btree_gist`, `bloom`, `hstore`, `citext`, `pgcrypto`, `"uuid-ossp"`, `tablefunc`, `ltree`, `cube`, `earthdistance`, `pg_surgery`, `tsm_system_rows`. **Yo'q:** `pgstattuple`, `pg_stat_statements` (preload kerak), `auto_explain` (preload kerak), `postgres_fdw`, `pg_prewarm`, Citus. Ular uchun oddiy ` ```sql ` blok va real serverdagi natija emas, hujjatdagi ustunlar tavsifi bilan tushuntiring.
- PGlite cheklovlari: bitta backend jarayon (parallel worker'lar, autovacuum launcher, walsender, replikatsiya yo'q), `shared_buffers` 128MB, `max_connections` 100, `wal_level` replica. `EXPLAIN` da `Workers Planned` bo'lishi mumkin, lekin parallel bajarilmaydi. Statistikalar (`pg_stat_user_tables` hisoblagichlari) kechikib yangilanishi mumkin: ular natijasiga tayanadigan mashq yozmang. Autovacuum yo'q: `VACUUM`/`ANALYZE` ni qo'lda chaqiring. `checkpoint`, `vacuum`, `analyze`, `cluster`, `reindex`, `create index concurrently` ishlaydi.
- Determinizm: bir xil blok har safar bir xil natija beradi (xid'lar, ctid, sahifa raqamlari, cost, buffer soni). Vaqt (`actual time`, `Planning Time`, `Execution Time`) pg-check'da niqoblanadi. `now()`, `random()`, `pg_current_wal_lsn()` kabi o'zgaruvchan qiymatlarni chiqishga qo'ymang (tasodif kerak bo'lsa `setseed(0.5)` bilan). Har natijaga keyingi ` ```text ` blok qo'ying (pg-check `--print` dan nusxa), faqat juda uzun chiqishli blokdan keyin qo'ymaslik mumkin.
- Hajm: blok 5 soniyadan tez ishlasin (brauzer chegarasi 20 s). 100 000 qatordan ortiq ma'lumot yaratmang.
- ` ```text ` formati (pg-check chiqaradi): psql uslubidagi jadval va `(N rows)`, `EXPLAIN` matni, `NOTICE: ...`, `ERROR: ...`. Natijalar orasida bo'sh qator.
- Har darsda kamida ikkita ` ```pg run ` blok (bittasi mashq starteri bo'lishi mumkin). Faqat illyustratsiya uchun (ishga tushirilmaydigan) SQL, psql chiqishi yoki konfiguratsiya: oddiy ` ```sql `, ` ```text `, ` ```ini ` blok.

### Mashq

- Har darsda bitta mashq (`## Misol` ichida yoki undan keyin `### Mashq: ...`):
  - ` ```pg run ` - starter: masala uchun tayyorlangan jadval va ma'lumot (`CREATE TABLE`, `INSERT ... generate_series`) va o'quvchi to'ldiradigan qism (noto'g'ri yoki tugallanmagan so'rov, indeks, sozlama). Starter xatosiz ishlashi, lekin kamida bitta testdan yiqilishi shart.
  - darhol keyin ` ```pg test ` - testlar: o'quvchi kodi bajarilgandan keyin **o'sha bazada** ishlaydigan `SELECT` lar, har biri `test` (matn) va `ok` (boolean) ustunli qatorlar qaytaradi:

    ```sql
    select 'email bo''yicha indeks bor' as test,
           exists (select 1 from pg_indexes where tablename = 'users' and indexdef like '%(email)%') as ok;
    select 'reja Index Scan ishlatadi' as test,
           (select count(*) from pg_class where relname = 'users_email_idx') = 1 as ok;
    ```

    4-6 ta test, o'zbekcha aniq nom bilan. Test o'quvchi natijasini katalogdan (`pg_indexes`, `pg_class`, `pg_stats`, `pg_settings`), o'quvchi yaratgan view/jadvaldan yoki o'quvchi yozgan funksiyani chaqirib tekshiradi. Reja tekshiruvi kerak bo'lsa: o'quvchi `explain_plan` kabi funksiya yozmaydi; testda `DO` blok yoki `EXPLAIN (FORMAT JSON)` ni `plpgsql` funksiya ichida bajarib natijani tekshiring.
  - Mashq natijasi "javob" bo'lishi kerak bo'lsa, o'quvchidan `create view answer as select ...` yoki `create table answer as ...` so'rang va testda `answer` ni tekshiring.
- `task` (frontmatter) - shu mashqning o'zi: `lang: sql`, `starter` - body'dagi mashq starter'i bilan aynan bir xil, `solution` - to'liq to'g'ri yechim (pg-check uni mashq testlari bilan tekshiradi; starter'dagi tayyorlov qismini ham o'z ichiga oladi), `solutionNotes` - markdown ro'yxat: g'oya, nega ishlaydi, nozik joylar. `checklist` - 3-6 ta band. `prompt` - masala sharti, nimani yaratish yoki o'zgartirish, natija qanday tekshiriladi.

## Mashqlar (quiz)

- `quiz`: 5-7 savol. Yodlash emas, tushunish: "bu natijada xmax nega 0 emas", "qaysi so'rov HOT update bo'ladi", "bu reja nega Seq Scan tanladi", "ikki sessiya shu tartibda ishlasa nima bo'ladi", "qaysi parametrni o'zgartirish kerak". Noto'g'ri variantlar ishonarli bo'lsin (keng tarqalgan noto'g'ri tasavvurlar). `answer` - 0 dan boshlanadigan indeks. **To'g'ri javob o'rnini aralashtiring** (0, 1, 2, 3 hammasi uchrasin, bitta darsda bir xil indeks ikki martadan ko'p takrorlanmasin). `explain` nega to'g'ri va nega boshqalari noto'g'ri ekanini aytadi.

## YAML ehtiyotkorligi

- `: ` yoki `#` bor, yoki `"`/`'`/`[`/`{`/`-`/`&`/`*`/`!`/`>`/`|`/`%`/`@`/`` ` `` bilan boshlanadigan qiymatlarni qo'shtirnoqqa oling. Kod va ko'p qatorli matn uchun `|` block scalar, bir xil chekinish bilan.
- Qo'shtirnoq ichida `"` bo'lsa `\"` qiling. SQL ichidagi `''` (ekranlangan apostrof) `|` block scalar ichida o'zgarishsiz qoladi.
- Frontmatter ichida tab yo'q, 2 yoki 4 bo'shliq chekinish (izchil).

## Atamalar lug'ati

Dars yangi texnik atamani tushuntirsa, uni lug'at fayliga qo'shing (fayl nomi topshiriqda beriladi, masalan `content/glossary/postgres-m03.yaml`):

```yaml
- term: snapshot
  aliases: [snapshot'lar]
  uz: "Tranzaksiya yoki so'rov boshida olinadigan holat: qaysi tranzaksiyalar commit bo'lgan va qaysilari hali ishlayotgani. Tuple'ning ko'rinishi shu snapshot bo'yicha hal qilinadi."
  course: postgres
  lesson: 19
```

- `term` va `aliases` - darslar matnida (prose'da, frontmatter va kodda emas) aynan shu ko'rinishda uchraydigan shakllar, o'zbekcha qo'shimchalar bilan ham topiladi. Atama o'z darsida (`lesson`) matnda albatta uchrashi kerak (validator tekshiradi).
- `uz` - 1-2 gap, oddiy matn. `lesson` - atama batafsil tushuntirilgan dars.
- Juda keng so'zlarni (table, query, data) qo'shmang. Takror taqiqlangan: avval `grep -ri "term: <atama>" content/glossary/postgres-*` bilan tekshiring.

## Hisobot (agent oxirida, qisqa)

- Yozilgan fayllar va har birining so'z soni.
- Har dars uchun `validate.ts` va `pg-check.mjs` natijasi.
- Ishonchsiz yoki tekshirib bo'lmagan faktlar.
- Qo'shilishi so'ralgan yangi manbalar (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
