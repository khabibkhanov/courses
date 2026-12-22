---
n: 90
slug: capstone
title: "Yakuniy loyiha: telemetriya qabul qilish servisi"
summary: "Kursni yopuvchi loyiha: GPS va yoqilg'i datchiklaridan kelgan o'lchovlarni qabul qilib, PostgreSQL'ga yozadigan axum + sqlx + tokio + tracing servisi. Arxitektura, asosiy kod (kompilyatsiya qilingan va tekshirilgan), bosqichma-bosqich reja va baholash mezonlari."
duration: 90
sources:
  - id: axum
    note: "Router, extractor'lar (State, Path, Json), middleware::from_fn_with_state, route_layer, axum::serve va with_graceful_shutdown; 0.8 yo'l sintaksisi /{id}. Kod axum 0.8.9 bilan kompilyatsiya qilingan"
  - id: sqlx
    note: "PgPoolOptions, query va query_as, FromRow, bind bilan massiv parametrlar (UNNEST), pool.close(). Kod sqlx 0.9.1 bilan kompilyatsiya qilingan va PostgreSQL 16 bilan ishga tushirilgan"
  - id: tokio-docs
    note: "mpsc::Sender::try_reserve_many va Receiver::recv_many, tokio::select!, time::interval va MissedTickBehavior, signal::unix::signal, JoinHandle. Kod tokio 1.54.1 bilan kompilyatsiya qilingan"
quiz:
  - q: "`POST /v1/readings` 500 ta o'lchovli batch oladi. Navbatga ularni `for r in batch { tx.try_send(r) }` bilan bittalab solish o'rniga `try_reserve_many(500)` ishlatilgan. Asosiy sabab nima?"
    options:
      - "`try_send` sinxron bo'lgani uchun 500 marta chaqirilsa, runtime thread'i bloklanadi"
      - "Butun batch uchun joy oldindan band bo'ladi: yo hammasi qabul qilinadi, yo hech biri"
      - "`try_reserve_many` navbat to'lganda sig'imni vaqtincha 500 taga oshirib, joy ochib beradi"
      - "`Reading` `Copy` emas, `try_send` esa sikl ichida faqat `Copy` qiymatlarni qabul qiladi"
    answer: 1
    explain: "Backpressure faqat aniq bo'lsa foydali: klient 503 olsa, butun batch'ni qayta yuboradi. Qisman qabul qilish 'qaysi 237 tasi o'tdi?' degan savolni tug'diradi. Kodimiz permit'larni avval oladi, keyin `permit.send(r)` bilan yuboradi: bu bosqichda to'lish xavfi yo'q. Baribir ikkilangan yozuvlardan himoya uchun bazada `ON CONFLICT DO NOTHING` bor (52-dars: channel va backpressure)."
  - q: "Navbat to'lganda servis 503 va `Retry-After: 1` qaytaradi. Navbatni cheksiz (`unbounded`) qilib, hamma so'rovga 202 berish nima uchun yomon?"
    options:
      - "`unbounded` kanalni axum handler'ida ishlatib bo'lmaydi, chunki u async emas"
      - "202 javobi yozuv bazaga tushganini bildiradi, navbat bilan uni qaytarib bo'lmaydi"
      - "Baza sekinlashsa, navbat cheksiz o'sib, servis OOM bilan o'ladi va ma'lumotlar yo'qoladi"
      - "`unbounded` kanal har yozuvda lock oladi, shuning uchun yuk ostida sekinlashib qoladi"
    answer: 2
    explain: "Navbatning chegarasi yuk ostida servisning xatti-harakatini belgilaydi: chegarasiz variantda xotira tugaguncha 'hammasi yaxshi' ko'rinadi, keyin hamma narsa yo'qoladi (jumladan navbatdagi, 202 olgan o'lchovlar). 503 + Retry-After klientga sekinlashishni aytadi. Bu 52- va 66-darslardagi backpressure g'oyasining servis darajasidagi ko'rinishi."
  - q: "Jadvalda `PRIMARY KEY (device_id, ts_ms)` va yozishda `ON CONFLICT (device_id, ts_ms) DO NOTHING` bor. Bu nimaga kerak?"
    options:
      - "Faqat indeks yaratib yozishni tezlashtiradi, dublikatlarga hech qanday aloqasi yo'q"
      - "Qayta yuborilgan batch o'lchovlarni ikki marta yozmaydi: yozish idempotent bo'lib qoladi"
      - "Takror kelgan o'lchovda eski qator yangi qiymatlar bilan almashtirilishini ta'minlaydi"
      - "Jadvalda ro'yxatdan o'tmagan `device_id` li o'lchovlarni bazaning o'zi rad etadi"
    answer: 1
    explain: "Qayta yuborish (retry) at-least-once yetkazish degani: dublikat muqarrar. Tabiiy kalit (qurilma + vaqt tamg'asi) va DO NOTHING yozishni idempotent qiladi. Almashtirish (`DO UPDATE`) boshqa semantika, bu yerda kerak emas. `device_id` ni rad etish esa `validate()` ishi."
  - q: "`main`da `axum::serve(...).with_graceful_shutdown(...).await?` dan keyin `writer.await?` va `pool.close().await` chaqiriladi. `writer.await` olib tashlansa nima bo'lishi mumkin?"
    options:
      - "Hech narsa: runtime `main` dan chiqishda barcha task'lar tugashini o'zi kutadi"
      - "`pool.close()` writer task'ini kutgani uchun navbat baribir to'liq yozib bo'lingach yopiladi"
      - "`serve` tugamay qoladi: writer kutilmasa, `Sender` drop bo'lmaydi va servis osiladi"
      - "Proses chiqib ketib, navbatdagi 202 olgan, hali yozilmagan o'lchovlar yo'qolishi mumkin"
    answer: 3
    explain: "Tokio task'i `main` qaytishi bilan runtime bilan birga o'ladi. `serve` tugagach router (va undagi `Sender`) drop bo'ladi, writer navbat bo'shaguncha o'qib `recv_many` 0 qaytaradi va oxirgi flush'ni qilib chiqadi. `writer.await` shu tugashni kutadi. 89-darsdagi shutdown ketma-ketligi aynan shu."
  - q: "Writer `select!` ichida `recv_many` va `tick.tick()` ni birga kutadi. Interval (`tick`) tarmog'i olib tashlansa, qanday muammo paydo bo'ladi?"
    options:
      - "Buffer `batch_size` ga yetguncha kutadi: kam trafikda yozuv kechikadi"
      - "`recv_many` bo'sh navbatda darhol qaytib, writer CPU'ni 100% band qiladi"
      - "Writer o'qishni to'xtatadi: `tick` bo'lmasa `select!` `recv_many` ni poll qilmaydi"
      - "Sezilarli o'zgarish yo'q: `recv_many` o'zi 200 ms dan keyin qaytadi"
    answer: 0
    explain: "Batch ikki shart bilan yopiladi: hajm yoki yosh. Faqat hajm bo'lsa, 499 ta element 500-chisi kelguncha kutadi. Interval 'yosh' shartini ta'minlaydi (200 ms). Topshiriqdagi `Batcher` aynan shu mantiqning sof (vaqtni argument qilib oluvchi) ko'rinishi. `recv_many` cancel-safe, shuning uchun `select!` da tick g'olib chiqsa ham o'lchov yo'qolmaydi (62-dars)."
  - q: "Auth middleware `route_layer` bilan faqat `/v1/...` yo'llariga ulangan, `/healthz` va `/metrics` ochiq. Middleware `Json` extractor'dan oldin ishlaydi. Bu tartib nima uchun muhim?"
    options:
      - "`Json` extractor'i auth middleware'dan oldin turgan kodda umuman kompilyatsiya bo'lmaydi"
      - "Kalitsiz klient serverni katta JSON'ni o'qib, parse qilishga majburlay olmaydi"
      - "Auth JSON ichidagi `device_id` ni tekshiradi, shuning uchun u parse'dan oldin turadi"
      - "Tartibning xavfsizlikka aloqasi yo'q: axum body'ni baribir middleware'dan oldin o'qiydi"
    answer: 1
    explain: "Handler'ning extractor'lari middleware'dan keyin ishlaydi (78-dars). Shuning uchun begona klient so'rovning tanasini parse qildira olmaydi. Orkestrator probe'lari esa API kalitini bilmaydi, shuning uchun ular himoyalangan guruhdan tashqarida. `ct_eq` esa kalitni solishtirishda vaqt farqidan sirni chiqarmaslikka urinish: bu yerda qo'lda yozilgan va ishonchli kutubxona o'rnini bosmaydi."
task:
  title: "Writer'ning yadrosi: kattalik yoki yosh bo'yicha batch qiluvchi Batcher"
  prompt: |
    Servisdagi writer ikki shartdan biri bajarilsa buferni bazaga yozadi: bufer `batch_size`ga yetdi yoki eng eski element `flush_every`dan ko'proq kutdi. Shu mantiqni tokio va soatdan ajratib, sof tur sifatida yozing: vaqt `now_ms` argumenti bilan keladi, shuning uchun unit-testlar sekundlarni kutmaydi.

    `Batcher<T>` ni to'ldiring (imzolarni o'zgartirmang):

    - `push(item, now_ms)`: elementni qo'shadi. Bufer `max_items`ga yetsa, butun batch'ni `Some(Vec<T>)` qilib qaytaradi va buferni bo'shatadi; aks holda `None`.
    - `tick(now_ms)`: bufer bo'sh bo'lmasa va eng eski element `max_wait_ms` yoki undan ko'proq kutgan bo'lsa (`now_ms - first_at >= max_wait_ms`), batch'ni qaytaradi; aks holda `None`.
    - Flush'dan keyin keyingi birinchi element yangi "eng eski" bo'ladi (taymer qayta boshlanadi).
    - `drain()` allaqachon yozilgan: to'xtatishda qolganini beradi. Uni qayta ishlating.
    - `max_items = 0` berilsa, 1 deb olinadi (`new` buni qiladi).
  lang: rust
  starter: |
    /// Elementlarni to'plab, kattalik yoki yosh bo'yicha batch qilib beradi.
    /// Vaqt `now_ms` argumenti orqali keladi (soat chaqirilmaydi), shuning uchun testlanadi.
    pub struct Batcher<T> {
        max_items: usize,
        max_wait_ms: u64,
        buf: Vec<T>,
        first_at: Option<u64>,
    }

    impl<T> Batcher<T> {
        pub fn new(max_items: usize, max_wait_ms: u64) -> Self {
            Self {
                max_items: max_items.max(1),
                max_wait_ms,
                buf: Vec::new(),
                first_at: None,
            }
        }

        pub fn len(&self) -> usize {
            self.buf.len()
        }

        pub fn is_empty(&self) -> bool {
            self.buf.is_empty()
        }

        /// Element qo'shadi. Bufer `max_items`ga yetsa, butun batch'ni qaytaradi.
        pub fn push(&mut self, item: T, now_ms: u64) -> Option<Vec<T>> {
            if self.buf.is_empty() {
                self.first_at = Some(now_ms);
            }
            self.buf.push(item);
            None
        }

        /// Eng eski element `max_wait_ms` yoki undan ko'proq kutgan bo'lsa, batch'ni qaytaradi.
        pub fn tick(&mut self, now_ms: u64) -> Option<Vec<T>> {
            let _ = now_ms;
            None
        }

        /// To'xtatishda qolganini beradi (bo'sh bo'lsa `None`).
        pub fn drain(&mut self) -> Option<Vec<T>> {
            if self.buf.is_empty() {
                return None;
            }
            self.first_at = None;
            Some(std::mem::take(&mut self.buf))
        }
    }

    fn main() {
        let mut b = Batcher::new(3, 100);
        for (i, t) in [0u64, 10, 20].into_iter().enumerate() {
            if let Some(batch) = b.push(i, t) {
                println!("kattalik bo'yicha: {batch:?}");
            }
        }
        b.push(9, 30);
        if let Some(batch) = b.tick(140) {
            println!("vaqt bo'yicha: {batch:?}");
        }
        println!("qoldi: {}", b.len());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn flushes_on_size() {
            let mut b = Batcher::new(3, 1000);
            assert_eq!(b.push(1, 0), None);
            assert_eq!(b.push(2, 1), None);
            assert_eq!(b.push(3, 2), Some(vec![1, 2, 3]));
            assert!(b.is_empty());
        }

        #[test]
        fn flushes_on_age_of_oldest() {
            let mut b = Batcher::new(10, 100);
            b.push("a", 50);
            b.push("b", 120);
            assert_eq!(b.tick(149), None);
            assert_eq!(b.tick(150), Some(vec!["a", "b"]));
            assert_eq!(b.tick(10_000), None);
        }

        #[test]
        fn timer_restarts_with_first_item_after_flush() {
            let mut b = Batcher::new(2, 100);
            b.push(1, 0);
            assert_eq!(b.push(2, 5), Some(vec![1, 2]));
            b.push(3, 500);
            assert_eq!(b.tick(550), None);
            assert_eq!(b.tick(600), Some(vec![3]));
        }

        #[test]
        fn drain_returns_rest_once() {
            let mut b = Batcher::new(5, 100);
            assert_eq!(b.drain(), None);
            b.push(1, 0);
            b.push(2, 0);
            assert_eq!(b.drain(), Some(vec![1, 2]));
            assert_eq!(b.drain(), None);
            assert_eq!(b.tick(1_000), None);
        }

        #[test]
        fn zero_max_items_behaves_as_one() {
            let mut b = Batcher::new(0, 100);
            assert_eq!(b.push('x', 0), Some(vec!['x']));
        }
    }
  solution: |
    /// Elementlarni to'plab, kattalik yoki yosh bo'yicha batch qilib beradi.
    /// Vaqt `now_ms` argumenti orqali keladi (soat chaqirilmaydi), shuning uchun testlanadi.
    pub struct Batcher<T> {
        max_items: usize,
        max_wait_ms: u64,
        buf: Vec<T>,
        first_at: Option<u64>,
    }

    impl<T> Batcher<T> {
        pub fn new(max_items: usize, max_wait_ms: u64) -> Self {
            Self {
                max_items: max_items.max(1),
                max_wait_ms,
                buf: Vec::new(),
                first_at: None,
            }
        }

        pub fn len(&self) -> usize {
            self.buf.len()
        }

        pub fn is_empty(&self) -> bool {
            self.buf.is_empty()
        }

        /// Element qo'shadi. Bufer `max_items`ga yetsa, butun batch'ni qaytaradi.
        pub fn push(&mut self, item: T, now_ms: u64) -> Option<Vec<T>> {
            if self.buf.is_empty() {
                self.first_at = Some(now_ms);
            }
            self.buf.push(item);
            if self.buf.len() >= self.max_items {
                return self.drain();
            }
            None
        }

        /// Eng eski element `max_wait_ms` yoki undan ko'proq kutgan bo'lsa, batch'ni qaytaradi.
        pub fn tick(&mut self, now_ms: u64) -> Option<Vec<T>> {
            let first = self.first_at?;
            if now_ms.saturating_sub(first) >= self.max_wait_ms {
                return self.drain();
            }
            None
        }

        /// To'xtatishda qolganini beradi (bo'sh bo'lsa `None`).
        pub fn drain(&mut self) -> Option<Vec<T>> {
            if self.buf.is_empty() {
                return None;
            }
            self.first_at = None;
            Some(std::mem::take(&mut self.buf))
        }
    }

    fn main() {
        let mut b = Batcher::new(3, 100);
        for (i, t) in [0u64, 10, 20].into_iter().enumerate() {
            if let Some(batch) = b.push(i, t) {
                println!("kattalik bo'yicha: {batch:?}");
            }
        }
        b.push(9, 30);
        if let Some(batch) = b.tick(140) {
            println!("vaqt bo'yicha: {batch:?}");
        }
        println!("qoldi: {}", b.len());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn flushes_on_size() {
            let mut b = Batcher::new(3, 1000);
            assert_eq!(b.push(1, 0), None);
            assert_eq!(b.push(2, 1), None);
            assert_eq!(b.push(3, 2), Some(vec![1, 2, 3]));
            assert!(b.is_empty());
        }

        #[test]
        fn flushes_on_age_of_oldest() {
            let mut b = Batcher::new(10, 100);
            b.push("a", 50);
            b.push("b", 120);
            assert_eq!(b.tick(149), None);
            assert_eq!(b.tick(150), Some(vec!["a", "b"]));
            assert_eq!(b.tick(10_000), None);
        }

        #[test]
        fn timer_restarts_with_first_item_after_flush() {
            let mut b = Batcher::new(2, 100);
            b.push(1, 0);
            assert_eq!(b.push(2, 5), Some(vec![1, 2]));
            b.push(3, 500);
            assert_eq!(b.tick(550), None);
            assert_eq!(b.tick(600), Some(vec![3]));
        }

        #[test]
        fn drain_returns_rest_once() {
            let mut b = Batcher::new(5, 100);
            assert_eq!(b.drain(), None);
            b.push(1, 0);
            b.push(2, 0);
            assert_eq!(b.drain(), Some(vec![1, 2]));
            assert_eq!(b.drain(), None);
            assert_eq!(b.tick(1_000), None);
        }

        #[test]
        fn zero_max_items_behaves_as_one() {
            let mut b = Batcher::new(0, 100);
            assert_eq!(b.push('x', 0), Some(vec!['x']));
        }
    }
  solutionNotes: |
    - `push` hajm bo'yicha, `tick` yosh bo'yicha yopadi: servisdagi `select!`ning ikkala tarmog'iga mos keladi (`recv_many` va `tick.tick()`). Ikkalasi ham `drain()` orqali yopadi, shuning uchun "bufer bo'shatish va taymerni tashlash" bitta joyda.
    - `first_at` faqat bufer bo'sh bo'lganda o'rnatiladi. Shu sababli yosh eng eski elementdan o'lchanadi, oxirgisidan emas: sekin, lekin to'xtamaydigan oqimda ham batch eskirmaydi.
    - `self.first_at?` bo'sh buferda `tick`ni darhol `None` bilan tugatadi: servisda bo'sh buferni bazaga yuborish ham `flush`ning ichida `is_empty` bilan to'xtatilgan.
    - `saturating_sub`: `now_ms` `first_at`dan kichik bo'lsa (soat orqaga ketsa), `u64` ayirmasi panic qilmaydi.
    - Haqiqiy servisda `now_ms` o'rniga `tokio::time::Instant` ishlatiladi, lekin sof versiya testlanadi va `tokio::time::pause()`siz ham ishonchli. Bu 83-darsdagi "vaqtni argument qilish" usulining davomi.
  checklist:
    - "Hajm bo'yicha flush: `max_items`ga yetganda butun batch qaytadi"
    - "Yosh bo'yicha flush: eng eski elementning yoshi `max_wait_ms`ga yetganda"
    - "Flush'dan keyin taymer keyingi birinchi elementdan boshlanadi"
    - "`drain` va bo'sh bufer holatlari to'g'ri ishlaydi"
    - "Barcha testlar o'tadi, imzolar o'zgarmagan"
---

## Muammo

Kurs boshida Rust'ni "xavfsiz va tez" deb tanishtirdik. Endi savol: shu bilan haqiqiy servis yozsa bo'ladimi? Tasavvur qiling: 20 000 ta yuk mashinasidagi datchiklar har 5 soniyada joylashuv va yoqilg'i sathini yuboradi. Bu soniyasiga taxminan 4 000 ta o'lchov. Ma'lumot yo'qolmasligi kerak, lekin baza ham uzilib qolishi, sekinlashishi, qayta ishga tushishi mumkin; servisning o'zi ham kunda bir necha marta yangilanadi. Bunday vazifada "har so'rov uchun bitta INSERT" sodda yechimi ham ishlamaydi (har o'lchov alohida tranzaksiya), "xotirada yig'ib turamiz" yechimi ham (baza to'xtasa, xotira tugaydi).

Bu dars kursning yakuniy loyihasi. Unda 76-89-darslarning hammasi birlashadi: axum va tower (76-78), sqlx (79-80), tracing (81), konfiguratsiya (82), testlash (83), autentifikatsiya (84), o'lchash va optimizatsiya (85-87), sifat va deploy (88-89). Bu dars sizga tayyor ilovani ko'chirtirish uchun emas: arxitektura qarorlarini, ularning sabablarini, kodning kalit qismlarini, o'zingiz bajaradigan rejani va ishingiz qanday baholanishini beradi. Kod to'liq kompilyatsiya qilingan va tekshirilgan (Rust 1.100.1, axum 0.8.9, sqlx 0.9.1, tokio 1.54.1, tower-http 0.7.1, tracing 0.1.44, PostgreSQL 16, clippy ogohlantirishlarsiz, 3 ta unit-test o'tadi).

## Asosiy g'oya

Servis uch qismdan iborat: tez javob beradigan HTTP qatlami, chegaralangan navbat va navbatni bazaga katta bo'laklab yozadigan yagona writer task. HTTP qatlami bazaga umuman tegmaydi: u so'rovni tekshiradi, navbatga joy olishga urinadi va darhol javob beradi. Bu ajratish servisni baza kechikishidan himoya qiladi.

```mermaid
flowchart LR
    C[Datchiklar / klientlar] -->|POST /v1/readings| H[axum router]
    H --> A[require_key middleware]
    A --> V[Json + validate]
    V -->|try_reserve_many| Q[(mpsc navbat, chegaralangan)]
    V -.->|navbat to'la: 503 + Retry-After| C
    Q -->|recv_many + interval| W[writer task]
    W -->|UNNEST batch INSERT| D[(PostgreSQL)]
    H -->|GET /v1/devices/id/latest| D
    P[Orkestrator] -->|/healthz /readyz| H
    P -->|SIGTERM| H
```

Talablar: (1) qabul qilingan (202) o'lchov yo'qolmasligi kerak, shu jumladan servis tartibli to'xtaganda; (2) yuk oshib ketsa, servis o'lmasdan, klientga 503 berib sekinlashtirishi kerak; (3) bir xil o'lchov qayta yuborilsa, ikki marta yozilmasligi kerak; (4) har bir so'rovni kuzatish mumkin bo'lishi kerak (tracing); (5) sozlamalar muhit o'zgaruvchilaridan keladi. Quyidagi API shartnomasi bunga mos (so'rov tanasi `{"readings": [{"device_id": "a", "ts_ms": 1, "lat": 41.3, "lon": 69.2, "fuel": 30.0}, ...]}` ko'rinishida, kalit `x-api-key` sarlavhasida):

| Yo'l | Vazifa | Javoblar |
|---|---|---|
| `POST /v1/readings` | batch qabul qilish (kalit kerak) | 202, 401, 422, 503 |
| `GET /v1/devices/{id}/latest` | qurilmaning oxirgi o'lchovi (kalit kerak) | 200, 401, 404 |
| `GET /healthz` | jarayon tirik | 200 |
| `GET /readyz` | baza bilan aloqa bor (`SELECT 1`) | 200, 503 |
| `GET /metrics` | oddiy hisoblagichlar (matn) | 200 |

Asosiy qarorlar va ular qaysi darsga tayanadi:

- **Chegaralangan mpsc navbat va 503.** Navbat to'lsa, 503 va `Retry-After: 1`. Navbatni cheksiz qilish xavfli (52, 66-dars).
- **Batch yozish.** Bitta so'rovda 500 ta o'lchov `UNNEST` bilan bitta INSERT'ga aylanadi. Pool'dagi ulanish va tranzaksiya narxi 500 ga bo'linadi (79-dars).
- **Idempotentlik.** `PRIMARY KEY (device_id, ts_ms)` va `ON CONFLICT DO NOTHING`.
- **Xatolar bitta enum'da.** `AppError` `thiserror` bilan, `IntoResponse` orqali javobga aylanadi (34, 77-dars). Ichki xato (baza) mijozga tafsilotsiz "ichki xato" bo'lib boradi, tafsilot log'ga ketadi.
- **Tartibli to'xtash.** SIGTERM, serve to'xtaydi, Sender yopiladi, writer navbatni bo'shatadi (66, 89-dars).
- **Sifat.** `cargo fmt`, `cargo clippy -- -D warnings`, testlar va `cargo deny` CI'da (88-dars).

## Chuqurroq: kodning kalit qismlari

Quyidagi bo'laklar bitta fayldan (`r090_capstone.rs`, 474 qator) olingan va birgalikda kompilyatsiya qilingan; ular orasidagi qismlar (`Config::from_env`, `Reading`, `Metrics`, `ensure_schema`, `shutdown_signal`) 75, 82, 53-darslardagi oddiy kod. Kerakli dependency'lar: `axum`, `tokio` (`full`), `sqlx` (`postgres`, `runtime-tokio`), `tower-http` (`trace`), `tracing`, `tracing-subscriber` (`env-filter`), `serde`, `serde_json`, `thiserror`, `anyhow`.

### 1. Xatolar va HTTP javoblari

```rust
impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, retry) = match &self {
            AppError::Unauthorized => (StatusCode::UNAUTHORIZED, false),
            AppError::Invalid(_) | AppError::TooLarge(_) => {
                (StatusCode::UNPROCESSABLE_ENTITY, false)
            }
            AppError::Busy => (StatusCode::SERVICE_UNAVAILABLE, true),
            AppError::NotFound => (StatusCode::NOT_FOUND, false),
            AppError::Db(e) => {
                tracing::error!(error = %e, "db xatosi");
                (StatusCode::INTERNAL_SERVER_ERROR, false)
            }
        };
        let mut resp = (
            status,
            Json(serde_json::json!({ "error": self.to_string() })),
        )
            .into_response();
        if retry {
            resp.headers_mut()
                .insert(header::RETRY_AFTER, header::HeaderValue::from_static("1"));
        }
        resp
    }
}
```

Har xato variantining statusi bir joyda. `Busy` ga `Retry-After` qo'shiladi, `Db` esa log'ga yoziladi, javobga emas. Xato matni mijoz ko'radigan qism, shuning uchun unda baza tafsiloti bo'lmasligi shart (84-dars).

### 2. Navbat: butun batch yoki hech narsa

```rust
impl Ingest {
    /// Butun batch'ni qabul qiladi yoki umuman qabul qilmaydi.
    fn try_submit(&self, batch: Vec<Reading>) -> Result<usize, AppError> {
        let n = batch.len();
        let permits = match self.tx.try_reserve_many(n) {
            Ok(p) => p,
            Err(_) => {
                self.metrics
                    .rejected_busy
                    .fetch_add(n as u64, Ordering::Relaxed);
                return Err(AppError::Busy);
            }
        };
        for (permit, r) in permits.zip(batch) {
            permit.send(r);
        }
        self.metrics.accepted.fetch_add(n as u64, Ordering::Relaxed);
        Ok(n)
    }
}
```

`try_reserve_many(n)` navbatda `n` ta joyni band qiladi yoki darhol xato qaytaradi (kutmaydi, shuning uchun HTTP handler osilib qolmaydi). Permit olingach, `permit.send(r)` muvaffaqiyatsiz bo'la olmaydi. Metrikalar `AtomicU64`: 53-darsdagi `Relaxed` bu yerda yetarli, chunki hisoblagichlar bir-biriga bog'liq emas. Bir nozik invariant: `MAX_BATCH` (1000) navbat sig'imidan (`QUEUE_CAPACITY`, default 10 000) oshmasligi kerak, aks holda eng katta batch hech qachon sig'maydi va doimo 503 olardi.

### 3. Writer: hajm yoki yosh

```rust
fn spawn_writer(pool: PgPool, cfg: &Config, metrics: Arc<Metrics>) -> (Ingest, JoinHandle<()>) {
    let (tx, mut rx) = mpsc::channel::<Reading>(cfg.queue_capacity);
    let (batch_size, every) = (cfg.batch_size, cfg.flush_every);
    let m = metrics.clone();
    let handle = tokio::spawn(async move {
        let mut buf: Vec<Reading> = Vec::with_capacity(batch_size);
        let mut tick = tokio::time::interval(every);
        tick.set_missed_tick_behavior(MissedTickBehavior::Delay);
        loop {
            tokio::select! {
                got = rx.recv_many(&mut buf, batch_size) => {
                    if got == 0 {
                        flush(&pool, &mut buf, &m).await;
                        break;
                    }
                    if buf.len() >= batch_size {
                        flush(&pool, &mut buf, &m).await;
                    }
                }
                _ = tick.tick() => {
                    if !buf.is_empty() {
                        flush(&pool, &mut buf, &m).await;
                    }
                }
            }
        }
        tracing::info!("writer to'xtadi");
    });
    (Ingest { tx, metrics }, handle)
}
```

`recv_many(&mut buf, batch_size)` navbatdan bir yo'la bir nechta elementni oladi va (`rx.recv()` kabi) cancel-safe: `select!` boshqa tarmoqni tanlasa, o'lchov yo'qolmaydi. `MissedTickBehavior::Delay` baza sekin bo'lsa, o'tkazib yuborilgan tick'lar to'planib, ketma-ket otilib ketmasligi uchun. `got == 0` navbat yopilgani va bo'shagani belgisi: oxirgi flush qilib tsikl tugaydi. Shu tsikl `Batcher` topshirig'ining "jonli" varianti.

### 4. Flush: UNNEST va qayta urinish

```rust
async fn flush(pool: &PgPool, buf: &mut Vec<Reading>, m: &Metrics) {
    if buf.is_empty() {
        return;
    }
    let ids: Vec<String> = buf.iter().map(|r| r.device_id.clone()).collect();
    let ts: Vec<i64> = buf.iter().map(|r| r.ts_ms).collect();
    let lat: Vec<f64> = buf.iter().map(|r| r.lat).collect();
    let lon: Vec<f64> = buf.iter().map(|r| r.lon).collect();
    let fuel: Vec<f32> = buf.iter().map(|r| r.fuel).collect();

    let mut delay = Duration::from_millis(100);
    for attempt in 1..=3 {
        let res = sqlx::query(
            "INSERT INTO readings (device_id, ts_ms, lat, lon, fuel)
             SELECT * FROM UNNEST($1::text[], $2::bigint[], $3::float8[], $4::float8[], $5::float4[])
             ON CONFLICT (device_id, ts_ms) DO NOTHING",
        )
        .bind(&ids)
        .bind(&ts)
        .bind(&lat)
        .bind(&lon)
        .bind(&fuel)
        .execute(pool)
        .await;
        match res {
            Ok(_) => {
                m.written.fetch_add(buf.len() as u64, Ordering::Relaxed);
                tracing::debug!(rows = buf.len(), "batch yozildi");
                buf.clear();
                return;
            }
            Err(e) => {
                tracing::warn!(attempt, error = %e, "batch yozilmadi");
                tokio::time::sleep(delay).await;
                delay *= 2;
            }
        }
    }
    m.write_failures
        .fetch_add(buf.len() as u64, Ordering::Relaxed);
    tracing::error!(rows = buf.len(), "batch tashlab yuborildi");
    buf.clear();
}
```

Beshta massiv bitta so'rovda yuboriladi (`$1::text[]`, `$2::bigint[]`, ...), baza ularni qatorlarga ochadi. Bu `INSERT ... VALUES (...), (...)` ni qo'lda yig'ishdan xavfsizroq (parametrlar bind qilinadi, SQL injection yo'q) va parametrlar soni (65 535 chegarasi) cheklanmaydi. Muvaffaqiyatsizlikda 100, 200 ms kutib 3 marta urinadi. Muhim va halol cheklov: 3 urinishdan keyin batch tashlab yuboriladi (`write_failures` hisoblagichi o'sadi). Bu o'quv loyiha uchun qabul qilingan soddalashtirish; production'da shu joyda dead-letter jadvali yoki diskka yozish (spool) bo'lardi. Retry paytida writer navbatni o'qimaydi: navbat to'lib, yangi so'rovlar 503 oladi, ya'ni backpressure aynan shu holatda ishga tushadi.

### 5. Avtorizatsiya va router

```rust
fn ct_eq(a: &[u8], b: &[u8]) -> bool {
    a.len() == b.len() && a.iter().zip(b).fold(0u8, |acc, (x, y)| acc | (x ^ y)) == 0
}

async fn require_key(
    State(st): State<AppState>,
    req: Request,
    next: Next,
) -> Result<Response, AppError> {
    let ok = req
        .headers()
        .get("x-api-key")
        .is_some_and(|v| ct_eq(v.as_bytes(), st.api_key.as_bytes()));
    if !ok {
        return Err(AppError::Unauthorized);
    }
    Ok(next.run(req).await)
}

fn router(state: AppState) -> Router {
    let protected = Router::new()
        .route("/v1/readings", post(post_readings))
        .route("/v1/devices/{id}/latest", get(latest))
        .route_layer(middleware::from_fn_with_state(state.clone(), require_key));
    Router::new()
        .merge(protected)
        .route("/healthz", get(|| async { "ok" }))
        .route("/readyz", get(readyz))
        .route("/metrics", get(metrics))
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}
```

`route_layer` middleware'ni faqat shu router'dagi yo'llarga ulaydi: `/healthz`, `/readyz`, `/metrics` ochiq qoladi. `TraceLayer` hamma so'rovni (probe'larni ham) log'laydi. Ogohlantirish: `tower-http`ning default `TraceLayer`i 5xx javoblarni ERROR darajasida yozadi. Yuk testida (quyida) yuzlab 503 log qatorlari ERROR bo'lib chiqdi: backpressure norma bo'lsa, bu shovqin; production'da `on_failure` ni sozlang yoki 503'ni WARN qiling.

### 6. Ishga tushirish va tartibli to'xtash

```rust
#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "info,tower_http=info".into()),
        )
        .init();

    let cfg = Config::from_env()?;
    let pool = PgPoolOptions::new()
        .max_connections(8)
        .acquire_timeout(Duration::from_secs(3))
        .connect(&cfg.database_url)
        .await?;
    ensure_schema(&pool).await?;

    let metrics = Arc::new(Metrics::default());
    let (ingest, writer) = spawn_writer(pool.clone(), &cfg, metrics);
    let state = AppState {
        pool: pool.clone(),
        ingest,
        api_key: cfg.api_key.as_str().into(),
    };

    let listener = tokio::net::TcpListener::bind(&cfg.listen_addr).await?;
    tracing::info!(addr = %cfg.listen_addr, "tinglayapman");
    axum::serve(listener, router(state))
        .with_graceful_shutdown(shutdown_signal())
        .await?;

    // router (va undagi Sender) serve tugagach drop bo'ladi; writer navbatni bo'shatib to'xtaydi
    writer.await?;
    pool.close().await;
    tracing::info!("to'xtadi");
    Ok(())
}
```

Tartib: sozlama, pool, schema, writer, tinglash. `serve` SIGTERM yoki Ctrl+C kelganda yangi ulanishlarni qabul qilishni to'xtatadi va ketayotganlarini tugatadi. Handler'lar tugagach `AppState` (va undagi `Sender`) drop bo'ladi, writer qolgan navbatni yozib chiqadi, `writer.await` shuni kutadi, keyin pool yopiladi. Bu 89-darsdagi mermaid ketma-ketligi.

### 7. Unit-test: backpressure semantikasi

```rust
fn reading(id: &str, ts: i64) -> Reading {
    Reading {
        device_id: id.into(),
        ts_ms: ts,
        lat: 41.3,
        lon: 69.2,
        fuel: 30.0,
    }
}

#[test]
fn full_queue_rejects_whole_batch() {
    let (tx, mut rx) = mpsc::channel(3);
    let ingest = Ingest {
        tx,
        metrics: Arc::new(Metrics::default()),
    };
    assert_eq!(
        ingest
            .try_submit(vec![reading("a", 1), reading("a", 2)])
            .unwrap(),
        2
    );
    // 2 ta joy band, 1 ta bo'sh: 2 talik batch umuman sig'maydi
    let err = ingest
        .try_submit(vec![reading("a", 3), reading("a", 4)])
        .unwrap_err();
    assert!(matches!(err, AppError::Busy));
    assert_eq!(ingest.metrics.rejected_busy.load(Ordering::Relaxed), 2);
    // navbatda faqat birinchi batch
    assert_eq!(rx.try_recv().unwrap().ts_ms, 1);
    assert_eq!(rx.try_recv().unwrap().ts_ms, 2);
    assert!(rx.try_recv().is_err());
}
```

Test `tokio`siz ishlaydi, chunki `try_reserve_many` sinxron. Navbatning sig'imi 3: ikki elementli batch sig'adi, ikkinchisi (2 + 2 > 3) butunlay rad etiladi va navbatda faqat birinchi batch qoladi.

## Misol: o'lchangan qabul sinovi

Quyidagi sof (faqat standart kutubxona) model navbatning qabul qilish qoidasini ko'rsatadi: sig'im 10, so'rovlar 4, 4, 4, 2, 4 elementli, uchinchi so'rovdan keyin writer 6 ta elementni olib ketadi.

```rust run
use std::collections::VecDeque;

/// Chegaralangan navbat: batch butunlay sig'sa qabul qilinadi, aks holda umuman olinmaydi.
struct Queue {
    cap: usize,
    items: VecDeque<u32>,
    accepted: u64,
    rejected: u64,
}

impl Queue {
    fn new(cap: usize) -> Self {
        Self {
            cap,
            items: VecDeque::new(),
            accepted: 0,
            rejected: 0,
        }
    }

    fn try_submit(&mut self, batch: &[u32]) -> Result<usize, &'static str> {
        if self.items.len() + batch.len() > self.cap {
            self.rejected += batch.len() as u64;
            return Err("503: navbat to'la, Retry-After: 1");
        }
        self.items.extend(batch);
        self.accepted += batch.len() as u64;
        Ok(batch.len())
    }

    /// Writer bir yozuvda ko'pi bilan `n` ta elementni olib ketadi.
    fn drain(&mut self, n: usize) -> usize {
        let k = n.min(self.items.len());
        self.items.drain(..k);
        k
    }
}

fn main() {
    let mut q = Queue::new(10);
    let requests: [&[u32]; 5] = [
        &[1, 2, 3, 4],
        &[5, 6, 7, 8],
        &[9, 10, 11, 12],
        &[13, 14],
        &[15, 16, 17, 18],
    ];
    for (i, batch) in requests.iter().enumerate() {
        match q.try_submit(batch) {
            Ok(n) => println!(
                "so'rov {}: 202, {} ta qabul qilindi, navbat {}/{}",
                i + 1,
                n,
                q.items.len(),
                q.cap
            ),
            Err(e) => println!(
                "so'rov {}: {} (navbat {}/{})",
                i + 1,
                e,
                q.items.len(),
                q.cap
            ),
        }
        if i == 2 {
            let w = q.drain(6);
            println!("  writer {} ta elementni bazaga yozdi", w);
        }
    }
    println!(
        "jami: qabul {}, rad {}, navbatda {}",
        q.accepted,
        q.rejected,
        q.items.len()
    );
}
```

```text
so'rov 1: 202, 4 ta qabul qilindi, navbat 4/10
so'rov 2: 202, 4 ta qabul qilindi, navbat 8/10
so'rov 3: 503: navbat to'la, Retry-After: 1 (navbat 8/10)
  writer 6 ta elementni bazaga yozdi
so'rov 4: 202, 2 ta qabul qilindi, navbat 4/10
so'rov 5: 202, 4 ta qabul qilindi, navbat 8/10
jami: qabul 14, rad 4, navbatda 8
```

Uchinchi so'rovda `8 + 4 > 10`, shuning uchun 4 ta element ham qabul qilinmadi (hammasi yoki hech narsa). Writer joy bo'shatgach to'rtinchi va beshinchi so'rov o'tdi.

Haqiqiy servisni shu muhitda `--release` bilan build qilib (Rust 1.100.1, lokal PostgreSQL 16 shu mashinada, API kalit va default sozlamalar: navbat 10 000, batch 500, flush 200 ms, pool 8 ulanish) yuk berdik: Python klienti, 32 ta parallel oqim, har biri 500 ta o'lchovli 200 ta so'rov (jami 100 000 o'lchov). Natija: 95 ta so'rov 202 (47 500 o'lchov), 105 tasi 503 (52 500 o'lchov), hammasi 0,30 soniyada. `/metrics`: `accepted 47500`, `rejected_busy 52500`, `written 47500`, `write_failures 0`, va `SELECT count(*) FROM readings` ham 47 500 qaytardi: qabul qilingan o'lchovlarning hammasi bazada, yo'qolgani yo'q. Idempotentlikni curl bilan ham tekshirdik: bir xil ikki o'lchovli batch'ni ikki marta yuborganda ikkalasi ham 202 oldi, `count(*)` esa 2 qoldi; `written` hisoblagichi esa 4 bo'ldi, ya'ni u `DO NOTHING` bilan o'tkazib yuborilgan dublikatlarni ham sanaydi: bu hisoblagich "bazaga yuborilgan qator", "yangi qator" emas. Oldingi urinishda 53 000 o'lchov qabul qilingan edi: sonlar so'rovlar orasidagi taqsimotga bog'liq va har ishga tushirishda o'zgaradi, shuning uchun tizim sig'imi emas, xatti-harakat muhim: to'lganda aniq 503, qabul qilinganda yo'qotishsiz. Bu bitta mashinada, bitta klient bilan olingan natija; uni "servis soniyasiga N o'lchov ko'taradi" deb o'qimang (bunga benchmark va alohida yuk generatori kerak, 85-dars).

### Bosqichma-bosqich reja

O'zingizning yakuniy loyihangiz uchun ketma-ketlik (har qadamdan keyin `cargo test` va `cargo clippy -- -D warnings`):

1. **Skelet (76, 82-dars).** `Config::from_env`, `/healthz`, `tracing_subscriber`. Test: noto'g'ri sozlama aniq xato bilan to'xtaydi.
2. **Domen (75, 84-dars).** `Reading`, `validate()`, `ValidationError`. Chegaraviy qiymatlar testi.
3. **Xatolar (34, 77-dars).** `AppError` va `IntoResponse`. Har variant uchun status testi.
4. **Baza (79, 80-dars).** Pool, schema/migratsiya, `GET .../latest`. Test bazasi bilan integratsion test (83-dars).
5. **Navbat (52, 63-dars).** `Ingest::try_submit`. Unit-test: to'lgan navbat butun batch'ni rad etadi.
6. **Writer (60, 62-dars).** `spawn_writer`, `flush`. Avval `Batcher` kabi sof yadro, keyin tokio qobig'i.
7. **Auth va middleware (78, 84-dars).** `require_key`, `route_layer`. 401 testi (kalitsiz va noto'g'ri kalit).
8. **Kuzatuv (81-dars).** `TraceLayer`, `/metrics`, `/readyz`.
9. **Tartibli to'xtash (66, 89-dars).** SIGTERM, `with_graceful_shutdown`, `writer.await`. Qo'lda sinov: yuk ostida SIGTERM yuborib, `count(*)` va `written` mosligini tekshiring.
10. **O'lchash (85-87-dars).** Yuk generatori yozing, `criterion` bilan `flush`dagi massiv yig'ishni o'lchang, kerak bo'lsa allocation'ni kamaytiring. Taxmin emas, o'lchov.
11. **Sifat va deploy (88, 89-dars).** `rustfmt`, `clippy`, `cargo-deny`, CI; multi-stage Dockerfile, `.sqlx` offline rejimi (agar `query!` ishlatsangiz). Docker build'ni o'zingiz tekshiring: bu kursda u bajarilmagan.

### Baholash mezonlari

| Mezon | Vazn | Nima tekshiriladi |
|---|---|---|
| To'g'rilik | 30% | Testlar o'tadi; 202 olgan o'lchov bazada; takroriy yuborish dublikat yaratmaydi; noto'g'ri kirish 422/401 |
| Backpressure va yo'qotishsizlik | 20% | Navbat chegaralangan; to'lganda 503 + Retry-After; SIGTERM'da navbat bo'shaydi (yuk ostida isbotlangan) |
| Arxitektura va xatolar | 15% | HTTP, navbat va baza qatlamlari ajratilgan; yagona `AppError`; ichki xato mijozga oshkor qilinmaydi |
| Kuzatuv | 10% | tracing span'lari, `/healthz`, `/readyz`, hisoblagichlar |
| Sifat | 10% | `fmt`, `clippy -D warnings`, `cargo deny` toza; `unwrap` faqat asosli joyda |
| O'lchov va unumdorlik | 10% | O'lchovlar sharoiti bilan yozilgan; o'lchanmagan da'vo yo'q |
| Deploy | 5% | Docker image build bo'ladi, non-root, exec-form, env sozlama |

Qo'shimcha ball: dead-letter yoki spool (yo'qotishsizlikni to'liqlash), `TimeoutLayer`, rate limit, integratsion test (haqiqiy baza bilan), to'liq statik build.

## Qachon qo'llamaslik kerak

- **Bu arxitektura chidamlilikni o'zi kafolatlamaydi.** Writer bitta task, bitta jarayon: ikki nusxa ishga tushirilsa, har biri o'z navbati va yo'qotish xavfi bilan ishlaydi. Qabul qilingan o'lchovning xotirada turishi (202 va yozilish orasidagi ~200 ms) jarayon SIGKILL yoki crash bilan o'lsa yo'qolishi mumkin. Yo'qotish mutlaqo mumkin bo'lmasa, avval diskka yoki Kafka/NATS kabi chidamli navbatga yozing va 202'ni shundan keyin bering.
- **Kam yuk uchun ortiqcha.** Soniyasiga bir necha o'lchov bo'lsa, oddiy handler'da bevosita INSERT soddaroq va yetarli. Navbat va batch yozuvchi murakkabligi faqat haqiqiy yuk (yoki baza kechikishi) uni oqlasa kerak.
- **Qo'lda yozilgan `ct_eq` ga ishonmang.** U yerda `black_box` kabi kafolat yo'q, kompilyator uni optimallashtirib yuborishi mumkin. Production'da `subtle` kabi tekshirilgan kutubxona yoki JWT/mTLS ishlating.
- **Uzoq yashaydigan sir API kalitda emas.** Bitta umumiy statik kalit qurilmalar soni oshganda boshqarib bo'lmaydi (aylantirish, bekor qilish). Bu o'quv soddalashtirishi.

## Boshqa tillar bilan

**Go:** shu servisni `chan Reading` (buferli kanal), `select` ichida `default` bilan (to'lsa 503) va `time.Ticker` bilan yozish mumkin; kod hajmi o'xshash. Farq: Go'da kanalga yuborishdan keyin element ustidagi egalik kompilyator tomonidan nazorat qilinmaydi va graceful shutdown (`http.Server.Shutdown` + kanalni yopish) disiplinga tayanadi; Rust'da `Sender` drop bo'lishi va `JoinHandle`ning tipi shu tartibni kodga yozishga undaydi. **Node.js:** bir oqimli event loop'da navbat oddiy massiv, xotira chegarasi esa sizning qo'lingizda: massiv o'sib ketsa, jarayon yiqiladi, va CPU og'ir ishni (JSON parse, validatsiya) `worker_threads`ga olib chiqish kerak. Rust'da bu ish bir nechta oqimda parallel ketadi. Bu qiyoslar umumiy xarakterga ega, aniq o'lchov emas.

## Xulosa

Siz bitta servisda kursning deyarli hamma g'oyasini ishlatdingiz: ownership va xato modeli, trait'lar va generic'lar, async va channel'lar, axum/sqlx/tracing, o'lchash, sifat va deploy. Loyihaning asosiy saboqlari: (1) navbatni chegaralang va to'lganda ochiq ayting (503); (2) batch qabul qilishni hammasi-yoki-hech narsa qiling; (3) yozishni idempotent qiling; (4) writer'ning mantiqini sof yadroga ajrating va testlang; (5) to'xtashni kod bilan yozing, umid bilan emas; (6) da'vo emas, sharoiti bilan o'lchangan son. Kurs shu yerda tugaydi, lekin o'rganish tugamaydi: `cargo doc --open`, standart kutubxona manba kodi, This Week in Rust va tanlagan crate'laringizning manba kodi keyingi darslaringiz.
