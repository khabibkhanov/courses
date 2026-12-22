---
n: 23
slug: enum-modellash
title: "Enum bilan holatni modellashtirish: noto'g'ri holat ifodalanmasin"
summary: "bool maydonlar yig'indisi nima uchun noto'g'ri holatlarni ifodalab yuboradi, enum bilan har holatga faqat o'ziga tegishli ma'lumotni biriktirish, self bilan holat o'tishlari, match guard va @ binding, #[non_exhaustive] va bu naqshning chegaralari."
duration: 40
sources:
  - id: rust-book
    note: "6-bob (Enums and Pattern Matching) va 18-bob (Patterns and Matching): ma'lumotli variantlar, guard, @ binding; shuningdek 18.3 Pattern Syntax"
  - id: api-guidelines
    note: "C-CUSTOM-TYPE: bool va Option o'rniga ma'noli tiplar; C-NEWTYPE va Type safety bo'limi umuman"
  - id: rust-by-example
    note: "Custom Types bo'limi, enum sahifasi; Flow of Control: match, guard va @ binding"
quiz:
  - q: "`struct Payment { authorized: bool, captured: bool, refunded: bool }` nechta bool kombinatsiyasini ifodalay oladi va bu nima uchun muammo?"
    options:
      - "3 ta: har bir maydon bitta alohida holatni bildiradi, muammo yo'q"
      - "6 ta: uchta maydonning har biri ikki qiymatli, ortiqcha joy oladi"
      - "9 ta: uch maydon bir-biriga ko'paytiriladi va xotira isrof bo'ladi"
      - "8 ta, ko'pi ma'nosiz (masalan, to'lanmay turib qaytarilgan)"
    answer: 3
    explain: "2 x 2 x 2 = 8 kombinatsiya, ulardan faqat bir nechtasi biznes jihatdan ma'noli. Qolgani tip darajasida taqiqlanmagan, shuning uchun har bir funksiya ularni tekshirishi yoki e'tiborsiz qoldirishi kerak. Enum esa faqat ma'noli holatlarni ifodalaydi."
  - q: "`enum Payment { Pending, Captured { amount_cents: u64 } }` va `let p: Payment = ...;` bo'lsa, `p.amount_cents` nima uchun kompilyatsiya bo'lmaydi?"
    options:
      - "`amount_cents` `pub` deb belgilanmagan, variant maydonlari esa default holatda yopiq"
      - "Maydon faqat `Captured`da bor, qaysi variant ekani esa match bilan tekshirilmagan"
      - "`u64` maydonini enum ichidan o'qib bo'lmaydi, uni avval `clone` qilish kerak"
      - "`p` mutable emas, variant maydoniga murojaat qilish esa `mut` binding talab qiladi"
    answer: 1
    explain: "Enum qiymatida maydonlar variantga bog'langan. Tip darajasida 'Pending holatidagi to'lovning summasi' degan narsa mavjud emas, shuning uchun xato qilib bo'lmaydi. Maydonga match yoki `if let` orqali kiriladi."
  - q: "`fn authorize(self, amount: u64) -> Payment` metodini `let a = p.authorize(100);` bilan chaqirgandan keyin `p` ishlatilsa nima bo'ladi?"
    options:
      - "Eski holat ham ishlaydi: `self` olgan metodga `p`ning ichki nusxasi beriladi"
      - "Faqat ishlatilgan eski qiymat haqida ogohlantirish chiqadi, kod ishlaydi"
      - "E0382: `authorize` `p`ni ko'chirgan, eski holat endi yaroqsiz"
      - "`p` o'rnida `None` qoladi va unga murojaat runtime'da panic keltiradi"
    answer: 2
    explain: "`self` bilan olingan metod qiymatni iste'mol qiladi. Holat o'tishlari uchun bu afzallik: eski holat 'Pending' ekanligini endi hech kim ishlatolmaydi, faqat yangi qiymat qoladi."
  - q: "`Payment::Captured { amount_cents: big @ 1_000_000.., receipt } => ...` pattern'ida `big @ 1_000_000..` nimani anglatadi?"
    options:
      - "Qiymat 1_000_000 yoki undan katta bo'lsa moslashib, `big`ga bog'lanadi"
      - "`big` nomiga 1_000_000 qiymati tayinlanadi, haqiqiy summa tashlab yuboriladi"
      - "Faqat summa aynan 1_000_000 bo'lsa moslashadi, `..` esa boshqa maydonlar uchun"
      - "Qiymat 1_000_000 dan kichik bo'lsa moslashadi va `big`ga bog'lanadi"
    answer: 0
    explain: "`nom @ pattern` qiymatni pattern bilan solishtiradi va moslashganda butun qiymatni `nom`ga bog'laydi. `1_000_000..` yarim ochiq oraliq: 1_000_000 va undan katta."
  - q: "Kutubxona crate'ida `pub enum Error` ga `#[non_exhaustive]` qo'yilgan. Tashqi crate'dagi `match err { Error::A => .., Error::B => .. }` haqida to'g'ri gap qaysi?"
    options:
      - "Kompilyatsiya bo'ladi: hozir mavjud barcha variantlar sanalgani yetarli"
      - "Kompilyatsiya bo'lmaydi: tashqi crate'da `_` kabi umumiy arm yozilishi shart"
      - "Kompilyatsiya bo'ladi, lekin `_` arm yo'qligi haqida ogohlantirish chiqadi"
      - "Atribut faqat struct'larga ta'sir qiladi, shuning uchun bu `match` o'tadi"
    answer: 1
    explain: "Reference'ga ko'ra `non_exhaustive` kelajakda variant qo'shilishi mumkinligini bildiradi; o'sha crate ichida ta'siri yo'q, boshqa crate'larda esa match wildcard arm talab qiladi. Bu kutubxona muallifiga semver buzmasdan variant qo'shish imkonini beradi."
  - q: "Qaysi holatda enum bilan modellashtirish `bool` yoki `Option` maydonlaridan YOMONROQ tanlov bo'ladi?"
    options:
      - "Holatlar ko'p bo'lib, har biriga alohida ma'lumot kerak bo'lganda"
      - "Ikki holat mustaqil va barcha kombinatsiyalari ma'noli bo'lganda"
      - "Holatdan holatga o'tish tartibi qat'iy belgilab qo'yilganda"
      - "Variantga qarab turlicha maydonlar saqlanishi kerak bo'lganda"
    answer: 1
    explain: "Enum noto'g'ri kombinatsiyalarni taqiqlaydi. Agar barcha kombinatsiyalar ma'noli bo'lsa, taqiqlanadigan narsa yo'q: ikki bool oddiyroq va to'g'ri. Uch holatdan ortiq mustaqil o'qlar bo'lsa, enum kombinatsiyalar sonini ko'paytirib yuboradi."
task:
  title: "Order holatini bool'lardan enum'ga ko'chiring"
  prompt: |
    Buyurtma holati `Order` struct'ida uchta bool (`shipped`, `delivered`, `cancelled`) va ikkita `Option<String>` (`tracking`, `signed_by`) bilan saqlanadi. `cancelled = true` va `delivered = true` bir vaqtda qo'yilishi, yoki `shipped = true` bo'lib `tracking` bo'sh qolishi mumkin.

    Holatni `OrderStatus` enum'iga ko'chiring: `Created`, `Shipped { tracking }`, `Delivered { tracking, signed_by }`, `Cancelled { reason }`. Holat o'tishlari `self` bilan oladigan metodlar bo'lsin: `ship(self, tracking: &str)`, `deliver(self, signed_by: &str)`, `cancel(self, reason: &str)`. Noto'g'ri o'tish (masalan, `Created` holatidagi buyurtmani `deliver` qilish yoki yetkazilganini `cancel` qilish) holatni o'zgarishsiz qaytarsin. `label(&self, id: u32) -> String` har holat uchun o'qiladigan satr qaytarsin; `Delivered` uchun `#1 yetkazildi (Malika, UZ123)` ko'rinishida.
  lang: rust
  starter: |
    struct Order {
        id: u32,
        shipped: bool,
        delivered: bool,
        cancelled: bool,
        tracking: Option<String>,
        signed_by: Option<String>,
    }

    fn label(o: &Order) -> String {
        if o.cancelled {
            format!("#{} bekor qilingan", o.id)
        } else if o.delivered {
            format!(
                "#{} yetkazildi ({})",
                o.id,
                o.signed_by.as_deref().unwrap_or("?")
            )
        } else if o.shipped {
            format!(
                "#{} yo'lda ({})",
                o.id,
                o.tracking.as_deref().unwrap_or("?")
            )
        } else {
            format!("#{} yaratildi", o.id)
        }
    }

    fn main() {
        let mut o = Order {
            id: 1,
            shipped: false,
            delivered: false,
            cancelled: false,
            tracking: None,
            signed_by: None,
        };
        println!("{}", label(&o));
        o.shipped = true;
        o.tracking = Some(String::from("UZ123"));
        println!("{}", label(&o));
        o.delivered = true;
        o.signed_by = Some(String::from("Malika"));
        println!("{}", label(&o));
    }
  solution: |
    enum OrderStatus {
        Created,
        Shipped { tracking: String },
        Delivered { tracking: String, signed_by: String },
        Cancelled { reason: String },
    }

    impl OrderStatus {
        fn ship(self, tracking: &str) -> OrderStatus {
            match self {
                OrderStatus::Created => OrderStatus::Shipped {
                    tracking: tracking.to_string(),
                },
                other => other,
            }
        }

        fn deliver(self, signed_by: &str) -> OrderStatus {
            match self {
                OrderStatus::Shipped { tracking } => OrderStatus::Delivered {
                    tracking,
                    signed_by: signed_by.to_string(),
                },
                other => other,
            }
        }

        fn cancel(self, reason: &str) -> OrderStatus {
            match self {
                OrderStatus::Created | OrderStatus::Shipped { .. } => OrderStatus::Cancelled {
                    reason: reason.to_string(),
                },
                other => other,
            }
        }

        fn label(&self, id: u32) -> String {
            match self {
                OrderStatus::Created => format!("#{id} yaratildi"),
                OrderStatus::Shipped { tracking } => format!("#{id} yo'lda ({tracking})"),
                OrderStatus::Delivered {
                    tracking,
                    signed_by,
                } => format!("#{id} yetkazildi ({signed_by}, {tracking})"),
                OrderStatus::Cancelled { reason } => format!("#{id} bekor qilingan ({reason})"),
            }
        }
    }

    fn main() {
        let status = OrderStatus::Created;
        println!("{}", status.label(1));
        let status = status.ship("UZ123");
        println!("{}", status.label(1));
        let status = status.deliver("Malika");
        println!("{}", status.label(1));
        let status = status.cancel("kech");
        println!("{}", status.label(1));
    }
  solutionNotes: |
    - Har variant faqat o'ziga kerakli ma'lumotni olib yuradi: `tracking` faqat `Shipped` va `Delivered`da bor, `reason` faqat `Cancelled`da. `Created` holatda `tracking` degan narsa tip darajasida mavjud emas.
    - O'tish metodlari `self`ni qiymat bilan oladi va yangi holat qaytaradi. Eski qiymat ko'chadi, shuning uchun uni tasodifan qayta ishlatib bo'lmaydi (E0382).
    - `other => other` arm'i noto'g'ri o'tishni jim e'tiborsiz qoldiradi. Haqiqiy servisda bu joyda `Result` qaytarish yaxshiroq (31-dars); bu yerda holat o'zgarishsiz qoladi.
    - `Shipped { tracking }` pattern'i `String`ni eski holatdan ko'chirib, `Delivered`ga beradi: klon kerak emas.
    - `label` `match`da `_`siz yozilgan: yangi variant qo'shilsa compiler uni ko'rsatadi.
  checklist:
    - "Uchta bool va ikkita Option maydon o'rniga bitta `OrderStatus` enum'i ishlatilgan"
    - "`ship`, `deliver`, `cancel` `self` oladi va yangi `OrderStatus` qaytaradi"
    - "Noto'g'ri o'tish (masalan, `Created.deliver(..)`) holatni o'zgartirmaydi"
    - "`label` hamma variantni `_`siz qamrab oladi va `#1 yetkazildi (Malika, UZ123)` shaklini beradi"
    - "Kod kompilyatsiya bo'ladi, `main` to'rtta holat satrini chop etadi"
---

## Muammo

Haqiqiy servislar holat mashinalaridan iborat: to'lov kutilmoqda, bloklangan, hisobdan yechilgan, qaytarilgan; buyurtma yaratilgan, jo'natilgan, yetkazilgan, bekor qilingan; qurilma ulanmoqda, ulangan, uzilgan. Ko'pchilik bunday holatni birinchi urinishda bayroqlar bilan yozadi: `authorized`, `captured`, `refunded` kabi bool'lar va ularga qo'shimcha `Option` maydonlar. Bu yondashuv bir kunda ishlaydi va olti oydan keyin xato beradi.

Sabab oddiy hisob. Uchta bool 2 x 2 x 2 = 8 ta kombinatsiyani ifodalay oladi, ulardan biznes jihatdan ma'noli bo'lgani esa to'rtta. Qolgan to'rttasi ("hisobdan yechilgan, lekin avtorizatsiya qilinmagan", "qaytarilgan, lekin hech qachon yechilmagan") tip tizimida to'liq qonuniy: compiler ularni to'xtatmaydi, shuning uchun har bir funksiya ularni yo qo'lda tekshirishi, yo e'tiborsiz qoldirib, xatoni kelajakka surishi kerak. Shu muammoning mashhur nomi bor: noto'g'ri holat ifodalanadigan (representable) bo'lsa, u ertami-kechmi paydo bo'ladi. Maqsad teskarisi: noto'g'ri holat tipda umuman yozilmasin.

## Asosiy g'oya

### Kombinatsiyalarni sanash

Muammoni raqam bilan ko'ramiz. Quyidagi dastur uchta bool'ning barcha 8 ta kombinatsiyasini aylanib chiqadi va qaysi biri ma'noli ekanini tekshiradi:

```rust run
struct Payment {
    authorized: bool,
    captured: bool,
    refunded: bool,
}

impl Payment {
    fn is_meaningful(&self) -> bool {
        // captured faqat authorized bo'lganda, refunded faqat captured bo'lganda
        (!self.captured || self.authorized) && (!self.refunded || self.captured)
    }
}

fn main() {
    let mut valid = 0;
    for bits in 0..8u8 {
        let p = Payment {
            authorized: bits & 1 != 0,
            captured: bits & 2 != 0,
            refunded: bits & 4 != 0,
        };
        if p.is_meaningful() {
            valid += 1;
        }
    }
    println!("jami kombinatsiya: 8, ma'noli: {valid}");

    let broken = Payment {
        authorized: false,
        captured: false,
        refunded: true,
    };
    println!("qaytarilgan, lekin to'lanmagan: {}", broken.is_meaningful());
}
```

```text
jami kombinatsiya: 8, ma'noli: 4
qaytarilgan, lekin to'lanmagan: false
```

`is_meaningful` funksiyasining o'zi bayroqlar o'rtasidagi bog'lanishni qo'lda yozilgan qoida sifatida saqlaydi, bu qoida esa tip tizimidan tashqarida. Bayroq qo'shilganda (`disputed`) kombinatsiyalar 16 taga o'sadi va qoida yangilanishi kerak, aks holda jimgina buziladi. Qayerdadir `refunded: true` yozadigan yangi kod esa `authorized`ni tekshirishni unutishi mumkin.

### Enum: har holatning o'z ma'lumoti

Enum yechimi: har bir ma'noli holat alohida variant, va har variant faqat shu holatda mavjud ma'lumotni olib yuradi.

```rust run
enum Payment {
    Pending,
    Authorized {
        auth_code: String,
        amount_cents: u64,
    },
    Captured {
        amount_cents: u64,
        receipt: u32,
    },
    Refunded {
        amount_cents: u64,
        reason: String,
    },
}

enum Event {
    Authorize {
        auth_code: String,
        amount_cents: u64,
    },
    Capture {
        receipt: u32,
    },
    Refund {
        reason: String,
    },
}

impl Payment {
    fn describe(&self) -> String {
        match self {
            Payment::Pending => String::from("Pending"),
            Payment::Authorized {
                auth_code,
                amount_cents,
            } => format!("Authorized {auth_code} ({amount_cents} tiyin)"),
            Payment::Captured {
                amount_cents,
                receipt,
            } => format!("Captured chek {receipt} ({amount_cents} tiyin)"),
            Payment::Refunded {
                amount_cents,
                reason,
            } => format!("Refunded {amount_cents} tiyin, sabab: {reason}"),
        }
    }

    fn apply(self, event: Event) -> Payment {
        match (self, event) {
            (
                Payment::Pending,
                Event::Authorize {
                    auth_code,
                    amount_cents,
                },
            ) => Payment::Authorized {
                auth_code,
                amount_cents,
            },
            (Payment::Authorized { amount_cents, .. }, Event::Capture { receipt }) => {
                Payment::Captured {
                    amount_cents,
                    receipt,
                }
            }
            (Payment::Captured { amount_cents, .. }, Event::Refund { reason }) => {
                Payment::Refunded {
                    amount_cents,
                    reason,
                }
            }
            // Noto'g'ri o'tish: holat o'zgarishsiz qoladi
            (state, _) => state,
        }
    }
}

fn main() {
    let p = Payment::Pending;
    println!("{}", p.describe());

    let p = p.apply(Event::Authorize {
        auth_code: String::from("A-1029"),
        amount_cents: 12_500,
    });
    println!("{}", p.describe());

    // Authorized holatda to'g'ridan-to'g'ri Refund: o'tish mumkin emas
    let p = p.apply(Event::Refund {
        reason: String::from("xato"),
    });
    println!("{}", p.describe());

    let p = p.apply(Event::Capture { receipt: 5501 });
    println!("{}", p.describe());

    let p = p.apply(Event::Refund {
        reason: String::from("mijoz so'radi"),
    });
    println!("{}", p.describe());
}
```

```text
Pending
Authorized A-1029 (12500 tiyin)
Authorized A-1029 (12500 tiyin)
Captured chek 5501 (12500 tiyin)
Refunded 12500 tiyin, sabab: mijoz so'radi
```

Natijani o'qing. `Authorized` holatiga `Refund` hodisasi kelganda holat o'zgarmadi (uchinchi satr): `(state, _) => state` arm'i noto'g'ri o'tishni ushlab, holatni qaytaradi. `Capture`dan keyin `Refund` esa ishladi. `Refunded` ichidagi `reason` faqat qaytarilgan to'lovda mavjud, `Pending`da "qaytarish sababi" tushunchasining o'zi yo'q. Shu bilan 8 ta kombinatsiya o'rniga aynan 4 ta holat bor: `Pending`, `Authorized`, `Captured`, `Refunded`.

Bu misolda `match (self, event)` tuple'i bilan ikki qiymat bir vaqtda tekshiriladi: "hozirgi holat va kelgan hodisa" juftligi har bir ruxsat etilgan o'tishni bitta arm sifatida ko'rsatadi. Ruxsat etilgan o'tishlar jadvali kodning o'zi bo'ladi, alohida hujjat emas. Holatlar shunday oqadi:

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Authorized: Authorize
    Authorized --> Captured: Capture
    Captured --> Refunded: Refund
    Refunded --> [*]
```

### Noto'g'ri holatga kirishning imkoni yo'q

Bool'li strukturada `payment.amount_cents` har doim o'qiladi, hatto hali hech narsa yechilmagan bo'lsa ham: qiymat shunchaki `0` yoki `None` bo'ladi. Enum'da esa boshqacha:

```rust
enum Payment {
    Pending,
    Captured { amount_cents: u64, receipt: u32 },
}

fn main() {
    let p = Payment::Captured {
        amount_cents: 12500,
        receipt: 5501,
    };
    println!("{}", p.amount_cents);
    let _ = Payment::Pending;
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0609]: no field `amount_cents` on type `Payment`
  --> src/main.rs:11:22
   |
11 |     println!("{}", p.amount_cents);
   |                      ^^^^^^^^^^^^ unknown field
```

`E0609`: `Payment` tipida `amount_cents` maydoni yo'q. Maydon `Captured` variantiga tegishli va unga faqat match yoki `if let` orqali, variant tasdiqlangandan keyin kirish mumkin. Bu "tekshirishni unutish" turidagi xatolarning butun sinfini yo'q qiladi: tip tizimi sizni tekshirishga majburlaydi, chunki boshqa yo'l yo'q.

## Chuqurroq: o'tishlar, pattern'lar va evolyutsiya

### self bilan holat o'tishi

O'tish metodlari `self`ni qiymat bilan oladi (21-dars): eski holat metodga ko'chadi, yangi holat qaytariladi. Bu holat mashinalari uchun mos, chunki "eski holat" endi mavjud emas. Uni tasodifan qayta ishlatish compiler xatosi:

```rust
#[derive(Debug)]
enum Payment {
    Pending,
    Authorized { amount_cents: u64 },
}

impl Payment {
    fn authorize(self, amount_cents: u64) -> Payment {
        match self {
            Payment::Pending => Payment::Authorized { amount_cents },
            other => other,
        }
    }
}

fn main() {
    let p = Payment::Pending;
    let authorized = p.authorize(12500);
    println!("{authorized:?}");
    println!("{p:?}");
}
```

Bu kod kompilyatsiya bo'lmaydi:

```text
error[E0382]: borrow of moved value: `p`
  --> src/main.rs:20:16
   |
17 |     let p = Payment::Pending;
   |         - move occurs because `p` has type `Payment`, which does not implement the `Copy` trait
18 |     let authorized = p.authorize(12500);
   |                        ---------------- `p` moved due to this method call
19 |     println!("{authorized:?}");
20 |     println!("{p:?}");
   |                ^ value borrowed here after move
   |
note: `Payment::authorize` takes ownership of the receiver `self`, which moves `p`
  --> src/main.rs:8:18
   |
 8 |     fn authorize(self, amount_cents: u64) -> Payment {
   |                  ^^^^
```

`p` `authorize` chaqiruvida ko'chdi, shuning uchun keyingi `{p:?}` mumkin emas. GC'li tillarda (TypeScript, Go) eski obyekt reference'i qolib ketadi va u eskirgan holatni ko'rsatib turadi: "ikki marta to'lash", "yetkazilgan buyurtmani yana jo'natish" kabi xatolarning keng tarqalgan manbai. Rust bu tuzoqni ownership orqali yopadi. `&mut self` bilan holatni joyida o'zgartirish ham mumkin, lekin bunda enum ichidagi ma'lumotni ko'chirib olish qiyinlashadi (19-darsdagi `mem::replace` va `mem::take` kerak bo'ladi); ma'lumotli variantlar uchun `self` bilan o'tish odatda soddaroq.

### Pattern'lar: guard, @ va ichma-ich

Variantlarni ajratishdan keyin ham biznes qoidalar uchun pattern'lar yetarlicha ifodali:

```rust run
#[derive(Debug)]
enum Payment {
    Pending,
    Authorized { amount_cents: u64 },
    Captured { amount_cents: u64, receipt: u32 },
    Refunded { amount_cents: u64 },
}

fn review(p: &Payment) -> String {
    match p {
        Payment::Pending => String::from("kutilmoqda"),
        Payment::Authorized { amount_cents } => format!("bloklangan {amount_cents}"),
        Payment::Captured {
            amount_cents: big @ 1_000_000..,
            receipt,
        } => format!("katta to'lov {big} tiyin, chek {receipt}: qo'lda tekshirish"),
        Payment::Captured { receipt, .. } => format!("to'langan, chek {receipt}"),
        Payment::Refunded { amount_cents } if *amount_cents == 0 => {
            String::from("nol summali qaytarish: xato")
        }
        Payment::Refunded { amount_cents } => format!("qaytarildi {amount_cents}"),
    }
}

fn main() {
    let list = [
        Payment::Pending,
        Payment::Authorized { amount_cents: 500 },
        Payment::Captured {
            amount_cents: 2_500_000,
            receipt: 7001,
        },
        Payment::Captured {
            amount_cents: 12_500,
            receipt: 7002,
        },
        Payment::Refunded { amount_cents: 0 },
        Payment::Refunded {
            amount_cents: 12_500,
        },
    ];
    for p in &list {
        println!("{}", review(p));
    }

    let captured = list
        .iter()
        .filter(|p| matches!(p, Payment::Captured { .. }))
        .count();
    println!("captured soni: {captured}");
}
```

```text
kutilmoqda
bloklangan 500
katta to'lov 2500000 tiyin, chek 7001: qo'lda tekshirish
to'langan, chek 7002
nol summali qaytarish: xato
qaytarildi 12500
captured soni: 2
```

- `Payment::Authorized { amount_cents }` - maydonlarni nom bilan bog'lash; keraksizlari `..` bilan tashlab ketiladi.
- `amount_cents: big @ 1_000_000..` - `@` bilan qiymatni oraliqqa solishtirib, bir vaqtda `big` nomiga bog'laydi. Oraliq pattern `1_000_000..` "bu va undan katta" degani.
- `Payment::Refunded { amount_cents } if *amount_cents == 0` - guard: pattern moslashgandan keyin qo'shimcha shart tekshiriladi. Guard compiler uchun to'liqlikni buzadi: u guard'li arm'ni "ehtimol mos kelmaydi" deb hisoblaydi, shuning uchun keyingi guard'siz `Refunded` arm'i majburiy.
- `matches!(p, Payment::Captured { .. })` - bitta variantni tekshirishning qisqa yozuvi. Misoldagi `|p| ...` closure (nomsiz funksiya) va `.iter().filter(..).count()` iterator zanjiri 41-43-darslarda batafsil; bu yerda ular faqat "shartga mos elementlarni sanash" uchun ishlatilgan.

### &mut self bilan o'tish: mem::replace

`self` bilan o'tish har doim ham qulay emas: holat boshqa struct'ning maydoni bo'lsa (`order.payment`), uni `self` bilan olib chiqish uchun butun struct'ni ko'chirish kerak bo'lardi. Bunday joyda `&mut self` metodi holatni joyida almashtiradi. Muammo: `&mut` orqali enum ichidagi ma'lumotni (masalan, `String`) egalik bilan chiqarib olib bo'lmaydi (E0507, 19-dars). Yechim: `mem::replace` eski holatni chiqarib oladi, joyiga vaqtincha `Pending` qo'yadi, keyin yangi holat yoziladi:

```rust run
use std::mem;

#[derive(Debug)]
enum Payment {
    Pending,
    Authorized { amount_cents: u64 },
    Captured { amount_cents: u64, receipt: u32 },
}

impl Payment {
    fn capture(&mut self, receipt: u32) -> bool {
        // Vaqtincha Pending qo'yib, eski holatni egalik bilan olamiz
        match mem::replace(self, Payment::Pending) {
            Payment::Authorized { amount_cents } => {
                *self = Payment::Captured {
                    amount_cents,
                    receipt,
                };
                true
            }
            other => {
                // Mos kelmadi: eski holatni joyiga qaytaramiz
                *self = other;
                false
            }
        }
    }
}

fn main() {
    let mut p = Payment::Authorized { amount_cents: 500 };
    println!("{} {p:?}", p.capture(9001));
    println!("{} {p:?}", p.capture(9002));
}
```

```text
true Captured { amount_cents: 500, receipt: 9001 }
false Captured { amount_cents: 500, receipt: 9001 }
```

Ikkinchi chaqiruvda `Captured` holatida `capture` ma'nosiz, shuning uchun `other => { *self = other; false }` arm'i eski holatni joyiga qaytaradi va `false` beradi. Bu qadamni unutish holatni jimgina `Pending`ga aylantirib yuborardi: kompilyator buni ushlamaydi, chunki ikkala yozuv ham tip jihatdan to'g'ri. Shu sababli bu usul `self` bilan o'tishdan ko'ra ko'proq ehtiyotkorlik talab qiladi. `Pending` bu yerda faqat "joy band" vazifasini bajaradi (placeholder); agar enum'da tabiiy bo'sh variant bo'lmasa, holatni `Option<Payment>` ichida saqlab, `take()` ishlatish (19-dars) toza chiqadi.

### Chegarada validatsiya: bazadagi qator

Tashqi tizim (baza, JSON) holatni ko'pincha "status matni + ixtiyoriy ustunlar" shaklida beradi, ya'ni aynan bool/Option yondashuvi. Enum'ga aylantirish chegarada bir marta qilinadi va ma'nosiz kombinatsiyalar shu yerda rad etiladi:

```rust run
#[derive(Debug)]
enum Payment {
    Pending,
    Authorized { amount_cents: u64 },
    Captured { amount_cents: u64, receipt: u32 },
}

// Bazadagi qator: status matni va ixtiyoriy ustunlar
fn from_row(status: &str, amount: Option<u64>, receipt: Option<u32>) -> Option<Payment> {
    match (status, amount, receipt) {
        ("pending", None, None) => Some(Payment::Pending),
        ("authorized", Some(amount_cents), None) => Some(Payment::Authorized { amount_cents }),
        ("captured", Some(amount_cents), Some(receipt)) => Some(Payment::Captured {
            amount_cents,
            receipt,
        }),
        _ => None,
    }
}

fn main() {
    println!("{:?}", from_row("authorized", Some(500), None));
    println!("{:?}", from_row("captured", Some(500), Some(9001)));
    println!("{:?}", from_row("captured", Some(500), None));
    println!("{:?}", from_row("refunded", None, None));
}
```

```text
Some(Authorized { amount_cents: 500 })
Some(Captured { amount_cents: 500, receipt: 9001 })
None
None
```

`match` uchta qiymatdan iborat tuple ustida ishlaydi: `("captured", Some(a), Some(r))` faqat to'liq ma'lumotli qatorga mos keladi. Chek raqamisiz `captured` qator ham, noma'lum `refunded` status ham `None` beradi: nomaqbul qator dastur ichkarisiga kirmaydi. Shu nuqtadan keyin butun kod faqat to'g'ri `Payment` qiymatlari bilan ishlaydi. `None` o'rniga nima uchun rad etilganini aytish kerak bo'lsa, `Result` kerak (31-dars); hozircha bu funksiya shaklini ko'rsatadi.

### Evolyutsiya: yangi variant qo'shish

Enum'ning katta foydasi: yangi variant (`Disputed`) qo'shilganda compiler wildcard'siz yozilgan har bir match'ni xato bilan ko'rsatadi (22-darsdagi E0004). Bu refactoring uchun xavfsizlik to'ri. Kutubxona yozayotganingizda esa teskari muammo bor: variant qo'shish tashqi foydalanuvchilar kodini buzadi (ularning match'lari to'liq emas bo'lib qoladi). Reference'dagi `#[non_exhaustive]` atributi shuning uchun mavjud: enum'ga qo'yilsa, boshqa crate'dagi match `_` arm'ini yozishga majbur bo'ladi va siz keyinroq variant qo'shishingiz semver bo'yicha buzuvchi o'zgarish bo'lmaydi (37-dars). O'z crate ichida atribut ta'sir qilmaydi.

Bu darsning g'oyasi API guidelines'dagi C-CUSTOM-TYPE qoidasi bilan mos: `Widget::new(true, false)` o'rniga `Widget::new(Small, Round)`. `bool` va `Option`ning ko'p talqini bor, maxsus enum esa ma'noni tip nomiga yozadi va keyinroq `ExtraLarge` kabi variant qo'shishga imkon beradi.

## Misol: buyurtma holati mashinasi

Mashq (pastdagi topshiriq) aynan shu naqshni buyurtma uchun takrorlaydi. Qadamlar: bool va Option maydonlarni sanang, ularning ma'noli kombinatsiyalarini yozing, har biriga variant bering va variantga faqat shu holatda kerak bo'lgan ma'lumotni joylang. `Shipped { tracking }` va `Delivered { tracking, signed_by }` ichidagi `tracking` ikki variantda takrorlanadi, bu normal: har variantning maydoni mustaqil. Agar takror ko'paysa, umumiy qismini alohida struct'ga ajratib, enum variantlari ichida shu struct'ni saqlash mumkin (`Shipped(ShipInfo)`).

Yana bir variant: "holat" ma'lumotini tip parametri bilan kodlash (typestate naqshi: `Order<Created>`, `Order<Shipped>`). Unda noto'g'ri o'tish compile vaqtida metodning yo'qligi bilan to'xtatiladi. Bu usul kuchli, lekin generics va `PhantomData`ni talab qiladi (25-dars); holat runtime ma'lumotiga (masalan, bazadan o'qilgan qator) bog'liq bo'lsa, odatda oddiy enum qulay, chunki tip parametri faqat compile vaqtida ma'lum holat uchun ishlaydi.

## Qachon qo'llamaslik kerak

Hamma kombinatsiya ma'noli bo'lsa, enum qiymat qo'shmaydi. Masalan, `is_active` va `is_admin` mustaqil: to'rtta kombinatsiyaning hammasi mavjud, ikki bool aynan to'g'ri model. Bunday joyda to'rt variantli enum ("ActiveAdmin", "ActiveUser", ...) faqat kodni ko'paytiradi.

Ikkinchi chegara: ortogonal o'qlar. Agar holat ikki mustaqil o'qdan iborat bo'lsa (masalan, to'lov holati va yetkazish holati), bitta enum kombinatsiyalarni ko'paytirib yuboradi (4 x 4 = 16 variant). Ikkita alohida enum maydoni yaxshiroq. Uchinchi: holatlar tashqi tizimdan keladigan bo'lsa (bazadagi satr, JSON), enum'ga aylantirish chegarasida validatsiya kerak bo'ladi; noto'g'ri qiymat bu yerda xato bo'lib chiqishi kerak, jimgina enum'ning biror varianti sifatida talqin qilinmasligi kerak. To'rtinchisi: juda ko'p variant va har birida katta ma'lumot bo'lsa, enum hajmi eng katta variant bilan belgilanadi (22-dars), shuning uchun kam uchraydigan katta variantni `Box` ichiga olish (45-dars) kerak bo'lishi mumkin.

## Boshqa tillar bilan: TypeScript va Go

TypeScript'da discriminated union xuddi shu g'oyani beradi (`{ status: "captured", amount: number } | { status: "pending" }`) va `switch (p.status)` ichida tip tor bo'ladi. Farq: `never` bilan to'liqlikni tekshirish uchun qo'shimcha kod yozish kerak, ma'lumotni to'g'ridan-to'g'ri o'zgartirib yuborish mumkin (`p.status = "refunded"` amount'siz) va eski reference'lar yashab qoladi. Go'da enum yo'q: odatda `iota` konstantalari va bitta struct ishlatiladi, ya'ni bool'li yondashuvning o'zi, `switch` esa to'liqlikni tekshirmaydi (faqat linter'lar). Shu sababli Rust'dagi bu naqsh Go dasturchisi uchun eng sezilarli yutuqlardan biri: holat mashinasi tip tizimida tekshiriladi.

## Xulosa

- Bayroq maydonlari ko'p kombinatsiyani ifodalaydi (n ta bool uchun 2^n), ularning ko'pi ma'nosiz; bu qoidalar tipdan tashqarida qo'lda tekshiriladi.
- Enum faqat ma'noli holatlarni ifodalaydi va har variantga faqat shu holatga tegishli ma'lumotni biriktiradi. Boshqa variantning maydoniga kirish compiler xatosi (E0609).
- Holat o'tishi `self` bilan qiymatni oladi va yangi holat qaytaradi; eski holatni qayta ishlatish E0382 bilan to'xtatiladi.
- `match (holat, hodisa)` ruxsat etilgan o'tishlarni jadval kabi ko'rsatadi; guard (`if`), `@` va `..` pattern'lari biznes qoidalarni ifodalaydi.
- Yangi variant qo'shilganda wildcard'siz match'lar xato beradi: refactoring xavfsiz. Kutubxona API'sida `#[non_exhaustive]` tashqi match'lardan `_`ni talab qilib, evolyutsiyani semver buzmasdan saqlaydi.
- Hamma kombinatsiya ma'noli bo'lsa yoki o'qlar ortogonal bo'lsa, bool yoki alohida enum maydonlari yaxshiroq.
