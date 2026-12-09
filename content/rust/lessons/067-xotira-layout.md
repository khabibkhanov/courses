---
n: 67
slug: xotira-layout
title: "Xotira joylashuvi: size, align, repr(C) va niche optimizatsiyasi"
summary: "Struct, enum va pointer'lar xotirada qanday joylashadi: size va alignment, padding, compiler'ning maydonlarni qayta tartiblashi, #[repr(C)], repr(transparent), repr(u8), packed, niche optimizatsiyasi va Option<Box<T>> nega qo'shimcha joy olmasligi."
duration: 45
sources:
  - id: rust-ref
    note: "Type layout bo'limi: size va alignment, pointer layout, repr(Rust), repr(C) algoritmi, primitive representation, align va packed modifier'lari, repr(transparent)"
  - id: rust-nomicon
    note: "Data Representation in Rust bo'limi: alignment, padding va repr(Rust) qayta tartiblashi haqida umumiy tushuncha"
  - id: rust-std
    note: "std::mem (size_of, align_of, offset_of!) va core::option hujjatidagi Representation bo'limi: null pointer optimization kafolatlangan tiplar ro'yxati"
quiz:
  - q: "Quyidagi struct'lar uchun x86_64 Linux'da qaysi gap to'g'ri? `struct A { a: u8, b: u64, c: u8 }` (repr yo'q) va `#[repr(C)] struct B { a: u8, b: u64, c: u8 }`."
    options:
      - "Ikkalasi ham 24 bayt: padding har doim maydonlar tartibida qo'shiladi"
      - "A odatda 16, B esa aniq 24 bayt: repr(Rust) maydonlarni qayta tartiblashi mumkin, repr(C) deklaratsiya tartibini saqlaydi"
      - "A 10 bayt, B 24 bayt: Rust padding qo'shmaydi"
      - "Ikkalasi ham 16 bayt: compiler har doim maydonlarni saralaydi"
    answer: 1
    explain: "repr(C) algoritmi: a ofset 0, b 8 ga tekislanadi (ofset 8), c ofset 16, oxirida struct hajmi alignment (8) ga karrali bo'ladi, ya'ni 24. Default repr(Rust) bo'yicha compiler maydonlarni tartiblashi mumkin (u64, u8, u8 + padding = 16), lekin buni Reference kafolatlamaydi, shuning uchun 16 'odatda' deb aytiladi. Padding Rust'da ham bor, 10 bayt bo'lishi mumkin emas, chunki b'ning ofseti 8 ga karrali bo'lishi shart."
  - q: "`Option<Box<Reading>>` nega `Box<Reading>` bilan bir xil hajmda?"
    options:
      - "Option<T> har doim T bilan bir xil hajmda bo'ladi"
      - "Box<T> ichida allaqachon Option uchun alohida tag bayti bor"
      - "Compiler None'ni null pointer sifatida saqlaydi: Box hech qachon null bo'lmaydi, shuning uchun 0 qiymati tag vazifasini bajaradi (niche)"
      - "Option<Box<T>> aslida heap'da saqlanadi, shuning uchun hajmi hisoblanmaydi"
    answer: 2
    explain: "Niche - tipning hech qachon qabul qilmaydigan bit patternlari. Box<T> null emas, shuning uchun None uchun null patternidan foydalanish mumkin, alohida tag kerak emas. Bu std hujjatida Box<U> (U: Sized), &U, &mut U, fn, NonZero* va NonNull<U> uchun kafolatlangan. Option<u32> esa niche'ga ega emas va 8 bayt oladi."
  - q: "Quyidagi kod nima uchun kompilyatsiya bo'lmaydi?\n\n```rust\n#[repr(C, packed)]\nstruct Frame { kind: u8, value: u32 }\n\nfn main() {\n    let f = Frame { kind: 1, value: 42 };\n    let r = &f.value;\n    println!(\"{r}\");\n}\n```"
    options:
      - "packed struct'larni umuman yaratib bo'lmaydi"
      - "value maydoni private, shuning uchun reference olib bo'lmaydi"
      - "println! packed tiplar bilan ishlamaydi"
      - "u32 maydon packed struct'da 1 bayt aligned bo'lishi mumkin, misaligned reference yaratish UB, shuning uchun E0793 xatosi"
    answer: 3
    explain: "Reference doim alignment talabiga javob berishi shart. packed struct maydonining manzili 4 ga karrali bo'lmasligi mumkin, shuning uchun &f.value taqiqlanadi (E0793). Yechim: qiymatni local o'zgaruvchiga nusxalash (`let v = f.value;`) yoki `&raw const f.value` va `read_unaligned`. Maydon private emas (bir modulda), println! esa ishlaydi, lekin u ham reference oladi."
  - q: "`size_of::<Option<Option<bool>>>()` nima qaytaradi va nega?"
    options:
      - "1: bool faqat 0 va 1 qiymatlarini ishlatadi, 2 va undan keyingi patternlar ikkala Option darajasi uchun ham tag vazifasini bajaradi"
      - "2: har bir Option darajasi 1 bayt tag qo'shadi"
      - "4: ichma-ich Option'lar hizalanadi"
      - "0: bool nol o'lchamli tip"
    answer: 0
    explain: "bool 256 ta bit patternining faqat ikkitasini (0, 1) ishlatadi, qolgan 254 tasi niche. Option<bool> uchun 2 ni None sifatida ishlatish mumkin, Option<Option<bool>> uchun 3 ni. Hammasi 1 baytga sig'adi. Aniq pattern tanlovi compiler ixtiyorida, lekin hajmning 1 bo'lishi amalda kuzatiladi."
  - q: "Telemetriya paketini TCP orqali yuborish uchun `#[repr(C)] struct Header` ni baytlarga to'g'ridan-to'g'ri nusxalash (memcpy) nima uchun yomon g'oya?"
    options:
      - "Rust struct'ni baytga o'girishni umuman taqiqlaydi"
      - "repr(C) struct'lar heap'da turadi, stack'dan nusxalab bo'lmaydi"
      - "Padding baytlari initsializatsiya qilinmagan, endianness mashinaga bog'liq va boshqa platformada layout farq qilishi mumkin: wire format'ni maydonma-maydon to_le_bytes/from_le_bytes bilan aniq yozish kerak"
      - "Faqat packed struct'larni yuborish mumkin"
    answer: 2
    explain: "Padding baytlarini baytlar sifatida o'qish initsializatsiya qilinmagan xotirani o'qish (UB), endianness va ba'zan alignment platformaga bog'liq. Wire format - alohida kelishuv: maydonlarni aniq tartibda va aniq endianness bilan yozing. repr(C) layout'ni barqaror qiladi, lekin tarmoq formatini emas."
  - q: "`size_of::<&[u8]>()` va `size_of::<&u8>()` x86_64 da mos ravishda nechaga teng va nima uchun?"
    options:
      - "8 va 8: reference har doim bitta pointer"
      - "16 va 16: reference'lar doim 2 so'z"
      - "8 va 16: oddiy reference qo'shimcha metadata saqlaydi"
      - "16 va 8: slice reference'i 'fat pointer' (ma'lumot manzili va uzunlik), oddiy reference esa 'thin' (faqat manzil)"
    answer: 3
    explain: "Sized tipga ko'rsatuvchi pointer usize bilan bir xil o'lchamda. Unsized tipga (slice, str, dyn Trait) ko'rsatuvchi pointer qo'shimcha metadata ham saqlaydi: slice va str uchun uzunlik, dyn Trait uchun vtable manzili. Reference faqat hozirgi compiler'da ikki so'z, aniq 2x ekanligi kafolatlanmagan, lekin sized pointer'dan kichik emasligi kafolatlangan."
task:
  title: "Sample struct'ini 32 baytdan 16 baytgacha qisqartiring"
  prompt: |
    Avtopark monitoring platformasida har bir datchik o'qishi `Sample` struct'ida saqlanadi. Struct `#[repr(C)]`, chunki uni C kutubxonasiga uzatish rejalashtirilgan, shuning uchun compiler maydonlarni o'zi qayta tartiblay olmaydi. Hozir struct 32 bayt oladi, millionlab nuqta saqlanganda bu sezilarli xotira.

    Vazifa:
    1. Maydonlar tartibini o'zgartirib (repr(C) qoladi, maydon nomlari va tiplari o'zgarmaydi) `Sample` hajmini 16 baytga tushiring.
    2. Hajm kelajakda tasodifan o'zgarib ketmasligi uchun compile-time tekshiruv qo'shing: `const _: () = assert!(...)`.
    3. `main` da hajm va `ts` maydoni ofsetini (`offset_of!`) chiqaring.
  lang: rust
  starter: |
    use std::mem::{offset_of, size_of};

    #[allow(dead_code)]
    #[repr(C)]
    pub struct Sample {
        pub active: bool,
        pub ts: u64,
        pub sensor: u8,
        pub fuel: u32,
        pub flags: u8,
    }

    fn main() {
        println!("Sample hajmi: {} bayt", size_of::<Sample>());
        println!("ts ofseti: {}", offset_of!(Sample, ts));
    }
  solution: |
    use std::mem::{offset_of, size_of};

    #[allow(dead_code)]
    #[repr(C)]
    pub struct Sample {
        pub ts: u64,
        pub fuel: u32,
        pub active: bool,
        pub sensor: u8,
        pub flags: u8,
    }

    // Hajm tasodifan o'zgarsa, loyiha kompilyatsiya bo'lmaydi.
    const _: () = assert!(size_of::<Sample>() == 16);

    fn main() {
        println!("Sample hajmi: {} bayt", size_of::<Sample>());
        println!("ts ofseti: {}", offset_of!(Sample, ts));
    }
  solutionNotes: |
    - repr(C) maydonlarni deklaratsiya tartibida joylaydi va har birini o'z alignment'iga tekislaydi. Eski tartibda `bool` dan keyin `u64` uchun 7 bayt, `u8` dan keyin `u32` uchun 3 bayt va oxirida yana padding qo'shilgan: jami 32.
    - Katta alignment'li maydonlarni oldinga qo'yish (u64, u32, keyin 1 baytlilar) padding'ni oxiriga yig'adi: 8 + 4 + 3 = 15, struct hajmi alignment (8) ga karrali bo'lishi uchun 16 gacha to'ldiriladi.
    - `const _: () = assert!(...)` compile-time tekshiruv: shart yolg'on bo'lsa, build to'xtaydi. Bu layout'ga tayanadigan FFI kodida foydali.
    - `offset_of!(Sample, ts)` endi 0 chiqaradi, chunki `ts` birinchi maydon.
  checklist:
    - "`Sample` hajmi 16 bayt"
    - "`#[repr(C)]` saqlangan, maydon nomlari va tiplari o'zgarmagan"
    - "`const _: () = assert!(size_of::<Sample>() == 16);` qo'shilgan"
    - "`main` hajm va ts ofsetini chiqaradi"
---

## Muammo

Avtopark monitoring platformasi sekundiga o'n minglab GPS nuqtasi va yoqilg'i datchigi o'qishlarini qabul qiladi. Har bir o'qish kichik struct: vaqt tamg'asi, datchik raqami, qiymat, holat bayroqlari. Ularni `Vec<Sample>` ga yig'sangiz, bitta o'qish 32 bayt o'rniga 16 bayt olishi xotira sarfini ikki baravar kamaytiradi. Boshqa tomondan, shu struct'ni C kutubxonasiga uzatish yoki fayldan baytlar sifatida o'qish kerak bo'lsa, maydonlar aynan qaysi ofsetda turganini bilishingiz shart. Aks holda C tomoni noto'g'ri baytlarni o'qiydi.

Ikkala holatda ham savol bitta: tip xotirada aynan qanday joylashadi? Node.js'da bu savol deyarli yo'q: obyektning ichki tuzilishini engine yashiradi. C'da javob aniq: maydonlar yozilgan tartibda, alignment bo'yicha padding bilan. Rust esa o'rtada turadi. Default holatda layout'ni compiler tanlaydi va u har versiyada o'zgarishi mumkin, lekin `#[repr(...)]` attribute bilan aniq kelishuv qilish mumkin. Bu dars o'sha kelishuvlarni, ularning narxini va Rust'ning eng chiroyli optimizatsiyalaridan biri bo'lgan niche'ni ko'rsatadi. Keyingi darslarda (68-71) unsafe va FFI shu bilimga tayanadi: raw pointer'ni to'g'ri tekislash, C struct'ini Rust'da e'lon qilish layout'ni tushunishsiz mumkin emas.

## Asosiy g'oya

### Size va alignment

Har bir qiymatning ikki xarakteristikasi bor. **Size** - tip egallaydigan baytlar soni. **Alignment** - qiymat qaysi manzillarda turishi mumkinligi: alignment n bo'lsa, manzil n ga karrali bo'lishi shart. Alignment doim 2 ning darajasi (1, 2, 4, 8, 16...). Protsessor `u64` ni 8 ga karrali manzildan bitta operatsiyada o'qiydi, boshqa manzildan o'qish sekinroq, ba'zi arxitekturalarda esa xatoga olib keladi. Rust Reference yana bir qoidani beradi: tip hajmi har doim o'z alignment'iga karrali. Shu sababli massivdagi ketma-ket elementlar orasida bo'sh joy qolmaydi: `[T; N]` hajmi `size_of::<T>() * N`.

Primitiv tiplar uchun Reference jadvali aniq: `bool`, `u8`, `i8` - 1 bayt; `u16` - 2; `u32`, `f32`, `char` - 4; `u64`, `f64` - 8; `u128` - 16; `usize` va `isize` - manzil o'lchamida (64 bitli tizimda 8). Alignment odatda hajmga teng, lekin platformaga bog'liq. Masalan, `u128` ning alignment'i ba'zi platformalarda 16 dan kichik. Shuning uchun faqat `align_of::<T>()` ga tayaning, taxmin qilmang.

Funksiyalar `std::mem::size_of::<T>()`, `align_of::<T>()` (qiymat uchun `size_of_val`, `align_of_val`) va maydon ofseti uchun `offset_of!(Tip, maydon)` makrosi. `size_of`, `align_of` va `offset_of!` `const` kontekstda ishlaydi, shuning uchun hajmni compile vaqtida tekshirish mumkin.

### Padding va repr(Rust)

Struct maydonlari alignment'ga rioya qilishi uchun orasiga **padding** (bo'sh baytlar) qo'shiladi. Quyidagi struct'ni ko'raylik: `u8`, keyin `u64`, keyin yana `u8`. Agar maydonlar yozilgan tartibda joylansa, `u64` 8 ga tekislanishi uchun birinchi baytdan keyin 7 bayt padding kerak, oxirida yana 7 bayt (struct hajmi 8 ga karrali bo'lishi uchun). Jami 24 bayt, shundan 14 tasi bo'sh.

Rust default'da (`repr(Rust)`) bunday qilmaydi. Reference'ga ko'ra, bu representation uchun faqat soundness talab qilgan kafolatlar beriladi: har maydonning ofseti uning alignment'iga bo'linadi, tipning alignment'i maydonlarning eng kattasidan kam emas va maydonlar bir-birini ustiga yopmaydi. Maydonlar qaysi tartibda turishi kafolatlanmaydi. Amalda compiler maydonlarni alignment bo'yicha saralab, padding'ni kamaytiradi. Natijada yuqoridagi struct 16 bayt bo'ladi. Bu optimizatsiya bepul va avtomatik, lekin u ikki narsani anglatadi: struct'ning layout'i versiyadan versiyaga o'zgarishi mumkin va `repr(Rust)` tipni C bilan almashib bo'lmaydi.

### repr(C)

`#[repr(C)]` layout'ni C tilidagi qoidaga bog'laydi. Reference algoritmni aniq beradi: ofset 0 dan boshlanadi; har maydon uchun ofset uning alignment'iga qadar yuqoriga yaxlitlanadi, maydon shu ofsetga qo'yiladi va ofset maydon hajmiga oshadi; oxirida struct hajmi struct alignment'iga qadar yaxlitlanadi. Maydon tartibi hech qachon o'zgarmaydi. Shu sababli `repr(C)` struct'ning layout'ini qo'lda hisoblash va C header bilan solishtirish mumkin. Bu darsdagi birinchi run bloki aynan shuni ko'rsatadi.

`repr(C)` uchta joyda kerak. Birinchisi, FFI (71-dars): C bilan almashadigan har bir struct. Ikkinchisi, unsafe kod layout'ga tayansa, masalan pointer'ni boshqa tipga o'girganda (69-dars). Uchinchisi, `repr(C)` enum yoki union bilan C-ga mos tagged union yasash. Narxi: compiler endi maydonlarni saralab padding tejay olmaydi, shuning uchun maydonlarni o'zingiz yaxshi tartiblashingiz kerak (katta alignment oldinda).

### Boshqa representation'lar

- `#[repr(transparent)]` - bitta o'lchamli maydonli (va ixtiyoriy nol o'lchamli, masalan `PhantomData`) struct uchun: layout va ABI ichki maydon bilan bir xil bo'ladi. Newtype'ni FFI chegarasidan type-safe o'tkazishning yo'li. Ikkita o'lchamli maydon bo'lsa, compiler E0690 beradi.
- `#[repr(u8)]`, `#[repr(i32)]` va boshqa primitiv representation'lar - enum uchun: discriminant berilgan butun tipda saqlanadi. Field'siz enum shu tip bilan bir xil hajmda bo'ladi. C bilan almashishda `repr(C)` enum hajmi platformaga bog'liq (reference buni "best guess" deydi), shuning uchun portativlik uchun primitiv representation afzal.
- `#[repr(align(N))]` - alignment'ni oshiradi, masalan cache line chegarasiga (64) tekislash uchun. Hajm alignment'ga karrali bo'lgani uchun, maydoni bor `align(16)` struct'ning hajmi 16 ga yaxlitlanadi.
- `#[repr(packed)]` yoki `packed(N)` - alignment'ni kamaytiradi va padding'ni olib tashlaydi. Hajm kichrayadi, lekin maydonga reference olish taqiqlanadi (pastda).

### Pointer'lar: thin va fat

Sized tipga reference yoki pointer bitta manzil: `usize` o'lchamida. Unsized tipga (slice, `str`, `dyn Trait`) pointer qo'shimcha metadata olib yuradi: slice va `str` uchun uzunlik, `dyn Trait` uchun vtable manzili (29-dars). Bunday pointer'larni **fat pointer** deb atashadi. Reference faqat shuni kafolatlaydi: unsized tipga pointer sized pointer'dan kichik emas. Hozirgi compiler'da u aniq ikki so'z. Mutability bu hajmga ta'sir qilmaydi: `&T` va `&mut T` layout bo'yicha bir xil.

## Chuqurroq: niche optimizatsiyasi

`Option<u32>` 8 bayt oladi: 4 bayt qiymat va tag (Some yoki None), alignment tufayli padding bilan. Lekin `Option<Box<Reading>>` faqat 8 bayt, `Box<Reading>` ning o'zi bilan bir xil. Qo'shimcha tag qayerga ketdi?

Javob: **niche**. Ba'zi tiplarning bit patternlarining bir qismi hech qachon qiymat sifatida ishlatilmaydi. `Box<T>` va `&T` hech qachon null emas, shuning uchun 0 patternini `None` uchun ishlatish mumkin. `bool` 256 ta patterndan faqat 0 va 1 ni ishlatadi, qolgan 254 tasi bo'sh. `char` 0x10FFFF dan katta qiymatlarni ishlatmaydi. Enum'ning o'zi ham discriminant uchun bo'sh patternlar qoldiradi. Compiler enum'ni joylashtirayotganda ana shu bo'sh patternlarni tag sifatida ishlatadi. Bu optimizatsiya runtime'da hech narsa qo'shmaydi: `None` tekshiruvi oddiy "pointer nolmi" taqqoslashiga aylanadi.

Std hujjati (`core::option`, Representation bo'limi) bir qismini kafolatlaydi: `Box<U>`, `&U`, `&mut U` (U: Sized), `fn` va `extern "C" fn` pointer'lari, `NonZero*` tiplari va `NonNull<U>` uchun `Option<T>` hajmi, alignment'i va ABI'si `T` bilan bir xil. Shuning uchun `Option<extern "C" fn(...)>` C'dagi nullable callback pointer'ining aniq Rust ekvivalenti (71-dars). Ro'yxatdan tashqari niche'lar (masalan `Option<bool>` yoki `Option<Vec<T>>`) amalda ishlaydi, lekin kafolat emas va compiler versiyasi bilan o'zgarishi mumkin. Shuning uchun ularga `transmute` yoki unsafe kodda tayanmang, faqat hajm taxminlarida foydalaning.

Niche'lar ichma-ich ham ishlaydi: `Option<Option<bool>>` ham 1 bayt, chunki `bool` 254 ta bo'sh pattern qoldiradi. Aksincha, `u32` ning barcha 2^32 patterni haqiqiy qiymat, niche yo'q, shuning uchun `Option<u32>` tag talab qiladi. `NonZeroU32` esa 0 ni taqiqlaydi va `Option<NonZeroU32>` 4 bayt. Agar domeningizda "ID hech qachon 0 bo'lmaydi" bo'lsa, `NonZeroU32` hajmni tejaydi va invariantni tipga kiritadi.

Enum'lar uchun qoida: tag + eng katta variant payload'i, alignment bilan yaxlitlanadi, agar niche topilmasa. Quyidagi misolda `Event::Fix` ikkita `f64` (16 bayt) oladi, tag uchun alignment tufayli yana 8 bayt: 24 bayt, hatto `Idle` variant'i bo'sh bo'lsa ham. Katta variant bitta kichik enum hajmini hammaga yuklaydi. Agar variant'lar o'lchamlari juda farq qilsa, katta payload'ni `Box` ga o'rang (45-dars).

### Compiler xatolarini o'qish

Layout qoidalari kodingizni cheklaydi va compiler buni aniq aytadi. Birinchi misol: packed struct maydoniga reference olish. Quyidagi kod kompilyatsiya bo'lmaydi:

```rust
#[repr(C, packed)]
struct Frame {
    kind: u8,
    value: u32,
}

fn main() {
    let f = Frame { kind: 1, value: 42 };
    let r = &f.value;
    println!("{r}");
}
```

```text
error[E0793]: reference to field of packed struct is unaligned
 --> src/main.rs:9:13
  |
9 |     let r = &f.value;
  |             ^^^^^^^^
  |
  = note: this struct is 1-byte aligned, but the type of this field may require higher alignment
  = note: creating a misaligned reference is undefined behavior (even if that reference is never dereferenced)
  = help: copy the field contents to a local variable, or replace the reference with a raw pointer and use `read_unaligned`/`write_unaligned` (loads and stores via `*p` must be properly aligned even when using raw pointers)
```

Xato matni yechimni ham aytadi. `value` maydoni struct ichida 1-ofsetda turadi, struct o'zi 1 bayt aligned, demak `value` manzili 4 ga karrali bo'lmasligi mumkin. Rust'da har bir `&u32` tekislangan bo'lishi shart, shuning uchun bunday reference yaratishning o'zi UB (hatto uni o'qimasangiz ham). Ikki yechim: qiymatni local o'zgaruvchiga nusxalash (`let v = f.value;`, bu nusxa tekislangan) yoki `&raw const f.value` bilan raw pointer olib, `read_unaligned()` bilan o'qish. Bu `&raw` sintaksisi 68-darsda batafsil ko'riladi.

Ikkinchi misol: `repr(transparent)` ikkita o'lchamli maydon bilan. Quyidagi kod ham kompilyatsiya bo'lmaydi:

```rust
#[repr(transparent)]
struct Point {
    lat: f64,
    lon: f64,
}
```

```text
error[E0690]: transparent struct needs at most one non-trivial field, but has 2
 --> src/main.rs:2:1
  |
2 | struct Point {
  | ^^^^^^^^^^^^ needs at most one non-trivial field, but has 2
3 |     lat: f64,
  |     -------- this field has non-zero size
4 |     lon: f64,
  |     -------- this field has non-zero size
```

Mantiq oddiy: "boshqa tip bilan bir xil layout" faqat bitta o'lchamli maydon bo'lganda ma'noli. `Point` uchun C-mos layout kerak bo'lsa, `repr(C)` ishlating.

## Misol: layout'ni o'lchash

Birinchi dastur bir xil uch maydonli ma'lumotni uch xil tartibda e'lon qiladi va compiler nima qilganini ko'rsatadi. Natija bu mashinaga (x86_64, Rust 1.100.1) tegishli: `repr(Rust)` qatori boshqa versiyada boshqacha chiqishi mumkin, `repr(C)` qatorlari esa algoritm bilan aniqlanadi.

```rust run
use std::mem::{align_of, offset_of, size_of};

#[allow(dead_code)]
struct Sample {
    active: bool,
    ts: u64,
    sensor: u8,
    fuel: u32,
}

#[allow(dead_code)]
#[repr(C)]
struct SampleC {
    active: bool,
    ts: u64,
    sensor: u8,
    fuel: u32,
}

#[allow(dead_code)]
#[repr(C)]
struct SampleSorted {
    ts: u64,
    fuel: u32,
    active: bool,
    sensor: u8,
}

fn show<T>(name: &str) {
    println!(
        "{name:<12} size={:2} align={}",
        size_of::<T>(),
        align_of::<T>()
    );
}

fn main() {
    show::<Sample>("Rust repr");
    show::<SampleC>("repr(C)");
    show::<SampleSorted>("saralangan");

    println!(
        "repr(C) offset'lar: active={} ts={} sensor={} fuel={}",
        offset_of!(SampleC, active),
        offset_of!(SampleC, ts),
        offset_of!(SampleC, sensor),
        offset_of!(SampleC, fuel)
    );
}
```

```text
Rust repr    size=16 align=8
repr(C)      size=24 align=8
saralangan   size=16 align=8
repr(C) offset'lar: active=0 ts=8 sensor=16 fuel=20
```

Natijani algoritm bilan tekshiring. `SampleC` da `active` 0 ofsetda (1 bayt), `ts` 8 ga tekislanadi (7 bayt padding) va 8..16 oladi, `sensor` 16 da, `fuel` 4 ga tekislanadi, ya'ni 20 da, 24 gacha tugaydi. Hajm 24, alignment 8 ga karrali. Maydonlarni `ts, fuel, active, sensor` tartibida yozsak, padding yo'qoladi: 8 + 4 + 1 + 1 = 14, 16 gacha yaxlitlanadi. Default `repr(Rust)` aynan shu ishni compiler'ning o'zi bajaradi va 16 beradi. Xulosa: `repr(C)` ishlatganingizda tartib ustida javobgarlik sizda.

Ikkinchi dastur niche'larni, enum hajmini va packed struct'ni xavfsiz o'qishni ko'rsatadi:

```rust run
use std::mem::size_of;
use std::num::NonZeroU32;

#[allow(dead_code)]
enum Event {
    Fix { lat: f64, lon: f64 },
    Fuel(u16),
    Idle,
}

#[allow(dead_code)]
#[repr(u8)]
enum Status {
    Ok = 0,
    Warn = 1,
    Fail = 2,
}

#[repr(C, packed)]
struct Frame {
    kind: u8,
    value: u32,
}

fn show<T>(name: &str) {
    println!("{name:<22} = {}", size_of::<T>());
}

fn main() {
    show::<Option<u32>>("Option<u32>");
    show::<Option<NonZeroU32>>("Option<NonZeroU32>");
    show::<Option<&u64>>("Option<&u64>");
    show::<Option<Box<u64>>>("Option<Box<u64>>");
    show::<Option<bool>>("Option<bool>");
    show::<Option<Option<bool>>>("Option<Option<bool>>");
    show::<Option<char>>("Option<char>");
    show::<Event>("Event");
    show::<Status>("Status");
    show::<Option<Status>>("Option<Status>");
    show::<&str>("&str");
    show::<&dyn Fn()>("&dyn Fn()");

    let frame = Frame {
        kind: 1,
        value: 0x1122_3344,
    };
    let kind = frame.kind;
    // SAFETY: pointer frame.value maydoniga ishora qiladi va o'qish paytida frame
    // tirik. Maydon 1 bayt aligned bo'lishi mumkin, shuning uchun read_unaligned.
    let value = unsafe { (&raw const frame.value).read_unaligned() };
    println!("kind={kind} value={value:#x} size={}", size_of::<Frame>());
}
```

```text
Option<u32>            = 8
Option<NonZeroU32>     = 4
Option<&u64>           = 8
Option<Box<u64>>       = 8
Option<bool>           = 1
Option<Option<bool>>   = 1
Option<char>           = 4
Event                  = 24
Status                 = 1
Option<Status>         = 1
&str                   = 16
&dyn Fn()              = 16
kind=1 value=0x11223344 size=5
```

Bu chiqishdan bir nechta xulosa chiqadi. `Option<&u64>` va `Option<Box<u64>>` 8 bayt, ya'ni pointer bilan bir xil: `None` uchun alohida joy yo'q. `Option<char>` 4 bayt, `char` ning noto'g'ri qiymatlari niche. `Status` 3 variantli va `repr(u8)`, demak 1 bayt; `Option<Status>` ham 1 bayt, chunki 3 dan 255 gacha patternlar bo'sh. `Frame` 5 bayt (1 + 4, padding yo'q), lekin `value` ga to'g'ridan-to'g'ri reference olib bo'lmaydi. Biz uni raw pointer va `read_unaligned` orqali o'qiymiz. Bu `unsafe` blok: `// SAFETY:` izohida pointer nima uchun yaroqli ekanini yozdik. `unsafe` ning nima ekanligi 68-darsning mavzusi.

Hajmni kodda "qotirish" uchun compile-time assertion yozing:

```rust
use std::mem::size_of;

#[repr(C)]
pub struct Header {
    pub ts: u64,
    pub device: u32,
    pub kind: u16,
    pub flags: u16,
}

const _: () = assert!(size_of::<Header>() == 16);
```

Kimdir maydon qo'shib layout'ni buzsa, loyiha kompilyatsiya bo'lmaydi. FFI yoki fayl formatiga bog'liq har bir `repr(C)` tipda shunday tekshiruv bo'lishi kerak.

## Qachon qo'llamaslik kerak

- **Hamma joyga `repr(C)` qo'ymang.** U compiler'ning padding'ni kamaytiruvchi saralashini o'chiradi va ichki (FFI'ga chiqmaydigan) tiplarda foyda bermaydi. Faqat tashqi dunyo yoki unsafe kod layout'ga tayansa kerak.
- **`repr(Rust)` tipning hajmiga tayanmang.** `size_of::<MyStruct>() == 16` ni test sifatida yozish mumkin, lekin kod mantiqi shunga bog'liq bo'lmasin: compiler yangilanganda o'zgarishi mumkin. Kafolat kerak bo'lsa, `repr` bering.
- **`packed` ni oxirgi chora sifatida ishlating.** U hajmni tejaydi, lekin maydonga reference olishni taqiqlaydi, ba'zi arxitekturalarda tekislanmagan o'qish sekin yoki imkonsiz. Ko'pincha maydonlarni qayta tartiblash yetarli.
- **Struct'ni baytlarga to'g'ridan-to'g'ri nusxalab tarmoqqa yubormang.** Padding baytlari initsializatsiya qilinmagan, ularni bayt sifatida o'qish UB. Endianness mashinaga bog'liq. Wire format - alohida shartnoma: maydonlarni `to_le_bytes` va `from_le_bytes` bilan tartib bilan yozing. Bu sodda va tez, `serde` yoki maxsus kutubxonalar (`zerocopy`, `bytemuck`) esa buni xavfsiz qiladi.
- **Niche'lar `transmute` uchun asos emas.** Std faqat o'z ro'yxatidagi tiplar uchun kafolat beradi. Boshqalar uchun layout compiler implementatsiyasi.

## Boshqa tillar bilan: C, Go, TypeScript

C'da struct maydonlari doim e'lon tartibida joylashadi va compiler ularni qayta tartiblay olmaydi. Shuning uchun C dasturchilari maydonlarni qo'lda saralaydi. Rust'ning `repr(C)` shu xatti-harakatni beradi, default `repr(Rust)` esa saralashni compiler'ga topshiradi. C'dagi `sizeof` va `offsetof` Rust'da `size_of` va `offset_of!` ga to'g'ri keladi.

Go'da struct maydonlari ham e'lon tartibida joylashadi va padding qo'shiladi, saralashni dasturchi qiladi (Go kursida bu 16-darsda ko'rilgan, `fieldalignment` tahlilchisi yordam beradi). Rust compiler'i buni sizning o'rningizga qiladi, Go compiler'i esa qilmaydi.

TypeScript va Node.js'da obyektning xotira tuzilishi V8 ichki ishi: "hidden class" va heap obyektlar. Bayt darajasida ishlash kerak bo'lsa, `ArrayBuffer` bilan `DataView` qo'lda offset va endianness ko'rsatadi. Rust'da shu ish uchun `to_le_bytes` yoki `repr(C)` tiplar bor, farq shuki, Rust'da layout statik tipga bog'liq va compiler tekshiradi.

## Xulosa

- Tipning size'i alignment'ga karrali; alignment n bo'lsa, manzil n ga bo'linishi shart. `size_of`, `align_of` va `offset_of!` bilan o'lchang, taxmin qilmang.
- Default `repr(Rust)` maydonlarni qayta tartiblab padding'ni kamaytiradi, lekin layout kafolatlanmagan. `repr(C)` esa maydon tartibini saqlaydi va C bilan mos layout beradi, padding bo'yicha javobgarlik sizda.
- `repr(transparent)` newtype'ni ichki tip bilan bir xil layout va ABI'ga ega qiladi; `repr(u8)` enum discriminant'ini aniq tipga bog'laydi; `align` oshiradi, `packed` kamaytiradi (va maydonga reference olishni taqiqlaydi: E0793).
- Unsized tipga pointer fat: manzil va metadata (uzunlik yoki vtable). Sized pointer faqat manzil.
- Niche optimizatsiyasi tipning ishlatilmaydigan bit patternlarini tag sifatida ishlatadi: `Option<Box<T>>`, `Option<&T>` va `Option<NonZeroU32>` qo'shimcha joy olmaydi. Std buni ro'yxatdagi tiplar uchun kafolatlaydi.
- Layout'ga bog'liq kodda hajmni `const _: () = assert!(...)` bilan qotiring; tarmoq formatini struct nusxasi bilan emas, aniq endianness bilan yozing.
