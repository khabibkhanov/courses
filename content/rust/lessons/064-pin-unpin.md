---
n: 64
slug: pin-unpin
title: "Pin va Unpin: self-referential future'lar"
summary: "Nega async fn future'i o'ziga ishora qilishi mumkin va bu ko'chirishni xavfli qiladi, Pin<P> va Unpin ko'chirishni qanday taqiqlaydi, Box::pin va pin! qachon kerak, select!da `&mut fut` va qo'lda yozilgan combinator'larda chiqadigan 'cannot be unpinned' xatolarini o'qish."
duration: 55
sources:
  - id: rust-std
    note: "std::pin moduli (Pin, pin! makrosi, Unpin va PhantomPinned) va std::marker::Unpin hujjatlari: pinning kafolati, Pin::new faqat Unpin uchun, Box<T> har doim Unpin"
  - id: async-book
    note: "Pinning (part-reference): TL;DR, move semantikasi, Unpin address-sensitive emasligini bildirishi, Pin ko'rsatkichlarga kirishni cheklash orqali ishlashi"
  - id: rust-ref
    note: "Async block va await expressions bo'limlari: async blok anonim future yaratadi (Unpin emas), lokal o'zgaruvchilar await orqali saqlanadi"
quiz:
  - q: "`Pin<&mut T>` aslida nimani kafolatlaydi?"
    options:
      - "`T` qiymati hech qachon stack'dan heap'ga yoki aksincha ko'chmaydi"
      - "`T` to'liq immutable bo'ladi: maydonlarini o'zgartirib bo'lmaydi"
      - "`T` yaratilgan thread'ida qoladi va boshqa thread'ga o'ta olmaydi"
      - "`T: !Unpin` bo'lsa, u drop bo'lguncha o'z manzilida qoladi"
    answer: 3
    explain: "Pin mutability emas, joylashuv haqida: pin qilingan qiymat drop bo'lgunga qadar xotirada o'sha manzilda turadi, shuning uchun o'ziga ishora saqlashi xavfsiz. U o'zgartirishga to'sqinlik qilmaydi (Pin<&mut T> orqali maydonlarni o'zgartirish mumkin) va thread'larga aloqasi yo'q."
  - q: "Quyidagilardan qaysi biri Unpin EMAS?"
    options:
      - "`String` va `Vec<u8>`"
      - "`async { ... }` blokidan hosil bo'lgan future"
      - "`Box<T>` istalgan T uchun, hatto T !Unpin bo'lsa ham"
      - "`&mut T` reference"
    answer: 1
    explain: "Unpin auto-trait: ko'pchilik tiplar Unpin (ularni ko'chirish zararsiz). Async blok va async fn'dan chiqqan future'lar !Unpin, chunki ular ichida o'ziga ishora saqlashi mumkin. Box<T> va &mut T esa ko'rsatkichlar: ular ko'chirilganda pointee joyida qoladi, shuning uchun har doim Unpin."
  - q: "Nega async fn'dan hosil bo'lgan future o'ziga ishora saqlashi (self-referential) mumkin?"
    options:
      - "Compiler har bir future'ni heap'ga joylab, unga o'zi ichida ishora qiladi"
      - "`.await` dan o'tgan qiymat va unga reference future ichida saqlanadi"
      - "Async fn lokal o'zgaruvchilarni static xotirada saqlab, ularga ishora qiladi"
      - "Future'lar lokal qiymatlarga doim raw pointer orqali murojaat qiladi"
    answer: 1
    explain: "`let buf = [..]; let r = &buf; fut.await; r.len()` kodida buf ham, r ham await'dan o'tadi, shuning uchun state machine ikkalasini saqlaydi va r buf'ga ishora qiladi: future o'z ichiga ishora qiladi. Future ko'chirilsa, r eski joyga qarab qoladi. Shu sababli poll `Pin<&mut Self>` oladi."
  - q: "`let mut ish = async { ... }; select! { v = &mut ish => ..., _ = sleep(..) => ... }` E0277 (`cannot be unpinned`) beradi. Eng to'g'ri tuzatish?"
    options:
      - "`let mut ish = Box::new(async {..})` qilib heap'ga olish"
      - "future ustiga `#[derive(Unpin)]` atributini qo'shish"
      - "`tokio::pin!` yoki `Box::pin` bilan pin qilish"
      - "future tipi uchun `unsafe impl Unpin` yozib qo'yish"
    answer: 2
    explain: "`&mut F` future bo'lishi uchun `F: Unpin` kerak. pin!/Box::pin future'ni joyida qimirlamaydigan qiladi va `Pin<&mut F>`/`Pin<Box<F>>` ning o'zi Unpin va Future. `Box::new` faqat `Box<F>` beradi, u Future emas (Box<F>: Future uchun F: Future + Unpin kerak). Unpin'ni derive qilib yoki unsafe bilan majburlab bo'lmaydi: bu soundness'ni buzadi."
  - q: "`Pin<Box<T>>` ni funksiyaga qiymat bilan uzatish (ko'chirish) xavfsizmi, T !Unpin bo'lsa ham?"
    options:
      - "Xavfsiz: faqat ko'rsatkich ko'chadi, T joyida qoladi"
      - "Xavfli: Box bilan birga T ham ko'chib, ichki ishoralar buziladi"
      - "Taqiqlangan: `Pin<Box<T>>` Copy emas, uni ko'chirib bo'lmaydi"
      - "Faqat `T: Unpin` bo'lganda compiler uzatishga ruxsat beradi"
    answer: 0
    explain: "Box ko'chirilganda faqat pointer (manzil) nusxalanadi, ichidagi T heap'dagi joyida turadi. Shuning uchun `Pin<Box<T>>` ni erkin uzatish mumkin: aynan shu sababdan Box::pin future'larni saqlash va uzatishning odatiy usuli. Ko'chirib bo'lmaydigan narsa T'ning o'zi (stack'da bo'lsa)."
  - q: "Nega `std::mem::swap(&mut *a, &mut *b)` `a: Pin<Box<T>>` (T !Unpin) uchun kompilyatsiya bo'lmaydi?"
    options:
      - "`swap` faqat Copy tiplar uchun, `T` esa Copy bo'lishi mumkin emas"
      - "`Box<T>` `!Unpin` bo'lsa Send emas, `swap` esa Send talab qiladi"
      - "`Pin<Box<T>>` `&mut T` bermaydi: `T: !Unpin` uchun DerefMut yozilmagan"
      - "`a` va `b` heap'da alohida joylashgani uchun almashtirib bo'lmaydi"
    answer: 2
    explain: "Ko'chirishning hamma safe usullari (swap, replace, take) `&mut T` talab qiladi. Pin<P> `&mut T`ga kirishni T: Unpin shartiga bog'laydi: !Unpin T uchun DerefMut yo'q, `Pin::get_mut` yo'q. Qolgan yo'l faqat `unsafe get_unchecked_mut`, uning shartini esa dasturchi o'z zimmasiga oladi (ko'chirmaslik)."
task:
  title: "Combinator'ga Unpin bo'lmagan future berish"
  prompt: |
    `SanabPoll<F>` ichki future'ni poll qilib, necha marta poll qilinganini sanaydigan combinator. U `Pin::new(&mut self.ichki)` ishlatgani uchun `F: Unpin` talab qiladi.

    **Bu topshiriqda starter kompilyatsiya bo'lmaydi:** `main`da `SanabPoll { ichki: ish(), .. }` async fn'dan chiqqan future'ni to'g'ridan-to'g'ri beradi, u esa `Unpin` emas (`cannot be unpinned`). `SanabPoll` ni o'zgartirmasdan, `main`ni tuzating: future'ni `Unpin` qiling. Natija: `7, 2 poll` va `assert_eq!` bilan tasdiqlansin.
  lang: rust
  starter: |
    use std::future::Future;
    use std::pin::Pin;
    use std::task::{Context, Poll};

    struct SanabPoll<F> {
        ichki: F,
        pollar: u32,
    }

    impl<F: Future + Unpin> Future for SanabPoll<F> {
        type Output = (F::Output, u32);

        fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
            self.pollar += 1;
            match Pin::new(&mut self.ichki).poll(cx) {
                Poll::Ready(qiymat) => Poll::Ready((qiymat, self.pollar)),
                Poll::Pending => Poll::Pending,
            }
        }
    }

    async fn ish() -> u32 {
        tokio::task::yield_now().await;
        7
    }

    #[tokio::main]
    async fn main() {
        let (natija, pollar) = SanabPoll {
            ichki: ish(),
            pollar: 0,
        }
        .await;
        println!("{natija}, {pollar} poll");
    }
  solution: |
    use std::future::Future;
    use std::pin::Pin;
    use std::task::{Context, Poll};

    struct SanabPoll<F> {
        ichki: F,
        pollar: u32,
    }

    impl<F: Future + Unpin> Future for SanabPoll<F> {
        type Output = (F::Output, u32);

        fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
            self.pollar += 1;
            match Pin::new(&mut self.ichki).poll(cx) {
                Poll::Ready(qiymat) => Poll::Ready((qiymat, self.pollar)),
                Poll::Pending => Poll::Pending,
            }
        }
    }

    async fn ish() -> u32 {
        tokio::task::yield_now().await;
        7
    }

    #[tokio::main]
    async fn main() {
        let (natija, pollar) = SanabPoll {
            ichki: Box::pin(ish()),
            pollar: 0,
        }
        .await;
        println!("{natija}, {pollar} poll");
        assert_eq!((natija, pollar), (7, 2));
    }
  solutionNotes: |
    - Xato matni: `{async fn body of ish()} cannot be unpinned`. `SanabPoll<F>: Future` uchun `F: Unpin` bound'i bajarilmaydi, chunki async fn'ning future'i o'ziga ishora saqlashi mumkin va shuning uchun !Unpin.
    - `Box::pin(ish())` future'ni heap'ga qo'yadi va `Pin<Box<F>>` beradi. Box ko'rsatkich, shuning uchun `Pin<Box<F>>` har doim Unpin va o'zi `Future` (F: Future). Narxi: bitta allocation.
    - Alternativa: `std::pin::pin!(ish())` stack'da pin qiladi (allocation yo'q) va `Pin<&mut F>` beradi. U ham Unpin va Future. Cheklov: pin qilingan qiymat shu scope'dan tashqariga chiqarib bo'lmaydi.
    - `SanabPoll`ni `F: Unpin` talabisiz yozish mumkin, lekin buning uchun maydonni pin projection bilan olish kerak: bu unsafe yoki `pin-project` kabi crate talab qiladi. Ilova kodida odatda tayyor `Box::pin` yetarli.
  checklist:
    - "Kod kompilyatsiya bo'ladi va `7, 2 poll` chiqaradi"
    - "Future `Box::pin(...)` yoki `pin!(...)` bilan Unpin qilingan"
    - "`SanabPoll` va `ish` o'zgartirilmagan"
    - "Nega `Pin<Box<F>>` Unpin ekani tushuntirilgan (Box ko'rsatkich)"
---

## Muammo

58-darsda `Future::poll` imzosi `self: Pin<&mut Self>` ekanini ko'rdik va "hozircha shunday qabul qiling" dedik. 62-darsda `select!` da `&mut fut` yozilganda `cannot be unpinned` xatosi chiqdi. 62-darsda `pin!` makrosi ham uchradi. Pin va Unpin async Rust'ning eng chalkash mavzusi hisoblanadi, lekin undan qochib bo'lmaydi: u yoki bu vaqt compiler xatosi buni so'raydi.

Bu darsning maqsadi Pin'ni sehr emas, oddiy qoida sifatida ko'rsatish: "ba'zi qiymatlar joyidan ko'chirilsa, buziladi, Pin shu ko'chirishni taqiqlaydi". Dastur kodida odatda faqat uch narsa kerak bo'ladi: `Box::pin(fut)`, `pin!(fut)` va `Unpin` bound'ini o'qish. Qolgan qismi (pin projection, unsafe) kutubxona mualliflari uchun. Biz ikkala darajani ham ko'ramiz, chunki sababini bilmasdan, xatoni tuzatish tasodifiy "bunday yozsa ishlaydi"ga aylanadi.

Node.js'da bunday muammo yo'q: GC obyektlari heap'da turadi va ko'chirilmaydi, JavaScript'da obyektni "ko'chirish" tushunchasi yo'q. Rust'da esa qiymat stack'da turishi va `let b = a;` yoki `mem::swap` bilan baytlari ko'chirilishi mumkin. Ko'p tiplar uchun bu zararsiz. Faqat o'ziga ishora saqlaydigan tiplar uchun xavfli.

## Asosiy g'oya

### O'ziga ishora: nima buziladi

Struct o'z maydoniga ishora (raw pointer) saqlaydi deylik. Quyidagi misolda `ishora` ishorani `nom` maydonining manziliga bog'laydi, `ishora_toggri` esa ishora hali ham o'sha manzilga qarayotganini tekshiradi (hech narsa deref qilinmaydi, shuning uchun UB yo'q).

```rust run
use std::ptr;

/// O'z maydoniga ishora saqlaydigan struct (self-referential).
struct OzIshora {
    nom: String,
    ishora: *const String,
}

impl OzIshora {
    fn new(nom: &str) -> OzIshora {
        OzIshora {
            nom: nom.to_string(),
            ishora: ptr::null(),
        }
    }

    /// Ishorani struct joylashgan joyga bog'laydi.
    fn bogla(&mut self) {
        self.ishora = &self.nom;
    }

    fn ishora_toggri(&self) -> bool {
        ptr::eq(self.ishora, &self.nom)
    }
}

fn main() {
    let mut a = OzIshora::new("AB-123");
    let mut b = OzIshora::new("CD-456");
    a.bogla();
    b.bogla();
    println!(
        "swap'dan oldin: a {}, b {}",
        a.ishora_toggri(),
        b.ishora_toggri()
    );

    // Safe kod struct'larni joyidan ko'chira oladi: ichidagi baytlar almashadi
    std::mem::swap(&mut a, &mut b);
    println!(
        "swap'dan keyin: a {}, b {}",
        a.ishora_toggri(),
        b.ishora_toggri()
    );
    println!("a.nom = {}, b.nom = {}", a.nom, b.nom);
}
```

```text
swap'dan oldin: a true, b true
swap'dan keyin: a false, b false
a.nom = CD-456, b.nom = AB-123
```

Hammasi safe Rust: `mem::swap` ikki struct'ning baytlarini almashtirdi. Almashtirishdan oldin har struct o'z `nom` maydoniga ishora qilardi. Keyin `a` `b`ning baytlarini oldi, shu jumladan `b`ning ishorasini, u esa `b` joylashgan manzildagi `nom`ga qaraydi. Ya'ni `a.ishora` endi `a`ning o'z maydoniga emas, boshqa struct'ning maydoniga ishora qiladi (`b` uchun ham xuddi shunday), shuning uchun ikkala `ishora_toggri` ham `false`. Agar bu ishorani deref qilsak, noto'g'ri struct'ning ma'lumotini o'qigan bo'lardik.

Muammoning ildizi: compiler faqat tashqaridan ichkariga reference'larni biladi (borrow checker `let r = &a; let b = a;` ni ushlaydi). Struct ichidagi o'ziga ishora uning ko'zi uchun ko'rinmaydi, shuning uchun u struct ko'chirilishini to'xtatmaydi. Async kitobi shuni shunday ifodalaydi: reference o'z ob'ektining ichida bo'lsa, kompilyator uni "ko'rmaydi".

### Async'da bu nega muhim

Quyidagi kod oddiy ko'rinadi va kompilyatsiya bo'ladi:

```rust run
use std::future::Future;
use std::pin::{Pin, pin};
use std::task::{Context, Poll, Waker};

struct YieldNow(bool);

impl Future for YieldNow {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.0 {
            Poll::Ready(())
        } else {
            self.0 = true;
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }
}

// Safe Rust'da shu ko'rinish: `ref_` lokal massivga ishora, lekin `.await` orqali yashaydi.
// Compiler uni self-referential state machine'ga aylantiradi.
async fn ish() -> usize {
    let massiv = [1u8, 2, 3, 4];
    let ref_ = &massiv;
    YieldNow(false).await;
    ref_.len() + usize::from(massiv[0])
}

fn main() {
    let mut cx = Context::from_waker(Waker::noop());
    let mut fut = pin!(ish());
    loop {
        match fut.as_mut().poll(&mut cx) {
            Poll::Ready(natija) => {
                println!("natija: {natija}");
                break;
            }
            Poll::Pending => println!("Pending: future hali ham o'z massiviga ishora qilyapti"),
        }
    }
}
```

```text
Pending: future hali ham o'z massiviga ishora qilyapti
natija: 5
```

`massiv` va unga olingan `ref_` ikkalasi ham `.await` orqali yashaydi. 58-darsda ko'rdik: bunday qiymatlar future'ning (state machine) maydoniga aylanadi. Ya'ni future ichida `massiv` ham, `ref_` ham bor va `ref_` o'sha future ichidagi `massiv`ga ishora qiladi: bu o'ziga ishora. Agar executor future'ni birinchi poll'dan keyin boshqa joyga ko'chirsa (`mem::swap`, `Vec` ichida qayta joylashtirish), `ref_` eski manzilda qolardi. Safe kodda async fn yozgan dasturchi hech qachon bu muammoni ko'rmasligi uchun, compiler va `Pin` birga ishlaydi: poll `self: Pin<&mut Self>` oladi, ya'ni future poll'ni boshlagandan keyin ko'chirilmasligi kafolatlanadi.

## Misol: Pin va Unpin

`Pin<Ptr>` (masalan `Pin<&mut T>`, `Pin<Box<T>>`) ko'rsatkichni o'raydi va pointee qiymati drop bo'lgunga qadar ko'chirilmasligini kafolatlaydi. Async kitobining ifodasi: Pin tilga o'rnatilgan mexanizm emas, u faqat `&mut T`ga kirishni cheklash orqali ishlaydi. Hamma ko'chirish usullari (`swap`, `replace`, `take`, tayinlash) `&mut T` talab qiladi. Agar `Pin<..>` orqali `&mut T` olib bo'lmasa, qiymatni ko'chirib bo'lmaydi.

`Unpin` esa "bu tip address-sensitive emas, uni ko'chirish zararsiz" degan marker auto-trait. Ko'pchilik tiplar Unpin (`u32`, `String`, `Vec`, `&mut T`, `Box<T>` istalgan T uchun). Faqat !Unpin maydoni bor tiplar yoki `PhantomPinned` ni o'z ichiga olganlar !Unpin. Async blok va async fn'dan chiqqan future'lar !Unpin.

| | T: Unpin | T: !Unpin |
|---|---|---|
| `Pin::new(&mut t)` | ruxsat (safe) | E0277 |
| `Pin<&mut T>` dan `&mut T` olish (`get_mut`, `DerefMut`) | ruxsat | yo'q (faqat `unsafe get_unchecked_mut`) |
| `Pin<&mut T>` ning ma'nosi | oddiy `&mut T` ga teng | qiymat o'z joyida qoladi |

Birinchi xatoni ko'ramiz: `PhantomPinned` maydoni bo'lgan struct'ni `Pin::new` bilan pin qilishga urinish.

```rust
use std::marker::PhantomPinned;
use std::pin::Pin;

struct OzIshora {
    nom: String,
    ishora: *const String,
    _pin: PhantomPinned,
}

fn main() {
    let mut a = OzIshora {
        nom: String::from("AB-123"),
        ishora: std::ptr::null(),
        _pin: PhantomPinned,
    };
    let pinned = Pin::new(&mut a);
    println!("{}", pinned.nom);
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: `PhantomPinned` cannot be unpinned
    --> src/main.rs:16:27
     |
  16 |     let pinned = Pin::new(&mut a);
     |                  -------- ^^^^^^ within `OzIshora`, the trait `Unpin` is not implemented for `PhantomPinned`
     |                  |
     |                  required by a bound introduced by this call
     |
     = note: consider using the `pin!` macro
             consider using `Box::pin` if you need to access the pinned value outside of the current scope
note: required because it appears within the type `OzIshora`
    --> src/main.rs:7:5
     |
   4 | struct OzIshora {
...
   7 |     _pin: PhantomPinned,
     |     ^^^^^^^^^^^^^^^^^^^ required by this field
note: required by a bound in `Pin::<Ptr>::new`
    --> /root/.rustup/toolchains/stable-x86_64-unknown-linux-gnu/lib/rustlib/src/rust/library/core/src/pin.rs:1159:25
     |
1159 | impl<Ptr: Deref<Target: Unpin>> Pin<Ptr> {
     |                         ^^^^^ required by this bound in `Pin::<Ptr>::new`
...
1181 |     pub const fn new(pointer: Ptr) -> Pin<Ptr> {
     |

For more information about this error, try `rustc --explain E0277`.
```

Xabarning o'zi yechimni aytadi: `pin!` yoki `Box::pin` (note qatori). `Pin::new` safe, shuning uchun faqat `Unpin` bo'lgan qiymat uchun ruxsat: bu qiymatni keyinchalik ko'chirish mumkin, pin esa hech narsa chekmaydi. !Unpin qiymatni pin qilish uchun uni ko'chirib bo'lmaydigan joyda yaratish kerak: heap (`Box::pin`) yoki stack'dagi shu scope'da qulflanadigan joy (`pin!`).

Ikkinchi xato: pin qilingan !Unpin qiymatni ko'chirishga urinish.

```rust
use std::marker::PhantomPinned;
use std::pin::Pin;

struct OzIshora {
    nom: String,
    _pin: PhantomPinned,
}

fn yarat(nom: &str) -> Pin<Box<OzIshora>> {
    Box::pin(OzIshora {
        nom: nom.to_string(),
        _pin: PhantomPinned,
    })
}

fn main() {
    let mut a = yarat("AB-123");
    let mut b = yarat("CD-456");
    std::mem::swap(&mut *a, &mut *b);
}
```

Bu kod ham kompilyatsiya bo'lmaydi (`mut` haqidagi ogohlantirishlarni olib tashladik, faqat birinchi xatoni ko'rsatamiz):

```text
error[E0596]: cannot borrow data in dereference of `Pin<Box<OzIshora>>` as mutable
  --> src/main.rs:19:20
   |
19 |     std::mem::swap(&mut *a, &mut *b);
   |                    ^^^^^^^ cannot borrow as mutable
   |
   = help: trait `DerefMut` is required to modify through a dereference, but it is not implemented for `Pin<Box<OzIshora>>`

For more information about this error, try `rustc --explain E0596`.
```

`&mut *a` uchun `Pin<Box<OzIshora>>` `DerefMut`ni implement qilmaydi, chunki `OzIshora: !Unpin`. Pin shu tarzda `swap` kabi funksiyalarni yopib qo'yadi: ularga kerakli `&mut T` yo'q.

## Chuqurroq: pin qilingan o'ziga ishora

Agar aynan o'ziga ishora saqlaydigan struct kerak bo'lsa, pin qilinganidan keyin ishorani o'rnatish kerak. Quyidagi kodda kursda birinchi marta `unsafe` blok bor: `get_unchecked_mut` `&mut` beradi, lekin biz faqat `ishora` maydoniga yozamiz va struct'ni ko'chirmaymiz. 68-darsda `unsafe`ni batafsil o'rganamiz; hozircha `// SAFETY:` izohlariga e'tibor bering.

```rust run
use std::marker::PhantomPinned;
use std::pin::Pin;
use std::ptr;

struct OzIshora {
    nom: String,
    ishora: *const String,
    _pin: PhantomPinned,
}

impl OzIshora {
    fn new(nom: &str) -> Pin<Box<OzIshora>> {
        let mut quti = Box::pin(OzIshora {
            nom: nom.to_string(),
            ishora: ptr::null(),
            _pin: PhantomPinned,
        });
        let nom_ishora: *const String = &quti.nom;
        // SAFETY: faqat `ishora` maydoniga yozamiz, struct'ni joyidan ko'chirmaymiz.
        unsafe {
            quti.as_mut().get_unchecked_mut().ishora = nom_ishora;
        }
        quti
    }

    fn ishora_orqali(self: Pin<&Self>) -> &str {
        // SAFETY: `ishora` heap'dagi `nom`ga bog'langan. Struct pin qilingan,
        // shuning uchun u drop bo'lguncha ko'chmaydi va ishora yaroqli qoladi.
        unsafe { &*self.ishora }
    }
}

fn main() {
    let a = OzIshora::new("AB-123");
    let b = OzIshora::new("CD-456");

    // Pin<Box<T>> ni ko'chirish mumkin: Box ichidagi qiymat joyida qoladi
    let (b, a) = (b, a);
    println!("a ishora orqali: {}", a.as_ref().ishora_orqali());
    println!("b ishora orqali: {}", b.as_ref().ishora_orqali());
    println!("ishora hali ham to'g'ri: {}", ptr::eq(a.ishora, &a.nom));
}
```

```text
a ishora orqali: AB-123
b ishora orqali: CD-456
ishora hali ham to'g'ri: true
```

Mana nima bo'lyapti. `Box::pin` struct'ni heap'da yaratib, `Pin<Box<OzIshora>>` beradi. `ishora`ni o'rnatish uchun `&mut` kerak, uni `get_unchecked_mut` beradi va u unsafe, chunki Pin shartini dasturchi saqlashi kerak. Keyin `a` va `b`ni tuple orqali "ko'chiramiz" (`let (b, a) = (b, a)`): Box faqat ko'rsatkichni ko'chiradi, struct heap'da joyida qoladi, shuning uchun `ishora` hali ham to'g'ri (`true`) va uni deref qilish xavfsiz. Bu `Pin<Box<T>>` ni erkin uzatish mumkinligi sababi, va future'larni saqlashning odatiy usuli.

### Qo'lda future yozganda: Unpin bound

58-darsni eslang: `Future for X` yozganda ichki future'ni poll qilish uchun uni pin qilingan ko'rinishda berish kerak. Agar ichki future `Unpin` bo'lsa, oddiy `Pin::new(&mut self.ichki)` yetadi. Quyidagi combinator ichki future'ning poll sonini sanaydi.

```rust run
use std::future::Future;
use std::pin::{Pin, pin};
use std::task::{Context, Poll};

fn unpin_talab<T: Unpin>(_qiymat: &T) {}

struct YieldNow(bool);

impl Future for YieldNow {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.0 {
            Poll::Ready(())
        } else {
            self.0 = true;
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }
}

/// Ichki future'ning poll sonini sanaydi. `F: Unpin` kerak, chunki `Pin::new` ishlatiladi.
struct SanabPoll<F> {
    ichki: F,
    pollar: u32,
}

impl<F: Future + Unpin> Future for SanabPoll<F> {
    type Output = (F::Output, u32);

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
        self.pollar += 1;
        match Pin::new(&mut self.ichki).poll(cx) {
            Poll::Ready(qiymat) => Poll::Ready((qiymat, self.pollar)),
            Poll::Pending => Poll::Pending,
        }
    }
}

async fn ish() -> &'static str {
    YieldNow(false).await;
    YieldNow(false).await;
    "tayyor"
}

#[tokio::main]
async fn main() {
    // Oddiy tiplar Unpin; Box::pin(future) ham Unpin: Box ichidagi qiymat joyida qoladi
    unpin_talab(&5u32);
    unpin_talab(&String::new());
    unpin_talab(&Box::pin(ish()));
    println!("u32, String va Pin<Box<future>> Unpin");

    let (natija, pollar) = SanabPoll {
        ichki: Box::pin(ish()),
        pollar: 0,
    }
    .await;
    println!("Box::pin bilan: {natija}, {pollar} poll");

    // pin! stack'da pin qiladi: Pin<&mut F> ham Unpin va Future
    let (natija, pollar) = SanabPoll {
        ichki: pin!(ish()),
        pollar: 0,
    }
    .await;
    println!("pin! bilan: {natija}, {pollar} poll");
}
```

```text
u32, String va Pin<Box<future>> Unpin
Box::pin bilan: tayyor, 3 poll
pin! bilan: tayyor, 3 poll
```

Bu dasturda uchta narsa. Birinchisi, `unpin_talab` yordamchi funksiyasi compile vaqtida `Unpin` borligini tekshiradi: `u32`, `String` va `Pin<Box<future>>` o'tdi. Ikkinchisi, `Box::pin(ish())` future'ni heap'da pin qilib, `Unpin` ko'rinishga keltirdi: shuning uchun `SanabPoll<Pin<Box<..>>>` `F: Unpin` shartini qanoatlantiradi. Uchinchisi, `pin!(ish())` ham ishladi: u stack'da pin qilib, `Pin<&mut F>` beradi, u ham Unpin va Future. Ikkala holatda ikkita `YieldNow` Pending bergani uchun 3 poll.

Agar async fn'ning future'ini pin qilmasdan bersak:

```rust
use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll};

struct SanabPoll<F> {
    ichki: F,
    pollar: u32,
}

impl<F: Future + Unpin> Future for SanabPoll<F> {
    type Output = (F::Output, u32);

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
        self.pollar += 1;
        match Pin::new(&mut self.ichki).poll(cx) {
            Poll::Ready(qiymat) => Poll::Ready((qiymat, self.pollar)),
            Poll::Pending => Poll::Pending,
        }
    }
}

async fn ish() -> u32 {
    tokio::task::yield_now().await;
    7
}

#[tokio::main]
async fn main() {
    let (natija, pollar) = SanabPoll {
        ichki: ish(),
        pollar: 0,
    }
    .await;
    println!("{natija}, {pollar} poll");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0277]: `{async fn body of ish()}` cannot be unpinned
  --> src/main.rs:33:6
   |
22 | async fn ish() -> u32 {
   |                   --- within this `impl Future<Output = u32>`
...
33 |     .await;
   |      ^^^^^ within `impl Future<Output = u32>`, the trait `Unpin` is not implemented for `{async fn body of ish()}`
   |
   = note: consider using the `pin!` macro
           consider using `Box::pin` if you need to access the pinned value outside of the current scope
note: required because it appears within the type `impl Future<Output = u32>`
  --> src/main.rs:22:19
   |
22 | async fn ish() -> u32 {
   |                   ^^^
note: required for `SanabPoll<impl Future<Output = u32>>` to implement `Future`
  --> src/main.rs:10:25
   |
10 | impl<F: Future + Unpin> Future for SanabPoll<F> {
   |                  -----  ^^^^^^     ^^^^^^^^^^^^
   |                  |
   |                  unsatisfied trait bound introduced here
   = note: required for `SanabPoll<impl Future<Output = u32>>` to implement `IntoFuture`
help: remove the `.await`
   |
33 -     .await;
33 +     ;
   |

For more information about this error, try `rustc --explain E0277`.
```

Xato `{async fn body of ish()} cannot be unpinned` va `SanabPoll<..>: Future` uchun `F: Unpin` shartini ko'rsatadi. `help` qatori `.await`ni olib tashlashni taklif qiladi: bu xato taklifi, yechim emas. To'g'ri yechim pin (`note`dagi `Box::pin` yoki `pin!`). Xuddi shu xato `select!`da `&mut fut` yozganda ham chiqadi (62-dars): u yerda ham `&mut F: Future` uchun `F: Unpin` kerak.

Eng umumiy holat (`F` Unpin bo'lmasa ham ishlaydigan combinator) pin projection talab qiladi: `Pin<&mut SanabPoll<F>>` dan `Pin<&mut F>` olish. Bu `unsafe` yoki `pin-project` kabi crate bilan yoziladi. Tayyor `futures` va `tokio` combinator'lari buni ichkarida bajaradi, ilova kodida kerak emas.

### Type erasure: Pin<Box<dyn Future>>

Turli future'larni bitta tur ostida saqlash (masalan, vektor yoki trait object'da) uchun ularni `Pin<Box<dyn Future<Output = T> + Send>>` ko'rinishiga keltiriladi (45, 29-darslar: Box va trait object). `Box::pin(fut)` buni qiladi. `futures` crate'ida bunga `BoxFuture` nomi berilgan. 65-darsda trait'lardagi async fn va dyn bilan bog'liq bu qiyinchiliklarni ko'ramiz.

## Qachon qo'llamaslik kerak

- **Qo'lda self-referential struct yozish.** Pin va unsafe bilan ishlash xato qilish oson soha. Hatto `Pin<Box<T>>`dagi o'ziga ishora `unsafe`ni talab qiladi. Ilova kodida async fn va tayyor combinator'lar yetarli; kerak bo'lsa `pin-project` kabi tekshirilgan kutubxona.
- **Hamma narsani `Box::pin` bilan o'rash.** Heap allocation har future uchun. Stack'da pin qilish (`pin!`) bepul, `select!` va tsikl ichidagi `&mut fut` uchun shu yetarli.
- **`Unpin` ni qo'lda implement qilish.** `unsafe impl Unpin` yozish soundness'ni buzishi mumkin: faqat tipning haqiqatan address-sensitive emasligiga ishonchingiz komil bo'lsa.
- **Pin'ni "immutability" deb o'ylash.** Pin qiymatni o'zgartirishni taqiqlamaydi, u faqat qiymatning xotiradagi joyini o'zgartirishni taqiqlaydi.

## Boshqa tillar bilan: C++ va Go

C++'da o'ziga ishora saqlaydigan tiplar (masalan, SSO bilan `std::string`, ichki pointerli obyektlar) uchun copy/move konstruktorlarini qo'lda yozish kerak: aks holda ko'chirishdan keyin ishora eski manzilga qarab qoladi. Bu dasturchi xotirasiga bog'liq va kompilyator tekshirmaydi. Rust'da "ko'chirish" bayt nusxasi, qo'lda move konstruktor yo'q, shuning uchun o'ziga ishora saqlaydigan tiplar uchun Pin kerak. Shu bilan Rust async'ni heap allocation'siz yoza oladi (state machine stack'da yashashi mumkin), Go va Node.js esa har goroutine/Promise ni heap'ga qo'yadi va ko'chirish muammosini GC bilan chetlab o'tadi.

## Xulosa

- O'ziga ishora saqlaydigan qiymatni ko'chirish ishorani buzadi. Async fn'dagi lokal o'zgaruvchi va unga reference `.await` orqali yashasa, future shunday qiymatga aylanadi.
- `Pin<P>` pointee drop bo'lgunga qadar joyida qolishini kafolatlaydi. U `&mut T`ga kirishni cheklash orqali ishlaydi: T: Unpin bo'lmasa, `Pin` orqali `&mut T` olib bo'lmaydi va `swap`/`replace` ishlamaydi.
- `Unpin` auto-trait: ko'p tiplar Unpin; `PhantomPinned` va async blok/fn future'lari !Unpin. `Box<T>` va `&mut T` har doim Unpin.
- `Box::pin(fut)` heap'da, `pin!(fut)` stack'da pin qiladi; ikkalasi `Unpin` va `Future` qaytaradi. `&mut fut` ishlatish yoki `F: Unpin` bound'li combinator'ga berish uchun shu kerak.
- `cannot be unpinned` (E0277) xatosida yechim: `Box::pin` yoki `pin!`. `Pin::new` faqat Unpin uchun, `get_unchecked_mut` esa unsafe: shartni dasturchi saqlaydi.
- Ilova kodida pin qilishning odatiy joylari: `select!` da `&mut fut`, tsikl ichida kutilayotgan future va type-erased `Pin<Box<dyn Future>>`.
