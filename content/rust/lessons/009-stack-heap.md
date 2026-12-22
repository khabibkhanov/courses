---
n: 9
slug: stack-heap
title: "Stack, heap va Rust xotirani qanday boshqaradi"
summary: "Qiymatlar xotirada qayerda yashaydi: stack frame'lari, heap ajratmalari va String/Vec/Box'ning uch qismli tuzilishi. Rust garbage collector'siz va qo'lda free'siz xotirani qanday boshqarishi, stack overflow nima va nega Rust har bir qiymat uchun 'kim egalik qiladi' savolini so'rashi."
duration: 40
sources:
  - id: rust-book
    note: "Ch. 4.1 What Is Ownership?: The Stack and the Heap bo'limi va xotira scope tugaganda qaytarilishi haqidagi qism"
  - id: rust-ref
    note: "Destructors bo'limi: o'zgaruvchi scope'dan chiqqanda qiymat drop qilinishi"
  - id: rust-std
    note: "std::string::String va std::vec::Vec hujjatlari (pointer, length, capacity), std::mem::size_of, std::thread (default stack size), std::alloc (global allocator)"
quiz:
  - q: "`let nom = String::from(\"Toshkent\");` bajarilgandan keyin 64-bit platformada xotirada nima bor?"
    options:
      - "Stack'da 8 baytli `nom` pointer'i va matn, heap'da esa hech narsa yo'q"
      - "Heap'da sarlavha va matn, stack'da faqat `nom` yozuvining o'zi"
      - "Stack'da pointer, length, capacity (jami 24 bayt), heap'da 8 baytli matn"
      - "Stack'da matnning o'zi, heap'da esa uning o'sishga mo'ljallangan nusxasi"
    answer: 2
    explain: "String uch maydondan iborat sarlavha (pointer, length, capacity) sifatida stack'da turadi, baytlar esa heap'da ajratilgan buferda. Sarlavha 3 ta mashina so'zi, ya'ni 64-bit platformada 24 bayt. Matn stack'da emas, chunki String o'sishi mumkin va uning uzunligi kompilyatsiya vaqtida noma'lum."
  - q: "64-bit platformada `size_of::<&str>()` nechaga teng va nega?"
    options:
      - "16: baytlarga pointer va uzunlik (len) saqlanadi"
      - "8: har qanday reference kabi faqat bitta pointer"
      - "Matn baytlari soniga teng, chunki &str matnni saqlaydi"
      - "24: String kabi pointer, len va capacity saqlanadi"
    answer: 0
    explain: "&str - fat pointer: baytlarga pointer (8 bayt) va uzunlik (8 bayt). Oddiy &i32 esa faqat pointer, ya'ni 8 bayt. Uzunlik &str'da reference ichida turadi, chunki str o'zi dynamically sized. Capacity yo'q, chunki &str buferga egalik qilmaydi va uni o'zgartirolmaydi."
  - q: |
      Quyidagi dastur debug rejimda (`cargo run`) nima bilan tugaydi?

      ```rust
      fn main() {
          let tarmoq = [0.0_f64; 3_000_000];
          println!("{}", tarmoq.len());
      }
      ```
    options:
      - "3000000 chiqaradi: katta massivni kompilyator o'zi avtomatik heap'ga ko'chiradi"
      - "Kompilyatsiya xatosi: stack'ga sig'maydigan massivni kompilyator oldindan rad etadi"
      - "3000000 chiqaradi: stack dev profilida kerakli hajmgacha o'zi kengayib boraveradi"
      - "Stack overflow bilan to'xtaydi: 24 MB odatdagi 8 MiB main thread stack'iga sig'maydi"
    answer: 3
    explain: "Massiv qiymati to'liq stack frame'ning ichida joylashadi. 3 000 000 * 8 bayt = 24 000 000 bayt, bu tipik 8 MiB stack'dan ko'p. Compiler bunday massivni o'zi heap'ga ko'chirmaydi. Savolda debug rejim aytilgan sababi: `-O` bilan optimizator bu misolda massivni butunlay olib tashlaydi va dastur 3000000 chiqaradi, ya'ni stack'ga sig'maslik xatosi optimizatsiyaga bog'liq tarzda yashirinishi mumkin, uni kafolat deb bo'lmaydi. Yechim: `vec![0.0_f64; 3_000_000]` bilan heap'da ajratish."
  - q: "Funksiya ichida `let satr = String::from(\"gps\");` e'lon qilingan va funksiya tugadi. Heap buferi qachon va kim tomonidan bo'shatiladi?"
    options:
      - "Garbage collector keyingi tozalash siklida, unga reference qolmaganini ko'rgach"
      - "Scope tugagan joyda, kompilyator qo'ygan drop chaqiruvi bilan"
      - "Dasturchi `free(satr)` ni qo'lda chaqirganda, aks holda xotira leak bo'ladi"
      - "Dastur tugaganda, chunki heap'dagi buferlarni faqat operatsion tizim oladi"
    answer: 1
    explain: "Rust'da garbage collector yo'q. Compiler scope tugaydigan joyga String'ni drop qilish kodini qo'shadi va u heap buferini qaytaradi. Bu deterministik: vaqti kod tuzilishidan ma'lum. Qo'lda free yozish shart emas va (xavfsiz kodda) mumkin ham emas."
  - q: "`let nom: str = *\"datchik\";` nega kompilyatsiya bo'lmaydi?"
    options:
      - "`str` o'zgaruvchi tipi sifatida band qilingan va uni yozib bo'lmaydi"
      - "String literal'ni `*` bilan dereference qilish sintaksisda taqiqlangan"
      - "`str` o'lchami noma'lum, local o'zgaruvchi esa Sized bo'lishi shart"
      - "Literal'ning tipi String, uni `str` tipiga o'zgartirib bo'lmaydi"
    answer: 2
    explain: "Stack frame o'lchami kompilyatsiya vaqtida aniq bo'lishi kerak, shuning uchun local o'zgaruvchilar Sized bo'lishi shart. `str` uzunligi tipda yo'q, uni faqat `&str` kabi pointer orqali ishlatamiz. Xato kodi E0277."
  - q: "`Vec<GpsPoint>` ichida 10 000 ta nuqta bor. `size_of::<Vec<GpsPoint>>()` (64-bit) nechani qaytaradi?"
    options:
      - "160000: barcha elementlar hajmi ham Vec o'lchamiga qo'shiladi"
      - "24: o'lcham element soniga bog'liq emas, chunki ular heap'da"
      - "8: Vec faqat heap buferiga qaragan bitta pointer'dan iborat"
      - "16: o'lcham bitta GpsPoint elementining o'lchamiga teng"
    answer: 1
    explain: "size_of tip uchun hisoblanadi, qiymat uchun emas. Vec har doim pointer, length va capacity saqlaydi (3 ta so'z). Elementlar heap buferida, ularning umumiy hajmini `len() * size_of::<GpsPoint>()` ko'rsatadi."
task:
  title: "Stack'ga sig'maydigan buferni heap'ga ko'chirish"
  prompt: |
    Avtopark monitoring platformasida bir soatlik yoqilg'i datchigi o'qishlari (har soniyada bitta `f64`) bufer sifatida massivda saqlanadi. Dastur kompilyatsiya bo'ladi, lekin ishga tushganda `has overflowed its stack` xabari bilan to'xtaydi.

    Vazifa: `hisobla` funksiyasini va `main`ni o'zgartirib, bufer heap'da (`Vec<f64>`) saqlansin va dastur xatosiz tugasin. `hisobla` endi `&[f64]` slice qabul qilsin (bu `Vec` ham, massiv ham uzatish imkonini beradi). Natija: o'qishlar yig'indisi va o'rtachasi.

    Starter kodda xato run vaqtida chiqadi, kompilyatsiyada emas. Sizdan bufer katta bo'lgani uchun uni stack'da ushlamaslik talab qilinadi.
  lang: rust
  starter: |
    const SONIYA: usize = 3_000_000;

    fn hisobla(o_qishlar: [f64; SONIYA]) -> (f64, f64) {
        let jami: f64 = o_qishlar.iter().sum();
        (jami, jami / SONIYA as f64)
    }

    fn main() {
        let mut bufer = [0.0_f64; SONIYA];
        for (i, x) in bufer.iter_mut().enumerate() {
            *x = (i % 10) as f64;
        }
        let (jami, o_rtacha) = hisobla(bufer);
        println!("jami = {jami}, o'rtacha = {o_rtacha}");
    }
  solution: |
    const SONIYA: usize = 3_000_000;

    fn hisobla(o_qishlar: &[f64]) -> (f64, f64) {
        let jami: f64 = o_qishlar.iter().sum();
        (jami, jami / o_qishlar.len() as f64)
    }

    fn main() {
        let mut bufer = vec![0.0_f64; SONIYA];
        for (i, x) in bufer.iter_mut().enumerate() {
            *x = (i % 10) as f64;
        }
        let (jami, o_rtacha) = hisobla(&bufer);
        println!("jami = {jami}, o'rtacha = {o_rtacha}");
        assert_eq!(bufer.len(), SONIYA);
        assert_eq!(std::mem::size_of_val(&bufer), 24);
    }
  solutionNotes: |
    - `[f64; 3_000_000]` qiymati 24 MB va u stack frame ichida joylashadi. Starter'da u `main` frame'ida va yana `hisobla` argumenti sifatida nusxalanadi, shuning uchun 8 MiB stack tugaydi.
    - `vec![0.0_f64; SONIYA]` baytlarni heap'da ajratadi, stack'da esa faqat 24 baytli sarlavha qoladi (`size_of_val(&bufer)` buni ko'rsatadi).
    - `&[f64]` parametri heap'dagi buferni ko'chirmasdan, faqat pointer va uzunlikni (16 bayt) uzatadi. Funksiya Vec'ga ham, massivga ham ishlaydi.
    - O'rtacha uchun `SONIYA` o'rniga `o_qishlar.len()` ishlatilgan: funksiya endi konstantaga bog'liq emas.
  checklist:
    - "Bufer `Vec<f64>` sifatida heap'da ajratilgan"
    - "`hisobla` `&[f64]` qabul qiladi va buferni ko'chirmaydi"
    - "Dastur stack overflow'siz tugaydi va `jami = 13500000, o'rtacha = 4.5` ga yaqin natija chiqaradi"
    - "O'rtacha `len()` orqali hisoblanadi"
---

## Muammo

Dastur ishlaganda har bir qiymat xotiraning biror joyida turadi, va "qayerda" degan savol bir necha real xatoning ildizi. C'da dasturchi `malloc` bilan xotira oladi va `free` bilan qaytaradi. Bir marta ortiqcha `free` double free bo'ladi, bir marta unutilsa xotira oqadi (leak), `free`dan keyin o'qish esa use-after-free: bu uchalasi ham production'dagi xavfsizlik zaifliklarining katta qismi. JavaScript yoki Go'da buning teskarisi: garbage collector (GC) hamma ishni o'zi qiladi, lekin xotira qachon bo'shashi dastur ko'rmaydigan fon jarayonga bog'liq, va runtime ustiga xotira hamda CPU xarajati qo'shiladi.

Rust uchinchi yo'lni tanlaydi. Xotirani bo'shatish vaqti qo'lda yozilmaydi va runtime'da aniqlanmaydi: u kompilyatsiya vaqtida kod tuzilishidan chiqariladi. Buni tushunish uchun avval qiymatlar qayerda yashashini bilish kerak. Bu dars shu poydevorni qo'yadi: stack, heap va `String`, `Vec`, `Box` kabi tiplarning ichki tuzilishi. Keyingi darslardagi (ownership, move, borrowing) har bir qoida aynan shu rasmga tayanadi.

## Asosiy g'oya

### Stack: funksiya chaqiruvi frame'lari

Har bir funksiya chaqirilganda stack'da yangi **frame** ajratiladi: unda funksiyaning local o'zgaruvchilari va argumentlari turadi. Funksiya tugaganda frame butunlay olib tashlanadi. Stack tartibi oxirgi kirgan birinchi chiqadi (LIFO), shuning uchun ajratish va bo'shatish stack pointer'ni siljitishdan iborat. Buning sharti: frame'dagi har bir qiymatning o'lchami kompilyatsiya vaqtida ma'lum bo'lishi kerak. `i32`, `f64`, `bool`, `char`, tuple va `[f64; 3]` kabi massivlar shu shartni bajaradi.

```mermaid
flowchart TB
    subgraph S["Stack (eng yangi frame tepada)"]
        direction TB
        F3["hisobla frame: nuqta_soni = 3, jami = 0.0"]
        F2["yigish frame: yoqilgi = 41.5"]
        F1["main frame: id = 7"]
    end
    F1 --> F2 --> F3
```

### Heap: o'lchami noma'lum yoki uzoq yashaydigan ma'lumot

Foydalanuvchi kiritgan matn, serverga kelgan GPS nuqtalari ro'yxati, JSON javob: bularning uzunligi dastur ishlaganda ma'lum bo'ladi va o'zgarishi mumkin. Ular heap'da yashaydi. Heap'dan joy so'rash allocator'ga murojaat qilishni bildiradi: u mos bo'sh joyni topadi va uning manzilini (pointer) qaytaradi. Hozirgi Rust'da default global allocator "unspecified" deb hujjatlangan (odatda tizim allocator'i), shuning uchun darsda biror aniq allocator'ga tayanmaymiz.

Pointer o'zi sobit o'lchamli (64-bit platformada 8 bayt), shuning uchun u stack'da tura oladi. Mana `String`, `Vec` va `Box` nega shunday tuzilgan: stack'da kichik sarlavha, heap'da asosiy ma'lumot.

```mermaid
flowchart LR
    subgraph ST["Stack frame"]
        direction TB
        N["nom: String (24 bayt)"]
        P["ptr"]
        L["len = 8"]
        C["cap = 8"]
        N --- P
        N --- L
        N --- C
    end
    subgraph HP["Heap"]
        B["T o s h k e n t (8 bayt, UTF-8)"]
    end
    P --> B
```

Standart kutubxona hujjati `String`ni aynan shunday ta'riflaydi: pointer, length va capacity, bufer esa har doim heap'da. `len` - hozir ishlatilayotgan baytlar, `capacity` - ajratilgan jami joy. Bu ikki son farq qilgani uchun `push_str` har safar allocator'ga murojaat qilmaydi. `Vec<T>` ham xuddi shu uch maydon, faqat bufer `T` elementlaridan iborat. `Box<T>` esa faqat pointer: qiymatni heap'ga qo'yadi (45-darsda batafsil).

Quyidagi dasturda turli tiplarning o'lchamini ko'ramiz. `size_of` Rust 1.80 dan prelude'da, import kerak emas.

```rust run
struct GpsPoint {
    lat: f64,
    lon: f64,
}

fn main() {
    let nuqta = GpsPoint {
        lat: 41.31,
        lon: 69.24,
    };
    println!("nuqta: {}, {}", nuqta.lat, nuqta.lon);
    println!("i32: {} bayt", size_of::<i32>());
    println!("GpsPoint: {} bayt", size_of::<GpsPoint>());
    println!("[GpsPoint; 3]: {} bayt", size_of::<[GpsPoint; 3]>());
    println!("&str: {} bayt", size_of::<&str>());
    println!("String: {} bayt", size_of::<String>());
    println!("Vec<GpsPoint>: {} bayt", size_of::<Vec<GpsPoint>>());
    println!("Box<GpsPoint>: {} bayt", size_of::<Box<GpsPoint>>());
}
```

```text
nuqta: 41.31, 69.24
i32: 4 bayt
GpsPoint: 16 bayt
[GpsPoint; 3]: 48 bayt
&str: 16 bayt
String: 24 bayt
Vec<GpsPoint>: 24 bayt
Box<GpsPoint>: 8 bayt
```

`struct GpsPoint { lat: f64, lon: f64 }` - ikki maydonli yangi tip e'loni (struct'lar 21-darsda batafsil). Natijada ikkita qonuniyat ko'rinadi. Birinchisi, `Vec<GpsPoint>` ichida nechta nuqta bo'lishidan qat'i nazar, o'zi 24 bayt: o'lcham tip uchun hisoblanadi, qiymat uchun emas. Ikkinchisi, `&str` 16 bayt: matn baytlariga pointer va uzunlik. Bunday ikki so'zli reference'ni fat pointer deymiz. Qiymatlar `size_of` hujjatida aytilganidek kompilyatsiyalar orasida kafolatlanmagan (primitivlardan tashqari), shuning uchun ularni "hozirgi 64-bit platformada" deb o'qing.

### len, capacity va qayta ajratish

`len` va `capacity` farqini ko'rish uchun `String`ni oldindan joy bilan yarating va unga matn qo'shing. `as_ptr` bufer manzilini qaytaradi. Joy yetarli bo'lsa, `push_str` buferni ko'chirmaydi va manzil o'zgarmaydi: bu `capacity` hujjatlangan xatti-harakati.

```rust run
fn main() {
    let mut yorliq = String::with_capacity(32);
    yorliq.push_str("Toshkent");
    let manzil_oldin = yorliq.as_ptr();

    yorliq.push_str("-depo-7");
    let manzil_keyin = yorliq.as_ptr();

    println!("len = {}", yorliq.len());
    println!("capacity yetarli: {}", yorliq.capacity() >= 32);
    println!("bufer ko'chmadi: {}", manzil_oldin == manzil_keyin);
    println!("matn: {yorliq}");
}
```

```text
len = 15
capacity yetarli: true
bufer ko'chmadi: true
matn: Toshkent-depo-7
```

Capacity oshib ketsa vaziyat boshqacha: `String` yangi, kattaroq heap buferini ajratadi, baytlarni ko'chiradi va eskisini qaytaradi, ya'ni manzil o'zgaradi. Shu sababli "buferga ko'rsatuvchi reference ushlab turib, `String`ga yozish" xavfli: reference eski, bo'shatilgan joyga qarab qolishi mumkin edi. Rust buni compile vaqtida taqiqlaydi (12-dars).

### Rust xotirani qachon qaytaradi

Rust heap xotirasini o'zi qaytaradi, lekin GC kabi alohida jarayon bilan emas. Qoida oddiy: har bir heap qiymatning **egasi** bo'ladi, ya'ni bitta o'zgaruvchi, va ega scope'dan chiqqanda compiler qo'ygan drop chaqiruvi `String` buferini allocator'ga qaytaradi. Buni **RAII** (Resource Acquisition Is Initialization: resurs obyekt yaratilganda olinadi va obyekt scope'dan chiqqanda qaytariladi) deyiladi, C++ dan tanish. Farq shundaki, Rust'da compiler qiymat kimga tegishli ekanini kuzatib boradi va xato qilishga yo'l qo'ymaydi. Bu "egalik" qoidalari keyingi darsning mavzusi (10-dars).

## Chuqurroq: stack overflow va o'lchami noma'lum tiplar

### Frame'ga sig'maydigan massiv

Stack cheklangan. Tipik Linux'da main thread uchun 8 MiB (`ulimit -s`), `std::thread` hujjatiga ko'ra Rust'da yangi thread'lar uchun default 2 MiB (platformaga bog'liq va o'zgarishi mumkin). Katta massivni stack'da yaratsangiz, frame'ga sig'maydi. Quyidagi kod kompilyatsiya bo'ladi, lekin ishga tushganda yiqiladi:

```rust
fn main() {
    let readings = [0.0_f64; 2_000_000];
    let sum: f64 = readings.iter().sum();
    println!("jami: {sum}");
}
```

2 000 000 ta `f64` 16 MB, bu 8 MiB'dan ko'p. Debug rejimda ishga tushirish natijasi:

```text
thread 'main' (23778) has overflowed its stack
fatal runtime error: stack overflow, aborting
```

Qavs ichidagi thread identifikatori har safar boshqacha. Bu **compile-time xato emas**: massivning o'lchami ma'lum, compiler uni qabul qiladi, chunki stack chegarasi operatsion tizimdan keladi. Yechim: ma'lumotni heap'ga qo'yish, ya'ni `vec![0.0_f64; 2_000_000]`. Endi frame'da faqat 24 baytli sarlavha turadi.

Rekursiya ham xuddi shunday stack'ni to'ldiradi: chuqurligi cheklanmagan rekursiv funksiya har chaqiruvda yangi frame qo'shadi. Real servisda bu ko'pincha tashqaridan kelgan chuqur ichma-ich JSON yoki daraxt bilan chiqadi. Chuqurlikni cheklash yoki iterativ yozish kerak.

### Sized va dynamically sized tiplar

Stack frame o'lchami kompilyatsiya vaqtida aniq bo'lgani uchun, local o'zgaruvchi va funksiya argumenti **Sized** bo'lishi shart. `str` (matn baytlari ketma-ketligi), `[T]` (slice) va `dyn Trait` (29-dars) tiplarining o'lchami tipda yo'q. Ularni qiymat sifatida ushlashga urinsak:

```rust
fn main() {
    let nom: str = *"datchik-7";
    println!("{}", nom.len());
}
```

```text
error[E0277]: the size for values of type `str` cannot be known at compilation time
 --> src/main.rs:2:9
  |
2 |     let nom: str = *"datchik-7";
  |         ^^^ doesn't have a size known at compile-time
  |
  = help: the trait `Sized` is not implemented for `str`
  = note: all local variables must have a statically known size
help: consider borrowing here
  |
2 |     let nom: &str = *"datchik-7";
  |              +
```

Xato xabarini o'qing: asosiy qator `error[E0277]` va `doesn't have a size known at compile-time` ostida joylashgan. `help` qismi yechimni aytadi: `&str` ishlating. Reference esa Sized, chunki u pointer (va fat pointer holatida uzunlik) saqlaydi. 7-darsda o'rgangan `&str`, `&[T]` slice'lari shu sababli doim reference orqali ishlatiladi. Rust xato kodini ham beradi: `rustc --explain E0277` to'liq izoh chiqaradi.

### Literal'lar qayerda turadi

`"Toshkent"` kabi string literal'ning baytlari dastur binary'sining o'zida (o'qish uchun ajratilgan qismida) yashaydi va dastur tugaguncha mavjud. Literal tipi `&'static str`: reference ham static xotiraga qaraydi (`'static` haqida 18-darsda). Shu sababli literal'ni `String`ga aylantirganimizda (`String::from`, `.to_string()`) baytlar nusxalanib, heap'ga yangi bufer ajratiladi. Bu nusxalash xarajati yashiringan emas: `String::from` chaqiruvini kodda ko'rasiz.

## Misol: o'qishlar buferi va uning sarlavhasi

Servisga bitta yetkazib berish mashinasidan GPS nuqtalari oqimi keladi. Biz ularni `Vec<GpsPoint>`da saqlaymiz. Quyidagi dastur sarlavha (stack) va ma'lumot (heap) o'lchamini ajratib ko'rsatadi:

```rust run
struct GpsPoint {
    lat: f64,
    lon: f64,
}

fn main() {
    let mut track: Vec<GpsPoint> = Vec::with_capacity(100);
    for i in 0..40 {
        track.push(GpsPoint {
            lat: 41.31 + i as f64 * 0.001,
            lon: 69.24,
        });
    }

    let header = size_of_val(&track);
    let data = track.len() * size_of::<GpsPoint>();
    let reserved = track.capacity() * size_of::<GpsPoint>();

    println!("stack'dagi sarlavha: {header} bayt");
    println!("heap'dagi ma'lumot: {data} bayt");
    println!("heap'da band joy (capacity): {reserved} bayt");
    println!("birinchi nuqta: {:.3}, {:.2}", track[0].lat, track[0].lon);
    println!("oxirgi nuqta: {:.3}, {:.2}", track[39].lat, track[39].lon);
}
```

```text
stack'dagi sarlavha: 24 bayt
heap'dagi ma'lumot: 640 bayt
heap'da band joy (capacity): 1600 bayt
birinchi nuqta: 41.310, 69.24
oxirgi nuqta: 41.349, 69.24
```

`Vec::with_capacity(100)` allocator'dan 100 ta nuqtalik joyni bir marta oladi: keyingi 40 ta `push` yangi ajratmasiz bajariladi. Capacity `with_capacity`da so'ralgan sondan kam bo'lmasligi hujjatlangan, bu misolda aynan 100 chiqdi. Agar `Vec::new()` ishlatilsa, `Vec` o'sishda bufer kattalashtiriladi va kerak bo'lsa ma'lumot yangi joyga ko'chadi. Bu kod yo'lini 39-darsda ko'ramiz. Hozircha eslang: **`Vec` o'zgarmas 24 baytli sarlavha va o'zgaruvchan o'lchamli heap buferidan iborat**.

Oxirgi nuqta yozuvidagi `track[39]` - indeks orqali murojaat. Chegaradan chiqsa Rust panic qiladi (nomaqbul xotiraga o'qimaydi), bu C'dan farq.

## Qachon qo'llamaslik kerak

"Heap sekin, stack tez, hamma narsani stack'ga qo'ying" degan umumiy qoida to'g'ri emas. Stack'ga ajratish arzon, lekin ma'lumot bo'lagi kattalashganda yoki uzoq yashashi kerak bo'lganda heap majburiy: `Vec`, `String`, trait object'lar, ko'p thread'lar o'rtasida ulashiladigan ma'lumot. Har `Box::new`ni "optimizatsiya" deb qo'shish ham zararli: ortiqcha pointer murojaati xotira joylashuvini yomonlashtiradi va allocator'ga qo'shimcha yuk beradi.

Ikkinchi tomondan, hamma kichik narsani `String`da saqlash ham har safar ajratish demak. Servisning issiq yo'lida (har soniyada ming marta chaqiriladigan kod) ortiqcha ajratmalar o'lchanadigan xarajat bo'ladi. Lekin "o'lchanadigan" so'zi muhim: avval profiling (86-dars), keyin optimizatsiya. Birinchi o'rganish bosqichida to'g'ri yozishga e'tibor bering, tezlashtirishga emas.

Va nihoyat, bu darsdagi o'lchamlar (`size_of` natijalari) tilning kafolati emas, implementatsiya tafsiloti. Dasturingiz mantiqini `String`ning 24 baytligiga bog'lamang.

## Boshqa tillar bilan: GC, malloc va escape analysis

- **TypeScript/Node.js:** obyektlar (`{}`, massiv, string) V8 heap'ida yashaydi, GC ularni tozalaydi. Qaysi qiymat qaysi heap bo'lagida turishini dasturchi boshqarmaydi, bo'shatish vaqti ham ko'rinmaydi.
- **Go:** compiler escape analysis bilan qiymat stack'da qolishi yoki heap'ga "qochishini" o'zi hal qiladi, bo'shatishni GC bajaradi. Rust'da joylashuv tip va kod bilan aniq: `Vec`, `Box`, `String` heap'ni bildiradi, qolgani stack'da.
- **C:** joylashuv Rust'dagiga o'xshash (stack frame + malloc'langan bufer), lekin `free` qo'lda va compiler uni tekshirmaydi. Rust ham xuddi shu mashina modelini ishlatadi, farqi: `free` chaqiruvini compiler qo'yadi va qiymat egasini kuzatadi.
- **C++:** RAII bor (destruktorlar scope tugaganda ishlaydi), Rust ham shunday. Farq: C++'da nusxalash default, Rust'da ko'chirish (move) default. Bu 10-darsning mavzusi.

## Xulosa

- Stack - funksiya frame'lari: tez, LIFO, o'lchami kompilyatsiya vaqtida ma'lum qiymatlar uchun. U cheklangan, katta massiv yoki cheksiz rekursiya `stack overflow` beradi (bu run-time xato).
- Heap - o'lchami noma'lum yoki o'zgaradigan ma'lumot uchun. `String`, `Vec<T>` stack'da (pointer, length, capacity) sarlavhani, heap'da asosiy buferni saqlaydi; `Box<T>` faqat pointer.
- `str`, `[T]`, `dyn Trait` dynamically sized: ularni faqat `&str`, `&[T]`, `&dyn Trait` kabi pointer orqali ishlatamiz (E0277).
- Rust'da GC ham, qo'lda `free` ham yo'q: heap qiymatning egasi scope'dan chiqqanda compiler qo'ygan drop buferni qaytaradi.
- `size_of` tip o'lchamini beradi, qiymatning heap'dagi hajmini emas: u uchun `len() * size_of::<T>()` yoki `capacity()` kerak.
