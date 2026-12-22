---
n: 40
slug: hashmap-btreemap
title: "HashMap, BTreeMap, HashSet va Entry API"
summary: "Kalit bo'yicha qidiruv kolleksiyalari: HashMap qanday hash qiladi (SipHash 1-3 va RandomState hozirgi default, kafolat emas), nega f64 kalit bo'la olmaydi, Entry API bitta qidiruvda qanday yangilaydi, BTreeMap tartib va oraliq so'rovlarni qanday beradi."
duration: 40
sources:
  - id: rust-std
    note: "HashMap hujjati: default hasher (SipHash 1-3, RandomState), SwissTable, Eq va Hash shartlari, logic error qoidasi, Entry API; BTreeMap hujjati: B-Tree Background bo'limi; std::collections modul hujjatidagi 'Use a HashMap when' va 'Use a BTreeMap when' ro'yxatlari"
  - id: rust-book
    note: "Common Collections bobi: Storing Keys with Associated Values in Hash Maps bo'limi"
  - id: perf-book
    note: "Hashing bo'limi: standart hasher va uni almashtirish haqida"
quiz:
  - q: "Kod: `let mut m: HashMap<f64, &str> = HashMap::new(); m.insert(41.31, \"Toshkent\");` Natija?"
    options:
      - "Kompilyatsiya bo'ladi: `f64` bitlari bo'yicha hash qilinadi va kalit topiladi"
      - "Kompilyatsiya xatosi: `f64` `Eq` va `Hash` emas, shu sabab `insert` mavjud emas"
      - "Kompilyatsiya bo'ladi, lekin `insert` kalit NaN emasligini tekshirib panic qiladi"
      - "Kompilyatsiya xatosi faqat kasr qismi bor literal uchun: `41.0` kalit sifatida o'tadi"
    answer: 1
    explain: "Kalit Eq va Hash talab qiladi. Ikkalasi ham f64 uchun yo'q, chunki NaN o'ziga teng emas: tenglik refleksiv bo'lmasa, hash jadvali qiymatni qayta topa olmasdi. Compiler E0599 beradi va f64: Eq, f64: Hash bajarilmaganini aytadi. Yechim: butun songa o'tkazish (masalan, mikrogradus) yoki tartiblangan wrapper."
  - q: "`*counts.entry(plate).or_insert(0) += 1;` ni `if counts.contains_key(..) { get_mut } else { insert }` dan afzal qiladigan asosiy sabab nima?"
    options:
      - "`entry` kalitni klonlamaydi va egaligini ham olmaydi, shu sabab arzonroq"
      - "`contains_key` va `get_mut` `HashMap`da eskirgan, `entry` ularning o'rnini bosgan"
      - "`entry` jadvalni yozuv davomida lock qiladi va sanashni thread-safe qiladi"
      - "`entry` kalitni bir marta hash qilib qidiradi, qo'lda yozilgan variant esa ikki marta"
    answer: 3
    explain: "Qo'lda variantda contains_key, keyin get_mut yoki insert: har biri hash hisoblaydi va jadvalni qidiradi. entry bir marta qidirib Occupied yoki Vacant holatini qaytaradi, or_insert esa shu joyga yozadi. Klonlash yoki thread-safety bilan bog'liq emas."
  - q: "HashMap<String, u32> da `map.get(\"AB-101\")` ishlaydi, vaholanki kalit tipi String, argument &str. Nega?"
    options:
      - "`String: Borrow<str>` bor va ikkalasining hash'i bir xil: yangi `String` kerak emas"
      - "Compiler `&str`ni yashirincha yangi `String`ga aylantirib, keyin qidiradi"
      - "`&String` va `&str` aslida bitta tip, shuning uchun konversiya umuman bo'lmaydi"
      - "`HashMap` `String` kalitni ichida `&str` ko'rinishida saqlab, shunday solishtiradi"
    answer: 0
    explain: "get<Q>(&self, k: &Q) where K: Borrow<Q>, Q: Hash + Eq. String: Borrow<str> va str hash'i String hash'i bilan bir xil bo'lishi shart. Shuning uchun qidirish uchun allocation kerak emas. Konversiyalar va Borrow haqida 27-darsda."
  - q: "Dasturingiz HashMap'dan iteratsiya qilib, natijani tartibli JSON sifatida chop etadi va testda matn bilan solishtiradi. Test ba'zan o'tadi, ba'zan yiqiladi. Sabab va yechim?"
    options:
      - "Release optimizatsiyasi JSON maydonlarini qayta tartiblaydi; uni o'chirish kerak"
      - "Testlar parallel ishlab, bitta `HashMap`ni buzadi; `--test-threads=1` kerak"
      - "`HashMap` tartibi tasodifiy; `BTreeMap` ishlatish yoki kalitlarni saralash kerak"
      - "Tartib `capacity`ga bog'liq; `with_capacity` berilsa, kiritish tartibi saqlanadi"
    answer: 2
    explain: "HashMap har instance'ga tasodifiy seed beradi (HashDoS'dan himoya) va hujjat tartibni aniqlanmagan deb hisoblaydi. Deterministik chiqish kerak bo'lsa BTreeMap, yoki kalitlarni yig'ib sort qilish."
  - q: "Vaqt bo'yicha tartiblangan o'lchovlardan '08:00 dan 09:00 gacha' oraliqni olish kerak. Qaysi kolleksiya tabiiy yechim?"
    options:
      - "HashMap<u32, T> va hamma kalitni filtrlash"
      - "HashSet<u32>"
      - "Vec<T>, kalit bo'yicha remove"
      - "BTreeMap<u32, T> va range(480..=540)"
    answer: 3
    explain: "BTreeMap kalitlarni tartibda saqlaydi, range() esa oraliqni O(log n) qidiruv va undan keyin elementlar bo'yicha yurish bilan beradi. HashMap'da oraliq so'rov yo'q: butun jadvalni aylanish va filtrlash kerak."
  - q: "`let v = map.get(&id); map.insert(new_id, 1); println!(\"{:?}\", v);` nega kompilyatsiya bo'lmaydi?"
    options:
      - "`v` map ichiga borrow; `insert` `&mut` so'raydi: E0502"
      - "`get` qiymatni map'dan move qilib oladi, keyingi `insert`da E0382"
      - "`insert` avval `v`ni o'chiradi, shuning uchun compiler E0499 beradi"
      - "`println!` `Option<&V>`ni chop eta olmaydi, avval `unwrap` shart"
    answer: 0
    explain: "get Option<&V> qaytaradi, u map'ni immutable qarzga oladi. insert &mut self talab qiladi va o'sishda ichki massivni ko'chirishi mumkin; reference osilib qolmasligi uchun compiler E0502 beradi. Qiymatni clone/copy qiling yoki reference tugagandan keyin yozing."
task:
  title: "Tezlik buzilishlari hisoboti"
  prompt: |
    Telemetriya paketidagi (`(vehicle_id, speed)`) o'lchovlardan ikkita hisobot kerak:

    1. `violations(readings, limit)`: har bir mashina uchun tezlik `limit` dan oshgan o'lchovlar soni. Natija mashina ID bo'yicha tartiblangan bo'lishi kerak (tartib barqaror, testda solishtiriladi). Buzilishi bo'lmagan mashinalar natijada bo'lmasin. Entry API ishlating.
    2. `common_vehicles(a, b)`: ikki hududda ham ko'ringan mashina ID'lari, o'sish tartibida, takrorlarsiz. `HashSet` ishlating.

    Starter kompilyatsiya bo'ladi, lekin funksiyalar bo'sh natija qaytaradi va testlar yiqiladi. Testlarga tegmang.
  lang: rust
  starter: |
    use std::collections::{BTreeMap, HashSet};

    fn violations(readings: &[(u32, f32)], limit: f32) -> BTreeMap<u32, u32> {
        // TODO: Entry API bilan har mashina uchun buzilishlarni sanang
        let _ = (readings, limit);
        BTreeMap::new()
    }

    fn common_vehicles(a: &[u32], b: &[u32]) -> Vec<u32> {
        // TODO: HashSet bilan kesishma, tartiblangan
        let _: HashSet<u32> = HashSet::new();
        let _ = (a, b);
        Vec::new()
    }

    fn main() {
        let readings = [(7, 62.0), (9, 101.0), (7, 95.0), (9, 120.0), (9, 99.0)];
        println!("{:?}", violations(&readings, 90.0));
        println!("{:?}", common_vehicles(&[7, 9, 9, 12], &[12, 7, 30]));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn counts_only_violators() {
            let readings = [(7, 62.0), (9, 101.0), (7, 95.0), (9, 120.0), (3, 10.0)];
            let got = violations(&readings, 90.0);
            let want: Vec<(u32, u32)> = vec![(7, 1), (9, 2)];
            assert_eq!(got.into_iter().collect::<Vec<_>>(), want);
        }

        #[test]
        fn exact_limit_is_not_violation() {
            let got = violations(&[(1, 90.0), (1, 90.1)], 90.0);
            assert_eq!(got.get(&1), Some(&1));
        }

        #[test]
        fn common_is_sorted_and_unique() {
            assert_eq!(common_vehicles(&[7, 9, 9, 12], &[12, 7, 30, 7]), vec![7, 12]);
            assert!(common_vehicles(&[1], &[2]).is_empty());
        }
    }
  solution: |
    use std::collections::{BTreeMap, HashSet};

    fn violations(readings: &[(u32, f32)], limit: f32) -> BTreeMap<u32, u32> {
        let mut out = BTreeMap::new();
        for &(id, speed) in readings {
            if speed > limit {
                *out.entry(id).or_insert(0) += 1;
            }
        }
        out
    }

    fn common_vehicles(a: &[u32], b: &[u32]) -> Vec<u32> {
        let left: HashSet<u32> = a.iter().copied().collect();
        let right: HashSet<u32> = b.iter().copied().collect();
        let mut both: Vec<u32> = left.intersection(&right).copied().collect();
        both.sort_unstable();
        both
    }

    fn main() {
        let readings = [(7, 62.0), (9, 101.0), (7, 95.0), (9, 120.0), (9, 99.0)];
        println!("{:?}", violations(&readings, 90.0));
        println!("{:?}", common_vehicles(&[7, 9, 9, 12], &[12, 7, 30]));
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn counts_only_violators() {
            let readings = [(7, 62.0), (9, 101.0), (7, 95.0), (9, 120.0), (3, 10.0)];
            let got = violations(&readings, 90.0);
            let want: Vec<(u32, u32)> = vec![(7, 1), (9, 2)];
            assert_eq!(got.into_iter().collect::<Vec<_>>(), want);
        }

        #[test]
        fn exact_limit_is_not_violation() {
            let got = violations(&[(1, 90.0), (1, 90.1)], 90.0);
            assert_eq!(got.get(&1), Some(&1));
        }

        #[test]
        fn common_is_sorted_and_unique() {
            assert_eq!(common_vehicles(&[7, 9, 9, 12], &[12, 7, 30, 7]), vec![7, 12]);
            assert!(common_vehicles(&[1], &[2]).is_empty());
        }
    }
  solutionNotes: |
    - `*out.entry(id).or_insert(0) += 1` bir qidiruvda hisoblagichni oladi (yoki 0 bilan yaratadi) va `&mut u32` qaytaradi. Buzilmagan o'lchovlarda `entry` chaqirilmaydi, shuning uchun buzilishi yo'q mashina natijaga kirmaydi.
    - Natija `BTreeMap`: iteratsiya kalit tartibida, test deterministik. `HashMap` bo'lganda tartib har ishga tushirishda farq qilardi.
    - `speed > limit` qat'iy taqqoslash: aynan limitga teng tezlik buzilish emas (ikkinchi test).
    - `intersection` HashSet'larning umumiy elementlarini beradi, tartibi aniqlanmagan, shuning uchun `Vec`ga yig'ib `sort_unstable` qilinadi. Takrorlar HashSet'ga yig'ilganda yo'qoladi.
  checklist:
    - "`violations` Entry API (`entry(..).or_insert(..)`) ishlatadi, `contains_key` + `insert` emas"
    - "Natija mashina ID bo'yicha tartiblangan (`BTreeMap`), buzilishsiz mashinalar yo'q"
    - "Aynan `limit`ga teng tezlik buzilish deb hisoblanmaydi"
    - "`common_vehicles` takrorlarsiz va o'sish tartibida qaytaradi"
    - "Uchala test o'tadi va `rustc --edition 2024 --test` ogohlantirishsiz kompilyatsiya bo'ladi"
---

## Muammo

Telemetriya servisida uch xil savol doim takrorlanadi. "Bu mashinaning oxirgi tezligi qancha?" - kalit bo'yicha nuqtaviy qidiruv. "Bugun nechta turli mashina ko'rindi?" - takrorlarni yo'qotish. "08:00 dan 09:00 gacha bo'lgan o'lchovlarni ber" - tartiblangan oraliq so'rov. `Vec` bilan uchalasini ham yechish mumkin, lekin har safar butun ro'yxatni aylanib chiqish kerak: 100 000 mashinada har so'rov 100 000 taqqoslash. Muammo yana ham nozikroq: tanlangan kolleksiya dastur xatti-harakatiga ta'sir qiladi, faqat tezlikka emas. `HashMap` iteratsiyasi tartibsiz, `BTreeMap` tartiblangan; bu farq bilmasangiz, "ba'zan o'tadigan" testlar va tartibi o'zgarib turadigan API javoblari paydo bo'ladi.

Bu darsda uch kolleksiya (`HashMap`, `BTreeMap`, `HashSet`) va ularning markaziy API'si `Entry` ichkaridan ko'riladi: kalit nimaga ega bo'lishi kerak, nima uchun `f64` kalit bo'la olmaydi, hash qanday hisoblanadi va hujjat bu haqida aynan nimani kafolatlaydi.

## Asosiy g'oya

### HashMap: kalit talablari

`HashMap<K, V>` kalit bo'yicha qiymatni topadi. Kalit tipi `K` ikki shartni bajarishi kerak: `Eq` (ikki kalit teng yoki teng emas, refleksiv tenglik) va `Hash` (kalitni hasher'ga beradigan funksiya). Ko'p tiplar uchun `#[derive(PartialEq, Eq, Hash)]` yetadi. Hujjat shunday qoidani yozadi: agar `k1 == k2` bo'lsa, `hash(k1) == hash(k2)` bo'lishi shart. Bu buzilsa, bu "logic error": natija aniqlanmagan (panic, noto'g'ri natija, cheksiz tsikl, xotira oqishi bo'lishi mumkin), lekin hujjatga ko'ra undefined behavior emas va xato shu `HashMap` ichida qoladi. Kalit jadvalda turganida uning hash'i yoki tengligi o'zgarsa ham xuddi shu logic error. Bu faqat ichki o'zgaruvchanlik (`Cell`, `RefCell`, 46-dars) yoki unsafe orqali mumkin, oddiy kodda borrow checker kalitni o'zgartirishga yo'l qo'ymaydi.

Asosiy metodlar tanish: `insert(k, v)` eski qiymatni `Option<V>` sifatida qaytaradi, `get(&k)` `Option<&V>`, `get_mut(&k)` `Option<&mut V>`, `remove(&k)` `Option<V>`, `contains_key(&k)` `bool`. `map[&k]` ham bor, lekin kalit yo'q bo'lsa panic qiladi: nuqtaviy qidiruv uchun `get` xavfsizroq.

Kalitga egalik shunday ishlaydi: `insert` kalitni `HashMap` ga ko'chiradi (move). Shuning uchun `String` kalit bilan `insert` qilgandan keyin o'sha o'zgaruvchidan foydalanib bo'lmaydi. Bu kod kompilyatsiya bo'lmaydi:

```rust
use std::collections::HashMap;

fn main() {
    let mut owners: HashMap<String, u32> = HashMap::new();
    let plate = String::from("AB-101");
    owners.insert(plate, 1);
    println!("{plate}");
}
```

```text
error[E0382]: borrow of moved value: `plate`
 --> src/main.rs:7:16
  |
5 |     let plate = String::from("AB-101");
  |         ----- move occurs because `plate` has type `String`, which does not implement the `Copy` trait
6 |     owners.insert(plate, 1);
  |                   ----- value moved here
7 |     println!("{plate}");
  |                ^^^^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable
  |
6 |     owners.insert(plate.clone(), 1);
  |                        ++++++++
```

Bu 10-darsdagi move qoidasi: `plate` qiymati `insert` argumentiga o'tdi va endi map egalik qiladi. Agar kalit keyin ham kerak bo'lsa, `plate.clone()` yuboriladi, yoki kalit sifatida `&str` ishlatiladi (map qarz olgan matn map'dan uzoq yashashi sharti bilan). Ko'p hollarda to'g'ri tanlov kalitni map egalik qiladigan `String` qilib qoldirish.

Qidirishda esa nusxa shart emas. `HashMap<String, u32>` da `map.get("AB-101")` ishlaydi: `get` kalit tipining o'zini emas, `Borrow<Q>` ni amalga oshirgan `Q` ni qabul qiladi, `String: Borrow<str>` va `str` hash'i `String` hash'i bilan bir xil. Natijada qidirish uchun yangi `String` yaratilmaydi (`Borrow` ning o'zi 27-darsda).

### HashMap ichida: hash, tasodifiy seed va tartib

`std::collections::HashMap` [hashbrown] kutubxonasiga asoslangan, bu Google'ning SwissTable algoritmining Rust porti: hujjat uni "quadratic probing va SIMD qidiruv" bilan ishlaydigan jadval deb ta'riflaydi. Kalit hash'langandan keyin hash qiymatining bir qismi bilan jadvalning guruhi topiladi va bir guruhdagi bir nechta yacheyka SIMD yordamida birvarakayiga tekshiriladi.

Standart hasher haqida hujjat ikki muhim narsani aytadi. Birinchisi: default `HashMap` HashDoS hujumlariga qarshilik beradigan algoritmni ishlatadi va u tasodifiy seed bilan ishga tushadi. Hozirgi algoritm SipHash 1-3, ammo hujjat "kelajakda istalgan vaqtda o'zgarishi mumkin" deb ochiq yozadi. Seed har `HashMap` instance'i uchun alohida (`RandomState` orqali), shuning uchun bir xil kalitlar bilan ikki xil map'da yoki ikki xil ishga tushirishda iteratsiya tartibi farq qiladi. Ikkinchisi: hujjat SipHash o'rta o'lchamli kalitlarda raqobatbardosh ekanini, lekin butun son kabi kichik va uzun satr kabi katta kalitlarda boshqa algoritmlar tezroq bo'lishini, ammo ular odatda HashDoS'dan himoya qilmasligini yozadi. Hasher `HashMap::with_hasher` yoki `with_capacity_and_hasher` bilan almashtiriladi va crates.io da ko'p variant bor. Bu qaror xavfsizlik bilan bog'liq: foydalanuvchi bergan kalitlar (masalan, HTTP so'rov parametrlari) bilan to'ldiriladigan map'da tez, lekin himoyasiz hasher hujumchiga barcha kalitni bir guruhga tushirish imkonini beradi, qidirish esa chiziqli sekinlashadi. Ichki, ishonchli kalitlarda (indekslar) almashtirish mantiqli bo'lishi mumkin, lekin avval o'lchang (`perf-book` Hashing bo'limi shu yo'lni tavsiya qiladi, 85-darsda benchmark).

Natija: iteratsiya tartibiga hech qachon tayanmang. Deterministik chiqish kerak bo'lsa, kalitlarni yig'ib `sort` qiling yoki `BTreeMap` ishlating.

### Entry API: bitta qidiruv

Hisoblash naqshi: "kalit bor bo'lsa oshir, yo'q bo'lsa 1 dan boshla". Qo'lda yozilsa `contains_key`, so'ng `get_mut` yoki `insert`: har biri hash hisoblaydi va jadvalni qidiradi. `entry(k)` bir marta qidirib, `Entry` enum'ini qaytaradi: `Occupied` (kalit bor) yoki `Vacant` (yo'q). Keyin:

- `or_insert(v)`: yo'q bo'lsa `v` bilan to'ldiradi, har holda `&mut V` qaytaradi.
- `or_insert_with(f)`: qiymat qimmat bo'lsa, `f` faqat Vacant holatda chaqiriladi.
- `or_default()`: `V: Default` bo'lsa, `V::default()` bilan to'ldiradi.
- `and_modify(|v| ..)`: mavjud bo'lsa o'zgartiradi, odatda `.or_insert(..)` bilan zanjirlanadi.

`|v| ..` va `f` - closure, ya'ni o'zgaruvchilarni ushlay oladigan nomsiz funksiya (41-darsda batafsil). Hozircha shuni bilish yetarli: `or_insert_with(|| Vec::new())` kabi yozuv "kerak bo'lsagina shu kodni ishga tushir" degani.

Qaytgan `&mut V` map'ni qarzga oladi, shuning uchun uni ishlatib bo'lguncha map bilan boshqa ish qilib bo'lmaydi. Bu ham 12-darsdagi qoida: reference yashar ekan, map o'zgarmaydi.

## Chuqurroq: BTreeMap va f64 muammosi

### BTreeMap

`BTreeMap<K, V>` kalitlarni `Ord` tartibida saqlaydi. Hujjatga ko'ra `iter`, `keys`, `values` kalit tartibida yuradi, har element uchun eng yomon holatda logarifmik va amortizatsiyalangan doimiy vaqt sarflaydi. Struktura B-daraxt: har tugun bitta element emas, uzluksiz massivda B-1 dan 2B-1 gacha elementni saqlaydi (std manba kodida `B = 6`, bu implementatsiya tafsiloti). Hujjat sababni tushuntiradi: oddiy ikkilik daraxtda har element alohida allocation va har taqqoslash potentsial cache-miss; massivli tugun allocation sonini kamaytiradi va cache'dan yaxshi foydalanadi, evaziga tugun ichida ko'proq taqqoslash kerak bo'ladi. Hujjat nuqtaviy qidiruv uchun BST'dan yomonroq bo'lishi nazariy mumkinligini, lekin amalda natija a'lo ekanini yozadi.

`BTreeMap` beradigan, `HashMap` bera olmaydigan narsalar: `range(a..=b)` oraliq so'rovi, `first_key_value()` va `last_key_value()` (eng kichik va eng katta kalit), tartiblangan iteratsiya. `std::collections` modul hujjatining tavsiyasi: map tartiblangan bo'lishi, oraliq so'rovlar yoki eng kichik/katta kalit kerak bo'lsa `BTreeMap`, boshqa hollarda oddiy map kerak bo'lsa `HashMap`. `HashSet<T>` va `BTreeSet<T>` esa qiymatsiz map: faqat kalitlar bor, `insert` yangi element bo'lsa `true` qaytaradi.

### f64 nega kalit bo'la olmaydi

`HashMap` va `BTreeMap` kalit tengligi va tartibi to'liq bo'lishini talab qiladi. `f64` uchun IEEE 754 da `NaN != NaN`, ya'ni tenglik refleksiv emas, shuning uchun `f64` `Eq`, `Hash` va `Ord` ni amalga oshirmaydi (faqat `PartialEq` va `PartialOrd`). Bu kod kompilyatsiya bo'lmaydi:

```rust
use std::collections::HashMap;

fn main() {
    let mut last_seen: HashMap<f64, &str> = HashMap::new();
    last_seen.insert(41.31, "Toshkent");
}
```

```text
error[E0599]: the method `insert` exists for struct `HashMap<f64, &str>`, but its trait bounds were not satisfied
 --> src/main.rs:5:15
  |
5 |     last_seen.insert(41.31, "Toshkent");
  |               ^^^^^^
  |
  = note: the following trait bounds were not satisfied:
          `f64: Eq`
          `f64: Hash`
```

Xabar odatiy emas: "metod mavjud, lekin trait bound'lar bajarilmagan". Sabab: `HashMap::new()` har qanday `K` bilan ishlaydi, `insert` esa `impl<K: Eq + Hash, V> HashMap<K, V>` blokida. O'qish qoidasi: E0599 va "trait bounds were not satisfied" ko'rsangiz, `note` dagi ro'yxatga qarang, u nima yetishmayotganini aytadi. Yechim: koordinatani butun songa aylantirish (masalan, mikrogradus `i64`), yoki `f64` ni `Ord` beradigan wrapper'ga o'rash (`total_cmp` yordamida).

## Misol: mashinalar bo'yicha statistika

Birinchi misolda uchala usul bir joyda: qo'lda sanash, Entry API bilan to'plash va deterministik chiqish uchun kalitlarni saralash.

```rust run
use std::collections::HashMap;

fn main() {
    let readings = [
        ("AB-101", 62.5),
        ("CD-202", 91.0),
        ("AB-101", 71.0),
        ("EF-303", 55.0),
        ("CD-202", 88.5),
        ("AB-101", 66.5),
    ];

    // Qo'lda: contains_key, so'ng get_mut yoki insert (ko'p qidiruv)
    let mut counts: HashMap<String, u32> = HashMap::new();
    for (id, _) in readings {
        if counts.contains_key(id) {
            *counts.get_mut(id).unwrap() += 1;
        } else {
            counts.insert(id.to_string(), 1);
        }
    }

    // Entry API: bitta qidiruv, yig'indi va son birga
    let mut sums: HashMap<&str, (f64, u32)> = HashMap::new();
    for (id, speed) in readings {
        let slot = sums.entry(id).or_insert((0.0, 0));
        slot.0 += speed;
        slot.1 += 1;
    }

    // Tartib uchun kalitlarni saralaymiz
    let mut ids: Vec<_> = sums.keys().copied().collect();
    ids.sort();
    for id in ids {
        let (sum, n) = sums[id];
        let avg = sum / n as f64;
        println!(
            "{id}: {n} ta, o'rtacha {avg:.1} km/soat (counts={})",
            counts[id]
        );
    }
}
```

```text
AB-101: 3 ta, o'rtacha 66.7 km/soat (counts=3)
CD-202: 2 ta, o'rtacha 89.8 km/soat (counts=2)
EF-303: 1 ta, o'rtacha 55.0 km/soat (counts=1)
```

Kodda `keys().copied().collect()` kabi iterator zanjirlari bor: `copied` reference'dan nusxa oladi, `collect` natijani `Vec`ga yig'adi (iterator'lar 42-43-darslarda). Kodni qadamma-qadam o'qiymiz. Birinchi sikl ishlaydi, lekin `contains_key`, `get_mut` ikki marta hash'laydi; `counts` kaliti `String`, shuning uchun `get_mut(id)` da `&str` yetarli (Borrow), lekin `insert` uchun `to_string()` kerak: egalik map'ga o'tadi. Ikkinchi sikl `HashMap<&str, ...>`: kalit sifatida `readings` dagi satr bo'laklari qarzga olingan, nusxa yo'q. `entry(id).or_insert((0.0, 0))` bir qidiruvda `&mut (f64, u32)` beradi va biz to'g'ridan-to'g'ri o'zgartiramiz. `slot` qarz sikl iteratsiyasi oxirida tugaydi, shuning uchun keyingi iteratsiyada `sums` yana erkin. `sums[id]` indeksi mavjud kalit bilan chaqirilgani uchun panic bermaydi. Oxirida `ids.sort()` iteratsiya tartibini deterministik qiladi: chiqish har gal bir xil.

Ikkinchi misol tartiblangan oraliq so'rov va to'plam amallarini ko'rsatadi.

```rust run
use std::collections::{BTreeMap, HashSet};

fn main() {
    // Vaqt (daqiqa) -> yoqilg'i darajasi (litr), tartiblangan
    let mut fuel: BTreeMap<u32, f32> = BTreeMap::new();
    for (minute, liters) in [(540, 48.0), (480, 52.5), (600, 41.0), (510, 50.0)] {
        fuel.insert(minute, liters);
    }
    println!("tartib: {:?}", fuel);
    println!("birinchi: {:?}", fuel.first_key_value());
    println!("oxirgi: {:?}", fuel.last_key_value());

    for (minute, liters) in fuel.range(500..=560) {
        println!("{minute}-daqiqa: {liters} l");
    }
    println!("520 dan keyin: {:?}", fuel.range(520..).next());

    let north: HashSet<&str> = HashSet::from(["AB-101", "CD-202", "EF-303"]);
    let south: HashSet<&str> = HashSet::from(["CD-202", "GH-404", "EF-303"]);

    let mut both: Vec<_> = north.intersection(&south).copied().collect();
    both.sort();
    let mut only_north: Vec<_> = north.difference(&south).copied().collect();
    only_north.sort();
    let mut all: Vec<_> = north.union(&south).copied().collect();
    all.sort();
    println!("ikkalasida: {both:?}");
    println!("faqat shimolda: {only_north:?}");
    println!("jami: {all:?}");

    let mut seen = HashSet::new();
    for id in ["AB-101", "CD-202", "AB-101"] {
        println!("{id} yangi: {}", seen.insert(id));
    }
}
```

```text
tartib: {480: 52.5, 510: 50.0, 540: 48.0, 600: 41.0}
birinchi: Some((480, 52.5))
oxirgi: Some((600, 41.0))
510-daqiqa: 50 l
540-daqiqa: 48 l
520 dan keyin: Some((540, 48.0))
ikkalasida: ["CD-202", "EF-303"]
faqat shimolda: ["AB-101"]
jami: ["AB-101", "CD-202", "EF-303", "GH-404"]
AB-101 yangi: true
CD-202 yangi: true
AB-101 yangi: false
```

Kiritish tartibi aralash (540, 480, 600, 510), lekin chiqish tartiblangan: `BTreeMap` o'zi saralaydi. `range(500..=560)` aynan 510 va 540 ni beradi, `range(520..)` esa 520 dan keyingi birinchi yozuvni topadi: bu "ma'lum vaqtdan keyingi birinchi o'lchov" kabi savollar uchun asosiy vosita. Set amallari (`intersection`, `difference`, `union`) iterator qaytaradi, tartibi aniqlanmagan, shuning uchun biz `Vec`ga yig'ib `sort` qildik. `insert` natijasi (`true`/`false`) takrorni aniqlashning eng qisqa yo'li.

## Qachon qo'llamaslik kerak

`HashMap` har doim eng yaxshi tanlov emas. Elementlar soni juda kam (o'nlab) bo'lsa, `Vec<(K, V)>` va chiziqli qidiruv oddiyroq va ko'pincha tezroq bo'ladi: hash hisoblash va jadval xarajati o'zini oqlamaydi. Faqat o'lchash buni aniq aytadi; "ehtimol tezroq" deb o'ylash o'rniga benchmark yozing (85-dars).

Kalitlar ketma-ket butun sonlar bo'lsa (masalan 0..n), `Vec<Option<V>>` indeks bo'yicha ancha sodda va tez, `HashMap` shart emas. Deterministik chiqish yoki tartiblangan iteratsiya kerak bo'lsa, `HashMap` noto'g'ri tanlov: testlar beqaror bo'ladi. `BTreeMap` kalit tartibini saqlash narxini to'laydi (qidirish logarifmik, hashing emas), shuning uchun tartib kerak bo'lmasa, `HashMap` ko'pincha mos.

Xavfsizlik jihati: default hasher HashDoS'ga qarshi, uni faqat kalitlar ishonchli bo'lgandagina va o'lchovdan keyin almashtiring. `Eq`/`Hash` ni qo'lda yozganda `k1 == k2 => hash(k1) == hash(k2)` qoidasini buzmang: xato kompilyatsiyada ko'rinmaydi, lekin map noto'g'ri ishlaydi. Va `f64` kabi `Eq` bo'lmagan tipni kalit qilishga urinmang: yuqoridagi E0599 xatosi bu o'rinda foydali himoya.

## Boshqa tillar bilan: Map, dict va map

JavaScript'dagi `Map` kiritish tartibini saqlaydi, `Object` esa kalit sifatida satr (yoki symbol) oladi. Rust'da `HashMap` tartibsiz, kalit har qanday `Eq + Hash` tip bo'lishi mumkin va tartib kerak bo'lsa alohida `BTreeMap` tanlanadi. Python `dict` Python 3.7 dan kiritish tartibini kafolatlaydi; Rust'da bunday kafolat yo'q (kiritish tartibi kerak bo'lsa tashqi `indexmap` crate'i bor).

Go'da `map` ham tartibsiz, iteratsiya tartibi ataylab tasodifiylashtirilgan: g'oya bir xil. Ammo Go'da map'ga bir vaqtda yozish ruxsat etilmagan (data race), Rust esa `&mut` qoidasi tufayli buni compile vaqtida to'xtatadi. Go'da yo'q kalitni o'qish zero value qaytaradi (`0`), Rust'da `get` `Option` qaytaradi va yo'qlik tip tizimida ko'rinadi. Entry API'ga to'g'ri keladigan Go idiomasi `m[k]++` (zero value ishonchi), Rust'da esa `*m.entry(k).or_insert(0) += 1` aniqroq.

## Xulosa

- `HashMap<K, V>` uchun `K: Eq + Hash`, `BTreeMap` uchun `K: Ord`. `f64` bu traitlarni amalga oshirmaydi (NaN), shuning uchun kalit bo'la olmaydi.
- `insert` kalitga egalik oladi (move). Qidirish `Borrow` orqali nusxasiz ishlaydi: `HashMap<String, V>` da `get("..")`.
- Default hasher hozir SipHash 1-3, har instance tasodifiy seed bilan: hujjat uni o'zgarishi mumkin deydi, iteratsiya tartibi esa aniqlanmagan, unga tayanmang.
- Entry API (`or_insert`, `or_default`, `and_modify`) hisoblash va guruhlash naqshlarini bitta qidiruvda bajaradi va borrow checker bilan xavfsiz ishlaydi.
- Tartiblangan iteratsiya, `range`, eng kichik va eng katta kalit kerak bo'lsa `BTreeMap`; takrorlarni yo'qotish va to'plam amallari uchun `HashSet`/`BTreeSet`.
- Kolleksiyani taxmin emas, ehtiyoj va o'lchov bo'yicha tanlang: kichik n yoki ketma-ket butun kalitlarda `Vec` yetarli.

[hashbrown]: https://github.com/rust-lang/hashbrown
