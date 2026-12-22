---
n: 89
slug: deploy-docker
title: "Deploy: static binary, Docker multi-stage va cross-compile"
summary: "Rust servisini production'ga chiqarish: release artefakt, glibc va musl bilan linking, kichik va xavfsiz Docker image (multi-stage, dependency cache, non-root, exec-form), sqlx offline rejimi, SIGTERM bilan graceful shutdown va boshqa arxitekturaga cross-compile."
duration: 40
sources:
  - id: cargo-book
    note: "Profiles bo'limi (lto, codegen-units, panic, strip), --locked, --target; build cache va target papkasi tuzilishi"
  - id: rustc-book
    note: "Platform Support: x86_64-unknown-linux-gnu va x86_64-unknown-linux-musl (musl 1.2.5); Codegen options: -C target-feature=+crt-static, -C target-cpu"
  - id: docker-multistage
    note: "Multi-stage builds: bir nechta FROM, AS bilan nomlash, COPY --from=, --target. Docker Hub'da rust:1.100.1-slim-bookworm va debian:bookworm-slim tag'lari mavjudligi tekshirilgan"
quiz:
  - q: "Dockerfile oxirida `CMD ./telemetry-ingest` (shell shakli) yozilgan. `docker stop` bergan SIGTERM servisga yetib kelmay, 10 soniyadan keyin SIGKILL bilan o'ldiryapti. Eng ehtimoliy sabab va tuzatish?"
    options:
      - "tokio Linux'da faqat Ctrl+C (SIGINT) ni eshita oladi, SIGTERM handler'i yo'q"
      - "`docker stop` shell shaklida SIGTERM yubormaydi, kutib turib SIGKILL beradi"
      - "Shell PID 1 bo'lib signalni o'tkazmaydi: exec shaklidagi `ENTRYPOINT` kerak"
      - "Binary `--release` siz build qilingani uchun signalni 10 soniyada qayta ishlamaydi"
    answer: 2
    explain: "Shell shakli binary'ni `/bin/sh -c` ostida ishga tushiradi: shell PID 1 bo'lib qoladi va signalni bola jarayonga uzatmaydi. `ENTRYPOINT [\"/usr/local/bin/telemetry-ingest\"]` (exec shakli) binary'ni PID 1 qiladi va u signalni oladi. Servis tomonida ham `tokio::signal::unix::signal(SignalKind::terminate())` handler'i bo'lishi kerak (90-dars namunasida bor): PID 1 uchun handler'siz signal'ning default harakati bajarilmaydi."
  - q: "`ldd target/release/telemetry-ingest` `libc.so.6`, `libm.so.6`, `libgcc_s.so.1` ni ko'rsatdi. Runtime image uchun bundan nima kelib chiqadi?"
    options:
      - "Image'da mos glibc kerak (masalan, bookworm-slim), `scratch` yaramaydi"
      - "Hech narsa: Rust binary'lari statik bo'ladi, `ldd` natijasi esa yanglishtiradi"
      - "`scratch` mos: Docker host'ning glibc kutubxonalarini konteynerga o'zi ulab beradi"
      - "`alpine` kerak: undagi musl `libc.so.6` ni to'liq almashtirib, gnu binary'ni yuritadi"
    answer: 0
    explain: "Default `x86_64-unknown-linux-gnu` target glibc'ga dinamik bog'lanadi, shuning uchun runtime image'da mos versiyadagi glibc bo'lishi kerak. Bizning binary GLIBC_2.34 gacha simvollarni talab qildi; Debian bookworm glibc'si undan yangi. Alpine musl ishlatadi: gnu binary u yerda ishlamaydi. To'liq statik uchun musl target kerak."
  - q: "Dockerfile'da avval faqat `Cargo.toml` va `Cargo.lock` ko'chiriladi, soxta `main.rs` bilan dependency'lar build qilinadi, keyin haqiqiy `src` ko'chiriladi. Nima uchun?"
    options:
      - "Cargo dependency'larni `src` siz, faqat shu tartibda yuklab oladi"
      - "Soxta `main.rs` ishlatilmaydigan kodni oldindan kesib, binary hajmini kamaytiradi"
      - "Dependency'lar alohida build qilinsa, runtime'da tezroq ishlaydigan bo'ladi"
      - "Dependency qatlami keshlanadi: kod o'zgarsa, crate'lar qayta yig'ilmaydi"
    answer: 3
    explain: "Layer keshi COPY'ning mazmuniga bog'liq. Kod har kuni o'zgaradi, dependency'lar kamdan-kam: Cargo.toml/Cargo.lock o'zgarsagina dependency qatlami qayta build bo'ladi. Ularni alohida qatlamga ajratish build vaqtini daqiqalardan sekundlarga tushiradi (bizda to'liq dependency build 1 daqiqa 44 soniya oldi, shuning uchun keshning foydasi katta)."
  - q: "Servis `sqlx::query!` makrosidan foydalanadi. Docker build bosqichida PostgreSQL yo'q. Qanday tuzatiladi?"
    options:
      - "Builder image ichida vaqtinchalik PostgreSQL'siz hech qanday yo'l yo'q"
      - "`.sqlx` papkasini repoga qo'shib, build'da `SQLX_OFFLINE=true` qo'yish"
      - "`query!` o'rniga hamma joyda `format!` bilan SQL satrini yig'ib yozish"
      - "Build vaqtida `DATABASE_URL` ni production bazaga yo'naltirib qo'yish"
    answer: 1
    explain: "sqlx-cli README: `cargo sqlx prepare` so'rovlar metama'lumotini `.sqlx`ga saqlaydi, `SQLX_OFFLINE=true` build'ni shu fayllardan majbur qiladi, CI'da `cargo sqlx prepare --check` esa eskirganini aniqlaydi. Production bazaga build vaqtida ulanish xavfli va takrorlanmaydigan; `format!` bilan SQL esa SQL injection xavfini ochadi."
  - q: "Servisni `x86_64-unknown-linux-musl` targetida build qilib, `scratch` image'ga qo'ymoqchisiz. Rust Reference bu target haqida nima deydi va nimani hali tekshirish kerak?"
    options:
      - "Musl target hali Rust'da qo'llab-quvvatlanmaydi, `scratch` uchun gnu target olinadi"
      - "Default'da statik bog'lanadi; C dependency'lar va allocator'ni alohida tekshirish kerak"
      - "Default'da dinamik bog'lanadi, statik uchun `+crt-static` yozilganini tekshirish kerak"
      - "Statik bog'lanadi, shuning uchun gnu bilan xatti-harakati bir xil, qayta test shart emas"
    answer: 1
    explain: "Reference linkage bo'limi x86_64-unknown-linux-musl'ni default'da statik bog'lanadigan targetlar ro'yxatiga kiritadi, shuning uchun tashqi .so kerak emas. Statik binary scratch'da ishlaydi, lekin C kutubxonalarga bog'liq crate'lar (masalan, OpenSSL) va musl'ning glibc'dan farqi (DNS, allocator, locale) alohida tekshirilishi, production yukida o'lchanishi kerak. Biz bu muhitda musl target'ni o'rnata olmadik (tarmoq), shuning uchun build qilmadik."
  - q: "Kubernetes (yoki Docker) podni to'xtatadi: SIGTERM yuboriladi, belgilangan muddatdan keyin SIGKILL. Telemetriya servisi uchun to'g'ri shutdown ketma-ketligi qaysi?"
    options:
      - "SIGTERM kelishi bilan darhol `std::process::exit(0)` qilib chiqish"
      - "SIGTERM'ni e'tiborsiz qoldirib, SIGKILL kelguncha odatdagidek so'rov qabul qilish"
      - "Yangi ulanishni to'xtatib, so'rovlar va navbatni tugatib, keyin chiqish"
      - "Navbatdagi o'lchovlarni xotirada qoldirib, keyingi ishga tushirishda yozish"
    answer: 2
    explain: "Aks holda navbatdagi (qabul qilingan, lekin hali yozilmagan) o'lchovlar yo'qoladi: klient 202 olgan. 90-dars servisida `axum::serve(...).with_graceful_shutdown(...)` yangi ulanishni to'xtatadi, router drop bo'lgach Sender yopiladi va writer navbatni bazaga yozib tugatadi. Grace period'dan oshsa SIGKILL baribir keladi, shuning uchun flush vaqti chegaralangan bo'lishi kerak."
task:
  title: "Konteyner konfiguratsiyasini xatosiz o'qing: muhit o'zgaruvchilaridan Config"
  prompt: |
    Konteynerda servis sozlamalari muhit o'zgaruvchilaridan keladi. Hozirgi `load` har qanday muammoda `unwrap()` bilan panic qiladi: bo'sh `DATABASE_URL` yoki noto'g'ri port production'da tushunarsiz crash beradi.

    `load`ni quyidagicha qayta yozing (imzo va tiplarni o'zgartirmang):

    - `DATABASE_URL` va `API_KEY` majburiy: yo'q bo'lsa `ConfigError::Missing("<NOM>")`.
    - `API_KEY` kamida 16 belgi bo'lishi kerak; qisqa bo'lsa `ConfigError::Invalid` qaytsin, lekin xato qiymatida kalitning o'zi (sir) bo'lmasin.
    - `LISTEN_ADDR` ixtiyoriy, default `0.0.0.0:8080`; `SocketAddr` sifatida parse bo'lmasa `Invalid`.
    - `QUEUE_CAPACITY` ixtiyoriy, default `10000`; butun son va `1..=1_000_000` oralig'ida bo'lmasa `Invalid`.

    Funksiya muhitni to'g'ridan-to'g'ri o'qimaydi: qiymatlar `get` closure orqali keladi, shuning uchun testlanadi.
  lang: rust
  starter: |
    use std::net::SocketAddr;

    #[derive(Debug, PartialEq)]
    pub struct Config {
        pub database_url: String,
        pub listen_addr: SocketAddr,
        pub api_key: String,
        pub queue_capacity: usize,
    }

    #[derive(Debug, PartialEq)]
    pub enum ConfigError {
        Missing(&'static str),
        Invalid { key: &'static str, value: String },
    }

    /// Konfiguratsiyani muhit o'zgaruvchilaridan o'qiydi (`get` orqali, shuning uchun testlanadi).
    pub fn load(get: impl Fn(&str) -> Option<String>) -> Result<Config, ConfigError> {
        Ok(Config {
            database_url: get("DATABASE_URL").unwrap(),
            listen_addr: get("LISTEN_ADDR")
                .unwrap_or_else(|| "0.0.0.0:8080".to_string())
                .parse()
                .unwrap(),
            api_key: get("API_KEY").unwrap(),
            queue_capacity: get("QUEUE_CAPACITY").map_or(10_000, |v| v.parse().unwrap()),
        })
    }

    fn main() {
        match load(|k| std::env::var(k).ok()) {
            Ok(cfg) => println!("sozlama o'qildi: {}", cfg.listen_addr),
            Err(e) => println!("sozlama xatosi: {e:?}"),
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;
        use std::collections::HashMap;

        fn env(pairs: &[(&str, &str)]) -> impl Fn(&str) -> Option<String> {
            let map: HashMap<String, String> = pairs
                .iter()
                .map(|(k, v)| ((*k).to_string(), (*v).to_string()))
                .collect();
            move |k| map.get(k).cloned()
        }

        const KEY: &str = "0123456789abcdef";

        #[test]
        fn defaults_are_applied() {
            let cfg = load(env(&[
                ("DATABASE_URL", "postgres://db/x"),
                ("API_KEY", KEY),
            ]))
            .unwrap();
            assert_eq!(cfg.listen_addr, "0.0.0.0:8080".parse().unwrap());
            assert_eq!(cfg.queue_capacity, 10_000);
        }

        #[test]
        fn missing_required() {
            assert_eq!(
                load(env(&[("API_KEY", KEY)])),
                Err(ConfigError::Missing("DATABASE_URL"))
            );
            assert_eq!(
                load(env(&[("DATABASE_URL", "postgres://db/x")])),
                Err(ConfigError::Missing("API_KEY"))
            );
        }

        #[test]
        fn invalid_values() {
            let base = [("DATABASE_URL", "postgres://db/x"), ("API_KEY", KEY)];
            let with = |k: &'static str, v: &'static str| {
                let mut p = base.to_vec();
                p.push((k, v));
                load(env(&p))
            };
            assert!(matches!(
                with("QUEUE_CAPACITY", "0"),
                Err(ConfigError::Invalid {
                    key: "QUEUE_CAPACITY",
                    ..
                })
            ));
            assert!(matches!(
                with("QUEUE_CAPACITY", "abc"),
                Err(ConfigError::Invalid {
                    key: "QUEUE_CAPACITY",
                    ..
                })
            ));
            assert!(matches!(
                with("LISTEN_ADDR", "localhost"),
                Err(ConfigError::Invalid {
                    key: "LISTEN_ADDR",
                    ..
                })
            ));
            assert_eq!(with("QUEUE_CAPACITY", "500").unwrap().queue_capacity, 500);
        }

        #[test]
        fn short_key_is_rejected_without_leaking_it() {
            let err = load(env(&[
                ("DATABASE_URL", "postgres://db/x"),
                ("API_KEY", "short"),
            ]))
            .unwrap_err();
            let text = format!("{err:?}");
            assert!(text.contains("API_KEY"));
            assert!(!text.contains("short"));
        }
    }
  solution: |
    use std::net::SocketAddr;

    #[derive(Debug, PartialEq)]
    pub struct Config {
        pub database_url: String,
        pub listen_addr: SocketAddr,
        pub api_key: String,
        pub queue_capacity: usize,
    }

    #[derive(Debug, PartialEq)]
    pub enum ConfigError {
        Missing(&'static str),
        Invalid { key: &'static str, value: String },
    }

    fn invalid(key: &'static str, value: &str) -> ConfigError {
        ConfigError::Invalid {
            key,
            value: value.to_string(),
        }
    }

    /// Konfiguratsiyani muhit o'zgaruvchilaridan o'qiydi (`get` orqali, shuning uchun testlanadi).
    pub fn load(get: impl Fn(&str) -> Option<String>) -> Result<Config, ConfigError> {
        let database_url = get("DATABASE_URL").ok_or(ConfigError::Missing("DATABASE_URL"))?;

        let api_key = get("API_KEY").ok_or(ConfigError::Missing("API_KEY"))?;
        if api_key.len() < 16 {
            // Qiymatni xatoga yozmaymiz: u sir.
            return Err(invalid("API_KEY", "<juda qisqa>"));
        }

        let listen_raw = get("LISTEN_ADDR").unwrap_or_else(|| "0.0.0.0:8080".to_string());
        let listen_addr = listen_raw
            .parse::<SocketAddr>()
            .map_err(|_| invalid("LISTEN_ADDR", &listen_raw))?;

        let queue_capacity = match get("QUEUE_CAPACITY") {
            None => 10_000,
            Some(raw) => match raw.parse::<usize>() {
                Ok(n) if (1..=1_000_000).contains(&n) => n,
                _ => return Err(invalid("QUEUE_CAPACITY", &raw)),
            },
        };

        Ok(Config {
            database_url,
            listen_addr,
            api_key,
            queue_capacity,
        })
    }

    fn main() {
        match load(|k| std::env::var(k).ok()) {
            Ok(cfg) => println!("sozlama o'qildi: {}", cfg.listen_addr),
            Err(e) => println!("sozlama xatosi: {e:?}"),
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;
        use std::collections::HashMap;

        fn env(pairs: &[(&str, &str)]) -> impl Fn(&str) -> Option<String> {
            let map: HashMap<String, String> = pairs
                .iter()
                .map(|(k, v)| ((*k).to_string(), (*v).to_string()))
                .collect();
            move |k| map.get(k).cloned()
        }

        const KEY: &str = "0123456789abcdef";

        #[test]
        fn defaults_are_applied() {
            let cfg = load(env(&[
                ("DATABASE_URL", "postgres://db/x"),
                ("API_KEY", KEY),
            ]))
            .unwrap();
            assert_eq!(cfg.listen_addr, "0.0.0.0:8080".parse().unwrap());
            assert_eq!(cfg.queue_capacity, 10_000);
        }

        #[test]
        fn missing_required() {
            assert_eq!(
                load(env(&[("API_KEY", KEY)])),
                Err(ConfigError::Missing("DATABASE_URL"))
            );
            assert_eq!(
                load(env(&[("DATABASE_URL", "postgres://db/x")])),
                Err(ConfigError::Missing("API_KEY"))
            );
        }

        #[test]
        fn invalid_values() {
            let base = [("DATABASE_URL", "postgres://db/x"), ("API_KEY", KEY)];
            let with = |k: &'static str, v: &'static str| {
                let mut p = base.to_vec();
                p.push((k, v));
                load(env(&p))
            };
            assert!(matches!(
                with("QUEUE_CAPACITY", "0"),
                Err(ConfigError::Invalid {
                    key: "QUEUE_CAPACITY",
                    ..
                })
            ));
            assert!(matches!(
                with("QUEUE_CAPACITY", "abc"),
                Err(ConfigError::Invalid {
                    key: "QUEUE_CAPACITY",
                    ..
                })
            ));
            assert!(matches!(
                with("LISTEN_ADDR", "localhost"),
                Err(ConfigError::Invalid {
                    key: "LISTEN_ADDR",
                    ..
                })
            ));
            assert_eq!(with("QUEUE_CAPACITY", "500").unwrap().queue_capacity, 500);
        }

        #[test]
        fn short_key_is_rejected_without_leaking_it() {
            let err = load(env(&[
                ("DATABASE_URL", "postgres://db/x"),
                ("API_KEY", "short"),
            ]))
            .unwrap_err();
            let text = format!("{err:?}");
            assert!(text.contains("API_KEY"));
            assert!(!text.contains("short"));
        }
    }
  solutionNotes: |
    - Muhitni `get` closure orqali olish funksiyani testlanadigan qiladi: testda `HashMap`, production'da `std::env::var(k).ok()`. 82-darsdagi konfiguratsiya yondashuvining davomi.
    - Xatolar `unwrap` o'rniga `ConfigError`: konteyner log'ida "QUEUE_CAPACITY noto'g'ri: abc" ko'rinadi, panic izi emas. Servis bunday xatoda boshlanishning o'zida (readiness'dan oldin) chiqib ketishi kerak ("fail fast").
    - `API_KEY` xatosiga haqiqiy qiymat yozilmaydi (`<juda qisqa>`): xato log'ga tushadi, sir esa log'da bo'lmasligi kerak. Test aynan shuni tekshiradi.
    - `(1..=1_000_000).contains(&n)`: nol navbat sig'imi `mpsc::channel`da panic qiladi, shuning uchun qiymatni sozlama bosqichida cheklaymiz.
    - `SocketAddr::parse` IPv4 va IPv6 formatlarini tekshiradi; `localhost:8080` kabi hostname'lar bu yerda rad etiladi (kerak bo'lsa `ToSocketAddrs` bilan alohida hal qilinadi).
  checklist:
    - "Majburiy o'zgaruvchi yo'q bo'lsa `Missing(nom)`, panic yo'q"
    - "Default qiymatlar (`0.0.0.0:8080`, `10000`) qo'llanadi"
    - "`QUEUE_CAPACITY` va `LISTEN_ADDR` noto'g'ri bo'lsa `Invalid` qaytadi"
    - "Qisqa `API_KEY` rad etiladi va xato matnida kalitning o'zi yo'q"
    - "Testlar o'tadi, imzolar o'zgarmagan"
---

## Muammo

Kod yozildi, testlar o'tdi, benchmark'lar yaxshi. Endi servis boshqa mashinada, boshqa operatsion tizim versiyasida, ko'pincha sizning ruxsatingizsiz qayta-qayta ishga tushirilib, to'xtatilib, ko'chirilib turadigan muhitda ishlashi kerak. "Mening noutbukimda ishlaydi" bu yerda ikki xil muammoga aylanadi. Birinchisi: build mashinasi bilan production o'rtasidagi farq (glibc versiyasi, protsessor, kutubxonalar). Ikkinchisi: servisning o'zi orkestratorga mos emas (signalni tushunmaydi, sozlamani kodda tashiydi, root sifatida ishlaydi).

Bu darsda Rust servisini deploy qilish yo'lini ko'rib chiqamiz: nima ishlab chiqariladi (artefakt), qanday bog'lanadi (glibc yoki musl), qanday Docker image'ga qo'yiladi va qanday to'xtatiladi. Eslatma: bu muhitda Docker daemon ishlamaydi, shuning uchun Dockerfile hujjatga asoslanib yozilgan va **build qilinmagan**; Rust tomonidagi sonlar (binary hajmi, `ldd`) esa haqiqatan o'lchangan.

## Asosiy g'oya

### Artefakt: bitta binary

Rust servisi bitta bajariladigan fayl beradi. Production uchun `cargo build --release --locked`: `--release` optimizatsiyani yoqadi (87-dars: debug'ga nisbatan 3-4.7 baravar sekin bo'lmaslik uchun), `--locked` esa `Cargo.lock` o'zgarmasligini talab qiladi, ya'ni build takrorlanadi. 87-darsdagi profil sozlamalarini 90-dars servisiga qo'llab, haqiqiy o'lchov oldik. Sharoit: Rust 1.100.1, Intel Xeon 2.30 GHz, 4 vCPU, hamma dependency noldan kompilyatsiya qilingan:

| Profil | Build vaqti | Binary hajmi |
|---|---|---|
| default release | 1 daq 45 s | 8 138 568 bayt |
| `lto = "fat"`, `codegen-units = 1`, `panic = "abort"`, `strip = "symbols"` | 1 daq 54 s | 4 121 832 bayt |

Hajm deyarli ikki baravar (-49%) kamaydi (hajm takroriy build'da bayt-baytiga bir xil chiqdi), build vaqti esa atigi 9 soniyaga oshdi (bir marta o'lchov; ikkinchi ishga tushirishda 1 daq 32 s va 1 daq 41 s chiqdi: mutlaq vaqt ±10% tebranadi, farq ham xuddi shu 9 soniya) (87-dagi kichik dasturda 0.7 s dan 4 s gacha edi: katta dependency daraxtida nisbiy farq kichik chiqdi). `panic = "abort"` bu servisda ma'qul: task ichidagi panic jarayonni to'xtatadi va orkestrator qayta ishga tushiradi, ya'ni "yarim ishlaydigan" holat qolmaydi. Lekin 87-darsdagi ogohlantirish kuchda: qaror jamoada ochiq qabul qilinishi kerak. `strip = "symbols"` debug qilishni qiyinlashtiradi (86-dars): ko'p jamoalar simvolli binary'ni alohida saqlaydi.

### Linking: glibc va musl

Default `x86_64-unknown-linux-gnu` target C kutubxonasiga (glibc) dinamik bog'lanadi. Haqiqiy `ldd` chiqishi (90-dars servisi, tuned build):

```text
linux-vdso.so.1
libgcc_s.so.1 => /lib/x86_64-linux-gnu/libgcc_s.so.1
libm.so.6 => /lib/x86_64-linux-gnu/libm.so.6
libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6
/lib64/ld-linux-x86-64.so.2
```

Boshqa `.so` yo'q: servis OpenSSL yoki libpq'ga bog'lanmagan (sqlx PostgreSQL protokolini o'zi gapiradi). Lekin glibc'ga bog'liqlik muhim: binary'ning talab qilgan eng yuqori simvol versiyasi `GLIBC_2.34` (`objdump -T` bilan ko'rdik). Demak runtime'dagi glibc 2.34 dan eski bo'lmasligi kerak. Build'ni yangi glibc'li image'da qilib, eskisida ishga tushirsangiz, `version GLIBC_2.xx not found` xatosi chiqadi. Qoida: builder va runtime bir xil distributivdan (bizda Debian bookworm).

Muqobil: **musl** target. Rust Reference bo'yicha `x86_64-unknown-linux-musl` default'da C runtime'ni *statik* bog'laydi (`-C target-feature=+crt-static` bilan boshqariladi), natijada binary hech narsaga bog'liq bo'lmaydi va `scratch` image'ga qo'yish mumkin. Platform Support jadvalida bu target "64-bit Linux with musl 1.2.5" deb yozilgan. Narxi: musl glibc'dan farq qiladi (DNS resolver, allocator, locale), C kutubxonalarga bog'liq crate'larni (OpenSSL kabi) statik build qilish qo'shimcha ish talab qiladi, va allocator ishlashi o'zgarishi mumkin (87-dars: allocator'ni almashtirish dastur va platformaga bog'liq). Bu muhitda `rustup target add x86_64-unknown-linux-musl` tarmoq cheklovi tufayli bajarilmadi, shuning uchun musl build'ni sinab ko'ra olmadik: o'z mashinangizda `rustup target add x86_64-unknown-linux-musl`, `cargo build --release --target x86_64-unknown-linux-musl`, so'ng `ldd` "not a dynamic executable" deyishi kerak, va yuk ostida o'lchash shart.

### Build ma'lumoti

Deploy'dan keyingi birinchi savol: "hozir qaysi binary ishlayapti?" Kichik `BuildInfo` (`/version` endpoint'i uchun) `std::env::consts` va `cfg!` bilan platforma, panic strategiyasi va CRT linkingini ko'rsatadi:

```rust run
/// /version javobi uchun build ma'lumoti: qaysi binary ishlayotganini bilish
/// deploy'dan keyingi birinchi savol.
#[derive(Debug)]
struct BuildInfo {
    os: &'static str,
    arch: &'static str,
    pointer_bits: u32,
    debug_assertions: bool,
    panic_strategy: &'static str,
    static_crt: bool,
}

impl BuildInfo {
    fn current() -> Self {
        Self {
            os: std::env::consts::OS,
            arch: std::env::consts::ARCH,
            pointer_bits: usize::BITS,
            debug_assertions: cfg!(debug_assertions),
            panic_strategy: if cfg!(panic = "abort") {
                "abort"
            } else {
                "unwind"
            },
            static_crt: cfg!(target_feature = "crt-static"),
        }
    }
}

fn main() {
    let info = BuildInfo::current();
    println!("os: {}, arch: {}", info.os, info.arch);
    println!("pointer: {} bit", info.pointer_bits);
    println!("debug assertions: {}", info.debug_assertions);
    println!("panic: {}", info.panic_strategy);
    println!("static crt: {}", info.static_crt);
}
```

```text
os: linux, arch: x86_64
pointer: 64 bit
debug assertions: true
panic: unwind
static crt: false
```

Playground (va `rustc` bayroqsiz) debug rejimda ishlaydi, shuning uchun `debug assertions: true`; release build'da `false` va `panic = "abort"` profilida `panic: abort`. Bu qiymatlar kompilyatsiya vaqtida aniqlanadi: ular binary'ning o'zi haqida, ishlayotgan mashina haqida emas. Versiya va git commit uchun odatda `env!("CARGO_PKG_VERSION")` va `build.rs` (74-dars) ishlatiladi.

## Chuqurroq: Docker multi-stage

Docker hujjatiga ko'ra multi-stage build bitta Dockerfile'da bir nechta `FROM` ishlatadi: har biri yangi bosqich boshlaydi va faqat kerakli artefaktni keyingisiga `COPY --from=` bilan ko'chiradi, qolgan hamma narsa (Rust toolchain, `target/`, manba kod) yakuniy image'da qolmaydi. Rust uchun bu juda muhim: kompilyator va keshlar gigabaytlarga boradi, runtime uchun esa bitta binary yetarli.

Telemetriya servisi uchun Dockerfile (tag'lar Docker Hub'da mavjudligi tekshirilgan; **build qilinmagan**):

```dockerfile
# syntax=docker/dockerfile:1

FROM rust:1.100.1-slim-bookworm AS builder
WORKDIR /app
ENV SQLX_OFFLINE=true

# 1-qatlam: faqat dependency'lar. Cargo.toml/Cargo.lock o'zgarmasa keshdan olinadi.
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo 'fn main() {}' > src/main.rs \
 && cargo build --release --locked \
 && rm -rf src target/release/deps/telemetry_ingest* target/release/telemetry-ingest*

# 2-qatlam: haqiqiy kod
COPY .sqlx ./.sqlx
COPY migrations ./migrations
COPY src ./src
RUN cargo build --release --locked

FROM debian:bookworm-slim AS runtime
# Tashqi HTTPS'ga (reqwest, 82-dars) chiqilsa: ca-certificates kerak.
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates \
 && rm -rf /var/lib/apt/lists/* \
 && useradd --system --uid 10001 --no-create-home app
COPY --from=builder /app/target/release/telemetry-ingest /usr/local/bin/telemetry-ingest
USER app
ENV LISTEN_ADDR=0.0.0.0:8080
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/telemetry-ingest"]
```

Qarorlar va sabablari:

- **Dependency qatlami.** `COPY Cargo.toml Cargo.lock` va soxta `main.rs` bilan build alohida qatlam bo'ladi. Docker keshi COPY mazmuniga bog'liq: kod har kuni o'zgaradi, dependency'lar kam. Biz o'lchaganimizdek, dependency'larni noldan kompilyatsiya qilish 1 daqiqa 45 soniya: har commit'da buni kutish isrof. Soxta fayllarning izlarini (`rm -rf ...`) o'chirish kerak, aks holda Cargo haqiqiy kodni "o'zgarmagan" deb o'ylab eski soxta binary'ni qoldirishi mumkin.
- **sqlx offline rejimi.** Builder'da PostgreSQL yo'q, `query!` makroslari esa kompilyatsiya vaqtida bazaga qaraydi (79-dars). sqlx-cli README: `cargo sqlx prepare` so'rovlar ma'lumotini `.sqlx` papkasiga yozadi, `SQLX_OFFLINE=true` build'ni shu fayllardan foydalanishga majbur qiladi, `cargo sqlx prepare --check` esa fayllar eskirganini topadi (88-darsdagi CI'ga qo'shing). `.sqlx` repoga commit qilinadi.
- **Non-root foydalanuvchi.** `useradd --system` va `USER app`: konteyner buzilsa, hujumchi root bo'lmaydi.
- **Exec shakli.** `ENTRYPOINT ["..."]` binary'ni PID 1 qiladi va signalni to'g'ridan-to'g'ri oladi. Shell shakli (`ENTRYPOINT /usr/local/bin/...`) shell'ni oraga qo'yadi va signal binary'ga yetmasligi mumkin.
- **Konfiguratsiya.** Sozlamalar muhit o'zgaruvchilaridan (`DATABASE_URL`, `API_KEY`...), image ichida emas, sirlar esa hech qachon `ENV` bilan image'ga yozilmaydi (u `docker history`da ko'rinadi); ular `docker run -e` yoki orkestratorning secret mexanizmi orqali beriladi. Konfiguratsiyani xatosiz o'qish `task`da.
- **Healthcheck.** `debian:bookworm-slim`da `curl` yo'q. Binary ichida `/healthz` va `/readyz` bor (90-dars): ularni orkestratorning HTTP probe'lari chaqiradi, image ichida `HEALTHCHECK` shart emas.
- **`.dockerignore`.** `target/`, `.git/`, `.env` build kontekstiga tushmasligi uchun. Aks holda har COPY ga gigabaytlar uzatiladi va sirlar image'ga tushishi mumkin.

Image'ni build qilish va ishga tushirish: `docker build -t telemetry-ingest:0.1.0 .`, so'ng `docker run --rm -p 8080:8080 -e DATABASE_URL=... -e API_KEY=... telemetry-ingest:0.1.0`. Image hajmini bu yerda o'lchay olmadik (daemon yo'q); taxmin yozmaymiz: o'z mashinangizda `docker images` bilan o'lchang. Binary'ning o'zi 4.1 MB, qolgani asos image.

### Graceful shutdown

Orkestrator konteynerni to'xtatganda avval SIGTERM yuboradi, belgilangan muddatdan (grace period) keyin SIGKILL. SIGKILL'ni ushlab bo'lmaydi, shuning uchun servis SIGTERM kelganda muddat ichida tartibli tugashi kerak. Telemetriya servisi uchun ketma-ketlik (90-dars kodi shunday):

```mermaid
sequenceDiagram
    participant O as Orkestrator
    participant S as Servis (axum)
    participant W as Writer task
    participant D as PostgreSQL
    O->>S: SIGTERM
    S->>S: yangi ulanishlarni qabul qilishni to'xtatish
    S->>S: ketayotgan so'rovlarni tugatish
    S->>W: Sender yopiladi (router drop)
    W->>D: navbatdagi batch'ni yozish
    W->>S: writer tugadi
    S->>O: chiqish kodi 0
    Note over O,S: grace period tugasa: SIGKILL
```

Muhim: handler'ni o'zimiz o'rnatishimiz shart. Linux'da PID 1 uchun default harakati bilan kelgan signallar bekor qilinadi (ya'ni handler'siz PID 1 SIGTERM'ni e'tiborsiz qoldirishi mumkin): shuning uchun tokio'da `tokio::signal::unix::signal(SignalKind::terminate())` yoki Ctrl+C bilan birga `select!` ishlatiladi (66-dars). `with_graceful_shutdown` ichida yangi ulanishlar to'xtaydi, lekin ochiq (keep-alive) ulanishlar va uzoq so'rovlar grace period'ni to'ldirib yuborishi mumkin: so'rovlarga timeout (`tower-http` `TimeoutLayer`, 78-dars) va writer'ning flush'iga chegara qo'ying.

## Misol: cross-compile

Production arxitekturasi build mashinasidan farq qilsa (masalan, developer x86_64'da, server `aarch64`), Rust'da target'ni almashtirish uchun:

```text
rustup target add aarch64-unknown-linux-gnu
cargo build --release --locked --target aarch64-unknown-linux-gnu
```

Artefakt `target/aarch64-unknown-linux-gnu/release/` ostiga tushadi (target-specific papka). Rust'ning o'zi kodni ikkinchi arxitektura uchun generatsiya qila oladi, lekin *linker* va C kutubxonalari kerak: `.cargo/config.toml`da `[target.aarch64-unknown-linux-gnu]` ostiga `linker = "aarch64-linux-gnu-gcc"` yoziladi va shu kross-linker o'rnatiladi. C dependency'li crate'lar bo'lsa, ularning kross-kompilyatsiyasi qiyinlashadi. Muqobillar: `cross` (build'ni tayyor konteynerda bajaradi) va `cargo-zigbuild` (linker sifatida zig'dan foydalanadi), yoki Docker `buildx` bilan ko'p arxitekturali image (`--platform linux/amd64,linux/arm64`). Bu darsda ularning hech biri ishga tushirilmadi (muhitda target o'rnatish ham, Docker daemon ham yo'q): hujjatlardan o'z muhitingizga mos variantni tanlab, tekshirib oling.

Yana bir tuzoq `target-cpu=native` (87-dars): CI mashinasi CPU'sining instruction'lari bilan build qilingan binary eski serverda "illegal instruction" bilan to'xtashi mumkin. Deploy artefaktida aniq, keng tarqalgan target-cpu yoki default'dan foydalaning.

## Qachon qo'llamaslik kerak

- **`scratch` va musl'ni "kichikroq bo'lsa yaxshi" deb tanlamang.** Image hajmi bir necha o'n MB farq qilsa, DNS va allocator farqlaridan keladigan nozik xatolarni nazorat qilishdan arzonroq emas. Avval `debian:bookworm-slim` bilan boshlang.
- **Dependency qatlami hiylasini kichik loyihada majburlamang.** Soxta `main.rs` va `rm -rf` sodda loyihada keraksiz murakkablik; build 10-20 soniya bo'lsa, oddiy `COPY . .` yetadi.
- **`:latest` tag'i va o'zgaruvchan tag'larga tayanmang.** Biz `rust:1.100.1-slim-bookworm` ni aniq versiya bilan yozdik: takrorlanadigan build. Yangilash alohida, ochiq PR.
- **Sirlarni image'ga `ENV` yoki `COPY .env` bilan qo'ymang.**
- **Cross-compile'ni "hammasi ishlaydi" deb taxmin qilmang.** Boshqa arxitekturada kod ishlashi (endianness, alignment, atomic kengligi) kamdan-kam farq qiladi, lekin C dependency va linker muammolari ko'p; maqsadli arxitekturada testlarni ishga tushiring (QEMU yoki haqiqiy mashina).

## Boshqa tillar bilan: Go va Node.js

Go'da `CGO_ENABLED=0 go build` default holatda to'liq statik binary beradi va `scratch` image eng keng tarqalgan tanlov, cross-compile esa `GOOS=linux GOARCH=arm64 go build` bitta buyruq. Rust'da xuddi shunga erishish uchun musl target va (kerak bo'lsa) kross-linker kerak: bir oz ko'proq sozlash, lekin natija bir xil. Node.js servisi esa `node_modules` va runtime bilan (yuzlab MB) yuboriladi yoki `pkg`/SEA kabi paketlovchilar kerak; Rust binary'si (4.1 MB, runtime'siz) bu jihatdan yengil. Dockerning ikki bosqichli build g'oyasi uchala tilda bir xil: toolchain builder'da qoladi.

## Xulosa

- Rust servisi bitta binary beradi: `cargo build --release --locked` va (o'lchov asosida tanlangan) profil; bizning servisda `lto = "fat"`, `codegen-units = 1`, `panic = "abort"`, `strip` hajmni 8.1 MB dan 4.1 MB ga tushirdi (build 1:45 dan 1:54 ga).
- Default `gnu` target glibc'ga dinamik bog'lanadi (`ldd`): runtime image'da mos glibc kerak, builder va runtime bir distributivdan bo'lsin. Musl target default'da statik, `scratch`ga mos, lekin alohida tekshirish talab qiladi.
- Docker multi-stage: builder toolchain bilan, runtime faqat binary bilan; dependency qatlamini ajrating, sqlx uchun `.sqlx` + `SQLX_OFFLINE=true`, non-root foydalanuvchi, exec-form ENTRYPOINT, sozlamalar muhit o'zgaruvchilaridan.
- SIGTERM'da tartibli to'xtash: yangi ulanishni to'xtatish, ketayotganini tugatish, navbatni bazaga yozish; handler'ni o'zingiz o'rnating va flush'ga muddat qo'ying.
- Cross-compile uchun `--target`, kross-linker va maqsadli arxitekturada test; bu muhitda Docker build va musl/cross build ishga tushirilmagan, ular o'z mashinangizda tekshirilishi shart.
