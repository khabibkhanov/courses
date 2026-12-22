---
n: 74
slug: build-rs-cfg
title: "build.rs, cfg va shartli kompilyatsiya"
summary: "cfg predikatlari (target_os, feature, debug_assertions), #[cfg], cfg_attr, cfg! va cfg_select!, Cargo feature'lari va ularning additive qoidasi, build.rs bilan kod generatsiyasi, maxsus cfg va check-cfg, host va target farqi, rerun-if va cargo:: yo'riqnomalari."
duration: 50
sources:
  - id: cargo-book
    note: "Build Scripts va Build Script Examples bo'limlari (cargo:: yo'riqnomalari, OUT_DIR, rerun-if-changed, CARGO_CFG_* o'zgaruvchilari, host va target ogohlantirishi); Features bo'limi (default, dep:, feature unification, additive qoida, o'zaro istisno feature'lar)"
  - id: rust-ref
    note: "Conditional compilation bo'limi: configuration predicate (option, all, any, not), set options (target_*, debug_assertions, test, panic), cfg va cfg_attr atributlari, cfg! va cfg_select! makroslari"
  - id: rustc-book
    note: "Checking conditional configurations: --check-cfg, unexpected_cfgs lint, well-known cfg nomlari va Cargo bilan ishlashi"
quiz:
  - q: "Quyidagi kod Linux'da kompilyatsiya bo'lmaydi: `error[E0425]: cannot find function 'only_windows' in this scope`.\n\n```rust\n#[cfg(windows)]\nfn only_windows() {}\n\nfn main() {\n    if cfg!(windows) {\n        only_windows();\n    }\n}\n```\nNega?"
    options:
      - "`cfg!` makrosi faqat `build.rs` ichida ishlaydi, oddiy kodda esa u har doim xatoga olib keladi, shuning uchun `if` kompilyatsiya bo'lmaydi"
      - "Kompilyator `if false` shoxini optimizatsiyada tashlaydi va shu bilan birga `only_windows` funksiyasini ham tekshiruvdan oldin o'chirib yuboradi"
      - "`only_windows` kabi `windows` so'zi bor nomlar platformaga xos deb zahiraga olingan, shuning uchun name resolution ularni topa olmaydi"
      - "`cfg!` faqat `false` beradi, shox esa baribir kompilyatsiya qilinadi, `#[cfg]` olib tashlagan funksiya topilmaydi"
    answer: 3
    explain: "`cfg!(...)` oddiy `true`/`false` literalga aylanadi, kod esa baribir parse va tur tekshiruvidan o'tadi. `#[cfg(...)]` esa itemni manbadan olib tashlaydi, shuning uchun chaqiruv nomni topa olmaydi: chaqiruvga ham `#[cfg(windows)]` qo'yish kerak. Platformaga xos item'lar uchun `#[cfg]` (yoki `cfg_select!`) ishlatiladi, `cfg!` esa ikkala shox ham har qaysi platformada kompilyatsiya bo'ladigan holatlar uchun."
  - q: "`build.rs` ichida `if cfg!(target_os = \"windows\") { ... }` yozildi va loyiha Linux'da Windows uchun cross-compile qilinmoqda (`--target x86_64-pc-windows-gnu`). Shart nimaga qarab baholanadi?"
    options:
      - "Host'ga, ya'ni Linux'ga: `build.rs` aynan shu mashinada ishlaydi, shart `false` bo'ladi"
      - "Target'ga, ya'ni Windows'ga: `--target` build.rs'ga ham tatbiq etiladi va shart `true`"
      - "Hech biriga: `cfg!` build.rs ichida qiymatsiz, shuning uchun u har doim `false` beradi"
      - "Ikkalasiga: script host va target uchun ikki marta ishga tushib, har xil qiymat oladi"
    answer: 0
    explain: "build.rs host uchun kompilyatsiya qilinadi va host'da ishlaydi, shuning uchun uning ichidagi `cfg!` va `#[cfg]` host'ni tekshiradi. Target'ni bilish uchun `CARGO_CFG_TARGET_OS` muhit o'zgaruvchisini o'qish kerak. Cargo Book buni ogohlantirish sifatida beradi va `CARGO_CFG_*` o'zgaruvchilaridan foydalanishni buyuradi. Darsdagi wasm32 build'da aynan shu farq ko'rindi: `host cfg! = linux, target = unknown`."
  - q: "`build.rs` hech qanday `cargo::rerun-if-...` yo'riqnomasi chop etmasa, Cargo uni qachon qayta ishga tushiradi?"
    options:
      - "Faqat birinchi build'da: keyin natija keshlanib, `cargo clean` qilinmaguncha qayta ishlamaydi"
      - "Paketdagi istalgan fayl o'zgarganda qayta ishga tushiradi (konservativ default)"
      - "Faqat `build.rs` faylining o'zi o'zgarganda, `src/` ichidagi o'zgarishlar unga ta'sir qilmaydi"
      - "Har bir `cargo build` va `cargo run` da, loyihada hech narsa o'zgarmagan bo'lsa ham"
    answer: 1
    explain: "Cargo Book: default holatda paketdagi har qanday fayl o'zgarsa script qayta ishlaydi; ko'p hollarda bu keraksiz, shuning uchun har build script kamida bitta rerun-if yo'riqnomasini chop etishi tavsiya qilinadi. Faqat build.rs ga bog'liq bo'lsa, `cargo::rerun-if-changed=build.rs` yetarli."
  - q: "Kutubxona muallifi `no_std` nomli feature qo'shmoqchi: yoqilsa `std` ga bog'liq kod o'chadi. Nega bu yomon dizayn va nima tavsiya etiladi?"
    options:
      - "Cargo feature nomida `no_` prefiksiga ruxsat yo'q, shuning uchun `disable-std` deb nomlash kerak"
      - "Muammo yo'q: feature faqat uni so'ragan paketga ta'sir qiladi, boshqalar uchun `std` qoladi"
      - "`no_std` faqat crate atributi nomi, Cargo uni feature sifatida o'qisa, `std` ikki marta ulanadi"
      - "Feature'lar birlashtiriladi, shuning uchun ular o'chirmay qo'shsin: `std` feature yaratilsin"
    answer: 3
    explain: "Cargo Book: dependency'ning feature'lari uni ishlatuvchi hamma paketlar so'ragan feature'larning birlashmasi (unification). Feature'lar additive bo'lishi kerak: yoqish funksionallikni o'chirmasligi va har qanday kombinatsiya xavfsiz bo'lishi lozim. Cargo Book aynan shu misolni beradi: `no_std` o'rniga `std` feature."
  - q: "`build.rs` `cargo::rustc-cfg=wide_pointers` chop etadi, kodda esa `#[cfg(wide_pointers)]` ishlatilgan. Kompilyator `unexpected cfg condition name: wide_pointers` ogohlantirishini berdi. Nima yetishmayapti?"
    options:
      - "Build script `cargo::rustc-check-cfg=cfg(wide_pointers)` qatorini ham chop etishi kerak"
      - "Kod boshiga `#![allow(unexpected_cfgs)]` qo'shilmaguncha maxsus cfg umuman yoqilmaydi"
      - "`Cargo.toml` ga `[features]` bo'limida `wide_pointers = []` deb e'lon qilish yetishmaydi"
      - "Maxsus cfg nomi `target_` bilan boshlanishi kerak, aks holda kompilyator uni tanimaydi"
    answer: 0
    explain: "`unexpected_cfgs` lint'i noma'lum cfg nomlari va qiymatlarini (masalan, `feature = \"metric\"` kabi matn xatolarini) topadi. Build script'dan keladigan maxsus cfg'lar `cargo::rustc-check-cfg=cfg(nom)` bilan kutilgan deb e'lon qilinadi; `cargo::rustc-cfg` va check-cfg'ni yonma-yon yozish tavsiya etiladi."
  - q: "`build.rs` generatsiya qilgan Rust faylini qayerga yozish kerak va asosiy kodga qanday ulanadi?"
    options:
      - "`src/generated.rs` ga yozib, `mod generated;` bilan ulanadi: Cargo buni tavsiya qiladi"
      - "`/tmp` papkasiga yozib, `include_str!` bilan kompilyatsiya paytida kod sifatida o'qiladi"
      - "`OUT_DIR` ga yozib, `include!(concat!(env!(\"OUT_DIR\"), \"/fayl.rs\"))` bilan ulanadi"
      - "Fayl yozilmaydi: kod `cargo::rustc-env` bilan chop etiladi va u manbaga qo'shiladi"
    answer: 2
    explain: "Cargo Book: build script natijalarni `OUT_DIR` da saqlaydi va shu papkadan tashqaridagi fayllarni o'zgartirmasligi kerak. Asosiy kod `env!(\"OUT_DIR\")` bilan yo'lni oladi va `include!` bilan generatsiya qilingan kodni ulaydi. OUT_DIR build'lar orasida tozalanmaydi, shuning uchun uni bo'sh deb hisoblamang."
task:
  title: "routes: build.rs bilan CSV'dan kod generatsiya qilish"
  prompt: |
    `routes` paketi (Cargo.toml va ma'lumot fayli quyida) marshrutlar ro'yxatini `data/routes.csv` dan oladi. Starter kod kompilyatsiya bo'ladi, lekin `build.rs` hali bo'sh ro'yxat hosil qiladi va test o'tmaydi.

    ```toml
    # Cargo.toml
    [package]
    name = "routes"
    version = "0.1.0"
    edition = "2024"

    [features]
    miles = []
    ```

    ```text
    data/routes.csv
    R-12,128.4
    R-15,64.0
    R-21,210.5
    ```

    Vazifa:
    1. `build.rs`: `data/routes.csv` o'zgarganda qayta ishlaydigan qiling (`cargo::rerun-if-changed`). Har qatorni `id,km` deb o'qing va `OUT_DIR/routes.rs` ga `pub const ROUTES: &[(&str, f64)]` hamda `pub const TOTAL_KM: f64` (yig'indi, build.rs ichida hisoblanadi) yozing.
    2. Qator noto'g'ri bo'lsa (vergul yo'q, km son emas yoki manfiy) `cargo::error=...` bilan qator raqamini ko'rsatuvchi xabar bering: build to'xtashi kerak, panic emas.
    3. `src/main.rs`: `miles` feature yoqilsa masofa milyaga (1 km = 0.621371 mil) o'tadi va birlik `mi` bo'ladi, aks holda `km`. Ikkita `#[cfg(feature = "miles")]` / `#[cfg(not(...))]` juftligi yozing (`distance` va `unit`).
    4. `cargo test` va `cargo test --features miles` o'tishi kerak; `cargo run` birinchi qatorda `R-12: 128.4 km` chiqarishi kerak.

    Fayllar starter va yechimda `// =====` sarlavhalari bilan ajratilgan (`build.rs` va `src/main.rs`).
  lang: rust
  starter: |
    // ===== build.rs =====
    use std::env;
    use std::fs;
    use std::path::Path;

    fn main() {
        // TODO 1: data/routes.csv o'zgarganda build.rs qayta ishga tushsin (`cargo::rerun-if-changed`).
        // TODO 2: har qatorni `id,km` deb o'qing. km manfiy yoki son bo'lmasa,
        //         `println!("cargo::error=...")` bilan xabar bering (qator raqami bilan) va to'xtang.
        // TODO 3: haqiqiy ma'lumotni OUT_DIR/routes.rs ga yozing:
        //     pub const ROUTES: &[(&str, f64)] = &[("R-12", 128.4), ...];
        //     pub const TOTAL_KM: f64 = ...;  // yig'indini build.rs ichida hisoblang
        let _csv = fs::read_to_string("data/routes.csv").expect("data/routes.csv o'qilmadi");
        let out_dir = env::var("OUT_DIR").expect("OUT_DIR Cargo tomonidan beriladi");
        let stub = "pub const ROUTES: &[(&str, f64)] = &[];\npub const TOTAL_KM: f64 = 0.0;\n";
        fs::write(Path::new(&out_dir).join("routes.rs"), stub).unwrap();
    }

    // ===== src/main.rs =====
    include!(concat!(env!("OUT_DIR"), "/routes.rs"));

    // TODO 4: `miles` feature yoqilganda masofani milyaga (1 km = 0.621371 mil) o'tkazing,
    //         o'chiq bo'lsa km'ni qaytaring. Ikkita `#[cfg(...)]` funksiya yozing.
    fn distance(km: f64) -> f64 {
        km
    }

    fn unit() -> &'static str {
        "km"
    }

    fn main() {
        for (id, km) in ROUTES {
            println!("{id}: {:.1} {}", distance(*km), unit());
        }
        println!("jami: {:.1} {}", distance(TOTAL_KM), unit());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn generated_routes() {
            assert_eq!(ROUTES.len(), 3);
            assert_eq!(ROUTES[0], ("R-12", 128.4));
            assert!((TOTAL_KM - 402.9).abs() < 1e-9);
        }

        #[test]
        #[cfg(feature = "miles")]
        fn miles_conversion() {
            assert!((distance(100.0) - 62.1371).abs() < 1e-9);
            assert_eq!(unit(), "mi");
        }
    }
  solution: |
    // ===== build.rs =====
    use std::env;
    use std::fs;
    use std::path::Path;

    fn main() {
        println!("cargo::rerun-if-changed=build.rs");
        println!("cargo::rerun-if-changed=data/routes.csv");

        // Xato bo'lsa `cargo::error=...` chop etiladi va Cargo build'ni to'xtatadi.
        if let Err(message) = generate() {
            println!("cargo::error={message}");
        }
    }

    fn generate() -> Result<(), String> {
        let csv = fs::read_to_string("data/routes.csv").map_err(|e| format!("routes.csv: {e}"))?;
        let mut entries = String::new();
        let mut total = 0.0_f64;

        for (index, line) in csv
            .lines()
            .enumerate()
            .filter(|(_, l)| !l.trim().is_empty())
        {
            let line_no = index + 1;
            let (id, km) = line.split_once(',').ok_or(format!(
                "data/routes.csv:{line_no}: `id,km` formati kutilgan"
            ))?;
            let km: f64 = km
                .trim()
                .parse()
                .ok()
                .filter(|value| *value >= 0.0)
                .ok_or(format!(
                    "data/routes.csv:{line_no}: km manfiy bo'lmagan son bo'lishi kerak"
                ))?;
            total += km;
            entries.push_str(&format!("    ({:?}, {:?}),\n", id.trim(), km));
        }

        let code = format!(
            "pub const ROUTES: &[(&str, f64)] = &[\n{entries}];\npub const TOTAL_KM: f64 = {total:?};\n"
        );
        let out_dir = env::var("OUT_DIR").map_err(|e| format!("OUT_DIR: {e}"))?;
        fs::write(Path::new(&out_dir).join("routes.rs"), code)
            .map_err(|e| format!("yozib bo'lmadi: {e}"))
    }

    // ===== src/main.rs =====
    include!(concat!(env!("OUT_DIR"), "/routes.rs"));

    #[cfg(feature = "miles")]
    fn distance(km: f64) -> f64 {
        km * 0.621371
    }

    #[cfg(not(feature = "miles"))]
    fn distance(km: f64) -> f64 {
        km
    }

    #[cfg(feature = "miles")]
    fn unit() -> &'static str {
        "mi"
    }

    #[cfg(not(feature = "miles"))]
    fn unit() -> &'static str {
        "km"
    }

    fn main() {
        for (id, km) in ROUTES {
            println!("{id}: {:.1} {}", distance(*km), unit());
        }
        println!("jami: {:.1} {}", distance(TOTAL_KM), unit());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn generated_routes() {
            assert_eq!(ROUTES.len(), 3);
            assert_eq!(ROUTES[0], ("R-12", 128.4));
            assert!((TOTAL_KM - 402.9).abs() < 1e-9);
        }

        #[test]
        #[cfg(feature = "miles")]
        fn miles_conversion() {
            assert!((distance(100.0) - 62.1371).abs() < 1e-9);
            assert_eq!(unit(), "mi");
        }
    }
  solutionNotes: |
    - `cargo::rerun-if-changed=data/routes.csv` bo'lmasa, Cargo paketdagi har fayl o'zgarishida script'ni qayta ishga tushiradi; yo'riqnoma bilan faqat CSV (va `build.rs`) o'zgarganda.
    - Xatolar `Result<(), String>` orqali ko'tariladi va `main` ularni `println!("cargo::error={message}")` bilan chop etadi. Cargo build'ni `error: routes@0.1.0: ...` va `build script logged errors` bilan to'xtatadi (`cargo::error` Rust 1.84 dan). Manfiy km bilan haqiqiy chiqish: `error: routes@0.1.0: data/routes.csv:2: km manfiy bo'lmagan son bo'lishi kerak`.
    - Generatsiya qilingan kodda `{:?}` formati f64 uchun to'g'ri Rust literalini beradi (masalan `64.0`, nuqtasiz `64` emas), shuning uchun `include!` kompilyatsiya bo'ladi. Satr qiymati uchun ham `{:?}` qo'shtirnoq va escape'ni to'g'ri qo'yadi.
    - `miles` testi `#[cfg(feature = "miles")]` bilan faqat feature yoqilganda mavjud bo'ladi: `cargo test --features miles` ikki test ishga tushiradi.
    - Kuchaytirish: `cargo::rustc-check-cfg` bilan `has_routes` maxsus cfg'sini (CSV bo'sh bo'lmasa) yoqing va unexpected_cfgs ogohlantirishisiz ishlating.
  checklist:
    - "`build.rs` `data/routes.csv` o'zgarishida qayta ishlaydi (`cargo::rerun-if-changed`) va `OUT_DIR/routes.rs` ga `ROUTES` va `TOTAL_KM` yozadi"
    - "Noto'g'ri qator uchun `cargo::error=` xabari qator raqami bilan chiqadi va build to'xtaydi"
    - "`miles` feature km'ni milyaga o'tkazadi va birlik `mi` bo'ladi (`cfg` juftliklari)"
    - "`cargo test` va `cargo test --features miles` o'tadi, `cargo run` `R-12: 128.4 km` chiqaradi"
---

## Muammo

Bitta kod bazasi turli joylarda ishlashi kerak: serverda Linux, dasturchining noutbukida macOS, brauzerda wasm. Ba'zi imkoniyatlar (masalan, batafsil metrika) faqat ayrim build'larda kerak. Jadval kabi doimiy ma'lumotlar (holat kodlari) tashqi faylda saqlanadi va Rust kodiga aylantirilishi kerak. Build ma'lumotlari (qaysi optimizatsiya darajasi bilan yig'ilgan) dasturning ichida ko'rinishi kerak. Va 71-darsdagi C kutubxonasini yig'ish va ulash kerak.

Bularning hammasi **kompilyatsiya vaqtidagi** qarorlar: ish vaqtida `if os == "linux"` deb tekshirish o'rniga, Linux'ga xos kod boshqa platformada umuman kompilyatsiya qilinmasligi kerak (u u yerda mavjud bo'lmagan API'ni chaqirishi mumkin). Rust'da buning uchun uch vosita bor: `cfg` (kod qismlarini shartli kiritish), Cargo `feature`lari (foydalanuvchi tanlaydigan `cfg`) va `build.rs` (build'dan oldin ishlaydigan Rust dasturi, u kod generatsiya qila oladi va kompilyatorga `cfg` hamda boshqa ma'lumotlarni uzatadi). Dars shu uchalasini bitta loyihada ko'rsatadi.

## Asosiy g'oya

### cfg predikatlari

Shartli kompilyatsiyaning asosi: **configuration predicate**: `true` yoki `false` ga baholanadigan ifoda (Rust Reference). U quyidagilardan tuziladi:

- **option**: nom (`unix`, `debug_assertions`) yoki kalit-qiymat juftligi (`target_os = "linux"`, `feature = "metrics"`). Option "yoqilgan" (set) yoki yoqilmagan bo'ladi;
- `all(a, b, ...)`: hammasi to'g'ri bo'lsa (bo'sh ro'yxat uchun ham `true`);
- `any(a, b, ...)`: kamida biri to'g'ri bo'lsa (bo'sh ro'yxat uchun `false`);
- `not(a)`: inkor;
- `true` va `false` literallari.

Qaysi option'lar yoqilganini kompilyator kod ichidan emas, tashqaridan biladi: kompilyatsiya target'i haqidagi ma'lumotlar (`target_os`, `target_arch`, `target_pointer_width`, `target_endian`, `target_family` va boshqalar), kompilyatorga `--cfg` bayrog'i bilan berilgan qiymatlar va Cargo'ning `feature = "..."` option'lari. Kod ichidan cfg option'ni yoqib bo'lmaydi (Reference). Hozirgi target uchun ro'yxatni `rustc --print cfg` ko'rsatadi.

Bu mashinada (Linux x86_64) `rustc --print cfg` chiqishining asosiy qismi (qolgan qatorlar, masalan `target_abi`, `target_has_atomic` va `target_feature`, qisqartirilgan):

```text
debug_assertions
panic="unwind"
target_arch="x86_64"
target_endian="little"
target_env="gnu"
target_family="unix"
target_os="linux"
target_pointer_width="64"
target_vendor="unknown"
unix
```

Xuddi shu buyruq wasm32 uchun (`--target wasm32-unknown-unknown`):

```text
debug_assertions
panic="abort"
target_arch="wasm32"
target_endian="little"
target_env=""
target_family="wasm"
target_os="unknown"
target_pointer_width="32"
target_vendor="unknown"
```

Farq ko'rinib turibdi: `unix` va `target_family = "unix"` faqat Linux'da bor, wasm'da `panic = "abort"`, pointer kengligi 32 bit va `target_os = "unknown"`.

### To'rt shakl: #[cfg], cfg_attr, cfg! va cfg_select!

1. **`#[cfg(predicate)]`**: atribut. Predikat `false` bo'lsa, u bog'langan item, statement yoki ifoda manbadan **butunlay olib tashlanadi**, xuddi yozilmagandek. Shuning uchun u mavjud bo'lmagan API'ni chaqiradigan kodni boshqa platformada yashirish uchun ishlatiladi. U atribut qo'yilishi mumkin bo'lgan istalgan joyda ishlaydi.
2. **`#[cfg_attr(predicate, attr1, attr2)]`**: predikat `true` bo'lsa, boshqa atributlarga kengayadi. Masalan `#[cfg_attr(debug_assertions, derive(Debug))]` faqat debug build'da `Debug` ni derive qiladi. Reference'dagi mashhur misol: `#[cfg_attr(target_os = "linux", path = "linux.rs")] mod os;` modulni platformaga qarab turli faylga ulaydi.
3. **`cfg!(predicate)`**: oddiy `true` yoki `false` literal. Kod olib tashlanmaydi: ikkala shox ham kompilyatsiya qilinadi va tur tekshiruvidan o'tadi.
4. **`cfg_select! { pred => qiymat, _ => fallback }`**: birinchi `true` bo'lgan shoxning ichini qaytaradi; hech biri mos kelmasa kompilyatsiya xatosi (shuning uchun oxirida `_ =>` yoziladi). Bu ko'p `#[cfg]/#[cfg(not)]` juftliklarini almashtiradi; ilgari buning uchun `cfg-if` kutubxonasi ishlatilardi. `cfg_select!` bu darsdagi kompilyator (stable 1.100) da ishlaydi.

Eng ko'p uchraydigan xato 3 va 1 ni aralashtirish. Bu kod Linux'da kompilyatsiya bo'lmaydi:

```rust
#[cfg(windows)]
fn only_windows() {
    println!("windows");
}

fn main() {
    if cfg!(windows) {
        only_windows();
    }
}
```

Haqiqiy xato (kompilyator ham "item configured out" deb ishora qiladi):

```text
error[E0425]: cannot find function `only_windows` in this scope
 --> src/main.rs:8:9
  |
8 |         only_windows();
  |         ^^^^^^^^^^^^ not found in this scope
  |
note: found an item that was configured out
 --> src/main.rs:2:4
  |
1 | #[cfg(windows)]
  |       ------- the item is gated here
2 | fn only_windows() {
  |    ^^^^^^^^^^^^

error: aborting due to 1 previous error

For more information about this error, try `rustc --explain E0425`.
```

`cfg!(windows)` Linux'da `false` bo'ladi, lekin `if` ichidagi chaqiruv baribir kompilyatsiya qilinadi va nomni topa olmaydi. To'g'ri yechim: chaqiruvning o'ziga `#[cfg(windows)]` qo'yish yoki Windows bo'lmagan platformalar uchun boshqa nomli, bir xil imzoli funksiya berish (`#[cfg(not(windows))] fn only_windows() {}`).

Hamma shakllar bitta dasturda (faqat std; chiqish Linux x86_64 va debug rejim uchun, `-O` bilan farq qiladi, quyida ko'rsatilgan):

```rust run
// Faqat std: shartli kompilyatsiya vositalari bir joyda.

#[cfg(target_os = "linux")]
fn platform() -> &'static str {
    "linux"
}

#[cfg(not(target_os = "linux"))]
fn platform() -> &'static str {
    "boshqa tizim"
}

#[cfg_attr(debug_assertions, derive(Debug))]
struct Reading {
    sensor: &'static str,
    value: f64,
}

fn main() {
    println!("tizim: {}", platform());
    println!("unix oilasi: {}", cfg!(unix));
    println!("64 bit: {}", cfg!(target_pointer_width = "64"));
    println!("debug_assertions: {}", cfg!(debug_assertions));
    println!(
        "linux va 64 bit: {}",
        cfg!(all(target_os = "linux", target_pointer_width = "64"))
    );

    let endian = cfg_select! {
        target_endian = "little" => "little-endian",
        _ => "big-endian",
    };
    println!("bayt tartibi: {endian}");

    let reading = Reading {
        sensor: "fuel",
        value: 41.5,
    };
    println!("{} = {}", reading.sensor, reading.value);
    #[cfg(debug_assertions)]
    println!("{reading:?}");
}
```

```text
tizim: linux
unix oilasi: true
64 bit: true
debug_assertions: true
linux va 64 bit: true
bayt tartibi: little-endian
fuel = 41.5
Reading { sensor: "fuel", value: 41.5 }
```

Optimizatsiya bilan (`rustc -O`, yoki Playground'da Release) `debug_assertions` o'chadi va `cfg_attr` bilan derive qilingan `Debug`, shuningdek `#[cfg(debug_assertions)]` qatori yo'qoladi: `debug_assertions: false` chiqadi va oxirgi `Reading { ... }` qatori chop etilmaydi.

### Maxsus cfg: --cfg va --check-cfg

Option'larni kompilyatorga o'zingiz ham berishingiz mumkin: `--cfg fast_path`. Kod:

```rust
fn main() {
    #[cfg(fast_path)]
    println!("tez yo'l");
    #[cfg(not(fast_path))]
    println!("oddiy yo'l");
}
```

`rustc c2.rs` "oddiy yo'l" chiqaradi, `rustc --cfg fast_path --check-cfg 'cfg(fast_path)' c2.rs` esa "tez yo'l". `--check-cfg` nima uchun kerak? Kompilyator **kutilgan** cfg nomlari va qiymatlarini biladi (well-known ro'yxat: `unix`, `target_os`, `debug_assertions`, `feature` va hokazo) va boshqasini `unexpected_cfgs` ogohlantirishi bilan belgilaydi: bu `#[cfg(featur = "x")]` kabi matn xatolari jimgina "doim false" bo'lib qolmasligi uchun (rustc book). Maxsus nom `--check-cfg 'cfg(nom)'` yoki Cargo'da `cargo::rustc-check-cfg=cfg(nom)` bilan e'lon qilinadi.

### Cargo feature'lari

Feature: foydalanuvchi yoqadigan nomli `cfg`. U `Cargo.toml` ning `[features]` jadvalida e'lon qilinadi; Cargo yoqilgan har feature uchun `--cfg 'feature="nom"'` ni kompilyatorga uzatadi, shuning uchun kodda `#[cfg(feature = "nom")]` yoki `cfg!(feature = "nom")` ishlatiladi. Asosiy qoidalar (Cargo Book):

- default holatda hamma feature o'chiq; `default = ["a", "b"]` ro'yxati yoqiladi, `--no-default-features` yoki dependency'da `default-features = false` uni o'chiradi;
- feature boshqa feature yoki ixtiyoriy dependency'ni yoqishi mumkin: `ico = ["bmp", "png"]`, `gif = ["dep:gif"]` (`dep:` prefiksi 1.60 dan; u implicit feature yaratilishini ham o'chiradi);
- buyruq qatorida: `cargo build --features metrics,verbose`, `cargo run --no-default-features`;
- `cargo tree -e features` qaysi feature'ni kim yoqqanini ko'rsatadi.

Eng muhim qoida: **feature'lar additive bo'lishi kerak**. Bitta dependency'ni bir necha paket ishlatsa, Cargo unga hamma so'ragan feature'larning **birlashmasini** (feature unification) yoqadi. Shuning uchun feature yoqilganda funksionallik qo'shilishi kerak, o'chmasligi: `no_std` feature o'rniga `std` feature yarating. Agar ikki feature haqiqatan bir-birini inkor qilsa, Cargo Book `compile_error!` bilan buni aniq xabar qilishni tavsiya etadi:

```rust
#[cfg(all(feature = "fast", feature = "small"))]
compile_error!("feature \"fast\" va feature \"small\" birga yoqilmaydi");

fn main() {}
```

Ikkala feature ham yoqilgan holatdagi real xato (`rustc --cfg 'feature="fast"' --cfg 'feature="small"'`; bu kodni bir fayl sifatida kompilyatsiya qilib, `cfg` ni qo'lda berasiz):

```text
error: feature "fast" va feature "small" birga yoqilmaydi
 --> src/main.rs:2:1
  |
2 | compile_error!("feature \"fast\" va feature \"small\" birga yoqilmaydi");
  | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

error: aborting due to 1 previous error
```

Imkon bo'lsa, o'zaro istisno feature'lardan qoching: Cargo Book muqobil sifatida alohida paketlarga bo'lish yoki runtime sozlamasi (config fayl, muhit o'zgaruvchisi) ni tavsiya qiladi.

### build.rs

Paket ildizida `build.rs` fayli bo'lsa, Cargo uni kompilyatsiya qiladi va paketni kompilyatsiya qilishdan **oldin** ishga tushiradi. Bu oddiy Rust dasturi (`fn main`). Cargo Book'dagi tipik ishlatilishlar: C kutubxonasini yig'ish (71-darsdagi `cc` crate), tizimdagi kutubxonani topish, ma'lumotdan Rust moduli generatsiya qilish va platformaga xos sozlash. Script Cargo bilan ikki yo'nalishda gaplashadi:

- **Kirish:** muhit o'zgaruvchilari. `OUT_DIR` (natijalar papkasi), `TARGET` va `HOST`, `OPT_LEVEL`, `DEBUG`, `CARGO_FEATURE_<NOM>` (yoqilgan feature'lar uchun), `CARGO_CFG_<NOM>` (target'ning cfg qiymatlari: `CARGO_CFG_TARGET_OS`, `CARGO_CFG_TARGET_POINTER_WIDTH`).
- **Chiqish:** `stdout` ga `cargo::` bilan boshlangan qatorlar. Boshqa qatorlar e'tiborga olinmaydi. Eng kerakli yo'riqnomalar:

| Yo'riqnoma | Vazifasi |
|---|---|
| `cargo::rerun-if-changed=PATH` | fayl o'zgarganda script'ni qayta ishga tushirish |
| `cargo::rerun-if-env-changed=VAR` | muhit o'zgaruvchisi o'zgarganda qayta ishga tushirish |
| `cargo::rustc-cfg=KEY[="VALUE"]` | kompilyatorga `--cfg` uzatish |
| `cargo::rustc-check-cfg=...` | maxsus cfg'ni kutilgan deb e'lon qilish (1.80 dan) |
| `cargo::rustc-env=VAR=VALUE` | kod ichida `env!("VAR")` bilan o'qiladigan o'zgaruvchi |
| `cargo::rustc-link-lib=...`, `cargo::rustc-link-search=...` | C kutubxonasini ulash (71-dars) |
| `cargo::warning=MSG` | ogohlantirish (faqat lokal path dependency'larda ko'rsatiladi) |
| `cargo::error=MSG` | xato va build'ni to'xtatish (Rust 1.84 dan) |

`cargo::` (ikki nuqta) sintaksisi Rust 1.77 dan; eski versiyalarda `cargo:` ishlatilgan. Build-time dependency'lar `[build-dependencies]` ga yoziladi (masalan `cc = "1"`); ular oddiy `[dependencies]` ga va aksincha ko'rinmaydi.

## Misol: fleetcfg

Bitta loyihada hammasini ko'ramiz. `Cargo.toml` ikki feature'ni e'lon qiladi:

```toml
[package]
name = "fleetcfg"
version = "0.1.0"
edition = "2024"
build = "build.rs"

[features]
default = []
verbose = []
metrics = []
```

`data/statuses.txt` datchik holatlari jadvali:

```text
online 0
stale 1
offline 2
```

`build.rs` beshta ish qiladi: qayta ishga tushish shartlarini aytadi, jadvaldan Rust kodi generatsiya qiladi, maxsus `wide_pointers` cfg'sini (to'g'ri e'lon qilib) yoqadi, `OPT_LEVEL` ni kodga uzatadi va host bilan target farqini ko'rsatadi:

```rust
use std::env;
use std::fs;
use std::path::Path;

fn main() {
    // 1. Faqat kerakli o'zgarishlarda qayta ishga tushish.
    println!("cargo::rerun-if-changed=build.rs");
    println!("cargo::rerun-if-changed=data/statuses.txt");

    // 2. Kodni generatsiya qilish: data/statuses.txt -> OUT_DIR/status_codes.rs
    let data = fs::read_to_string("data/statuses.txt").expect("data/statuses.txt o'qilmadi");
    let mut entries = String::new();
    for line in data.lines().filter(|l| !l.trim().is_empty()) {
        let (name, code) = line.split_once(' ').expect("`nom kod` formati kutilgan");
        let code: u8 = code.trim().parse().expect("kod 0..=255 bo'lishi kerak");
        entries.push_str(&format!("    (\"{name}\", {code}),\n"));
    }
    let out_dir = env::var("OUT_DIR").expect("OUT_DIR Cargo tomonidan beriladi");
    let generated = format!("pub const STATUS_CODES: &[(&str, u8)] = &[\n{entries}];\n");
    fs::write(Path::new(&out_dir).join("status_codes.rs"), generated).unwrap();

    // 3. Maxsus cfg: avval check-cfg bilan e'lon qilinadi, keyin shartga qarab yoqiladi.
    println!("cargo::rustc-check-cfg=cfg(wide_pointers)");
    let width = env::var("CARGO_CFG_TARGET_POINTER_WIDTH").unwrap();
    if width == "64" {
        println!("cargo::rustc-cfg=wide_pointers");
    }

    // 4. Build ma'lumotini kod ichiga kiritish: env!("BUILD_OPT_LEVEL") orqali o'qiladi.
    let opt_level = env::var("OPT_LEVEL").unwrap();
    println!("cargo::rustc-env=BUILD_OPT_LEVEL={opt_level}");

    // 5. Host va target farqi: cfg! host'ni, CARGO_CFG_* esa target'ni aytadi.
    let host_os = if cfg!(target_os = "linux") {
        "linux"
    } else {
        "boshqa"
    };
    let target_os = env::var("CARGO_CFG_TARGET_OS").unwrap();
    println!("cargo::warning=build.rs: host cfg! = {host_os}, target = {target_os}");
}
```

`src/main.rs` generatsiya qilingan kodni `include!` bilan ulaydi va hamma shakllarni ishlatadi:

```rust
include!(concat!(env!("OUT_DIR"), "/status_codes.rs"));

#[cfg_attr(feature = "verbose", derive(Debug))]
struct Trip {
    id: u32,
    km: f64,
}

#[cfg(feature = "metrics")]
fn report(trip: &Trip) {
    println!("metrika: trip {} = {:.1} km", trip.id, trip.km);
}

#[cfg(not(feature = "metrics"))]
fn report(trip: &Trip) {
    println!(
        "metrika o'chiq: trip {} (--features metrics bilan yoqing)",
        trip.id
    );
}

fn main() {
    println!("opt-level: {}", env!("BUILD_OPT_LEVEL"));
    for (name, code) in STATUS_CODES {
        println!("holat {name} = {code}");
    }

    let trip = Trip { id: 7, km: 128.4 };
    println!("masofa: {} km", trip.km);
    report(&trip);

    #[cfg(feature = "verbose")]
    println!("{trip:?}");

    if cfg!(debug_assertions) {
        println!("debug_assertions yoqilgan");
    }
    #[cfg(wide_pointers)]
    println!("64 bitli ko'rsatkichlar");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn codes_are_generated() {
        assert_eq!(STATUS_CODES.len(), 3);
        assert_eq!(STATUS_CODES[1], ("stale", 1));
    }
}
```

Bu ikki fayl `cargo build`, `cargo test` va `cargo clippy` bilan lokal tekshirilgan (ular loyiha fayllari, shuning uchun `run` emas). `build.rs` yozgan fayl `target/debug/build/fleetcfg/<hash>/out/status_codes.rs` da turadi:

```text
pub const STATUS_CODES: &[(&str, u8)] = &[
    ("online", 0),
    ("stale", 1),
    ("offline", 2),
];
```

Oddiy ishga tushirish (`cargo run`):

```text
opt-level: 0
holat online = 0
holat stale = 1
holat offline = 2
masofa: 128.4 km
metrika o'chiq: trip 7 (--features metrics bilan yoqing)
debug_assertions yoqilgan
64 bitli ko'rsatkichlar
```

Feature'lar bilan (`cargo run --features metrics,verbose`): `metrics` boshqa `report` funksiyasini tanlaydi, `verbose` esa `Debug` derive qiladi va `{trip:?}` qatorini qo'shadi:

```text
opt-level: 0
holat online = 0
holat stale = 1
holat offline = 2
masofa: 128.4 km
metrika: trip 7 = 128.4 km
Trip { id: 7, km: 128.4 }
debug_assertions yoqilgan
64 bitli ko'rsatkichlar
```

Release rejimida (`cargo run --release`) `opt-level: 3` bo'ladi, `debug_assertions` qatori yo'qoladi:

```text
opt-level: 3
holat online = 0
holat stale = 1
holat offline = 2
masofa: 128.4 km
metrika o'chiq: trip 7 (--features metrics bilan yoqing)
64 bitli ko'rsatkichlar
```

`cargo build -vv` build script'ning `cargo::` chiqishini ko'rsatadi (oddiy build'da u yashirin):

```text
[fleetcfg 0.1.0] cargo::rerun-if-changed=build.rs
[fleetcfg 0.1.0] cargo::rerun-if-changed=data/statuses.txt
[fleetcfg 0.1.0] cargo::rustc-check-cfg=cfg(wide_pointers)
[fleetcfg 0.1.0] cargo::rustc-cfg=wide_pointers
[fleetcfg 0.1.0] cargo::rustc-env=BUILD_OPT_LEVEL=0
[fleetcfg 0.1.0] cargo::warning=build.rs: host cfg! = linux, target = linux
```

Birinchi build'da `cargo::warning` qatori terminalda chiqadi (`warning: fleetcfg@0.1.0: ...`). Endi wasm uchun build (`cargo build --target wasm32-unknown-unknown`):

```text
warning: fleetcfg@0.1.0: build.rs: host cfg! = linux, target = unknown
```

Mana host/target farqi: `build.rs` host'da (Linux) ishlaydi, shuning uchun `cfg!(target_os = "linux")` `linux` beradi, haqiqiy target (`CARGO_CFG_TARGET_OS`) esa `unknown`. Cargo Book aynan shuning uchun build script'da `cfg!` o'rniga `CARGO_CFG_*` ni o'qishni buyuradi. `wasm32` ning pointer kengligi 32 bit, shuning uchun `wide_pointers` cfg'si bu build'da yoqilmaydi.

Endi check-cfg'ning vazifasi. `build.rs` dan `cargo::rustc-check-cfg=cfg(wide_pointers)` qatorini olib tashlab build qilsak, kompilyator `#[cfg(wide_pointers)]` ni tanimaydi:

```text
warning: unexpected `cfg` condition name: `wide_pointers`
  --> src/main.rs:38:11
   |
38 |     #[cfg(wide_pointers)]
   |           ^^^^^^^^^^^^^
   |
   = help: expected names are: `docsrs`, `feature`, and `test` and 34 more
   = help: consider using a Cargo feature instead
   = help: or consider adding in `Cargo.toml` the `check-cfg` lint config for the lint:
            [lints.rust]
            unexpected_cfgs = { level = "warn", check-cfg = ['cfg(wide_pointers)'] }
   = help: or consider adding `println!("cargo::rustc-check-cfg=cfg(wide_pointers)");` to the top of the `build.rs`
   = note: see <https://doc.rust-lang.org/nightly/rustc/check-cfg/cargo-specifics.html> for more information about checking conditional configuration
   = note: `#[warn(unexpected_cfgs)]` on by default
```

Xabar yechimni ham aytadi. Xuddi shu lint feature nomidagi matn xatolarini ham topadi: `#[cfg(feature = "metric")]` yozilsa (bitta harf yetishmaydi), kompilyator "expected values for `feature` are: `default`, `metrics`, and `verbose`" va o'xshash nomni taklif qiladi:

```text
warning: unexpected `cfg` condition value: `metric`
 --> src/main.rs:9:7
  |
9 | #[cfg(feature = "metric")]
  |       ^^^^^^^^^^--------
  |                 |
  |                 help: there is a expected value with a similar name: `"metrics"`
  |
  = note: expected values for `feature` are: `default`, `metrics`, and `verbose`
  = help: consider adding `metric` as a feature in `Cargo.toml`
  = note: see <https://doc.rust-lang.org/nightly/rustc/check-cfg/cargo-specifics.html> for more information about checking conditional configuration
  = note: `#[warn(unexpected_cfgs)]` on by default
```

## Chuqurroq

### Rerun va OUT_DIR

Cargo Book'ga ko'ra, `rerun-if` yo'riqnomalari bo'lmasa, script paketdagi **har qanday** fayl o'zgarganda qayta ishlaydi: bu ko'p hollarda keraksiz sekinlik. Shuning uchun har script kamida bitta `rerun-if-changed` chop etishi kerak; faqat o'ziga bog'liq bo'lsa, `cargo::rerun-if-changed=build.rs`. Muhit o'zgaruvchisiga bog'liq bo'lsa, `rerun-if-env-changed`. (`env!` va `option_env!` bilan o'qilgan o'zgaruvchilar uchun Cargo 1.46 dan o'zi kuzatadi.) `OUT_DIR` esa build'lar orasida **tozalanmaydi**: script uni bo'sh deb hisoblamasligi va yaratgan fayllarini o'zi boshqarishi kerak. Natijalarni faqat shu papkaga yozing, `src/` ga emas.

### Narx va xavfsizlik

- **Build vaqti.** build.rs har toza build'da kompilyatsiya qilinadi va ishga tushadi; `[build-dependencies]` (masalan `cc`) ham kompilyatsiya qilinadi. Cargo Book har bir build dependency'ni compile vaqti, litsenziya va qo'llab-quvvatlash nuqtai nazaridan ehtiyotkorlik bilan tanlashni tavsiya qiladi.
- **Xavfsizlik.** build.rs ixtiyoriy kodni build paytida kompilyator huquqlari bilan bajaradi (fayl tizimi, tarmoq, muhit). 73-darsdagi procedural makroslar bilan bir xil masala: dependency'larning build script'lariga ishonch kerak (`cargo-deny`, `cargo-vet`).
- **Qayta tiklanuvchanlik.** Build vaqtini yoki tasodifiy qiymatni kodga kiritish build'ni har safar boshqacha qiladi. Build ma'lumotlarini (git hash, versiya) qat'iy manbadan oling va `rerun-if-env-changed` bilan bog'lang.

## Qachon qo'llamaslik kerak

- **Oddiy doimiy ma'lumot uchun `build.rs` kerak emas.** Kichik jadvalni `const` yoki `include_str!` bilan to'g'ridan-to'g'ri kodga yozish yoki `env!("CARGO_PKG_VERSION")` ni ishlatish yetadi. build.rs build vaqtini oshiradi va xato manbai bo'ladi.
- **Runtime'da tanlanadigan narsani feature qilmang.** Foydalanuvchi dasturni qayta kompilyatsiya qilmasdan almashtirishi kerak bo'lgan sozlama (log darajasi, port) config fayl yoki muhit o'zgaruvchisi orqali beriladi. Feature kompilyatsiya vaqtidagi tanlov.
- **Ko'p feature'lar kombinatsiyasi sinovsiz qoladi.** Har feature test matritsasini ikki baravar oshiradi. Feature'larni kam va additive tuting, CI'da `--no-default-features` va `--all-features` ni sinang.
- **Platforma kodini hamma joyga sochmang.** `#[cfg]` bilan to'ldirilgan yuzlab funksiya o'rniga, platformaga xos kodni alohida modulga yig'ing (`#[cfg_attr(target_os = "linux", path = "linux.rs")] mod os;`) va tashqariga bitta umumiy interfeys bering.
- **`cfg!` bilan platformaga xos API chaqirmang.** Yuqorida ko'rilgan xato: ikkala shox kompilyatsiya qilinadi. Bunday joyda `#[cfg]` yoki `cfg_select!` ishlating.
- **Cross-compile'da build.rs ichida `cfg!(target_os)` yozmang.** U host'ni tekshiradi. `CARGO_CFG_TARGET_OS` ni o'qing.

## Boshqa tillar bilan: Go, C va TypeScript

Go'da shartli kompilyatsiya build tag'lar bilan: fayl boshidagi `//go:build linux && amd64` qatori yoki fayl nomining qo'shimchasi (`_linux.go`). Granulyarlik fayl darajasida; Rust'da `#[cfg]` har item, statement yoki atributga qo'llanadi va kompilyator noto'g'ri nomlarni (`unexpected_cfgs`) ushlaydi. Kod generatsiyasi Go'da `go generate` bilan qo'lda ishga tushiriladigan alohida buyruq, natija esa repoga qo'shiladi; Rust'da `build.rs` har build'da Cargo tomonidan avtomatik chaqiriladi va natija `OUT_DIR` da qoladi. C/C++'da `#ifdef` preprocessor matn bo'yicha ishlaydi va CMake/Autotools alohida tizim sifatida platformani aniqlaydi; Rust'da cfg tilning o'zida va Cargo bilan integratsiyalashgan. TypeScript'da `process.env.NODE_ENV` kabi qiymatlarni bundler build vaqtida almashtirib, o'lik kodni olib tashlaydi (dead-code elimination); bu g'oya Rust'dagiga o'xshash, lekin u kompilyator darajasidagi kafolat emas, bundler sozlamasiga bog'liq.

## Xulosa

- cfg predikati option (`unix`, `target_os = "linux"`, `feature = "x"`), `all`, `any`, `not` va `true`/`false` dan tuziladi. Qaysi option yoqilganini kompilyator tashqaridan biladi (`rustc --print cfg`, `--cfg`, Cargo).
- `#[cfg]` itemni olib tashlaydi, `#[cfg_attr]` atributni shartli qo'shadi, `cfg!` faqat `true`/`false` beradi (ikkala shox kompilyatsiya bo'ladi), `cfg_select!` birinchi mos shoxni tanlaydi. Platformaga xos API uchun `cfg!` emas, `#[cfg]`.
- Feature'lar Cargo'ning `cfg(feature = "...")` option'lari: default o'chiq, `default = [...]` ro'yxati yoqiladi, feature'lar additive bo'lishi kerak (unification birlashmani yoqadi), o'zaro istisno bo'lsa `compile_error!`.
- `build.rs` paketdan oldin ishlaydi. Cargo bilan `cargo::` yo'riqnomalari orqali gaplashadi: `rerun-if-changed`, `rustc-cfg`, `rustc-check-cfg`, `rustc-env`, `rustc-link-*`, `warning`, `error`. Natijalarni faqat `OUT_DIR` ga yozing va `include!(concat!(env!("OUT_DIR"), "/fayl.rs"))` bilan ulang.
- build.rs host'da ishlaydi: target uchun `cfg!` emas, `CARGO_CFG_*` o'zgaruvchilarini o'qing. Maxsus cfg'ni `cargo::rustc-check-cfg` bilan e'lon qiling, aks holda `unexpected_cfgs` ogohlantirishi chiqadi.
- build.rs va feature'lar narxga ega: build vaqti, build vaqtida ixtiyoriy kod bajarilishi, sinov matritsasi. Oddiy holatda `const`, `include_str!` yoki runtime sozlama yetadi.
