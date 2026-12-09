---
n: 1
slug: rust-nima-uchun
title: "Rust nima uchun: xavfsizlik, tezlik, edition'lar va release sikli"
summary: "Rust qaysi muammoni hal qiladi, xotira xavfsizligi va tezlik nega birga keladi, to'rt edition (2015, 2018, 2021, 2024) nima uchun bor va ular ekotizimni bo'lib tashlamaydi, olti haftalik release sikli va Rust 1.100.1 nimani anglatadi. Kursning o'zi qanday tuzilgani ham shu yerda."
duration: 40
sources:
  - id: rust-book
    note: "Introduction bo'limi (kimlar uchun, tezlik va barqarorlik) va Appendix E (Editions), Appendix G (How Rust is Made: nightly, beta, stable)"
  - id: edition-guide
    note: "What are Editions? bo'limi: edition'lar ekotizimni bo'lmaydi, migratsiya cargo fix bilan; Rust 2024 sahifasi (release versiyasi 1.85.0)"
  - id: rust-forge-release
    note: "Release process sahifasi: promotion Dushanba kuni, release kuni Payshanba"
quiz:
  - q: "Jamoangizning servisi 2021 edition'da yozilgan, u foydalanadigan tashqi kutubxona esa 2018 edition'da. Joriy kompilyator (Rust 1.100.1) bilan nima bo'ladi?"
    options:
      - "Kompilyatsiya xato beradi: bir loyihada faqat bitta edition ishlatiladi"
      - "Ikkala crate ham kompilyatsiya bo'ladi va bir-biri bilan bog'lanadi: edition har bir crate uchun alohida tanlanadi"
      - "Kutubxonani avval 2021 edition'ga o'tkazish shart, aks holda linker rad etadi"
      - "Kompilyator ikkala crate'ni ham 2018 edition qoidalari bilan kompilyatsiya qiladi"
    answer: 1
    explain: "Har bir crate edition'ni o'z Cargo.toml faylida tanlaydi va kompilyator ularni alohida parse qiladi. Edition'lar faqat kodning dastlabki tahliliga ta'sir qiladi, shuning uchun turli edition'dagi crate'lar bemalol birga ishlaydi. Boshqa variantlar edition'lar ekotizimni bo'ladi degan noto'g'ri tasavvurga tayanadi."
  - q: "Rust 1.100.0 2026-11-12 da (Payshanba) chiqqan. Olti haftalik jadvalga ko'ra keyingi minor release (1.101.0) qachon chiqadi?"
    options:
      - "2026-12-10"
      - "2027-01-07"
      - "2026-12-24"
      - "2027-02-18, chunki edition'lar orasida release'lar siyrak bo'ladi"
    answer: 2
    explain: "Olti hafta 42 kun: 2026-11-12 dan 42 kun keyin 2026-12-24, ya'ni yana Payshanba. Birinchi variant to'rt hafta, uchinchisi sakkiz hafta, oxirgisi esa noto'g'ri: edition'lar release jadvalini o'zgartirmaydi, ular odatdagi olti haftalik jarayonning bir qismi sifatida chiqadi."
  - q: "Quyidagi gap: 'let gen = 3;' Rust 2021 edition'da kompilyatsiya bo'ladi, Rust 2024 da esa yo'q. Bu nimani ko'rsatadi?"
    options:
      - "Kompilyator 1.85 dan keyin orqaga mosligini buzgan"
      - "Edition'da yangi kalit so'z ajratilishi mumkin: eski kod eski edition'da ishlayveradi, yangisiga o'tish esa ixtiyoriy va cargo fix yordam beradi"
      - "gen so'zi barcha edition'larda xato, 2021 faqat ogohlantirishni o'tkazib yuboradi"
      - "Bu faqat rustc'ga xos, cargo build bilan ikkalasi ham ishlaydi"
    answer: 1
    explain: "gen 2024 edition'da kelajak uchun zaxiralangan kalit so'z. Aynan shunday buzuvchi o'zgarishlar edition chegarasida to'planadi: kod o'z edition'ida o'zgarishsiz kompilyatsiya bo'laveradi, o'tish esa loyiha tomonidan tanlanadi. Cargo ham xuddi shu edition'ni Cargo.toml dan o'qiydi, shuning uchun ikkala yo'lda natija bir xil."
  - q: "Rust 1.100.0 chiqqandan keyin 1.100.1 chiqdi (hujjatlarda 2026-11-27). Bu nimani bildiradi?"
    options:
      - "Yangi edition: 2024 dan keyingi 2027 ning dastlabki varianti"
      - "Beta kanalning ikkinchi nusxasi, stable emas"
      - "Stable'dagi regressiyani tuzatuvchi point release: yangi imkoniyat qo'shmaydi"
      - "Faqat Windows uchun yangilanish"
    answer: 2
    explain: "1.100.1 kabi uchinchi raqam o'zgargan release'lar point release: ular stable'ga kirib qolgan xatoni tuzatadi. Release notes'ga ko'ra 1.100.1 iteratorlar bilan bog'liq regressiyani tuzatgan. Yangi til imkoniyatlari faqat olti haftalik minor release'larda keladi."
  - q: "Quyidagi kod nima uchun kompilyatsiya bo'lmaydi? let archived = route; println!(\"{}\", route.len());"
    options:
      - "route o'zgaruvchisi mut emas, shuning uchun uni nusxalab bo'lmaydi"
      - "Rust bir qiymatga bir vaqtda ikkita nom berishni taqiqlaydi"
      - "len() metodi Vec uchun mavjud emas"
      - "Vec qiymati archived'ga ko'chirilgan (move), route endi yaroqsiz va kompilyator undan foydalanishga yo'l qo'ymaydi"
    answer: 3
    explain: "Vec heap'dagi ma'lumotga egalik qiladi. Tayinlashda egalik ko'chadi va eski nom ishlatib bo'lmaydi: bu xato E0382 sifatida kompilyatsiya vaqtida tutiladi, runtime'da emas. mut bilan bog'liq emas, len() esa mavjud. Egalik 10-darsda batafsil o'rganiladi."
  - q: "'Rust xavfsiz' degan gap qaysi aniq ma'noda to'g'ri?"
    options:
      - "Xavfsiz (safe) Rust'da kompilyator xotira xatolarining katta sinfini (use-after-free, data race) dastur ishga tushishidan oldin rad etadi; mantiqiy xatolar va unsafe kod bundan tashqarida"
      - "Rust dasturlarida hech qachon xato bo'lmaydi va panic ro'y bermaydi"
      - "Rust runtime'da har bir xotira kirishini tekshiradigan garbage collector ishlatadi"
      - "Rust faqat tarmoq xavfsizligini (TLS, autentifikatsiya) kafolatlaydi"
    answer: 0
    explain: "Kafolat aniq doirada: safe Rust'da xotira va thread xavfsizligi buzilishlari kompilyatsiya vaqtida tutiladi. Mantiqiy xato (noto'g'ri formula) yoki panic bunga kirmaydi, unsafe blok esa mas'uliyatni dasturchiga qaytaradi. Rust'da GC yo'q: tekshiruv kompilyatsiya vaqtida bajariladi, shu sabab runtime xarajati ham yo'q."
  - q: "Rust 2015 edition'da yozilgan va Cargo.toml'ida edition kaliti umuman yo'q crate haqida qaysi gap to'g'ri?"
    options:
      - "Cargo uni avtomatik eng yangi edition bilan kompilyatsiya qiladi"
      - "Cargo kompilyatsiyadan bosh tortadi va xato beradi"
      - "Kalit bo'lmasa edition 2015 deb olinadi (orqaga moslik uchun); cargo new esa yangi loyihaga eng yangi edition'ni yozib qo'yadi"
      - "Edition kompilyator versiyasidan olinadi"
    answer: 2
    explain: "Rust Book Appendix E'ga ko'ra kalit bo'lmasa 2015 ishlatiladi: bu eski loyihalar buzilmasligi uchun. cargo new esa eng yangi stable edition'ni yozadi. Edition kompilyator versiyasidan emas, aynan manifest'dan olinadi."
task:
  title: "E0382 xatosini tuzating: ko'chirilgan qiymat"
  prompt: |
    Avtopark monitoring platformasining kichik yordamchisi marshrut nuqtalarini arxivga beradi va keyin birinchi nuqtani ekranga chiqarmoqchi. `archive` funksiyasi `Vec<String>` ni egalikka oladi (ko'chirib oladi), shuning uchun `main` ichidagi oxirgi qator kompilyatsiya bo'lmaydi.

    Diqqat: bu starter kod ataylab kompilyatsiya bo'lmaydi (xato E0382). Vazifa: `archive` funksiyasining imzosiga tegmasdan, dastur kompilyatsiya bo'ladigan va quyidagini chiqaradigan qilib tuzating:

    ```text
    arxivlandi: 3 nuqta
    birinchi nuqta: Toshkent
    ```

    Bu darsda egalik haqida faqat birinchi tanishuv: yechim uchun `.clone()` yetarli. Nega `.clone()` har doim ham eng yaxshi yo'l emasligini 10-11-darslarda ko'rasiz.
  lang: rust
  starter: |
    fn archive(route: Vec<String>) -> usize {
        route.len()
    }

    fn main() {
        let route = vec![
            String::from("Toshkent"),
            String::from("Buxoro"),
            String::from("Xiva"),
        ];
        let stored = archive(route);
        println!("arxivlandi: {stored} nuqta");
        println!("birinchi nuqta: {}", route[0]);
    }
  solution: |
    fn archive(route: Vec<String>) -> usize {
        route.len()
    }

    fn main() {
        let route = vec![
            String::from("Toshkent"),
            String::from("Buxoro"),
            String::from("Xiva"),
        ];
        let first = route[0].clone();
        let stored = archive(route);
        println!("arxivlandi: {stored} nuqta");
        println!("birinchi nuqta: {first}");
    }
  solutionNotes: |
    - `archive(route)` chaqiruvi `route` ning egaligini funksiyaga ko'chiradi. Shundan keyin `route` yaroqsiz, kompilyator `route[0]` ni E0382 bilan rad etadi.
    - Yechim: kerakli qiymatni (`route[0]` ning nusxasini) ko'chirishdan oldin alohida o'zgaruvchiga olamiz. `String::clone` yangi, mustaqil `String` yaratadi, shuning uchun `first` `route` ning taqdiriga bog'liq emas.
    - Ko'chirishdan keyin `route`dan foydalanish o'rniga tartibni o'zgartirish ham mumkin: avval `println!`, keyin `archive`. Bu nusxa olishni umuman talab qilmaydi.
    - Eng yaxshi yechim odatda `archive`ni `&[String]` olishga o'zgartirish bo'lardi, lekin topshiriq imzoni o'zgartirishni taqiqlaydi. Qarz olish (borrowing) 12-darsda.
  checklist:
    - "Dastur kompilyatsiya bo'ladi va ikkala qatorni kutilgan ko'rinishda chiqaradi"
    - "`archive` funksiyasining imzosi o'zgarmagan"
    - "`route` ga `archive` chaqirilgandan keyin murojaat qilinmaydi"
    - "Nusxa (`clone`) faqat kerakli bitta qiymat uchun olingan, butun vektor uchun emas"
---

## Muammo

Servis yozayotgan dasturchi uchun eng qimmat xatolar odatda kodning "mantiqi" bilan emas, uning "ostki qatlami" bilan bog'liq. Telemetriya servisi soatiga millionlab GPS nuqtasini qabul qiladi. Bir joyda ro'yxat ustida aylanayotgan kod bir vaqtning o'zida boshqa joyda shu ro'yxatni o'zgartiradi. Ikkinchi joyda xotira bo'shatilgan, lekin unga ko'rsatkich hali ishlatilmoqda. Uchinchi joyda ikki thread bitta hisoblagichni sinxronizatsiyasiz yangilaydi. Bunday xatolar testdan o'tib ketadi, production'da esa ba'zida, faqat yuklama ostida, har safar boshqacha ko'rinishda chiqadi.

Bu muammoni hal qilishning ikki an'anaviy yo'li bor va ikkalasi ham kelishuv talab qiladi. Birinchi yo'l: garbage collector bo'lgan til (Java, Go, C#, JavaScript). Xotira xatolari kamayadi, lekin runtime xarajati paydo bo'ladi: pauza, qo'shimcha xotira, tezlikni bashorat qilish qiyinligi. Ikkinchi yo'l: C va C++, ya'ni xotirani qo'lda boshqarish. Tezlik va nazorat bor, lekin xavfsizlik butunlay dasturchining va code review'ning zimmasida. Rust Book kirish qismida bu ziddiyatni aniq nomlaydi: yuqori darajadagi qulaylik va past darajadagi nazorat odatda bir-biriga zid, Rust esa shu ziddiyatni yumshatishga urinadi.

Bu dars to'rt savolga javob beradi. Rust aynan qanday g'oya bilan bu kelishuvni yengadi? Nega Rust'da "tilning versiyasi" va "edition" ikki xil narsa? Olti haftalik release sikli sizning loyihangizga qanday ta'sir qiladi va 1.100.1 raqami nimani bildiradi? Va bu kurs sizni nimaga olib boradi? Biz hozir hech narsani chuqur o'rganmaymiz: maqsad xarita chizish. Keyingi darslarda har bir tushuncha o'z o'rnida batafsil ochiladi.

## Asosiy g'oya

### Xavfsizlik ham, tezlik ham: tekshiruv kompilyatsiya vaqtida

Rust'ning markaziy g'oyasi bir gapda: xotira va thread xavfsizligini runtime'da emas, kompilyatsiya vaqtida tekshirish. Dastur ishga tushishidan oldin kompilyator "bu qiymatga kim egalik qiladi, kim uni vaqtincha qarzga olgan, qarz qachon tugaydi" savollariga javob topadi. Javob topilmasa, dastur kompilyatsiya bo'lmaydi. Natijada GC kerak emas (chunki qiymat qachon bo'shatilishi kompilyatsiya vaqtida ma'lum), runtime tekshiruvlari kerak emas, lekin use-after-free va data race kabi xatolar xavfsiz (safe) kodda yozib bo'lmaydigan bo'ladi.

Rust Book kirish qismida buni jamoa nuqtai nazaridan tushuntiradi: past darajali kodda nozik xatolar odatda faqat uzoq testlash va tajribali dasturchilarning ko'zi bilan topiladi, Rust'da esa kompilyator darvozabon rolini o'ynaydi va bunday xatolarni, jumladan concurrency xatolarini, kompilyatsiyadan o'tkazmaydi. Shu kitob yana bir tamoyilni ta'kidlaydi: zero-cost abstraction, ya'ni yuqori darajali konstruksiyalar qo'lda yozilgan past darajali kod kabi tez kompilyatsiya bo'lishi kerak. Iterator zanjiri va oddiy sikl o'rtasida tezlik farqi bo'lmasligi shu tamoyilning natijasi (43-darsda ko'ramiz).

Bu kelishuvning narxi bor va uni yashirmaymiz: o'rganish egri chizig'i. Boshqa tillarda bir daqiqada yozib qo'yiladigan narsa Rust'da kompilyator bilan "munozara" talab qilishi mumkin. Kompilyator xato xabarlari esa, ko'rasiz, o'rgatuvchi. Bu kursning har darsida haqiqiy `rustc` xabarlarini o'qishni mashq qilamiz.

### Birinchi tanishuv: kompilyator nimani tutadi

Quyidagi kod sodda ko'rinadi. Marshrut nuqtalari ro'yxatini boshqa o'zgaruvchiga beramiz va keyin eskisidan foydalanamiz. Bu kod kompilyatsiya bo'lmaydi:

```rust
fn main() {
    let route = vec![String::from("Toshkent"), String::from("Samarqand")];
    let archived = route;
    println!("{}", route.len());
    println!("{}", archived.len());
}
```

Haqiqiy `rustc 1.100.1` chiqishi (qisqartirilgan):

```text
error[E0382]: borrow of moved value: `route`
 --> l1a.rs:4:20
  |
2 |     let route = vec![String::from("Toshkent"), String::from("Samarqand")];
  |         ----- move occurs because `route` has type `Vec<String>`, which does not implement the `Copy` trait
3 |     let archived = route;
  |                    ----- value moved here
4 |     println!("{}", route.len());
  |                    ^^^^^ value borrowed here after move
```

Xabarni o'qishni boshlaymiz, chunki bu kursda yuzlab marta shunday qilamiz. Birinchi qator: xato kodi `E0382` va qisqa ma'nosi ("ko'chirilgan qiymatni qarzga olish"). Keyin kompilyator uchta joyni belgilaydi: qiymat qayerda yaratilgan (2-qator), qayerda "ko'chirilgan" (3-qator) va qayerda ko'chirilgandan keyin ishlatilmoqchi (4-qator). `Vec<String>` `Copy` trait'ini amalga oshirmaydi, ya'ni uni oddiy nusxalab bo'lmaydi: `let archived = route;` qiymatning egaligini yangi nomga o'tkazadi, eski nom esa yaroqsiz bo'ladi. Nega shunday? Chunki `Vec` heap'dagi ma'lumotga egalik qiladi va ikki nom bir xil heap bloki uchun javobgar bo'lsa, ikkalasi ham uni bo'shatishga urinadi (double free). JavaScript'da bu muammo yo'q, chunki GC bor; C'da esa bu aynan "ikki marta free" xatosi bo'lib, kompilyator uni bilmaydi. Rust bu xatoni dastur yozilayotganda to'xtatadi. Mexanika 9-10-darslarda batafsil.

### Rust qayerda ishlatiladi

Rust Book kirish qismida ro'yxat keltiradi: buyruq qatori vositalari, veb-servislar, DevOps vositalari, embedded qurilmalar, audio va video qayta ishlash, qidiruv tizimlari. Bu kurs uchun muhimi: biz avtopark monitoring platformasi misolida servis tomoniga (telemetriya qabul qilish, buyurtmalar, to'lovlar) e'tibor beramiz. Backend'da Rust'ning ikki afzalligi alohida sezilarli: yuklama ostida bashorat qilinadigan latency (GC pauzasi yo'q) va concurrency xatolarining kompilyatsiya vaqtida tutilishi.

## Chuqurroq: edition'lar va release sikli

### Versiya va edition bir narsa emas

Rust 1.0 2015-yil 15-mayda chiqqan (release notes). O'sha paytdan beri til "stability without stagnation" tamoyiliga tayanadi: stable'ga chiqqan imkoniyat kelajakdagi barcha release'larda qo'llab-quvvatlanadi. Rust Book buni shunday ifodalaydi: stable Rust'ning yangi versiyasiga o'tishdan qo'rqmaslik kerak, har bir yangilanish og'riqsiz bo'lishi va yangi imkoniyatlar, kamroq xato, tezroq kompilyatsiya keltirishi kerak.

Lekin ba'zan buzuvchi o'zgarish kerak. Edition Guide'dagi klassik misol: dastlabki Rust'da `async` va `await` kalit so'zlari bo'lmagan. Ularni to'g'ridan-to'g'ri qo'shish `let async = 1;` kabi kodni buzar edi. Yechim: buzuvchi o'zgarishlar keyingi edition'ga yig'iladi. Edition odatda uch yilda bir marta chiqadi, loyiha undan o'zi tanlab foydalanadi, tanlamasa eski xatti-harakat saqlanadi. Hozirgacha to'rtta edition bor:

| Edition | Qaysi release bilan barqarorlashgan | Sana |
|---|---|---|
| 2015 | Rust 1.0 | 2015-05-15 |
| 2018 | Rust 1.31.0 | 2018-12-06 |
| 2021 | Rust 1.56.0 | 2021-10-21 |
| 2024 | Rust 1.85.0 | 2025-02-20 |

Edition'ni loyiha `Cargo.toml` faylidagi `edition` kaliti bilan tanlaydi (2-darsda). Kalit yo'q bo'lsa, orqaga moslik uchun 2015 olinadi, `cargo new` esa eng yangi edition'ni yozib qo'yadi. Bu kursdagi barcha kod edition 2024 da, joriy stable Rust 1.100.1 bilan tekshirilgan.

### Edition ekotizimni bo'lmaydi

Eng muhim qoida (Edition Guide uni "eng muhim qoida" deydi): turli edition'dagi crate'lar bir-biri bilan uzluksiz ishlashi kerak. Kompilyatorning har bir versiyasi o'zidan oldingi barcha edition'larni qo'llab-quvvatlaydi va ularni birga bog'laydi. Sizning 2024 edition'dagi servisingiz 2018 edition'da yozilgan kutubxonadan foydalana oladi, teskarisi ham to'g'ri. Buning sababi: edition'lar faqat kodning boshlang'ich tahliliga ("skin deep") ta'sir qiladi, undan keyin hammasi kompilyator ichidagi bir xil ichki tasvirga aylanadi. Shu sabab edition'dagi o'zgarishlar sintaksis va kalit so'zlar kabi yuza qatlam bilan cheklanadi.

Buni o'z ko'zingiz bilan ko'rish mumkin. `gen` so'zi 2024 edition'da kelajak uchun zaxiralangan kalit so'z. Quyidagi kod 2021 edition'da kompilyatsiya bo'ladi, lekin 2024 da bo'lmaydi:

```rust
fn main() {
    let gen = 3;
    let _ = gen;
}
```

`rustc --edition 2021` bilan xatosiz kompilyatsiya bo'ladi. `rustc --edition 2024` bilan (qisqartirilgan):

```text
error: expected identifier, found reserved keyword `gen`
 --> l1b.rs:2:9
  |
2 |     let gen = 3;
  |         ^^^ expected identifier, found reserved keyword
  |
help: escape `gen` to use it as an identifier
  |
2 |     let r#gen = 3;
  |         ++
```

Xabar yechimni ham aytadi: `r#gen`, ya'ni raw identifier. Rust Book va Edition Guide ta'riflagan avtomatik migratsiya (`cargo fix --edition`) aynan shunday o'zgartirishlarni qiladi, masalan 2018 ga o'tishda `async` nomli identifikatorlar `r#async` ga aylanadi. Edition Guide halol qo'shimcha qiladi: avtomatik migratsiya mukammal emas, ba'zi burchak holatlarda qo'lda tuzatish kerak bo'ladi, lekin u kodning ma'nosini o'zgartirmaslikka intiladi.

Muhim aniqlik: ko'pchilik yangi imkoniyatlar barcha edition'larda mavjud. Edition faqat yangi kalit so'z kabi sintaksis to'qnashuvi bo'lgan holda talab qilinadi. Misol: Rust 1.85.0 da edition 2024 bilan birga async closure'lar ham barqarorlashgan, lekin edition'ga bog'liq emas.

### Olti haftalik release poyezdi

Rust'da bitta asosiy shoxda ishlanadi va release'lar "poyezd" modeli bo'yicha chiqadi. Uchta kanal bor: nightly (har kecha avtomatik), beta va stable. Rust Book Appendix G jarayonni shunday tasvirlaydi: har olti haftada beta shoxi nightly'dan ajraladi, beta'da regressiya topilsa tuzatish orqaga ko'chiriladi (backport), olti haftadan keyin beta stable'ga aylanadi va shu paytda keyingi beta ochiladi. Ko'pchilik dasturchilar stable'dan foydalanadi, beta'ni esa CI'da sinab, regressiyalarni oldindan topishga yordam beradi.

Rust Forge'dagi release jarayoni sahifasi kalendarni aniqlashtiradi: shoxlarni ko'tarish (promotion) Dushanba kuni qilinadi, release kuni esa Payshanba. Haqiqatan 1.100.0 2026-11-12 da, Payshanba kuni chiqqan. Olti hafta (42 kun) qo'shsak, 1.101.0 uchun jadval 2026-12-24 ni beradi, yana Payshanba.

Versiya raqami ma'nosi: `1.100.1` ichida `1` hali ham "Rust 1" (2015 dagi va'da), `100` minor release (har olti haftada +1), oxirgi `1` esa point release. Release notes'ga ko'ra 1.100.1 (2026-11-27) iteratorlar bilan bog'liq regressiyani tuzatgan: ba'zi turlar `Iterator` implementatsiyasiga ega deb tan olinmay qolgan edi. Point release yangi imkoniyat qo'shmaydi, faqat tuzatadi.

## Misol: birinchi ishlaydigan dastur va toolchain

Quyidagi dastur bu kursning kichik namunasi: datchik ko'rsatkichlaridan o'rtacha yoqilg'i darajasini hisoblaydi. Hozir hamma satrni tushunishingiz shart emas. Qaysi qismlar sizga tanish ekaniga e'tibor bering va "yangi" ko'ringan joylarni belgilab qo'ying: ularning hammasi 3-8 darslarda o'z o'rnini topadi.

```rust run
fn average_fuel(readings: &[f64]) -> f64 {
    let mut total = 0.0;
    for r in readings {
        total += r;
    }
    total / readings.len() as f64
}

fn main() {
    let tank = [41.5, 40.9, 40.2, 39.8];
    let avg = average_fuel(&tank);
    println!("o'rtacha: {avg:.2} litr");
    println!("o'lchovlar soni: {}", tank.len());
}
```

```text
o'rtacha: 40.60 litr
o'lchovlar soni: 4
```

Nimalar bor:

- `fn average_fuel(readings: &[f64]) -> f64` - funksiya. Parametr tipi yozilishi shart: `&[f64]` "f64 sonlari ketma-ketligiga qarz olingan ko'rinish" degani (slice, 7-dars; `&` qarz olish, 12-dars). Qaytarish tipi `-> f64`.
- `let mut total = 0.0;` - o'zgaruvchi. Rust'da o'zgaruvchi default holatda o'zgarmas, o'zgartirish uchun `mut` kerak (3-dars).
- `total / readings.len() as f64` - `len()` `usize` qaytaradi, `f64` ga bo'linish uchun aniq konversiya (`as`) talab qilinadi. Rust sonli tiplarni yashirincha aralashtirmaydi (4-dars).
- Oxirgi ifoda `total / ...` da nuqta-vergul yo'q: bu funksiyaning qaytarish qiymati (5-dars).
- `{avg:.2}` - format satri ichida o'zgaruvchi nomi va ikki xonali aniqlik.

Natija har safar bir xil, shuning uchun `run` bloki mos. Toolchain qismi: bu dasturni terminalda `rustc --edition 2024 fayl.rs` bilan kompilyatsiya qilish mumkin, lekin real loyiha `cargo` orqali quriladi. Bu 2-darsning mavzusi.

Kurs tuzilmasi: 90 dars, 10 modul. 1-modul (siz hozir shu yerdasiz) toolchain va tilning kundalik qismini beradi. 2-modul ownership, borrowing va lifetime'lar: Rust'ning yuragi. 3-modul tiplar tizimi va trait'lar, 4-modul xatolar va modullar, 5-modul kolleksiyalar va smart pointer'lar, 6-modul thread'lar, 7-modul async va tokio, 8-modul unsafe va makroslar, 9-modul axum bilan backend, 10-modul performance va yakuniy loyiha. Har dars bir xil tartibda: muammo, g'oya, chuqurroq, misol, qachon qo'llamaslik, xulosa, keyin quiz va topshiriq.

## Qachon qo'llamaslik kerak

Rust har bir vazifa uchun to'g'ri tanlov emas va buni boshidan bilish foydali:

- Tez prototip va bir martalik skriptlar. Python yoki TypeScript'da yarim soatda tayyor bo'ladigan narsa Rust'da ko'proq vaqt oladi, chunki kompilyator hamma holatni ko'rib chiqishni talab qiladi. Ma'lumot tahlili, admin skriptlari, bir martalik migratsiyalar uchun Rust odatda ortiqcha.
- Jamoa Rust bilmasa va muddat qisqa bo'lsa. O'rganish egri chizig'i haqiqiy: ownership va lifetime'larni ichki tushunish bir necha hafta oladi. Bu xarajatni loyiha foydasi bilan solishtirish kerak.
- Ekotizim yetishmaydigan sohalar. Ba'zi kutubxonalar (masalan, ayrim korporativ SDK'lar) Rust uchun yo'q yoki yetuk emas. Bunday holda FFI (71-dars) orqali boshqa tildagi kutubxonani chaqirishga to'g'ri keladi.
- Kompilyatsiya vaqti. Rust kompilyatori ko'p tekshiruv va optimizatsiya qiladi, shuning uchun katta loyihalarda to'liq build sezilarli vaqt oladi va CI'ga ta'sir qiladi. Biz bu yerda raqam keltirmaymiz, chunki o'lchamadik: u loyiha hajmiga va mashinaga bog'liq. Kamaytirish yo'llari (inkremental build, profil sozlamalari) 36- va 87-darslarda.
- "Xavfsiz" so'zini kengaytirib talqin qilmang. Rust mantiqiy xatolarni, noto'g'ri biznes qoidalarni, SQL injection kabi ilova darajasidagi zaifliklarni oldini olmaydi. `unsafe` blok esa kompilyator tekshiruvini o'chiradi va javobgarlik sizda qoladi (68-dars).

## Boshqa tillar bilan: nimani kutish kerak

TypeScript/Node.js'dan kelgan bo'lsangiz: bu yerda GC va exception yo'q. Xotira qiymat doirasi tugaganda avtomatik bo'shatiladi (deterministik), xatolar esa qiymat sifatida qaytariladi (`Result`, 31-dars), tiplar JavaScript'dagi `any` bilan emas, aniq va majburiy. TypeScript'ning tip tizimi runtime'da yo'qoladi, Rust tiplari esa kodning tezligiga va xotira joylashuviga ta'sir qiladi.

Go'dan kelsangiz: Go'dagi "oddiylik, tez kompilyatsiya, GC" o'rniga Rust "nazorat, GC'siz bashorat, kuchli tip tizimi" beradi. Go'dagi goroutine'lar o'rniga Rust'da OS thread'lar va async (6-7 modullar), `nil` o'rniga `Option` (22-dars), `error` qiymati o'rniga `Result`. Ikkala tilda ham xato qiymat sifatida qaytadi, lekin Rust kompilyatori sizni xatoni e'tiborsiz qoldirishdan qaytaradi.

C/C++'dan kelsangiz: Rust sizga tanish past darajali nazoratni (xotira joylashuvi, hech qanday yashirin allokatsiya, GC yo'q) saqlaydi, lekin use-after-free, double free, data race kabi xatolarni safe kodda kompilyatsiya xatosiga aylantiradi. Buning evaziga qat'iy qoidalar kerak va ba'zi mumkin bo'lgan to'g'ri C++ naqshlari Rust'da to'g'ridan-to'g'ri yozilmaydi.

## Xulosa

- Rust xotira va thread xavfsizligini runtime'da emas, kompilyatsiya vaqtida tekshiradi: GC yo'q, runtime xarajati yo'q, lekin safe kodda use-after-free va data race yozib bo'lmaydi.
- Narx: o'rganish egri chizig'i. Kompilyator xabarlarini o'qishni o'rganish (masalan, E0382) kursning doimiy mashqi.
- Edition (2015, 2018, 2021, 2024) buzuvchi o'zgarishlarni to'playdigan opt-in mexanizm. Turli edition'dagi crate'lar birga ishlaydi, migratsiya `cargo fix` bilan asosan avtomatik.
- Release sikli olti haftalik: nightly, beta, stable. Release kuni Payshanba. 1.100.0 (2026-11-12) minor release, 1.100.1 esa regressiyani tuzatuvchi point release.
- Bu kursdagi barcha kod Rust 1.100.1 va edition 2024 bilan tekshirilgan. Keyingi dars toolchain'ni (rustup, cargo) o'rnatish va loyiha tuzilishini beradi.
