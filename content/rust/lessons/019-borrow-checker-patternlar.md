---
n: 19
slug: borrow-checker-patternlar
title: "Borrow checker bilan ishlash: index, split_at_mut, mem::take"
summary: "Borrow checker bilan kurashmasdan ishlash patternlari: reference o'rniga indeks, ikki elementni bir vaqtda o'zgartirish (split_at_mut, get_disjoint_mut, swap), struct maydonlarini alohida qarz olish, &mut self ichidan qiymat olish (E0507: mem::take, mem::replace, Option::take) va 'yig'ib, keyin o'zgartir' usuli."
duration: 50
sources:
  - id: rust-std
    note: "std::mem (take, replace, swap), slice::split_at_mut, slice::get_disjoint_mut (Rust 1.86 dan barqaror, release notes), slice::swap, Option::take, Vec::retain va drain"
  - id: rust-book
    note: "Ch. 4.2 References and Borrowing va Ch. 8.1 Vectors: element reference'i bilan push to'qnashuvi; Ch. 13/15 dan mem::replace tushunchasi uchun umumiy fon"
  - id: rust-nomicon
    note: "Splitting Borrows bo'limi: bir struct yoki massivning bir-biriga tegmaydigan qismlarini bir vaqtda mutable qarz olish g'oyasi"
quiz:
  - q: |
      Nega bu kod kompilyatsiya bo'lmaydi va qanday tuzatiladi?

      ```rust
      let mut v = vec![1, 2, 3];
      let a = &mut v[0];
      let b = &mut v[1];
      std::mem::swap(a, b);
      ```
    options:
      - "`swap` faqat massiv elementlariga ishlaydi, Vec uchun `v.reverse()` yoki vaqtinchalik o'zgaruvchi kerak"
      - "E0499: ikkala `&mut` butun Vec'dan borrow; `v.swap(0, 1)` yoki `split_at_mut` ishlating"
      - "E0382: `v[0]` qiymati `a`ga ko'chirilgan; `let a = v[0].clone();` deb yozib, keyin `swap` qilish kerak"
      - "E0502: `v` avval shared qarz olingan; `a` va `b`ni `&v[0]` va `&v[1]` qilib o'zgartirish kerak"
    answer: 1
    explain: "Compiler indekslarni kuzatmaydi: `v[i]` Vec'ni (IndexMut orqali) mutable qarz oladi. Xavfsiz yo'llar standart kutubxonada tayyor: `v.swap(i, j)`, `v.split_at_mut(k)` (ikki alohida slice), `v.get_disjoint_mut([i, j])` (Rust 1.86 dan; indekslar mos kelsa xato qaytaradi)."
  - q: |
      Quyidagi metod nega E0507 beradi?

      ```rust
      fn bosh_qil(&mut self) -> Vec<String> {
          self.nomlar
      }
      ```
    options:
      - "`self.nomlar` private maydon, uni metoddan qaytarish uchun `pub` qilish kerak"
      - "Vec'ni funksiyadan qiymat sifatida qaytarib bo'lmaydi, faqat slice qaytariladi"
      - "Metod `mut self` bo'lmagani uchun maydon o'qilmaydi, `&mut self` faqat yozadi"
      - "`&mut self` orqali maydonni ko'chirib bo'lmaydi: `std::mem::take` kerak"
    answer: 3
    explain: "Reference orqali egalikni olib bo'lmaydi (E0507): ega boshqa joyda, va u yo'q bo'lgan maydonni drop qilardi. `mem::take` maydonga Default qiymat (bo'sh Vec) qo'yib, eski qiymatni egalik bilan qaytaradi; `mem::replace(&mut x, yangi)` esa istalgan yangisini qo'yadi."
  - q: "`for x in self.tarix() { self.qosh(*x); }` (tarix `&self -> &Vec<f64>`, qosh `&mut self`) nega E0502 beradi, `for x in &self.tarix { self.jami += x; }` esa ishlaydi?"
    options:
      - "`self.jami` `Copy` tipli bo'lgani uchun ikkinchi siklda borrow qoidalari qo'llanmaydi"
      - "`*x` elementni Vec'dan ko'chiradi, `self.jami += x` esa hech narsani ko'chirmaydi"
      - "Metod butun `self`ni qarz oladi, maydonga murojaat esa har maydonni alohida oladi"
      - "`for` metod qaytargan reference ustida doim `&mut` borrow oladi, maydonda esa shared"
    answer: 2
    explain: "Funksiya ichida compiler struct maydonlarini alohida borrow sifatida ko'radi (disjoint fields). Lekin getter metod `&self` butun struct'ni qarz oladi. Yechim: maydonlarga to'g'ridan-to'g'ri murojaat, yoki mantiqni maydonlar bo'yicha bo'lingan funksiya/alohida struct'larga ajratish."
  - q: "`let mut s = Xabar { matn: Some(String::from(\"a\")) }; let olingan = s.matn.take();` dan keyin `s.matn` nima?"
    options:
      - "`Some(\"a\")`: `take` ichidagi `String`ni klonlab beradi"
      - "Unga murojaat xato: `matn` ko'chirilgan (E0382)"
      - "`None`: `take` qiymatni olib, `None` qoldiradi"
      - "`Some(\"\")`: ichida bo'sh `String` qoldiriladi"
    answer: 2
    explain: "`Option::take(&mut self)` `mem::replace(self, None)` ning qisqa shakli: qiymatni egalik bilan qaytaradi va joyiga `None` qo'yadi. `&mut` orqali qiymatni 'olish'ning eng keng tarqalgan usuli."
  - q: "Vec elementiga reference o'rniga uning indeksini saqlashning asosiy kamchiligi nima?"
    options:
      - "Indeks bilan element olish reference'ga qaraganda har doim ancha sekin ishlaydi"
      - "Indeks `Copy` emas, shuning uchun uni bir necha joyda saqlab qo'yib bo'lmaydi"
      - "Vec o'zgarganda indeks eskirishi mumkin, borrow checker esa buni tekshirmaydi"
      - "Indeks orqali elementni faqat o'qish mumkin, uni o'zgartirib bo'lmaydi"
    answer: 2
    explain: "Indeks (`usize`) hech narsadan qarz olmaydi, shuning uchun borrow checker xalaqit bermaydi, lekin 'eskirgan indeks' xatosini ham tutmaydi: `remove(0)` dan keyin eski indeks boshqa elementni ko'rsatadi. Barqaror identifikator kerak bo'lsa, `id` maydoni yoki maxsus 'slot' kolleksiyalari ishlatiladi."
  - q: "`let mut v = vec![1, 2, 3, 4]; let (chap, ong) = v.split_at_mut(2); chap[0] = ong[0];` ishlaydimi?"
    options:
      - "Ha: ikki slice kesishmaydi, shuning uchun xavfsiz"
      - "Yo'q: `v` dan bir vaqtda ikkita `&mut` olib bo'lmaydi"
      - "Yo'q: `ong` band ekan, `chap[0]` faqat o'qish uchun"
      - "Faqat chaqiruv va tayinlash `unsafe` blokda bo'lsa"
    answer: 0
    explain: "`split_at_mut` bitta `&mut [T]` ni ikki kesishmaydigan qismga bo'ladi: ichkarida unsafe kod bor, lekin tashqi API xavfsiz va tekshirilgan. Shu sababli 'ikki mutable reference bir vaqtda' qoidasi buzilmaydi: ular boshqa-boshqa xotira bo'laklari."
task:
  title: "E0499 va E0507 ni mem::take va swap bilan tuzatish"
  prompt: |
    Starter kod KOMPILYATSIYA BO'LMAYDI: ikkita xato bor. (1) `main`da ikkita elementga bir vaqtda `&mut` olinmoqda (E0499). (2) `oqizish` metodi `&mut self` orqali maydonni ko'chirmoqchi (E0507).

    Vazifa: birinchi va oxirgi o'qishni almashtirishni `Vec::swap` bilan, `oqizish` metodini `std::mem::take` bilan yozing: metod yig'ilgan o'qishlarni qaytarsin va `Bufer`ni bo'sh holatda qoldirsin (`joriy` bo'sh, `soni` nol). `.clone()` ishlatmang. Kutilgan chiqish: `[41.25, 38.0, 40.5] 0 0`.
  lang: rust
  starter: |
    struct Bufer {
        joriy: Vec<f64>,
        soni: u32,
    }

    impl Bufer {
        fn yig(&mut self, x: f64) {
            self.joriy.push(x);
            self.soni += 1;
        }

        fn oqizish(&mut self) -> Vec<f64> {
            self.soni = 0;
            self.joriy
        }
    }

    fn main() {
        let mut b = Bufer {
            joriy: Vec::new(),
            soni: 0,
        };
        b.yig(40.5);
        b.yig(38.0);
        b.yig(41.25);

        let birinchi = &mut b.joriy[0];
        let oxirgi = &mut b.joriy[2];
        std::mem::swap(birinchi, oxirgi);

        let paket = b.oqizish();
        println!("{paket:?} {} {}", b.joriy.len(), b.soni);
    }
  solution: |
    struct Bufer {
        joriy: Vec<f64>,
        soni: u32,
    }

    impl Bufer {
        fn yig(&mut self, x: f64) {
            self.joriy.push(x);
            self.soni += 1;
        }

        fn oqizish(&mut self) -> Vec<f64> {
            self.soni = 0;
            std::mem::take(&mut self.joriy)
        }
    }

    fn main() {
        let mut b = Bufer {
            joriy: Vec::new(),
            soni: 0,
        };
        b.yig(40.5);
        b.yig(38.0);
        b.yig(41.25);

        let oxirgi = b.joriy.len() - 1;
        b.joriy.swap(0, oxirgi);

        let paket = b.oqizish();
        println!("{paket:?} {} {}", b.joriy.len(), b.soni);
        assert_eq!(paket, vec![41.25, 38.0, 40.5]);
    }
  solutionNotes: |
    - `b.joriy[0]` va `b.joriy[2]` ikkalasi `IndexMut` orqali butun Vec'ni mutable qarz oladi, shuning uchun ikkinchisi E0499. `Vec::swap(i, j)` (slice metodi) ichida unsafe emas, balki to'g'ri tekshirilgan implementatsiya bor: tashqaridan bitta `&mut` yetadi.
    - `std::mem::take(&mut self.joriy)` maydonga `Vec::default()` (bo'sh Vec) qo'yib, eski Vec'ni egalik bilan qaytaradi. Struct hech qachon "yarim bo'sh" bo'lmaydi, shuning uchun E0507 yo'q.
    - Muqobil: `std::mem::replace(&mut self.joriy, Vec::new())` ekvivalent, lekin `take` qisqaroq.
    - `self.soni = 0` va `take` ikkalasi ham `&mut self` orqali ketma-ket maydon operatsiyalari: maydonlar alohida qarz olinadi.
  checklist:
    - "Almashtirish `Vec::swap` (yoki `split_at_mut`) bilan, ikki `&mut` bir vaqtda emas"
    - "`oqizish` `mem::take(&mut self.joriy)` ishlatadi"
    - "Oqizishdan keyin `joriy` bo'sh, `soni` nol"
    - "`.clone()` ishlatilmagan, chiqish `[41.25, 38.0, 40.5] 0 0`"
---

## Muammo

12-13-darslarda qoidalarni o'rgandingiz, 14-18-darslarda ularni String, Vec va lifetime'lar bilan sinadingiz. Haqiqiy kodda esa shunday vaziyatlar uchraydi, ularda hech narsa "noto'g'ri" emas, lekin compiler baribir rad etadi:

- Vec'ning ikki elementini almashtirmoqchisiz: `&mut v[0]` va `&mut v[1]` bir vaqtda kerak.
- Struct metodida bir maydondan o'qib, boshqasiga yozmoqchisiz, lekin o'qish getter orqali.
- `&mut self` metodida maydon qiymatini egalik bilan olib, joyiga yangisini qo'ymoqchisiz.
- Kolleksiyani aylanib chiqayotib, uni o'zgartirmoqchisiz.

Har birida compiler xavfsizlik qoidasini buzayotgan joyni ko'radi, garchi sizning niyatingiz xavfsiz bo'lsa ham. Yechim "Rust'ni aldash" emas, kodni compiler tushuna oladigan shaklga keltirish. Bu dars shu uchun yaxshi tanilgan patternlarni beradi. Ularning har biri 12-18-darslardagi qoidalarga bog'liq: yangi xavfsizlik qoidasi yo'q, faqat "qaysi ifoda qanday qarz oladi" tushunchasini ishlatish.

## Asosiy g'oya

Hamma patternlar bitta g'oyaga qaytadi: compiler **ifoda tipi** bo'yicha qarz oladi, siz esa niyatingizni **aniqroq** ifodalaysiz: qaysi qism, qancha vaqt, kimga egalik.

### 1. Reference o'rniga indeks

Vec elementiga reference ushlab turib Vec'ga yozib bo'lmaydi (15-dars). Indeks (`usize`) esa hech narsadan qarz olmaydi: uni saqlab, kerak bo'lganda `v[i]` qilib qayta murojaat qilasiz.

```rust run
struct Mashina {
    raqam: String,
    yoqilgi: f64,
}

fn eng_kam_yoqilgi(park: &[Mashina]) -> Option<usize> {
    let mut eng: Option<usize> = None;
    for (i, m) in park.iter().enumerate() {
        let kam = match eng {
            Some(j) => m.yoqilgi < park[j].yoqilgi,
            None => true,
        };
        if kam {
            eng = Some(i);
        }
    }
    eng
}

fn main() {
    let mut park = vec![
        Mashina {
            raqam: String::from("01A123BC"),
            yoqilgi: 40.0,
        },
        Mashina {
            raqam: String::from("01B777CD"),
            yoqilgi: 12.5,
        },
    ];

    if let Some(i) = eng_kam_yoqilgi(&park) {
        park[i].yoqilgi += 20.0;
        println!("{} to'ldirildi: {}", park[i].raqam, park[i].yoqilgi);
    }
}
```

```text
01B777CD to'ldirildi: 32.5
```

`eng_kam_yoqilgi` `&[Mashina]` ni qarz olib, **indeks** qaytaradi. Funksiya tugagach borrow ham tugagan, shuning uchun `main` Vec'ni o'zgartirishi (`park[i].yoqilgi += ...`) mumkin. Agar funksiya `&Mashina` qaytarganida, uni ushlab turib `park`ga yozib bo'lmasdi. `enumerate()` (42-dars) `(indeks, element)` juftligini beradi. Narx: indeks eskirishi mumkin. `park.remove(0)` dan keyin `i` boshqa mashinaga ishora qiladi, buni borrow checker tutmaydi. Shu sababli uzoq saqlanadigan havola uchun indeks emas, `id` maydoni (masalan, `u32` identifikator) yaxshiroq.

### 2. Bir buferning ikki qismini bir vaqtda o'zgartirish

12-13-darslarda `&mut v[0]` va `&mut v[1]` bir vaqtda mumkin emasligini ko'rdingiz:

```rust
fn main() {
    let mut yoqilgi = vec![40.0, 38.0, 41.0];
    let a = &mut yoqilgi[0];
    let b = &mut yoqilgi[1];
    std::mem::swap(a, b);
    println!("{yoqilgi:?}");
}
```

```text
error[E0499]: cannot borrow `yoqilgi` as mutable more than once at a time
 --> src/main.rs:4:18
  |
3 |     let a = &mut yoqilgi[0];
  |                  ------- first mutable borrow occurs here
4 |     let b = &mut yoqilgi[1];
  |                  ^^^^^^^ second mutable borrow occurs here
5 |     std::mem::swap(a, b);
  |                    - first borrow later used here
  |
  = help: use `.split_at_mut(position)` to obtain two mutable non-overlapping sub-slices
```

Bu kod kompilyatsiya bo'lmaydi: E0499. Xabar `help` bilan aynan yechimni aytadi: `use `.split_at_mut(position)` to obtain two mutable non-overlapping sub-slices`. Compiler `v[0]` va `v[1]` farqli elementlar ekanini bilmaydi: `v[i]` `IndexMut` chaqiruvi, u butun Vec'ni qarz oladi. Standart kutubxonada kesishmaydigan qismlarni xavfsiz berish uchun tayyor vositalar bor:

```rust run
fn main() {
    let mut v = vec![40.0, 38.0, 41.0, 39.0];

    let (chap, ong) = v.split_at_mut(2);
    std::mem::swap(&mut chap[0], &mut ong[1]);
    println!("split_at_mut: {v:?}");

    if let Ok([a, b]) = v.get_disjoint_mut([0, 3]) {
        std::mem::swap(a, b);
    }
    println!("get_disjoint_mut: {v:?}");

    v.swap(1, 2);
    println!("swap: {v:?}");

    println!("kesishadigan: {}", v.get_disjoint_mut([1, 1]).is_err());
}
```

```text
split_at_mut: [39.0, 38.0, 41.0, 40.0]
get_disjoint_mut: [40.0, 38.0, 41.0, 39.0]
swap: [40.0, 41.0, 38.0, 39.0]
kesishadigan: true
```

```mermaid
flowchart LR
    subgraph V["v: Vec (bitta bufer)"]
        direction LR
        E0["40.0"] --- E1["38.0"] --- E2["41.0"] --- E3["39.0"]
    end
    C["chap: &mut [f64] (0..2)"] --> E0
    C --> E1
    O["ong: &mut [f64] (2..4)"] --> E2
    O --> E3
```

- `split_at_mut(k)` bitta `&mut [T]` ni `[..k]` va `[k..]` qismlarga bo'ladi. Ikkalasi bir vaqtda mavjud, chunki ular boshqa-boshqa xotira. Ichkarida unsafe kod bor, lekin tashqi API xavfsiz (68-70-darslarda xavfsiz abstraksiyalar).
- `get_disjoint_mut([i, j])` Rust 1.86 dan barqaror (release notes). Indekslar bo'yicha bir nechta `&mut` qaytaradi va indekslar bir-biriga to'g'ri kelsa yoki chegaradan chiqsa `Err` beradi (oxirgi qator `true`).
- `v.swap(i, j)` elementlarni almashtirishning eng sodda yo'li.

### 3. Struct maydonlari: alohida qarz olish

Funksiya ichida compiler struct maydonlarini alohida kuzatadi: `self.tarix` ni o'qib, `self.jami` ga yozish mumkin. Lekin getter metod butun `*self`ni qarz oladi (compiler metod ichini ko'rmaydi, imzoga tayanadi, 16-dars):

```rust
struct Hisob {
    jami: f64,
    tarix: Vec<f64>,
}

impl Hisob {
    fn tarix(&self) -> &Vec<f64> {
        &self.tarix
    }

    fn qosh(&mut self, x: f64) {
        self.jami += x;
    }

    fn qayta_hisobla(&mut self) {
        for x in self.tarix() {
            self.qosh(*x);
        }
    }
}

fn main() {
    let mut h = Hisob {
        jami: 0.0,
        tarix: vec![1.0, 2.0],
    };
    h.qayta_hisobla();
    println!("{}", h.jami);
}
```

```text
error[E0502]: cannot borrow `*self` as mutable because it is also borrowed as immutable
  --> src/main.rs:17:13
   |
16 |           for x in self.tarix() {
   |           -        ------------
   |           |        |
   |           |        immutable borrow occurs here
   |  _________|        immutable borrow later used here
   | |
17 | |             self.qosh(*x);
   | |             ^^^^^^^^^^^^^ mutable borrow occurs here
18 | |         }
   | |_________- this for loop borrows `*self` immutably, preventing mutation within its body
   |
   = help: consider using an index-based loop instead, or collecting modifications into a separate collection
```

Bu kod kompilyatsiya bo'lmaydi: E0502, `this for loop borrows `*self` immutably, preventing mutation within its body`. `self.tarix()` va `self.qosh(..)` ikkalasi ham butun `self` ustida. Yechimlar:

1. **Maydonlarga to'g'ridan-to'g'ri murojaat:** `for x in &self.tarix { self.jami += *x; }`: `self.tarix` va `self.jami` boshqa-boshqa maydonlar, ikkalasi bir vaqtda qarz olinadi.
2. **Mantiqni maydon bo'yicha ajratish:** `qosh` o'rniga `fn qosh(jami: &mut f64, x: f64)` kabi erkin funksiya, faqat kerakli maydonni oladi.
3. **Strukturani ikkiga bo'lish:** `jami` va `tarix` mustaqil bo'lsa, ularni alohida struct'larga ajrating: har bir qism o'z metodlari bilan.

Birinchisi odatda yetadi. Ikkinchi va uchinchisi dizayn tozalash: borrow checker ko'pincha "bu struct ikki ma'suliyatni aralashtirgan" deb ko'rsatadi.

### Birinchi element va qolganlar: split_first_mut

Bir buferning ikki qismi har doim teng bo'lmaydi: ko'pincha bitta "bazaviy" element va qolgan hammasi kerak (masalan, birinchi o'qish boshqalarga qo'shiladi). `split_at_mut(1)` ham ishlaydi, lekin `split_first_mut` aynan shu holat uchun yozilgan: `Option<(&mut T, &mut [T])>` qaytaradi, bo'sh slice'da `None`:

```rust run
fn main() {
    let mut readings = vec![100u32, 5, 7, 9];
    if let Some((base, rest)) = readings.split_first_mut() {
        for value in rest.iter_mut() {
            *value += *base;
        }
        *base = 0;
    }
    println!("{readings:?}");
}
```

```text
[0, 105, 107, 109]
```

`base` va `rest` ikkalasi `readings`dan `&mut` qarz, lekin ular bir-biriga tegmaydigan qismlar, shuning uchun compiler ikkalasiga ruxsat beradi. Bo'sh vektorda `if let` tanasi umuman ishlamaydi: indeks bilan `readings[0]` esa panic qilardi. Bor bo'lgan "oxirgi" juft: `split_last_mut`.

### Ikki bosqichli qarz: v.push(v.len())

Bitta ifodada `&mut` va `&` birga uchrasa ham ba'zan ishlaydi. `stack.push(stack.len())` kompilyatsiya bo'ladi, garchi `push` `&mut stack` oladi va `stack.len()` `&stack`. Sabab two-phase borrow: compiler `&mut` qarzni avval "zaxiralaydi" (bu paytda o'qish mumkin), argumentlar hisoblangandan keyin esa uni faollashtiradi. Shuning uchun quyidagilar ishlaydi:

```rust run
fn main() {
    let mut stack = vec![1usize, 2];
    stack.push(stack.len());
    let last = stack.last().unwrap();
    stack.push(*last);
    println!("{stack:?}");
}
```

```text
[1, 2, 2, 2]
```

Ikkinchi `push`da `last` `push` chaqirilishidan oldin ishlatilib bo'lgan (`*last` qiymatni nusxalaydi), shuning uchun `last` qarzi faollashishdan oldin tugagan. Lekin havolani `push`dan keyin ham ishlatsangiz (`let first = &stack[0]; stack.push(3); println!("{first}");`), bu E0502 beradi: `immutable borrow later used here`. Qoida: ikki bosqichli qarz faqat "bitta ifoda ichida, `&mut` faollashishidan oldin tugaydigan o'qish" uchun, uzoq yashaydigan havola uchun emas. Shubha bo'lsa, qiymatni avval o'zgaruvchiga nusxalab oling: `let n = stack.len(); stack.push(n);`.

## Chuqurroq: &mut orqali qiymatni almashtirish

### E0507 va mem::take

Metod `&mut self` oladi: struct sizniki emas, qarz berilgan. Shu sababli maydonni egalik bilan chiqarib olib bo'lmaydi:

```rust
struct Navbat {
    nomlar: Vec<String>,
}

impl Navbat {
    fn bosh_qil(&mut self) -> Vec<String> {
        self.nomlar
    }
}

fn main() {
    let mut n = Navbat {
        nomlar: vec![String::from("a")],
    };
    println!("{:?}", n.bosh_qil());
}
```

```text
error[E0507]: cannot move out of `self.nomlar` which is behind a mutable reference
 --> src/main.rs:7:9
  |
7 |         self.nomlar
  |         ^^^^^^^^^^^ move occurs because `self.nomlar` has type `Vec<String>`, which does not implement the `Copy` trait
  |
help: consider cloning the value if the performance cost is acceptable
  |
7 |         self.nomlar.clone()
  |                    ++++++++
```

Bu kod kompilyatsiya bo'lmaydi: E0507 `cannot move out of `self.nomlar` which is behind a mutable reference`. Compiler `.clone()` taklif qiladi: u ishlaydi, lekin keraksiz nusxa. Maqsad "maydonni olib, joyiga bo'sh qiymat qo'yish". Buning uchun `std::mem` funksiyalari:

- `mem::take(&mut x)`: `x`ga `Default` qiymat (bo'sh `Vec`, bo'sh `String`, `0`, `None`) qo'yib, eski qiymatni qaytaradi.
- `mem::replace(&mut x, yangi)`: istalgan yangi qiymatni qo'yib, eskisini qaytaradi.
- `mem::swap(&mut a, &mut b)`: ikki qiymatning o'rnini almashtiradi.

Hammasi `&mut` oladi va hech qachon "yarim bo'sh" holat qoldirmaydi: har lahzada `x` to'liq, tirik qiymat.

```rust run
use std::mem;

struct Navbat {
    nomlar: Vec<String>,
    oxirgi: Option<String>,
}

impl Navbat {
    fn bosh_qil(&mut self) -> Vec<String> {
        mem::take(&mut self.nomlar)
    }

    fn oxirgini_almashtir(&mut self, yangi: String) -> Option<String> {
        mem::replace(&mut self.oxirgi, Some(yangi))
    }

    fn oxirgini_ol(&mut self) -> Option<String> {
        self.oxirgi.take()
    }
}

fn main() {
    let mut n = Navbat {
        nomlar: vec![String::from("truck-12"), String::from("van-4")],
        oxirgi: None,
    };

    let paket = n.bosh_qil();
    println!("paket: {paket:?}, navbatda: {}", n.nomlar.len());

    println!("{:?}", n.oxirgini_almashtir(String::from("a")));
    println!("{:?}", n.oxirgini_almashtir(String::from("b")));
    println!("{:?}", n.oxirgini_ol());
    println!("{:?}", n.oxirgi);
}
```

```text
paket: ["truck-12", "van-4"], navbatda: 0
None
Some("a")
Some("b")
None
```

`Option<T>` ("qiymat bor yoki yo'q", 22-darsda batafsil) uchun `mem::take` shu qadar tez-tez kerak bo'ladiki, uning qisqa shakli bor: `option.take()`. U `mem::replace(self, None)` bilan bir xil. Egalikli qiymatni "olib, o'rniga hech narsa qoldirish" kerak bo'lgan joyda (holat mashinasi, bir martalik resurs, navbat) bu asosiy vosita. `take` uchun `T: Default` kerak; Default bo'lmagan tip uchun `replace` ishlatiladi.

### Yig'ib, keyin o'zgartir

Kolleksiyani aylanib chiqayotib uni o'zgartirish E0502 (12-dars). Tipik yechim: avval nima qilish kerakligini **yig'ing**, keyin boshqa bosqichda qo'llang:

```rust run
fn main() {
    let mut qurilmalar = vec![
        (String::from("truck-12"), 4.0),
        (String::from("van-4"), 55.0),
        (String::from("bus-7"), 3.5),
    ];

    let mut past = Vec::new();
    for (i, (_, daraja)) in qurilmalar.iter().enumerate() {
        if *daraja < 5.0 {
            past.push(i);
        }
    }

    for &i in past.iter().rev() {
        qurilmalar[i].1 = 100.0;
    }
    println!("{:?}", qurilmalar);

    qurilmalar.retain(|(nom, _)| nom != "van-4");
    println!("{} ta qoldi", qurilmalar.len());
}
```

```text
[("truck-12", 100.0), ("van-4", 55.0), ("bus-7", 100.0)]
2 ta qoldi
```

Birinchi sikl faqat o'qiydi va indekslarni `past`ga yig'adi (borrow sikl bilan tugaydi). Ikkinchisi yozadi: `past` indekslar (Copy), hech narsadan qarz olmaydi. `.rev()` teskari yurish: elementlarni olib tashlaganda (`remove`) indekslar surilib qolmasligi uchun odat, bu yerda yozuv uchun shart emas, lekin xavfsiz. `retain` (15-dars) esa "joyida filter" qilishning bir bosqichli yo'li: ko'p holatda yig'ish o'rniga `retain` yoki `iter_mut` kabi tayyor metod yaxshiroq.

## Misol: parkdagi mashinalarni yangilash

Realroq: `Avtopark` ikki maydonli struct. Metod mashinalarni o'zgartirib, jurnalga yozadi. Maydonlar to'g'ridan-to'g'ri qarz olinadi, shuning uchun bir vaqtda `&mut self.mashinalar` va `&mut self.jurnal` ishlaydi:

```rust run
struct Mashina {
    raqam: String,
    yoqilgi: f64,
}

struct Avtopark {
    mashinalar: Vec<Mashina>,
    jurnal: Vec<String>,
}

impl Avtopark {
    fn toldir(&mut self, chegara: f64) -> usize {
        let mut soni = 0;
        for m in &mut self.mashinalar {
            if m.yoqilgi < chegara {
                m.yoqilgi = 50.0;
                self.jurnal.push(format!("{} to'ldirildi", m.raqam));
                soni += 1;
            }
        }
        soni
    }

    fn jurnalni_ol(&mut self) -> Vec<String> {
        std::mem::take(&mut self.jurnal)
    }
}

fn main() {
    let mut park = Avtopark {
        mashinalar: vec![
            Mashina {
                raqam: String::from("01A123BC"),
                yoqilgi: 12.0,
            },
            Mashina {
                raqam: String::from("01B777CD"),
                yoqilgi: 44.0,
            },
        ],
        jurnal: Vec::new(),
    };

    println!("to'ldirildi: {}", park.toldir(20.0));
    let yozuvlar = park.jurnalni_ol();
    println!("{yozuvlar:?}, qolgan jurnal: {}", park.jurnal.len());
}
```

```text
to'ldirildi: 1
["01A123BC to'ldirildi"], qolgan jurnal: 0
```

`for m in &mut self.mashinalar` faqat `mashinalar`ni mutable qarz oladi; sikl tanasida `self.jurnal.push(..)` boshqa maydon, shuning uchun ruxsat etiladi. Agar siklda `self.jurnalga_yoz(..)` (butun `&mut self`) chaqirilganida, E0499 chiqardi: yuqoridagi birinchi pattern aynan shuni qayta ishlatadi. `jurnalni_ol` `mem::take` bilan jurnalni oqizadi, tuzilma esa har lahzada yaroqli.

## Qachon qo'llamaslik kerak

Patternlar compiler bilan kurashishni kamaytiradi, lekin ularni sovuq qonlilik bilan tanlang.

Indeks saqlash eskirgan indeks xatosiga ochiq: element o'chirilsa yoki Vec tartiblansa, indeks boshqa elementni ko'rsatadi. Uzoq saqlanadigan havola uchun barqaror `id` yoki generatsiyali indeks (slotmap kabi crate'lar) yaxshiroq.

`mem::take`/`replace` "yo'qolgan qiymat" o'rniga Default yoki boshqa qiymat qoldiradi: o'sha oraliq holatni keyingi kod ko'rishi mumkin. Agar `Default` bo'sh holati mantiqan noto'g'ri bo'lsa (masalan, "ulanish yo'q"), `Option` bilan modellashtiring.

`split_at_mut`, `split_first_mut` va `get_disjoint_mut` ham har holatda kerak emas. Agar ikki element ustida faqat o'qish kerak bo'lsa, oddiy `&v[i]` va `&v[j]` yetadi (ikkita `&` to'qnashmaydi). Agar bitta elementni o'zgartirib, ikkinchisidan faqat qiymatni nusxalab olsangiz, `let x = v[j]; v[i] += x;` kabi qisqa kod splitdan o'qishga qulayroq. Split'larni ikkala element ham bir vaqtda `&mut` bo'lishi shart bo'lganda ishlating, `get_disjoint_mut` esa indekslar ustma-ust tushsa xato qaytarishini unutmang.

`.clone()` bilan xatoni yo'qotish ba'zan to'g'ri tanlov, ayniqsa kichik qiymatlar uchun. Muhimi, uni ongli qilish (11-dars).

Borrow checker doim ham "xato" topmaydi: ba'zida u kodingizga ikkita bir-biriga tegadigan mas'uliyat borligini ko'rsatadi. Strukturani ikkiga bo'lish `Rc<RefCell<T>>`ga (46-dars) yoki `unsafe`ga murojaat qilishdan ko'ra deyarli doim yaxshiroq. Bu darsdagi patternlar `unsafe` talab qilmaydi.

## Boshqa tillar bilan: "ikki element" va "olib qo'yish"

- **TypeScript/Node.js:** `[a[0], a[1]] = [a[1], a[0]]` ishlaydi, chunki hech qanday borrow yo'q. Qiymatni "olib, joyiga null qo'yish" (`const x = this.nom; this.nom = null;`) ham oddiy. Rust'da bu `take()`/`mem::take` bilan ifodalanadi va tip (`Option`) buni ochiq aytadi.
- **Go:** `a[0], a[1] = a[1], a[0]` ishlaydi. Struct maydonini "olish" shart emas (qiymat nusxalanadi yoki pointer ulashiladi).
- **C++:** `std::swap(v[0], v[1])` ishlaydi, `std::exchange(x, yangi)` Rust'ning `mem::replace`iga mos keladi, `std::move` esa ko'chirilgan obyektni "yaroqli lekin noma'lum" holatda qoldiradi. Rust'da joyni to'ldirish majburiy.
- **C:** pointer aliasing'ni dasturchi kuzatadi; `restrict` va'dasi tekshirilmaydi.

## Xulosa

- Compiler ifoda tipi bo'yicha qarz oladi: `v[i]` butun Vec'ni, getter metod butun `*self`ni, `self.maydon` faqat o'sha maydonni. Niyatingizni mos ifodaga o'tkazing.
- Reference o'rniga indeks hech narsadan qarz olmaydi (Vec'ni o'zgartirishga imkon beradi), lekin eskirishi mumkin.
- Bir buferning ikki qismi uchun `split_at_mut`, `get_disjoint_mut` (Rust 1.86 dan) va `swap` ishlatiladi: xavfsiz API, ichida tekshirilgan unsafe.
- `&mut` orqali qiymatni olish uchun `mem::take`, `mem::replace`, `Option::take`: struct har lahzada yaroqli qoladi (E0507 ning to'g'ri yechimi).
- Yig'ib, keyin o'zgartir (yoki `retain`/`iter_mut`) kolleksiyani aylanish paytida o'zgartirish E0502 sinfidan saqlaydi; struct tuzilishini ajratish ko'p to'qnashuvni yo'q qiladi.
