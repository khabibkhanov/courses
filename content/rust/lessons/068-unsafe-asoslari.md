---
n: 68
slug: unsafe-asoslari
title: "unsafe: beshta superkuch va soundness"
summary: "unsafe nimani ruxsat qiladi va nimani o'chirmaydi: beshta superkuch, unsafe fn/trait/impl/blok orasidagi farq, soundness va 'safe API ichidagi unsafe' qoidasi, edition 2024 dagi unsafe_op_in_unsafe_fn, static_mut_refs, unsafe extern va unsafe attribute'lar."
duration: 45
sources:
  - id: rust-book
    note: "Unsafe Rust bo'limi: beshta unsafe superkuch ro'yxati va 'unsafe borrow checker'ni o'chirmaydi' tushuntirishi"
  - id: rust-nomicon
    note: "How Safe and Unsafe Interact bo'limi: unsafe'ning ikki vazifasi, unsafe trait'lar va soundness xossasi"
  - id: rust-ref
    note: "Unsafety bo'limi: unsafe amallar to'liq ro'yxati; Behavior considered undefined"
  - id: edition-guide
    note: "Rust 2024 bo'limlari: unsafe_op_in_unsafe_fn, static mut references, unsafe extern, unsafe attributes va newly unsafe functions"
quiz:
  - q: "`unsafe` blok ichida quyidagi kod nima qiladi?\n\n```rust\nunsafe {\n    let a = &mut fuel;\n    let b = &mut fuel;\n    *a += 1.0;\n    *b += 1.0;\n}\n```"
    options:
      - "Kompilyatsiya bo'ladi: unsafe ichida borrow checker o'chiriladi"
      - "Kompilyatsiya bo'lmaydi (E0499): unsafe faqat beshta superkuchni ochadi, reference qoidalari saqlanadi"
      - "Kompilyatsiya bo'ladi, lekin runtime'da panic chiqadi"
      - "Faqat ogohlantirish chiqadi"
    answer: 1
    explain: "Book aniq aytadi: unsafe borrow checker'ni va boshqa xavfsizlik tekshiruvlarini o'chirmaydi. Reference'lar unsafe ichida ham tekshiriladi. Unsafe faqat raw pointer dereference, unsafe fn chaqirish, mutable static, unsafe trait va union maydoni kabi beshta amalni ochadi. Ikki &mut ni bir vaqtda olish istasangiz, raw pointer'lar kerak bo'ladi (va javobgarlik sizda)."
  - q: "Quyidagi funksiya haqida qaysi gap to'g'ri?\n\n```rust\npub fn first_byte(data: &[u8]) -> u8 {\n    unsafe { *data.get_unchecked(0) }\n}\n```"
    options:
      - "U sound: unsafe blok bor, demak muallif xavfni o'z zimmasiga olgan"
      - "U sound, chunki get_unchecked har doim tekshiradi"
      - "U unsound: safe funksiya bo'sh slice bilan chaqirilganda safe koddan UB chiqaradi"
      - "U faqat release rejimida muammo, debug'da har doim to'g'ri ishlaydi"
    answer: 2
    explain: "Soundness: safe kod hech qachon UB keltirib chiqara olmasligi kerak. first_byte safe funksiya, uni bo'sh slice bilan chaqirish uchun hech qanday unsafe kerak emas, shunda get_unchecked(0) shartnomasi buziladi. Tuzatish: Option qaytarish (`data.first().copied()`) yoki funksiyani `unsafe fn` qilib shartni `# Safety` da yozish. Debug'da std'ning ixtiyoriy precondition tekshiruvi panic berishi mumkin, lekin bu kafolat emas."
  - q: "Rust 2024 edition'da quyidagi kod nega xato beradi?\n\n```rust\nstatic mut PACKETS: u32 = 0;\n\nfn main() {\n    unsafe {\n        PACKETS += 1;\n        println!(\"{PACKETS}\");\n    }\n}\n```"
    options:
      - "static mut ni faqat unsafe fn ichida ishlatish mumkin"
      - "`PACKETS += 1` ham xato: mutable static'ga yozish taqiqlangan"
      - "static mut'ning tipi Copy emas"
      - "println! makrosi `PACKETS` ga shared reference yaratadi va `static_mut_refs` lint'i 2024 da deny: qiymatni nusxalash yoki atomic ishlatish kerak"
    answer: 3
    explain: "println! argumentga reference oladi. static mut'ga reference yaratish (hatto o'qish uchun ham) mutability XOR aliasing qoidasini global darajada kafolatlashni talab qiladi, shuning uchun 2024 da lint deny. `PACKETS += 1` ruxsat etilgan (reference yaratilmaydi), `let v = PACKETS;` ham nusxa oladi. Yaxshiroq yechim: AtomicU32 yoki Mutex."
  - q: "`unsafe impl Send for Handle {}` yozganda programmist nima qilmoqda?"
    options:
      - "Handle ni thread'lar o'rtasida ko'chirish xavfsiz ekanini o'z zimmasiga olib va'da beradi: compiler buni tekshira olmaydi"
      - "Compiler'ga Send tekshiruvini o'chirishni buyuradi, lekin javobgarlik yo'q"
      - "Handle ni avtomatik ravishda Mutex ichiga o'raydi"
      - "Faqat Handle ni heap'da saqlashni ta'minlaydi"
    answer: 0
    explain: "Nomicon: unsafe impl - 'bu implementatsiya trait shartnomasini bajaradi' degan deklaratsiya. Send/Sync marker trait'lari unsafe, chunki compiler ularning to'g'riligini isbotlay olmaydi. Noto'g'ri unsafe impl Send data race'ga olib keladi va bu muallifning xatosi (50-dars)."
  - q: "Edition 2024 da `unsafe fn` ichida unsafe amalni (masalan get_unchecked) alohida `unsafe { }` blokisiz chaqirsangiz nima bo'ladi?"
    options:
      - "Xato: kod kompilyatsiya bo'lmaydi"
      - "Hech narsa: unsafe fn tanasi to'liq unsafe kontekst"
      - "unsafe_op_in_unsafe_fn lint'i ogohlantirish beradi: unsafe fn tanasi endi default'da safe, unsafe amallar aniq blok talab qiladi"
      - "Kod ishlaydi, lekin faqat debug rejimida"
    answer: 2
    explain: "Eski modelda `unsafe fn` ikki vazifani bajarardi: chaqiruvchiga shart qo'yish va tanada unsafe amallarga ruxsat berish. Ikkinchi vazifa xavfli deb topildi. 2024 da lint warn-by-default: har bir unsafe amal o'z `unsafe {}` blokida va `// SAFETY:` izohi bilan bo'lishi kerak. Bu xato emas, ogohlantirish."
  - q: "Quyidagilardan qaysi biri unsafe kodning to'g'ri ishlatilishiga misol?"
    options:
      - "Baytlar `is_ascii()` bilan tekshirilgandan keyin `str::from_utf8_unchecked` chaqirish, tekshiruv va unsafe'ni bitta safe funksiyada yopish"
      - "Borrow checker bilan kelisha olmaganingiz uchun reference'ni raw pointer orqali 'uzoqroq yashatish'"
      - "Hamma `Vec` indekslashni tezroq bo'lishi uchun `get_unchecked` ga almashtirish"
      - "Global hisoblagich uchun `static mut` ni har joydan reference orqali o'qish"
    answer: 0
    explain: "To'g'ri usul: invariantni tekshirish (ASCII baytlar har doim to'g'ri UTF-8), keyin shartnomasi shu tekshiruv bilan bajarilgan unsafe funksiyani chaqirish va hammasini safe API orqasiga yashirish. Qolgan variantlar tipik anti-pattern'lar: borrow checker'ni aylanib o'tish (lifetime xatosini yashirish), o'lchanmagan 'optimizatsiya', static mut reference."
task:
  title: "Unsound funksiyani sound qiling"
  prompt: |
    Quyidagi `mean_of_last` funksiyasi safe, lekin unsound: `n` ning qiymatini tekshirmaydi va `get_unchecked` bilan chegaradan tashqariga chiqib ketishi mumkin (`n > readings.len()` bo'lsa `start` o'rniga katta son chiqadi, `n == 0` bo'lsa NaN).

    Vazifa:
    1. Tekshiruvsiz hisoblashni `pub unsafe fn mean_of_last_unchecked` ga ko'chiring. Unga `# Safety` bo'limi bilan doc comment yozing (`1 <= n <= readings.len()`), ichidagi `get_unchecked` chaqiruvi uchun alohida `unsafe {}` blok va `// SAFETY:` izohi qo'ying (edition 2024 `unsafe_op_in_unsafe_fn` talabi).
    2. Safe `mean_of_last` funksiyasi `Option<f64>` qaytarsin: `n == 0` yoki `n > readings.len()` bo'lsa `None`, aks holda tekshiruvdan keyin unchecked variantni chaqirsin (yana `// SAFETY:` izohi bilan).
    3. `main` da uchta holatni chiqaring: to'g'ri `n`, `n = 0`, `n = 9`.
  lang: rust
  starter: |
    /// So'nggi `n` ta o'qishning o'rtachasi.
    pub fn mean_of_last(readings: &[f64], n: usize) -> f64 {
        let start = readings.len() - n;
        let mut sum = 0.0;
        for i in start..readings.len() {
            sum += unsafe { *readings.get_unchecked(i) };
        }
        sum / n as f64
    }

    fn main() {
        let readings = [10.0, 12.0, 14.0, 16.0];
        println!("{}", mean_of_last(&readings, 2));
    }
  solution: |
    /// So'nggi `n` ta o'qishning o'rtachasi. Mumkin bo'lmasa `None`.
    pub fn mean_of_last(readings: &[f64], n: usize) -> Option<f64> {
        if n == 0 || n > readings.len() {
            return None;
        }
        // SAFETY: yuqorida 1 <= n <= readings.len() tekshirildi.
        Some(unsafe { mean_of_last_unchecked(readings, n) })
    }

    /// So'nggi `n` ta o'qishning o'rtachasi, tekshiruvsiz.
    ///
    /// # Safety
    ///
    /// `1 <= n <= readings.len()` bo'lishi shart.
    pub unsafe fn mean_of_last_unchecked(readings: &[f64], n: usize) -> f64 {
        let start = readings.len() - n;
        let mut sum = 0.0;
        for i in start..readings.len() {
            // SAFETY: start >= 0 va i < readings.len(), chunki n <= len (funksiya shartnomasi).
            sum += unsafe { *readings.get_unchecked(i) };
        }
        sum / n as f64
    }

    fn main() {
        let readings = [10.0, 12.0, 14.0, 16.0];
        println!("{:?}", mean_of_last(&readings, 2));
        println!("{:?}", mean_of_last(&readings, 0));
        println!("{:?}", mean_of_last(&readings, 9));
    }
  solutionNotes: |
    - Safe funksiya hech qanday kirish qiymatida UB keltirib chiqarmasligi kerak (soundness). Tekshiruv `unsafe` blokdan oldin turadi va SAFETY izohi aynan shu tekshiruvga havola qiladi.
    - Shart `unsafe fn` ning `# Safety` bo'limida yozilgan: chaqiruvchi (kelajakdagi siz yoki boshqa muallif) nimani kafolatlashi kerakligini biladi. Clippy'ning `missing_safety_doc` lint'i shuni talab qiladi.
    - Edition 2024 da `unsafe fn` tanasi safe kontekst, shuning uchun `get_unchecked` chaqiruvi alohida `unsafe {}` blokda va o'z SAFETY izohi bilan.
    - Amalda bu holatda `readings[start..].iter().sum::<f64>() / n as f64` unsafe'siz ham tez ishlaydi: o'lchamagan holda unchecked'ga o'tmang. Topshiriq faqat soundness mexanikasini mashq qiladi.
  checklist:
    - "`mean_of_last` `Option<f64>` qaytaradi va `n == 0` hamda `n > len` uchun `None`"
    - "`mean_of_last_unchecked` `unsafe fn`, doc comment'da `# Safety` bo'limi bor"
    - "Har bir `unsafe {}` blok oldida `// SAFETY:` izohi, unsafe fn ichida ham"
    - "`main` uchta holatni chiqaradi: Some(15.0), None, None"
    - "Kod `rustc --edition 2024` bilan ogohlantirishsiz kompilyatsiya bo'ladi"
---

## Muammo

Rust'ning va'dasi: safe kod xotira xavfsizligini buzmaydi. Lekin ba'zi ishlarni compiler isbotlay olmaydi. Operatsion tizim yoki C kutubxonasini chaqirish (71-dars), `Vec` va `Rc` kabi tuzilmalarni qurish, tashqi qurilmaning xotirasiga yozish, ikki mutable qismga bo'linadigan massiv. Bunday joylarda til sizga eshik beradi: `unsafe`. Unga noto'g'ri munosabat ikki xil xatoga olib keladi. Birinchisi, `unsafe` ni "compiler'ni o'chirish tugmasi" deb o'ylab, borrow checker bilan kelisha olmagan har joyda ishlatish. Ikkinchisi, aksincha, uni "yomon til xususiyati" deb butunlay chetlab o'tish va std ichidagi minglab unsafe blokka ishonib yashayotganini bilmaslik.

Haqiqat o'rtada: `unsafe` ma'lum kontraktlarni sizning zimmangizga yuklaydi. Bu dars shu kontraktlar nima ekanini, unsafe kodni xavfsiz API orqasiga qanday yashirishni (soundness) va Rust 2024 edition unsafe atrofida nimalarni qattiqlashtirganini ko'rsatadi. Node.js dasturchisi uchun yaqin analogiya: native addon (N-API) yozish. JavaScript xotira xavfsiz, lekin addon ichida C++ da hamma narsa mumkin va xato butun jarayonni qulatadi. Farq shundaki, Rust'da unsafe kod xuddi shu faylda, xuddi shu tilda, aniq `unsafe` kalit so'zi bilan belgilanadi va grep qilinadi.

## Asosiy g'oya

### unsafe ikki ma'noda

Nomicon `unsafe` kalit so'zining ikki vazifasini ajratadi. Birinchisi: compiler tekshira olmaydigan kontraktning mavjudligini e'lon qilish. Ikkinchisi: dasturchi kontrakt bajarilganini tekshirganini e'lon qilish. Bu ikki vazifa to'rt joyda uchraydi:

| Sintaksis | Ma'nosi | Kim javob beradi |
|---|---|---|
| `unsafe fn f()` | funksiya chaqiruvchidan shart talab qiladi | chaqiruvchi (shartni hujjatdan o'qiydi) |
| `unsafe trait T` | trait implementatsiyadan shart talab qiladi | implementatsiya muallifi |
| `unsafe { ... }` | blok ichidagi unsafe amallarning shartlari bajarilgan | blok muallifi |
| `unsafe impl T for X` | bu implementatsiya trait shartnomasini bajaradi | implementatsiya muallifi |

Ya'ni `unsafe fn` va `unsafe trait` shartnoma yozadi, `unsafe` blok va `unsafe impl` esa uni imzolaydi. Std'dagi misollar: `slice::get_unchecked` (indeks chegarada bo'lishi shart), `Send` va `Sync` trait'lari (50-dars: ularni qo'lda implement qilish unsafe, chunki compiler thread-xavfsizlikni isbotlay olmaydi).

### Beshta superkuch

The Rust Book unsafe blok ichida ruxsat etiladigan beshta amalni sanaydi:

1. **Raw pointer'ni dereference qilish** (`*p`, `*const T` va `*mut T` uchun). Pointer yaratish safe, dereference unsafe (69-dars).
2. **Unsafe funksiya yoki metodni chaqirish**, jumladan `extern` blokidagi C funksiyalarini (71-dars).
3. **Mutable static o'zgaruvchiga murojaat qilish yoki uni o'zgartirish** (`static mut`).
4. **Unsafe trait'ni implement qilish.**
5. **Union maydoniga murojaat qilish** (yozishdan tashqari).

The Rust Reference ro'yxati kengroq: unda yana `target_feature` bilan belgilangan funksiyani ruxsatsiz kontekstdan chaqirish, `extern` blokini e'lon qilish va unsafe attribute'ni qo'llash ham sanalgan. Oxirgi ikkitasi 2024 edition'da majburiy bo'lgan o'zgarishlar, ularni pastda ko'ramiz.

Eng muhim aniqlik: `unsafe` borrow checker'ni va boshqa xavfsizlik tekshiruvlarini o'chirmaydi. Quyidagi kod unsafe blok ichida bo'lsa ham kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let mut fuel = 40.0_f64;
    unsafe {
        let a = &mut fuel;
        let b = &mut fuel;
        *a += 1.0;
        *b += 1.0;
    }
    println!("{fuel}");
}
```

```text
warning: unnecessary `unsafe` block
 --> src/main.rs:3:5
  |
3 |     unsafe {
  |     ^^^^^^ unnecessary `unsafe` block
  |
  = note: `#[warn(unused_unsafe)]` (part of `#[warn(unused)]`) on by default

error[E0499]: cannot borrow `fuel` as mutable more than once at a time
 --> src/main.rs:5:17
  |
4 |         let a = &mut fuel;
  |                 --------- first mutable borrow occurs here
5 |         let b = &mut fuel;
  |                 ^^^^^^^^^ second mutable borrow occurs here
6 |         *a += 1.0;
  |         --------- first borrow later used here
```

Compiler ikkinchi xabarda ham haq: bu blokda beshta superkuchdan birortasi ishlatilmagan, demak `unsafe` keraksiz. Unsafe sizga faqat shu beshta amalni beradi. Reference'lar bilan ishlaganda qoidalar o'z kuchida (12-13-darslar).

### Soundness: safe API va'dasi

Nomicon Safe Rust'ning asosiy xossasini bitta gap bilan aytadi: Safe Rust mijozlari hech qachon UB keltirib chiqara olmaydi. Bu **soundness** (to'g'rilik kafolati). Funksiya, tip yoki trait implementatsiyasi *sound* bo'lishi uchun uni safe koddan har qanday usulda ishlatish UB bermasligi kerak. Agar safe kodda shunday kirish topilsa, API *unsound* va bu API muallifining xatosi, chaqiruvchining emas.

Misol:

```rust
pub fn first_byte(data: &[u8]) -> u8 {
    unsafe { *data.get_unchecked(0) }
}

fn main() {
    let empty: Vec<u8> = Vec::new();
    println!("{}", first_byte(&empty));
}
```

Funksiya safe, uni bo'sh slice bilan chaqirish uchun `unsafe` kerak emas. `get_unchecked(0)` bo'sh slice'da shartnomani buzadi: bu UB va uni `first_byte` ning chaqiruvchisi emas, `first_byte` muallifi sodir qilgan. Bu kod ishga tushirilsa, Rust 1.100.1 debug rejimida std'ning ixtiyoriy tekshiruvi ishga tushadi:

```text
thread 'main' (12530) panicked at src/main.rs:2:20:
unsafe precondition(s) violated: slice::get_unchecked requires that the index is within the slice

This indicates a bug in the program. This Undefined Behavior check is optional, and cannot be relied on for safety.
thread caused non-unwinding panic. aborting.
```

Xabarning o'zi ogohlantiradi: bu tekshiruv ixtiyoriy va xavfsizlik uchun unga tayanib bo'lmaydi. Shu mashinada `rustc -O` bilan qurilgan binary esa `Illegal instruction` signali bilan to'xtadi. Bu tasodif: UB bo'lganda compiler istalgan kodni generatsiya qilishi mumkin, boshqa versiya yoki boshqa kontekstda butunlay boshqa natija (jim noto'g'ri qiymat, boshqa joyda qulash) kutish mumkin. To'g'ri variantlar ikkita: `data.first().copied()` (unsafe'siz) yoki funksiyani `unsafe fn` qilib shartni hujjatlash.

Nomicon bu yerda muhim assimetriyani ham aytadi: Safe Rust unsafe kodga ishonishi shart, lekin unsafe kod o'ziga berilgan safe kodga (masalan, mijoz yozgan `Ord` implementatsiyasiga) ishonmasligi kerak. `BTreeMap` ichida unsafe bor, shu sababli noto'g'ri `Ord` implementatsiyasi unda UB keltirmasligi shart. Natija noto'g'ri bo'lishi mumkin, lekin xotira buzilmaydi.

## Chuqurroq: Rust 2024 va unsafe

Edition 2024 unsafe atrofidagi qoidalarni to'rt yo'nalishda qattiqlashtirdi. Hammasi edition-guide'da yozilgan va `cargo fix --edition` bilan qisman avtomatik o'tkaziladi.

**1. `unsafe_op_in_unsafe_fn` default'da warn.** Eski modelda `unsafe fn` tanasi butunlay unsafe kontekst edi, ya'ni bitta kalit so'z ikki vazifani bajarardi: chaqiruvchiga shart qo'yish va tanada unsafe amallarga ruxsat berish. 2024 da ikkinchisi olib tashlandi. Quyidagi funksiya ogohlantirish beradi:

```rust
unsafe fn at(readings: &[f64], i: usize) -> f64 {
    *readings.get_unchecked(i)
}
```

```text
warning[E0133]: call to unsafe function `core::slice::<impl [T]>::get_unchecked` is unsafe and requires unsafe block
 --> src/main.rs:2:6
  |
2 |     *readings.get_unchecked(i)
  |      ^^^^^^^^^^^^^^^^^^^^^^^^^ call to unsafe function
  |
note: an unsafe function restricts its caller, but its body is safe by default
 --> src/main.rs:1:1
  |
1 | unsafe fn at(readings: &[f64], i: usize) -> f64 {
  | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  = note: `#[warn(unsafe_op_in_unsafe_fn)]` (part of `#[warn(rust_2024_compatibility)]`) on by default
```

Xabardagi gap muhim: "unsafe funksiya o'z chaqiruvchisini cheklaydi, tanasi esa default'da safe". Yechim: har bir unsafe amalni o'z blokiga olish. Foyda: katta `unsafe fn` ichida aynan qaysi qatorlar xavfli ekani ko'rinadi va har biriga alohida `// SAFETY:` izohi yoziladi.

**2. `static_mut_refs` deny.** `static mut` ga reference yaratish (hatto o'qish uchun ham) mutability XOR aliasing qoidasini butun dastur bo'ylab, thread'lar va reentrancy bilan birga kafolatlashni talab qiladi. Edition-guide shunday yozadi: bunday reference yaratishning o'zi, hatto o'qilmasa ham, doim zudlik bilan UB bo'lgan. 2024 da buni lint'ning o'zi taqiqlaydi. Quyidagi kodda `PACKETS += 1` ruxsat etiladi, lekin `println!` reference oladi:

```rust
static mut PACKETS: u32 = 0;

fn main() {
    unsafe {
        PACKETS += 1;
        println!("{PACKETS}");
    }
}
```

```text
error: creating a shared reference to mutable static
 --> src/main.rs:6:20
  |
6 |         println!("{PACKETS}");
  |                    ^^^^^^^ shared reference to mutable static
  |
  = note: shared references to mutable statics are dangerous; it's undefined behavior if the static is mutated or if a mutable reference is created for it while the shared reference lives
  = help: use a type that relies on "interior mutability" instead; to read more on this, visit <https://doc.rust-lang.org/reference/interior-mutability.html>
  = note: `#[deny(static_mut_refs)]` (part of `#[deny(rust_2024_compatibility)]`) on by default
```

Guide uch yo'l tavsiya qiladi: global holatdan voz kechish, `static` ichida atomic (`AtomicU64`) yoki `Mutex`/`RwLock` ishlatish (51 va 54-darslar), yoki qat'iy zarurat bo'lsa raw pointer olish uchun `&raw const` va `&raw mut` operatorlaridan foydalanish. `PACKETS` ni qiymat sifatida nusxalab o'qish (`let v = unsafe { PACKETS };`) ham reference yaratmaydi.

**3. `unsafe extern` va unsafe attribute'lar.** Rust 1.82 dan hamma edition'larda mumkin, 2024 da majburiy. `extern` bloki `unsafe extern "C" { ... }` bo'lishi kerak va blok ichida har bir element `safe` yoki `unsafe` deb belgilanishi mumkin (belgilanmasa, unsafe). `#[no_mangle]`, `#[export_name]` va `#[link_section]` esa `#[unsafe(no_mangle)]` shaklida yoziladi, chunki simvol nomlari global namespace'ni to'qnashtirishi mumkin. Edition-guide ularni FFI bilan bog'laydi, shuning uchun to'liq misollar 71-darsda.

**4. Yangi unsafe std funksiyalari.** Edition 2024 da `std::env::set_var` va `remove_var` unsafe: ko'p thread'li dasturda ularni chaqirish ba'zi platformalarda unsound bo'lishi mumkin. Eski edition'larda ular safe qoldi (buzmaslik uchun). Quyidagi 2024 kodi:

```rust
fn main() {
    std::env::set_var("FLEET_REGION", "uz-tashkent");
    println!("{:?}", std::env::var("FLEET_REGION"));
}
```

```text
error[E0133]: call to unsafe function `set_var` is unsafe and requires unsafe block
 --> src/main.rs:2:5
  |
2 |     std::env::set_var("FLEET_REGION", "uz-tashkent");
  |     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ call to unsafe function
  |
  = note: consult the function's documentation for information on how to avoid undefined behavior
```

Muhit o'zgaruvchisini dastur boshida, boshqa thread'lar ishga tushishidan oldin o'rnating yoki `Command::env` orqali bola jarayonga bering.

### Unsafe'ni nazorat qilish vositalari

- `#![forbid(unsafe_code)]` crate'da hech qanday unsafe blokga yo'l qo'ymaydi. Uni yozgan crate'da `unsafe { ... }` yozsangiz, `error: usage of an unsafe block` chiqadi. Backend ilova crate'larida bu yaxshi default.
- Clippy'ning `missing_safety_doc` lint'i (default'da yoqilgan) `pub unsafe fn` uchun `# Safety` bo'limini talab qiladi. `undocumented_unsafe_blocks` esa (default'da o'chiq) har bir unsafe blok oldida `// SAFETY:` izohini talab qiladi: `#![warn(clippy::undocumented_unsafe_blocks)]` bilan yoqiladi va `unsafe block missing a safety comment` deb xabar beradi.

## Misol: beshta superkuch bitta dasturda

Quyidagi dastur beshala superkuchni avtopark misolida ko'rsatadi va har birini xavfsiz API orqasiga yashirishga yoki minimal qilishga harakat qiladi. Har bir `unsafe` blok oldida `// SAFETY:` izohi bor.

```rust run
use std::sync::atomic::{AtomicU64, Ordering};

static mut PACKETS: u32 = 0;
static BYTES: AtomicU64 = AtomicU64::new(0);

/// Berilgan indeksdagi o'qishni tekshiruvsiz qaytaradi.
///
/// # Safety
///
/// `idx < readings.len()` bo'lishi shart.
unsafe fn reading_at(readings: &[f64], idx: usize) -> f64 {
    // SAFETY: chaqiruvchi `idx < readings.len()` ni kafolatlaydi (funksiya shartnomasi).
    unsafe { *readings.get_unchecked(idx) }
}

fn checked_reading(readings: &[f64], idx: usize) -> Option<f64> {
    if idx < readings.len() {
        // SAFETY: indeks yuqorida tekshirildi.
        Some(unsafe { reading_at(readings, idx) })
    } else {
        None
    }
}

fn ascii_id(bytes: &[u8]) -> Option<&str> {
    if bytes.is_ascii() {
        // SAFETY: ASCII baytlar har doim to'g'ri UTF-8.
        Some(unsafe { std::str::from_utf8_unchecked(bytes) })
    } else {
        None
    }
}

/// # Safety
///
/// Tipning har qanday bit patterni, jumladan butunlay nol patterni, to'g'ri qiymat bo'lishi shart.
unsafe trait AnyBits: Copy {}

// SAFETY: u32 va f64 ning har bir bit patterni to'g'ri qiymat.
unsafe impl AnyBits for u32 {}
// SAFETY: yuqoridagi kabi.
unsafe impl AnyBits for f64 {}

fn all_zero<T: AnyBits>() -> T {
    // SAFETY: AnyBits shartnomasiga ko'ra nol pattern to'g'ri qiymat.
    unsafe { std::mem::zeroed() }
}

#[repr(C)]
union FuelBits {
    value: f32,
    bits: u32,
}

fn main() {
    // 1. Raw pointer'ni dereference qilish.
    let mut liters = 40_i32;
    let p = &raw mut liters;
    // SAFETY: p `liters` ga ishora qiladi, u tirik va boshqa reference yo'q.
    unsafe { *p += 5 };
    println!("liters = {liters}");

    // 2. Unsafe funksiyani chaqirish (xavfsiz o'ram orqali).
    let readings = [12.5, 13.0, 11.75];
    println!(
        "{:?} {:?}",
        checked_reading(&readings, 1),
        checked_reading(&readings, 7)
    );
    println!(
        "{:?} {:?}",
        ascii_id(b"TRK-014"),
        ascii_id("TRK-\u{e9}".as_bytes())
    );

    // 3. Mutable static: faqat qiymat sifatida o'qish/yozish, reference yo'q.
    // SAFETY: dastur bitta thread'da ishlaydi va PACKETS'ga reference olinmaydi.
    unsafe {
        PACKETS += 1;
        PACKETS += 1;
    }
    // SAFETY: yuqoridagi kabi, bu yerda qiymat nusxalanadi.
    let packets = unsafe { PACKETS };
    BYTES.fetch_add(512, Ordering::Relaxed);
    println!(
        "packets = {packets}, bytes = {}",
        BYTES.load(Ordering::Relaxed)
    );

    // 4. Unsafe trait'ni implement qilish.
    println!("{} {}", all_zero::<u32>(), all_zero::<f64>());

    // 5. Union maydoniga murojaat.
    let fuel = FuelBits { value: 1.0 };
    // SAFETY: u32 ning har bir bit patterni to'g'ri, o'qish baytlarni qayta talqin qiladi.
    let bits = unsafe { fuel.bits };
    println!(
        "1.0f32 bitlari = {bits:#010x}, xavfsiz yo'l: {:#010x}",
        1.0_f32.to_bits()
    );
}
```

```text
liters = 45
Some(13.0) None
Some("TRK-014") None
packets = 2, bytes = 512
0 0
1.0f32 bitlari = 0x3f800000, xavfsiz yo'l: 0x3f800000
```

Kod nega aynan shunday yozilgani:

- `reading_at` - `unsafe fn` va hujjatida `# Safety`. Tanasida edition 2024 talabi bo'yicha alohida `unsafe` blok. `checked_reading` esa shartni tekshiradi va unsafe'ni yopadi: tashqaridan u oddiy safe funksiya, `Option` qaytaradi va hech qanday kirishda UB yo'q (sound).
- `ascii_id` - unsafe'ning to'g'ri qo'llanishiga klassik misol: invariantni (baytlar ASCII) tekshiramiz va shu tekshiruv `from_utf8_unchecked` shartnomasini bajaradi. Haqiqatda `from_utf8` ham tez, bu yerda maqsad mexanikani ko'rsatish.
- `static mut PACKETS` ga faqat qiymat sifatida yozamiz va o'qiymiz, hech qachon reference olmaymiz. Yonida `AtomicU64` bilan ko'rsatilgan alternativa: unsafe'siz, thread-safe va amalda har doim afzal.
- `AnyBits` - unsafe trait. `unsafe impl` har bir tip uchun "barcha bit patternlar to'g'ri" deb imzo qo'yadi. `all_zero<T: AnyBits>` safe funksiya `mem::zeroed` ni chaqiradi va soundness `AnyBits` kontraktiga tayanadi. `bool` yoki `&T` uchun `unsafe impl AnyBits` yozish soundness'ni buzardi, chunki nol pattern `&T` uchun yaroqsiz (69-darsda bu "validity invariant" sifatida ko'riladi).
- `FuelBits` - union. Maydonni o'qish unsafe, chunki compiler qaysi maydon "faol" ekanini bilmaydi. `f32::to_bits` bir xil natijani safe qaytaradi, shuning uchun amalda union kamdan-kam kerak (asosan FFI).

Bu dasturni Miri'da (70-dars) ham ishga tushirdik va u UB topmadi.

## Qachon qo'llamaslik kerak

- **Tezlik uchun, o'lchamasdan.** `get_unchecked` ni "bounds check sekin" degan taxmin bilan qo'ymang. Ko'pincha compiler chegara tekshiruvini optimizatsiyadan chiqaradi yoki iterator ishlatsangiz tekshiruv umuman kerak bo'lmaydi (43-dars). Unsafe'ga o'tishdan oldin benchmark (85-dars) bilan farqni isbotlang.
- **Borrow checker bilan kurashda.** "Compiler ruxsat bermayapti, raw pointer orqali aylanib o'taman" - eng tipik xato. Borrow checker xatosi odatda dizayn muammosini ko'rsatadi: ma'lumotni indeks bilan saqlang, `split_at_mut` (19-dars), `Rc<RefCell<T>>` (46-dars) ishlating. Raw pointer lifetime xatosini yo'qotmaydi, uni UB'ga aylantiradi.
- **`static mut` o'rniga.** 2024 da u deyarli har doim noto'g'ri tanlov: atomic, `Mutex`, `OnceLock` yoki dastur holatini argument sifatida uzatish bor.
- **Isbotlanmagan trait'larda.** `unsafe impl Send` ni "kompilyator xato berdi, shuning uchun" qo'ymang. Avval tipda aslida thread-unsafe narsa (masalan `Rc`) borligini aniqlang.
- **Hamma joyda.** Har bir unsafe blok keyingi sharhlovchi uchun isbotlash yuki. Kichik, izoh bilan, bitta modulda to'plangan unsafe va uning ustida safe API - yagona maqbul shakl.

## Boshqa tillar bilan: C, Go, Node.js

C'da har bir amal "unsafe": compiler hech narsani isbotlamaydi va UB istalgan satrda bo'lishi mumkin. Rust bu fazoni bo'ladi: safe qism isbotlanadi, unsafe qism belgilanadi. Bu "xavfli joylarni qidiring" vazifasini "grep unsafe" ga aylantiradi. Go'da ekvivalent `unsafe` paketi va `unsafe.Pointer`: ularni import qilish xavfli kod belgisi, lekin Go sintaksisi xavfli amal joyini (har bir satrni) belgilamaydi va Go 1 compatibility kafolati `unsafe` ishlatadigan kodni qamramaydi (Go kursi, 1-dars). Node.js'da JavaScript xotira xavfsiz, xavfli kod faqat native addon'da (C++, Rust) bo'ladi, ya'ni til chegarasi bilan ajratilgan. Rust'da esa chegara bitta crate ichida o'tadi va `unsafe` kalit so'zi shu chegarani ko'rsatadi.

## Xulosa

- `unsafe` ikki vazifani bajaradi: `unsafe fn`/`unsafe trait` kontrakt e'lon qiladi, `unsafe` blok va `unsafe impl` uni bajarilgan deb imzolaydi.
- Beshta superkuch: raw pointer dereference, unsafe fn chaqirish, `static mut` ga murojaat, unsafe trait implement qilish, union maydoni. Borrow checker va boshqa tekshiruvlar unsafe ichida ham ishlaydi.
- Soundness: safe API hech qanday kirishda UB keltirib chiqarmasligi kerak. Kontraktni tekshiruvlar yoki `unsafe fn` + `# Safety` bilan ta'minlang, unsafe'ni safe funksiya orqasiga yashiring.
- Edition 2024: `unsafe_op_in_unsafe_fn` warn (har unsafe amal o'z blokida), `static_mut_refs` deny (reference o'rniga atomic, Mutex yoki `&raw`), `unsafe extern` va `#[unsafe(no_mangle)]` majburiy, `env::set_var` unsafe.
- Har unsafe blok oldida `// SAFETY:` izohi; `#![forbid(unsafe_code)]` va clippy lint'lari (`missing_safety_doc`, `undocumented_unsafe_blocks`) intizomni ta'minlaydi.
- Unsafe'ni tezlik taxmini yoki borrow checker bilan kurash uchun ishlatmang: avval dizaynni o'zgartiring va o'lchang.
