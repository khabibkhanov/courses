---
n: 87
slug: optimizatsiya
title: "Optimizatsiya: allocation'ni kamaytirish, release profile va LTO"
summary: "Profiling topgan issiq nuqtani tuzatish tartibi: avval algoritm va allocation (borrow, with_capacity, buffer qayta ishlatish, Cow), keyin hash va I/O, oxirida release profile (opt-level, LTO, codegen-units, panic, strip, target-cpu). Har o'zgarish o'lchov bilan tasdiqlanadi: foyda ham, foydasizlik ham."
duration: 40
sources:
  - id: perf-book
    note: "General Tips, Heap Allocations (Vec Growth, clone, to_owned, Cow, Reusing Collections), Hashing, I/O (Locking, Buffering), Build Configuration (Codegen Units, LTO, Alternative Allocators, CPU Specific Instructions, PGO, Minimizing Binary Size)"
  - id: cargo-book
    note: "Profiles bo'limi: opt-level, lto, codegen-units, panic, strip, debug sozlamalari va qiymatlari; faqat ildiz Cargo.toml'dagi profil hisobga olinishi"
  - id: rust-std
    note: "std::borrow::Cow, Vec::with_capacity, String::clear (sig'imni saqlaydi), std::fmt::Write, GlobalAlloc"
quiz:
  - q: "Profiling aggregate funksiyasida `malloc`/`free` 32% ekanini ko'rsatdi. Qaysi tartibda ishlash to'g'ri?"
    options:
      - "Avval `lto = \"fat\"`, `codegen-units = 1` va jemalloc yoqib, keyin kodni ko'rish"
      - "Avval `-C target-cpu=native`, chunki u `malloc` chaqiruvlarini ham tezlashtirib yuboradi"
      - "Avval allocation manbalarini kamaytirib o'lchash, build esa oxirida"
      - "Kod va build o'zgarishlarining hammasini birdan qilib, so'ng umumiy natijani solishtirish"
    answer: 2
    explain: "perf-book eng katta yutuqlar odatda algoritm va ma'lumot tuzilmasi o'zgarishidan kelishini aytadi; bizning o'lchovda ham allocation'ni olib tashlash ikki barobar berdi, LTO esa shovqin ichida qoldi. Bir vaqtda ko'p o'zgartirsangiz, qaysi biri yordam berganini bilmaysiz."
  - q: "`normalize` Cow qaytaradi, 1000 ta identifikatorning 100 tasi kichik harfda. Cow versiyasi nechta allocation qiladi (String qaytaradigan versiya 1000 ta qilgan)?"
    options:
      - "100 ta: faqat o'zgartirilgan qatorlar uchun yangi `String`"
      - "1000 ta: `Cow::Borrowed` ham ichkarida matndan `String` nusxa oladi"
      - "0 ta: `Cow` kirishdan qarz olib, o'zgarishni joyida qiladi"
      - "1100 ta: avval tekshirish uchun hammasi, keyin yana 100 tasi nusxalanadi"
    answer: 0
    explain: "`Cow::Borrowed(&str)` allocation qilmaydi; `Cow::Owned` faqat `to_ascii_uppercase` chaqirilganda (100 marta) yaratiladi. Natijani o'zimiz o'lchadik: String 1000, Cow 100 allocation."
  - q: "`Vec::new()` ga 1000 ta `u64` push qilinadi. Sig'im 0, 4, 8, 16, ... ketma-ketligi bilan o'sadi. Nechta heap allocation (shu jumladan reallocation) bo'ladi va `with_capacity(1000)` bilan-chi?"
    options:
      - "1000 va 1"
      - "10 va 2"
      - "8 va 0"
      - "9 va 1"
    answer: 3
    explain: "4, 8, 16, 32, 64, 128, 256, 512, 1024 sig'imlari: 9 ta allocation/reallocation (bizda ham 9 chiqdi). `with_capacity(1000)` bitta allocation oladi va push'lar uni to'ldiradi."
  - q: "Telemetriya servisida har HTTP so'rovdagi `device_id` (tashqaridan keladi) kalit sifatida HashMap'ga tushadi. Profiling SipHash'ni issiq deb ko'rsatdi. `FxHashMap`ga o'tish haqida qaysi fikr to'g'ri?"
    options:
      - "O'tish kerak: Fx tezroq va HashDoS'ga chidamliligi SipHash bilan bir xil"
      - "Tashqi kalitlarda HashDoS xavfi bor: Fx faqat ishonchli kalitlar uchun"
      - "O'tib bo'lmaydi: `FxHashMap` kalit sifatida faqat integer tiplarni qabul qiladi"
      - "O'tish foydali: `FxHashMap` thread-safe, shuning uchun `Mutex` ham kerak bo'lmaydi"
    answer: 1
    explain: "perf-book alternativ hasher'larni HashDoS tashvish bo'lmagan holat uchun tavsiya qiladi. `device_id` tashqaridan kelgani uchun hujumchi bir xil hash beradigan kalitlarni tanlasa, Fx'li jadval sekinlashadi: default SipHash shuning uchun tanlangan. FxHashMap `std` HashMap'ning drop-in o'rnini bosuvchi tur, har qanday Hash kalit bilan ishlaydi va thread-safety bermaydi."
  - q: "Bizning aggregate dasturida `lto = \"fat\"` + `codegen-units = 1` binary hajmini 544 760 dan 456 832 baytga tushirdi, lekin takroriy o'lchovlarda v1 uchun 455-553 ms (LTO) va 510-558 ms (default) chiqdi. To'g'ri xulosa?"
    options:
      - "LTO 20% tezlatdi: eng yaxshi natija 455 ms default'ning 558 ms idan ancha past"
      - "LTO sekinlashtirdi: bitta o'lchovda 553 ms chiqdi, bu default'ning 510 ms idan yuqori"
      - "LTO mutlaqo ta'sir qilmadi: tezlik ham, hajm ham o'zgarmadi, shuning uchun o'chirilsin"
      - "Tezlikdagi foyda isbotlanmadi (shovqin darajasida), hajm kamayishi esa haqiqiy"
    answer: 3
    explain: "Diapazonlar kesishadi (virtual mashinada ±10% tebranish kuzatildi). Bunday natijada tezlik bo'yicha faqat 'foyda isbotlanmadi' deyish to'g'ri. Ish yuki asosan std va libc'da bo'lgani uchun LTO kam yordam beradi. Hajm esa deterministik o'lchov, u aniq kamaydi. Kompilyatsiya vaqti esa 0.7 s dan 4.0 s ga o'sdi: bu narx ham hisobga olinadi."
  - q: "CI'da `RUSTFLAGS=\"-C target-cpu=native\" cargo build --release` bilan build qilingan binary eski CPU'li production serverda ishga tushmay qoldi. Eng ehtimoliy sabab?"
    options:
      - "CI CPU'sidagi yangi instruction'lar (masalan, AVX) eski CPU'da yo'q"
      - "`native` rejimi debug info qo'shib, binary'ni haddan katta qiladi"
      - "`native` binary CI mashinasining seriya raqamiga bog'lanib, boshqada ochilmaydi"
      - "LTO yoqilmagani uchun `native` kod dinamik kutubxonalarni serverdan topa olmaydi"
    answer: 0
    explain: "perf-book `target-cpu=native` binary'ning boshqa (eski) protsessorlarda mosligi muhim bo'lmagan holatlar uchun ekanini aytadi. Build mashinasi va production bir xil CPU oilasida bo'lmasa, 'illegal instruction' bilan to'xtash mumkin; aniq target-cpu yoki default'dan foydalaning."
task:
  title: "normalize: keraksiz nusxalarni olib tashlang (Cow va with_capacity)"
  prompt: |
    `normalize` har chaqiruvda yangi `String` yaratadi, garchi ko'p identifikatorlar allaqachon to'g'ri bo'lsa ham (katta harfli, bo'shliqsiz). `normalize_all` esa `Vec`ni sig'imsiz boshlab, o'sishga reallocation sarflaydi. Imzolar `Cow` ishlatishga tayyor, lekin amalda har doim `Cow::Owned` qaytadi.

    1. `normalize`: kichik harf (`a-z`) bo'lmasa, kirishning `trim` qilingan bo'lagini `Cow::Borrowed` sifatida qaytaring; aks holda `Cow::Owned` (katta harfli nusxa).
    2. `normalize_all`: natija `Vec`ining sig'imi oldindan `ids.len()` ga teng bo'lsin.

    Natija qiymatlari o'zgarmasligi kerak. Testlar kompilyatsiya xatosiz o'tishi kerak.
  lang: rust
  starter: |
    use std::borrow::Cow;

    /// Qurilma identifikatorini normallashtiradi: bo'shliqsiz va katta harfli.
    pub fn normalize(id: &str) -> Cow<'_, str> {
        Cow::Owned(id.trim().to_ascii_uppercase())
    }

    pub fn normalize_all<'a>(ids: &[&'a str]) -> Vec<Cow<'a, str>> {
        let mut out = Vec::new();
        for &id in ids {
            out.push(normalize(id));
        }
        out
    }

    fn main() {
        let ids = ["VEH-1", " veh-2 ", "  VEH-3", "veh-4"];
        for c in normalize_all(&ids) {
            let kind = match &c {
                Cow::Borrowed(_) => "borrowed",
                Cow::Owned(_) => "owned",
            };
            println!("{c:<6} {kind}");
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn values_are_normalized() {
            let ids = ["VEH-1", " veh-2 ", "  VEH-3", "veh-4"];
            let got: Vec<String> = normalize_all(&ids)
                .into_iter()
                .map(Cow::into_owned)
                .collect();
            assert_eq!(got, ["VEH-1", "VEH-2", "VEH-3", "VEH-4"]);
        }

        #[test]
        fn no_copy_when_already_normal() {
            assert!(matches!(normalize("VEH-1"), Cow::Borrowed("VEH-1")));
            assert!(matches!(normalize("  VEH-3 "), Cow::Borrowed("VEH-3")));
            assert!(matches!(normalize("veh-2"), Cow::Owned(_)));
        }

        #[test]
        fn exact_capacity() {
            let ids = ["A", "b", "C", "d", "E"];
            let out = normalize_all(&ids);
            assert_eq!(out.len(), 5);
            assert_eq!(out.capacity(), 5);
        }
    }
  solution: |
    use std::borrow::Cow;

    /// Qurilma identifikatorini normallashtiradi: bo'shliqsiz va katta harfli.
    /// Allaqachon normal bo'lsa, nusxa olinmaydi.
    pub fn normalize(id: &str) -> Cow<'_, str> {
        let t = id.trim();
        if t.bytes().any(|b| b.is_ascii_lowercase()) {
            Cow::Owned(t.to_ascii_uppercase())
        } else {
            Cow::Borrowed(t)
        }
    }

    pub fn normalize_all<'a>(ids: &[&'a str]) -> Vec<Cow<'a, str>> {
        let mut out = Vec::with_capacity(ids.len());
        for &id in ids {
            out.push(normalize(id));
        }
        out
    }

    fn main() {
        let ids = ["VEH-1", " veh-2 ", "  VEH-3", "veh-4"];
        for c in normalize_all(&ids) {
            let kind = match &c {
                Cow::Borrowed(_) => "borrowed",
                Cow::Owned(_) => "owned",
            };
            println!("{c:<6} {kind}");
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn values_are_normalized() {
            let ids = ["VEH-1", " veh-2 ", "  VEH-3", "veh-4"];
            let got: Vec<String> = normalize_all(&ids)
                .into_iter()
                .map(Cow::into_owned)
                .collect();
            assert_eq!(got, ["VEH-1", "VEH-2", "VEH-3", "VEH-4"]);
        }

        #[test]
        fn no_copy_when_already_normal() {
            assert!(matches!(normalize("VEH-1"), Cow::Borrowed("VEH-1")));
            assert!(matches!(normalize("  VEH-3 "), Cow::Borrowed("VEH-3")));
            assert!(matches!(normalize("veh-2"), Cow::Owned(_)));
        }

        #[test]
        fn exact_capacity() {
            let ids = ["A", "b", "C", "d", "E"];
            let out = normalize_all(&ids);
            assert_eq!(out.len(), 5);
            assert_eq!(out.capacity(), 5);
        }
    }
  solutionNotes: |
    - `id.trim()` kirishning bo'lagini qaytaradi (nusxa emas), shuning uchun faqat bo'shliq olib tashlanadigan holat ham `Cow::Borrowed` bo'la oladi: `"  VEH-3 "` natijasi `Borrowed("VEH-3")`.
    - Nusxa faqat kichik harf topilganda olinadi (`to_ascii_uppercase`): `Cow::Owned`. Ko'p identifikatorlar allaqachon normal bo'lgan servisda allocation soni keskin kamayadi (bizning o'lchovda 1000 dan 100 ga).
    - `Vec::with_capacity(ids.len())`: uzunlik oldindan ma'lum, shuning uchun 0, 4, 8, 16... zanjiri bo'yicha reallocation kerak emas. Sig'imni testda `capacity()` bilan tekshirish mumkin.
    - Lifetime `'a` natija kirish slice'idagi `&'a str` elementlarga bog'langan: `for &id in ids` elementni `&'a str` sifatida oladi, `&&str` emas. Shu tufayli `Cow::Borrowed` kirishdan uzoqroq yashay oladi.
    - Cow'ning narxi: qiymatni ishlatuvchi har bir joyda `Deref` va ikki variantli enum. Faqat profiling issiq nuqtani ko'rsatsa, murakkablikka arziydi.
  checklist:
    - "Allaqachon normal (va faqat bo'shlig'i bor) identifikator `Cow::Borrowed` qaytaradi"
    - "Kichik harfli identifikator `Cow::Owned` va katta harfli nusxa qaytaradi"
    - "`normalize_all` natijasining `capacity()` si `ids.len()` ga teng"
    - "Qiymatlar o'zgarmagan (birinchi test o'tadi)"
    - "Kod kompilyatsiya bo'ladi va `rustfmt`dan o'tadi"
---

## Muammo

Profiling (86-dars) aniq javob berdi: aggregate funksiyasida instruction'larning 31.9% allocator'da ketyapti, har qator uchun to'rt marta `malloc`. Endi savol: nimani va qaysi tartibda o'zgartiramiz? Tajribasiz jamoalar odatda eng oson narsadan boshlaydi: `Cargo.toml`ga `lto = "fat"` va boshqa sozlamalar qo'shadi. Bu ishlashi mumkin, lekin kodning o'zidagi muammoni hal qilmaydi va ko'pincha foyda kutilganidan kam bo'ladi. Bu darsda tartibni o'lchov bilan ko'rsatamiz: avval data va allocation, keyin hash va I/O, oxirida build konfiguratsiyasi.

perf-book umumiy tamoyillarni aytadi: faqat issiq kodni optimallashtirish kerak, chunki optimallashtirilgan kod odatda murakkabroq; eng katta yutuqlar ko'pincha algoritm yoki ma'lumot tuzilmasidan keladi; "ahmoqona sekinlik"ni yo'qotish aqlli tezlatishdan osonroq. Bu darsdagi hamma raqam o'lchangan: Rust 1.100.1, `--release`, Intel Xeon 2.30 GHz, 4 vCPU, 16 GB RAM virtual mashina. Virtual mashinada takroriy o'lchovlar ±10% tebranadi: shuning uchun kichik farqlar uchun xulosa qilmaymiz.

## Asosiy g'oya

### Tartib: eng katta ta'sirdan boshlang

1. **Algoritm va ma'lumot tuzilmasi.** `O(n^2)` qidiruvni hash jadval bilan almashtirish hech qanday flag bilan tenglashmaydi.
2. **Allocation.** Heap allocation'lar hisobi (malloc/free), keshga ta'siri va ularning ko'pligi tez-tez uchraydigan bottleneck.
3. **I/O.** Buffering va lock'lar.
4. **Hash.** Hash funksiyasi issiq bo'lsa.
5. **Build konfiguratsiya.** LTO, codegen-units, panic, allocator, target-cpu.

Har bosqichdan keyin 85-darsdagi benchmark qayta ishga tushiriladi. Hech qanday o'zgarish "aniq yaxshi" hisoblanmaydi.

### Allocation'ni kamaytirish

perf-book heap allocation'lar bo'yicha bir nechta aniq usul beradi:

- **Borrow qilish, nusxa olmaslik.** `to_string()`, `to_owned()`, `clone()` ko'pincha allocation. Agar struct yoki funksiya ma'lumotni faqat o'qisa, `&str` ni lifetime bilan saqlash mumkin (perf-book bu murakkablik faqat profiling asoslasa arzishini ta'kidlaydi). 85-darsdagi `parse_v2` shuni qiladi: `ReadingRef<'a>` qatorning bo'laklarini qarzga oladi.
- **Sig'imni oldindan berish.** Bo'sh `Vec` sig'imi 0 dan 4, 8, 16... zanjiri bo'yicha o'sadi. Uzunlik ma'lum yoki taxmin qilinsa, `Vec::with_capacity(n)` va `String::with_capacity(n)`.
- **Buffer'ni qayta ishlatish.** Siklda har safar yangi `Vec`/`String` yaratish o'rniga bitta buffer'ni `clear()` qilib qayta ishlatish: `clear` uzunlikni nolga tushiradi, sig'imni saqlaydi. perf-book `read_line` bilan faylni o'qish misolini shunday beradi: bitta `String`ni `line.clear()` bilan qayta ishlatish allocation'ni "bir nechta, ehtimol bitta"ga tushiradi.
- **`clone_from`.** `a = b.clone()` o'rniga `a.clone_from(&b)`: mavjud allocation iloji bo'lsa qayta ishlatiladi.
- **`Cow`.** Ba'zan qiymat ko'pincha qarz, ba'zan o'zgartirilgan nusxa. `Cow<'_, str>` ikkalasini bitta turda saqlaydi va nusxani faqat kerak bo'lganda oladi (clone-on-write). Hujjat uni "ba'zan chigal, lekin ko'pincha arziydi" deb ta'riflaydi.

Qisqa Vec'lar uchun `SmallVec` kabi kichik hajm inline saqlanadigan turlar ham bor (perf-book "Short Vecs" bo'limida), lekin ular qo'shimcha crate va murakkablik, shuning uchun bu darsda faqat std bilan ishlaymiz.

Bu usullarning ta'sirini sanash mumkin. Quyidagi dastur 86-darsdagi hisoblovchi allocator bilan uchta almashtirishni o'lchaydi.

```rust run
use std::alloc::{GlobalAlloc, Layout, System};
use std::borrow::Cow;
use std::fmt::Write;
use std::sync::atomic::{AtomicU64, Ordering};

struct Counting;
static ALLOCS: AtomicU64 = AtomicU64::new(0);

// SAFETY: barcha chaqiruvlar o'zgarishsiz System'ga uzatiladi; hisoblagich faqat atomic.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        ALLOCS.fetch_add(1, Ordering::Relaxed);
        // SAFETY: layout chaqiruvchidan keladi va System kontraktiga mos.
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        // SAFETY: ptr shu allocator'dan va shu layout bilan olingan.
        unsafe { System.dealloc(ptr, layout) }
    }
    unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, new_size: usize) -> *mut u8 {
        ALLOCS.fetch_add(1, Ordering::Relaxed);
        // SAFETY: ptr shu allocator'dan va shu layout bilan olingan.
        unsafe { System.realloc(ptr, layout, new_size) }
    }
}

#[global_allocator]
static A: Counting = Counting;

fn allocs<R>(f: impl FnOnce() -> R) -> (R, u64) {
    let before = ALLOCS.load(Ordering::Relaxed);
    let r = f();
    (r, ALLOCS.load(Ordering::Relaxed) - before)
}

/// Qurilma identifikatorini normallashtiradi: bo'shliqsiz, katta harfli.
/// Ko'pincha kirish allaqachon to'g'ri bo'ladi, shunda nusxa kerak emas.
fn normalize_owned(id: &str) -> String {
    id.trim().to_ascii_uppercase()
}

fn normalize_cow(id: &str) -> Cow<'_, str> {
    let t = id.trim();
    if t.bytes().any(|b| b.is_ascii_lowercase()) {
        Cow::Owned(t.to_ascii_uppercase())
    } else {
        Cow::Borrowed(t)
    }
}

fn main() {
    // 1. Cow: 1000 ta id, ulardan 100 tasi kichik harfda.
    let ids: Vec<String> = (0..1000)
        .map(|i| {
            if i % 10 == 0 {
                format!("veh-{i:04}")
            } else {
                format!("VEH-{i:04}")
            }
        })
        .collect();

    let (a, n_owned) = allocs(|| ids.iter().map(|s| normalize_owned(s).len()).sum::<usize>());
    let (b, n_cow) = allocs(|| ids.iter().map(|s| normalize_cow(s).len()).sum::<usize>());
    assert_eq!(a, b);
    println!("normalize: String {n_owned} allocation, Cow {n_cow} allocation");

    // 2. Vec: capacity oldindan ma'lum.
    let (_, n_grow) = allocs(|| {
        let mut v = Vec::new();
        for i in 0..1000u64 {
            v.push(i);
        }
        v
    });
    let (_, n_cap) = allocs(|| {
        let mut v = Vec::with_capacity(1000);
        for i in 0..1000u64 {
            v.push(i);
        }
        v
    });
    println!("Vec push: new() {n_grow} allocation, with_capacity {n_cap} allocation");

    // 3. Buffer'ni qayta ishlatish: har qator uchun yangi String yoki bitta String.
    let (len_a, n_fmt) = allocs(|| {
        let mut total = 0;
        for i in 0..1000 {
            let line = format!("veh-{i:04},{},37.5", 1_767_225_600u64 + i);
            total += line.len();
        }
        total
    });
    let (len_b, n_reuse) = allocs(|| {
        let mut total = 0;
        let mut line = String::with_capacity(64);
        for i in 0..1000 {
            line.clear();
            write!(line, "veh-{i:04},{},37.5", 1_767_225_600u64 + i).unwrap();
            total += line.len();
        }
        total
    });
    assert_eq!(len_a, len_b);
    println!("qator: format! {n_fmt} allocation, qayta ishlatilgan String {n_reuse} allocation");
}
```

```text
normalize: String 1000 allocation, Cow 100 allocation
Vec push: new() 9 allocation, with_capacity 1 allocation
qator: format! 2000 allocation, qayta ishlatilgan String 1 allocation
```

Natijani tushuntiramiz. `Cow` versiyasi faqat o'zgartirish kerak bo'lgan 100 ta identifikator uchun nusxa oldi. `Vec::new()` 4, 8, 16, 32, 64, 128, 256, 512, 1024 sig'imlari bo'yicha 9 marta ajratdi, `with_capacity` esa bir marta. `format!` har qator uchun ikki allocation qildi (boshlang'ich `String` va o'sish), bitta qayta ishlatilgan `String` esa jami bittasi bilan chiqdi. `write!` ishlashi uchun `std::fmt::Write` trait'i import qilinadi: `String` unga implementatsiya qiladi va yozish hech qachon xato bermaydi (shuning uchun `unwrap()` xavfsiz).

### Haqiqiy o'zgarish: v1 dan v2 ga

85 va 86-darslarda ikkita aggregate versiyasi bor edi. Farq: `parse_v1` har qatorda `Vec<&str>`, `String` va hash kaliti uchun `clone` qiladi; `aggregate_v2` esa kalit sifatida `&str` ni qarzga oladi. O'zgarish kodning ko'rinishida kichik:

```rust
pub fn aggregate_v2(input: &str) -> HashMap<&str, Stats> {
    let mut map: HashMap<&str, Stats> = HashMap::new();
    for line in input.lines() {
        if let Some(r) = parse_v2(line) {
            let s = map.entry(r.device).or_default();
            s.count += 1;
            s.fuel_sum += r.fuel as f64;
        }
    }
    map
}
```

Natijalar (callgrind va DHAT bilan, 86-dars): instruction'lar 339.8M dan 184.5M ga (-45.7%), heap block'lari 2 000 060 dan 24 gacha; criterion bilan 100 000 qatorli aggregate 26.160 ms dan 14.696 ms gacha (1.78 baravar). Yutuqning to'liq manbai bitta g'oya: qatorning bo'laklari kirish buferining ichida qoladi va hech qachon nusxalanmaydi. Narxi: natija `HashMap<&str, _>` kirish matniga bog'langan lifetime'ga ega, ya'ni kirish matni natijadan uzoq yashashi kerak. Servisda bu qabul qilinadigan (so'rov tanasi hisob tugaguncha yashaydi), lekin natijani kesh yoki boshqa task'ga uzatish kerak bo'lsa, `String`ga aylantirish shart.

## Chuqurroq: hash, I/O va build sozlamalari

### Hash funksiyasi

`std::collections::HashMap` default'da SipHash 1-3 ishlatadi (spetsifikatsiyada belgilanmagan, perf-book "yozilgan paytda" deydi): sifati yuqori, HashDoS'dan himoyalaydi, lekin qisqa kalitlarda nisbatan sekin. `rustc-hash` crate'ining `FxHashMap` turi `HashMap`ning drop-in o'rnini bosadi: algoritm sifati past, lekin juda tez, va rustc ichida boshqa hasher'lardan o'zib ketgan. Bizning o'lchov (criterion, 100 000 qator): `aggregate_v2` 14.696 ms, `FxHashMap` bilan `aggregate_v3` 12.979 ms (taxminan 12% tez); 1000 qatorda 157.18 µs va 134.77 µs. Instruction'lar: 184.5M dan 167.9M gacha.

```rust
use rustc_hash::FxHashMap;

pub fn aggregate_v3(input: &str) -> FxHashMap<&str, Stats> {
    let mut map: FxHashMap<&str, Stats> = Default::default();
    for line in input.lines() {
        if let Some(r) = parse_v2(line) {
            let s = map.entry(r.device).or_default();
            s.count += 1;
            s.fuel_sum += r.fuel as f64;
        }
    }
    map
}
```

Muhim ogohlantirish: bizning kalit `device_id` tashqaridan keladi. Hujumchi bir xil hash beradigan kalitlarni tanlasa, `FxHashMap` kvadratik sekinlashishi mumkin (HashDoS). perf-book alternativ hasher'larni "HashDoS tashvish bo'lmasa" sharti bilan tavsiya qiladi. Shuning uchun biz Fx'ni faqat ichki, ishonchli kalitlar (o'zimiz yaratgan integer id) uchun ishlatamiz, tashqi kalitlar uchun default SipHash qoladi. 12% yutuq xavfsizlikka arimaydi.

### I/O

perf-book ikki oddiy qoidani beradi. Birinchisi, `print!`/`println!` har chaqiruvda stdout'ni lock qiladi: ko'p qatorlarni yozishda `let mut lock = stdout.lock(); writeln!(lock, ...)` ishlating. Ikkinchisi, Rust'da fayl va socket I/O default'da buferlanmagan: ko'p kichik `read`/`write` chaqiruvlari uchun `BufReader` va `BufWriter` ishlating, ular tizim chaqiruvlari sonini kamaytiradi. Qatorlarni o'qishda `lines()` har qator uchun yangi `String` beradi; `read_line(&mut buf)` va `buf.clear()` sikli allocation'larni kamaytiradi.

### Release profile

Allocation va hash tuzatilgandan keyin build sozlamalarini sinash mantiqiy. Cargo Book bo'yicha profil sozlamalari faqat ildiz (workspace) `Cargo.toml`dan olinadi, bog'liqliklardagi profil hisobga olinmaydi. Eng ko'p ishlatiladigan sozlamalar:

```toml
[profile.release]
opt-level = 3          # default
lto = "fat"            # yoki "thin"; default: thin local LTO
codegen-units = 1      # default 16: kamroq parallellik, ko'proq optimizatsiya
panic = "abort"        # unwind kerak emas bo'lsa
strip = "symbols"      # binary hajmi uchun
```

perf-book har birining ta'siri haqida: `codegen-units = 1` tezlik va hajmni yaxshilashi mumkin, lekin kompilyatsiyani sekinlashtiradi. `lto` (thin, fat) tezlikni 10-20% va undan ko'p oshirishi mumkin, lekin "har doim emas" va kompilyatsiya vaqti oshadi. `panic = "abort"` hajmni kamaytiradi va tezlikni ozgina oshirishi mumkin (lekin `catch_unwind` ishlamaydi: tokio task panic'ini `JoinError`ga aylantirish kabi xatti-harakat o'zgaradi, 60-darsga qarang). `strip = "symbols"` hajmni kamaytiradi, ammo profiling va backtrace'ni yomonlashtiradi. Bundan tashqari alohida mavzular: `-C target-cpu=native` (build mashinasi CPU'sining instruction'larini ishlatadi, shuning uchun boshqa CPU'da ishlamasligi mumkin), alternativ allocator'lar (jemalloc, mimalloc: ta'siri dasturga bog'liq, hajm va kompilyatsiya vaqti ortadi) va PGO (profil bo'yicha ikki bosqichli build, 10% va undan ko'p, lekin sozlash murakkab).

**Bizning o'lchov.** Bir xil aggregate dasturi (`app`, 100 000 qator, 20 takror, 5 ta ishga tushirishning medianasi, ikki-uch seriya) to'rt konfiguratsiyada:

| Konfiguratsiya | Build vaqti | Hajm (bayt) | v1, 20 takror | v2, 20 takror |
|---|---|---|---|---|
| default release | 0.70 s | 544 760 | 510 / 558 / 528 ms | 245 / 270 / 251 ms |
| `lto = "fat"`, `codegen-units = 1` | 4.00 s | 456 832 | 553 / 456 / 468 ms | 260 / 273 / 260 ms |
| yuqoridagi + `panic = "abort"`, `strip = "symbols"` | 3.89 s | 371 832 | 611 / 433 / 436 ms | 270 / 238 / 249 ms |
| `opt-level = 0` (debug'ga o'xshash) | 0.34 s | 668 248 | 1552 ms | 1148 ms |

(Ustunlardagi uchta son: uchta alohida seriya. Build vaqti: faqat bizning kichik crate va `rustc-hash`, bog'liqliklar keshda edi.)

O'qish: (1) optimizatsiyasiz variant v1 da 3 baravar, v2 da 4.7 baravar sekin: `--release` bayrog'idan muhimi yo'q. (2) LTO va `codegen-units = 1` tezlikda farq ko'rsatmadi: diapazonlar kesishadi (v1: 456-553 ms va 510-558 ms) va virtual mashinada ±10% tebranish kuzatildi, shuning uchun "LTO tezlashtirdi" ham, "sekinlashtirdi" ham deb bo'lmaydi. (3) Kompilyatsiya vaqti 0.70 s dan 4.0 s ga oshdi: narx aniq, foyda isbotlanmagan. (4) Hajm esa aniq o'zgardi: 544 760 dan 456 832 gacha (-16%), strip va abort bilan 371 832 gacha (-32%). (5) Asosiy yutuq esa kodning o'zidan keldi: v1 dan v2 ga 2 baravar, hech bir flag bunga yaqin kelmadi. Bu aggregate dasturda ish asosan std (`split`, `parse`) va libc'da bajarilgani sababli LTO o'zgartira oladigan kod kam. Boshqa dasturda (ko'p kichik funksiyalar, crate'lar orasida chaqiruvlar) natija boshqacha bo'lishi mumkin: sinab ko'rish shart.

## Misol: o'zgarishni isbotlash tartibi

Haqiqiy loyihada bitta optimizatsiya shu tsiklga o'xshaydi:

1. `cargo bench -- --save-baseline before` (85-dars).
2. Profiling: callgrind yoki DHAT bilan issiq nuqta (86-dars).
3. Bitta o'zgarish: masalan, `to_string()` o'rniga `&str` qarzga olish.
4. `cargo bench -- --baseline before`: `change` ishonch oralig'i va p qiymat.
5. Testlar: natija o'zgarmagani (`cargo test`). Tezlashtirish noto'g'ri natija bersa, foydasiz.
6. Faqat 4 va 5 o'tsa, commit; commit xabariga o'lchov (oldin/keyin, sharoit) yozing.

`task`dagi `normalize` shu kichik yo'lni takrorlaydi: Cow bilan nusxani faqat kerak bo'lganda oladi, `with_capacity` bilan o'sishni yo'qotadi, testlar esa qiymatlar o'zgarmaganini tasdiqlaydi.

## Qachon qo'llamaslik kerak

- **Issiq bo'lmagan kodni optimallashtirmang.** Cow, lifetime'li struct'lar va manual buffer boshqaruvi kodni murakkablashtiradi. Profiling issiq nuqta ko'rsatmagan joyda oddiy `String` yaxshiroq.
- **Lifetime murakkabligi API'ga chiqmasin.** `HashMap<&str, _>` qaytaradigan funksiya chaqiruvchini kirish matnini tirik saqlashga majbur qiladi. Ichki hisoblashda foydali, ochiq API'da ko'pincha `String` ga o'tkazish ma'qul.
- **`FxHashMap`ni tashqi kalitlar uchun ishlatmang** (HashDoS).
- **LTO, `codegen-units = 1` va PGO'ni "sehr" deb qabul qilmang.** Bizning misolda tezlik farqi ko'rinmadi, kompilyatsiya esa 5.7 baravar sekinlashdi. CI vaqti ham resurs. Faqat o'lchov foyda ko'rsatganda qoldiring.
- **`target-cpu=native`ni deploy artefaktida ishlatmang**, agar build va production CPU'lari bir xil emasligiga ishonchingiz komil bo'lmasa.
- **`panic = "abort"`ni tokio servisida ehtiyotkorlik bilan.** Task ichidagi panic'ni ushlab, servisni ishda qoldirish o'rniga butun jarayon to'xtaydi. Ba'zi servislar uchun bu to'g'ri tanlov (orkestrator qayta ishga tushiradi), boshqalari uchun yo'q.

## Boshqa tillar bilan: Go va Node.js

Go'da bu muammolar ko'p holda boshqacha ko'rinadi: allocation'larni kompilyator escape analysis bilan hal qiladi, qolganini garbage collector tozalaydi, shuning uchun `-benchmem` allocation soni va GC bosimini ko'rsatadi, lekin `Vec::with_capacity` ga o'xshash `make([]T, 0, n)` ni qo'lda yozish ham xuddi shu o'sish xarajatini kamaytiradi. Rust'da allocation vaqti aniq ko'rinadi (GC pauza yo'q), shuning uchun optimizatsiya oldindan hisoblab bo'ladigan: har `to_string()` bitta malloc. Node.js'da `slice` yangi string qiymatini qaytaradi va uning ichki tasviri (nusxa yoki bo'lak) V8 ixtiyorida; Rust'da `&str` esa til darajasida kafolatlangan nusxasiz bo'lak.

## Xulosa

- Optimizatsiya tartibi: algoritm va ma'lumot tuzilmasi, allocation, I/O, hash, build sozlamalari. Har bosqichdan keyin o'lchov.
- Allocation'ni kamaytirish usullari: borrow qilish (`&str`), `with_capacity`, buffer'ni `clear()` bilan qayta ishlatish, `clone_from`, `Cow`. Bizning o'lchovda 3004 dan 4 gacha allocation va 1.78 baravar tezlik.
- `FxHashMap` bizda ~12% berdi, lekin faqat ishonchli kalitlar uchun: tashqi kalitlarda HashDoS xavfi bor.
- Release profile: `opt-level = 0` 3-4.7 baravar sekin; LTO va `codegen-units = 1` bizda tezlikni isbotlanmagan holda qoldirdi, kompilyatsiyani 0.7 s dan 4.0 s ga oshirdi, hajmni 16% kamaytirdi; `panic = "abort"` va `strip` hajmni yana kamaytirdi.
- Har optimizatsiya uchun: oldin/keyin o'lchov (85-dars), natija to'g'riligini tasdiqlovchi test, va murakkablikka arziydimi degan halol baho.
