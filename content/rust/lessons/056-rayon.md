---
n: 56
slug: rayon
title: "Data parallelism: rayon va ishni bo'lish"
summary: "Ma'lumotni parallel qayta ishlash uchun rayon: par_iter va uning ketma-ket iterator bilan farqi, reduce va fold, join va scope, work stealing, thread pool sozlash, closure'larning Send/Sync talablari, ishni bo'lish granulyarligi va parallelizm foyda bermaydigan holatlar."
duration: 50
sources:
  - id: rayon
    note: "rayon va rayon-core hujjatlari: crate umumiy tavsifi, ParallelIterator (reduce, fold, collect, with_min_len), join (work stealing), scope, ThreadPoolBuilder, RAYON_NUM_THREADS"
  - id: rust-std
    note: "std::thread::available_parallelism va thread::scope: rayon'ning asosiy g'oyasi qurilgan vositalar"
  - id: perf-book
    note: "Parallelism bo'limi (Rust Performance Book): parallelizm hamma holatda ham foyda bermasligi va o'lchash zarurati haqida umumiy tavsiya"
quiz:
  - q: "`v.par_iter().for_each(|x| total += x)` (bunda `let mut total = 0;`) nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "rayon'da for_each yo'q, parallel iterator faqat `map` va `sum` beradi"
      - "`total` uchun tip yozilmagan, parallel kodda compiler uni aniqlay olmaydi"
      - "par_iter qiymatlarni ko'chirib oladi, keyin `v` qarzda qololmaydi"
      - "Closure `Fn + Sync` bo'lishi shart, u tashqi `total` ni o'zgartira olmaydi"
    answer: 3
    explain: "Parallel iterator closure'lari bir vaqtda ko'p thread'dan chaqiriladi, shuning uchun FnMut emas, Fn va Send/Sync talab qilinadi. Umumiy o'zgaruvchiga yozish data race bo'lardi, compiler uni E0596 bilan to'xtatadi. Yig'ish uchun sum, reduce yoki fold+reduce: har bo'lak o'z qiymatini yig'adi."
  - q: "`par_iter().reduce(|| identity, op)` natijasi to'g'ri va deterministik bo'lishi uchun `op` qanday xususiyatga ega bo'lishi kerak?"
    options:
      - "Komutativ bo'lishi yetarli: guruhlash tartibi natijaga baribir ta'sir qilmaydi"
      - "Assotsiativ bo'lishi, identity esa haqiqiy neytral element bo'lishi shart"
      - "Butun sonlar bilan ishlashi kifoya: identity istalgan boshlang'ich qiymat"
      - "Maxsus talab yo'q: rayon bo'laklarni kirish tartibida ketma-ket birlashtiradi"
    answer: 1
    explain: "Rayon ishni bo'laklarga bo'ladi va natijalarni daraxt shaklida birlashtiradi: bo'laklash har ishga tushirishda farq qilishi mumkin. Shuning uchun op assotsiativ bo'lishi kerak (hujjat: aks holda natija noaniq), identity() esa har bo'lak uchun boshlang'ich qiymat va haqiqiy identity bo'lishi shart. f64 qo'shish aniq assotsiativ emas, shuning uchun suzuvchi nuqtali yig'indi ishga tushirishlar orasida biroz farq qilishi mumkin."
  - q: "`rayon::join(|| a(), || b())` nima qiladi?"
    options:
      - "Har chaqiruvda ikkita yangi OS thread yaratib, ularni join qiladi"
      - "Doim avval `a`, keyin `b` ni joriy thread'da ketma-ket bajaradi"
      - "Ikkalasini bajaradi; bo'sh worker ikkinchisini o'g'irlashi mumkin"
      - "Ikkalasini poygaga qo'yib, birinchi tugaganining natijasini qaytaradi"
    answer: 2
    explain: "join pool'ning tayyor worker thread'laridan foydalanadi: birinchi closure joriy thread'da, ikkinchisi boshqa bo'sh worker tomonidan olinishi mumkin (work stealing); bo'sh worker bo'lmasa joriy thread o'zi ketma-ket bajaradi. Yangi OS thread yaratilmaydi, shuning uchun xarajat kam. Ikkala closure tugagach ikkala natija qaytadi."
  - q: "Servisda har so'rov uchun 50 ta elementlik ro'yxat `par_iter().map(oddiy_hisob).sum()` bilan hisoblanadi va tezlik pasaydi. Nega?"
    options:
      - "Rayon umuman sekin kutubxona: u oddiy iteratordan hech qachon o'zolmaydi"
      - "Ish juda kichik: parallel xarajat foydadan ko'proq bo'lib qoladi"
      - "`sum()` parallel ishlamaydi: elementlarni lock bilan bittalab qo'shadi"
      - "par_iter har so'rovda yadrolar soniga teng yangi OS thread yaratadi"
    answer: 1
    explain: "Parallelizm ish miqdori yetarlicha katta bo'lgandagina foyda beradi: ishni bo'lish, worker'larni uyg'otish va natijalarni birlashtirish xarajati bor. Darsdagi o'lchovda 100 elementli oddiy yig'indi ketma-ket 50 ns, parallel 10 204 ns oldi (4 yadroli mashina, --release). Kichik kirishlarda ketma-ket iterator ishlating va avval o'lchang."
  - q: "`par_iter().map(f).collect::<Vec<_>>()` natijasidagi elementlar tartibi qanday?"
    options:
      - "Tasodifiy: qaysi thread oldin tugatsa, o'sha natija oldinga tushadi"
      - "Kirish tartibi saqlanadi: natija elementlari o'z indeksi bo'yicha yig'iladi"
      - "Teskari: work stealing bo'laklarni oxiridan boshlab `Vec` ga qo'shadi"
      - "Tartib kafolatlanmaydi, uni tiklash uchun keyin `sort()` chaqirish kerak"
    answer: 1
    explain: "Rayon'ning indexed iterator'lari (slice, Vec, range) natijani kirish tartibida yig'adi: darsdagi dastlabki besh element asl tartibda chiqadi. Lekin `for_each` bajarilish tartibi, `par_bridge` va `find_any` kabi amallar tartibni kafolatlamaydi."
  - q: "Quyidagilardan qaysi vazifa uchun rayon mos EMAS?"
    options:
      - "Million elementli massivdagi og'ir matematik hisob-kitob"
      - "Katta ro'yxatni `par_sort` yordamida parallel saralash"
      - "Ko'p faylni parallel qayta ishlash, har biriga og'ir hisob"
      - "Minglab tarmoq so'rovlari javobini kutish (I/O-bound ish)"
    answer: 3
    explain: "Rayon CPU-bound ish uchun: pool o'lchami yadro soniga teng. I/O kutadigan vazifalar worker'larni kutishda band qiladi va pool boshqa ishni bajara olmay qoladi. Tarmoq I/O uchun async (57-66 darslar) mos."
task:
  title: "Parallel statistika: reduce uchun identity va assotsiativ birlashtirish"
  prompt: |
    `summarize` telemetriya tezliklari bo'yicha statistikani (`count`, `sum`, `max`) ketma-ket hisoblaydi. Starter kodi to'g'ri ishlaydi, lekin bitta thread'da.

    Vazifa: `summarize`ni rayon bilan parallel qiling: `speeds.par_iter()` ustida har elementni `Stats::of` bilan `Stats`ga aylantirib, `reduce(|| Stats::EMPTY, Stats::merge)` bilan birlashtiring. Juda mayda bo'laklar xarajatini kamaytirish uchun `with_min_len(1024)` ishlating. Natija ketma-ket versiya bilan bir xil bo'lishi kerak (bo'sh kirish uchun ham). `Stats` va uning metodlariga tegmang: `merge` assotsiativ va `EMPTY` identity ekanini tushuning (nega reduce uchun shu talab qilinadi). Starter'ga `rayon` import'ini qo'shishni unutmang.
  lang: rust
  starter: |
    #[derive(Debug, Clone, Copy, PartialEq)]
    pub struct Stats {
        pub count: u64,
        pub sum: u64,
        pub max: u32,
    }

    impl Stats {
        pub const EMPTY: Stats = Stats {
            count: 0,
            sum: 0,
            max: 0,
        };

        pub fn of(speed: u32) -> Stats {
            Stats {
                count: 1,
                sum: u64::from(speed),
                max: speed,
            }
        }

        pub fn merge(self, other: Stats) -> Stats {
            Stats {
                count: self.count + other.count,
                sum: self.sum + other.sum,
                max: self.max.max(other.max),
            }
        }
    }

    pub fn summarize(speeds: &[u32]) -> Stats {
        // TODO: rayon bilan parallel qiling
        let mut acc = Stats::EMPTY;
        for &v in speeds {
            acc = acc.merge(Stats::of(v));
        }
        acc
    }

    fn main() {
        let speeds: Vec<u32> = (0..200_000).map(|i| 30 + (i * 17) % 100).collect();
        println!("{:?}", summarize(&speeds));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        fn sequential(speeds: &[u32]) -> Stats {
            speeds
                .iter()
                .fold(Stats::EMPTY, |a, &v| a.merge(Stats::of(v)))
        }

        #[test]
        fn matches_sequential() {
            let speeds: Vec<u32> = (0..100_000).map(|i| 30 + (i * 31) % 111).collect();
            assert_eq!(summarize(&speeds), sequential(&speeds));
        }

        #[test]
        fn empty_input() {
            assert_eq!(summarize(&[]), Stats::EMPTY);
        }

        #[test]
        fn single_item() {
            assert_eq!(summarize(&[88]), Stats::of(88));
        }
    }
  solution: |
    use rayon::prelude::*;

    #[derive(Debug, Clone, Copy, PartialEq)]
    pub struct Stats {
        pub count: u64,
        pub sum: u64,
        pub max: u32,
    }

    impl Stats {
        pub const EMPTY: Stats = Stats {
            count: 0,
            sum: 0,
            max: 0,
        };

        pub fn of(speed: u32) -> Stats {
            Stats {
                count: 1,
                sum: u64::from(speed),
                max: speed,
            }
        }

        pub fn merge(self, other: Stats) -> Stats {
            Stats {
                count: self.count + other.count,
                sum: self.sum + other.sum,
                max: self.max.max(other.max),
            }
        }
    }

    pub fn summarize(speeds: &[u32]) -> Stats {
        speeds
            .par_iter()
            .with_min_len(1024)
            .map(|&v| Stats::of(v))
            .reduce(|| Stats::EMPTY, Stats::merge)
    }

    fn main() {
        let speeds: Vec<u32> = (0..200_000).map(|i| 30 + (i * 17) % 100).collect();
        println!("{:?}", summarize(&speeds));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        fn sequential(speeds: &[u32]) -> Stats {
            speeds
                .iter()
                .fold(Stats::EMPTY, |a, &v| a.merge(Stats::of(v)))
        }

        #[test]
        fn matches_sequential() {
            let speeds: Vec<u32> = (0..100_000).map(|i| 30 + (i * 31) % 111).collect();
            assert_eq!(summarize(&speeds), sequential(&speeds));
        }

        #[test]
        fn empty_input() {
            assert_eq!(summarize(&[]), Stats::EMPTY);
        }

        #[test]
        fn single_item() {
            assert_eq!(summarize(&[88]), Stats::of(88));
        }
    }
  solutionNotes: |
    - `reduce` rayon'ga ishni bo'laklarga bo'lish, har bo'lakni `identity()`dan boshlab yig'ish va natijalarni daraxt shaklida birlashtirishni topshiradi. Bo'laklash ishga tushirishlar orasida farq qilishi mumkin, shuning uchun `merge` assotsiativ, `EMPTY` esa haqiqiy identity bo'lishi shart: `count` va `sum` qo'shish, `max` esa `max` assotsiativ va `0` ularning identity'si (tezliklar manfiy emas).
    - `with_min_len(1024)` har bo'lak kamida 1024 element bo'lishini ta'minlaydi: juda mayda bo'laklarda ishni bo'lish xarajati foydadan oshib ketadi.
    - Yig'ish o'zgaruvchisi (`acc`) tashqarida emas: har bo'lak o'z `Stats`ini hosil qiladi. Tashqi `let mut acc` ga `for_each` ichidan yozish E0596 berardi (closure `Fn + Sync`).
    - Natija butun sonlar ustida bo'lgani uchun deterministik. Suzuvchi nuqtali `sum` bilan reduce qilinsa, qo'shish tartibi o'zgargani sababli natija ishga tushirishlar orasida biroz farq qilishi mumkin.
    - Bo'sh kirishda `reduce` `identity()`ni qaytaradi: `Stats::EMPTY`.
  checklist:
    - "`summarize` `par_iter` va `reduce` bilan parallel"
    - "`reduce`ga identity sifatida `|| Stats::EMPTY` berilgan"
    - "`with_min_len` ishlatilgan"
    - "Natija ketma-ket versiya bilan bir xil, bo'sh va bitta elementli kirishlar ham to'g'ri"
    - "`Stats` va `merge` o'zgartirilmagan"
---

## Muammo

49-darsda `thread::scope` bilan ishni qo'lda bo'ldik: bo'laklarga ajratdik, har biriga thread berdik, natijalarni yig'dik. Bu ishlaydi, lekin kod ko'p va uchta qaror sizning zimmangizda: nechta thread, ishni qanday bo'lish, natijani qanday birlashtirish. Million nuqtali GPS jurnalidan statistika hisoblash kabi oddiy vazifada ham bu takrorlanadi. Yana: bo'laklar bir xil og'irlikda bo'lmasa (ba'zi mashinalarning yozuvlari ko'p), bir thread tugab, qolganlari ishlayveradi va yadrolar bo'sh turadi.

`rayon` bu vazifa uchun: ma'lumotni parallel qayta ishlash (data parallelism). Uning g'oyasi sodda: ketma-ket iteratorni (`iter()`) parallel iteratorga (`par_iter()`) almashtirasiz, qolgan kod deyarli o'zgarmaydi. Rayon hujjati o'zini shunday ta'riflaydi: ketma-ket hisoblashni parallelga aylantirishni osonlashtiradigan kutubxona, data race'siz bajarilishni kafolatlaydi va ish hajmiga qarab parallelizmdan foydalanadi. Bu "kafolat" 50-darsdagi Send/Sync qoidalaridan keladi: rayon closure'laringizga o'sha trait'larni talab qiladi.

Bu dars `par_iter`ni, uning asosiy amallarini (`map`, `filter`, `reduce`, `fold`), `join` va `scope`ni, work stealing g'oyasini, thread pool sozlashni va eng muhimi, parallelizm foyda bermaydigan holatlarni o'rgatadi. `Cargo.toml`: `rayon = "1.12"`.

## Asosiy g'oya

### par_iter: iteratorni parallel qilish

`use rayon::prelude::*;` `par_iter()` (`&T` uchun), `par_iter_mut()` (`&mut T`) va `into_par_iter()` (qiymat egaligi bilan) metodlarini beradi. Ular `Vec`, slice, range, `HashMap` va boshqa kolleksiyalarda ishlaydi. Keyin 42-43 darslardagi tanish amallar: `map`, `filter`, `sum`, `count`, `max`, `collect`, `any`, `all`, `fold`, `reduce`. Rayon kolleksiyani bo'laklarga bo'ladi, bo'laklarni pool'dagi worker thread'lariga taqsimlaydi va natijalarni birlashtiradi.

Quyidagi misol 100 000 ta safar yozuvini ketma-ket va parallel hisoblab solishtiradi, so'ng `filter().count()`, `map().max()`, tartibni saqlaydigan `collect` va `fold` + `reduce` (mashina bo'yicha jami masofa) ni ko'rsatadi:

```rust run
use rayon::prelude::*;

#[derive(Debug, Clone)]
struct Trip {
    vehicle: u32,
    distance_km: u32,
    max_speed: u32,
}

fn main() {
    let trips: Vec<Trip> = (0..100_000u32)
        .map(|i| Trip {
            vehicle: i % 50,
            distance_km: 5 + (i * 7) % 120,
            max_speed: 40 + (i * 13) % 90,
        })
        .collect();

    // Ketma-ket va parallel natijalar bir xil bo'lishi kerak.
    let seq_total: u64 = trips.iter().map(|t| u64::from(t.distance_km)).sum();
    let par_total: u64 = trips.par_iter().map(|t| u64::from(t.distance_km)).sum();
    println!(
        "jami masofa: {par_total} (ketma-ket bilan teng: {})",
        seq_total == par_total
    );

    let speeding = trips.par_iter().filter(|t| t.max_speed > 110).count();
    println!("tezlikni oshirgan safarlar: {speeding}");

    let fastest = trips.par_iter().map(|t| t.max_speed).max().unwrap();
    println!("eng yuqori tezlik: {fastest}");

    // map + collect: natija tartibi asl tartib bilan bir xil.
    let first_five: Vec<u32> = trips
        .par_iter()
        .map(|t| t.distance_km * 2)
        .take(5)
        .collect();
    println!("dastlabki besh: {first_five:?}");

    // fold + reduce: har bo'lak o'z yig'indisini yig'adi, keyin birlashtiriladi.
    let per_vehicle = trips
        .par_iter()
        .fold(
            || vec![0u64; 50],
            |mut acc, t| {
                acc[t.vehicle as usize] += u64::from(t.distance_km);
                acc
            },
        )
        .reduce(
            || vec![0u64; 50],
            |mut a, b| {
                for (x, y) in a.iter_mut().zip(b) {
                    *x += y;
                }
                a
            },
        );
    println!(
        "0-mashina: {}, 49-mashina: {}",
        per_vehicle[0], per_vehicle[49]
    );
    println!(
        "yig'indi mos: {}",
        per_vehicle.iter().sum::<u64>() == par_total
    );
}
```

```text
jami masofa: 6449840 (ketma-ket bilan teng: true)
tezlikni oshirgan safarlar: 21110
eng yuqori tezlik: 129
dastlabki besh: [10, 24, 38, 52, 66]
0-mashina: 120120, 49-mashina: 126080
yig'indi mos: true
```

Butun sonlar ustidagi hisob har ishga tushirishda aynan shu natijani beradi. Muhim kuzatishlar:

- `sum`, `count`, `max` ketma-ket iteratorlardagidek natija beradi: sizning kodingiz o'zgarmaydi, faqat `iter()` o'rniga `par_iter()`.
- `collect::<Vec<_>>()` natijani kirish tartibida yig'adi (rayon hujjatidagi misollar ham shuni ko'rsatadi): dastlabki besh element asl tartibda. Lekin bu tartib faqat indeksli (slice, Vec, range) iteratorlarda; `for_each` ichidagi bajarilish tartibi, `par_bridge()` va `find_any` kabi amallar tartibni kafolatlamaydi.
- `fold` har bo'lak uchun alohida akkumulyator (`vec![0; 50]`) yaratadi va `reduce` ularni birlashtiradi. Bu shared mutable holat o'rniga "har bo'lak o'zinikini yig'adi" modeli: lock kerak emas.

### Closure'lar Fn + Sync + Send bo'lishi kerak

Eng birinchi uchraydigan xato: tashqi o'zgaruvchiga yozish.

```rust
use rayon::prelude::*;

fn main() {
    let speeds: Vec<u32> = vec![60, 72, 81, 55];
    let mut total = 0;
    speeds.par_iter().for_each(|s| total += s);
    println!("{total}");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0596]: cannot borrow `total` as mutable, as it is a captured variable in a `Fn` closure
 --> src/bin/r056_err.rs:6:36
  |
5 |     let mut total = 0;
  |         --------- `total` declared here, outside the closure
6 |     speeds.par_iter().for_each(|s| total += s);
  |                       -------------^^^^^------
  |                       |        |   |
  |                       |        |   cannot borrow as mutable
  |                       |        in this closure
  |                       expects `Fn` instead of `FnMut`
```

"expects `Fn` instead of `FnMut`": ketma-ket `for_each` closure'ni bir marta bitta thread'da chaqiradi (`FnMut` yetarli), rayon esa bir vaqtda ko'p thread'dan chaqiradi, shuning uchun `Fn + Sync + Send` talab qiladi (41-dars: closure turlari, 50-dars: Send va Sync). Umumiy `total`ga yozish data race bo'lardi, compiler uni dastur ishga tushishidan oldin to'xtatadi. Yechim: `sum()` yoki `reduce`/`fold`, ya'ni natijani o'zgaruvchiga yozmasdan qaytarish. Haqiqatan umumiy holat kerak bo'lsa, `Mutex` yoki atomic (51, 53-darslar) ishlatiladi, lekin ular parallelizmni susaytiradi.

### reduce: identity va assotsiativlik

`reduce(identity, op)` ikkita talabga ega, rayon hujjati ularni aniq yozadi. `identity` closure har bo'lak uchun boshlang'ich qiymatni yaratadi va haqiqiy neytral element bo'lishi shart (qo'shish uchun 0, ko'paytirish uchun 1, `max` uchun eng kichik qiymat). `op` assotsiativ bo'lishi kerak: aks holda natija noaniq (non-deterministic) bo'ladi. Sababi: rayon bo'laklashni runtime'da hal qiladi va natijalarni daraxt shaklida birlashtiradi, shuning uchun `(a+b)+c` yoki `a+(b+c)` tartibi ishga tushirishdan ishga tushirishga farq qilishi mumkin.

Natija: butun sonlar qo'shish, `max`, `min` kabi assotsiativ amallar bilan deterministik. Suzuvchi nuqtali (`f64`) qo'shish esa qat'iy assotsiativ emas (yaxlitlash xatolari tartibga bog'liq), shuning uchun parallel `f64` yig'indisi ishga tushirishlar orasida oxirgi raqamlarda farq qilishi mumkin. Moliyaviy hisobda butun sonlardan (tiyin) foydalaning yoki tolerans bilan solishtiring.

## Chuqurroq: join, scope, pool

### join: ikkiga bo'lib, parallel hal qilish

`rayon::join(a, b)` ikkita closure'ni bajarib ikkala natijani qaytaradi. Hujjat tushuntirishicha: u "potentially" parallel ishlaydi, ya'ni faqat bo'sh CPU bo'lsa. Texnika work stealing: pool'da tayyor worker thread'lari bor; `join` birinchi closure'ni joriy thread'da bajaradi va ikkinchisini "boshqa bo'sh worker olishi mumkin" deb e'lon qiladi. Birinchisi tugagach, ikkinchisi hali olinmagan bo'lsa, joriy thread uni o'zi bajaradi; olingan bo'lsa, o'g'irlagan thread tugashini kutib turib boshqa ish qidiradi. Natijada `join` yangi OS thread yaratmaydi, shuning uchun juda arzon va rekursiv divide-and-conquer (qidirish, saralash, daraxt aylanish) uchun ideal. Rayon'ning `par_iter` ham ichkarida shu mexanizmga tayanadi.

Pool o'lchamini sozlash va qolgan konstruksiyalar:

```rust run
use rayon::prelude::*;

fn sum_range(lo: u64, hi: u64) -> u64 {
    if hi - lo <= 10_000 {
        return (lo..hi).sum();
    }
    let mid = lo + (hi - lo) / 2;
    let (a, b) = rayon::join(|| sum_range(lo, mid), || sum_range(mid, hi));
    a + b
}

fn main() {
    println!("join bilan yig'indi: {}", sum_range(0, 1_000_000));
    println!("formula: {}", (1_000_000u64 - 1) * 1_000_000 / 2);

    // O'z pool'i: thread soni aniq.
    let pool = rayon::ThreadPoolBuilder::new()
        .num_threads(3)
        .build()
        .unwrap();
    let n = pool.install(rayon::current_num_threads);
    println!("pool thread'lari: {n}");

    let squares: Vec<u64> = pool.install(|| (1..=6u64).into_par_iter().map(|x| x * x).collect());
    println!("{squares:?}");

    // par_chunks_mut: har bo'lakni alohida yozish, data race yo'q.
    let mut buf = vec![0u32; 12];
    buf.par_chunks_mut(4).enumerate().for_each(|(i, chunk)| {
        for (j, slot) in chunk.iter_mut().enumerate() {
            *slot = (i * 100 + j) as u32;
        }
    });
    println!("{buf:?}");

    // scope: mustaqil vazifalar, hammasi tugamaguncha qaytmaydi.
    let mut left = 0u64;
    let mut right = 0u64;
    rayon::scope(|s| {
        s.spawn(|_| left = (1..=100u64).sum());
        s.spawn(|_| right = (101..=200u64).sum());
    });
    println!("scope: {left} + {right} = {}", left + right);
}
```

```text
join bilan yig'indi: 499999500000
formula: 499999500000
pool thread'lari: 3
[1, 4, 9, 16, 25, 36]
[0, 1, 2, 3, 100, 101, 102, 103, 200, 201, 202, 203]
scope: 5050 + 15050 = 20100
```

Qismlar:

- `sum_range` oraliqni yarmiga bo'lib `join` bilan rekursiv hisoblaydi va 10 000 ta elementdan kichik bo'lakni ketma-ket bajaradi (cutoff). Cutoff'siz har bitta elementgacha bo'linardi va xarajat foydadan oshardi: bu "ishni bo'lish granulyarligi" qoidasi.
- `ThreadPoolBuilder::new().num_threads(3).build()` o'z pool'ini yaratadi; `pool.install(|| ...)` closure'ni shu pool'da bajaradi va ichkaridagi `current_num_threads()` 3 qaytaradi. Global pool (hech narsa sozlanmasa) o'lchami `RAYON_NUM_THREADS` o'zgaruvchisi yoki `std::thread::available_parallelism()` bo'yicha tanlanadi (rayon-core manbasi).
- `par_chunks_mut(4)` o'zgaruvchan bo'laklarni beradi: har worker o'z bo'lagiga yozadi, data race yo'q (har `&mut [T]` bo'lagi alohida, 19-dars: `split_at_mut` g'oyasi).
- `rayon::scope` ichida `s.spawn` mustaqil vazifalar yaratadi va `scope` hammasi tugamaguncha qaytmaydi, shuning uchun vazifalar tashqi o'zgaruvchilarni (`left`, `right`) qarz olishi mumkin: `thread::scope` (49-dars) ning pool varianti, lekin yangi OS thread yaratmaydi.

Panic'lar: parallel iterator ichidagi panic chaqiruvchiga tarqatiladi (rayon hujjati: panic'lar chaqiruvchiga qaytariladi), shuning uchun `par_iter()` chaqirgan joyda xato ko'rinadi; alohida `join` handle'larini tekshirish kerak emas.

### Granulyarlik va xarajat

Rayon har ishni bo'laklarga bo'ladi va worker'larni uyg'otadi. Bu o'z xarajati. Quyidagi o'lchov buni ko'rsatadi: `--release`, rustc 1.100.1, rayon 1.12.0, 4 mantiqiy yadroli mashina, har holat 101 ta o'lchovning medianasi (bitta ishga tushirish; boshqa mashinada raqamlar boshqacha bo'ladi):

| Kirish | Ketma-ket | Parallel |
|---|---|---|
| 100 element, `x * 3` yig'indisi | 50 ns | 10 204 ns |
| 1 000 000 element, `x * 3` yig'indisi | 287 318 ns | 117 475 ns |
| 1 000 element, og'ir hisob (har biri 200 qadam) | 32 251 ns | 19 912 ns |
| 100 000 element, og'ir hisob | 2 249 680 ns | 621 847 ns |

100 elementli oddiy yig'indida parallel versiya ancha sekin. Million elementda yutish bor, og'ir hisob esa kichik kirishlarda ham foyda beradi. Qoida: ish elementlari soni va har element og'irligining ko'paytmasi yetarlicha katta bo'lishi kerak; aks holda ketma-ket iterator tezroq. `with_min_len(n)` bo'lak o'lchamini cheklaydi (har bo'lak kamida `n` element); `par_chunks(n)` bo'laklarni o'zingiz belgilaydi. Qaysi qiymat yaxshi ekanini faqat o'lchov ko'rsatadi (85-dars).

## Misol: statistika bitta o'tishda

Telemetriya vazifasi: tezliklar ro'yxatidan `count`, `sum` va `max`ni hisoblash. Qiymatlarni "yarim natijalar"ga (`Stats`) aylantirib, assotsiativ `merge` bilan birlashtiramiz: bu `map` + `reduce` naqshi.

```rust
use rayon::prelude::*;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Stats {
    count: u64,
    sum: u64,
    max: u32,
}

impl Stats {
    const EMPTY: Stats = Stats {
        count: 0,
        sum: 0,
        max: 0,
    };

    fn of(speed: u32) -> Stats {
        Stats {
            count: 1,
            sum: u64::from(speed),
            max: speed,
        }
    }

    fn merge(self, other: Stats) -> Stats {
        Stats {
            count: self.count + other.count,
            sum: self.sum + other.sum,
            max: self.max.max(other.max),
        }
    }
}

fn summarize(speeds: &[u32]) -> Stats {
    speeds
        .par_iter()
        .with_min_len(1024)
        .map(|&v| Stats::of(v))
        .reduce(|| Stats::EMPTY, Stats::merge)
}

fn main() {
    let speeds: Vec<u32> = (0..200_000).map(|i| 30 + (i * 17) % 100).collect();
    println!("{:?}", summarize(&speeds));
}
```

`merge` assotsiativ: `count` va `sum` qo'shish, `max` esa maksimum. `EMPTY` haqiqiy identity: `x.merge(EMPTY) == x`. Bo'sh kirish `reduce` natijasida `identity()`ni qaytaradi, shuning uchun `EMPTY`. Bu ikki xususiyatdan biri buzilsa (masalan, identity sifatida `max: 1000` bersangiz), natija noto'g'ri bo'ladi, kompilyator esa buni ko'rmaydi va kichik testlar ham buni darrov ushlamasligi mumkin. `fold` + `reduce` kombinatsiyasi (yuqoridagi mashina bo'yicha misol) esa akkumulyator turi element turidan farq qilganda va har bo'lakka katta tuzilma (Vec, HashMap) kerak bo'lganda ishlatiladi: har bo'lak o'z tuzilmasini yaratadi, keyin ular birlashtiriladi.

## Qachon qo'llamaslik kerak

- **Kichik kirishlar.** Yuqoridagi jadval: 100 elementda parallel versiya ancha sekin. Qaror o'lchovga asoslansin.
- **I/O-bound ish.** Fayl yoki tarmoqdan kutish worker thread'larni band qiladi: pool o'lchami yadro soniga teng, bloklangan worker'lar pool'ni qotirib qo'yadi. Tarmoq uchun async (57-dars), blokli sinxron chaqiruvlar uchun `spawn_blocking` (66-dars). Rayon CPU-bound hisob uchun.
- **Shared mutable holat.** Har element umumiy `Mutex`ga yozsa, parallelizm lock'da tiqilib qoladi (51-dars). `fold` + `reduce` yoki `collect` bilan natijani bo'laklab yig'ing.
- **Tartib muhim.** `for_each`, `par_bridge`, `find_any` tartibni kafolatlamaydi. Tartib kerak bo'lsa, indeksli iterator va `collect`, yoki `find_first`.
- **Float yig'indi aniq takrorlanishi kerak.** Parallel `f64` reduce oxirgi raqamlarda farq qilishi mumkin. Auditga tayyor hisob uchun butun sonlar yoki ketma-ket hisob.
- **Pool worker'ida bloklash.** Pool worker'ida uzoq bloklaydigan chaqiruv (lock kutish, `thread::sleep`) boshqa vazifalarni to'xtatadi.
- **Kutubxona ichida global pool.** Kutubxona `par_iter()` chaqirsa, u jimgina global pool'ni ishlatadi va chaqiruvchi pool o'lchamini nazorat qila olmaydi. Pool'ni ilova (`main`) belgilasin.

## Boshqa tillar bilan: Go, TypeScript va Java

Go'da parallel `map`/`reduce`ni qo'lda yozasiz: bo'laklar, goroutine'lar, `sync.WaitGroup`, natija kanali. Go standart kutubxonasida parallel iterator yo'q (Go kursining 47-darsidagi fan-out/fan-in shu naqsh). Rust'da `par_iter()` bir so'z bilan buni beradi, closure'larning thread-safety'si esa kompilyatsiyada tekshiriladi, Go'da race detector kerak bo'ladi.

TypeScript/Node.js'da `Array.map` bitta thread'da ishlaydi; parallel hisob uchun `worker_threads` va ma'lumot nusxalash yoki `SharedArrayBuffer` kerak, bu g'oyani qo'lda yozish ancha og'ir.

Java'dagi parallel streams (`stream().parallel()`) va `ForkJoinPool` rayon'ga eng yaqin g'oya (work stealing, fork-join); farq: Rust'da tashqi o'zgaruvchiga yozish xatosi kompilyatsiyada ushlanadi, Java'da esa runtime race.

## Xulosa

- `rayon` ketma-ket iteratorni `par_iter()` bilan parallelga aylantiradi: ish bo'laklarga bo'linadi va worker thread pool'ida bajariladi; data race'siz bajarilish closure'larning `Fn + Sync + Send` talabi bilan kafolatlanadi.
- Tashqi o'zgaruvchiga yozish E0596 beradi: natijani `sum`, `reduce` yoki `fold` + `reduce` bilan qaytaring, shared holatni emas.
- `reduce`da `identity` haqiqiy neytral element va `op` assotsiativ bo'lishi shart; butun sonlar bilan natija deterministik, `f64` yig'indisi ishga tushirishlar orasida farq qilishi mumkin.
- `rayon::join` va `scope` mustaqil vazifalar uchun; work stealing sababli ular arzon (yangi OS thread yo'q). Rekursiyada cutoff qo'ying.
- Global pool o'lchami `RAYON_NUM_THREADS` yoki mavjud parallelizmga teng; `ThreadPoolBuilder` bilan o'z pool'ingizni yarating va `install` qiling.
- Parallelizm kichik kirishlarda va I/O-bound ishda foyda bermaydi (o'lchovda 100 element: 50 ns ga qarshi 10 204 ns): avval o'lchang, keyin parallel qiling.
