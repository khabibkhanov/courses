---
n: 70
slug: safe-abstraction-miri
title: "Xavfsiz abstraksiya qurish va Miri bilan tekshirish"
summary: "Unsafe kodni xavfsiz API orqasiga yashirish: invariant, private maydonlar, shartnoma, panic safety. MaybeUninit asosida InlineVec yozish, Miri bilan UB, leak va aliasing xatolarini topish, Stacked Borrows va Tree Borrows, Miri'ning cheklovlari."
duration: 50
sources:
  - id: miri
    note: "README: Miri nimalarni tekshirishi, cheklovlari ('Miri cannot ensure soundness'), MIRIFLAGS, -Zmiri-many-seeds, -Zmiri-strict-provenance, -Zmiri-tree-borrows, cfg(miri)"
  - id: rust-nomicon
    note: "Exception Safety bo'limi (minimal va maximal exception safety, Vec::push_all misoli) va How Safe and Unsafe Interact bo'limi"
  - id: rust-std
    note: "mem::MaybeUninit (assume_init_read, assume_init_drop), ptr::drop_in_place va slice::from_raw_parts hujjatlari"
quiz:
  - q: "Tester `cargo +nightly miri test` ni ishga tushirdi va barcha testlar o'tdi. Bundan nima kelib chiqadi?"
    options:
      - "Kod to'liq sound: testlar o'tgani unda umuman UB qolmaganini isbotlaydi"
      - "Faqat shu testlar yo'lida va shu ijroda UB topilmadi; kod baribir unsound bo'lishi mumkin"
      - "Kod barcha platformalarda to'g'ri: Miri testlarni har bir target uchun birdan bajaradi"
      - "Aliasing qoidalari buzilmagani mutlaq tasdiqlandi, chunki Miri rasmiy modelni tekshiradi"
    answer: 1
    explain: "Miri README'si aytadi: Miri UB topsa kod aniq unsound, topmasa shunchaki ko'proq kirish yoki boshqa nodeterminizm tanlovlarini sinash kerak bo'lishi mumkin. U testlar bajargan yo'llarni va bitta ijroni tekshiradi (-Zmiri-many-seeds ko'proq ijro sinaydi). Aliasing modellari tajribaviy, platforma farqlari esa tekshirilmaydi."
  - q: "`InlineVec::pop` da `self.len -= 1` nega `assume_init_read` dan OLDIN qilinadi?"
    options:
      - "Kodni qisqaroq qilish uchun xolos: ikki qatorning tartibi natijaga ta'sir qilmaydi"
      - "`assume_init_read` indeksni `self.len` dan o'zi hisoblaydi, shuning uchun avval kamaytiriladi"
      - "Element invariant qamrovidan (buf[..len]) oldin chiqariladi va ikki marta drop bo'lmaydi"
      - "Borrow checker shuni talab qiladi: teskari tartibda kompilyatsiya xatosi chiqadi"
    answer: 2
    explain: "read qiymatni nusxalab egalikni chaqiruvchiga o'tkazadi. Element avval prefiksdan (buf[..len], initsializatsiya qilingan va InlineVec'ga tegishli) chiqarilishi kerak. Agar len kamaymasa, Drop uni yana drop qiladi (double drop). Yuqoridagi Xato C (double drop) shu: Miri 'use-after-free' deb xabar beradi. Tartib kompilyator talabi emas, invariantni qo'lda saqlash."
  - q: "`InlineVec` dan `Drop` implementatsiyasi olib tashlansa va u `String`lar bilan ishlatilsa nima bo'ladi?"
    options:
      - "UB: drop qilinmagan String'lar keyin dangling bo'lib qoladi va dastur qulaydi"
      - "Kompilyatsiya xatosi: MaybeUninit saqlaydigan tip uchun Drop yozish majburiy"
      - "UB yo'q, lekin String buferlari bo'shatilmaydi (leak), Miri esa buni xato deydi"
      - "Hech narsa: MaybeUninit ichidagi qiymatlar InlineVec bilan birga avtomatik drop bo'ladi"
    answer: 2
    explain: "MaybeUninit<T> ichidagi qiymatni avtomatik drop qilmaydi (aynan shu uning vazifasi). Drop yozilmasa elementlar yo'q qilinmaydi: xotira sizadi. Leak Rust'da safe (mem::forget safe), shuning uchun UB emas; lekin Miri uni xato sifatida ko'rsatadi, chunki deyarli har doim xato."
  - q: "Quyidagi kod Stacked Borrows (default) da UB, Tree Borrows'da esa Miri uni qabul qiladi:\n\n```rust\nlet raw = &raw mut fuel;\nlet unique = &mut fuel;\n*unique += 1;\nunsafe { *raw += 1 };\n```\nBundan qanday amaliy xulosa chiqariladi?"
    options:
      - "Tree Borrows to'g'ri, Stacked Borrows esa eskirgan: kodni shunday qoldirsa bo'ladi"
      - "UB faqat Stacked Borrows modelida bor, haqiqiy compiler esa bunday kodni hech qachon buzmaydi"
      - "Modellardan bittasi qabul qilgani yetarli: Miri bir rejimda xato topmasa, kod aliasing bo'yicha xavfsiz"
      - "Aliasing qoidasi hali rasman belgilanmagan: kod ikkala modeldan ham o'tadigan qilib yozilsin"
    answer: 3
    explain: "Reference'ning aliasing bo'limi qoidalarning aniq shakli hali belgilanmaganini aytadi; ikkala model ham tajribaviy, Miri README'si Tree Borrows'ni Stacked Borrows'dan ham tajribaviyroq va kelajakda qat'iyroq bo'lishi mumkin deydi. Xavfsiz yo'l: raw pointer'ni `&mut` yaratilgandan keyin ishlatmaslik yoki reference'ni raw pointer'dan hosil qilish."
  - q: "`InlineVec` ning `len` maydoni nega private?"
    options:
      - "Odat bo'yicha: maydonni `pub` qilish Deref implementatsiyasi bilan birga kompilyatsiya xatosi beradi"
      - "Aks holda safe kod `len` ni o'zgartirib, invariantni buzadi va UB hosil qiladi"
      - "Private maydonni kompilyator inline qila oladi, shuning uchun `len` ga kirish ancha tezroq bo'ladi"
      - "`Deref` trait'i o'zi o'qiydigan maydonlarning private bo'lishini talab qiladi, `len` ham shunday"
    answer: 1
    explain: "Unsafe kod to'g'riligi invariantga tayanadi (buf[..len] initsializatsiya qilingan). Maydon public bo'lsa, mijoz safe kodda len'ni N dan katta yoki initsializatsiya qilinmagan elementlarni qamraydigan qilib qo'yadi va Deref ichidagi unsafe UB beradi: API unsound. Private maydon + faqat invariantni saqlaydigan metodlar - modul chegarasi ishonch chegarasi."
  - q: "Quyidagilardan qaysi biri `clone()` panic qilganda `InlineVec::clone` ning xavfsiz bo'lishini ta'minlaydi?"
    options:
      - "Har elementni `push` qilish: `len` faqat element yozilgach oshadi"
      - "`copy.len = self.len` qo'yib, so'ng elementlarni `write` qilish"
      - "Siklni `catch_unwind` ga o'rab, panic'ni yutib, `copy` ni qaytarib yuborish"
      - "Funksiya boshida `mem::forget(copy)` chaqirib, `copy` drop bo'lishini to'xtatish"
    answer: 0
    explain: "Nomicon'ning minimal exception safety qoidasi: panic paytida holat xavfsiz (memory safety'ni buzmaydigan) bo'lishi kerak. len'ni oldindan oshirib keyin yozish panic'da initsializatsiya qilinmagan elementlarni drop qilishga olib keladi (Vec::push_all misolidagi xato). push esa har qadamda copy.buf[..len] ni to'liq initsializatsiya qilingan holda saqlaydi. forget leak keltiradi, catch_unwind esa muammoni yechmaydi."
task:
  title: "Stack: pop va Drop'ni invariant bo'yicha yozing"
  prompt: |
    Quyida `MaybeUninit` asosidagi sig'imi `N` bo'lgan `Stack<T, N>` bor. Invariant: `buf[..len]` initsializatsiya qilingan, `buf[len..]` qilinmagan. `push` yozilgan, `pop` hali `todo!()`, `Drop` esa yo'q (elementlar sizib ketadi).

    Vazifa:
    1. `pop` ni yozing: `len` ni kamaytiring, keyin `assume_init_read` bilan elementni oling. Tartib muhim (nega, `// SAFETY:` izohida yozing).
    2. `Drop` implement qiling: faqat initsializatsiya qilingan prefiksni drop qiling (`assume_init_drop`), har bir element aniq bir marta.
    3. `#[cfg(test)]` modulida ikki test yozing: `pop` tartibi (`Some(2)`, `Some(1)`, `None`) va drop hisoblagichi (3 ta element, bittasi `pop` + drop qilinsa 1, scope tugagach jami 3; `Rc<Cell<usize>>` bilan sanang).
    4. `main` da `pop` ni chaqirib natijani chiqaring.
  lang: rust
  starter: |
    use std::mem::MaybeUninit;

    /// Invariant: `buf[..len]` initsializatsiya qilingan, `buf[len..]` qilinmagan.
    struct Stack<T, const N: usize> {
        len: usize,
        buf: [MaybeUninit<T>; N],
    }

    #[allow(dead_code)]
    impl<T, const N: usize> Stack<T, N> {
        fn new() -> Self {
            Self {
                len: 0,
                buf: [const { MaybeUninit::uninit() }; N],
            }
        }

        fn push(&mut self, value: T) -> Result<(), T> {
            if self.len == N {
                return Err(value);
            }
            self.buf[self.len].write(value);
            self.len += 1;
            Ok(())
        }

        fn pop(&mut self) -> Option<T> {
            todo!("oxirgi initsializatsiya qilingan elementni chiqaring")
        }

        fn len(&self) -> usize {
            self.len
        }
    }

    // TODO: Drop implementatsiyasi yo'q: elementlar sizib ketadi.

    fn main() {
        let mut s: Stack<String, 2> = Stack::new();
        s.push("TRK-001".to_string()).unwrap();
        s.push("TRK-002".to_string()).unwrap();
        println!("uzunlik = {}", s.len());
    }
  solution: |
    use std::mem::MaybeUninit;

    /// Invariant: `buf[..len]` initsializatsiya qilingan, `buf[len..]` qilinmagan.
    struct Stack<T, const N: usize> {
        len: usize,
        buf: [MaybeUninit<T>; N],
    }

    impl<T, const N: usize> Stack<T, N> {
        fn new() -> Self {
            Self {
                len: 0,
                buf: [const { MaybeUninit::uninit() }; N],
            }
        }

        fn push(&mut self, value: T) -> Result<(), T> {
            if self.len == N {
                return Err(value);
            }
            self.buf[self.len].write(value);
            self.len += 1;
            Ok(())
        }

        fn pop(&mut self) -> Option<T> {
            if self.len == 0 {
                return None;
            }
            self.len -= 1;
            // SAFETY: invariantga ko'ra buf[len] (eski len - 1) initsializatsiya qilingan.
            // len kamaytirildi, shuning uchun element endi prefiksdan tashqarida va
            // ikkinchi marta o'qilmaydi yoki drop qilinmaydi.
            Some(unsafe { self.buf[self.len].assume_init_read() })
        }

        fn len(&self) -> usize {
            self.len
        }
    }

    impl<T, const N: usize> Drop for Stack<T, N> {
        fn drop(&mut self) {
            for slot in &mut self.buf[..self.len] {
                // SAFETY: buf[..len] initsializatsiya qilingan va har biri bir marta drop qilinadi.
                unsafe { slot.assume_init_drop() };
            }
        }
    }

    fn main() {
        let mut s: Stack<String, 2> = Stack::new();
        s.push("TRK-001".to_string()).unwrap();
        s.push("TRK-002".to_string()).unwrap();
        println!("uzunlik = {}", s.len());
        println!("pop = {:?}", s.pop());
    }

    #[cfg(test)]
    mod tests {
        use super::*;
        use std::cell::Cell;
        use std::rc::Rc;

        struct Noisy(Rc<Cell<usize>>);

        impl Drop for Noisy {
            fn drop(&mut self) {
                self.0.set(self.0.get() + 1);
            }
        }

        #[test]
        fn pop_returns_last_in_order() {
            let mut s: Stack<u32, 3> = Stack::new();
            s.push(1).unwrap();
            s.push(2).unwrap();
            assert_eq!(s.pop(), Some(2));
            assert_eq!(s.pop(), Some(1));
            assert_eq!(s.pop(), None);
        }

        #[test]
        fn drop_releases_only_live_elements() {
            let drops = Rc::new(Cell::new(0));
            {
                let mut s: Stack<Noisy, 4> = Stack::new();
                for _ in 0..3 {
                    assert!(s.push(Noisy(drops.clone())).is_ok());
                }
                drop(s.pop());
                assert_eq!(drops.get(), 1);
            }
            assert_eq!(drops.get(), 3);
        }
    }
  solutionNotes: |
    - `self.len -= 1` `assume_init_read` dan oldin: o'qilgan element prefiksdan chiqib ketadi, shuning uchun `Drop` uni ikkinchi marta drop qilmaydi (double drop). Aynan shu tartib buzilgan variant (darsdagi Xato C) Miri'da 'use-after-free' bergan joy.
    - `assume_init_read` qiymatni nusxalab egalikni chaqiruvchiga beradi; buf'dagi baytlar endi mantiqan initsializatsiya qilinmagan hisoblanadi.
    - `Drop` faqat `buf[..len]` ni aylanadi: initsializatsiya qilinmagan qismga tegmaydi. `assume_init_drop` aynan shu uchun mo'ljallangan.
    - Test `Rc<Cell<usize>>` drop hisoblagichi bilan "aniq bir marta" xususiyatini tekshiradi. Bu testlarni `cargo +nightly miri test` bilan ishga tushiring: double drop yoki leak bo'lsa Miri xabar beradi.
    - Kuchaytirish: `clone` yozib, elementni klonlashda panic bo'lganda ham xavfsiz ekanini (har qadamda `push`) tekshiring.
  checklist:
    - "`pop` `len` ni kamaytirib, keyin `assume_init_read` chaqiradi, SAFETY izohi tartibni tushuntiradi"
    - "`Drop` faqat `buf[..len]` ni, har birini bir marta drop qiladi"
    - "Ikki test o'tadi: pop tartibi va drop hisoblagichi (1, keyin jami 3)"
    - "Barcha `unsafe` bloklar oldida `// SAFETY:` izohi"
    - "(Ixtiyoriy) `cargo +nightly miri test` xatosiz o'tadi"
---

## Muammo

Avtopark platformasi har bir mashina uchun oxirgi uchta GPS nuqtasini (yoki aniqrog'i, oxirgi `N` ta o'qishni) xotirada saqlaydi. Million mashina uchun har biriga alohida `Vec` allocation ancha xotira va allocator yuki. Sig'imi oldindan ma'lum bo'lgani uchun heap'siz, struct ichida joylashgan massiv mos keladi. Standart kutubxonada bunday tip yo'q (ixtisoslashgan crate'lar mavjud, masalan `arrayvec`), shuning uchun uni o'zingiz yozishga to'g'ri kelsa, `MaybeUninit` va unsafe kerak bo'ladi. Dars shu yerda ikkita savolga javob beradi: unsafe'ni qanday qilib mijoz tomonidan buzib bo'lmaydigan API orqasiga yashirish va unsafe kodni qanday tekshirish.

Muammo shundaki, unsafe koddagi xatolar testlarda ko'rinmaydi. Double drop, bir elementga oshib ketgan slice yoki aliasing qoidasi buzilgan kod ko'pincha hamma testdan o'tadi va faqat boshqa optimizatsiya bilan yoki production'da qulaydi. Rust ekotizimining javobi: unsafe'ni kichik modulga to'plash, invariantni yozib qo'yish va testlarni Miri'da ishga tushirish. Node.js'dagi analogiya: native addon'ni AddressSanitizer bilan test qilish. Rust'da esa tekshiruvchi tilning o'zining semantikasini biladi.

## Asosiy g'oya

### Xavfsiz abstraksiya: invariant, maydon darajasidagi yashirinlik, shartnoma

68-darsda soundness'ni ko'rdik: safe API hech qanday kirishda UB keltirib chiqarmasligi kerak. Buni amalda ta'minlash uchta narsadan iborat:

1. **Invariant.** Tipning har doim o'rinli bo'lishi shart xossasi. `InlineVec` uchun: `buf[..len]` initsializatsiya qilingan, `buf[len..]` esa qilinmagan, va `len <= N`. Unsafe bloklar shu invariantga tayanadi ("bu elementni o'qish mumkin, chunki invariantga ko'ra u yozilgan").
2. **Maydonlar private.** Agar `len` public bo'lsa, mijoz `v.len = 5` deb yozib, invariantni safe kodda buzardi va `Deref` ichidagi unsafe UB hosil qilardi. Modul chegarasi shu yerda ishonch chegarasi: invariantni faqat shu modul ichidagi kod buzishi mumkin va faqat shu modulni to'liq tekshirish yetarli.
3. **Har bir unsafe amal uchun shartnoma.** Har blok oldida `// SAFETY:` izohi (nima uchun shartlar bajarilgan) va har `unsafe fn` uchun `# Safety` bo'limi.

Nomicon bu ikki tomonlama ishonchni shunday ifodalaydi: Safe Rust unsafe koddagi to'g'rilikka tayanadi, unsafe kod esa mijoz yozgan safe kodga (masalan `Clone` yoki `Drop` implementatsiyasi) ishonmasligi kerak. Buning eng nozik joyi pastda: panic safety.

### Panic safety

Mijoz kodi (`clone`, `drop`, `Ord`) istalgan payt panic qilishi mumkin. Nomicon "minimal exception safety" qoidasini beradi: unsafe kodda panic paytida holat memory safety'ni buzmaydigan bo'lishi kerak. Holat to'liq "mantiqiy" bo'lishi shart emas, lekin xavfsiz bo'lishi shart. Shu bo'limdagi mashhur xato `Vec::push_all`: kod `set_len` ni elementlar yozilishidan oldin chaqiradi, keyin `x.clone()` ni chaqiradi. `clone` panic qilsa, `Vec` yozilmagan (initsializatsiya qilinmagan) elementlarni "mavjud" deb hisoblab drop qiladi. Yechim: invariantni har qadamda saqlash (har yozishdan keyin `len += 1`) yoki "guard" tipi.

`InlineVec::push` shu qoidaga amal qiladi: avval `write`, keyin `len += 1`. Shuning uchun `clone()` ichida har bir `item.clone()` panic qilsa ham `copy` ning invariant'i saqlanadi: `copy.buf[..copy.len]` to'liq yozilgan, `Drop` aynan shularni drop qiladi.

## Chuqurroq: Miri

Miri - Rust'ning MIR (o'rta darajali tasvir) interpretatori. U dasturni mashina kodi sifatida emas, abstrakt mashinada, har bir xotira operatsiyasini tekshirgan holda bajaradi. README ro'yxati: chegaradan tashqari kirish va use-after-free, initsializatsiya qilinmagan ma'lumotdan noto'g'ri foydalanish, intrinsiklar shartlarining buzilishi, yetarli tekislanmagan o'qish va reference, tip invariantlarining buzilishi (`bool` 0/1 emas), data race'lar va ba'zi weak memory effektlar, tajribaviy tarzda Stacked Borrows va Tree Borrows aliasing qoidalari. Qo'shimcha: chiqishda hali bo'shatilmagan (va `static`dan yetib bo'lmaydigan) xotira bo'lsa, leak xatosi beradi.

### Ishlatish

```text
rustup +nightly component add miri
cargo +nightly miri test            # barcha testlar Miri ostida
cargo +nightly miri run             # binary
MIRIFLAGS="-Zmiri-many-seeds=0..16" cargo +nightly miri test
```

Miri nightly toolchain'ni talab qiladi; birinchi ishga tushirishda maxsus sysroot quradi. Bu darsdagi barcha Miri chiqishlari nightly 1.102 (2026-12-08) dan olingan. Foydali bayroqlar (README'dan): `-Zmiri-many-seeds` (turli seed'lar bilan ko'p ijro: allocation manzillari va thread tartibi o'zgaradi), `-Zmiri-strict-provenance` (integer-pointer aylanmalarini taqiqlaydi, 69-dars), `-Zmiri-symbolic-alignment-check` (tasodifan tekislangan manzildan o'tib ketishning oldini oladi), `-Zmiri-tree-borrows` (aliasing modelini almashtiradi) va `-Zmiri-ignore-leaks`. Kodda `cfg(miri)` yoki `#[cfg_attr(miri, ignore)]` Miri'da ishlamaydigan (tarmoq, FFI) testlarni o'tkazib yuborish uchun. CI'da `cargo miri test` ni alohida job qilib yurgizish odatiy.

### Miri xabarlarini o'qish: uchta xato

Quyida yuqoridagi `InlineVec` ga uch xil xato kiritilgan va Miri ularni qanday topishi ko'rsatilgan. Hammasi `cargo +nightly miri test` yoki `miri run` chiqishidan qisqartirilgan; xato kodi bloklari run emas, chunki ular UB'li.

**Xato A: slice uzunligi bittaga katta.** `Deref` ichida `self.len + 1`:

```rust
unsafe { std::slice::from_raw_parts(self.buf.as_ptr().cast::<T>(), self.len + 1) }
```

```text
test tests::push_pop_and_slice ... error: Undefined Behavior: constructing invalid value of type &[u32]: encountered a dangling reference (going beyond the bounds of its allocation)
  --> src/main.rs:55:18
   |
55 |         unsafe { std::slice::from_raw_parts(self.buf.as_ptr().cast::<T>(), self.len + 1) }
   |                  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Undefined Behavior occurred here
   |
   = note: stack backtrace:
           0: <InlineVec<u32, 2> as std::ops::Deref>::deref
               at src/main.rs:55:18: 55:89
           1: tests::push_pop_and_slice
               at src/main.rs:106:21: 106:23
```

Bu holatda `len == N` bo'lgani uchun slice allocation'dan tashqariga chiqdi. Agar `len < N` bo'lsa (masalan, sig'imi 4 bo'lgan vektorda bitta element), slice allocation ichida qoladi, lekin Miri boshqa xabar beradi: `reading memory at alloc40622[0x4..0x8], but memory is uninitialized at [0x4..0x8], and this operation requires initialized memory`. Ya'ni ortiqcha element initsializatsiya qilinmagan bayt. Oddiy `cargo test` esa bu baytni jimgina o'qib, tasodifiy son chiqaradi va test yiqilsa ham sababi sirli bo'lib qoladi.

**Xato B: `Drop` yo'q.** `impl Drop` olib tashlanganda oddiy ishga tushirish hech narsa sezmaydi (chiqish kodi 0), Miri esa dastur oxirida quyidagini beradi:

```text
error: memory leaked: alloc8026 (Rust heap, size: 14, align: 1), allocated here:
   --> /root/.rustup/toolchains/nightly-x86_64-unknown-linux-gnu/lib/rustlib/src/rust/library/alloc/src/raw_vec/mod.rs:580:17
   ...
            9: std::string::String::push_str
            10: main
                at src/main.rs:75:5: 75:29
```

Leak Rust'da UB emas (std::mem::forget safe), lekin `InlineVec<String, N>` uchun bu aniq xato: har bir `String` buferi bo'shatilmay qoladi. Miri backtrace'i esa leak'ni keltirib chiqargan `String::push_str` chaqiruvini ko'rsatadi (`allocated here`).

**Xato C: double drop.** `pop` ichida `self.len -= 1` olib tashlanib, `buf[self.len - 1]` o'qilganda element `len` ichida qoladi. `Noisy` (`Rc<Cell<usize>>` ushlaydigan tip) ikki marta drop qilinadi:

```text
test tests::drops_exactly_the_initialized_prefix ... error: Undefined Behavior: constructing invalid value of type &std::rc::RcInner<std::cell::Cell<usize>>: encountered a dangling reference (use-after-free)
   --> .../library/core/src/ptr/non_null.rs:453:18
    |
453 |         unsafe { &*self.as_ptr().cast_const() }
    |                  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Undefined Behavior occurred here
    |
    = note: stack backtrace:
            ...
            3: tests::drops_exactly_the_initialized_prefix
                at src/main.rs:122:20: 122:31
```

Ortiqcha drop `Rc` ning strong hisoblagichini bir marta ko'p kamaytiradi: hisoblagich noldan o'tib, allocation test hali `drops` orqali foydalanayotgan paytda bo'shatiladi va keyingi `drops.get()` bo'shatilgan xotiraga murojaat qiladi. Backtrace avvalo std ichini ko'rsatadi, siz uchun muhimi `tests::...` freym: xato `InlineVec` ning `pop`/`drop` mantiqidan kelib chiqqan.

### Aliasing modellari: Stacked Borrows va Tree Borrows

Reference qoidalari "`&mut` unikal" deydi, lekin aniq qoida hali belgilanmagan (69-dars: Reference'ning "aliasing" bo'limi). Miri ikkita eksperimental model bilan tekshiradi. Quyidagi kod ikkalasida farq qiladi:

```rust
fn main() {
    let mut fuel = 40_i32;
    let raw = &raw mut fuel;
    let unique = &mut fuel;
    *unique += 1;
    // SAFETY: (noto'g'ri) raw `unique` yaratilgandan keyin ham yaroqli deb faraz qilingan.
    unsafe { *raw += 1 };
    println!("{fuel}");
}
```

Default (Stacked Borrows) da:

```text
error: Undefined Behavior: attempting a read access using <519> at alloc203[0x0], but that tag does not exist in the borrow stack for this location
 --> src/main.rs:7:14
  |
7 |     unsafe { *raw += 1 };
  |              ^^^^^^^^^ this error occurs as part of an access at alloc203[0x0..0x4]
  |
help: <519> was created by a SharedReadWrite retag at offsets [0x0..0x4]
 --> src/main.rs:3:15
  |
3 |     let raw = &raw mut fuel;
  |               ^^^^^^^^^^^^^
help: <519> was later invalidated at offsets [0x0..0x4] by a Unique retag
 --> src/main.rs:4:18
  |
4 |     let unique = &mut fuel;
  |                  ^^^^^^^^^
```

Xabar tushunarli hikoya: `raw` (tag `<519>`) `&raw mut` bilan yaratilgan, keyin `&mut fuel` uni "invalidated" qilgan (unique reborrow boshqa pointer'larni stack'dan chiqaradi). `raw` orqali yozish shuning uchun taqiqlangan. `MIRIFLAGS=-Zmiri-tree-borrows` bilan esa bu dastur qabul qilinadi va `42` chiqaradi. Xulosa: ikkala model ham tajribaviy; Miri README'si Tree Borrows'ni Stacked Borrows'dan ham tajribaviyroq deydi va kelajakdagi yakuniy model qat'iyroq bo'lishi mumkinligini ogohlantiradi. Amaliy qoida: kodni **ikkala** modelda ham o'tadigan qilib yozing, ya'ni raw pointer'ni unikal reference yaratilgandan keyin ishlatmang (raw pointer'ni reference'dan keyin yarating yoki hamma kirishni bitta pointer'dan o'tkazing).

### Miri nimani qila olmaydi

README bir nechta cheklovni ochiq aytadi. Birinchisi: Miri soundness'ni isbotlay olmaydi, u faqat berilgan kirish (masalan, test to'plami) va bitta ijro uchun UB bor-yo'qligini aytadi. Miri UB topsa, kod aniq unsound; topmasa, ko'proq kirish yoki boshqa nodeterminizm tanlovlari kerak bo'lishi mumkin. Ikkinchisi: dastur manzillarga yoki thread tartibiga bog'liq bo'lsa, ijrolar turlicha bo'ladi, shuning uchun `-Zmiri-many-seeds`. Uchinchisi: Miri platformadan mustaqil interpretator, shuning uchun tarmoq va ko'pchilik FFI qo'llanmaydi (71-darsda C kodi bilan Miri ishlamasligini ko'ramiz). To'rtinchisi: layout nomuvofiqligini ushlash uchun `-Zrandomize-layout`. Beshinchisi: interpretatsiya tabiiyki native ishlashdan sekinroq, shuning uchun katta testlarni `cfg(miri)` bilan kichraytirish kerak bo'ladi.

## Misol: InlineVec va uning testlari

Quyidagi dastur butun abstraksiyani beradi: invariant hujjatda, maydonlar private (bitta modulda joylashgani uchun bu yerda `pub` kerak emas, kutubxonada struct `pub`, maydonlar private bo'lardi), har unsafe blok izohli, `Drop` faqat initsializatsiya qilingan prefiksni drop qiladi, `Clone` panic-safe. Testlar drop hisoblagichi bilan "aniq bir marta" xossasini va panic paytidagi holatni tekshiradi.

```rust run
use std::mem::MaybeUninit;
use std::ops::{Deref, DerefMut};
use std::ptr;

/// Sig'imi kompilyatsiya vaqtida ma'lum, heap ishlatmaydigan stack.
///
/// Invariant: `buf[..len]` initsializatsiya qilingan, `buf[len..]` qilinmagan.
pub struct InlineVec<T, const N: usize> {
    len: usize,
    buf: [MaybeUninit<T>; N],
}

impl<T, const N: usize> InlineVec<T, N> {
    pub const fn new() -> Self {
        Self {
            len: 0,
            buf: [const { MaybeUninit::uninit() }; N],
        }
    }

    /// Joy bo'lmasa qiymatni `Err` ichida qaytaradi.
    pub fn push(&mut self, value: T) -> Result<(), T> {
        if self.len == N {
            return Err(value);
        }
        self.buf[self.len].write(value);
        self.len += 1;
        Ok(())
    }

    pub fn pop(&mut self) -> Option<T> {
        if self.len == 0 {
            return None;
        }
        self.len -= 1;
        // SAFETY: invariantga ko'ra buf[len] (eski len - 1) initsializatsiya qilingan.
        // len kamaytirildi, shuning uchun bu element endi prefiksdan tashqarida va
        // ikkinchi marta o'qilmaydi yoki drop qilinmaydi.
        Some(unsafe { self.buf[self.len].assume_init_read() })
    }
}

impl<T, const N: usize> Default for InlineVec<T, N> {
    fn default() -> Self {
        Self::new()
    }
}

impl<T, const N: usize> Deref for InlineVec<T, N> {
    type Target = [T];

    fn deref(&self) -> &[T] {
        // SAFETY: buf[..len] initsializatsiya qilingan (invariant) va MaybeUninit<T>
        // T bilan bir xil layout'ga ega, shuning uchun cast to'g'ri.
        unsafe { std::slice::from_raw_parts(self.buf.as_ptr().cast::<T>(), self.len) }
    }
}

impl<T, const N: usize> DerefMut for InlineVec<T, N> {
    fn deref_mut(&mut self) -> &mut [T] {
        // SAFETY: yuqoridagi kabi; &mut self unikal murojaatni kafolatlaydi.
        unsafe { std::slice::from_raw_parts_mut(self.buf.as_mut_ptr().cast::<T>(), self.len) }
    }
}

impl<T, const N: usize> Drop for InlineVec<T, N> {
    fn drop(&mut self) {
        // SAFETY: faqat initsializatsiya qilingan prefiks drop qilinadi.
        unsafe { ptr::drop_in_place(&raw mut **self) };
    }
}

impl<T: Clone, const N: usize> Clone for InlineVec<T, N> {
    fn clone(&self) -> Self {
        let mut copy = Self::new();
        for item in self.iter() {
            // push har elementdan keyin len'ni oshiradi. item.clone() panic qilsa,
            // copy drop bo'lganda faqat yozilgan prefiks drop qilinadi.
            if copy.push(item.clone()).is_err() {
                unreachable!("sig'im bir xil");
            }
        }
        copy
    }
}

fn main() {
    let mut recent: InlineVec<String, 3> = InlineVec::new();
    for id in ["TRK-001", "TRK-002", "TRK-003", "TRK-004"] {
        match recent.push(id.to_string()) {
            Ok(()) => println!("qo'shildi {id}, uzunlik {}", recent.len()),
            Err(rejected) => println!("joy yo'q, {rejected} rad etildi"),
        }
    }
    println!("{:?} birinchi = {:?}", &*recent, recent.first());
    recent[0].push_str("-A");
    println!("pop = {:?}, qoldi = {:?}", recent.pop(), &*recent);
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;
    use std::rc::Rc;

    struct Noisy(Rc<Cell<usize>>);

    impl Drop for Noisy {
        fn drop(&mut self) {
            self.0.set(self.0.get() + 1);
        }
    }

    #[test]
    fn push_pop_and_slice() {
        let mut v: InlineVec<u32, 2> = InlineVec::new();
        assert_eq!(v.push(1), Ok(()));
        assert_eq!(v.push(2), Ok(()));
        assert_eq!(v.push(3), Err(3));
        assert_eq!(&*v, &[1, 2]);
        assert_eq!(v.pop(), Some(2));
        assert_eq!(v.pop(), Some(1));
        assert_eq!(v.pop(), None);
    }

    #[test]
    fn drops_exactly_the_initialized_prefix() {
        let drops = Rc::new(Cell::new(0));
        {
            let mut v: InlineVec<Noisy, 4> = InlineVec::new();
            for _ in 0..3 {
                assert!(v.push(Noisy(drops.clone())).is_ok());
            }
            drop(v.pop());
            assert_eq!(drops.get(), 1);
        }
        assert_eq!(drops.get(), 3);
    }

    #[test]
    fn heap_values_do_not_leak() {
        let mut v: InlineVec<String, 3> = InlineVec::new();
        v.push("a".to_string()).unwrap();
        v.push("b".to_string()).unwrap();
        assert_eq!(v.pop().as_deref(), Some("b"));
    }

    struct Bomb {
        drops: Rc<Cell<usize>>,
        explode: bool,
    }

    impl Clone for Bomb {
        fn clone(&self) -> Self {
            assert!(!self.explode, "clone portladi");
            Bomb {
                drops: self.drops.clone(),
                explode: false,
            }
        }
    }

    impl Drop for Bomb {
        fn drop(&mut self) {
            self.drops.set(self.drops.get() + 1);
        }
    }

    #[test]
    fn clone_panic_does_not_double_drop() {
        let drops = Rc::new(Cell::new(0));
        let mut original: InlineVec<Bomb, 3> = InlineVec::new();
        for explode in [false, false, true] {
            let bomb = Bomb {
                drops: drops.clone(),
                explode,
            };
            assert!(original.push(bomb).is_ok());
        }
        let result = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| original.clone()));
        assert!(result.is_err());
        // Yarim qurilgan nusxadagi ikki element drop bo'lgan, original hali tirik.
        assert_eq!(drops.get(), 2);
        drop(original);
        assert_eq!(drops.get(), 5);
    }
}
```

```text
qo'shildi TRK-001, uzunlik 1
qo'shildi TRK-002, uzunlik 2
qo'shildi TRK-003, uzunlik 3
joy yo'q, TRK-004 rad etildi
["TRK-001", "TRK-002", "TRK-003"] birinchi = Some("TRK-001")
pop = Some("TRK-003"), qoldi = ["TRK-001-A", "TRK-002"]
```

Kod dizaynidagi qarorlar:

- `deref` va `deref_mut` slice qaytaradi: shu bitta nuqtada unsafe, qolgan hamma operatsiyalar (`iter`, `first`, indekslash, `len`) std'ning safe slice metodlari orqali ishlaydi. Bu "kichik unsafe yuza" tamoyili.
- `MaybeUninit<T>` `T` bilan bir xil size, alignment va ABI'ga ega deb kafolatlangan, shuning uchun `as_ptr().cast::<T>()` to'g'ri.
- `drop` da `ptr::drop_in_place(&raw mut **self)` slice (`[T]`) ni bir martada drop qiladi: u `buf[..len]` ni qamraydi. Drop tartibi slice tartibida.
- `push` `Err(value)` qaytaradi: sig'im to'lganda qiymat yo'qolmaydi, mijozga qaytariladi. Bu oddiy `panic!`dan yaxshiroq (31-dars), chunki xatoni mijoz hal qiladi.
- Testlardan `clone_panic_does_not_double_drop` panic safety'ni tekshiradi: uchinchi element klonlanishda panic beradi, yarim qurilgan nusxadagi ikki element drop bo'ladi (hisoblagich 2), original esa tirik qoladi va oxirida uchala elementi drop bo'ladi (jami 5).

Miri bu testlarni xatosiz o'tkazdi (`cargo +nightly miri test`):

```text
running 4 tests
test tests::clone_panic_does_not_double_drop ... ok
test tests::drops_exactly_the_initialized_prefix ... ok
test tests::heap_values_do_not_leak ... ok
test tests::push_pop_and_slice ... ok

test result: ok. 4 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.44s
```

Natija `-Zmiri-tree-borrows -Zmiri-strict-provenance -Zmiri-symbolic-alignment-check` bayroqlari bilan ham, `-Zmiri-many-seeds=0..4` bilan ham o'zgarmadi. Testlar tartibi Miri'da farq qilishi mumkin (u thread'larni boshqacha rejalashtiradi), natija esa bir xil.

## Qachon qo'llamaslik kerak

- **O'zingiz yozish o'rniga tayyor crate.** `arrayvec` va `smallvec` kabi crate'lar bu tuzilmani yillar davomida Miri va fuzzing bilan sinagan. Yangi unsafe tip yozish faqat ehtiyoj aniq va mavjud yechim mos kelmasa kerak.
- **Miri'ni yagona himoya sifatida.** Miri bajarilgan yo'llarni tekshiradi. Property-based test va fuzzing bilan kirishlar doirasini kengaytiring, `# Safety` va SAFETY izohlarini sharh (review) jarayonining majburiy qismi qiling.
- **FFI, tarmoq va sekin testlarni Miri'da ishlatish.** Ular ko'pincha qo'llanmaydi yoki juda sekin; unsafe mantiqni (invariantlar) FFI'dan ajratib, alohida Miri'da sinang.
- **Abstraksiyani juda erta umumlashtirish.** Birinchi versiyada faqat kerakli operatsiyalarni qiling (`push`, `pop`, slice). Har yangi metod invariantni buzish yo'li bo'ladi.
- **Unsafe'ni "yashirish" o'rniga yo'qotish mumkin bo'lsa.** `[Option<T>; N]` ham oddiy, unsafe'siz variant (kamroq samarali, lekin to'g'ri). Avval soddasini sinab, o'lchang (85-dars).

## Boshqa tillar bilan: C++ sanitizer'lari va Go

C va C++'da shunga o'xshash vosita: AddressSanitizer, UndefinedBehaviorSanitizer, ThreadSanitizer va Valgrind. Ular native kodni instrumentatsiya qiladi, shuning uchun tez, lekin faqat ma'lum sinfdagi xatolarni topadi (masalan, aliasing yoki yaroqsiz qiymat qoidalarini ko'p holda emas). Miri abstrakt mashinada ishlaydi, shuning uchun Rust semantikasiga aniq (aliasing, yaroqsiz qiymatlar, initsializatsiya) va sekinroq. Go'da ekvivalent `go test -race`: data race detektori, u goroutine'lar orasidagi poyga tekshiruvini beradi, lekin Go'da xotira buzilishi (unsafe'dan tashqari) bo'lmaydi. Rust'da compiler'ning o'zi data race'ni taqiqlaydi (50-dars), shuning uchun Miri asosan unsafe kodning "compiler bilmaydigan" xatolariga qaratilgan.

## Xulosa

- Xavfsiz abstraksiya uch qismdan iborat: yozilgan invariant, private maydonlar (modul ishonch chegarasi), har unsafe amal uchun shartnoma (SAFETY izohi va `# Safety`).
- Unsafe yuzani kichik tuting: `InlineVec` da yagona unsafe nuqtalar `deref`, `pop` va `drop`; qolgani std'ning safe slice metodlari.
- Panic safety: mijoz kodi (`clone`, `drop`) istalgan payt panic qilishi mumkin. Invariantni har qadamda saqlang (`write`, keyin `len += 1`), yarim qurilgan holat xavfsiz bo'lsin.
- Miri UB, leak, double drop va aliasing xatolarini aniq xabar va allocation tarixi bilan topadi. `cargo +nightly miri test` ni CI'ga qo'shing, `-Zmiri-many-seeds` bilan ko'proq ijro sinang.
- Miri o'tishi soundness isboti emas: u faqat bajarilgan yo'llar va bitta ijro uchun gapiradi. Aliasing modellari (Stacked va Tree Borrows) tajribaviy, kodni ikkalasida ham o'tadigan qiling.
- Imkon bo'lsa tayyor, sinalgan crate yoki unsafe'siz soddaroq yechimni afzal ko'ring.
