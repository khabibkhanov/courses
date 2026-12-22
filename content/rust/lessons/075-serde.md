---
n: 75
slug: serde
title: "serde: serializatsiya va deserializatsiya"
summary: "serde Rust tiplarini JSON va boshqa formatlarga nima uchun va qanday aylantiradi: data model, derive makrosi, atributlar, enum ko'rinishlari, maxsus Visitor, zero-copy deserializatsiya va kirish chegarasida tekshiruv."
duration: 45
sources:
  - id: serde
    note: "Data model, Attributes (container, variant va field atributlari), Enum representations va Custom serialization bo'limlari"
  - id: serde-json
    note: "from_str, to_string, Value, json! makrosi va Error tipi; NaN va cheksiz float'lar uchun null qaytarish xatti-harakati"
  - id: rust-std
    note: "TryFrom trait'i: #[serde(try_from = \"...\")] atributi aynan shu trait'ga tayanadi"
quiz:
  - q: "Struct'da `device_id: u32` maydoni bor, `rename_all` atributi yo'q. Qurilma `{\"deviceId\": 7, \"lat\": 1.0}` yuboradi. `serde_json::from_str` nima qaytaradi?"
    options:
      - "Ok: serde `camelCase` kalit `deviceId` ni `device_id` maydoniga o'zi moslab oladi"
      - "Ok, lekin `device_id` 0 bo'lib qoladi, chunki yo'q maydonga `u32` default qiymati beriladi"
      - "Err: `missing field`, chunki `deviceId` noma'lum kalit sifatida jimgina e'tiborsiz qoldiriladi"
      - "Err: `unknown field`, chunki derive default holatda noma'lum kalitlarni darhol rad etadi"
    answer: 2
    explain: "Default holatda serde noma'lum kalitlarni jimgina tashlab yuboradi (rad etish uchun `deny_unknown_fields` kerak). Kerakli `device_id` esa topilmaydi, shuning uchun ``missing field `device_id` `` xatosi chiqadi. Nom moslash faqat `rename` yoki `rename_all` bilan aniq yoziladi."
  - q: "`fuel_level: Option<f32>` maydoni JSON'da umuman yo'q. Maydonda hech qanday serde atributi berilmagan. Natija qanday?"
    options:
      - "`missing field` xatosi: `#[serde(default)]` majburiy"
      - "`None` bo'ladi: derive yo'q `Option<T>` maydonini xato demaydi"
      - "`Some(0.0)` bo'ladi: yo'q maydonga `f32` default qiymati qo'yiladi"
      - "Xato chiqadi: `None` faqat `deny_unknown_fields` bilan olinadi"
    answer: 1
    explain: "Derive makrosi `Option<T>` maydonlarini alohida qayta ishlaydi: kalit yo'q bo'lsa `None`. Boshqa tiplar uchun (masalan `Vec<String>`) yo'q maydonni qabul qilish uchun `#[serde(default)]` kerak."
  - q: "Quyidagi JSON uchun qaysi enum ko'rinishi mos? `{\"type\":\"alarm\",\"code\":\"E42\"}`"
    options:
      - "Externally tagged (default): `{\"Alarm\": {\"code\": \"E42\"}}` shaklini beradi"
      - "Adjacently tagged: `#[serde(tag = \"type\", content = \"code\")]`"
      - "Untagged: variant nomi kerak emas"
      - "Internally tagged: `#[serde(tag = \"type\", rename_all = \"snake_case\")]`"
    answer: 3
    explain: "Tag maydoni boshqa maydonlar bilan bir xil darajada turgan shakl internally tagged deyiladi. Externally tagged variant nomini tashqi kalit qiladi, adjacently tagged tag va ma'lumotni ikki alohida kalitga ajratadi (`{\"t\":..., \"c\":...}`), untagged esa tag'ni umuman yozmaydi."
  - q: "`#[serde(untagged)]` enum'ga mos kelmaydigan JSON berildi. Xato xabari qanday bo'ladi va nega?"
    options:
      - "Umumiy `did not match any variant` xabari: har variantning aniq xatosi yo'qoladi"
      - "Kompilyatsiya xatosi: serde variantlar JSON'ga mos kelishini build paytida tekshiradi"
      - "Panic: untagged enum noma'lum shaklni uchratsa `unreachable!` ishlaydi"
      - "Aniq variant va maydon ko'rsatiladi, chunki serde eng yaqin mos variantni tanlaydi"
    answer: 0
    explain: "Untagged'da serde ma'lumotni buferga oladi va variantlarni tartib bilan sinaydi; hammasi muvaffaqiyatsiz bo'lsa, umumiy xabar chiqadi: `data did not match any variant of untagged enum Payload`. Shu sabab xato diagnostikasi yomonlashadi va sekinroq ishlaydi. Imkon bo'lsa tag'li ko'rinish afzal."
  - q: "`struct Latitude(f64)` ga `#[serde(try_from = \"f64\")]` qo'yildi va `TryFrom<f64>` -90..=90 ni tekshiradi. `{\"lat\": 141.3}` kelsa nima bo'ladi?"
    options:
      - "`Latitude(141.3)` yaratiladi: tekshiruv `try_from` qo'lda chaqirilgandagina ishlaydi"
      - "Dastur panic qiladi, chunki serde `TryFrom` qaytargan `Err` ni ichkarida `unwrap` qiladi"
      - "Deserializatsiya `TryFrom` xato matni bilan `Err` beradi, noto'g'ri `Latitude` yaratilmaydi"
      - "serde `Err` ni ko'rib, qiymatni oraliq chegarasiga, ya'ni `Latitude(90.0)` ga qirqadi"
    answer: 2
    explain: "`try_from` atributi serde'ga avval `f64` ni o'qishni, keyin `TryFrom` chaqirishni aytadi. `Err` esa deserializatsiya xatosiga aylanadi va joyi (qator, ustun) bilan qaytadi. Bu 'parse, don't validate' yondashuvi: tip o'zi to'g'ri qiymatni kafolatlaydi."
  - q: "`fn parse<T: DeserializeOwned>(raw: &str) -> T` funksiyasini `struct Note<'a> { text: &'a str }` bilan chaqirish nega kompilyatsiya bo'lmaydi?"
    options:
      - "`&str` maydonli struct'ga `Deserialize` derive qilib bo'lmaydi, chunki serde qarz olmaydi"
      - "`DeserializeOwned` qarz olmaslikni talab qiladi, `Note<'a>` esa kirishdan qarz oladi"
      - "serde_json matn maydonlari uchun faqat `String` ni qo'llaydi, `&str` uchun impl yo'q"
      - "`Note<'a>` dagi `'a` funksiyada `'static` bo'lishi shart, literal berilsa kompilyatsiya bo'ladi"
    answer: 1
    explain: "`Note<'a>` faqat aniq bir lifetime uchun `Deserialize<'a>` ni amalga oshiradi va kirish matnidan qarz oladi. `DeserializeOwned` esa `for<'de> Deserialize<'de>` ga teng: ma'lumot kirish bufferiga bog'liq bo'lmasligi shart. Yechim: `String`/`Cow` maydonlar yoki chaqiruvchi bufferni tirik ushlab turadigan `Deserialize<'a>` bound."
task:
  title: "Tekis JSON xabarini enum'ga o'qing"
  prompt: |
    Qurilmalar quyidagi tekis shakldagi JSON yuboradi: `{"deviceId": 7, "type": "fuel", "liters": 41.5}`. `type` kaliti hodisa turini belgilaydi (`fuel`, `ignition`, `heartbeat`), qolgan maydonlar turga bog'liq.

    Starter kodi kompilyatsiya bo'ladi, lekin hamma namuna `missing field `device_id`` xatosi bilan tugaydi: struct maydonlari JSON'ga mos emas, `Event` esa boshqa ko'rinishda kutilmoqda.

    `Message` va `Event` ga kerakli serde atributlarini qo'shing, shunda: uchta to'g'ri namuna o'qiladi; `liters` yo'q namuna `missing field `liters`` bilan, noma'lum tur (`door`) esa `unknown variant` bilan rad etiladi. Tiplarning nomi va maydonlarini o'zgartirmang, faqat atributlar qo'shing.
  lang: rust
  starter: |
    use serde::Deserialize;

    #[derive(Debug, Deserialize)]
    struct Message {
        device_id: u32,
        event: Event,
    }

    #[derive(Debug, Deserialize)]
    enum Event {
        Fuel { liters: f32 },
        Ignition { on: bool },
        Heartbeat,
    }

    fn describe(e: &Event) -> String {
        match e {
            Event::Fuel { liters } => format!("yoqilg'i {liters} l"),
            Event::Ignition { on } => format!("kontakt {}", if *on { "yoniq" } else { "o'chiq" }),
            Event::Heartbeat => "heartbeat".to_string(),
        }
    }

    fn main() {
        let samples = [
            r#"{"deviceId": 7, "type": "fuel", "liters": 41.5}"#,
            r#"{"deviceId": 7, "type": "ignition", "on": true}"#,
            r#"{"deviceId": 7, "type": "heartbeat"}"#,
            r#"{"deviceId": 7, "type": "fuel"}"#,
            r#"{"deviceId": 7, "type": "door"}"#,
        ];
        for raw in samples {
            match serde_json::from_str::<Message>(raw) {
                Ok(m) => println!("{} -> {}", m.device_id, describe(&m.event)),
                Err(e) => println!("xato: {e}"),
            }
        }
    }
  solution: |
    use serde::Deserialize;

    #[derive(Debug, Deserialize)]
    #[serde(rename_all = "camelCase")]
    struct Message {
        device_id: u32,
        #[serde(flatten)]
        event: Event,
    }

    #[derive(Debug, Deserialize)]
    #[serde(tag = "type", rename_all = "snake_case")]
    enum Event {
        Fuel { liters: f32 },
        Ignition { on: bool },
        Heartbeat,
    }

    fn describe(e: &Event) -> String {
        match e {
            Event::Fuel { liters } => format!("yoqilg'i {liters} l"),
            Event::Ignition { on } => format!("kontakt {}", if *on { "yoniq" } else { "o'chiq" }),
            Event::Heartbeat => "heartbeat".to_string(),
        }
    }

    fn main() {
        let samples = [
            r#"{"deviceId": 7, "type": "fuel", "liters": 41.5}"#,
            r#"{"deviceId": 7, "type": "ignition", "on": true}"#,
            r#"{"deviceId": 7, "type": "heartbeat"}"#,
            r#"{"deviceId": 7, "type": "fuel"}"#,
            r#"{"deviceId": 7, "type": "door"}"#,
        ];
        for raw in samples {
            match serde_json::from_str::<Message>(raw) {
                Ok(m) => println!("{} -> {}", m.device_id, describe(&m.event)),
                Err(e) => println!("xato: {e}"),
            }
        }
    }
  solutionNotes: |
    - `Message` ustidagi `rename_all = "camelCase"` `device_id` ni `deviceId` ga moslaydi.
    - `#[serde(flatten)]` `event` maydonini alohida `"event": {...}` ob'ekti sifatida emas, `Message` bilan bir xil darajadagi kalitlar sifatida o'qiydi. Shu sababli JSON tekis qoladi.
    - `Event` ustida `tag = "type"` internally tagged ko'rinishni yoqadi: tur kaliti boshqa maydonlar bilan yonma-yon turadi. `rename_all = "snake_case"` variant nomlarini `fuel`, `ignition`, `heartbeat` ga aylantiradi.
    - Xato xabarlari serde'dan keladi: `missing field `liters`` va `unknown variant `door`, expected one of ...`. Ularni o'zingiz yozmadingiz, derive bergan.
    - `flatten` va ichki tag buferlash orqali ishlaydi, shuning uchun juda issiq yo'lda (sekundiga yuz minglab xabar) o'lchab ko'rish kerak. Tekis formatni siz boshqarmasangiz, boshqa tanlov yo'q.
  checklist:
    - "`{\"deviceId\": 7, \"type\": \"fuel\", \"liters\": 41.5}` o'qiladi: `7 -> yoqilg'i 41.5 l`"
    - "`ignition` va `heartbeat` namunalari ham o'qiladi"
    - "`liters` yo'q namuna `missing field` bilan rad etiladi"
    - "Noma'lum tur `unknown variant` xatosini beradi"
    - "Tip nomlari va maydonlar o'zgarmagan, faqat atributlar qo'shilgan"
---

## Muammo

Telemetriya servisi ikki chegarada ma'lumot almashadi: qurilma yoki mijoz yuborgan baytlar servisga kiradi, servis javobi esa tashqariga chiqadi. Ikkala chegarada ham ma'lumot Rust tipi bilan matn (odatda JSON) orasida aylantirilishi kerak. Qo'lda yozilgan parser har bir maydon uchun o'nlab qator, har bir xato holati uchun alohida tekshiruv talab qiladi va tez eskiradi: yangi maydon qo'shilsa, ikki joyni (o'qish va yozish) sinxron o'zgartirish kerak.

Node.js'da bu muammo deyarli sezilmaydi: `JSON.parse` istalgan matnni ob'ektga aylantiradi va natija `any` bo'lib qoladi. Qurilma `speedKmh` o'rniga `speed` yuborsa, xato servisning ichkarisida, `undefined` bilan arifmetikada, bir necha qatlam keyin chiqadi. TypeScript'da ham `JSON.parse(raw) as Reading` faqat kompilyatorni tinchlantiradi, ma'lumotni tekshirmaydi. Shu sababli jamoalar zod yoki class-validator kabi alohida kutubxona qo'shadi. Rust'da esa tiplar tizimi va deserializatsiya bitta mexanizm: `Reading` tipini e'lon qilsangiz, noto'g'ri shakldagi kirish `Reading` qiymatiga aylanmaydi, `Err` qaytadi. Bu mexanizm `serde` crate'i.

Bu dars serde nima qilishini, uning ichki modelini, kundalik atributlarni, enum'larning to'rt ko'rinishini va o'zingizning aylantirish mantiqingizni qanday ulashni ko'rsatadi. Keyingi darslarda axum (76-dars) `Json<T>` extractor'i aynan shu mexanizm ustiga qurilganini ko'rasiz, sqlx (79-dars) esa o'z tiplarini qatordan o'qiydi, lekin g'oya shunga o'xshash.

## Asosiy g'oya

### Ikki trait, ko'p format

serde ikkita trait'dan iborat: `Serialize` (tip o'zini qanday tavsiflaydi) va `Deserialize` (tip qanday qilib o'qiladi). Formatlar (JSON, TOML, MessagePack, bincode) esa ikkita boshqa trait'ni, `Serializer` va `Deserializer`ni amalga oshiradi. Format va tip bir-birini bilmaydi, ularni **serde data model** ulaydi. Data model 29 ta tipdan iborat tavsif (serde hujjati shunday sanaydi): butun sonlar, float, matn, bayt, `Option`, birlik, ketma-ketlik, map, struct, enum variantlari. `Serialize` implementatsiyasi o'zini shu modelga tarjima qiladi, `Serializer` esa modeldan o'z formatiga yozadi. Natijada N ta tip va M ta format uchun N + M ta implementatsiya yetadi, N * M emas.

Bu yondashuvning narxi nolga yaqin: hammasi generic va monomorphization (30-dars) orqali har juft (tip, format) uchun alohida kod bo'lib kompilyatsiya qilinadi. Reflection yo'q, runtime'da maydon nomlarini qidirish yo'q. Natija odatda qo'lda yozilgan parserga yaqin tezlikda ishlaydi, lekin buni o'zingiz o'lchamasdan raqam keltirib bo'lmaydi (85-dars).

### derive va atributlar

Amalda siz `Serialize` va `Deserialize` ni qo'lda yozmaysiz, derive makrosi (73-dars) tip e'loniga qarab kod hosil qiladi. Quyidagi misolda kundalik atributlarning uchtasi bor: `rename_all` (JSON'dagi kalitlar `camelCase`, Rust'dagi maydonlar `snake_case`), `skip_serializing_if` (bo'sh ro'yxatni chiqarmaslik) va `default` (kalit yo'q bo'lsa `Default::default()`).

```rust run
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Reading {
    device_id: u32,
    lat: f64,
    lon: f64,
    speed_kmh: f32,
    fuel_level: Option<f32>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    tags: Vec<String>,
}

fn main() {
    let r = Reading {
        device_id: 17,
        lat: 41.2995,
        lon: 69.2401,
        speed_kmh: 62.5,
        fuel_level: None,
        tags: vec![],
    };
    let json = serde_json::to_string(&r).unwrap();
    println!("{json}");

    let incoming =
        r#"{"deviceId": 18, "lat": 39.65, "lon": 66.96, "speedKmh": 0, "tags": ["idle"]}"#;
    let parsed: Reading = serde_json::from_str(incoming).unwrap();
    println!("{parsed:?}");

    for bad in [
        r#"{"deviceId": 19, "lat": 1.0, "lon": 2.0}"#,
        r#"{"deviceId": -1, "lat": 1.0, "lon": 2.0, "speedKmh": 5}"#,
        r#"{"deviceId": 19, "lat": "41.3", "lon": 2.0, "speedKmh": 5}"#,
        r#"{"deviceId": 19, "lat": 1.0, "lon": 2.0, "speedKmh": 5"#,
    ] {
        match serde_json::from_str::<Reading>(bad) {
            Ok(v) => println!("ok: {v:?}"),
            Err(e) => println!("xato: {e}"),
        }
    }
}
```

Chiqish (lokal ishga tushirilgan, serde 1.0.230, serde_json 1.0.157):

```text
{"deviceId":17,"lat":41.2995,"lon":69.2401,"speedKmh":62.5,"fuelLevel":null}
Reading { device_id: 18, lat: 39.65, lon: 66.96, speed_kmh: 0.0, fuel_level: None, tags: ["idle"] }
xato: missing field `speedKmh` at line 1 column 40
xato: invalid value: integer `-1`, expected u32 at line 1 column 15
xato: invalid type: string "41.3", expected f64 at line 1 column 30
xato: EOF while parsing an object at line 1 column 54
```

Bu natijadan bir nechta qoida kelib chiqadi. Birinchidan, `Option<f32>` bo'lgan `fuel_level` serializatsiyada `null` bo'lib chiqdi, kirishda esa kalit umuman yo'q bo'lsa ham `None` bo'ldi: derive `Option<T>` maydonlarini alohida qayta ishlaydi va `#[serde(default)]` talab qilmaydi. Ikkinchidan, `Vec<String>` maydoni kirishda yo'q bo'lishi uchun `default` kerak, chiqishda bo'sh bo'lsa tashlab yuborish uchun `skip_serializing_if`. Uchinchidan, noma'lum kalitlar jimgina e'tiborsiz qoldiriladi: bu eskirgan va yangi qurilmalar bir xil servisga yozganda foydali (forward compatibility), lekin imlo xatosini yashirishi mumkin. Shunday joylarda `#[serde(deny_unknown_fields)]` qo'yiladi.

To'rtinchidan, xato xabarlariga qarang. Ularning hammasi joy (qator va ustun) va sabab bilan keladi: `missing field`, `invalid value: integer -1, expected u32` (manfiy son `u32`ga sig'maydi), `invalid type: string "41.3", expected f64` (serde matn va sonni o'zi aylantirmaydi) va `EOF while parsing`. JavaScript'da `"41.3"` jimgina matn bo'lib qolib, keyingi hisobni buzar edi. Bu serde'ning asosiy xususiyati: tip nima kutayotganini aniq aytadi, mos kelmasa xato qaytaradi.

Bu xatolarni HTTP javobiga aylantirish 77-darsning mavzusi. Bu yerda esa `serde_json::Error` qiymati shunchaki `Display` va `std::error::Error` amalga oshiradigan oddiy xato ekanini yodda tuting (33-dars).

## Chuqurroq: enum, flatten va Visitor

### Enum'ning to'rt ko'rinishi

Telemetriyada hodisalar turli shaklda keladi: kontakt yoqildi, signal ishladi, heartbeat. Rust'da bu `enum`. JSON'da esa enum'ning bir nechta ifodalanishi bor va serde to'rttasini beradi. Ularning hammasi bitta faylda:

```rust run
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
enum External {
    Ignition { on: bool },
    Alarm(String),
    Heartbeat,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
enum Internal {
    Ignition { on: bool },
    Alarm { code: String },
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "t", content = "c")]
enum Adjacent {
    Fuel(f32),
    Door(bool),
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(untagged)]
enum Payload {
    Gps { lat: f64, lon: f64 },
    Fuel { liters: f32 },
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct Strict {
    id: u32,
}

#[derive(Debug, Serialize, Deserialize)]
struct Meta {
    source: String,
    seq: u64,
}

#[derive(Debug, Serialize, Deserialize)]
struct Envelope {
    device_id: u32,
    #[serde(flatten)]
    meta: Meta,
}

fn main() {
    let ev = [
        External::Ignition { on: true },
        External::Alarm("door".into()),
        External::Heartbeat,
    ];
    println!("{}", serde_json::to_string(&ev).unwrap());

    let i = Internal::Alarm { code: "E42".into() };
    println!("{}", serde_json::to_string(&i).unwrap());
    let back: Internal = serde_json::from_str(r#"{"type":"ignition","on":false}"#).unwrap();
    println!("{back:?}");

    println!("{}", serde_json::to_string(&Adjacent::Fuel(41.5)).unwrap());
    println!("{}", serde_json::to_string(&Adjacent::Door(true)).unwrap());

    let p: Payload = serde_json::from_str(r#"{"liters": 38.0}"#).unwrap();
    println!("{p:?}");
    match serde_json::from_str::<Payload>(r#"{"volts": 12.4}"#) {
        Ok(v) => println!("ok: {v:?}"),
        Err(e) => println!("xato: {e}"),
    }
    let g = Payload::Gps { lat: 1.5, lon: 2.5 };
    println!("{}", serde_json::to_string(&g).unwrap());

    match serde_json::from_str::<Strict>(r#"{"id": 1, "idd": 2}"#) {
        Ok(v) => println!("ok: {}", v.id),
        Err(e) => println!("xato: {e}"),
    }

    let env = Envelope {
        device_id: 9,
        meta: Meta {
            source: "gateway-3".into(),
            seq: 120,
        },
    };
    let s = serde_json::to_string(&env).unwrap();
    println!("{s}");
    let back: Envelope = serde_json::from_str(&s).unwrap();
    println!("{back:?}");
}
```

```text
[{"Ignition":{"on":true}},{"Alarm":"door"},"Heartbeat"]
{"type":"alarm","code":"E42"}
Ignition { on: false }
{"t":"Fuel","c":41.5}
{"t":"Door","c":true}
Fuel { liters: 38.0 }
xato: data did not match any variant of untagged enum Payload
{"lat":1.5,"lon":2.5}
xato: unknown field `idd`, expected `id` at line 1 column 15
{"device_id":9,"source":"gateway-3","seq":120}
Envelope { device_id: 9, meta: Meta { source: "gateway-3", seq: 120 } }
```

- **Externally tagged** (default): `{"Ignition":{"on":true}}`. Variant nomi tashqi kalit, birlik variant (`Heartbeat`) esa oddiy matn. JSON ierarxiyasi chuqurroq bo'ladi va tashqi tizim bilan shartnomada kamdan-kam mos tushadi.
- **Internally tagged** (`tag = "type"`): `{"type":"alarm","code":"E42"}`. Tashqi API'larda eng ko'p uchraydigan shakl, TypeScript'dagi discriminated union'ga to'g'ri keladi. Cheklov: tuple variantlar va yalang'och qiymatli (masalan `Fuel(f32)`) variantlar bu ko'rinishda ishlamaydi, chunki tag qo'shiladigan ob'ekt yo'q. Mana shu `internally tagged enum` darsning topshirig'ida ham ishlatiladi.
- **Adjacently tagged** (`tag = "t", content = "c"`): tag va ma'lumot ikki alohida kalitda. Yalang'och qiymatli variantlar (`Fuel(f32)`) uchun qulay.
- **Untagged**: tag yo'q, serde variantlarni tartib bilan sinab, birinchi mos kelganini oladi. Natijada `untagged enum` tashqi tizim formatiga moslash uchun kerak bo'ladi, lekin narxi bor: ma'lumot ichki buferga yig'iladi, ishlash sekinlashadi, hech bir variant mos kelmasa, xabar `data did not match any variant of untagged enum Payload` bo'ladi va qaysi maydon xato ekanini aytmaydi. Variantlar tartibi ham muhim: ikkita variant bir xil shaklga mos kelsa, birinchisi yutadi.

Ko'p qurilma protokollarida tag'li ko'rinish tanlansa, xato diagnostikasi ham yaxshi, tezlik ham yaxshi bo'ladi. Untagged'ni faqat tashqi tomon sizga shakl bermagan holda ishlating.

`#[serde(flatten)]` ham xuddi shunday buferlash orqali ishlaydi. U ichki struct maydonlarini tashqi ob'ekt darajasiga ko'taradi (`Envelope` misolidagi `source` va `seq`). Qayta ishlatiladigan meta-maydonlar (`source`, `seq`, `receivedAt`) uchun qulay, lekin `deny_unknown_fields` bilan birga ishlamaydi va juda katta xabarlarda narx bor.

### Maxsus tekshiruv: try_from va Visitor

Ko'pchilik xatolar tip to'g'ri, lekin qiymat mantiqsiz bo'lganda chiqadi: kenglik 141.3. Bunday qiymat serde'dan o'tib, servisning ichida muammo tug'diradi. Yechim: tekshiruvni tipga ko'chirish. `#[serde(try_from = "f64")]` serde'ga avval `f64` o'qishni, keyin `TryFrom<f64>` chaqirishni buyuradi. `Err` deserializatsiya xatosiga aylanadi, shu sababli noto'g'ri `Latitude` qiymati dasturda mavjud bo'la olmaydi (23-dars g'oyasi: noto'g'ri holat ifodalanmasin). `Serialize` esa oddiy `#[derive]` bilan yoziladi.

Bundan murakkabroq holatda `Deserialize` ni o'zingiz yozasiz. Buning uchun `Visitor` kerak: serde formatdan ma'lumotni qanday turda topgan bo'lsa, shu turga mos `visit_*` metodini chaqiradi. Quyidagi `Speed` tipi JSON'da `62`, `62.5` yoki `"70 km/h"` ko'rinishida kelishi mumkin (turli firmware versiyalari), bu holda `deserialize_any` chaqiriladi va tur formatning o'zidan bilinadi. Kod bitta faylda:

```rust run
use serde::de::{self, Visitor};
use serde::{Deserialize, Deserializer, Serialize};
use std::fmt;

/// Kenglik: faqat -90..=90. Tekshiruv parse paytida bajariladi.
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
#[serde(try_from = "f64")]
struct Latitude(f64);

impl TryFrom<f64> for Latitude {
    type Error = String;

    fn try_from(v: f64) -> Result<Self, Self::Error> {
        if (-90.0..=90.0).contains(&v) {
            Ok(Latitude(v))
        } else {
            Err(format!("kenglik oralig'idan tashqarida: {v}"))
        }
    }
}

/// Tezlik: JSON'da son (62) yoki matn ("62 km/h") bo'lishi mumkin.
#[derive(Debug, Serialize)]
struct Speed(f32);

struct SpeedVisitor;

impl Visitor<'_> for SpeedVisitor {
    type Value = Speed;

    fn expecting(&self, f: &mut fmt::Formatter) -> fmt::Result {
        f.write_str("son yoki \"<son> km/h\" ko'rinishidagi matn")
    }

    fn visit_u64<E: de::Error>(self, v: u64) -> Result<Speed, E> {
        Ok(Speed(v as f32))
    }

    fn visit_f64<E: de::Error>(self, v: f64) -> Result<Speed, E> {
        Ok(Speed(v as f32))
    }

    fn visit_str<E: de::Error>(self, v: &str) -> Result<Speed, E> {
        let num = v.trim().trim_end_matches("km/h").trim();
        num.parse::<f32>()
            .map(Speed)
            .map_err(|_| E::invalid_value(de::Unexpected::Str(v), &self))
    }
}

impl<'de> Deserialize<'de> for Speed {
    fn deserialize<D: Deserializer<'de>>(d: D) -> Result<Self, D::Error> {
        d.deserialize_any(SpeedVisitor)
    }
}

#[derive(Debug, Deserialize)]
struct Point {
    lat: Latitude,
    speed: Speed,
}

fn main() {
    for raw in [
        r#"{"lat": 41.3, "speed": 62}"#,
        r#"{"lat": 41.3, "speed": 62.5}"#,
        r#"{"lat": 41.3, "speed": "70 km/h"}"#,
        r#"{"lat": 141.3, "speed": 10}"#,
        r#"{"lat": 41.3, "speed": "tez"}"#,
        r#"{"lat": 41.3, "speed": [1]}"#,
    ] {
        match serde_json::from_str::<Point>(raw) {
            Ok(p) => println!("ok: lat={} speed={}", p.lat.0, p.speed.0),
            Err(e) => println!("xato: {e}"),
        }
    }
}
```

```text
ok: lat=41.3 speed=62
ok: lat=41.3 speed=62.5
ok: lat=41.3 speed=70
xato: kenglik oralig'idan tashqarida: 141.3 at line 1 column 13
xato: invalid value: string "tez", expected son yoki "<son> km/h" ko'rinishidagi matn at line 1 column 28
xato: invalid type: sequence, expected son yoki "<son> km/h" ko'rinishidagi matn at line 1 column 24
```

`expecting` metodi xato xabarining "expected ..." qismini beradi: ikkita oxirgi satrga qarang, `invalid value: string "tez"` va `invalid type: sequence`. Birinchisi `visit_str` ichida `E::invalid_value` bilan, ikkinchisi esa `visit_seq` umuman amalga oshirilmaganidan serde'ning o'zi hosil qilgan. Qolgan barcha `visit_*` metodlar default holatda `invalid_type` xatosini qaytaradi, shu sababli faqat kerakli turlarni yozasiz. Muhim cheklov: `deserialize_any` faqat o'z-o'zini tavsiflaydigan formatlarda (JSON, TOML, MessagePack) ishlaydi. bincode kabi ixcham formatlar turni baytlarda saqlamaydi va `deserialize_any` ni qo'llamaydi, ya'ni untagged yoki flatten ishlatilgan tip ularda ishlamaydi.

### serde_json::Value va zero-copy

Har bir xabarni to'liq tipga parse qilish shart emas. Qurilmaning `payload` qismi turiga qarab o'zgaradi va hozircha faqat saqlab qo'yilsa kifoya. Buning uchun `serde_json::Value`: JSON'ning dinamik daraxti (`Null`, `Bool`, `Number`, `String`, `Array`, `Object`). U TypeScript'dagi `unknown` ga o'xshaydi: ichiga indeks bilan kirish mumkin, yo'q kalit panic qilmaydi, `Value::Null` qaytaradi.

```rust run
use serde::Deserialize;
use serde_json::{Value, json};

#[derive(Debug, Deserialize)]
struct Frame {
    device_id: u32,
    kind: String,
    // Qurilma turiga qarab shakli o'zgaradigan qism: hozircha parse qilinmaydi.
    payload: Value,
}

fn main() {
    let raw = r#"{
        "device_id": 5,
        "kind": "can",
        "payload": {"rpm": 2100, "temps": [78.5, 81.0], "dtc": null}
    }"#;
    let frame: Frame = serde_json::from_str(raw).unwrap();
    println!("{} {}", frame.device_id, frame.kind);
    println!("rpm = {}", frame.payload["rpm"]);
    println!("temps[1] = {:?}", frame.payload.pointer("/temps/1"));
    println!("yo'q kalit = {}", frame.payload["boost"]);
    println!("dtc null? {}", frame.payload["dtc"].is_null());

    let mut alert = json!({ "device_id": frame.device_id, "level": "warn" });
    alert["reason"] = json!(format!("rpm {}", frame.payload["rpm"]));
    println!("{alert}");

    println!("NaN -> {}", serde_json::to_string(&f64::NAN).unwrap());
    println!("u64::MAX -> {}", serde_json::to_string(&u64::MAX).unwrap());
}
```

```text
5 can
rpm = 2100
temps[1] = Some(Number(81.0))
yo'q kalit = null
dtc null? true
{"device_id":5,"level":"warn","reason":"rpm 2100"}
NaN -> null
u64::MAX -> 18446744073709551615
```

Ikkita nozik joy. Birinchisi, chiqishda `{"device_id":5,"level":"warn","reason":...}` kalitlari alifbo tartibida chiqdi: default holatda `Value` ob'ekti `BTreeMap`ga tayanadi va kiritilish tartibi saqlanmaydi (buni xohlasangiz, serde_json'ning `preserve_order` feature'i kerak). Ikkinchisi, `NaN` `null` ga aylandi: JSON'da NaN va cheksizlik yo'q, serde_json ularni xato emas, `null` qilib yozadi. GPS datchigi NaN yuborsa, mijoz `null` oladi. `u64::MAX` esa to'liq yoziladi, lekin JavaScript mijozi `Number` bilan 2 ning 53-darajasidan katta butun sonlarni yo'qotadi. Shu sababli katta identifikatorlarni matn sifatida uzatish odat.

Ikkinchi mavzu: **zero-copy deserialization**. `Deserialize<'de>` ning `'de` lifetime'i kirish buferining umri. Struct'da `&'a str` yoki `Cow<'a, str>` maydoni bo'lsa, serde matnni nusxalamay, kirish buferiga reference qilib qo'yadi (16-17-darslar). Bu tez, lekin natija kirish matnidan uzoq yashay olmaydi. Ko'pincha `String` maydoni oddiyroq va xavfsizroq. Farq `DeserializeOwned` bound'ida ko'rinadi: u `for<'de> Deserialize<'de>` ga teng, ya'ni kirish buferiga bog'lanmagan tipni talab qiladi.

Quyidagi kod kompilyatsiya bo'lmaydi: `Note<'a>` kirish matnidan qarz oladi, `parse` esa buferga bog'liq bo'lmagan tipni so'raydi.

```rust
use serde::Deserialize;
use serde::de::DeserializeOwned;

#[derive(Debug, Deserialize)]
struct Note<'a> {
    text: &'a str,
}

fn parse<T: DeserializeOwned>(raw: &str) -> T {
    serde_json::from_str(raw).unwrap()
}

fn main() {
    let n: Note = parse(r#"{"text": "ok"}"#);
    println!("{n:?}");
}
```

```text
error: implementation of `Deserialize` is not general enough
  --> src/bin/e75b.rs:14:19
   |
14 |     let n: Note = parse(r#"{"text": "ok"}"#);
   |                   ^^^^^^^^^^^^^^^^^^^^^^^^^^ implementation of `Deserialize` is not general enough
   |
   = note: `Note<'_>` must implement `Deserialize<'0>`, for any lifetime `'0`...
   = note: ...but `Note<'_>` actually implements `Deserialize<'1>`, for some specific lifetime `'1`
```

Xabar noodatiy ko'rinadi, lekin mazmuni oddiy: "har qanday lifetime uchun" talabi va "bitta aniq lifetime uchun" implementatsiya mos emas. `String` maydonli tip ishlatish yoki `T: Deserialize<'a>` bound qo'yib, buferni chaqiruvchida tirik saqlash orqali tuzatiladi. Eslatma: bu xato kodsiz (E-raqamsiz) chiqadi.

### Serialize yetishmasa

Ikkinchi keng tarqalgan xato: ichki tip derive qilinmagan. Bu kod kompilyatsiya bo'lmaydi:

```rust
use serde::Serialize;

struct Coord {
    lat: f64,
    lon: f64,
}

#[derive(Serialize)]
struct Reading {
    device_id: u32,
    at: Coord,
}

fn main() {
    let r = Reading { device_id: 1, at: Coord { lat: 1.0, lon: 2.0 } };
    println!("{}", serde_json::to_string(&r).unwrap());
}
```

```text
error[E0277]: the trait bound `Coord: serde::Serialize` is not satisfied
    --> src/bin/e75a.rs:8:10
     |
   8 | #[derive(Serialize)]
     |          ^^^^^^^^^ unsatisfied trait bound
...
  11 |     at: Coord,
     |     -- required by a bound introduced by this call
     |
help: the trait `Serialize` is not implemented for `Coord`
     = note: for local types consider adding `#[derive(serde::Serialize)]` to your `Coord` type
```

Derive faqat o'z tipi uchun kod hosil qiladi va har bir maydon tipi ham `Serialize` bo'lishini talab qiladi. Xato `#[derive(Serialize)]` qatorini ko'rsatadi, lekin sababi `Coord` da: shu qatordan emas, `help` qismidan o'qing. Boshqa crate'dagi tiplar uchun odatda o'sha crate'ning `serde` feature'ini yoqish kerak (masalan, vaqt yoki UUID crate'larida).

## Misol: kirish chegarasi

Hozirgacha ko'rilgan misollarni birlashtirsak, servisning kirish chegarasi shunday ko'rinadi: tashqi shakl DTO tiplarida (`deviceId`, tag'li hodisalar, `Latitude` kabi tekshiriladigan tiplar), ichki domen tiplari esa alohida. DTO (data transfer object) serde atributlari bilan to'lib ketadi, domen tipi esa toza qoladi va `From`/`TryFrom` (27-dars) bilan DTO'dan olinadi. Shunda tashqi format o'zgarishi ichki mantiqqa tegmaydi, atribut o'zgartirish faqat chegarada bo'ladi. Kichik servisda ikkita tip yozishni ortiqcha ko'rishingiz mumkin: u holda bitta tip yetadi, lekin tashqi shartnoma domen modelidan farq qila boshlagan zahoti ajratish kerak.

Topshiriqdagi tekis formatni (`{"deviceId":7,"type":"fuel","liters":41.5}`) hal qilish shu darsning uch atributini birlashtiradi: `rename_all`, `flatten` va `tag`. Yechim lokal ishga tushirilgan va quyidagi chiqishni beradi:

```text
7 -> yoqilg'i 41.5 l
7 -> kontakt yoniq
7 -> heartbeat
xato: missing field `liters` at line 1 column 31
xato: unknown variant `door`, expected one of `fuel`, `ignition`, `heartbeat` at line 1 column 31
```

Oxirgi ikki satr xato xabarlari: `missing field `liters`` va `unknown variant `door`, expected one of `fuel`, `ignition`, `heartbeat``. Ro'yxat variantlar nomidan avtomatik yig'ilgan, ya'ni enum'ga yangi variant qo'shsangiz xabar ham yangilanadi.

## Qachon qo'llamaslik kerak

- **Yuqori unumdorlik talab qilinadigan ichki kanal.** JSON matn formati: raqamlar matnga aylanadi va qaytadan parse qilinadi. Servislar orasida sekundiga yuz minglab xabar almashinsa, ikkilik format (MessagePack, bincode, Protobuf) mantiqli, lekin avval o'lchang. `deserialize_any` ni talab qiladigan `untagged`/`flatten` ikkilik formatlarning ba'zilarida ishlamaydi.
- **Struct'ning ichki tuzilishini jamoatchilik shartnomasi qilish.** Rust tipini to'g'ridan-to'g'ri `Serialize` qilsangiz, maydon nomini o'zgartirish API'ni buzadi. Tashqi API uchun alohida DTO afzal.
- **Hamma narsani `Value` qilib qoldirish.** `Value` TypeScript'ning `any` ga qaytishdir: tip tekshiruvi yo'qoladi va xatolar yana runtime'da chiqadi. `Value` faqat haqiqatan dinamik yoki hali ma'nosi noma'lum qismlarda ishlatiladi.
- **Untagged enum'ni "qulaylik" uchun tanlash.** Xato diagnostikasi yomon, tezlik past, variant tartibi nozik. Tashqi tomon belgilagan shakl bo'lmasa, tag'li ko'rinish yaxshiroq.
- **`deny_unknown_fields` ni hamma joyga qo'yish.** Rad etish qurilmalar parkini yangilashni qiyinlashtiradi: yangi firmware qo'shimcha maydon yuborishi bilan eski servis uni rad etadi. Qaysi tomon ustidan nazoratingiz borligiga qarab tanlang.

## Boshqa tillar bilan: TypeScript va Go

TypeScript'da `JSON.parse` tipsiz natija qaytaradi, shu sababli tashqaridan tekshiruv kutubxonasi (zod, io-ts) ulanadi va tip bilan sxema ikki marta e'lon qilinadi (yoki `z.infer` bilan bog'lanadi). Rust'da tip va sxema bitta e'lon. NestJS'dagi `class-transformer` va `class-validator` jufti serde'ning `rename_all`, `default` va `try_from` kombinatsiyasiga o'xshaydi, farqi: bu yerda tekshiruv kompilyatsiya vaqtida hosil qilingan kodda va reflection'siz.

Go'da `encoding/json` struct tag'lari (`json:"deviceId,omitempty"`) bilan ishlaydi va runtime reflection'ga tayanadi. Tag'dagi imlo xatosi ham, noma'lum maydonlar ham sukut bilan o'tadi, `omitempty` esa nol qiymat bilan "yo'q"ni ajrata olmaydi (`Option` bu muammoni hal qiladi). Go'da tag'li union yo'q: `type` maydoniga qarab qo'lda `switch` yoziladi, Rust'da buni `enum` bilan serde'ning o'zi bajaradi.

## Xulosa

- serde tiplarni formatlardan ajratadi: `Serialize`/`Deserialize` tip tomonida, `Serializer`/`Deserializer` format tomonida, ular data model orqali ulanadi.
- Derive va atributlar (`rename_all`, `default`, `skip_serializing_if`, `deny_unknown_fields`) tashqi shartnomani tipga bog'laydi; mos kelmaydigan kirish joy ko'rsatilgan xato bilan rad etiladi.
- `Option<T>` maydoni kalit yo'q bo'lsa `None` bo'ladi; boshqa tiplar uchun `#[serde(default)]` kerak.
- Enum to'rt ko'rinishga ega: externally, internally, adjacently tagged va untagged. Tag'li ko'rinish tezroq va xatolari aniqroq; untagged va flatten buferlash va xato matni evaziga ishlaydi.
- Tekshiruvni tipga ko'chiring: `try_from` yoki maxsus `Visitor` bilan noto'g'ri qiymat hech qachon yaratilmaydi.
- `Value` dinamik qismlar uchun, zero-copy esa `&str`/`Cow` bilan mumkin; `DeserializeOwned` kirish buferiga bog'lanmagan tipni talab qiladi.
