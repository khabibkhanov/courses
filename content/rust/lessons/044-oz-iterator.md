---
n: 44
slug: oz-iterator
title: "O'z iterator'ingiz va impl Trait qaytarish"
summary: "Iterator trait'ini o'z struct'ingiz uchun amalga oshirish (bitta next, qolgani bepul), IntoIterator, size_hint va DoubleEndedIterator, iterator'ni funksiyadan impl Iterator yoki Box<dyn Iterator> sifatida qaytarish va edition 2024 da lifetime capture qoidasi."
duration: 45
sources:
  - id: rust-std
    note: "std::iter hujjati: Implementing Iterator bo'limi, Iterator, IntoIterator, DoubleEndedIterator, ExactSizeIterator, size_hint; iter::from_fn va iter::successors"
  - id: rust-ref
    note: "Impl trait type bo'limi: return position impl Trait, abstract return type"
  - id: edition-guide
    note: "Rust 2024: RPIT lifetime capture rules bo'limi (use<..> bound va ichki lifetime'larni avtomatik ushlash)"
quiz:
  - q: "O'z struct'ingiz uchun Iterator'ni amalga oshirishda nimani yozish majburiy?"
    options:
      - "`type Item`, `next`, `size_hint` va `map`, chunki adapterlar ularsiz ishlamaydi"
      - "`iter(&self)` metodi: u iterator qaytaradi, qolgan metodlar shundan kelib chiqadi"
      - "`type Item` va `next` metodi: qolgan metodlarning hammasi default"
      - "`type Item`, `next` va `into_iter`: `for` sikli ishlashi uchun uchalasi ham qo'lda"
    answer: 2
    explain: "Iterator'da faqat Item va next majburiy, qolgan yuzdan ortiq metod default. size_hint ixtiyoriy optimizatsiya: aniq berilsa collect oldindan to'g'ri joy ajratadi."
  - q: "`fn evens(v: &[u32], only_big: bool) -> impl Iterator<Item = u32> { if only_big { v.iter().copied().filter(|x| *x > 100) } else { v.iter().copied() } }` nega E0308 beradi?"
    options:
      - "`impl Trait` bitta aniq tip degani: bu ikki shox esa ikki xil tip beradi"
      - "`impl Iterator` faqat o'zingiz e'lon qilgan struct'larni qaytarishga ruxsat beradi"
      - "`copied()` faqat `Vec`da bor, `&[u32]` slice iterator'ida esa u ishlamaydi"
      - "`filter` closure'i `'static` bo'lishi kerak, `|x| *x > 100` esa `v`ga bog'langan"
    answer: 0
    explain: "Return-position impl Trait funksiya tanasidagi bitta aniq (yashirin) tipni yashiradi. Ikki shoxdan ikki xil tip chiqsa, bu qoidani buzadi. Yechim: ikkala shoxni bitta tipga keltirish yoki Box<dyn Iterator<Item = u32> + '_> qaytarish (dynamic dispatch evaziga)."
  - q: "Yuqoridagi funksiyani Box<dyn Iterator<Item = u32>> ga o'zgartirdingiz, lekin v: &[u32] qarz olingan. Compiler 'returning this value requires that `'1` must outlive `'static`' deydi. Tuzatish?"
    options:
      - "`v: &'static [u32]` deb o'zgartirish: boshqa yo'l yo'q"
      - "`Box::leak` bilan `v`ni `'static` qilib yuborish"
      - "`Box`ni `Rc` bilan almashtirish: `Rc` `'static` so'ramaydi"
      - "`Box<dyn Iterator<Item = u32> + '_>` deb yozish"
    answer: 3
    explain: "Box<dyn Trait> qaytarish pozitsiyasida default 'static bound oladi. Iterator esa v dan qarz oladi, shuning uchun '_ (yoki nomlangan 'a) bound kerak: ... + '_. Bu trait object'ning ichida reference borligini ochiq aytadi."
  - q: "`fn xs(&self) -> impl Iterator<Item = f64> { self.points.iter().map(|p| p.x) }` Rust 2021 da E0700 beradi, 2024 da esa kompilyatsiya bo'ladi. Nega?"
    options:
      - "2024 da `impl Trait` closure'li adapterlarni nusxalab, `&self` borrow'ini tugatadi"
      - "2024 da return'dagi `impl Trait` scope'dagi lifetime'larni o'zi ushlaydi"
      - "2024 da `map` lazy emas: u `points`ni darhol yig'ib, borrow'ni qaytarib beradi"
      - "2024 da `&self` metodlarida qaytgan qiymat default ravishda `'static` deb olinadi"
    answer: 1
    explain: "Edition 2024 (RFC 3498): use<..> bound bo'lmasa, RPIT scope'dagi barcha generic parametrlarni, shu jumladan lifetime'larni, implitsit ushlaydi. Oldingi edition'larda lifetime faqat bound'da ko'rsatilganda ushlanardi, shuning uchun `+ '_` yozish odat edi."
  - q: "`impl IntoIterator for &'a Track` nima beradi?"
    options:
      - "`for p in track` yozuvini: sikl `Track`ni iste'mol qilib, `Point` beradi"
      - "`Track` uchun `Clone`ni: sikl har safar uning nusxasi ustida yuradi"
      - "`for p in &track` yozuvini: `track` qarzga olinadi va keyin ham ishlaydi"
      - "`Track`ning o'zini iterator qiladi: endi `track.next()` to'g'ridan chaqiriladi"
    answer: 2
    explain: "for x in expr IntoIterator::into_iter(expr) ni chaqiradi. Track o'zi iterator emas (holati yo'q), lekin &Track uchun IntoIterator berilsa, `&track` iteratsiya qilinadi. Iste'mol qiluvchi variant uchun alohida `impl IntoIterator for Track` kerak."
  - q: "`impl ExactSizeIterator for Ticks {}` ni size_hint'ni aniq bermasdan yozsangiz nima bo'ladi?"
    options:
      - "Compile xatosi: `ExactSizeIterator` `size_hint`ni qayta yozishni talab qiladi"
      - "Kompilyatsiya bo'ladi, lekin `len()` panic yoki noto'g'ri qiymat beradi"
      - "Muammo yo'q: default `len()` iterator nusxasini oxirigacha sanab, aniq son beradi"
      - "Trait `unsafe` bo'lgani uchun noto'g'ri `len()` xotira buzilishiga (UB) olib keladi"
    answer: 1
    explain: "len() default'i size_hint() ni oladi va upper == Some(lower) ekanini assert_eq! bilan tekshiradi: default size_hint (0, None) bilan len() panic qiladi. size_hint aniq-u noto'g'ri bo'lsa len() ham noto'g'ri qiymat beradi. Trait safe (unsafe emas), shuning uchun bu mantiqiy xato, xotira xavfsizligi buzilishi emas."
task:
  title: "Running max iterator va impl Iterator qaytarish"
  prompt: |
    Telemetriya tahlilida ikkita yordamchi kerak. Starter kompilyatsiya bo'ladi, lekin ikkala funksiya bo'sh natija qaytaradi. Testlarga va imzolarga tegmang.

    1. `RunningMax`: `&[f32]` ustida iterator. Har `next()` shu paytgacha ko'rilgan eng katta tezlikni qaytaradi (masalan `[3, 1, 5, 2]` uchun `3, 3, 5, 5`). `size_hint` aniq bo'lsin (qolgan elementlar soni).
    2. `over_limit(speeds, limit)`: limitdan oshgan o'lchovlarning `(indeks, tezlik)` juftlarini `impl Iterator` sifatida qaytaradi. Vec yaratmang: natija lazy bo'lsin va `speeds` dan qarz olsin.
  lang: rust
  starter: |
    struct RunningMax<'a> {
        speeds: &'a [f32],
        pos: usize,
        best: f32,
    }

    impl<'a> RunningMax<'a> {
        fn new(speeds: &'a [f32]) -> Self {
            RunningMax {
                speeds,
                pos: 0,
                best: f32::NEG_INFINITY,
            }
        }
    }

    impl Iterator for RunningMax<'_> {
        type Item = f32;

        fn next(&mut self) -> Option<f32> {
            // TODO: speeds[pos] ni o'qing, best ni yangilang, best ni qaytaring
            let _ = (self.pos, self.best, self.speeds);
            None
        }
    }

    fn over_limit(speeds: &[f32], limit: f32) -> impl Iterator<Item = (usize, f32)> {
        // TODO: enumerate + filter, Vec'siz
        let _ = (speeds, limit);
        std::iter::empty()
    }

    fn main() {
        let speeds = [62.0, 91.5, 70.0, 101.0, 88.0];
        let maxes: Vec<f32> = RunningMax::new(&speeds).collect();
        println!("{maxes:?}");
        println!("{:?}", over_limit(&speeds, 90.0).collect::<Vec<_>>());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn running_max_values() {
            let data = [3.0, 1.0, 5.0, 2.0];
            let got: Vec<f32> = RunningMax::new(&data).collect();
            assert_eq!(got, vec![3.0, 3.0, 5.0, 5.0]);
            assert_eq!(RunningMax::new(&[]).count(), 0);
        }

        #[test]
        fn running_max_size_hint() {
            let data = [1.0, 2.0, 3.0];
            let mut it = RunningMax::new(&data);
            assert_eq!(it.size_hint(), (3, Some(3)));
            it.next();
            assert_eq!(it.size_hint(), (2, Some(2)));
            // oxirigacha o'qilgach
            it.next();
            it.next();
            assert_eq!(it.size_hint(), (0, Some(0)));
            assert_eq!(it.next(), None);
        }

        #[test]
        fn over_limit_pairs() {
            let data = [62.0, 91.5, 70.0, 101.0];
            let got: Vec<(usize, f32)> = over_limit(&data, 90.0).collect();
            assert_eq!(got, vec![(1, 91.5), (3, 101.0)]);
            assert_eq!(over_limit(&data, 200.0).count(), 0);
        }
    }
  solution: |
    struct RunningMax<'a> {
        speeds: &'a [f32],
        pos: usize,
        best: f32,
    }

    impl<'a> RunningMax<'a> {
        fn new(speeds: &'a [f32]) -> Self {
            RunningMax {
                speeds,
                pos: 0,
                best: f32::NEG_INFINITY,
            }
        }
    }

    impl Iterator for RunningMax<'_> {
        type Item = f32;

        fn next(&mut self) -> Option<f32> {
            let current = *self.speeds.get(self.pos)?;
            self.pos += 1;
            self.best = self.best.max(current);
            Some(self.best)
        }

        fn size_hint(&self) -> (usize, Option<usize>) {
            let left = self.speeds.len() - self.pos;
            (left, Some(left))
        }
    }

    fn over_limit(speeds: &[f32], limit: f32) -> impl Iterator<Item = (usize, f32)> {
        speeds
            .iter()
            .copied()
            .enumerate()
            .filter(move |&(_, s)| s > limit)
    }

    fn main() {
        let speeds = [62.0, 91.5, 70.0, 101.0, 88.0];
        let maxes: Vec<f32> = RunningMax::new(&speeds).collect();
        println!("{maxes:?}");
        println!("{:?}", over_limit(&speeds, 90.0).collect::<Vec<_>>());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn running_max_values() {
            let data = [3.0, 1.0, 5.0, 2.0];
            let got: Vec<f32> = RunningMax::new(&data).collect();
            assert_eq!(got, vec![3.0, 3.0, 5.0, 5.0]);
            assert_eq!(RunningMax::new(&[]).count(), 0);
        }

        #[test]
        fn running_max_size_hint() {
            let data = [1.0, 2.0, 3.0];
            let mut it = RunningMax::new(&data);
            assert_eq!(it.size_hint(), (3, Some(3)));
            it.next();
            assert_eq!(it.size_hint(), (2, Some(2)));
            // oxirigacha o'qilgach
            it.next();
            it.next();
            assert_eq!(it.size_hint(), (0, Some(0)));
            assert_eq!(it.next(), None);
        }

        #[test]
        fn over_limit_pairs() {
            let data = [62.0, 91.5, 70.0, 101.0];
            let got: Vec<(usize, f32)> = over_limit(&data, 90.0).collect();
            assert_eq!(got, vec![(1, 91.5), (3, 101.0)]);
            assert_eq!(over_limit(&data, 200.0).count(), 0);
        }
    }
  solutionNotes: |
    - `self.speeds.get(self.pos)?` ikki ishni bajaradi: indeks chegaradan chiqsa `None` qaytaradi (iterator tugadi), aks holda elementga reference beradi. `?` `Option` qaytaradigan funksiyada ishlaydi.
    - Iterator o'z holatini (`pos`, `best`) maydonlarda saqlaydi: `next` ularni o'zgartiradi, shuning uchun `&mut self`. `speeds` esa qarz: struct `'a` lifetime'ga ega.
    - `size_hint` qolgan elementlar sonini aniq beradi: `collect` Vec uchun to'g'ri joyni oldindan ajratadi (39-dars).
    - `over_limit` da `move` kerak: closure `limit` ni ushlaydi, funksiya esa iterator'ni qaytaradi, shuning uchun `limit` closure ichiga ko'chishi shart (41-dars E0373). Edition 2024 da `speeds` lifetime'i `impl Iterator` ga avtomatik kiradi, `+ '_` yozish kerak emas.
    - Natija Vec emas: zanjir lazy, `speeds` dan qarz oladi va iste'mol qilinguncha hech narsa hisoblamaydi.
  checklist:
    - "`RunningMax::next` har chaqiruvda shu paytgacha eng katta qiymatni qaytaradi va oxirida `None`"
    - "`size_hint` aniq: `(left, Some(left))`"
    - "`over_limit` `Vec` yaratmaydi va `impl Iterator` qaytaradi"
    - "Closure `limit` ni `move` bilan ushlaydi"
    - "Uchala test o'tadi"
---

## Muammo

42-43-darslarda tayyor iterator'lar (`iter()`, `map`, `filter`) bilan ishladik. Real servis esa o'z ma'lumot tuzilmalariga ega: GPS yo'li (`Track`), sensor paketlari oqimi, sana oralig'i. Bu tuzilmalar ustida `for` va `map`, `filter`, `sum` kabi hamma adapter ishlashini istaymiz. Ikkinchi muammo: funksiya "mashinalar ro'yxatidan tez yuruvchilarini qaytarsin" desa, nima qaytarsin? `Vec` yasasa allocation, ro'yxat katta bo'lsa isrof. Iterator qaytarsa, uning tipi uzun va yozib bo'lmaydigan nomli: `Filter<Copied<Iter<'_, f32>>, {closure}>`.

Rust bu ikki muammoni ikki vosita bilan hal qiladi: `Iterator` trait'ini o'z tipingiz uchun amalga oshirish va funksiyadan iterator tipini nomlamasdan qaytarish (`impl Iterator`). Ikkinchisi bilan bog'liq edition 2024 dagi lifetime qoidasi va bitta tipik xato (ikki shoxdan ikki xil iterator) ham darsda ko'riladi.

## Asosiy g'oya

### O'z iterator'ingiz

Iterator yozish uchun ikki narsa kerak: holatni saqlaydigan struct va `Iterator` trait'ining amalga oshirilishi. Holat "qayerdaman" ni bildiradi: indeks, joriy qiymat, qolgan soni. `next` shu holatni o'zgartiradi va navbatdagi elementni (yoki tugaganda `None`) qaytaradi. Qarz oluvchi iterator (masalan, slice ustida yuradigan) lifetime parametriga ega bo'ladi, chunki u kolleksiyaning o'zini emas, unga reference ushlaydi (17-dars).

Quyida GPS yo'li uchun `Segments`: ketma-ket nuqtalar orasidagi masofalarni beradi. Nuqtalar tekis koordinatada (metr) berilgan, shuning uchun masofa oddiy Pifagor formulasi.

```rust run
#[derive(Debug, Clone, Copy)]
struct Point {
    x: f64,
    y: f64,
}

struct Track {
    points: Vec<Point>,
}

// Qarz oluvchi iterator: Track ichidagi slice'ga reference ushlaydi
struct Segments<'a> {
    points: &'a [Point],
    pos: usize,
}

impl Iterator for Segments<'_> {
    type Item = f64;

    fn next(&mut self) -> Option<f64> {
        let a = self.points.get(self.pos)?;
        let b = self.points.get(self.pos + 1)?;
        self.pos += 1;
        Some(((b.x - a.x).powi(2) + (b.y - a.y).powi(2)).sqrt())
    }

    fn size_hint(&self) -> (usize, Option<usize>) {
        let left = self.points.len().saturating_sub(self.pos + 1);
        (left, Some(left))
    }
}

impl Track {
    fn segments(&self) -> Segments<'_> {
        Segments {
            points: &self.points,
            pos: 0,
        }
    }

    // 2024 edition: &self lifetime'i impl Iterator'ga avtomatik kiradi
    // (2021 da bu yerga `+ '_` kerak edi)
    fn xs_from(&self, min_x: f64) -> impl Iterator<Item = f64> {
        self.points.iter().map(|p| p.x).filter(move |x| *x >= min_x)
    }
}

// for p in &track ishlashi uchun
impl<'a> IntoIterator for &'a Track {
    type Item = &'a Point;
    type IntoIter = std::slice::Iter<'a, Point>;

    fn into_iter(self) -> Self::IntoIter {
        self.points.iter()
    }
}

fn main() {
    let track = Track {
        points: vec![
            Point { x: 0.0, y: 0.0 },
            Point { x: 3.0, y: 4.0 },
            Point { x: 6.0, y: 8.0 },
            Point { x: 6.0, y: 20.0 },
        ],
    };

    println!("size_hint: {:?}", track.segments().size_hint());
    let lengths: Vec<f64> = track.segments().collect();
    println!("segmentlar: {lengths:?}");

    // next() yozilgan, qolgani bepul: sum, max_by, filter, enumerate...
    let total: f64 = track.segments().sum();
    let longest = track.segments().fold(0.0_f64, f64::max);
    println!("yo'l: {total} m, eng uzun bo'lak: {longest} m");

    for (i, len) in track.segments().enumerate().filter(|(_, l)| *l > 5.0) {
        println!("bo'lak {i}: {len} m");
    }

    for p in &track {
        print!("({}, {}) ", p.x, p.y);
    }
    println!();
    println!("x >= 6: {}", track.xs_from(6.0).count());
}
```

```text
size_hint: (3, Some(3))
segmentlar: [5.0, 5.0, 12.0]
yo'l: 22 m, eng uzun bo'lak: 12 m
bo'lak 2: 12 m
(0, 0) (3, 4) (6, 8) (6, 20) 
x >= 6: 2
```

Kodni qismlarga bo'lib o'qiymiz. `Segments<'a>` `&'a [Point]` ushlaydi: unga egalik qilmaydi, shuning uchun `Track` `Segments`dan uzoq yashashi kerak. `next` ichida `self.points.get(self.pos)?` ikki marta ishlatilgan: agar joriy yoki keyingi nuqta yo'q bo'lsa, `?` `None` qaytaradi va iterator tugaydi. Bu oxirgi bo'lakdan keyin to'g'ri to'xtashni ta'minlaydi (4 nuqta, 3 bo'lak). `pos` faqat muvaffaqiyatli o'qishdan keyin oshadi.

Faqat `next` yozildi, lekin `collect`, `sum`, `fold`, `enumerate`, `filter` o'z-o'zidan ishladi: bu `Iterator` ning default metodlari. `size_hint` ixtiyoriy: biz uni qolgan elementlar soni sifatida aniq berdik (`(3, Some(3))`). `collect` (va perf-book maslahati) shu ma'lumotdan oldindan to'g'ri o'lchamli bufer ajratish uchun foydalanishi mumkin (39-dars). Aniq bo'lmasa `(0, None)` default qoladi, bu ham to'g'ri.

`impl<'a> IntoIterator for &'a Track` `for p in &track` yozuvini yoqadi. 42-darsda ko'rdik: `for` `IntoIterator::into_iter` ni chaqiradi. `Track` o'zi iterator emas (uning "joriy pozitsiyasi" yo'q), shuning uchun ikkita holatni alohida qo'llab-quvvatlash kerak: `&Track` (qarz) va `Track` (iste'mol, `Item = Point`, ichki `Vec::into_iter` ni qaytarish bilan). Standart kolleksiyalar ham xuddi shunday: `Vec` uch xil `IntoIterator` ga ega. Bizda `IntoIter = std::slice::Iter<'a, Point>`: yangi tip yozish shart emas, tayyor iterator tipini qayta ishlatdik.

### DoubleEndedIterator va ExactSizeIterator

Ikkita qo'shimcha trait bor. `DoubleEndedIterator` `next_back()` ni qo'shadi va `rev()` ni yoqadi. `ExactSizeIterator` `len()` ni beradi, lekin faqat `size_hint` aniq bo'lsa to'g'ri. Hujjat `ExactSizeIterator` xavfsiz (unsafe emas) trait ekanini va shuning uchun uning `len()` to'g'riligiga unsafe kod tayana olmasligini yozadi: noto'g'ri amalga oshirish mantiqiy xato, xotira xavfsizligi buzilishi emas. Misol: har `step` sekundda tik tak qiladigan generator.

```rust run
use std::iter;

// [next, end) oralig'ida step qadam bilan sekundlar
struct Ticks {
    next: u32,
    end: u32,
    step: u32,
}

impl Ticks {
    fn len_left(&self) -> usize {
        if self.next >= self.end {
            0
        } else {
            ((self.end - self.next).div_ceil(self.step)) as usize
        }
    }
}

impl Iterator for Ticks {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.next >= self.end {
            return None;
        }
        let t = self.next;
        self.next += self.step;
        Some(t)
    }

    fn size_hint(&self) -> (usize, Option<usize>) {
        let n = self.len_left();
        (n, Some(n))
    }
}

impl DoubleEndedIterator for Ticks {
    fn next_back(&mut self) -> Option<u32> {
        let n = self.len_left();
        if n == 0 {
            return None;
        }
        let last = self.next + (n as u32 - 1) * self.step;
        self.end = last;
        Some(last)
    }
}

impl ExactSizeIterator for Ticks {}

fn main() {
    let ticks = Ticks {
        next: 0,
        end: 50,
        step: 15,
    };
    println!("len = {}", ticks.len());
    println!("{:?}", ticks.rev().collect::<Vec<_>>());

    let mut it = Ticks {
        next: 0,
        end: 50,
        step: 15,
    };
    println!("{:?} {:?} {:?}", it.next(), it.next_back(), it.len());

    // Struct yozmasdan: iter::from_fn va iter::successors
    let mut fuel = 40.0_f32;
    let burn = iter::from_fn(|| {
        if fuel <= 0.0 {
            return None;
        }
        let level = fuel;
        fuel -= 12.5;
        Some(level)
    });
    println!("yoqilg'i: {:?}", burn.collect::<Vec<_>>());

    let caps: Vec<usize> = iter::successors(Some(4_usize), |&c| Some(c * 2))
        .take_while(|&c| c <= 64)
        .collect();
    println!("capacity zinapoyasi: {caps:?}");
}
```

```text
len = 4
[45, 30, 15, 0]
Some(0) Some(45) 2
yoqilg'i: [40.0, 27.5, 15.0, 2.5]
capacity zinapoyasi: [4, 8, 16, 32, 64]
```

Tik soni: 0, 15, 30, 45 (50 ni o'z ichiga olmaydi), shuning uchun `len = 4`. `rev()` `next_back` ga tayanadi va teskari tartibda `[45, 30, 15, 0]` beradi. Ikki uchdan bir vaqtda ishlash ham to'g'ri: `it.next()` 0 ni, `it.next_back()` 45 ni oldi, ichkarida ikki element (15, 30) qolgan, `len()` 2. Bu ikki uchlik iterator'ning kuchi, `end` esa `next_back` da pastga suriladi, shuning uchun uchlar o'zaro kesishmaydi.

Oxirgi qismda struct yozmasdan iterator yasash: `iter::from_fn` closure'ni har safar chaqiradi (closure holatni ushlaydi, bu `FnMut`, 41-dars), `iter::successors` esa oldingi qiymatdan keyingisini hisoblaydi. Ikkinchi misol 39-darsdagi `Vec` capacity ketma-ketligi (4, 8, 16, ...) ni takrorlaydi. Yangi tip kerak emas: qisqa generator uchun bu kifoya.

## Chuqurroq: iterator'ni funksiyadan qaytarish

Funksiya iterator qaytarishi uchun uch yo'l bor:

1. Konkret tip nomini yozish (`std::slice::Iter<'a, Point>`). Zanjir bo'lsa tip nomi chiqib bo'lmaydigan darajada uzayadi, closure tipini esa umuman yozib bo'lmaydi.
2. `impl Iterator<Item = T>` (return-position impl Trait): "men Iterator qaytaraman, konkret tipi esa funksiyaning tafsiloti". Static dispatch, allocation yo'q, inline qilinadi. Cheklov: funksiya tanasidan bitta aniq tip chiqishi shart.
3. `Box<dyn Iterator<Item = T> + '_>`: trait object. Bir nechta turli tipni qaytarish mumkin, evaziga bitta heap allocation va har `next` virtual chaqiruv (45-dars, 29-dars).

### E0308: ikki shoxdan ikki xil iterator

`impl Trait` ning cheklovi quyidagi kodda ko'rinadi. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn readings(only_fast: bool, data: &[f32]) -> impl Iterator<Item = f32> {
    if only_fast {
        data.iter().copied().filter(|s| *s > 80.0)
    } else {
        data.iter().copied()
    }
}

fn main() {
    println!("{}", readings(true, &[60.0, 90.0]).count());
}
```

```text
error[E0308]: `if` and `else` have incompatible types
 --> src/main.rs:5:9
  |
2 | /     if only_fast {
3 | |         data.iter().copied().filter(|s| *s > 80.0)
  | |         ------------------------------------------
  | |         |                           |
  | |         |                           the expected closure
  | |         expected because of this
4 | |     } else {
5 | |         data.iter().copied()
  | |         ^^^^^^^^^^^^^^^^^^^^ expected `Filter<_, {closure@...}>`, found `Copied<Iter<'_, f32>>`
6 | |     }
  | |_____- `if` and `else` have incompatible types
  |
  = note: expected struct `Filter<Copied<Iter<'_, _>>, {closure@src/main.rs:3:37: 3:40}>`
             found struct `Copied<Iter<'_, _>>`
help: you could change the return type to be a boxed trait object
  |
1 - fn readings(only_fast: bool, data: &[f32]) -> impl Iterator<Item = f32> {
1 + fn readings(only_fast: bool, data: &[f32]) -> Box<dyn Iterator<Item = f32>> {
  |
```

Xatoni o'qish: `impl Trait` bitta tipni yashiradi, ikki shox esa `Filter<Copied<Iter>, closure>` va `Copied<Iter>`, ya'ni ikki xil tip. Compiler `Box<dyn Iterator>` ga o'tishni tavsiya qiladi. Lekin bu tavsiyaga to'liq amal qilsak, ikkinchi xato chiqadi, chunki funksiya `data` dan qarz oladi:

```text
error: lifetime may not live long enough
 --> src/main.rs:2:5
  |
1 |   fn readings(only_fast: bool, data: &[f32]) -> Box<dyn Iterator<Item = f32>> {
  |                                      - let's call the lifetime of this reference `'1`
2 | /     if only_fast {
3 | |         Box::new(data.iter().copied().filter(|s| *s > 80.0))
4 | |     } else {
5 | |         Box::new(data.iter().copied())
6 | |     }
  | |_____^ returning this value requires that `'1` must outlive `'static`
  |
help: to declare that the trait object captures data from argument `data`, you can add an explicit `'_` lifetime bound
  |
1 | fn readings(only_fast: bool, data: &[f32]) -> Box<dyn Iterator<Item = f32> + '_> {
  |                                                                            ++++
```

Sabab: qaytarish pozitsiyasida `Box<dyn Trait>` default bound sifatida `'static` ni oladi, ya'ni "ichida hech qanday qarz yo'q". Bizning iterator `data` dan qarz oladi, shuning uchun `+ '_` bilan aytish kerak: "trait object `data` lifetime'ini ushlaydi". Ikkinchi xabar yechimning o'zini ham ko'rsatadi: `Box<dyn Iterator<Item = f32> + '_>`. Quyidagi kod to'g'ri ishlaydi:

```rust run
fn readings(only_fast: bool, data: &[f32]) -> Box<dyn Iterator<Item = f32> + '_> {
    if only_fast {
        Box::new(data.iter().copied().filter(|s| *s > 80.0))
    } else {
        Box::new(data.iter().copied())
    }
}

fn main() {
    let data = [60.0, 90.0, 85.0];
    println!("tezlar: {}", readings(true, &data).count());
    println!("hammasi: {}", readings(false, &data).count());
}
```

```text
tezlar: 2
hammasi: 3
```

Agar shoxlar sonini ikkita bilan cheklash mumkin bo'lsa va allocation istalmasa, boshqa yo'l: shartni `filter` ichiga ko'chirish (`.filter(move |s| !only_fast || *s > 80.0)`), shunda bitta tip qoladi.

### Edition 2024: lifetime avtomatik ushlanadi

`xs_from(&self, ..) -> impl Iterator<Item = f64>` yuqoridagi misolda `+ '_` yozmasdan ishladi. Bu Rust 2024 farqi (Edition Guide: RPIT lifetime capture rules): `use<..>` bound bo'lmasa, return-position `impl Trait` kontekstdagi barcha generic parametrlarni, jumladan lifetime'larni (`&self`) implitsit ushlaydi. Oldingi edition'larda lifetime faqat bound'da ko'rinsa ushlanardi. Shu sababli `Item = &Point` yozilgan variant 2021 da ham ishlaydi (reference tipida lifetime ko'rinib turibdi), lekin `Item = f64` kabi lifetime ko'rinmaydigan bound bilan tana esa `&self` dan qarz olsa, 2021 da E0700 chiqadi. Quyidagi kodni `--edition 2021` bilan kompilyatsiya qilsak:

```rust
struct Point {
    x: f64,
}

struct Track {
    points: Vec<Point>,
}

impl Track {
    fn xs(&self) -> impl Iterator<Item = f64> {
        self.points.iter().map(|p| p.x)
    }
}

fn main() {
    let track = Track {
        points: vec![Point { x: 1.0 }],
    };
    println!("{}", track.xs().count());
}
```

Bu kod edition 2021 da kompilyatsiya bo'lmaydi (edition 2024 da bo'ladi):

```text
error[E0700]: hidden type for `impl Iterator<Item = f64>` captures lifetime that does not appear in bounds
  --> src/main.rs:11:9
   |
10 |     fn xs(&self) -> impl Iterator<Item = f64> {
   |           -----     ------------------------- opaque type defined here
   |           |
   |           hidden type `Map<Iter<'_, Point>, {closure@...}>` captures the anonymous lifetime defined here
11 |         self.points.iter().map(|p| p.x)
   |         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
   |
help: add a `use<...>` bound to explicitly capture `'_`
   |
10 |     fn xs(&self) -> impl Iterator<Item = f64> + use<'_> {
   |                                               +++++++++
```

Xatoni o'qish: compiler yashirin tipni (`Map<Iter<'_, Point>, ..>`) ko'rsatadi, uning ichida `'_` (ya'ni `&self` lifetime'i) bor, lekin `impl Iterator<Item = f64>` bound'ida u ko'rinmaydi. Ya'ni funksiya imzosi "qarz olmayman" deb va'da berib, tana qarz olyapti. Uch tuzatish bor: `+ '_` (eski usul, hamma edition'da ishlaydi), `+ use<'_>` (compiler tavsiyasi, aniqroq) yoki edition 2024 ga o'tish, u hammasini avtomatik ushlaydi. Teskarisi kerak bo'lsa (iterator qarz olmasligini ta'minlash, masalan `self` ni nusxalab bo'lingan holat), `impl Iterator<Item = u32> + use<>` yoziladi: qaytarilgan tip hech qanday parametrni ushlamaydi va agar tana shunga zid bo'lsa, E0700 xuddi shunday chiqadi.

## Misol: yo'l tahlili

Yuqoridagi `Track` va `Segments` ni haqiqiy vazifada birlashtirish: yo'lning umumiy uzunligi, eng uzun bo'lak va 5 metrdan uzun bo'laklar. Birinchi `rust run` blokidagi `main` shuni qiladi: `track.segments().sum()` bo'laklarni yig'adi (22 m), `fold(0.0, f64::max)` eng uzunini topadi (12 m, bu yerda `f64::max` NaN'ni e'tiborsiz qoladi: 43-dars), `enumerate().filter(..)` 5 metrdan uzun bo'laklarni indeksi bilan beradi. Hammasi bitta `next` ustida, hech qanday oraliq `Vec` kerak bo'lmadi.

Yangi xususiyat qo'shish ham arzon: masalan, "tezlik bo'laklari" uchun `segments().zip(times)` yoki "faqat birinchi 10 km": `segments().scan(0.0, |acc, d| { *acc += d; Some(*acc) }).take_while(|&t| t < 10_000.0)`. Barchasi `Iterator` metodlari, ularni yozish shart emas.

## Qachon qo'llamaslik kerak

O'z iterator'ingizni yozish har doim kerak emas. Mavjud kolleksiya ustida `iter()` zanjiri odatda yetadi, `iter::from_fn` va `successors` esa oddiy generator uchun struct yozishdan qisqa. Haqiqiy struct kerak bo'ladigan holatlar: iterator tashqi tipning qismi bo'lishi (public API'da nom bilan ko'rinishi), yoki `DoubleEndedIterator`, `ExactSizeIterator` kabi qo'shimcha traitlar kerak bo'lishi.

`impl Iterator` qaytarish public API'da ham qulay, lekin cheklov bor: qaytarilgan tipni nomlab bo'lmaydi, uni struct maydonida saqlash noqulay (generic yoki `Box<dyn ..>` kerak). Kutubxonada qaytarilgan iterator'ning qo'shimcha traitlari (masalan `DoubleEndedIterator`) ni va'da qilish kerak bo'lsa, ularni qaytarish tipiga yozing: `impl DoubleEndedIterator<Item = T>`. `Box<dyn Iterator>` ni hot path'da har elementga virtual chaqiruv qo'shishi uchun ehtiyot bilan ishlating, ammo bu faqat o'lchov bilan hal bo'ladi. Qaytariladigan iterator qarz olsa, `.collect()` qilmasdan uzoq ushlab turmang: manba kolleksiyani o'zgartirib bo'lmaydi (E0502, 42-dars).

`ExactSizeIterator` ni faqat size_hint haqiqatan aniq bo'lganda amalga oshiring. Filter qiluvchi iterator'da (qancha o'tishi oldindan noma'lum) u noto'g'ri bo'ladi.

## Boshqa tillar bilan: Python, JavaScript va Go

Python'da `__iter__` va `__next__` yoki `yield` bilan generator yoziladi; tugash `StopIteration` istisnosi bilan. Rust'da `next()` `Option` qaytaradi: istisno yo'q, tugash ma'lumot qiymati. JavaScript'da `[Symbol.iterator]()` va generator funksiyalar (`function*`) bor; ular ham `{ value, done }` qaytaradi. Rust'da holat odatda qo'lda struct yoki `from_fn` closure'da saqlanadi.

Go'da iterator odatda `for range` + closure (`func(yield func(T) bool)`, Go 1.23) yoki kanal orqali. Bu push-modeli: iterator o'zi sikl yuradi. Rust'da pull-modeli: iste'molchi `next()` chaqiradi, shuning uchun zanjir lazy va qisqa tutashadi, holat esa tipda ko'rinadi (struct maydonlari). C++'da iterator'ni qo'lda `operator++`, `operator*`, `operator!=` bilan yozish kerak (yoki C++20 coroutine). Rust'da bitta `next` yetadi.

## Xulosa

- O'z iterator'ingiz: holatni struct'da saqlang, `type Item` va `next(&mut self) -> Option<Item>` yozing. `map`, `filter`, `sum`, `collect` va boshqalar bepul keladi.
- `size_hint` aniq bering (collect uchun foydali); `DoubleEndedIterator` `rev()` ni yoqadi; `ExactSizeIterator` faqat `size_hint` haqiqatan aniq bo'lsa.
- `for x in &col` ishlashi uchun `impl IntoIterator for &Col` yozing; iste'mol qiluvchi `for x in col` uchun alohida `impl IntoIterator for Col`.
- Funksiyadan iterator qaytarish: `impl Iterator<Item = T>` (static dispatch, allocation yo'q, bitta aniq tip) yoki `Box<dyn Iterator<Item = T> + '_>` (bir nechta tip, dynamic dispatch).
- `impl Trait` ikki shoxda ikki tip bersa E0308; `Box<dyn Iterator>` qarz olingan ma'lumot bilan `+ '_` bound'ini talab qiladi (default `'static`).
- Edition 2024 da return-position `impl Trait` kontekstdagi lifetime'larni avtomatik ushlaydi; `use<..>` bilan buni aniq boshqarasiz.
