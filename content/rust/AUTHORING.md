# Dars yozish qoidalari (Rust kursi)

Bu fayl Rust kursidagi har bir darsni yozish uchun yagona standart. Format Clean Code va Go kurslari bilan bir xil (`format: clean-code`): har dars bitta `.md` fayl, test va topshiriq frontmatter ichida. Format namunasi: `content/go/lessons/001-go-falsafa-va-versiyalar.md` (tuzilma va frontmatter uchun; mazmun Rust'ga moslanadi).

## Fayl

- Yo'l: `content/rust/lessons/NNN-slug.md` (NNN - uch xonali raqam, slug - `course.yaml`dagi bilan bir xil).
- Frontmatter sxemasi: `src/lib/content/loaders/clean-code.ts` (`n`, `slug`, `title`, `summary`, `duration`, `sources`, `quiz`, `task`). `title` `course.yaml`dagi bilan aynan bir xil bo'lsin.
- Tekshiruv: `npx tsx scripts/validate.ts rust N M` (repo ildizida, N-M dars oralig'i). Xatosiz o'tishi shart.
- Agent faqat o'z dars fayllarini va o'z modulining lug'at faylini yozadi. `course.yaml`, `sources.yaml`, validator va boshqa darslarga tegmaydi. git, npm install va build ishga tushirmaydi. Yangi manba kerak bo'lsa, hisobotda so'raydi (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
- Lug'at atamalari: `content/glossary/rust-mNN.yaml` (NN - modul raqami, masalan `rust-m01.yaml`), `course: rust`.

## Til va uslub

- O'zbek tili, lotin yozuvi. Apostrof oddiy `'` (o', g', ma'no).
- Texnik terminlar inglizcha: ownership, borrow checker, lifetime, trait object, future, executor. Birinchi uchraganda qisqa o'zbekcha izoh berish mumkin.
- **Em-dash va en-dash taqiqlangan.** Faqat oddiy defis `-`. Validator buni tekshiradi.
- Emoji yo'q. Maqtov va bo'sh so'zlar yo'q. To'g'ridan-to'g'ri, aniq. "deylik", "taxminan", "xotiradan" yo'q.
- O'quvchi: boshqa tilda (Node.js/TypeScript, Go yoki Python) tajribali dasturchi, Rust'ni noldan o'rganmoqda. Dasturlash asoslarini (o'zgaruvchi nima, sikl nima) tushuntirmang, lekin Rust'ga xos har bir g'oyani (ownership, borrow, lifetime, trait, pattern) to'liq, bosqichma-bosqich, "nega shunday" bilan tushuntiring. Avvalgi darslarda o'rgatilmagan tushunchaga tayanmang; kerak bo'lsa "(42-darsda batafsil)" deb havola bering va qisqa izoh qo'shing.
- Maqsad o'rgatish: har bir yangi tushuncha avval oddiy misol, keyin compiler xatosi (haqiqiy `rustc` chiqishi bilan, qisqartirib), keyin to'g'ri yechim. Borrow checker xatolarini o'qishni o'rgating.
- Taqqoslash foydali joyda: TypeScript/Node.js (GC, Promise, exception), Go (goroutine, interface, error qiymati), C/C++ (manual xotira, UB). Bitta-ikki gap, asosiy matnni bosib ketmasin.
- Misollar domeni: telemetriya (GPS nuqtalari, yoqilg'i datchiklari), buyurtmalar, to'lovlar, foydalanuvchilar. Kompaniya nomi yo'q (neytral "avtopark monitoring platformasi" o'quv misoli). Foo/bar yo'q. "iQuariX" so'zi taqiqlangan.

## Versiyalar

- Joriy stable: **Rust 1.100.1** (2026-11-25), edition **2024**. Lokal toolchain ham, Rust Playground ham shu versiyada.
- Versiya va sana da'volari (qaysi Rust versiyasida nima barqarorlashgan) `rust-releases` (lokal nusxa: `$(rustc --print sysroot)/share/doc/rust/html/releases.md`) yoki rasmiy blog'dan tekshiriladi va matnda versiya aniq yoziladi ("Rust 1.80 dan", "edition 2024 da").
- Crate versiyalari (2026-12-09): tokio 1.54, axum 0.8.9, sqlx 0.9.1, serde 1.0.230, serde_json 1.0.157, thiserror 2.0.21, anyhow 1.0.105, tower 0.5.3, tower-http 0.7.1, tracing 0.1.44, tracing-subscriber 0.3.23, reqwest 0.13.5, redis 1.8.4, argon2 0.6.0, rayon 1.12.0, criterion 0.8.2. `Cargo.toml` misollarida shu versiyalar.

## Aniqlik va manbalar

- Birlamchi manbalar ustun: The Rust Book, Reference, Rustonomicon, std hujjatlari, Cargo Book, release notes, crate hujjatlari. Dars faqat `sources.yaml`dagi id'larga tayanadi.
- **Offline manbalar (avval shulardan foydalaning):**
  - `$(rustc --print sysroot)/share/doc/rust/html/` - book, reference, nomicon, std, core, alloc, cargo, edition-guide, rust-by-example, rustc, rustdoc, clippy, releases.md (HTML, `grep`/`sed` bilan o'qing).
  - `$(rustc --print sysroot)/lib/rustlib/src/rust/library/` - std manba kodi (doc comment'lar bilan).
  - `/home/user/refs/`: async-book, api-guidelines, perf-book, tlborm, tokio (manba va doc comment'lar), website (tokio.rs tutorial: `content/tokio/tutorial/`), axum, sqlx.
  - `~/.cargo/registry/src/*/` - yuklangan crate'lar manbasi (serde, thiserror, anyhow, tower, tracing, reqwest, redis, argon2, criterion va h.k.).
- Offline bo'lmagan sahifa uchun (masalan, Rust Atomics and Locks, OWASP): Kernel cloud brauzeri (`mcp__Kernel__*`), WebFetch emas. Sessiya nomi `rust-lesson-<dars raqamlari>`, tugagach o'chiring. Bir vaqtda sessiyalar soni cheklangan: kerak bo'lmasa ochmang.
- Manbaga fikr nisbat berilsa, u haqiqatan o'sha manbada bo'lishi shart. Aniq bo'lim nomini bilmasangiz yozmang (`note`da umumiyroq yozing).
- Tekshirib bo'lmagan narsa matnga kirmaydi yoki ochiq belgilanadi. Raqamlar (ns, bayt, foiz) faqat o'zingiz o'lchagan yoki manbada aniq yozilgan bo'lsa; o'lchaganda sharoitni yozing (Rust versiyasi, `--release`, mashina).
- Mualliflik huquqi: manbalardan uzun iqtibos yo'q. Bitta manbadan ko'pi bilan bitta, 15 so'zdan qisqa iqtibos. Qolgani o'z so'zlaringiz bilan. The Rust Book misollarini ko'chirmang, o'z domeningizdagi misol yozing.

## Tuzilma (majburiy `##` bo'limlar, shu tartibda)

1. `## Muammo` - bu mavzu qaysi real muammoni hal qiladi yoki uni bilmaslik qaysi xatoga olib keladi.
2. `## Asosiy g'oya` - qoida yoki mexanizmning o'zi, manbalarga tayangan holda. Kerak bo'lsa `###` kichik bo'limlar.
3. `## Chuqurroq: ...` - ichki mexanika, nozik holatlar, compiler xatolari va ularni o'qish.
4. `## Misol: ...` - ishlaydigan Rust kodi va natijasi. Har bir qaror nega shunday ekanini tushuntiring.
5. `## Qachon qo'llamaslik kerak` - qoida/vosita zarar qiladigan holatlar, trade-off'lar. Halol va aniq.
6. `## Boshqa tillar bilan: ...` (tavsiya etiladi) - TypeScript/Go/C bilan qisqa taqqoslash yoki servisda aniq qo'llanilishi.
7. `## Xulosa` - 4-6 ta qisqa band.

- Matn hajmi: kamida 1100 so'z (kod bloklarisiz), maqsad 1500-2200. Ownership, lifetime, async, unsafe kabi og'ir mavzularda ko'proq.
- Kamida bitta ` ```rust ` blok. Boshqa darslarga havola: "(23-dars)" ko'rinishida, faqat `course.yaml`dagi raqam va mavzuga mos.
- Mermaid diagramma (` ```mermaid `) xotira joylashuvi, holat mashinasi yoki oqimni ko'rsatishda foydali bo'lsa ishlating.

## Kod: kompilyatsiya va tekshiruv

- Har bir ` ```rust ` blok kompilyatsiya qilib tekshiriladi:
  - Faqat std: `rustc --edition 2024 fayl.rs -o /tmp/... && /tmp/...` (yoki `--test`).
  - Crate kerak bo'lsa: umumiy loyiha `/home/user/rustcheck` (Cargo.toml'da tokio, serde, serde_json, anyhow, thiserror, rayon, futures, axum, tower, tower-http, tracing, tracing-subscriber, sqlx, reqwest, redis, argon2, itertools, regex, tokio-stream, criterion bor, oldindan build qilingan). Kodni `src/bin/rNNN_<qisqa>.rs` (NNN - dars raqami) faylga qo'ying va `cargo run -q --bin rNNN_<qisqa>` / `cargo build`. **`Cargo.toml`ni o'zgartirmang**, `cargo update` qilmang. Boshqa agentlar ham shu papkada ishlaydi: faqat o'z `rNNN_*` fayllaringizga tegasiz; `Blocking waiting for file lock` normal, kuting.
  - PostgreSQL 16 (`postgres://postgres:postgres@localhost:5432/postgres`, kerak bo'lsa `PGPASSWORD=postgres createdb -h localhost -U postgres rNNN`) va Redis (`localhost:6379`) lokal ishlaydi.
- Kompilyatsiya xatosini ko'rsatadigan blok (o'quvchiga borrow checker xatosini o'rgatish uchun) oddiy ` ```rust ` blok bo'ladi (qo'shimcha teg yo'q), matnda "bu kod kompilyatsiya bo'lmaydi" deb aniq yoziladi va undan keyin haqiqiy `rustc` xatosi ` ```text ` blokida (qisqartirilgan, lekin xato kodi `E0499` va asosiy qatorlar o'zgartirilmagan) beriladi. Bunday blok hech qachon `run` bo'lmaydi.
- **Run bloklari:** kod rasmiy Rust Playground'da (play.rust-lang.org, `/api/rust-run` orqali: stable 1.100.1, edition 2024, debug rejim) ishga tushadi. ` ```rust run ` bilan faqat quyidagi shartlarga mos blok belgilanadi:
  - `fn main` bor to'liq dastur, lokal kompilyatsiya qilingan va xatosiz tugagan (yoki darsda ataylab panic ko'rsatilsa, bu matnda yozilgan);
  - faqat std yoki Playground'da mavjud crate'lar: tokio, serde, serde_json, anyhow, thiserror, rayon, futures, regex, itertools (axum, sqlx, reqwest, redis Playground'da **yo'q** - ular run bloki bo'lmaydi);
  - tarmoq, fayl tizimi, stdin, argument, haqiqiy soat qiymatiga bog'liq chiqish va 10 soniyadan uzun ish yo'q;
  - natija har safar bir xil (HashMap iteratsiya tartibi, thread interleaving'ga bog'liq chiqish bo'lsa - tartiblang yoki matnda "tartib har safar farq qilishi mumkin" deb yozing).
  - Natijani kod blokidan keyin oddiy ` ```text ` blokida bering (lokal ishga tushirishdagi haqiqiy chiqish).
- Har darsda kamida bitta ` ```rust run ` blok bo'lsin (backend modulida crate cheklovi tufayli imkon bo'lmasa, mexanizmni std yoki tokio bilan ko'rsating).
- Kod `rustfmt`dan o'tgan (`rustfmt --edition 2024 --check`) va iloji boricha `clippy` ogohlantirishisiz bo'lsin. Dars maqsadida ataylab qoldirilgan ogohlantirish bo'lsa, matnda aytiladi.
- `unsafe` kod bo'lsa, har bir `unsafe` blok oldida `// SAFETY:` izohi. Darsda UB ko'rsatilsa, u Miri yoki aniq manba bilan asoslanadi va run bloki bo'lmaydi.

## Mashqlar

- `quiz`: 5-6 savol. Faktni yodlash emas, tushunishni tekshirsin (vaziyat, kod parchasi, "bu kod kompilyatsiya bo'ladimi va nega", "nima chiqaradi"). Noto'g'ri variantlar ishonarli bo'lsin. `answer` - 0 dan boshlanadigan indeks. **To'g'ri javob o'rnini aralashtiring** (0, 1, 2, 3 hammasi uchrasin). `explain` nega to'g'ri va nega boshqalari noto'g'ri ekanini aytadi.
- `task`: amaliy topshiriq. `lang: rust`. `starter` - muammoli, lekin kompilyatsiya bo'ladigan kod (15-60 qator; topshiriq "kompilyatsiya xatosini tuzating" bo'lsa, bu `prompt`da aniq aytiladi). `solution` - to'liq yechim. `solutionNotes` - markdown ro'yxat, nima va nega. `checklist` - 3-6 ta tekshiriladigan band. Yechim kompilyatsiya qilinadi va shartni bajarishi `cargo test` yoki `rustc --test` (yoki ishga tushirish) bilan tasdiqlanadi.

## YAML ehtiyotkorligi

- `: ` yoki `#` bor, yoki `"`/`'`/`[`/`{`/`-`/`&`/`*` bilan boshlanadigan qiymatlarni qo'shtirnoqqa oling. Rust kodida `'a`, `&str`, `#[derive]` ko'p: frontmatter'da kod va ko'p qatorli matn uchun `|` block scalar, bir xil chekinish bilan.
- Qo'shtirnoq ichida `"` bo'lsa `\"` qiling.
- Frontmatter ichida tab yo'q (YAML tab'ni taqiqlaydi), 4 bo'shliq chekinish.

## Atamalar lug'ati

Dars yangi texnik atamani tushuntirsa, uni `content/glossary/rust-mNN.yaml`ga qo'shing:

```yaml
- term: borrow checker
  aliases: []
  uz: "Compiler'ning reference'lar qoidalarini (bir vaqtda bitta &mut yoki ko'p & va ular egasidan uzoq yashamasligi) tekshiradigan qismi."
  course: rust
  lesson: 12
```

- `term` va `aliases` - darslar matnida aynan shu ko'rinishda uchraydigan shakllar. Katta harfli qisqartmalar faqat katta harf bilan topiladi.
- `uz` - 1-2 gap, oddiy matn. `lesson` - atama batafsil tushuntirilgan dars.
- Umumiy so'zlarni (data, server, test, crate kabi juda keng) qo'shmang. Takror yo'q: boshqa `content/glossary/*.yaml` fayllardagi atamalarni `grep` bilan tekshiring (masalan, `data race`, `heap`, `stack` go yoki cs50'da bo'lishi mumkin - unda qo'shmang).

## Hisobot (agent oxirida, qisqa)

- Yozilgan fayllar ro'yxati va har birining so'z soni.
- Run bloklari soni va ular lokal ishga tushirilganmi.
- Kompilyatsiya qilinmagan kod (sabab bilan).
- Ishonchsiz yoki tekshirib bo'lmagan faktlar.
- Qo'shilishi so'ralgan yangi manbalar (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
- Validator natijasi.
