---
n: 69
slug: raw-pointer
title: "Raw pointer'lar, MaybeUninit va undefined behavior"
summary: "*const T va *mut T bilan ishlash: pointer arifmetikasi, read/write/copy, NonNull, Box::into_raw, provenance, undefined behavior ro'yxati (dangling, misaligned, invalid value, uninit), Miri xabarlari va MaybeUninit bilan xavfsiz initsializatsiya."
duration: 50
sources:
  - id: rust-nomicon
    note: "Working with Uninitialized Memory (Checked/Unchecked), Unbounded Lifetimes va Transmutes bo'limlari"
  - id: rust-std
    note: "std::ptr moduli (pointer validity, provenance), pointer primitive metodlari (add, offset_from, read, write), mem::MaybeUninit va NonNull hujjatlari"
  - id: rust-ref
    note: "Behavior considered undefined bo'limi: dangling va misaligned pointer'lar, invalid values, aliasing qoidalari"
quiz:
  - q: "`readings: [f64; 3]`, `let p = readings.as_ptr();`. Qaysi ifoda Rust qoidalariga ko'ra to'g'ri (UB emas) va nima uchun?"
    options:
      - "`*p.add(3)`: indeks 3 massivdan keyingi birinchi element, o'qish mumkin"
      - "`p.add(4)`: pointer faqat dereference qilinganda tekshiriladi, arifmetika erkin"
      - "`p.add(3)` (faqat pointer olish, dereference yo'q): massiv oxiridan keyingi manzilga ruxsat, lekin `*p.add(3)` va `p.add(4)` UB"
      - "`*p.sub(1)`: massivdan oldingi element, doim 0.0 bo'ladi"
    answer: 2
    explain: "In-bounds qoidasi: pointer arifmetikasi natijasi o'sha allocation ichida yoki uning oxiridan keyingi manzilda (one-past-end) bo'lishi shart. one-past-end pointer olish mumkin, lekin uni dereference qilish UB. p.add(4) esa arifmetikaning o'zi UB, hatto dereference qilinmasa ham (Miri: 'in-bounds pointer arithmetic failed'). p.sub(1) ham allocation'dan tashqarida."
  - q: "`let mut slot = MaybeUninit::<Fix>::uninit();` va `read_fix(raw, slot.as_mut_ptr())` funksiyasi muvaffaqiyatda `true`, xatoda `false` qaytaradi va faqat muvaffaqiyatda `slot` ga yozadi. Qaysi kod to'g'ri?"
    options:
      - "`if read_fix(...) { let fix = unsafe { slot.assume_init() }; ... }`: assume_init faqat to'liq yozilgandan keyin"
      - "`let fix = unsafe { slot.assume_init() };` natijadan qat'i nazar"
      - "`let fix: Fix = unsafe { std::mem::zeroed() };` va keyin read_fix chaqirish, assume_init shart emas"
      - "`MaybeUninit::uninit().assume_init()` ni argument sifatida berish"
    answer: 0
    explain: "MaybeUninit<T> initsializatsiya qilinmagan baytlarni saqlashga ruxsat beradi, lekin assume_init chaqirilgan paytda qiymat T uchun yaroqli bo'lishi shart. Funksiya faqat true bo'lganda yozgani uchun assume_init faqat shu tarmoqda xavfsiz. Birinchi variantda false holatida initsializatsiya qilinmagan qiymat 'yaratiladi' (UB). zeroed har qanday T uchun yaroqli emas va bu yerda keraksiz."
  - q: "Quyidagi kod kompilyatsiya bo'ladimi?\n\n```rust\nlet fuel = 31.5_f32;\nlet p = &raw const fuel;\nprintln!(\"{}\", *p);\n```"
    options:
      - "Ha: pointer'ni olish ham, o'qish ham safe"
      - "Ha, lekin ogohlantirish bilan"
      - "Yo'q, `&raw const` faqat static'larga qo'llanadi"
      - "Yo'q (E0133): raw pointer dereference unsafe blok talab qiladi, pointer'ni yaratish esa safe"
    answer: 3
    explain: "Raw pointer yaratish (as_ptr, &raw const, as-cast) safe, chunki yaratish hech qanday xotiraga tegmaydi. Dereference esa beshta superkuchdan biri va unsafe blok talab qiladi. &raw const har qanday place'ga qo'llanadi (Rust 1.82 dan)."
  - q: "`let flag: bool = unsafe { std::mem::transmute(3_u8) };` kodidagi muammo nima?"
    options:
      - "Muammo yo'q: bool 1 bayt, u8 ham 1 bayt, transmute o'lchamlar teng bo'lsa har doim to'g'ri"
      - "bool faqat 0 va 1 qiymatlarini oladi, 3 yaroqsiz qiymat va uni yaratishning o'zi UB, hatto flag keyin ishlatilmasa ham"
      - "Muammo faqat `if flag {}` da, chunki shartda tekshiruv bor"
      - "transmute u8 dan bool'ga faqat debug rejimida taqiqlangan"
    answer: 1
    explain: "Reference'dagi 'invalid values' ro'yxati: bool 0 yoki 1 bo'lishi shart. Qiymat 'hosil bo'lgan' paytda (assignment, uzatish) UB sodir bo'ladi, ishlatish shart emas. Miri: 'constructing invalid value of type bool: encountered 0x03'. Teng o'lcham transmute'ning faqat birinchi sharti."
  - q: "Nega initsializatsiya qilinmagan xotira (`MaybeUninit<String>` ichida) ga `*slot_ptr = value` emas, `slot_ptr.write(value)` yoziladi?"
    options:
      - "write tezroq, aks holda farq yo'q"
      - "`*ptr = value` faqat Copy tiplar uchun ishlaydi"
      - "`*ptr = value` eski qiymatni drop qiladi: initsializatsiya qilinmagan String'ni drop qilish UB. write esa eskisini o'qimaydi va drop qilmaydi"
      - "write pointer'ni avtomatik null qiladi"
    answer: 2
    explain: "Oddiy assignment eski qiymatni destruktor bilan yo'q qiladi. Initsializatsiya qilinmagan baytlarda String destruktori tasodifiy pointer'ni free qiladi. ptr.write va MaybeUninit::write eski qiymatga tegmaydi, shuning uchun uninit xotiraga birinchi yozish aynan shu bilan bajariladi."
  - q: "Rust 1.84 da barqarorlashgan strict provenance API (`addr`, `with_addr`, `map_addr`) nimani hal qiladi?"
    options:
      - "Pointer manzilini o'zgartirishda (masalan past bitlarni teg sifatida ishlatishda) pointer'ning provenance'i (qaysi allocation'ga huquqi borligi) saqlanishini aniq ifodalaydi"
      - "Pointer'ni integerga aylantirish va qaytarishni (`as usize as *const T`) tezlashtiradi"
      - "Raw pointer'larni safe qiladi, endi unsafe kerak emas"
      - "Pointer'larning alignment'ini avtomatik tuzatadi"
    answer: 0
    explain: "Pointer = manzil + provenance. Integerga aylantirib qaytarish provenance'ni yo'qotadi yoki 'expose' qiladi, bu optimizatsiya va Miri'ni cheklaydi. map_addr/with_addr manzilni o'zgartiradi, provenance'ni esa boshqa pointer'dan oladi. Dereference baribir unsafe, alignment esa o'zingiz javobgarsiz."
task:
  title: "zeroed bilan String massivi: UB'ni MaybeUninit bilan tuzating"
  prompt: |
    `make_ids` funksiyasi uchta datchik identifikatorini qaytaradi. Muallif massivni `mem::zeroed()` bilan "bo'sh" yaratib, keyin elementlarni to'ldirgan. Bu kod undefined behavior: `String` ichida `NonNull` bor va butunlay nol bit pattern unda yaroqsiz, bundan tashqari `*id = ...` yozuvi eski (yaroqsiz) `String` ni drop qiladi. Compiler `invalid_value` ogohlantirishini beradi. Starter'ni ishga tushirmang: unda UB bor.

    Vazifa:
    1. `make_ids` ni `MaybeUninit<String>` massivi bilan qayta yozing: `[const { MaybeUninit::uninit() }; 3]` bilan yarating, har bir slot'ga `write` bilan yozing, keyin `map` va `assume_init` bilan `[String; 3]` ga aylantiring.
    2. Har bir `unsafe` blok oldida `// SAFETY:` izohi yozing: nima uchun massiv to'liq initsializatsiya qilingan.
    3. `#[cfg(test)]` modulida `make_ids()` natijasi `["TRK-001", "TRK-002", "TRK-003"]` ekanini tekshiring.
  lang: rust
  starter: |
    fn make_ids() -> [String; 3] {
        // DIQQAT: bu kod UB. String uchun butunlay nol bit pattern yaroqsiz.
        let mut ids: [String; 3] = unsafe { std::mem::zeroed() };
        for (i, id) in ids.iter_mut().enumerate() {
            *id = format!("TRK-{:03}", i + 1);
        }
        ids
    }

    fn main() {
        let ids = make_ids();
        println!("{ids:?}");
    }
  solution: |
    use std::mem::MaybeUninit;

    fn make_ids() -> [String; 3] {
        let mut buf: [MaybeUninit<String>; 3] = [const { MaybeUninit::uninit() }; 3];
        for (i, slot) in buf.iter_mut().enumerate() {
            slot.write(format!("TRK-{:03}", i + 1));
        }
        // SAFETY: sikl uchala elementni initsializatsiya qildi.
        buf.map(|slot| unsafe { slot.assume_init() })
    }

    fn main() {
        let ids = make_ids();
        println!("{ids:?}");
    }

    #[cfg(test)]
    mod tests {
        use super::make_ids;

        #[test]
        fn ids_are_initialized() {
            let ids = make_ids();
            assert_eq!(ids, ["TRK-001", "TRK-002", "TRK-003"]);
        }
    }
  solutionNotes: |
    - `MaybeUninit<String>` initsializatsiya qilinmagan baytlarni saqlashga ruxsat beradi va drop qilinmaydi, shuning uchun yarim to'ldirilgan massiv xavfsiz.
    - `slot.write(value)` eski qiymatni o'qimaydi va drop qilmaydi; `*slot = ...` bu yerda mumkin ham emas, chunki `MaybeUninit` ichidagi String'ga bevosita murojaat yo'q.
    - `assume_init` faqat qiymat to'liq yozilgandan keyin chaqiriladi: SAFETY izohi shu invariantni nomlaydi.
    - Eng sodda yechim unsafe'siz: `std::array::from_fn(|i| format!("TRK-{:03}", i + 1))`. MaybeUninit kerak bo'ladigan holatlar (FFI out-parametrlari, nomuvofiq tez konstruksiya) kamdan-kam; imkon bo'lsa from_fn ishlating.
    - Panic xavfi: agar `format!` yarim yo'lda panic qilsa, `buf` drop bo'lganda `MaybeUninit` ichidagi String'lar drop qilinmaydi (xotira sizadi, lekin UB yo'q). Murakkabroq holatda drop guard kerak (70-dars).
  checklist:
    - "`mem::zeroed` olib tashlangan, `[MaybeUninit<String>; 3]` ishlatilgan"
    - "`assume_init` faqat barcha elementlar yozilgandan keyin chaqiriladi"
    - "Har bir `unsafe` blok oldida `// SAFETY:` izohi bor"
    - "Test `[\"TRK-001\", \"TRK-002\", \"TRK-003\"]` ni tekshiradi va o'tadi"
    - "`rustc --edition 2024` `invalid_value` ogohlantirishini bermaydi"
---

## Muammo

Telemetriya servisingiz C kutubxonasidan (GPS modem drayveri) bufer to'ldirishni so'raydi: "mana 64 baytlik joy, o'qishni yoz". Siz esa hali initsializatsiya qilinmagan xotirani Rust'ga beryapsiz. Yoki 10 million nuqtalik massivni `Vec` o'zi qila oladigandan tezroq qurish uchun xotirani qo'lda boshqarmoqchisiz. Ikkala holatda ham reference'lar yetmaydi: reference doim yaroqli, tekislangan, initsializatsiya qilingan qiymatga ishora qilishi shart. Raw pointer va `MaybeUninit` aynan shu holat uchun.

Lekin bu yerda Rust'ning eng xavfli joyi boshlanadi. UB (undefined behavior) bo'lgan dastur "ba'zan ishlaydi": bugun test'dan o'tadi, ertaga boshqa compiler versiyasi yoki boshqa optimizatsiya bilan jim noto'g'ri natija beradi. Bu dars raw pointer'larning aniq qoidalarini, Reference'dagi UB ro'yxatini, Miri bergan haqiqiy xato xabarlarini va initsializatsiya qilinmagan xotira bilan ishlashning to'g'ri usulini o'rgatadi. Oldingi dars (68) unsafe nima ekanini, keyingisi (70) xavfsiz abstraksiya qurishni beradi, bu dars esa ularning orasidagi texnik poydevor.

## Asosiy g'oya

### Raw pointer'lar: *const T va *mut T

Raw pointer - reference'ning "kafolatsiz" varianti. Quyidagi jadval farqni ko'rsatadi:

| Xususiyat | `&T` / `&mut T` | `*const T` / `*mut T` |
|---|---|---|
| Null bo'lishi mumkin | yo'q | ha |
| Tekislangan bo'lishi shart | har doim | faqat dereference paytida |
| Borrow checker tekshiradi | ha | yo'q |
| Aliasing qoidalari | qat'iy (`&mut` unikal) | yo'q (lekin dereference qoidalari bor) |
| Lifetime | bor | yo'q |
| Yaratish | safe | safe |
| Dereference | safe | **unsafe** |

Raw pointer'ni olishning odatiy yo'llari: `slice.as_ptr()` va `as_mut_ptr()`, `&raw const place` va `&raw mut place` (Rust 1.82 dan; oraliq reference yaratmaydi, shuning uchun packed yoki hali initsializatsiya qilinmagan maydonlarda ham ishlaydi), `Box::into_raw`, `ptr::null()` va `ptr::null_mut()`, shuningdek `&x as *const T` cast. Pointer'ni yaratish xotiraga tegmaydi, shuning uchun safe. Dereference qilish esa beshta superkuchdan biri (68-dars):

```rust
fn main() {
    let fuel = 31.5_f32;
    let p = &raw const fuel;
    println!("{}", *p);
}
```

```text
error[E0133]: dereference of raw pointer is unsafe and requires unsafe block
 --> src/main.rs:4:20
  |
4 |     println!("{}", *p);
  |                    ^^ dereference of raw pointer
  |
  = note: raw pointers may be null, dangling or unaligned; they can violate aliasing rules and cause data races: all of these are undefined behavior
```

Xabarning oxirgi qatori butun dars rejasi: raw pointer null, dangling yoki tekislanmagan bo'lishi mumkin; aliasing qoidalarini va data race'larni buzishi mumkin. Bularning hammasi UB.

### Pointer arifmetikasi

`ptr.add(n)` pointer'ni `n` ta *element* oldinga suradi (bayt emas): `*const f64` uchun `add(1)` 8 bayt. `sub(n)` orqaga, `offset(n)` imzoli `isize` bilan, `byte_add(n)` bayt birligida, `a.offset_from(b)` ikki pointer orasidagi elementlar sonini qaytaradi. Bu metodlarning hammasi unsafe va bir qoidaga bog'liq: natija **boshlang'ich pointer bilan bir allocation ichida** bo'lishi kerak (allocation oxiridan keyingi birinchi manzil ham ruxsat). Bu qoidani buzish dereference qilinmasa ham UB:

```rust
fn main() {
    let readings = [12.5_f64, 13.0, 11.5];
    let p = readings.as_ptr();
    // 3 ta element bor, indeks 5 chegaradan tashqarida.
    println!("{}", unsafe { *p.add(5) });
}
```

Miri (nightly, 2026-12-08) shunday xabar beradi:

```text
error: Undefined Behavior: in-bounds pointer arithmetic failed: attempting to offset pointer by 40 bytes, but got alloc203 which is only 24 bytes from the end of the allocation
 --> src/main.rs:5:30
  |
5 |     println!("{}", unsafe { *p.add(5) });
  |                              ^^^^^^^^ Undefined Behavior occurred here
  |
help: alloc203 was allocated here:
 --> src/main.rs:2:9
  |
2 |     let readings = [12.5_f64, 13.0, 11.5];
  |         ^^^^^^^^
```

Xabar o'qishga arziydi: `5 * 8 = 40` bayt siljish so'ralgan, allocation oxirigacha atigi 24 bayt bor. Gap `*` dereference haqida emas, `add` haqida: UB `p.add(5)` chaqirilgan joyda sodir bo'ladi. C'dagi qoidaga o'xshash (massiv chegarasidan tashqariga pointer hosil qilish C'da ham UB), lekin Rust'da bu `add` metodining shartnomasida yozilgan va Miri tekshiradi.

### read, write, copy va NonNull

Reference orqali emas, pointer metodlari orqali qiymatlarni ko'chirish mumkin:

- `ptr.read()` qiymatni "nusxalab" oladi (bitwise), eski joy yaroqli qolgandek tursa ham ownership yo'qolmaydi: agar `T: !Copy` bo'lsa, ikki egadan biri drop qilinmasligi kerak (ikki marta drop - UB).
- `ptr.write(v)` qiymatni yozadi, **eskisini o'qimaydi va drop qilmaydi**. Initsializatsiya qilinmagan xotiraga yozishning to'g'ri yo'li shu. Oddiy `*ptr = v` eski qiymatni drop qiladi.
- `ptr::swap`, `ptr::copy`, `ptr::copy_nonoverlapping` (C'dagi `memmove` va `memcpy`) ko'p elementlarni ko'chiradi. `copy_nonoverlapping` uchun manba va maqsad kesishmasligi shart.
- `read_unaligned` va `write_unaligned` tekislanmagan manzillar uchun (67-darsdagi packed misol).

`NonNull<T>` - "null bo'lmagan" `*mut T` o'rami. U niche beradi (67-dars): `Option<NonNull<T>>` pointer bilan bir xil hajmda. Bog'langan ro'yxat va boshqa pointer'li tuzilmalarda `NonNull` standart tanlov. `Box::into_raw(b)` Box'ni raw pointer'ga aylantiradi va egalikni sizga beradi (drop avtomatik bo'lmaydi), `Box::from_raw(p)` esa uni qaytaradi. `from_raw` faqat `into_raw` dan olingan pointer uchun va bir marta chaqiriladi, aks holda double free.

Raw pointer'dan slice yoki reference yasash: `std::slice::from_raw_parts(ptr, len)`. Bunday funksiyalar qaytaradigan reference'ning lifetime'i hech qanday haqiqiy qiymatga bog'lanmagan bo'lishi mumkin (Nomicon buni "unbounded lifetime" deydi):

```rust
/// # Safety
///
/// `ptr` dan boshlab `len` ta initsializatsiya qilingan `f64` o'qish uchun yaroqli
/// bo'lishi va `'a` davomida o'zgarmasligi shart.
unsafe fn view<'a>(ptr: *const f64, len: usize) -> &'a [f64] {
    // SAFETY: shartnoma yuqorida.
    unsafe { std::slice::from_raw_parts(ptr, len) }
}
```

`'a` istalgancha uzun deb e'lon qilinadi va compiler uni tekshira olmaydi: `Vec` drop qilingandan keyin ham bu reference "yashayveradi". Shuning uchun bunday funksiyani darhol safe tip ichiga o'rash (70-dars) yoki lifetime'ni argumentga bog'lash kerak.

### Provenance

Pointer faqat manzil (son) emas. Rust modelida har bir pointer **provenance** ga ham ega: u qaysi allocation'ga va qaysi huquq bilan murojaat qila olishini bildiradi. Ikkita pointer bir xil manzilga ega bo'lishi mumkin, lekin faqat biri o'sha manzildagi obyektga ruxsatli bo'ladi (masalan, bir massivning oxiridan keyingi manzil va qo'shni massivning boshi). Integerga aylantirish (`p as usize`) va qaytarish (`n as *const T`) provenance'ni yo'qotadi yoki "ochib" qo'yadi, shuning uchun optimizatsiyani va Miri tekshiruvini cheklaydi.

Rust 1.84 dan "strict provenance" API'lari barqaror: `addr()` manzilni son sifatida beradi, `with_addr(n)` va `map_addr(f)` manzilni o'zgartiradi, lekin provenance'ni asl pointer'dan saqlaydi; `expose_provenance()` va `with_exposed_provenance()` esa integer bilan o'tishning aniq nomlangan yo'li. Oddiy qoida: manzilni o'zgartirmoqchi bo'lsangiz (masalan, past bitlarni teg sifatida ishlatsangiz), `map_addr` ishlating, `as usize as *mut T` emas. Bu darsdagi birinchi run bloki shunday teglangan pointer'ni ko'rsatadi.

## Chuqurroq: undefined behavior va MaybeUninit

### UB nima uchun "ba'zan ishlaydi"

Compiler UB hech qachon sodir bo'lmaydi deb faraz qiladi va shu farazga tayanib kodni qayta quradi. Shuning uchun UB bo'lgan dastur nafaqat "tasodifiy qiymat o'qiydi": tekshiruv butunlay olib tashlanishi, sikl cheksiz bo'lishi yoki UB'dan oldingi kod boshqacha ishlashi mumkin. 68-darsda `get_unchecked(0)` bo'sh slice'da shu mashinada debug'da panic, `-O` da esa `Illegal instruction` berdi: ikkalasi ham "to'g'ri" natija, chunki UB'da kafolat yo'q.

Rust Reference "Behavior considered undefined" ro'yxatini beradi (u to'liq emas va o'zgarishi mumkin deb ogohlantiradi). Asosiylari: data race'lar; dangling yoki tekislanmagan pointer orqali o'qish/yozish; pointer arifmetikasi qoidasini buzish; aliasing qoidalarini buzish (`&mut` unikal bo'lishi shart, `&T` ishora qilgan xotira o'zgarmasligi shart, `UnsafeCell` bundan mustasno); o'zgarmas baytlarni o'zgartirish; yaroqsiz qiymat hosil qilish. Oxirgisi eng ko'p e'tibordan chetda qoladi va kengroq tushuntirishga loyiq.

### Yaroqsiz qiymatlar (validity)

Har bir tipning *yaroqli qiymatlari* to'plami bor va compiler qiymat hosil bo'lgan zahoti (assignment, argument, return) uni yaroqli deb hisoblaydi. Reference ro'yxati: `bool` faqat 0 yoki 1; `char` surrogate bo'lmagan va `char::MAX` dan oshmagan Unicode skalyar qiymat; reference va `Box` null emas, tekislangan, dangling emas; butun va float sonlar va raw pointer'lar initsializatsiya qilingan bo'lishi shart (initsializatsiya qilinmagan xotiradan o'qilgan butun son yaroqsiz); enum'ning discriminant'i to'g'ri bo'lishi shart; `NonNull` va `NonZero` o'z diapazoni ichida bo'lishi shart. Shuning uchun 67-darsdagi niche'lar mumkin: compiler yaroqsiz patternlarni boshqa maqsadda ishlatadi.

Quyida Miri beshta tipik UB'ni qanday ushlashi ko'rsatilgan (hammasi nightly Miri, 2026-12-08; bu bloklar run emas, chunki ular UB ko'rsatadi).

Dangling pointer (`x` scope tugagach yo'q bo'ladi):

```rust
fn main() {
    let p: *const i32;
    {
        let x = 5;
        p = &raw const x;
    }
    // x endi tirik emas.
    println!("{}", unsafe { *p });
}
```

```text
error: Undefined Behavior: memory access failed: alloc203 has been freed, so this pointer is dangling
 --> src/main.rs:8:29
  |
8 |     println!("{}", unsafe { *p });
  |                             ^^ Undefined Behavior occurred here
  |
help: alloc203 was allocated here:
 --> src/main.rs:4:13
  |
4 |         let x = 5;
  |             ^
help: alloc203 was deallocated here:
 --> src/main.rs:6:5
  |
6 |     }
  |     ^
```

Miri nafaqat xatoni, balki xotira qayerda ajratilgani va qayerda bo'shatilganini ham ko'rsatadi. Bu xato C'dagi "use after scope" ning aynan o'zi, faqat Rust'da safe kodda uni yozib bo'lmaydi (borrow checker E0597 beradi); raw pointer bu himoyani olib tashlaydi.

Tekislanmagan o'qish:

```rust
fn main() {
    let bytes = [0u8; 8];
    let p = unsafe { bytes.as_ptr().add(1) } as *const u32;
    println!("{}", unsafe { *p });
}
```

```text
error: Undefined Behavior: accessing memory based on pointer with alignment 1, but alignment 4 is required
 --> src/main.rs:4:29
  |
4 |     println!("{}", unsafe { *p });
  |                             ^^ Undefined Behavior occurred here
```

Yechim: `p.read_unaligned()` (67-dars). x86'da bunday o'qish "ishlab ketadi", lekin Rust modelida baribir UB, boshqa arxitekturalarda esa qulashi mumkin.

Yaroqsiz `bool`:

```rust
fn main() {
    let flag: bool = unsafe { std::mem::transmute(3_u8) };
    println!("{flag}");
}
```

```text
error: Undefined Behavior: constructing invalid value of type bool: encountered 0x03, but expected a boolean
 --> src/main.rs:2:31
  |
2 |     let flag: bool = unsafe { std::mem::transmute(3_u8) };
  |                               ^^^^^^^^^^^^^^^^^^^^^^^^^ Undefined Behavior occurred here
```

Initsializatsiya qilinmagan butun son:

```rust
use std::mem::MaybeUninit;

fn main() {
    let fuel: u32 = unsafe { MaybeUninit::uninit().assume_init() };
    println!("{fuel}");
}
```

```text
warning: the type `u32` does not permit being left uninitialized
 --> src/main.rs:4:30
  |
4 |     let fuel: u32 = unsafe { MaybeUninit::uninit().assume_init() };
  |                              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  |                              |
  |                              this code causes undefined behavior when executed
  |                              help: use `MaybeUninit<T>` instead, and only call `assume_init` after initialization is done
  |
  = note: integers must be initialized
  = note: `#[warn(invalid_value)]` on by default

error: Undefined Behavior: constructing invalid value of type u32: encountered uninitialized memory, but expected an integer
 --> src/main.rs:4:30
  |
4 |     let fuel: u32 = unsafe { MaybeUninit::uninit().assume_init() };
  |                              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Undefined Behavior occurred here
```

Bu holatda hatto oddiy `rustc` ham `invalid_value` lint'i bilan ogohlantiradi: compiler ko'p aniq holatlarni statik ushlaydi. Besinchi misol (chegaradan tashqari `add`) yuqorida ko'rsatilgan.

### MaybeUninit

Initsializatsiya qilinmagan xotira "tasodifiy qiymat" emas, balki qiymat emas: uni o'qish yaroqsiz qiymat hosil qiladi. `MaybeUninit<T>` shu muammoni hal qiladi: u `T` uchun joy ajratadi, lekin ichidagi baytlar yaroqli `T` ekanini talab qilmaydi va drop qilinmaydi. Asosiy metodlar:

- `MaybeUninit::uninit()` - initsializatsiya qilinmagan; `MaybeUninit::zeroed()` - nol baytlar.
- `.write(v)` - qiymatni yozadi (eskisini drop qilmaydi) va `&mut T` qaytaradi.
- `.as_mut_ptr()` va `.as_ptr()` - C funksiyasiga "bu yerga yoz" deb berish uchun.
- `.assume_init()` - qiymatni `T` sifatida oladi; **shu paytda** u to'liq initsializatsiya qilingan va yaroqli bo'lishi shart. `assume_init_ref`, `assume_init_mut`, `assume_init_drop` mos ravishda reference olish va yo'q qilish uchun.

Massivni to'ldirish uchun `[const { MaybeUninit::uninit() }; N]` ifodasi ishlatiladi (inline const, `MaybeUninit<String>` kabi Copy bo'lmagan tiplar uchun ham ishlaydi). `mem::zeroed::<T>()` faqat nol pattern `T` uchun yaroqli bo'lsa to'g'ri (`u32`, `f64`, `Option<Box<T>>`), `String` yoki `&T` uchun emas. Eski `mem::uninitialized` esa deprecated va undan foydalanmaslik kerak.

## Misol: pointer'lar va MaybeUninit amalda

Birinchi dastur raw pointer asoslarini ketma-ket ko'rsatadi: yig'indi, yozish, swap, `NonNull`, struct maydoniga `&raw`, `Box::into_raw` va teglangan pointer.

```rust run
use std::ptr::{self, NonNull};

struct Track {
    id: u32,
    fuel: f32,
}

/// Raw pointer orqali o'qishlar yig'indisi.
///
/// # Safety
///
/// `ptr` dan boshlab `len` ta tekislangan va initsializatsiya qilingan `f64`
/// o'qish uchun yaroqli bo'lishi shart.
unsafe fn sum_raw(ptr: *const f64, len: usize) -> f64 {
    let mut sum = 0.0;
    for i in 0..len {
        // SAFETY: i < len, shartnomaga ko'ra ptr.add(i) o'qish uchun yaroqli.
        sum += unsafe { *ptr.add(i) };
    }
    sum
}

fn main() {
    // Pointer yaratish safe, dereference unsafe.
    let readings = [12.5, 13.0, 11.5, 14.0];
    let start = readings.as_ptr();
    // SAFETY: start massivning boshi, len = readings.len(), massiv tirik.
    let total = unsafe { sum_raw(start, readings.len()) };
    // SAFETY: ikkala pointer bitta massivga tegishli, end massiv oxiridan keyingi manzil.
    let count = unsafe { start.add(readings.len()).offset_from(start) };
    println!(
        "yig'indi = {total}, elementlar = {count}, aligned = {}",
        start.is_aligned()
    );

    // *mut orqali yozish.
    let mut buf = [0u8; 6];
    let p = buf.as_mut_ptr();
    // SAFETY: 2 va 3 indekslar buf ichida, buf tirik va boshqa reference yo'q.
    unsafe {
        p.add(2).write(0xAB);
        p.add(3).write(0xCD);
    }
    println!("{buf:02x?}");

    // ptr::swap: ikki qiymatni drop va nusxasiz almashtirish.
    let (mut a, mut b) = (String::from("TRK-001"), String::from("TRK-002"));
    // SAFETY: ikkala pointer ham tirik va tekislangan String'larga ishora qiladi.
    unsafe { ptr::swap(&raw mut a, &raw mut b) };
    println!("{a} {b}");

    // Null va NonNull.
    let none: *mut u32 = ptr::null_mut();
    println!(
        "null = {}, NonNull::new = {:?}",
        none.is_null(),
        NonNull::new(none)
    );

    // Struct maydoniga raw pointer: oraliq reference yaratilmaydi.
    let mut track = Track { id: 7, fuel: 31.5 };
    let fuel = &raw mut track.fuel;
    // SAFETY: fuel track.fuel ga ishora qiladi, track tirik va boshqa murojaat yo'q.
    unsafe { fuel.write(fuel.read() - 2.5) };
    println!("track {} yoqilg'i = {}", track.id, track.fuel);

    // Box'ni raw pointer'ga aylantirish va qaytarish: egalik qo'lda boshqariladi.
    let raw = Box::into_raw(Box::new(Track { id: 9, fuel: 10.0 }));
    // SAFETY: raw Box::into_raw dan olingan, hali bo'shatilmagan va unikal.
    unsafe { (*raw).fuel += 5.0 };
    // SAFETY: raw aynan bir marta Box::from_raw ga beriladi, keyin ishlatilmaydi.
    let back = unsafe { Box::from_raw(raw) };
    println!("track {} yoqilg'i = {}", back.id, back.fuel);

    // Provenance saqlanadi: manzilning past bitlarini teg sifatida ishlatish.
    let slot = Box::into_raw(Box::new(42_u64));
    let tagged = slot.map_addr(|addr| addr | 0b1);
    let tag = tagged.addr() & 0b1;
    let clean = tagged.map_addr(|addr| addr & !0b111);
    // SAFETY: clean manzili slot bilan bir xil va provenance saqlangan, slot hali tirik.
    let value = unsafe { *clean };
    // SAFETY: clean Box::into_raw dan olingan va bir marta qaytariladi.
    drop(unsafe { Box::from_raw(clean) });
    println!("teg = {tag}, qiymat = {value}");
}
```

```text
yig'indi = 51, elementlar = 4, aligned = true
[00, 00, ab, cd, 00, 00]
TRK-002 TRK-001
null = true, NonNull::new = None
track 7 yoqilg'i = 29
track 9 yoqilg'i = 15
teg = 1, qiymat = 42
```

Qadamlar bo'yicha: `sum_raw` `unsafe fn` va uning `# Safety` bo'limi shartnomani yozadi; chaqiruvchi (`main`) o'z `// SAFETY:` izohida shartlarni sanab o'tadi. `offset_from` ikki pointer orasidagi element sonini beradi (4). `ptr::swap(&raw mut a, &raw mut b)` ikki `String` ning baytlarini almashtiradi: ularni olib, qayta qo'yish yoki drop qilish kerak emas. `NonNull::new(null)` `None` qaytaradi: null tekshiruvi tipda aks etadi. `&raw mut track.fuel` oraliq `&mut` yaratmasdan maydon manzilini beradi. `Box::into_raw` va `Box::from_raw` jufti egalikni vaqtincha qo'lda boshqarishga misol: `from_raw` ni chaqirmasak, xotira sizib ketardi. Oxirgi qism manzilning pastki bitini teg sifatida ishlatadi: `Box<u64>` 8 ga tekislangan, shuning uchun past 3 bit doim nol. `map_addr` provenance'ni saqlaydi, shuning uchun teg olib tashlangandan keyin o'qish to'g'ri. Dastur Miri'da, jumladan `-Zmiri-strict-provenance` bayrog'i bilan, xatosiz o'tdi.

Ikkinchi dastur `MaybeUninit` bilan C uslubidagi "out parametr" naqshini va massivni elementma-element initsializatsiya qilishni ko'rsatadi:

```rust run
use std::mem::MaybeUninit;

struct Fix {
    lat: f64,
    lon: f64,
}

/// C uslubidagi "out parametr": natijani `out` ga yozadi va muvaffaqiyat bayrog'ini qaytaradi.
///
/// # Safety
///
/// `out` yozish uchun yaroqli va tekislangan bo'lishi shart.
unsafe fn read_fix(raw: &str, out: *mut Fix) -> bool {
    let Some((lat, lon)) = raw.split_once(',') else {
        return false;
    };
    let (Ok(lat), Ok(lon)) = (lat.trim().parse(), lon.trim().parse()) else {
        return false;
    };
    // SAFETY: shartnomaga ko'ra out yozish uchun yaroqli; write eski qiymatni drop qilmaydi.
    unsafe { out.write(Fix { lat, lon }) };
    true
}

fn main() {
    // 1. Out parametr: qiymat faqat funksiya yozgandan keyin o'qiladi.
    let mut slot = MaybeUninit::<Fix>::uninit();
    // SAFETY: slot.as_mut_ptr() yozish uchun yaroqli va tekislangan.
    let ok = unsafe { read_fix("41.311, 69.279", slot.as_mut_ptr()) };
    if ok {
        // SAFETY: read_fix true qaytarsa, slot to'liq yozilgan.
        let fix = unsafe { slot.assume_init() };
        println!("lat = {}, lon = {}", fix.lat, fix.lon);
    }

    let mut bad = MaybeUninit::<Fix>::uninit();
    // SAFETY: bad.as_mut_ptr() yozish uchun yaroqli va tekislangan.
    let ok = unsafe { read_fix("noto'g'ri", bad.as_mut_ptr()) };
    println!("ikkinchi o'qish muvaffaqiyatli: {ok} (bad'ni assume_init qilmaymiz)");

    // 2. Massivni element-ma'lum-element initsializatsiya qilish.
    let mut buf: [MaybeUninit<String>; 3] = [const { MaybeUninit::uninit() }; 3];
    for (i, slot) in buf.iter_mut().enumerate() {
        slot.write(format!("TRK-{:03}", i + 1));
    }
    // SAFETY: yuqoridagi sikl uchala elementni initsializatsiya qildi.
    let ids = buf.map(|slot| unsafe { slot.assume_init() });
    println!("{ids:?}");

    // 3. mem::zeroed faqat har qanday nol pattern to'g'ri bo'lgan tiplar uchun.
    // SAFETY: f64 va u32 uchun barcha nollar to'g'ri qiymat (0.0 va 0).
    let (zero_f, zero_u): (f64, u32) = unsafe { (std::mem::zeroed(), std::mem::zeroed()) };
    println!("{zero_f} {zero_u}");
}
```

```text
lat = 41.311, lon = 69.279
ikkinchi o'qish muvaffaqiyatli: false (bad'ni assume_init qilmaymiz)
["TRK-001", "TRK-002", "TRK-003"]
0 0
```

`read_fix` faqat muvaffaqiyatda `out` ga yozadi va `true` qaytaradi; shuning uchun `assume_init` faqat `if ok` tarmog'ida chaqiriladi. Ikkinchi chaqiruv `false` qaytaradi va `bad` hech qachon `assume_init` qilinmaydi: `MaybeUninit` drop qilinmagani uchun bu xavfsiz. Massiv misolida `buf.map(|slot| unsafe { slot.assume_init() })` har bir elementni yaroqli `String` ga aylantiradi. Bu kod ham Miri'dan o'tdi. Lekin yodda tuting: Miri o'tishi UB yo'qligining isboti emas, u faqat bajarilgan yo'llarni tekshiradi (70-dars).

## Qachon qo'llamaslik kerak

- **Reference yoki slice bilan ifodalash mumkin bo'lsa.** `slice.iter()`, `split_at_mut` (19-dars) va `chunks` raw pointer'larning aksariyat ishini safe qiladi. Raw pointer faqat reference modeli yetmaydigan joyda: FFI, intrusive tuzilmalar, qo'lda xotira boshqaruvi.
- **`as usize as *const T` aylanma yo'li.** Manzilni o'zgartirish uchun `map_addr` va `with_addr` ishlating. Integer orqali aylanish provenance'ni buzadi va Miri'ning `-Zmiri-strict-provenance` rejimida xato beradi.
- **`transmute` birinchi tanlov sifatida.** Aksariyat holatda xavfsiz muqobil bor: `f32::to_bits`, `u32::from_le_bytes`, `as` cast. `transmute` tiplar o'lchamlarini tekshiradi, lekin yaroqlilikni emas (yuqoridagi `bool` misoli).
- **`mem::zeroed` va `uninitialized` murakkab tiplar uchun.** Faqat oddiy ma'lumot tiplari (sonlar, ularning massivlari) uchun. `String`, `Vec`, reference, enum uchun `MaybeUninit`.
- **Initsializatsiya qilinmagan xotirani "tezlik uchun".** `vec![0.0; n]` allocator'ning nol sahifalaridan foydalanadi va ko'pincha tez; `Vec::with_capacity` + `push` yoki `extend` ham `MaybeUninit` siz. Faqat o'lchov (85-dars) farqni ko'rsatsa, unsafe'ga o'ting.
- **Miri o'tdi, demak xavfsiz deb o'ylash.** Miri ishga tushgan yo'llardagi UB'ni ushlaydi, boshqa yo'llarni emas.

## Boshqa tillar bilan: C va Go

C'da pointer arifmetikasi, tekislanmagan o'qish va initsializatsiya qilinmagan o'zgaruvchini o'qish ham UB; farq shundaki, C'da bu odatiy kod, Rust'da esa `unsafe` blok va Miri bilan cheklangan. C'dagi strict aliasing qoidasi (turli tip pointer'lari orqali bir xotiraga murojaat) Rust'da yo'q, uning o'rniga reference aliasing qoidalari va provenance bor. Go'da `unsafe.Pointer` bilan pointer arifmetikasi mumkin, lekin garbage collector'ning qoidalari bilan (pointer'ni `uintptr` ga aylantirib saqlab bo'lmaydi), ya'ni o'z provenance-ga o'xshash cheklov. TypeScript'da pointer tushunchasi yo'q: `ArrayBuffer` va `DataView` chegarani runtime'da tekshiradi va xato `RangeError` beradi. Rust'da `get_unchecked` va `ptr.add` shu tekshiruvni sizga topshiradi.

## Xulosa

- Raw pointer yaratish safe, dereference unsafe. Pointer null, dangling, tekislanmagan bo'lishi mumkin va aliasing qoidalarini buzishi mumkin: bularning hammasi UB.
- Pointer arifmetikasi (`add`, `offset`, `offset_from`) natijasi bir allocation ichida yoki oxiridan keyingi manzilda bo'lishi shart; qoidani buzish dereference'siz ham UB.
- `read` va `write` drop qilmaydi: uninit xotiraga yozish uchun `ptr.write`, `MaybeUninit::write`. `Box::into_raw` va `from_raw` egalikni qo'lda boshqaradi va har biri aniq bir marta ishlatiladi.
- Yaroqsiz qiymat (bool=3, null reference, uninit integer) hosil qilish zahotiyoq UB. `mem::zeroed` faqat nol pattern yaroqli bo'lgan tiplar uchun, aks holda `MaybeUninit` va `assume_init` yozuvdan keyin.
- Provenance pointer'ning manzildan tashqari qismi; manzilni o'zgartirishda `map_addr` va `with_addr` (Rust 1.84) ishlating, integer orqali aylanmang.
- UB'ni compiler xabaridan emas, Miri va shartnomalar (`# Safety`) bilan ushlang; UB'li kod "ishlab turgani" xavfsizlik belgisi emas.
