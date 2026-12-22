---
n: 47
slug: weak-va-sikllar
title: "Weak, reference sikllari va daraxt/graf tuzilmalari"
summary: "Rc sikllari nega xotira oqishiga olib keladi (va nega bu 'safe'), Weak<T> strong count'ga hissa qo'shmasdan qanday kuzatadi, upgrade() nima uchun Option qaytaradi, parent pointer'li daraxtni Weak bilan qurish va indekslarga asoslangan alternativalar."
duration: 45
sources:
  - id: rust-book
    note: "Smart Pointers bobi: Reference Cycles Can Leak Memory bo'limi (Rc sikli, Weak<T>, daraxt va parent reference'i)"
  - id: rust-std
    note: "std::rc hujjati: Weak, downgrade, upgrade, weak_count, Rc::new_cyclic; Rc hujjatidagi Cycles bo'limi"
  - id: rust-nomicon
    note: "Leaking bo'limi: xotirani oqizish xavfsiz (mem::forget va Rc sikllari), memory safety va leak farqi"
quiz:
  - q: "Ikkita Rc bir-birini ushlaydi (a -> b va b -> a). Ikkalasining o'zgaruvchisi scope'dan chiqdi. Nima bo'ladi?"
    options:
      - "Count 1 da qoladi: ikkalasi ham bo'shatilmaydi, xotira oqadi"
      - "Rust sikl detektori havolalarni topib, ikkalasini ham bo'shatadi"
      - "Borrow checker siklni aniqlab, kompilyatsiya xatosi beradi"
      - "Har biri ikkinchisini drop qiladi va dastur double free bilan yiqiladi"
    answer: 0
    explain: "Rc faqat sanash bilan ishlaydi, sikl detektori yo'q. Har bir Rc'ni ikkinchisi ushlab turadi, shuning uchun hisoblagich 0 ga yetmaydi va Drop chaqirilmaydi. Rust xotira oqishini xavfsiz deb hisoblaydi (use-after-free yoki data race emas); bu mantiqiy xato."
  - q: "`Weak<T>` strong count'ga qanday ta'sir qiladi?"
    options:
      - "Oshiradi: `Weak` ham `Rc` kabi qiymatni o'zi drop bo'lguncha ushlab turadi"
      - "Kamaytiradi: `downgrade` mavjud strong havolani weak havolaga aylantirib yuboradi"
      - "Ta'sir qilmaydi: `Weak`lar strong'dan alohida weak count'da sanaladi"
      - "Nolga tushiradi: `Weak` yaratilgach, qiymat keyingi qatorda bo'shatiladi"
    answer: 2
    explain: "Rc::downgrade weak count'ni oshiradi, strong'ni emas. Qiymat (T) strong 0 bo'lganda drop qilinadi; heap bloki (boshqaruv ma'lumoti) weak 0 bo'lganda qaytariladi. Shuning uchun Weak sikl hosil qilmaydi."
  - q: "Nega `Weak::upgrade()` `Option<Rc<T>>` qaytaradi?"
    options:
      - "Compiler chaqiruvchini `match` yozishga majburlash uchun, qiymat doim bor"
      - "Qiymat allaqachon bo'shatilgan bo'lishi mumkin: unda `None`"
      - "`Weak` qiymatni saqlamaydi: `upgrade` uni qayta yaratolmasa `None`"
      - "Boshqa thread qiymatni lock qilgan bo'lsa, kutmasdan `None` qaytadi"
    answer: 1
    explain: "Weak qiymatni tirik ushlab turmaydi, shuning uchun u dangling bo'lishi mumkin. upgrade buni tip darajasida ifodalaydi: None bo'lsa qiymat yo'q, Some(rc) bo'lsa u rc ushlab turgan paytda xavfsiz."
  - q: "Daraxt tugunida `parent: RefCell<Weak<Node>>` va `children: RefCell<Vec<Rc<Node>>>`. Nega aynan bunday?"
    options:
      - "Ikkalasi ham `Rc` bo'lsa, compiler siklni ko'rib, tipni rad etadi"
      - "`Weak` `Rc`dan tezroq, otaga esa bolalarga qaraganda ko'proq murojaat qilinadi"
      - "`Vec<Weak<Node>>` mumkin emas, `RefCell` ichidagi `parent` esa `Weak` bo'lishi shart"
      - "Ota bolalarga egalik qiladi, bola esa otani faqat kuzatadi: sikl yo'q"
    answer: 3
    explain: "Egalik yo'nalishi yuqoridan pastga (ota -> bola). Teskari yo'nalish (bola -> ota) strong bo'lsa sikl hosil bo'lardi. Weak teskari havolani sikl yaratmasdan beradi. Ota yo'qolsa, bolaning parent.upgrade() None qaytaradi."
  - q: "`child.parent.borrow().name` (parent: RefCell<Weak<Node>>) nega kompilyatsiya bo'lmaydi?"
    options:
      - "`Weak`da `name` yo'q (E0609): avval `upgrade()` kerak"
      - "`borrow()` natijasidan maydon o'qilmaydi: `borrow_mut()` kerak"
      - "`name` private: ota tugun maydonlari boladan ko'rinmaydi"
      - "`Weak` `Clone` emas, `borrow()` esa undan nusxa oladi"
    answer: 0
    explain: "borrow() Ref<Weak<Node>> beradi; Weak<Node> da name maydoni yo'q. Weak orqali qiymatga kirish uchun upgrade() chaqiriladi: `child.parent.borrow().upgrade().map(|p| p.name.clone())`."
  - q: "Rc/Weak daraxtiga muqobil sifatida indekslarga asoslangan tuzilma (Vec<Node> + parent: Option<usize>) qachon mantiqli?"
    options:
      - "Hech qachon: indekslar `unsafe` talab qiladi va xotira xavfsizligini buzadi"
      - "Daraxt thread'lar orasida bo'lishilganda: indekslar `Vec`ni avtomatik `Sync` qiladi"
      - "Daraxt kichik bo'lib, tugunlar mustaqil egalarga ega bo'lishi kerak bo'lganda"
      - "Tugunlar ko'p bo'lib bitta arena'da yashasa: Rc sikli ham, `RefCell` ham kerak bo'lmaydi"
    answer: 3
    explain: "Arena yondashuvi egalikni bitta kolleksiyaga beradi, havolalar esa indeks (Copy). Sikllar xotira oqishiga olib kelmaydi, borrow checker oddiy qoidalar bilan ishlaydi. Kamchilik: indeks tugun o'chirilganda yaroqsiz bo'lib qolishi mumkin va u tip tizimi tomonidan tekshirilmaydi."
task:
  title: "Parent pointer'li daraxt: Weak bilan"
  prompt: |
    Avtopark tashkiloti daraxt: hudud -> depo -> mashina. Har tugun o'z bolalariga egalik qiladi (`Rc`), otasini esa faqat kuzatadi (`Weak`). Starter kompilyatsiya bo'ladi, lekin funksiyalar bo'sh. Testlarga va tip ta'rifiga tegmang.

    1. `add_child(parent, child)`: bolani otaning `children` ro'yxatiga qo'shadi va bolaning `parent` ini otaga `Weak` bilan ulaydi (sikl hosil bo'lmasin).
    2. `depth(node)`: tugundan ildizgacha nechta ota borligi (ildiz uchun 0).
    3. `parent_name(node)`: ota nomi (`Option<String>`), ota yo'qolgan yoki mavjud bo'lmasa `None`.
  lang: rust
  starter: |
    use std::cell::RefCell;
    use std::rc::{Rc, Weak};

    struct Node {
        name: String,
        parent: RefCell<Weak<Node>>,
        children: RefCell<Vec<Rc<Node>>>,
    }

    fn new_node(name: &str) -> Rc<Node> {
        Rc::new(Node {
            name: name.to_string(),
            parent: RefCell::new(Weak::new()),
            children: RefCell::new(Vec::new()),
        })
    }

    fn add_child(parent: &Rc<Node>, child: Rc<Node>) {
        // TODO: parent'ni Weak qilib child.parent ga yozing, child'ni children'ga qo'shing
        let _ = (parent, child);
    }

    fn depth(node: &Rc<Node>) -> usize {
        // TODO: parent.upgrade() zanjiri bo'ylab yuring
        let _ = node;
        0
    }

    fn parent_name(node: &Rc<Node>) -> Option<String> {
        // TODO
        let _ = node;
        None
    }

    fn main() {
        let region = new_node("Toshkent");
        let depot = new_node("Chilonzor");
        add_child(&region, Rc::clone(&depot));
        println!("{} {:?}", depth(&depot), parent_name(&depot));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn depth_counts_ancestors() {
            let region = new_node("Toshkent");
            let depot = new_node("Chilonzor");
            let truck = new_node("AB-101");
            add_child(&region, Rc::clone(&depot));
            add_child(&depot, Rc::clone(&truck));
            assert_eq!(depth(&region), 0);
            assert_eq!(depth(&depot), 1);
            assert_eq!(depth(&truck), 2);
        }

        #[test]
        fn no_cycle_in_counts() {
            let region = new_node("Toshkent");
            let depot = new_node("Chilonzor");
            add_child(&region, Rc::clone(&depot));
            assert_eq!(Rc::strong_count(&region), 1);
            assert_eq!(Rc::weak_count(&region), 1);
            assert_eq!(Rc::strong_count(&depot), 2);
        }

        #[test]
        fn parent_disappears() {
            let depot = new_node("Chilonzor");
            {
                let region = new_node("Toshkent");
                add_child(&region, Rc::clone(&depot));
                assert_eq!(parent_name(&depot).as_deref(), Some("Toshkent"));
            }
            assert_eq!(parent_name(&depot), None);
            assert_eq!(depth(&depot), 0);
        }
    }
  solution: |
    use std::cell::RefCell;
    use std::rc::{Rc, Weak};

    struct Node {
        name: String,
        parent: RefCell<Weak<Node>>,
        children: RefCell<Vec<Rc<Node>>>,
    }

    fn new_node(name: &str) -> Rc<Node> {
        Rc::new(Node {
            name: name.to_string(),
            parent: RefCell::new(Weak::new()),
            children: RefCell::new(Vec::new()),
        })
    }

    fn add_child(parent: &Rc<Node>, child: Rc<Node>) {
        *child.parent.borrow_mut() = Rc::downgrade(parent);
        parent.children.borrow_mut().push(child);
    }

    fn depth(node: &Rc<Node>) -> usize {
        match node.parent.borrow().upgrade() {
            Some(p) => 1 + depth(&p),
            None => 0,
        }
    }

    fn parent_name(node: &Rc<Node>) -> Option<String> {
        node.parent.borrow().upgrade().map(|p| p.name.clone())
    }

    fn main() {
        let region = new_node("Toshkent");
        let depot = new_node("Chilonzor");
        add_child(&region, Rc::clone(&depot));
        println!("{} {:?}", depth(&depot), parent_name(&depot));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn depth_counts_ancestors() {
            let region = new_node("Toshkent");
            let depot = new_node("Chilonzor");
            let truck = new_node("AB-101");
            add_child(&region, Rc::clone(&depot));
            add_child(&depot, Rc::clone(&truck));
            assert_eq!(depth(&region), 0);
            assert_eq!(depth(&depot), 1);
            assert_eq!(depth(&truck), 2);
        }

        #[test]
        fn no_cycle_in_counts() {
            let region = new_node("Toshkent");
            let depot = new_node("Chilonzor");
            add_child(&region, Rc::clone(&depot));
            assert_eq!(Rc::strong_count(&region), 1);
            assert_eq!(Rc::weak_count(&region), 1);
            assert_eq!(Rc::strong_count(&depot), 2);
        }

        #[test]
        fn parent_disappears() {
            let depot = new_node("Chilonzor");
            {
                let region = new_node("Toshkent");
                add_child(&region, Rc::clone(&depot));
                assert_eq!(parent_name(&depot).as_deref(), Some("Toshkent"));
            }
            assert_eq!(parent_name(&depot), None);
            assert_eq!(depth(&depot), 0);
        }
    }
  solutionNotes: |
    - `Rc::downgrade(parent)` `Weak<Node>` yaratadi: weak count oshadi, strong count o'zgarmaydi. Shuning uchun `region` ning strong count'i 1 qoladi (testda), sikl hosil bo'lmaydi.
    - `child.parent.borrow_mut()` `RefCell` ni vaqtincha o'zgartiradi; `parent.children.borrow_mut().push(child)` bolani ota ro'yxatiga qo'shadi (`child` ko'chiriladi, chaqiruvchi esa `Rc::clone` bilan o'z nusxasini saqlaydi).
    - `depth` rekursiv: `upgrade()` `Some(p)` bersa ota bor, davom etamiz; `None` bo'lsa ildiz (yoki ota yo'qolgan). `borrow()` natijasi `match` ifodasi oxirigacha ushlanadi, lekin chuqurroq rekursiyada boshqa `borrow_mut()` bo'lmagani uchun xavfsiz.
    - `parent_name` ota drop bo'lgandan keyin `None` qaytaradi: `upgrade()` strong count 0 bo'lganini biladi. Bu Weak'ning asosiy xatti-harakati: u dangling pointer emas, tekshiriladigan havola.
  checklist:
    - "`add_child` otani `Rc::downgrade` bilan ulaydi va bolani `children` ga qo'shadi"
    - "Ota `strong_count` 1 qoladi, `weak_count` bolalar soniga teng (sikl yo'q)"
    - "`depth` ildiz uchun 0, avlodlar uchun to'g'ri chuqurlik"
    - "`parent_name` ota drop bo'lgandan keyin `None` qaytaradi"
    - "Uchala test o'tadi"
---

## Muammo

46-darsda `Rc` ko'p egalikni berdi, `RefCell` esa o'zgartirishni. Ikkalasini birlashtirib, o'zingizni ma'lumotlar grafi qura oladigan his qilasiz: har tugun qo'shnilariga `Rc` bilan ishora qilsin. Lekin tez orada sikl paydo bo'ladi: daraxtda ota bolalarni ushlaydi, bola otani ushlasa, ikkalasi bir-birini abadiy tirik saqlaydi. Natija: dastur ishlaydi, panic yo'q, lekin xotira hech qachon bo'shatilmaydi. Uzoq ishlaydigan servisda bu "sekin xotira oqishi" bo'lib, kunlar o'tib OOM bilan tugaydi.

Bu darsda sikl muammosining aniq mexanizmi ko'riladi, `Weak<T>` uni qanday hal qilishi, va parent pointer'li daraxt (avtopark ierarxiyasi: hudud, depo, mashina) qanday quriladi. Shuningdek, Rust jamoasi ko'pincha tavsiya qiladigan muqobil: havolalar o'rniga indekslar.

## Asosiy g'oya

### Rc sikli xotirani oqizadi

`Rc` qiymatni strong count 0 ga tushganda bo'shatadi. Ikki tugun bir-birini `Rc` bilan ushlasa, har birining count'i kamida 1 bo'lib qoladi: tashqi o'zgaruvchilar scope'dan chiqqanda ham, ichki havola qolgan. Sikl detektori yo'q, `Rc` faqat sanaydi. Quyidagi dastur ikkita holatni solishtiradi: sikl bo'lmagan zanjir va sikl. `Drop` har tugun bo'shatilganda xabar chop etadi.

```rust run
use std::cell::RefCell;
use std::rc::Rc;

struct Station {
    name: &'static str,
    peer: RefCell<Option<Rc<Station>>>,
}

impl Drop for Station {
    fn drop(&mut self) {
        println!("  {} bo'shatildi", self.name);
    }
}

fn station(name: &'static str) -> Rc<Station> {
    Rc::new(Station {
        name,
        peer: RefCell::new(None),
    })
}

fn main() {
    println!("1) zanjir (sikl yo'q):");
    {
        let a = station("A");
        let b = station("B");
        *a.peer.borrow_mut() = Some(Rc::clone(&b));
        println!("  a={} b={}", Rc::strong_count(&a), Rc::strong_count(&b));
    }

    println!("2) sikl:");
    {
        let c = station("C");
        let d = station("D");
        *c.peer.borrow_mut() = Some(Rc::clone(&d));
        *d.peer.borrow_mut() = Some(Rc::clone(&c));
        println!("  c={} d={}", Rc::strong_count(&c), Rc::strong_count(&d));
    }
    println!("blok tugadi, C va D bo'shatilmadi");
}
```

```text
1) zanjir (sikl yo'q):
  a=1 b=2
  A bo'shatildi
  B bo'shatildi
2) sikl:
  c=2 d=2
blok tugadi, C va D bo'shatilmadi
```

Birinchi holat: `a` ning count'i 1, `b` niki 2 (`b` o'zgaruvchisi va `a.peer`). Blok oxirida o'zgaruvchilar teskari tartibda drop bo'ladi: `b` o'zgaruvchisi (count 2 dan 1 ga), keyin `a` (count 0), shu zahoti `A` bo'shatiladi va uning `peer` maydoni ham drop bo'lib, `B` ning count'i 0 ga tushadi. Ikkala xabar chop etildi. Ikkinchi holatda esa `c` va `d` ning count'lari 2, blok oxirida o'zgaruvchilar drop bo'lgach har birida 1 qoladi (ikkinchisining `peer` i ushlab turibdi), 0 ga hech qachon yetmaydi: "bo'shatildi" xabarlari yo'q. Xotira dastur oxirigacha (aslida abadiy) band.

Bu xato Rust'da "xavfsiz": xotira xavfsizligi (use-after-free, data race yo'q) buzilmaydi, faqat resurs qaytmaydi. Nomicon "Leaking" bo'limi buni ochiq aytadi: leak xavfsiz, hatto `mem::forget` ham xavfsiz funksiya. Shuning uchun sikl kompilyatsiya vaqtida ham, run-time'da ham xato bermaydi: uni o'zingiz ko'ra bilishingiz kerak.

### Weak: tirik ushlab turmaydigan havola

`Weak<T>` `Rc<T>` dan `Rc::downgrade(&rc)` bilan olinadi. U ma'lumotga ishora qiladi, lekin strong count'ga hissa qo'shmaydi: alohida weak count'da sanaladi. Qiymat (`T`) strong count 0 bo'lganda drop qilinadi, Weak bo'lsa ham. Heap blokining o'zi (boshqaruv ma'lumotlari) esa weak count 0 bo'lganda qaytariladi. Natijada Weak sikl yasamaydi.

Weak orqali qiymatga `upgrade()` bilan kiriladi: u `Option<Rc<T>>` qaytaradi. Qiymat hali tirik bo'lsa `Some(rc)` (yangi strong ref, count +1), allaqachon bo'shatilgan bo'lsa `None`. Bu Weak'ning asosiy g'oyasi: dangling pointer tip darajasida tekshiriladigan holat, `Option` ni tekshirmasdan qiymatga yetib bo'lmaydi. `Weak::new()` esa hech narsaga ishora qilmaydigan bo'sh Weak (allocation yo'q): u doim `None` beradi, yangi tugunda "ota hali yo'q" holati uchun qulay.

Qoida: egalik yo'nalishi bitta tomonga (masalan, ota -> bola) `Rc`, teskari yo'nalish (bola -> ota) `Weak`. Hudud depolarga, depo mashinalarga egalik qiladi, mashina esa depoga faqat ishora qiladi: depo yo'qolsa, mashina buni `upgrade() == None` orqali biladi.

## Chuqurroq: parent pointer'li daraxt

Daraxt tugunida `parent: RefCell<Weak<Node>>` va `children: RefCell<Vec<Rc<Node>>>`. `RefCell` chunki tugun yaratilgandan keyin (ota/bola ulanganda) o'zgaradi, `Rc` esa ichini faqat `&` bilan ko'rsatadi (46-dars).

```rust run
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Node {
    name: String,
    parent: RefCell<Weak<Node>>,
    children: RefCell<Vec<Rc<Node>>>,
}

impl Drop for Node {
    fn drop(&mut self) {
        println!("  {} bo'shatildi", self.name);
    }
}

fn new_node(name: &str) -> Rc<Node> {
    Rc::new(Node {
        name: name.to_string(),
        parent: RefCell::new(Weak::new()),
        children: RefCell::new(Vec::new()),
    })
}

fn add_child(parent: &Rc<Node>, child: Rc<Node>) {
    *child.parent.borrow_mut() = Rc::downgrade(parent);
    parent.children.borrow_mut().push(child);
}

fn path(node: &Rc<Node>) -> String {
    match node.parent.borrow().upgrade() {
        Some(p) => format!("{} / {}", path(&p), node.name),
        None => node.name.clone(),
    }
}

fn main() {
    let region = new_node("Toshkent");
    let depot = new_node("Chilonzor");
    let truck = new_node("AB-101");
    add_child(&depot, Rc::clone(&truck));
    add_child(&region, Rc::clone(&depot));

    println!("{}", path(&truck));
    println!(
        "region: strong={} weak={}",
        Rc::strong_count(&region),
        Rc::weak_count(&region)
    );
    println!(
        "depot: strong={} weak={}",
        Rc::strong_count(&depot),
        Rc::weak_count(&depot)
    );

    drop(region);
    println!("region tashlandi");
    println!(
        "depot ota: {:?}",
        depot.parent.borrow().upgrade().map(|p| p.name.clone())
    );
    println!("{}", path(&truck));
}
```

```text
Toshkent / Chilonzor / AB-101
region: strong=1 weak=1
depot: strong=2 weak=1
  Toshkent bo'shatildi
region tashlandi
depot ota: None
Chilonzor / AB-101
  Chilonzor bo'shatildi
  AB-101 bo'shatildi
```

Natijani o'qiymiz. `path` har tugundan `upgrade()` bilan ildizgacha ko'tariladi: yo'l "Toshkent / Chilonzor / AB-101". `region` ning strong count'i 1 (faqat o'zgaruvchi), weak 1 (`depot.parent`); `depot` ning strong 2 (o'zgaruvchi va `region.children`), weak 1 (`truck.parent`). Aynan shu sonlar siklsizlikni isbotlaydi: otaga hech kim `Rc` bilan egalik qilmaydi. `drop(region)` strong count'ni 0 ga tushirdi, "Toshkent bo'shatildi" chop etildi, shu bilan `region.children` ichidagi `depot` ning bitta strong ref'i ham qaytdi (2 dan 1 ga, shuning uchun `depot` hali tirik: `depot` o'zgaruvchisi bor). Shundan keyin `depot.parent.upgrade()` `None` beradi: ota yo'qolgan, `Weak` buni xavfsiz aytdi. Dastur oxirida `depot` va `truck` drop bo'ladi.

### Xato: Weak orqali to'g'ridan-to'g'ri kirish

Weak'dan maydonga to'g'ridan-to'g'ri kirishga urinish bu kodda ko'rinadi (Weak ichida `name` yo'q). Bu kod kompilyatsiya bo'lmaydi:

```rust
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Node {
    name: String,
    parent: RefCell<Weak<Node>>,
}

fn main() {
    let root = Rc::new(Node {
        name: "root".to_string(),
        parent: RefCell::new(Weak::new()),
    });
    let child = Rc::new(Node {
        name: "child".to_string(),
        parent: RefCell::new(Rc::downgrade(&root)),
    });
    println!("{}", child.parent.borrow().name);
}
```

```text
error[E0609]: no field `name` on type `Ref<'_, std::rc::Weak<Node>>`
  --> src/main.rs:18:42
   |
18 |     println!("{}", child.parent.borrow().name);
   |                                          ^^^^ unknown field
```

Xabar "`Ref<'_, Weak<Node>>` da name maydoni yo'q" deydi: `borrow()` `RefCell` ning guard'ini (`Ref`) beradi, uning ichida esa `Weak<Node>`, `Node` emas. `Weak` qiymatga bevosita kirish bermaydi. To'g'ri yozuv: `child.parent.borrow().upgrade().map(|p| p.name.clone())`: `upgrade()` `Option<Rc<Node>>`, ichidagiga `Rc` orqali kiriladi. Bu Rust'ning to'g'ri xatti-harakati: qiymat o'chgan bo'lishi mumkin, shuning uchun `Option` ni tekshirmasdan o'qib bo'lmaydi.

## Misol: ikki tomonlama havola va o'zini ko'rsatuvchi tugun

Boshida ko'rgan `Station` sikl misolini `Weak` bilan tuzatamiz. Yagona o'zgarish: `peer` endi `Rc` emas, `Weak`. Ikkinchi qismda `Rc::new_cyclic` bilan tugun yaratilish paytida o'ziga `Weak` ushlaydi: bu o'zini ko'rsatuvchi tuzilmalar uchun (masalan, obyekt o'zining `Rc` nusxasini callback'ga bera olsin).

```rust run
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Station {
    name: &'static str,
    peer: RefCell<Weak<Station>>,
}

impl Drop for Station {
    fn drop(&mut self) {
        println!("  {} bo'shatildi", self.name);
    }
}

fn station(name: &'static str) -> Rc<Station> {
    Rc::new(Station {
        name,
        peer: RefCell::new(Weak::new()),
    })
}

// Rc::new_cyclic: obyekt yaratilish paytida o'ziga Weak ushlaydi
struct Gauge {
    me: Weak<Gauge>,
    level: f32,
}

impl Gauge {
    fn new(level: f32) -> Rc<Gauge> {
        Rc::new_cyclic(|me| {
            println!("  yaratish paytida upgrade: {}", me.upgrade().is_none());
            Gauge {
                me: me.clone(),
                level,
            }
        })
    }

    fn handle(&self) -> Rc<Gauge> {
        self.me.upgrade().expect("Gauge tirik")
    }
}

fn main() {
    println!("1) ikki tomonlama havola, Weak bilan:");
    {
        let c = station("C");
        let d = station("D");
        *c.peer.borrow_mut() = Rc::downgrade(&d);
        *d.peer.borrow_mut() = Rc::downgrade(&c);
        println!(
            "  c: strong={} weak={}, d: strong={} weak={}",
            Rc::strong_count(&c),
            Rc::weak_count(&c),
            Rc::strong_count(&d),
            Rc::weak_count(&d)
        );
    }
    println!("blok tugadi");

    println!("2) new_cyclic:");
    let g = Gauge::new(0.75);
    let h = g.handle();
    println!(
        "  daraja={} strong={} bir xil blok: {}",
        h.level,
        Rc::strong_count(&g),
        Rc::ptr_eq(&g, &h)
    );
}
```

```text
1) ikki tomonlama havola, Weak bilan:
  c: strong=1 weak=1, d: strong=1 weak=1
  D bo'shatildi
  C bo'shatildi
blok tugadi
2) new_cyclic:
  yaratish paytida upgrade: true
  daraja=0.75 strong=2 bir xil blok: true
```

Birinchi qism: ikki tugun bir-biriga ishora qiladi, lekin har birining strong count'i 1 (faqat o'z o'zgaruvchisi), weak count'i 1 (qo'shnining `peer`i). Blok oxirida o'zgaruvchilar teskari tartibda drop bo'ladi: avval `d` (strong 1 dan 0 ga, shu zahoti "D bo'shatildi"), keyin `c`. Siklli variantda ikkala xabar umuman chiqmagan edi: `Rc` ni `Weak` ga almashtirish yagona farq. Bu dastur sikllarni sinash uchun shablon: xuddi shu `Drop` log'ini o'z tuzilmangizga qo'ying va oqishni ko'ring.

Ikkinchi qism: `Rc::new_cyclic` closure'ga qiymat yaratilmasdan oldin `&Weak<Gauge>` beradi. Closure ichida `upgrade()` hali `None` qaytaradi (chop etilgan `true`), chunki `Gauge` hali yo'q. Natijaviy `Gauge` o'ziga `Weak` ushlaydi, keyinchalik `handle()` `upgrade()` bilan o'z `Rc` nusxasini beradi (strong=2: `g` va `h`, `ptr_eq` true). Oddiy `Rc::new` bilan bu mumkin emas, chunki qiymat yaratilayotgan paytda o'z `Rc`'ini hali bilmaydi.

Sikl yo'qligini tekshirishning amaliy usuli: test yozing va strong/weak count'larni assert qiling (task shuni qiladi), yoki `Drop` ga log qo'ying. Tez-tez uchraydigan sikl manbalari: callback ro'yxatlari (obyekt callback'ga o'zini `Rc` bilan beradi, callback obyektni ushlaydi), kesh va observer'lar, ikki tomonlama bog'langan ro'yxatlar.

### Weak ning ikkinchi qo'llanishi: obunachilar ro'yxati

Weak faqat ota-bola uchun emas. Hodisa xabarlarini tarqatuvchi `Hub` obunachilarga egalik qilmasligi kerak: obunachi o'z hayotini o'zi boshqaradi, `Hub` esa "kim hali tirik" ni tekshirib xabar yuboradi. Agar `Hub` obunachini `Rc` bilan ushlasa, obunachi hech qachon bo'shatilmaydi (u yo'q bo'lgan taqdirda ham `Hub` uni tutib turaveradi), bu ham mantiqiy oqish. `Vec<Weak<Subscriber>>` bu muammoni yo'q qiladi.

```rust run
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Subscriber {
    name: &'static str,
    received: RefCell<Vec<String>>,
}

struct Hub {
    subscribers: Vec<Weak<Subscriber>>,
}

impl Hub {
    fn subscribe(&mut self, s: &Rc<Subscriber>) {
        self.subscribers.push(Rc::downgrade(s));
    }

    fn publish(&mut self, msg: &str) -> usize {
        // O'chgan obunachilarni ro'yxatdan tashlaymiz
        self.subscribers.retain(|w| w.strong_count() > 0);
        for w in &self.subscribers {
            if let Some(s) = w.upgrade() {
                s.received.borrow_mut().push(msg.to_string());
            }
        }
        self.subscribers.len()
    }
}

fn main() {
    let mut hub = Hub {
        subscribers: Vec::new(),
    };
    let panel = Rc::new(Subscriber {
        name: "panel",
        received: RefCell::new(Vec::new()),
    });
    let alarm = Rc::new(Subscriber {
        name: "alarm",
        received: RefCell::new(Vec::new()),
    });
    hub.subscribe(&panel);
    hub.subscribe(&alarm);

    println!("yetkazildi: {}", hub.publish("tezlik oshdi"));
    drop(alarm);
    println!("yetkazildi: {}", hub.publish("yoqilg'i kam"));
    println!("{}: {:?}", panel.name, panel.received.borrow());
}
```

```text
yetkazildi: 2
yetkazildi: 1
panel: ["tezlik oshdi", "yoqilg'i kam"]
```

`subscribe` faqat `Rc::downgrade` qiladi: `Hub` hech kimni tirik ushlab turmaydi. `publish` avval `retain(|w| w.strong_count() > 0)` bilan o'chgan obunachilarni ro'yxatdan tashlaydi (aks holda `Vec` o'lik `Weak`lar bilan to'lib boraveradi: qiymat allaqachon drop bo'lgan, lekin har bir `Weak` o'zining boshqaruv blokini tirik ushlab turadi va ro'yxat o'sishda davom etadi). Keyin har tirik obunachiga `upgrade()` bilan yangi `Rc` olib, ichki `RefCell` ga yozadi. `alarm` drop qilingandan keyin ikkinchi `publish` faqat bitta tirik obunachini topdi: o'lik yozuv avtomatik tozalandi. `upgrade()` natijasi `if let` ichida qisqa yashaydi, shuning uchun obunachi xabarni qabul qilish paytida o'chib qolmaydi. Eslatma: `strong_count() > 0` tekshiruvi va keyingi `upgrade()` orasida bitta thread'da hech narsa o'zgarmaydi, shuning uchun bu yerda poyga yo'q; ko'p thread'li `sync::Weak` da esa tekshiruvdan keyin ham `upgrade()` `None` berishi mumkin, shu sababli har doim `upgrade()` natijasini tekshiring, `strong_count` ga tayanib qaror qilmang.

## Qachon qo'llamaslik kerak

Graf yoki daraxt uchun `Rc<RefCell<Node>>` birinchi tanlov bo'lishi shart emas. Muqobil: tugunlarni bitta `Vec<Node>` da (arena) saqlash va havolalarni indeks (`usize`, yoki yangi `NodeId` tipi) bilan ifodalash. Bunda egalik bitta joyda (arena), havolalar `Copy` qiymat, sikl xotira oqishiga olib kelmaydi (hammasi arena bilan birga drop bo'ladi), `RefCell` run-time tekshiruvi kerak emas va cache'ga qulay. Kamchiliklari: tugunni o'chirish murakkabroq (indekslar yaroqsiz bo'lib qoladi, "generational index" yoki bo'sh joylar ro'yxati kerak) va indeksning to'g'riligini tip tizimi tekshirmaydi.

`Weak` o'zi bepul emas: `upgrade()` hisoblagichni o'zgartiradi, har tugun ikkita hisoblagich (strong, weak) ushlaydi, `RefCell` esa qo'shimcha holat va panic xavfi (46-dars). Ota-bola munosabati faqat pastga qarab o'qilsa (ildizdan bolalarga), bola otaga `Weak` ham saqlamasa bo'ladi: otani yurish davomida stack/argument sifatida uzating. Va thread'lar kerak bo'lsa `Rc`/`Weak` o'rniga `Arc`/`sync::Weak`, ularning xatti-harakati shu (51-dars).

Dasturda sikl borligini o'zingiz sezishingiz kerak: kompilyator ham, `Rc` ham ogohlantirmaydi. Uzoq ishlaydigan servislarda xotira o'sishini monitoring qiling (86-dars profiling).

## Boshqa tillar bilan: Python, Swift va C++

Python'ning reference counting'i `Rc` ga o'xshaydi, lekin CPython qo'shimcha sikl to'plovchiga (`gc` moduli) ega: sikllarni topib bo'shatadi, shuning uchun foydalanuvchi odatda xavotirlanmaydi. `weakref` moduli `Weak` ning to'g'ridan-to'g'ri analogi. Rust'da sikl to'plovchisi yo'q, shuning uchun `Weak` ni o'zingiz to'g'ri qo'yishingiz kerak. JavaScript va Go'da tracing GC sikllarni muammosiz bo'shatadi (`WeakRef` bor, lekin kam kerak).

Swift'ning ARC modeli Rust `Rc` ga eng yaqin: Swift ham sikllarni topmaydi, `weak` va `unowned` kalit so'zlari aynan shu muammo uchun mavjud. C++'da `std::shared_ptr` + `std::weak_ptr` juftligi xuddi shunday, `weak_ptr::lock()` esa `upgrade()` ga mos keladi (null yoki shared_ptr qaytaradi; Rust'da `Option` bilan tip darajasida majburiy tekshiriladi).

## Xulosa

- `Rc` sikllari (a -> b -> a) strong count'ni 0 ga tushirmaydi: xotira bo'shatilmaydi. Bu xavfsiz (UB emas), lekin oqish.
- `Weak<T>` `Rc::downgrade` bilan olinadi, strong count'ga hissa qo'shmaydi va qiymatni tirik ushlab turmaydi; `upgrade()` `Option<Rc<T>>` qaytaradi (qiymat o'chgan bo'lsa `None`).
- Egalik yo'nalishini tanlang: ota -> bola `Rc`, bola -> ota `Weak`. `Weak::new()` "hozircha ota yo'q" holati uchun.
- Weak orqali maydonga to'g'ridan-to'g'ri kirib bo'lmaydi (E0609): avval `upgrade()`.
- Sikl yo'qligini `strong_count` va `weak_count` testlari yoki `Drop` loglari bilan tekshiring.
- Muqobil: arena (`Vec<Node>`) va indekslar: sikl muammosi yo'q, `RefCell` kerak emas, lekin indeks yaroqliligini o'zingiz kuzatasiz.
