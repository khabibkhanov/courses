---
n: 86
slug: profiling
title: "Profiling: flamegraph, perf va allocation'lar"
summary: "Benchmark 'sekin' deb aytadi, profiling esa 'qayerda' deb javob beradi: release build'ni profiling uchun tayyorlash (debug info, frame pointer), sampling profiler va flamegraph'ni o'qish, callgrind bilan instruction count, DHAT va hisoblovchi allocator bilan allocation'larni topish."
duration: 40
sources:
  - id: perf-book
    note: "Profiling bo'limi: profiler ro'yxati (perf, samply, flamegraph, Cachegrind/Callgrind, DHAT, heaptrack), Debug Info, Frame pointers, Symbol Demangling; Heap Allocations bo'limi: profiling va Vec/String/clone allocation manbalari"
  - id: flamegraph
    note: "README: cargo flamegraph buyruqlari, -F sampling chastotasi (default 997 Hz), --no-inline, --root, Linux'da perf talabi va lld bilan --no-rosegment eslatmasi"
  - id: cargo-book
    note: "Profiles bo'limi: debug qiymatlari (line-tables-only, Cargo 1.71 dan), strip, bench profili release'dan meros olishi"
quiz:
  - q: "Flamegraph'da ikkita funksiya ramkasi: `parse_number` eni 30%, `format_value` eni 5%. X o'qi haqida qaysi gap to'g'ri?"
    options:
      - "X o'qi vaqt chizig'i: chapdagi ramka avval, o'ngdagi ramka esa undan ancha keyinroq bajarilgan"
      - "Ramkalar eni bo'yicha chapdan o'ngga saralanadi: eng sekin funksiya doim chapda"
      - "X o'qi chaqiruvlar soni: ramka eni funksiya necha marta chaqirilganini ko'rsatadi"
      - "X o'qi sample ulushi: eni stack'da bo'lgan ulushni ko'rsatadi, tartib vaqtni bildirmaydi"
    answer: 3
    explain: "Flamegraph sample'larni stack bo'yicha birlashtiradi. Eni sample'lar ulushi, balandligi stack chuqurligi. Ramkalar odatda nom bo'yicha tartiblanadi, shuning uchun chap-o'ng vaqt emas. Chaqiruvlar soni ham ko'rinmaydi: kam chaqiriladigan lekin sekin funksiya keng bo'ladi."
  - q: "Release build'ni profiler ostida ishga tushirdingiz va natijada manba qatorlarisiz, `_ZN3foo3barE` ko'rinishidagi nomlar chiqdi. Eng to'g'ri tuzatish qaysi?"
    options:
      - "Dev build'ga o'tib profiling qilish: unda debug info to'liq, kod esa o'sha kod"
      - "Release profilga `debug = \"line-tables-only\"` qo'shib qayta build qilish"
      - "`strip = \"symbols\"` yoqib, profiler'ga toza nomlarni ko'rsatish"
      - "Release profilga `opt-level = 0` qo'yish: shunda qator ma'lumoti qaytib keladi"
    answer: 1
    explain: "Release default'da debug info yozmaydi. `line-tables-only` minimal qo'shimcha xarajat bilan nom va qator ma'lumotini beradi, optimizatsiya saqlanadi. Dev build boshqa kodni profiling qiladi, strip esa teskarisini qiladi (simvollarni o'chiradi), opt-level = 0 esa yana debug build bo'ladi. Mangling nomlari rustfilt yoki `-C symbol-mangling-version=v0` format bilan o'qiladi."
  - q: "CI'da 'bu PR hot path'ni sekinlashtirmadi' tekshiruvi kerak. Wall-time o'lchov virtual runner'da juda shovqinli. Qaysi yondashuv mos?"
    options:
      - "Har PR'da flamegraph olib, hot path ramkasining enini qo'lda solishtirish"
      - "Wall-time o'lchovini qoldirib, regressiya chegarasini 1% gacha qattiqlashtirish"
      - "Callgrind bilan instruction sonini o'lchash: u ancha deterministik bo'ladi"
      - "Debug build'da wall-time o'lchash: kod sekinroq, shuning uchun farq aniqroq"
    answer: 2
    explain: "perf-book wall-time varyansi yuqori ekanini va instruction count kabi metrikalar muqobil bo'lishini aytadi. Callgrind dasturni simulyatsiya qilib instruction'larni sanaydi: sekin (bizning o'lchovda bitta ishga tushirish sezilarli sekinlashadi), lekin takrorlanuvchan. Instruction count wall-time'ga to'liq teng emas (kesh va tarmoq hisobga olinmaydi), shuning uchun u regressiya signali, haqiqiy tezlik o'lchovi emas."
  - q: "DHAT 100 000 qatorni 5 marta aggregate qilganda: `parse_v1` ning `collect()` qatori 1 000 000 blok, `to_string()` qatori 500 000 blok, `device.clone()` qatori 500 000 blok bergan. Bir qatorga nechta allocation to'g'ri keladi va nima uchun collect() ikkita?"
    options:
      - "3 ta; `collect()` ikkitasi: biri `Vec` buferi, biri uning hash jadvali uchun"
      - "4 ta; `collect()` 4 elementli sig'im to'lgach, 5-elementda qayta ajratadi"
      - "2 ta; `collect()` va `to_string()` bitta blokni ulashib ishlatadi"
      - "4 ta; `collect()` avval uzunlikni sanab, keyin aniq hajmni ikkinchi blokda oladi"
    answer: 1
    explain: "Jami: 1 000 000 + 500 000 + 500 000 = 2 000 000 blok / (100 000 qator x 5 takror) = 4 blok qatorga. `Vec<&str>` boshlang'ich sig'imi 4 element; 5 maydonli qatorda beshinchi element sig'maydi va Vec kattaroq blokka ko'chadi: jami ikkita blok. Shuning uchun `Vec::with_capacity` yoki umuman Vec'siz iterator allocation'ni yo'qotadi."
  - q: "Servis asosan PostgreSQL javobini kutadi (tarmoq I/O). CPU bo'yicha ishlaydigan sampling profiler (perf record default) flamegraph'da deyarli bo'sh natija ko'rsatdi. Bu nimani anglatadi?"
    options:
      - "Servis juda tez ishlayapti: flamegraph bo'sh bo'lsa, optimallashtiriladigan joy yo'q"
      - "`perf` symbol'larni o'qiy olmagan: debug info yoqilsa, kutish vaqti ham ko'rinadi"
      - "Kutish (I/O) vaqti bu ko'rinishda yo'q: uni tracing span'lari bilan izlash kerak"
      - "Tokio runtime sampling'ni bloklaydi, shuning uchun `perf` async kodni ko'ra olmaydi"
    answer: 2
    explain: "On-CPU profiling faqat CPU ishlayotgan vaqtni ko'rsatadi. Kutish (DB, tarmoq, lock) uchun boshqa vositalar kerak: tracing span davomiyligi (81-dars), DB tomonida EXPLAIN va pg_stat_statements. 'Servis tez' degan xulosa kutish vaqtini o'lchamay chiqarilmaydi."
  - q: "Hisoblovchi allocator natijasi: v1 uchun 3004 allocation (1000 qator), v2 uchun 4. v2'dagi 4 ta allocation qayerdan?"
    options:
      - "`HashMap` sig'imi o'sishidan: qatorlarning o'zi allocation qilmaydi"
      - "Har 250 qatorda `split` ichki buferi to'lib, bir marta qayta ajratiladi"
      - "`lines()` iteratori o'lchov davomida to'rtta yordamchi bufer ochadi"
      - "Kirish matnini tayyorlagan `format!` chaqiruvlarining qoldiq ajratishlari"
    answer: 0
    explain: "v2 qatorni `&str` sifatida qarzga oladi: parse, `split` va kalit allocation qilmaydi. Qolgan 4 ta allocation HashMap kapasitetining o'sishidan (boshlang'ich bo'sh, keyin 3, 7, 14, 28 yacheykagacha). `format!` kirish ma'lumotini tayyorlashda ishlatilgan va o'lchov oynasidan tashqarida."
task:
  title: "Hisobot funksiyasidagi allocation'larni kamaytiring"
  prompt: |
    Servis har daqiqada qurilmalar bo'yicha matnli hisobot tuzadi. `report` funksiyasi to'g'ri ishlaydi, lekin profiling (DHAT) har chaqiruvda yuzlab allocation ko'rsatdi: har qator uchun alohida `String`, ularni yig'uvchi `Vec` va `join`.

    Faylda hisoblovchi allocator va `allocs_in` yordamchisi tayyor (thread-local hisoblagich, shuning uchun testlar parallel ishlasa ham to'g'ri). `report` natijasini aynan o'zgartirmay, 100 ta element uchun allocation sonini 2 yoki undan kamga tushiring. Imzoni o'zgartirmang.
  lang: rust
  starter: |
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    struct Counting;

    thread_local! {
        static ALLOCS: Cell<u64> = const { Cell::new(0) };
    }

    fn bump() {
        ALLOCS.with(|c| c.set(c.get() + 1));
    }

    // SAFETY: barcha chaqiruvlar o'zgarishsiz System'ga uzatiladi; hisoblagich thread-local Cell.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            bump();
            // SAFETY: layout chaqiruvchidan keladi va System kontraktiga mos.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: ptr shu allocator'dan va shu layout bilan olingan.
            unsafe { System.dealloc(ptr, layout) }
        }
        unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, new_size: usize) -> *mut u8 {
            bump();
            // SAFETY: ptr shu allocator'dan va shu layout bilan olingan.
            unsafe { System.realloc(ptr, layout, new_size) }
        }
    }

    #[global_allocator]
    static A: Counting = Counting;

    pub fn allocs_in<R>(f: impl FnOnce() -> R) -> (R, u64) {
        let before = ALLOCS.with(Cell::get);
        let r = f();
        (r, ALLOCS.with(Cell::get) - before)
    }

    /// Har qurilma uchun bitta qator: "veh-0001: 37.5 l".
    pub fn report(readings: &[(&str, f32)]) -> String {
        let mut lines = Vec::new();
        for (dev, fuel) in readings {
            lines.push(format!("{dev}: {fuel:.1} l"));
        }
        lines.join("\n")
    }

    fn main() {
        let data: Vec<(&str, f32)> = (0..100).map(|_| ("veh-0001", 37.5)).collect();
        let (s, n) = allocs_in(|| report(&data));
        println!("{} qator, {n} allocation", s.lines().count());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        fn sample(n: usize) -> Vec<(&'static str, f32)> {
            (0..n)
                .map(|i| {
                    if i % 2 == 0 {
                        ("veh-0001", 37.5)
                    } else {
                        ("veh-0002", 12.25)
                    }
                })
                .collect()
        }

        #[test]
        fn output_is_unchanged() {
            let s = report(&sample(3));
            assert_eq!(s, "veh-0001: 37.5 l\nveh-0002: 12.2 l\nveh-0001: 37.5 l");
            assert_eq!(report(&[]), "");
        }

        #[test]
        fn few_allocations() {
            let data = sample(100);
            let (s, n) = allocs_in(|| report(&data));
            assert_eq!(s.lines().count(), 100);
            assert!(n <= 2, "allocation soni {n}, 2 dan oshmasligi kerak");
        }
    }
  solution: |
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::fmt::Write;

    struct Counting;

    thread_local! {
        static ALLOCS: Cell<u64> = const { Cell::new(0) };
    }

    fn bump() {
        ALLOCS.with(|c| c.set(c.get() + 1));
    }

    // SAFETY: barcha chaqiruvlar o'zgarishsiz System'ga uzatiladi; hisoblagich thread-local Cell.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            bump();
            // SAFETY: layout chaqiruvchidan keladi va System kontraktiga mos.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: ptr shu allocator'dan va shu layout bilan olingan.
            unsafe { System.dealloc(ptr, layout) }
        }
        unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, new_size: usize) -> *mut u8 {
            bump();
            // SAFETY: ptr shu allocator'dan va shu layout bilan olingan.
            unsafe { System.realloc(ptr, layout, new_size) }
        }
    }

    #[global_allocator]
    static A: Counting = Counting;

    pub fn allocs_in<R>(f: impl FnOnce() -> R) -> (R, u64) {
        let before = ALLOCS.with(Cell::get);
        let r = f();
        (r, ALLOCS.with(Cell::get) - before)
    }

    /// Har qurilma uchun bitta qator: "veh-0001: 37.5 l".
    pub fn report(readings: &[(&str, f32)]) -> String {
        let mut out = String::with_capacity(readings.len() * 24);
        for (i, (dev, fuel)) in readings.iter().enumerate() {
            if i > 0 {
                out.push('\n');
            }
            write!(out, "{dev}: {fuel:.1} l").unwrap();
        }
        out
    }

    fn main() {
        let data: Vec<(&str, f32)> = (0..100).map(|_| ("veh-0001", 37.5)).collect();
        let (s, n) = allocs_in(|| report(&data));
        println!("{} qator, {n} allocation", s.lines().count());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        fn sample(n: usize) -> Vec<(&'static str, f32)> {
            (0..n)
                .map(|i| {
                    if i % 2 == 0 {
                        ("veh-0001", 37.5)
                    } else {
                        ("veh-0002", 12.25)
                    }
                })
                .collect()
        }

        #[test]
        fn output_is_unchanged() {
            let s = report(&sample(3));
            assert_eq!(s, "veh-0001: 37.5 l\nveh-0002: 12.2 l\nveh-0001: 37.5 l");
            assert_eq!(report(&[]), "");
        }

        #[test]
        fn few_allocations() {
            let data = sample(100);
            let (s, n) = allocs_in(|| report(&data));
            assert_eq!(s.lines().count(), 100);
            assert!(n <= 2, "allocation soni {n}, 2 dan oshmasligi kerak");
        }
    }
  solutionNotes: |
    - Bitta `String::with_capacity(readings.len() * 24)` butun hisobotni oladi: oldindan taxmin qilingan sig'im (har qator 24 baytdan oshmaydi) o'sish uchun reallocation'ni yo'q qiladi (87-darsda `with_capacity` ni chuqurroq ko'rasiz).
    - `write!` `std::fmt::Write` orqali to'g'ridan-to'g'ri shu `String`ga yozadi: oraliq `format!` stringlari va `Vec<String>` kerak emas. `String` uchun `write!` hech qachon xato bermaydi, shuning uchun `unwrap()` bu yerda xavfsiz.
    - `join` o'rniga ajratgich qo'lda, birinchi elementdan keyin qo'yiladi; natija aynan avvalgisi bilan bir xil (bo'sh kirishda bo'sh qator).
    - Natijani o'zgartirmaganingizni birinchi test tekshiradi, allocation soni ikkinchisida. Optimizatsiyadan oldin va keyin o'lchash (85-dars) shu tartibning o'zi.
    - Thread-local hisoblagich tufayli testlar parallel ishlasa ham bir-birining sonini buzmaydi. Global `AtomicU64` bilan esa `--test-threads=1` kerak bo'lardi.
  checklist:
    - "`report` natijasi avvalgisi bilan aynan bir xil (testlar o'tadi)"
    - "100 element uchun allocation soni 2 yoki undan kam"
    - "`format!` chaqiruvlari va oraliq `Vec<String>` yo'q, `write!` bitta `String`ga yozadi"
    - "`String::with_capacity` bilan sig'im oldindan beriladi"
    - "Imzolar va hisoblovchi allocator o'zgarmagan"
---

## Muammo

85-darsda bir narsani isbotladik: o'lchov o'lchovdir, taxmin emas. Lekin benchmark faqat "sekin" yoki "tez" deydi. Servis p99 latency'si ikki barobar oshib ketganda savol boshqacha: *qayerda* vaqt ketyapti? Parse'dami, hash jadvaldami, allocator'dami, serializatsiyadami? Taxminlar (odatda "regex sekin" yoki "clone ko'p") ko'pincha noto'g'ri bo'ladi va bir hafta ortiqcha optimizatsiyaga olib keladi, ammo p99 o'zgarmaydi.

Profiling dasturning ichiga qaraydi. Uning ishi: vaqt, instruction'lar yoki xotira allocation'lari qaysi funksiyalarga to'g'ri kelishini ko'rsatish. Bu darsda 85-darsdagi aggregate misolini profiling qilamiz va nima uchun v1 variant ikki barobar sekinligini taxmin bilan emas, asbob bilan topamiz. Asboblar uch xil: sampling profiler (perf, flamegraph), instruction hisoblovchi (callgrind) va heap profiler (DHAT, hisoblovchi allocator).

```mermaid
flowchart LR
    B[Benchmark: sekin yoki tezligi] --> P[Profiling: qayerda]
    P --> H[Gipoteza: nima uchun]
    H --> C[Kodni o'zgartirish]
    C --> B2[Qayta benchmark: yaxshilandimi]
    B2 -->|yo'q| P
    B2 -->|ha| D[Qoldirish va baseline'ni yangilash]
```

## Asosiy g'oya

### Profiler turlari

The Rust Performance Book profilerlarning keng ro'yxatini beradi. Ularni ishlash printsipi bo'yicha uchga bo'lish foydali:

- **Sampling profiler** (perf, samply, cargo flamegraph): dastur ishlayotganda profiler davriy ravishda (masalan, sekundiga 997 marta; `cargo flamegraph` default'i `-F 997`) to'xtatib, har bir thread'ning stack'ini yozib oladi. Natija statistik: ko'p sample tushgan funksiya "issiq". Dasturni deyarli sekinlashtirmaydi, shuning uchun real yuk ostida ishlatish mumkin. Kamchiligi: qisqa funksiyalar yetarlicha sample olmasligi mumkin va sampling default'da faqat CPU'da bajarilayotgan kodni ko'radi.
- **Instruction hisoblovchi** (Cachegrind, Callgrind): dastur virtual mashinada simulyatsiya qilinib, har bir instruction sanaladi. Dastur sezilarli sekinlashadi, lekin natija deyarli deterministik: bir xil kirish bir xil son beradi. CI'da regressiyani ushlash uchun qulay.
- **Heap profiler** (DHAT, heaptrack, bytehound): har bir allocation'ni qaysi qatordan kelgani, qancha, qancha yashagani bilan yozadi. "Bu funksiya 2 million marta malloc chaqiryapti" degan javobni beradi.

Bizning mashinada (Linux VM, Rust 1.100.1) `valgrind` mavjud, shuning uchun callgrind va DHAT'ni haqiqatan ishga tushirdik. `perf` va `cargo flamegraph` bu muhitda o'rnatilmagan, shuning uchun ularning chiqishini ko'rsatmayman: quyida faqat ularning buyruqlari va hujjatda yozilgan xatti-harakati keltiriladi, siz o'z mashinangizda sinab ko'rasiz.

### Release build'ni profiling uchun tayyorlash

Profiler tezkor (optimizatsiyalangan) kodni ko'rishi kerak, lekin funksiya nomlari va qator raqamlarini ham bilishi kerak. perf-book uchta sozlamani aytadi:

1. **Debug info.** Release default'da debug info yozmaydi. Minimal xarajat bilan nom va qatorlarni qaytarish uchun `Cargo.toml`ga:

```toml
[profile.release]
debug = "line-tables-only"
```

Cargo Book bo'yicha `line-tables-only` qiymati Cargo 1.71 dan beri bor: backtrace uchun fayl va qator ma'lumotini beradi, o'zgaruvchi ma'lumotini bermaydi. Standart kutubxona debug info'siz yetkaziladi (perf-book shuni ogohlantiradi), shuning uchun std ichidagi funksiyalar nomlari bor, lekin qatorlari yo'q bo'lishi mumkin.

2. **Frame pointer.** Kompilyator frame pointer'ni olib tashlashi mumkin, bu stack trace sifatini pasaytiradi. `RUSTFLAGS="-C force-frame-pointers=yes" cargo build --release` bilan majburlanadi.

3. **Simvol nomlari.** `_ZN3foo3barE` ko'rinishidagi mangled nomlarni `rustfilt` o'qiydi yoki `-C symbol-mangling-version=v0` bilan v0 formatiga o'tish mumkin.

Aksincha `strip = "symbols"` profiling uchun mos emas: u production binary hajmi uchun (89-dars).

### perf va cargo flamegraph

Linux'da `perf` hardware hisoblagichlar bilan ishlaydigan umumiy profiler, `cargo flamegraph` esa uni o'rab, natijani SVG flamegraph'ga aylantiradi. Hujjatdagi (README) asosiy buyruqlar:

```text
cargo install flamegraph
cargo flamegraph --bin app -- v1           # --release profilida build qiladi va ishga tushiradi
flamegraph --no-inline -- ./target/release/app v1   # inline'larni hisoblashni o'chirish (tezroq)
cargo flamegraph -F 2000 --bin app         # sampling chastotasi, default 997 Hz
flamegraph --pid 1337                      # ishlayotgan jarayonga ulanish
```

README bir nozikni alohida ta'kidlaydi: Rust 1.90.0 dan boshlab Linux'da lld default linker, shuning uchun perf aniq stack ko'rishi uchun `--no-rosegment` bayrog'i kerak (`.cargo/config.toml`da `rustflags = ["-Clink-arg=-Wl,--no-rosegment"]`). Aks holda stack'lar noto'g'ri chiqadi. Bundan tashqari, ba'zi muhitlarda (konteyner, cheklangan VM) perf'ga ruxsat bo'lmasligi mumkin: u holda `--root` bayrog'i (sudo bilan ishga tushirish) yoki muhit sozlamalari kerak bo'ladi.

### Flamegraph'ni o'qish

Flamegraph bitta rasm: pastda dastur kirish nuqtasi (`main`), yuqoriga qarab chaqiruv stack'i o'sadi. O'qish qoidalari:

- **Eni sample'lar ulushi.** Ramka qanchalik keng bo'lsa, funksiya (va u chaqirgan hamma narsa) sample'larning shuncha qismida stack'da turgan.
- **X o'qi vaqt emas.** Ramkalar odatda nom bo'yicha tartiblangan, chap-o'ng tartib bajarilish tartibini bildirmaydi. Bir xil stack'lar birlashtiriladi.
- **Tepadagi keng "plato" self time.** Ramka ustida boshqa ramka bo'lmasa, vaqt aynan shu funksiyada ketgan. Pastdagi keng ramka esa faqat uning ichida ko'p ish borligini bildiradi, o'zi aybdor bo'lmasligi mumkin.
- **Bir xil keng ramkalar emas, kutilmagan keng ramkalar** qidiriladi. Parse funksiyasi 40% bo'lishi tabiiy, `malloc`/`free` 30% bo'lishi esa allocation muammosining belgisi.

Sampling'ning cheklovi: u CPU'da ishlayotgan kodni ko'radi. Servis vaqtining ko'p qismini PostgreSQL javobini kutishda o'tkazsa, flamegraph deyarli bo'sh chiqadi va bu "kod tez" degani emas, kutish ko'rinmayotganini bildiradi. Bunday holda tracing span'larining davomiyligi (81-dars) va ma'lumotlar bazasi tomonidagi tahlil kerak.

## Chuqurroq: callgrind va DHAT bilan haqiqiy o'lchov

Quyidagi sonlarni aynan shu mashinada oldim: Rust 1.100.1, `--release` (`debug = "line-tables-only"` bilan), Intel Xeon 2.30 GHz, 4 vCPU, Valgrind 3.22. Kirish: 85-darsdagi 100 000 qatorli, 500 qurilmali telemetriya fayli (4.5 MB). `app v1` shu faylni bir marta aggregate qiladi.

### callgrind: instruction hisobi

```text
valgrind --tool=callgrind --callgrind-out-file=cg1.out ./target/release/app v1
callgrind_annotate cg1.out
```

Ikki variant bo'yicha jami instruction (Ir):

| Variant | Ir (bir marta aggregate) |
|---|---|
| v1: `Vec<&str>`, `String`, `HashMap<String, _>` | 339 792 782 |
| v2: borrowed `&str` | 184 513 856 |
| v3: v2 + `FxHashMap` | 167 940 809 |

v1 uchun eng issiq funksiyalar (qisqartirilgan): `memchr_aligned` (`split(',')` ichidagi qidiruv) 37.3M, ya'ni 10.98%; glibc `_int_malloc` 35.7M (10.50%); `_int_free` 21.4M (6.30%); `parse_number` (f64 parse) 21.2M. `malloc.c` ichidagi funksiyalarning hammasi (`malloc`, `free`, `realloc`, `_int_*`) yig'indisi 108.3M Ir, ya'ni **31.9%**. Boshqacha aytganda, v1 instruction'larining uchdan biri allocator'da ketadi, v2 esa allocation'siz bo'lgani uchun hisobotning yuqorisida endi `memchr_aligned` (20.22%) va f64 parse turadi. Bu "v1 ni nima sekinlashtiradi" savoliga aniq javob: parse mantiqi emas, har qator uchun bir necha allocation.

Ir wall-time emas: callgrind kesh yo'qotishlari va tarmoqni hisobga olmaydi. Lekin 85-darsdagi wall-time o'lchov (26.160 ms va 14.696 ms, ya'ni 1.78 baravar) bilan Ir nisbati (339.8M va 184.5M, ya'ni 1.84 baravar) mos keldi.

### DHAT: allocation'lar kimdan

```text
valgrind --tool=dhat --dhat-out-file=dhat1.out ./target/release/app v1
```

Natijaning boshi (5 marta aggregate, jami 500 000 qator):

```text
Total:     108,922,455 bytes in 2,000,060 blocks
At t-gmax: 4,567,230 bytes in 458 blocks
At t-end:  548 bytes in 2 blocks
```

DHAT natijani `dh_view.html` (valgrind bilan birga o'rnatiladi) orqali brauzerda ko'rsatadi. Chiqish faylini (JSON) o'zim ham o'qidim va allocation joylari bo'yicha saraladim:

| Joy (`src/lib.rs`) | Bloklar | Nima |
|---|---|---|
| `parse_v1`, qator 23 | 1 000 000 | `.collect::<Vec<&str>>()` |
| `parse_v1`, qator 28 | 500 000 | `parts[0].to_string()` |
| `aggregate_v1`, qator 66 | 500 000 | `r.device.clone()` (map kaliti) |

Jami 2 000 000 blok / 500 000 qator = qatoriga 4 allocation. `collect()` ikki marta: `Vec<&str>` boshlang'ich sig'imi 4 element, beshinchi element sig'maydi va reallocation bo'ladi (perf-book `Vec` o'sishini 0, 4, 8, 16, 32 sig'imlar ketma-ketligi deb tasvirlaydi; strategiya spetsifikatsiyada belgilanmagan). v2 bilan taqqoslang: bitta aggregate'da jami **24 blok**, 4 570 311 bayt, va bayt'larning deyarli hammasi (4.5 MB) kirish faylini xotiraga o'qishdan. Allocation soni qatorlar soniga bog'liq bo'lmay qoldi.

`At t-gmax` (xotira cho'qqisi) alohida muhim ko'rsatkich: bu servisning RSS'iga ta'sir qiladi. Bizning misolda v1 ham, v2 ham cho'qqida bir xil taxminan 4.5 MB ushlab turadi, ya'ni allocation sonini kamaytirish xotira hajmini emas, tezlikni yaxshilaydi.

## Misol: hisoblovchi allocator

Valgrind har joyda ham yo'q (Windows, macOS, sandbox). Eng sodda yo'l: dasturning o'zida allocator'ni o'rab sanash. Bu perf-book tilga olgan "heap usage testing" g'oyasining soddalashtirilgani va unit testda allocation regressiyasini ushlashga imkon beradi. `GlobalAlloc` `unsafe trait`, shuning uchun har bir `unsafe` blok oldida `// SAFETY:` izohi turibdi (68-dars): biz hamma chaqiruvni o'zgartirmay `System`ga uzatamiz va faqat atomic hisoblagichni oshiramiz.

```rust run
use std::alloc::{GlobalAlloc, Layout, System};
use std::collections::HashMap;
use std::sync::atomic::{AtomicU64, Ordering};

struct Counting;

static ALLOCS: AtomicU64 = AtomicU64::new(0);
static BYTES: AtomicU64 = AtomicU64::new(0);

// SAFETY: barcha chaqiruvlar o'zgarishsiz System'ga uzatiladi; hisoblagich faqat atomic.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        ALLOCS.fetch_add(1, Ordering::Relaxed);
        BYTES.fetch_add(layout.size() as u64, Ordering::Relaxed);
        // SAFETY: layout chaqiruvchidan keladi va System kontraktiga mos.
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        // SAFETY: ptr shu allocator'dan va shu layout bilan olingan.
        unsafe { System.dealloc(ptr, layout) }
    }
    unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, new_size: usize) -> *mut u8 {
        ALLOCS.fetch_add(1, Ordering::Relaxed);
        BYTES.fetch_add(new_size as u64, Ordering::Relaxed);
        // SAFETY: ptr shu allocator'dan va shu layout bilan olingan.
        unsafe { System.realloc(ptr, layout, new_size) }
    }
}

#[global_allocator]
static A: Counting = Counting;

fn measure<R>(f: impl FnOnce() -> R) -> (R, u64, u64) {
    let (a0, b0) = (
        ALLOCS.load(Ordering::Relaxed),
        BYTES.load(Ordering::Relaxed),
    );
    let r = f();
    let (a1, b1) = (
        ALLOCS.load(Ordering::Relaxed),
        BYTES.load(Ordering::Relaxed),
    );
    (r, a1 - a0, b1 - b0)
}

#[derive(Default)]
struct Stats {
    count: u32,
    fuel_sum: f64,
}

fn aggregate_v1(input: &str) -> HashMap<String, Stats> {
    let mut map = HashMap::new();
    for line in input.lines() {
        let parts: Vec<&str> = line.split(',').collect();
        if parts.len() != 3 {
            continue;
        }
        let device = parts[0].to_string();
        let Ok(fuel) = parts[2].parse::<f64>() else {
            continue;
        };
        let s: &mut Stats = map.entry(device.clone()).or_default();
        s.count += 1;
        s.fuel_sum += fuel;
    }
    map
}

fn aggregate_v2(input: &str) -> HashMap<&str, Stats> {
    let mut map: HashMap<&str, Stats> = HashMap::new();
    for line in input.lines() {
        let mut it = line.split(',');
        let (Some(device), Some(_ts), Some(fuel), None) =
            (it.next(), it.next(), it.next(), it.next())
        else {
            continue;
        };
        let Ok(fuel) = fuel.parse::<f64>() else {
            continue;
        };
        let s = map.entry(device).or_default();
        s.count += 1;
        s.fuel_sum += fuel;
    }
    map
}

fn main() {
    let mut input = String::new();
    for i in 0..1000u32 {
        input.push_str(&format!(
            "veh-{:03},{},{}.5\n",
            i % 20,
            1_767_225_600 + i,
            10 + i % 40
        ));
    }

    let (m1, a1, b1) = measure(|| aggregate_v1(&input));
    let (m2, a2, b2) = measure(|| aggregate_v2(&input));

    let total1: u32 = m1.values().map(|s| s.count).sum();
    let total2: u32 = m2.values().map(|s| s.count).sum();
    assert_eq!(total1, total2);
    println!("qatorlar: {total1}, qurilmalar: {}", m1.len());
    println!("v1: {a1} allocation, {b1} bayt");
    println!("v2: {a2} allocation, {b2} bayt");
}
```

```text
qatorlar: 1000, qurilmalar: 20
v1: 3004 allocation, 80524 bayt
v2: 4 allocation, 2044 bayt
```

Natijani o'qing. v1 qatoriga uchta allocation qiladi (`Vec<&str>`, `String`, `clone`): 1000 qator uchun 3000, va hash jadvalning o'sishidan yana 4. Kirish ma'lumotini tayyorlovchi `format!` chaqiruvlari `measure` oynasidan tashqarida, shuning uchun hisobga kirmaydi. Bu misolda qator 3 maydonli, shuning uchun `Vec<&str>` boshlang'ich sig'imiga (4) sig'adi va bitta blok oladi: qatoriga 3 allocation. DHAT'dagi haqiqiy 5 maydonli telemetriya qatorida esa Vec reallocation qilardi va qatoriga 4 allocation chiqqan edi. v2 faqat hash jadvalning o'sishiga ketgan 4 allocation qildi. Sonlar debug va release'da bir xil chiqdi (allocation soni optimizatsiyaga deyarli bog'liq emas, vaqt esa bog'liq), shuning uchun Playground'dagi debug rejim ham ishlaydi.

Bu usul production'da ham ishlaydi: `#[cfg(test)]`da `allocs_in` yordamchisi bilan "bu funksiya 2 tadan ko'p allocation qilmasin" degan test yozish mumkin (`task`da aynan shu). DHAT va hisoblovchi allocator bir-birini to'ldiradi: DHAT *qayerda* deydi, hisoblovchi allocator esa regressiyani CI'da ushlaydi.

## Qachon qo'llamaslik kerak

- **Debug build'ni profiling qilmang.** Unda issiq nuqtalar optimizatsiya qilinmagan kodning artefaktidir: iterator'lar inline qilinmagan, bounds-check'lar ko'p. Sizni kerak bo'lmagan joyga olib boradi.
- **Mikro-darajada gipotezasiz kirmang.** Flamegraph'da 1% li ramkani optimallashtirish foyda bermaydi. Eng keng 2-3 ramka (Amdahl qonuni) bilan boshlang.
- **Instrumentation va simulyatsiya (callgrind, DHAT) real concurrency'ni aks ettirmaydi.** Ular dasturni sekinlashtirib, thread'larning o'zaro ta'sirini o'zgartiradi. Lock contention, runtime scheduling va kesh bahslari uchun sampling profiler yoki maxsus vositalar (tokio-console, tracing) kerak.
- **Kutishni profiling qilmang.** CPU sampling I/O kutishini ko'rmaydi. Servis kutayotgan bo'lsa, span'lar va so'rovlar tahlili kerak.
- **Natijani bitta ishga tushirishdan chiqarmang.** Sampling statistik, shuning uchun bir necha ishga tushirish va yetarli uzun (kamida bir necha soniya) o'lchov kerak.

## Boshqa tillar bilan: Go va C

Go'da `pprof` til bilan birga keladi: `net/http/pprof` bilan ishlayotgan servisdan CPU, heap va goroutine profilini olish mumkin, `go tool pprof` flamegraph ham ko'rsatadi. Rust'da bunday "ichiga o'rnatilgan" profiler yo'q: tashqi asbob (perf, samply, valgrind) kerak, lekin bu C/C++ dunyosi bilan bir xil asboblar: ularni Rust binary'siga ham shu tarzda qo'llaysiz. Garbage collector yo'qligi sababli Rust'da "GC pauza" deb nomlangan bottleneck bo'lmaydi, uning o'rniga allocation soni (malloc/free) va xotira o'sishi paydo bo'ladi, shuning uchun DHAT va hisoblovchi allocator Go'dagi `-benchmem`ning o'rnini bosadi. Node.js'da `--prof` va Chrome DevTools flamegraph'i o'xshash rol o'ynaydi.

## Xulosa

- Profiling "qayerda" savoliga javob beradi; benchmark (85-dars) esa "qancha" deb o'lchaydi. Tartib: benchmark, profiling, gipoteza, o'zgartirish, qayta benchmark.
- Profiling uchun release build'ga `debug = "line-tables-only"` qo'shing, kerak bo'lsa frame pointer majburlang; `strip` va debug build mos emas.
- Flamegraph'da en sample'lar ulushi, x o'qi vaqt emas; tepadagi keng "plato"lar self time, kutilmagan `malloc`/`free` allocation muammosining belgisi.
- Callgrind deterministik instruction hisobini beradi (bizning misolda v1 uchun 31.9% allocator'da), DHAT allocation'larni manba qatorigacha aniqlaydi (qatoriga 4 allocation).
- Hisoblovchi `#[global_allocator]` oddiy va tashqi asbobsiz allocation regressiyasini unit testda ushlaydi; CPU sampling esa kutish vaqtini ko'rmasligini yodda tuting.
