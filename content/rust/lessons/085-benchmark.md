---
n: 85
slug: benchmark
title: "Benchmark: criterion va to'g'ri o'lchash"
summary: "Nega debug build'da va bitta Instant::now() bilan o'lchash yolg'on natija beradi, optimizer benchmark'ni qanday yo'q qilib yuboradi (black_box), criterion sample'lar, ishonch oralig'i, outlier va baseline bilan taqqoslashni qanday ishlatadi va natijani qanday o'qish kerak."
duration: 40
sources:
  - id: criterion
    note: "Criterion::default sozlamalari (sample_size, warm_up_time, measurement_time, confidence_level, significance_level, noise_threshold) va CLI bayroqlari (--save-baseline, --baseline, --profile-time, --noplot): crate 0.8.2 manba kodi va doc comment'lari; iter_batched va BatchSize"
  - id: perf-book
    note: "Benchmarking bo'limi: workload tanlash, metrikalar (wall-time, cycles, instruction count), 'mediocre benchmarking is better than none' tamoyili; Build Configuration bo'limida release build 10-100x tezroq ekani"
  - id: rust-std
    note: "std::hint::black_box hujjati: 'best-effort' kafolat, benchmark uchun mo'ljallangani; barqarorlashgan versiya 1.66"
quiz:
  - q: "Dasturchi `cargo run` bilan (debug build) ikkita parse variantini o'lchadi va variant B tezroq chiqdi. Nima uchun bu natijaga ishonib bo'lmaydi?"
    options:
      - "`Instant` debug build'da aniq emas, u to'g'ri qiymatni faqat release'da beradi"
      - "Optimizatsiyalar o'chiq: variantlar orasidagi nisbat release'da boshqacha bo'lishi mumkin"
      - "Debug sekinroq, lekin ikkala variant ham bir xil marta sekinlashadi, shu sababli nisbat saqlanadi"
      - "Debug build'da `black_box` ishlamaydi, shuning uchun ikkala variant ham o'chib ketadi"
    answer: 1
    explain: "perf-book release build debug'dan 10-100 marta tezroq bo'lishi mumkinligini aytadi, lekin asosiysi nisbatning o'zgarishi: optimizatsiya variantlarga turlicha ta'sir qiladi (masalan, ko'p abstraksiyali variant debug'da ancha sekin). Instant debug'da ham ishlaydi; nisbat doimiy bo'ladi degan taxmin noto'g'ri."
  - q: "`b.iter(|| { checksum(&data); })` 355 ps (pikosekund) ko'rsatdi, `b.iter(|| checksum(black_box(&data)))` esa 4.08 µs. Nega?"
    options:
      - "Birinchi variant natijani CPU keshidan oladi, ikkinchisi har safar asosiy xotiradan o'qiydi"
      - "criterion juda qisqa funksiyalar vaqtini noto'g'ri masshtablab, pikosekundlarda ko'rsatadi"
      - "`black_box` funksiyaga katta qo'shimcha yuk qo'shadi, shuning uchun haqiqiy vaqt 355 ps"
      - "Natija ishlatilmagani uchun optimizer hisobni butunlay olib tashlagan: bo'sh sikl o'lchangan"
    answer: 3
    explain: "`checksum` toza funksiya va natijasi tashlab yuborilgan, shuning uchun LLVM chaqiruvni o'chirishi mumkin. 355 ps bir sikl atrofidagi vaqt, 4096 bayt uchun imkonsiz. black_box kirishni 'noma'lum' qiladi va natijani 'ishlatilgan' deb ko'rsatadi, shunda haqiqiy ish o'lchanadi."
  - q: "10 ta sample: to'qqiztasi 100 ns atrofida, bittasi 5000 ns (OS boshqa jarayonga o'tgan). Qaysi statistika vaziyatni to'g'ri aks ettiradi?"
    options:
      - "O'rtacha (mean): u hamma sample'ni hisobga oladi, shuning uchun eng to'liq"
      - "Median: bitta juda katta chetga chiqqan qiymat uni deyarli o'zgartirmaydi"
      - "Maksimum: eng yomon holat funksiyaning haqiqiy tezligini ko'rsatadi"
      - "Minimum bilan maksimumning o'rtachasi: u ikkala chekkani muvozanatlaydi"
    answer: 1
    explain: "O'rtacha bitta outlier tufayli taxminan 590 ns ga ko'tariladi, median esa 100 ns da qoladi. Criterion ham shu sababli outlier'larni alohida hisoblaydi va ularni xabar qiladi. Maksimum jitter'ni o'lchaydi, funksiya tezligini emas."
  - q: "Criterion chiqishi: `change: [-5.2961% -1.2810% +2.8062%] (p = 0.56 > 0.05)`. Bu nimani anglatadi?"
    options:
      - "Kod 1.28% tezlashgan va bu ishonchli, chunki markaziy baho manfiy"
      - "Kod 5.3% gacha tezlashgan, chunki oraliqning birinchi chegarasi eng aniq"
      - "Farqni shovqindan ajratib bo'lmaydi: oraliq nolni kesadi va p > 0.05"
      - "O'lchov buzilgan: p 0.05 dan katta bo'lsa, benchmark natijasi yaroqsiz"
    answer: 2
    explain: "Oraliq [-5.3%, +2.8%] nolni kesib o'tadi va p = 0.56 > significance level (0.05): o'zgarish statistik jihatdan isbotlanmagan. Markaziy -1.28% shovqin darajasida. Faqat oraliq to'liq noldan bir tomonda bo'lib, p < 0.05 bo'lsa, 'improved' yoki 'regressed' deyiladi."
  - q: "Benchmark har iteratsiyada `Vec<String>` ni saralaydi (sort_unstable) va uni oldin clone qilish kerak. clone vaqti o'lchovga kirmasligi uchun nima ishlatiladi?"
    options:
      - "b.iter ichida clone qilib, natijadan clone vaqtini ayirib tashlash"
      - "black_box(ids.clone())"
      - "b.iter_batched(|| ids.clone(), |mut v| { v.sort_unstable(); v }, BatchSize::SmallInput)"
      - "clone'ni benchmark_group tashqarisida bir marta qilib, hammasini bitta Vec'da saralash"
    answer: 2
    explain: "iter_batched setup qismini (clone) vaqtga qo'shmaydi va har batch uchun yangi kirish beradi. Qo'lda ayirish noaniq (clone vaqti ham tebranadi). Bitta Vec'ni qayta saralash esa allaqachon saralangan ma'lumotni o'lchaydi, bu butunlay boshqa ish."
  - q: "Variant A: [204.70 ns, 213.61 ns, 222.51 ns]. Variant B: [113.64 ns, 118.28 ns, 123.76 ns] (ikkalasi ishonch oralig'i, bitta mashinada, bitta ishga tushirishda). Qaysi xulosa to'g'ri?"
    options:
      - "B tezroq ekani ishonchli, lekin 'ikki barobar' faqat shu sharoit uchun"
      - "Bitta ishga tushirishdagi oraliqlardan qaysi biri tezroqligini umuman bilib bo'lmaydi"
      - "A va B amalda teng, chunki ikkala oraliq ham kengligi 10 ns dan katta"
      - "B tezroq va shu nisbat har qanday mashinada hamda real servisda ham saqlanadi"
    answer: 0
    explain: "Oraliqlar uzoq, demak farq shovqin emas. Lekin natija bitta mashina, bitta workload (bitta qator) uchun; real servisda (keshlar, allocator holati, boshqa ish) nisbat boshqacha bo'lishi mumkin, shuning uchun mikro-benchmark'dan keyin real workload (aggregate) bilan tekshirish kerak. Nisbatni har qanday mashina va real servisga ko'chirish xuddi shu xatoga tushadi."
task:
  title: "Benchmark yordamchisini tuzating: median, black_box va shovqin chegarasi"
  prompt: |
    Jamoa criterion o'rnatishga ulgurmagan, shuning uchun oddiy o'lchash yordamchisi yozilgan. Kod kompilyatsiya bo'ladi, lekin uchta xato bor va testlar (`cargo test` yoki `rustc --test`) yiqiladi:

    1. `summarize` median o'rniga o'rtachani qaytaradi: bitta chetga chiqqan sample hamma narsani buzadi.
    2. `bench` funksiya natijasini ishlatmaydi: optimizer chaqiruvni olib tashlashi mumkin. Natijani `std::hint::black_box` orqali o'tkazing (kirish ham, chiqish ham).
    3. `classify` har qanday farqni "o'zgardi" deb hisoblaydi. `noise_threshold` (nisbiy, masalan 0.01 = 1%) dan kichik farqni `NoChange` deb qaytaring.

    `bench(warmup, iters, samples, f)` aniq `warmup + iters * samples` marta `f` ni chaqirishi va `samples` ta element (har biri iteratsiya boshiga o'rtacha ns) qaytarishi kerak. Imzolarni o'zgartirmang.
  lang: rust
  starter: |
    use std::time::Instant;

    #[derive(Debug, PartialEq)]
    pub enum Change {
        Improved,
        Regressed,
        NoChange,
    }

    pub fn summarize(samples: &[f64]) -> f64 {
        samples.iter().sum::<f64>() / samples.len() as f64
    }

    pub fn classify(old: f64, new: f64, noise_threshold: f64) -> Change {
        let _ = noise_threshold;
        if new < old {
            Change::Improved
        } else if new > old {
            Change::Regressed
        } else {
            Change::NoChange
        }
    }

    pub fn bench<F, R>(warmup: u32, iters: u32, samples: usize, mut f: F) -> Vec<f64>
    where
        F: FnMut() -> R,
    {
        for _ in 0..warmup {
            f();
        }
        let mut out = Vec::with_capacity(samples);
        for _ in 0..samples {
            let start = Instant::now();
            for _ in 0..iters {
                f();
            }
            out.push(start.elapsed().as_nanos() as f64 / f64::from(iters));
        }
        out
    }

    fn main() {
        let s = bench(10, 100, 5, || (0..1000u64).sum::<u64>());
        println!("{:?} -> {}", s.len(), summarize(&s) >= 0.0);
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn median_ignores_outlier() {
            assert_eq!(summarize(&[100.0, 101.0, 99.0, 5000.0, 100.0]), 100.0);
            assert_eq!(summarize(&[1.0, 2.0, 3.0, 4.0]), 2.5);
        }

        #[test]
        fn classify_uses_noise_threshold() {
            assert_eq!(classify(100.0, 100.5, 0.01), Change::NoChange);
            assert_eq!(classify(100.0, 99.5, 0.01), Change::NoChange);
            assert_eq!(classify(100.0, 60.0, 0.01), Change::Improved);
            assert_eq!(classify(100.0, 130.0, 0.01), Change::Regressed);
        }

        #[test]
        fn bench_calls_closure_exact_times() {
            let mut calls = 0u32;
            let out = bench(3, 10, 4, || {
                calls += 1;
                calls
            });
            assert_eq!(out.len(), 4);
            assert_eq!(calls, 3 + 10 * 4);
        }
    }
  solution: |
    use std::hint::black_box;
    use std::time::Instant;

    #[derive(Debug, PartialEq)]
    pub enum Change {
        Improved,
        Regressed,
        NoChange,
    }

    pub fn summarize(samples: &[f64]) -> f64 {
        let mut v = samples.to_vec();
        v.sort_by(|a, b| a.total_cmp(b));
        let mid = v.len() / 2;
        if v.len().is_multiple_of(2) {
            (v[mid - 1] + v[mid]) / 2.0
        } else {
            v[mid]
        }
    }

    pub fn classify(old: f64, new: f64, noise_threshold: f64) -> Change {
        let rel = (new - old) / old;
        if rel.abs() <= noise_threshold {
            Change::NoChange
        } else if rel < 0.0 {
            Change::Improved
        } else {
            Change::Regressed
        }
    }

    pub fn bench<F, R>(warmup: u32, iters: u32, samples: usize, mut f: F) -> Vec<f64>
    where
        F: FnMut() -> R,
    {
        for _ in 0..warmup {
            black_box(f());
        }
        let mut out = Vec::with_capacity(samples);
        for _ in 0..samples {
            let start = Instant::now();
            for _ in 0..iters {
                black_box(f());
            }
            out.push(start.elapsed().as_nanos() as f64 / f64::from(iters));
        }
        out
    }

    fn main() {
        let s = bench(10, 100, 5, || (0..black_box(1000u64)).sum::<u64>());
        println!("{:?} -> {}", s.len(), summarize(&s) >= 0.0);
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn median_ignores_outlier() {
            assert_eq!(summarize(&[100.0, 101.0, 99.0, 5000.0, 100.0]), 100.0);
            assert_eq!(summarize(&[1.0, 2.0, 3.0, 4.0]), 2.5);
        }

        #[test]
        fn classify_uses_noise_threshold() {
            assert_eq!(classify(100.0, 100.5, 0.01), Change::NoChange);
            assert_eq!(classify(100.0, 99.5, 0.01), Change::NoChange);
            assert_eq!(classify(100.0, 60.0, 0.01), Change::Improved);
            assert_eq!(classify(100.0, 130.0, 0.01), Change::Regressed);
        }

        #[test]
        fn bench_calls_closure_exact_times() {
            let mut calls = 0u32;
            let out = bench(3, 10, 4, || {
                calls += 1;
                calls
            });
            assert_eq!(out.len(), 4);
            assert_eq!(calls, 3 + 10 * 4);
        }
    }
  solutionNotes: |
    - Median: nusxa saralanadi (`total_cmp` NaN'da ham panic qilmaydi), juft sonda ikki o'rta element o'rtachasi olinadi. Bitta 5000 ns outlier natijani o'zgartirmaydi.
    - `black_box(f())` natijani "ishlatilgan" qiladi. Kirishni ham `black_box` bilan o'tkazish kerak (`main`dagi misolda `black_box(1000u64)`), aks holda optimizer doimiy kirish bo'yicha hisobni oldindan bajarishi mumkin. Bu "best-effort" kafolat, lekin benchmark uchun mo'ljallangan.
    - `classify` nisbiy farqni `noise_threshold` bilan solishtiradi. Criterion'ning default chegarasi 0.01 (1%): undan kichik farq shovqin hisoblanadi.
    - Yig'ilgan sample'lar soni va chaqiruvlar soni testda aniq tekshiriladi: warm-up o'lchovga kirmaydi, lekin bajariladi.
    - Bu yordamchi criterion o'rnini bosmaydi: u ishonch oralig'i, outlier tahlili va baseline saqlashni bermaydi. Maqsad mexanikani ko'rish.
  checklist:
    - "`summarize` median qaytaradi (juft va toq uzunlikda)"
    - "`bench` natijani `black_box` orqali o'tkazadi"
    - "`classify` noise_threshold ichidagi farqni `NoChange` deb qaytaradi"
    - "`bench` closure'ni aynan `warmup + iters * samples` marta chaqiradi"
    - "Testlar `cargo test` (yoki `rustc --test`) bilan o'tadi, imzolar o'zgarmagan"
---

## Muammo

Jamoa telemetriya qatorlarini parse qiladigan funksiyani "tezlashtirdi". Dasturchi `cargo run` bilan ikki variantni ishga tushirdi, orasiga `Instant::now()` qo'ydi, bir marta o'lchadi va "yangi variant 3 baravar tez" deb pull request ochdi. Production'da hech narsa o'zgarmadi. Sabablar uchta: o'lchash debug build'da bajarilgan, bitta o'lchov hech qanday ishonch oralig'ini bermaydi, natija ishlatilmagani uchun optimizer ish qismini olib tashlagan bo'lishi mumkin.

Performance ishida "his" eng qimmat xato manbai. Optimizatsiya kodni murakkablashtiradi, shuning uchun u haqiqiy foyda berganini o'lchov bilan isbotlash kerak. Bu dars o'lchashning o'zini to'g'ri qilishni o'rgatadi: nimani, qaysi build'da, qancha marta va qanday statistika bilan o'lchash. Keyingi darslar (86 va 87) o'lchangan bottleneck'ni topish va yo'qotishni ko'rsatadi, bu darsda esa o'lchov asbobi tayyorlanadi.

## Asosiy g'oya

### Nimani o'lchaymiz

The Rust Performance Book benchmarking'ni "ikki yoki undan ko'p dastur yoki bitta dasturning ikki versiyasini taqqoslash" deb ta'riflaydi: asosiy savol "bu o'zgarish tezlashtirdimi?". Buning uchun birinchi navbatda workload kerak. Eng yaxshisi real kirish ma'lumotlari, mikro-benchmark va stress test esa me'yorida foydali. Ikkinchi qaror metrika: wall-time foydalanuvchi sezadigan narsa, lekin tebranishi katta; kitob tsikllar yoki instruction count kabi barqarorroq metrikalarni muqobil sifatida tilga oladi (callgrind bilan instruction count'ni 86-darsda ko'ramiz). Kitobning muhim maslahati: mukammal setup izlab vaqt sarflamang, "o'rtacha benchmark benchmark'siz holatdan yaxshi".

Birinchi qoida: faqat release build. Kitobga ko'ra release build debug'dan 10-100 marta tezroq bo'lishi odatiy, lekin gap tezlikning o'zida emas. Debug'da iterator zanjirlari inline qilinmaydi, bounds-check'lar va overflow tekshiruvlari qoladi, shuning uchun ikki variant orasidagi nisbat ham o'zgaradi. `cargo bench` o'zining `bench` profilidan foydalanadi va u release'dan meros oladi, shuning uchun criterion benchmark'lari avtomatik optimizatsiyalangan.

### Bitta o'lchov nega yetmaydi

Zamonaviy mashinada bir xil kod ketma-ket ishga tushirilganda vaqt bir xil chiqmaydi: CPU chastotasi o'zgaradi, keshlar isiydi, OS boshqa jarayonni o'rtaga qo'yadi, virtual mashinada hypervisor ham aralashadi. Shuning uchun to'g'ri o'lchash quyidagilardan iborat:

- **Warm-up:** o'lchovdan oldin kodni bir necha soniya ishlatib, keshlar va chastotani barqarorlashtirish.
- **Ko'p sample:** har biri bir necha ming iteratsiyani qamrab olgan, masalan, 100 ta o'lchov.
- **Mustahkam statistika:** o'rtacha bitta chetga chiqqan qiymatda buziladi, median va ishonch oralig'i esa yo'q.

Buni kod bilan ko'rish oson. Quyidagi dastur ikki parse variantini bir xil natija berishiga tekshiradi (benchmark'dan oldin to'g'rilikni tasdiqlash shart: noto'g'ri, lekin tez kod "optimallashtirish" emas), so'ng o'rtacha bilan medianni bitta outlier bilan solishtiradi. Massiv o'lchov emas, hisob namunasi uchun o'ylab topilgan.

```rust run
use std::hint::black_box;

#[derive(Debug, PartialEq)]
struct Reading<'a> {
    device: &'a str,
    ts: u64,
    fuel: f32,
}

fn parse_split_vec(line: &str) -> Option<Reading<'_>> {
    let parts: Vec<&str> = line.split(',').collect();
    if parts.len() != 3 {
        return None;
    }
    Some(Reading {
        device: parts[0],
        ts: parts[1].parse().ok()?,
        fuel: parts[2].parse().ok()?,
    })
}

fn parse_iter(line: &str) -> Option<Reading<'_>> {
    let mut it = line.split(',');
    let device = it.next()?;
    let ts = it.next()?.parse().ok()?;
    let fuel = it.next()?.parse().ok()?;
    if it.next().is_some() {
        return None;
    }
    Some(Reading { device, ts, fuel })
}

fn mean(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

fn median(xs: &[f64]) -> f64 {
    let mut v = xs.to_vec();
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let mid = v.len() / 2;
    if v.len().is_multiple_of(2) {
        (v[mid - 1] + v[mid]) / 2.0
    } else {
        v[mid]
    }
}

fn main() {
    // 1. Benchmarkdan oldin: ikki variant bir xil natija beradimi?
    let lines = [
        "veh-0042,1767225600,37.5",
        "veh-0043,1767225601,12.0",
        "buzuq-qator",
        "veh-0044,1767225602,x",
        "veh-0045,1767225603,5.5,qo'shimcha",
    ];
    for line in lines {
        let a = parse_split_vec(black_box(line));
        let b = parse_iter(black_box(line));
        assert_eq!(a, b, "variantlar farq qildi: {line}");
        println!("{line:<36} -> {}", if a.is_some() { "ok" } else { "rad" });
    }

    // 2. Bitta chetga chiqqan sample o'rtachani buzadi, medianni deyarli yo'q.
    // Bu o'lchov emas: hisob namunasi uchun o'ylab topilgan massiv.
    let samples_ns = [
        100.0, 101.0, 99.0, 100.0, 102.0, 100.0, 98.0, 100.0, 101.0, 5000.0,
    ];
    println!("o'rtacha: {:.1} ns", mean(&samples_ns));
    println!("median:   {:.1} ns", median(&samples_ns));
}
```

```text
veh-0042,1767225600,37.5             -> ok
veh-0043,1767225601,12.0             -> ok
buzuq-qator                          -> rad
veh-0044,1767225602,x                -> rad
veh-0045,1767225603,5.5,qo'shimcha   -> rad
o'rtacha: 590.1 ns
median:   100.0 ns
```

Bitta 5000 ns qiymat o'rtachani 100 dan 590 ga ko'tardi, median esa 100 da qoldi.

### black_box: optimizer bilan kurash

Kompilyator "natijasi ishlatilmaydigan toza hisob"ni o'chirishga haqli. Benchmark aynan shunday kod: biz natijani o'qimaymiz, faqat vaqtni o'lchaymiz. `std::hint::black_box` (Rust 1.66 dan barqaror) shu uchun mo'ljallangan: u qiymatni o'zgartirmay qaytaradi, lekin kompilyatorga uning bilan "har qanday ruxsat etilgan ishni" qilish mumkinligini ko'rsatadi, shuning uchun kirishni oldindan hisoblab bo'lmaydi va natijani tashlab bo'lmaydi. Hujjat ochiq aytadi: kafolat "best-effort", ya'ni platforma va backend'ga qarab ta'siri farq qiladi; shuning uchun u benchmark uchun, to'g'rilik yoki xavfsizlik (masalan, constant-time kriptografiya) uchun emas.

Buni criterion bilan o'zim o'lchadim (sharoit pastda). Bitta funksiya, uch xil yozilish:

```rust
fn checksum(data: &[u8]) -> u64 {
    data.iter().fold(0u64, |h, &b| h.wrapping_mul(31).wrapping_add(b as u64))
}
// data = vec![7u8; 4096]
```

| Benchmark | Vaqt |
|---|---|
| natija ishlatilmaydi, `checksum(&data);` | 355.27 ps |
| kirish doimiy massiv, `checksum(&[7u8; 4096])` | 629.55 ns |
| `checksum(black_box(&data))` | 4.0787 µs |

4096 baytni 355 pikosekundda (bir CPU sikli atrofida) ishlash mumkin emas: birinchi variant bo'sh sikl o'lchagan. Ikkinchisi ham haqiqiy ishdan ancha tez chiqdi: kirish compile-time'da ma'lum bo'lgani uchun kompilyator hisobning bir qismini soddalashtirgan, biz esa real, noma'lum ma'lumotdagi tezlikni bilmoqchimiz. Faqat uchinchisi ishonchli. Mikrosekund o'rniga pikosekund ko'rsangiz, birinchi shubha: optimizer ishni yo'q qilgan.

### criterion tuzilishi

Criterion `cargo bench` uchun statistik harness. `Cargo.toml`da `harness = false` yoziladi (aks holda standart libtest harness mavjud `main`ni bosib ketadi):

```toml
[dev-dependencies]
criterion = "0.8.2"

[[bench]]
name = "parse"
harness = false
```

Benchmark qilinadigan kod kutubxona crate'ida bo'lishi kerak (`src/lib.rs`), `benches/` papkadagi fayl esa uni import qiladi (bizning crate nomi `m10bench`). Biz o'lchaydigan ikki variant: `parse_v1` har qatorda `Vec<&str>` yig'adi va `device` uchun `String` yaratadi, `parse_v2` esa iterator bilan `&str` ni qarzga oladi.

```rust
#[derive(Debug, Clone, PartialEq)]
pub struct Reading {
    pub device: String,
    pub ts: u64,
    pub lat: f64,
    pub lon: f64,
    pub fuel: f32,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ReadingRef<'a> {
    pub device: &'a str,
    pub ts: u64,
    pub lat: f64,
    pub lon: f64,
    pub fuel: f32,
}

/// Sodda variant: Vec<&str> va har qator uchun String.
pub fn parse_v1(line: &str) -> Option<Reading> {
    let parts: Vec<&str> = line.split(',').collect();
    if parts.len() != 5 {
        return None;
    }
    Some(Reading {
        device: parts[0].to_string(),
        ts: parts[1].parse().ok()?,
        lat: parts[2].parse().ok()?,
        lon: parts[3].parse().ok()?,
        fuel: parts[4].parse().ok()?,
    })
}

/// Borrow qiladigan variant: allocation yo'q.
pub fn parse_v2(line: &str) -> Option<ReadingRef<'_>> {
    let mut it = line.split(',');
    let device = it.next()?;
    let ts = it.next()?.parse().ok()?;
    let lat = it.next()?.parse().ok()?;
    let lon = it.next()?.parse().ok()?;
    let fuel = it.next()?.parse().ok()?;
    if it.next().is_some() {
        return None;
    }
    Some(ReadingRef {
        device,
        ts,
        lat,
        lon,
        fuel,
    })
}
```

Endi benchmark fayli (`benches/parse.rs`). `bench_function` bitta o'lchov, `benchmark_group` tegishli o'lchovlarni birlashtiradi, `BenchmarkId` va `Throughput` esa kirish hajmi bo'yicha parametrlashtirilgan o'lchov va "elementlar/soniya" hisobini beradi:

```rust
use criterion::{BatchSize, BenchmarkId, Criterion, Throughput, criterion_group, criterion_main};
use m10bench::*;
use std::hint::black_box;

fn bench_parse(c: &mut Criterion) {
    let line = "veh-0042,1767225600,41.311081,69.240562,37.5";
    let mut g = c.benchmark_group("parse_line");
    g.bench_function("v1_vec_string", |b| b.iter(|| parse_v1(black_box(line))));
    g.bench_function("v2_borrowed", |b| b.iter(|| parse_v2(black_box(line))));
    g.finish();
}

fn bench_sort(c: &mut Criterion) {
    let ids: Vec<String> = (0..5_000u32)
        .map(|i| format!("veh-{:04}", i.wrapping_mul(7919) % 500))
        .collect();
    c.bench_function("sort_ids", |b| {
        // clone() vaqti o'lchovga kirmaydi: har iteratsiyaga yangi nusxa beriladi
        b.iter_batched(
            || ids.clone(),
            |mut v| {
                v.sort_unstable();
                v
            },
            BatchSize::SmallInput,
        )
    });
}

criterion_group!(benches, bench_parse, bench_sort);
criterion_main!(benches);
```

`b.iter(|| ...)` closure'ning qaytargan qiymati ham criterion tomonidan `black_box`dan o'tkaziladi, lekin kirishni o'zingiz `black_box` bilan o'rashingiz kerak. `iter_batched` har iteratsiya uchun yangi kirishni setup closure'dan oladi va setup vaqtini hisobga qo'shmaydi. `BatchSize::SmallInput` ko'pchilik hollar uchun to'g'ri; hujjatga ko'ra juda katta kirishlarda `LargeInput`, resursga bog'liq (masalan, fayl handle) holda `PerIteration` ishlatiladi, lekin u o'lchov xarajatini ancha oshiradi.

Ishga tushirish: `cargo bench`. Muayyan benchmark uchun: `cargo bench --bench parse -- parse_line`. CI'da faqat "kod kompilyatsiya bo'ladi va panic qilmaydi" tekshiruvi uchun `cargo bench -- --test` benchmark'larni bir marta ishlatib, o'lchamaydi.

## Chuqurroq: natijani o'qish

Sharoit: Rust 1.100.1, `cargo bench` (release profili), criterion 0.8.2 default sozlamalari (warm-up 3 s, 100 sample, o'lchov 5 s, ishonch darajasi 0.95), Intel Xeon 2.30 GHz, 4 vCPU, 16 GB RAM virtual mashina. Natija:

```text
parse_line/v1_vec_string
                        time:   [204.70 ns 213.61 ns 222.51 ns]
Found 1 outliers among 100 measurements (1.00%)
  1 (1.00%) high mild
parse_line/v2_borrowed  time:   [113.64 ns 118.28 ns 123.76 ns]
Found 2 outliers among 100 measurements (2.00%)
  1 (1.00%) high mild
  1 (1.00%) high severe
```

O'qish qoidalari:

- `time: [pastki o'rta yuqori]`: o'rtadagi son bir iteratsiya uchun eng yaxshi baho, chekkalari ishonch oralig'i (default 95%). Ikki variantning oraliqlari kesishmasa (bizda 204-222 va 113-123), farq shovqin emasligiga ishonchimiz yuqori. Kesishsa, xulosa chiqarmang: ko'proq sample yoki barqarorroq mashina kerak.
- **Outlier'lar:** criterion sample'larni kvartillar bo'yicha tekshiradi (1.5 IQR chegarasidan tashqari "mild", undan uzoq "severe" deb belgilaydi). Ko'p outlier mashina shovqinidan dalolat beradi. Quyidagi 100 ming qatorli aggregate benchmark'ida 20% outlier chiqdi: bu virtual mashinada kutiladigan holat, shuning uchun absolyut sonlarga emas, bir xil sharoitdagi nisbatga ishoning.
- **Run-to-run farq:** aynan `parse_v1` boshqa ishga tushirishda (o'lchov vaqti 3 s) 166.15 ns chiqdi, birinchi ishga tushirishdagi 213.61 ns bilan solishtiring. Bitta kod, ikki natija: faqat bitta mashinadagi bitta ishga tushirishning ichidagi oraliq emas, ishga tushirishlar orasidagi tebranish ham bor. Taqqoslashni bir sessiyada, bir xil sharoitda qiling.

### Baseline bilan taqqoslash

O'zgarishni "oldin/keyin" isbotlashning to'g'ri yo'li baseline. Criterion natijani nom bilan saqlaydi va keyingi ishga tushirishda shu bilan solishtiradi:

```text
cargo bench -- --save-baseline before        # o'zgartirishdan oldin
# ... kodni o'zgartirish (bizda: parse_v1 -> parse_v2) ...
cargo bench -- --baseline before             # solishtirish
```

Haqiqiy chiqish (bir xil benchmark nomi, `parse_current`):

```text
parse_current           time:   [104.67 ns 107.88 ns 111.43 ns]
                        change: [-43.905% -41.247% -38.598%] (p = 0.00 < 0.05)
                        Performance has improved.
```

Criterion ikki sample to'plamini bootstrap bilan solishtiradi: `significance_level` (default 0.05) va `noise_threshold` (default 0.01, ya'ni 1%) dan kichik o'zgarishni "No change" deb hisoblaydi. Shuning uchun oraliq nolni kesib o'tsa yoki p qiymat 0.05 dan katta bo'lsa, tezlashdi deb aytmang. Bundan tashqari `--profile-time <soniya>` bayrog'i benchmark'ni tahlilsiz, faqat berilgan vaqt davomida aylantiradi: profiler ostida ishga tushirish uchun (86-dars).

### Mikro-benchmark chegarasi

Bitta qatorni parse qilish 213 ns dan 118 ns ga tushdi. Lekin servis uchun muhimi butun oqim: yuz ming qatorni aggregate qilish. Shu sababli `aggregate_v1/v2/v3_fx` benchmark'lari ham yozilgan (`Throughput::Elements` va 1 000 hamda 100 000 qatorli kirish bilan; funksiyalarning o'zi 86 va 87-darslarda ko'rsatiladi):

| Variant | 1 000 qator | 100 000 qator |
|---|---|---|
| v1: `Vec`, `String`, `HashMap<String, _>` | 373.48 µs | 26.160 ms |
| v2: borrowed `&str` kalit | 157.18 µs | 14.696 ms |
| v3: v2 + `FxHashMap` | 134.77 µs | 12.979 ms |

(Har katakda criterion'ning o'rtadagi bahosi; 100 ming qatorda v1 uchun oraliq 25.355-27.069 ms, v2 uchun 14.125-15.307 ms.) Mikro-benchmark 1.8x berdi, butun aggregate 1.8x. Bu mos tushdi, lekin har doim shunday bo'lmaydi: keshlar, allocator holati va hash jadval o'sishi mikro-darajada ko'rinmaydi. Qoida: mikro-benchmark gipotezani tez tekshiradi, qaror esa real workload'dagi o'lchovga asoslanadi.

## Misol: o'z o'lchash yordamchisi

`task`dagi yordamchi criterion'ning mexanikasini kichraytirilgan ko'rinishda takrorlaydi: warm-up, sample'lar, `black_box`, median va shovqin chegarasi. U criterion o'rnini bosmaydi (ishonch oralig'i va outlier tahlili yo'q), lekin ichki tuzilishni ko'rsatadi:

```rust
use std::hint::black_box;
use std::time::Instant;

pub fn bench<F, R>(warmup: u32, iters: u32, samples: usize, mut f: F) -> Vec<f64>
where
    F: FnMut() -> R,
{
    for _ in 0..warmup {
        black_box(f());
    }
    let mut out = Vec::with_capacity(samples);
    for _ in 0..samples {
        let start = Instant::now();
        for _ in 0..iters {
            black_box(f());
        }
        out.push(start.elapsed().as_nanos() as f64 / f64::from(iters));
    }
    out
}
```

Har sample `iters` ta iteratsiyaning umumiy vaqtini o'lchaydi va bo'ladi: bitta chaqiruv uchun `Instant::now()` chaqirishning o'zi (o'nlab nanosekund) o'lchovdan katta bo'lib ketardi. Criterion shu sababli iteratsiya sonini avtomatik tanlaydi (warm-up bosqichida taxmin qilib). Funksiya natijasi `black_box`dan o'tadi, ya'ni optimizer chaqiruvni tashlab yubora olmaydi.

## Qachon qo'llamaslik kerak

- **Hali profiling qilinmagan kodni mikro-optimizatsiya qilmang.** Servisning 80% vaqti bazada bo'lsa, parse'ni 2 barobar tezlashtirish p99 ga sezilarli ta'sir qilmaydi. Avval profiling (86-dars), keyin benchmark.
- **Shovqinli mashinada nozik farqlarni qidirmang.** Virtual mashina yoki bir nechta jarayon ishlayotgan noutbukda 3-5% farqni ushlab bo'lmaydi. Bunday farq kerak bo'lsa, instruction count (callgrind) kabi barqaror metrika yoki maxsus benchmark mashina kerak; CI'da wall-time bo'yicha qat'iy "regressiya" qoidasi ko'pincha yolg'on signal beradi.
- **Async va I/O'ni criterion bilan sodda o'lchamang.** Tarmoq va disk benchmark'i boshqa asboblar va boshqa metrikalarni talab qiladi (load test, latency taqsimoti). Criterion CPU-bound kod uchun eng qulay.
- **Natijani universal deb qabul qilmang.** Bu darsdagi sonlar bitta mashina, bitta kirish ma'lumoti va Rust 1.100.1 uchun. Boshqa CPU'da nisbat o'zgarishi mumkin.

## Boshqa tillar bilan: Go va Node.js

Go'da benchmark til bilan birga keladi: `func BenchmarkX(b *testing.B)` ichida `for b.Loop()` (yoki eski `b.N`) sikli, `go test -bench` va `benchstat` bilan taqqoslash. Rust'da standart `#[bench]` faqat nightly'da (perf-book shuni eslatadi), shuning uchun criterion yoki divan kabi crate ishlatiladi. Node.js'da `console.time` yoki `performance.now()` keng tarqalgan, lekin JIT'ning warm-up'i va deoptimizatsiyasi tufayli ularning xavfi Rust'dagidan katta: tinchlantiruvchi tomoni shuki, Rust ahead-of-time kompilyatsiya qilinadi, shuning uchun warm-up asosan CPU va keshlar uchun kerak, JIT uchun emas. Tuzoq esa Go va Node.js'da ham bir xil: natija ishlatilmasa, optimizer ishni olib tashlashi mumkin.

## Xulosa

- O'lchash faqat release build'da (`cargo bench`), bir xil sharoitda, real workload'ga yaqin ma'lumot bilan bajariladi; debug build nisbatni ham o'zgartiradi.
- Bitta `Instant::now()` o'lchovi yetarli emas: warm-up, ko'p sample va median/ishonch oralig'i kerak.
- `std::hint::black_box` (1.66 dan) kirishni va natijani optimizerdan yashiradi; pikosekund natija optimizer ishni yo'q qilganidan dalolat beradi.
- criterion: `harness = false`, `bench_function`, `benchmark_group`, `BenchmarkId`, `Throughput`, `iter_batched`; natijada oraliq, outlier'lar va `--save-baseline`/`--baseline` bilan p qiymatli taqqoslash.
- Mikro-benchmark gipoteza uchun, qaror real workload o'lchovi va profiling asosida qabul qilinadi.
