---
n: 84
slug: auth-xavfsizlik
title: "Autentifikatsiya, parol hash va kirish validatsiyasi"
summary: "Argon2id bilan parol hash (OWASP parametrlari, tuz, PHC format), spawn_blocking, kirish validatsiyasi va parol siyosati, bir xil xato va soxta hash bilan user enumeration'dan himoya, urinishlarni cheklash, Bearer token extractor'i."
duration: 55
sources:
  - id: argon2
    note: "argon2 crate'i: Argon2::default() (Argon2id v19), hash_password, PasswordHash va verify_password (hash ichidagi parametrlar ishlatiladi), Params"
  - id: owasp-password
    note: "OWASP Password Storage Cheat Sheet (Argon2id: m=19456, t=2, p=1 minimal) va Authentication Cheat Sheet (parol uzunligi, kompozitsiya qoidalari yo'qligi, umumiy xato xabarlari)"
  - id: axum
    note: "FromRequestParts (extractor), State va xatoni IntoResponse orqali qaytarish"
quiz:
  - q: "Nima uchun parolni `SHA-256(parol)` bilan saqlash yetarli emas, `Argon2id` esa to'g'ri tanlov?"
    options:
      - "SHA-256 juda tez, Argon2id esa ataylab sekin va xotira talab qiladi"
      - "SHA-256 hash'idan parolni to'g'ridan-to'g'ri qaytarib olsa bo'ladi, Argon2id'dan yo'q"
      - "SHA-256 da kolliziyalar amalda topilgan, Argon2id esa kolliziyasiz algoritmdir"
      - "Argon2id hash'i ancha uzunroq, shuning uchun brute force bo'lmaydi"
    answer: 0
    explain: "Parol hash'ida maqsad tezlik emas, narx: SHA-256 tez bo'lgani uchun baza sizib chiqqach hujumchi sekundiga milliardlab taxminni tekshira oladi. OWASP minimal Argon2id konfiguratsiyasi: 19 MiB xotira (m=19456), 2 iteratsiya, 1 parallellik. Tuz bir xil parollar uchun turli hash beradi (demoda `h1 != h2`) va tayyor jadvallarni (rainbow table) yaroqsiz qiladi. Parametrlar (m, t, p) hash satrining o'zida saqlanadi."
  - q: "`async fn register` ichida `Argon2::default().hash_password(...)` to'g'ridan-to'g'ri chaqirildi. Qanday muammo bor va qanday tuzatiladi?"
    options:
      - "Muammo yo'q: Argon2 mikrosekundlarda tugaydi va `await`siz ham runtime'ga xalaqit bermaydi"
      - "Kompilyatsiya xatosi: sinxron `hash_password`ni `async fn` ichida chaqirish taqiqlangan"
      - "CPU'ni band qiladigan ish runtime thread'ini to'sadi: `spawn_blocking` kerak"
      - "Argon2 `tokio::spawn` bilan alohida async task'ga o'tkazilsa, thread umuman bloklanmaydi"
    answer: 2
    explain: "Argon2 ataylab o'nlab millisekund CPU va megabaytlab xotira ishlatadi. Async task'lar `await` nuqtalarida bir-biriga o'tadi; uzoq CPU ishi thread'ni ushlab turadi va boshqa so'rovlar kutadi (`tokio::spawn` ham o'sha runtime thread'larida ishlaydi). `spawn_blocking` ishni alohida blocking pool'ga beradi. Demo serverda `hash_password` va `verify_password` shunday yozilgan."
  - q: "Login: email yo'q bo'lsa `404 user_not_found`, parol xato bo'lsa `401 wrong_password` qaytarildi. Nima uchun bu xavfli va qanday tuzatiladi?"
    options:
      - "Xavfli emas: aniq xabar foydalanuvchiga xatosini tez topishga yordam beradi"
      - "Email mavjudligi oshkor bo'ladi: javob matni va vaqti bir xil bo'lishi kerak"
      - "Status kodlari xavfli: `404` ni `403` ga almashtirib, matnni qoldirish yetadi"
      - "Xavfi faqat tarmoqda ushlab olinishida: HTTPS yoqilsa bu muammo yo'qoladi"
    answer: 1
    explain: "OWASP: login, parolni tiklash va ro'yxatdan o'tishda ham mavjud/mavjud emas farqini oshkor qilmaydigan umumiy xabar, aks holda hujumchi qaysi email ro'yxatdan o'tganini aniqlaydi (user enumeration). Ikkala holatda ham `401 invalid_credentials` qaytariladi. Javob vaqti ham farq qilmasligi kerak: foydalanuvchi topilmasa ham soxta hash bilan `verify` chaqiriladi. Bizning demoda vaqt o'lchanmagan; bu mantiqiy himoya."
  - q: "Parol siyosati uchun qaysi yondashuv OWASP tavsiyalariga mos?"
    options:
      - "Katta harf, raqam va maxsus belgini majburlash, uzunlikni 16 belgi bilan cheklash"
      - "Faqat ASCII belgilarga ruxsat berish, shunda hash turli qurilmada bir xil chiqadi"
      - "Uzun parolni 20 belgida jimgina kesish, shunda hash qilish vaqti cheklab qo'yiladi"
      - "Maksimum kamida 64 belgi, kompozitsiya qoidasiz, sizib chiqqan parollar rad etiladi"
    answer: 3
    explain: "Authentication Cheat Sheet: minimal uzunlik majburlanadi, maksimal uzunlik kamida 64, hamma belgi (unicode va bo'shliq) ruxsat, kompozitsiya qoidalari yo'q, jimgina kesmaslik, umumiy va sizib chiqqan parollarni bloklash. Uzunlik belgilarda sanaladi: starter'dagi `len()` bayt sanaydi, `парол123` 11 bayt bo'lib 'yetarli' tuyuladi, aslida 8 belgi."
  - q: "Login muvaffaqiyatli bo'lgach sessiya tokeni qanday yaratilishi kerak?"
    options:
      - "Foydalanuvchi id'si va joriy vaqtni birga SHA-256 qilib hosil qilingan hash"
      - "Bazadagi ketma-ket sanagich qiymati, chunki u takrorlanmasligi kafolatlangan"
      - "OS'ning kriptografik RNG'idan olingan uzun (masalan, 32 bayt) tasodifiy qiymat"
      - "Foydalanuvchi email'i va parol hash'idan har login'da bir xil hosil qilingan hash"
    answer: 2
    explain: "Token sir: uni topish hujumchiga akkauntni beradi, shuning uchun uni oldindan taxmin qilib bo'lmasligi kerak. Demoda `getrandom::fill` (OS RNG) bilan 32 bayt olinib, 64 hex belgi qilindi. Vaqt, id, sanagich yoki foydalanuvchi ma'lumotidan yasalgan qiymat taxmin qilinadi. Haqiqiy tizimda token bazada hash ko'rinishida saqlanadi va muddati bor (bu darsda amalga oshirilmagan)."
  - q: "Eski foydalanuvchining hash'i `t=2` bilan yaratilgan, endi serverda `Argon2` `t=3` bilan sozlandi. `verify_password` nima qiladi?"
    options:
      - "Xato qaytaradi: hash'dagi parametrlar serverdagi sozlamaga mos kelmaydi"
      - "Hash satridagi `m`, `t`, `p` bilan tekshiradi, shuning uchun eski hash ishlayveradi"
      - "`t=3` bilan tekshiradi va mos kelsa, bazadagi hash'ni o'zi yangilaydi"
      - "Parametrlarni hisobga olmay, faqat tuz va natija baytlarini solishtiradi"
    answer: 1
    explain: "argon2 hujjati: hash'dan o'qilgan parametrlar sozlangan `Argon2` nusxasi o'rniga ishlatiladi. Demoda `t=3` bilan yaratilgan hash `Argon2::default()` (t=2) bilan to'g'ri tekshirildi. Rehash strategiyasi (login paytida) bu darsda amalga oshirilmagan."
task:
  title: "Parol siyosatini to'g'rilash"
  prompt: |
    Starter'dagi `validate_password` uchta xatoga ega: uzunlikni baytlarda sanaydi (`len()`), raqam va katta harf talab qiladi (kompozitsiya qoidalari) va `COMMON` ro'yxatini ishlatmaydi.

    Uni quyidagicha qayta yozing: uzunlik **belgilarda** (`chars().count()`) sanalsin; 10 dan kam bo'lsa `too_short`, 128 dan ko'p bo'lsa `too_long`; kompozitsiya qoidalari butunlay olib tashlansin; aks holda parol (kichik harfga o'tkazilib) `COMMON` da bo'lsa `too_common`. Bir vaqtda faqat bitta xato qaytarilsin. `main` ni o'zgartirmang.

    Cargo.toml kerak emas: faqat std.
  lang: rust
  starter: |
    #[allow(dead_code)]
    const COMMON: [&str; 3] = ["password123", "qwertyuiop", "parol12345"];

    // Parol siyosati. Hozirgi variant noto'g'ri qoidalar bilan yozilgan.
    fn validate_password(password: &str) -> Vec<&'static str> {
        let mut errors = Vec::new();
        if password.len() < 10 {
            errors.push("too_short");
        }
        if password.len() > 128 {
            errors.push("too_long");
        }
        if !password.chars().any(|c| c.is_ascii_digit()) {
            errors.push("needs_digit");
        }
        if !password.chars().any(|c| c.is_ascii_uppercase()) {
            errors.push("needs_uppercase");
        }
        errors
    }

    fn main() {
        for pw in ["yaxshi-uzun-parol", "парол123", "Password123", "qisqa"] {
            println!("{pw:?}: {:?}", validate_password(pw));
        }
    }
  solution: |
    const COMMON: [&str; 3] = ["password123", "qwertyuiop", "parol12345"];

    // Parol siyosati: uzunlik belgilar sonida, kompozitsiya qoidalari yo'q, umumiy parollar rad etiladi.
    fn validate_password(password: &str) -> Vec<&'static str> {
        let len = password.chars().count();
        if len < 10 {
            vec!["too_short"]
        } else if len > 128 {
            vec!["too_long"]
        } else if COMMON.contains(&password.to_lowercase().as_str()) {
            vec!["too_common"]
        } else {
            Vec::new()
        }
    }

    fn main() {
        for pw in ["yaxshi-uzun-parol", "парол123", "Password123", "qisqa"] {
            println!("{pw:?}: {:?}", validate_password(pw));
        }
    }
  solutionNotes: |
    - `password.len()` bayt soni: kirill harflar 2 bayt. `chars().count()` foydalanuvchi ko'radigan belgilarni sanaydi (grapheme klasterlar uchun murakkabroq qoida kerak bo'lishi mumkin, bu darsda tekshirilmagan).
    - Kompozitsiya qoidalari (katta harf, raqam) olib tashlandi: OWASP ularni tavsiya etmaydi, ular odatda `Parol1!` kabi taxmin qilinadigan parollarga olib keladi. `yaxshi-uzun-parol` endi qabul qilinadi.
    - `Password123` kompozitsiyaga mos, lekin umumiy parollar ro'yxatida bor, shuning uchun rad etiladi. Amalda ro'yxat katta bo'ladi yoki sizib chiqqan parollar xizmatiga (HIBP) murojaat qilinadi.
    - Xatolar kodlar (`too_short`) sifatida qaytadi, matn emas: mijoz tarjima qiladi. HTTP qatlamida ular `422` va maydon nomi bilan birga beriladi.
    - Parolni hech qachon logga yozmang va xato xabariga qo'shmang.
  checklist:
    - "Uzunlik `chars().count()` bilan sanaladi (`парол123` 8 belgi: `too_short`)"
    - "Raqam va katta harf talabi yo'q (`yaxshi-uzun-parol` qabul qilinadi)"
    - "`Password123` `too_common` bo'ladi"
    - "Bir vaqtda bitta xato qaytadi"
    - "`main` o'zgarmagan"
---

## Muammo

Foydalanuvchi ro'yxatdan o'tadi, parol kiritadi. Bu parol bazaga tushadi, bazalar esa vaqti-vaqti bilan sizib chiqadi: zaxira nusxa noto'g'ri joyda qoladi, xodim ruxsatni suiiste'mol qiladi, SQL injection topiladi. Parol ochiq matnda saqlangan bo'lsa, hujumchi hamma akkauntga kiradi va, foydalanuvchilar parolni qayta ishlatgani uchun, boshqa xizmatlarga ham. Tez hash (SHA-256, MD5) bilan saqlangan parol ham deyarli yordam bermaydi: zamonaviy uskunada sekundiga milliardlab variant tekshiriladi.

Ikkinchi muammo kirish ma'lumotiga ishonish: email va parol mijozdan keladi, ya'ni noto'g'ri, juda uzun yoki zararli bo'lishi mumkin. Uchinchi muammo login oqimining o'zi: "email topilmadi" va "parol xato" xabarlarini farqlash hujumchiga qaysi email'lar ro'yxatdan o'tganini aytadi (user enumeration); cheklovsiz urinishlar esa parol taxminlash (brute force) imkonini beradi.

Node.js'da bu bcrypt yoki argon2 paketlari, `express-validator`/Zod va `express-rate-limit` bilan hal qilinadi; Go'da `golang.org/x/crypto/argon2` yoki bcrypt. Rust'da tayyor paket `argon2` crate'i. Bu dars OWASP tavsiyalariga tayanib parolni saqlash, kirishni tekshirish va login oqimini xavfsiz qurishni ko'rsatadi (avtopark servisida foydalanuvchi hisoblari misolida). Muhim izoh: bu o'quv darsi. Haqiqiy tizimda autentifikatsiyani tayyor, audit qilingan yechimlar (OIDC provayderi, sinalgan kutubxona) bilan qurish ko'pincha to'g'riroq; pastdagi "Qachon qo'llamaslik" bo'limiga qarang.

## Asosiy g'oya

### Parol hash: Argon2id

Parolni **shifrlamaymiz** (shifrlangan narsani qaytarib ochish mumkin), uni **hash** qilamiz: bir tomonlama funksiya. Login paytida kiritilgan parol xuddi shu funksiyadan o'tkaziladi va natija solishtiriladi. Muhim xossalar:

- **Sekin va qimmat.** Parol hash'i ataylab sekin va xotira talab qiladigan qilib yaratilgan, shunda taxmin qilish qimmatga tushadi. OWASP Password Storage Cheat Sheet: **Argon2id**ni minimal `m=19456` (19 MiB), `t=2`, `p=1` bilan ishlating (Argon2id bo'lmasa, scrypt). `argon2` crate'ida `Argon2::default()` aynan Argon2id v19 va shu parametrlar.
- **Tuz (salt).** Har parolga tasodifiy tuz qo'shiladi: bir xil parol turli hash beradi va tayyor jadvallar (rainbow table) yaroqsiz. `hash_password` tuzni o'zi yaratadi.
- **PHC satr.** Natija bitta satr: algoritm, versiya, parametrlar, tuz va hash `$argon2id$v=19$m=19456,t=2,p=1$<tuz>$<hash>` shaklida. Alohida "tuz" ustuni kerak emas.

Real argon2 bilan kichik dastur (Playground'da `argon2` yo'q, shuning uchun `run` emas; lokal ishga tushirilgan):

```rust
use argon2::{
    Algorithm, Argon2, Params, Version,
    password_hash::{PasswordHasher, PasswordVerifier, phc::PasswordHash},
};

fn main() {
    let argon2 = Argon2::default();
    let password = b"yaxshi-uzun-parol";

    let h1 = argon2.hash_password(password).unwrap().to_string();
    let h2 = argon2.hash_password(password).unwrap().to_string();

    // Parametrlar va sho'r hash satrining o'ziga yoziladi (PHC format).
    println!("boshi: {}", &h1[..31]);
    println!("bir xil parol, har xil hash (tuzli): {}", h1 != h2);

    let parsed = PasswordHash::new(&h1).unwrap();
    println!(
        "to'g'ri parol: {}",
        argon2.verify_password(password, &parsed).is_ok()
    );
    println!(
        "noto'g'ri parol: {}",
        argon2.verify_password(b"boshqa-parol-123", &parsed).is_ok()
    );

    // Boshqa parametrlar bilan yaratilgan hash: tekshirishda satrdagi parametrlar ishlatiladi.
    let strong = Argon2::new(
        Algorithm::Argon2id,
        Version::V0x13,
        Params::new(19456, 3, 1, None).unwrap(),
    );
    let h3 = strong.hash_password(password).unwrap().to_string();
    let parsed3 = PasswordHash::new(&h3).unwrap();
    println!("boshi: {}", &h3[..31]);
    println!(
        "Argon2::default() bilan tekshirish: {}",
        argon2.verify_password(password, &parsed3).is_ok()
    );
}
```

```text
boshi: $argon2id$v=19$m=19456,t=2,p=1$
bir xil parol, har xil hash (tuzli): true
to'g'ri parol: true
noto'g'ri parol: false
boshi: $argon2id$v=19$m=19456,t=3,p=1$
Argon2::default() bilan tekshirish: true
```

Tuz tasodifiy bo'lgani uchun hash satrining o'zi har safar boshqacha; shuning uchun faqat nodeterministik bo'lmagan qismni (prefiks) va mantiqiy natijalarni chop etdik. Oxirgi ikki qator ahamiyatli: `t=3` bilan yaratilgan hash `Argon2::default()` (`t=2`) bilan to'g'ri tekshirildi, chunki `verify_password` hash ichidagi parametrlarni ishlatadi (argon2 hujjati). Bu parametrlarni vaqt o'tishi bilan oshirish imkonini beradi: eski hash'lar ishlayveradi, yangilari kuchliroq.

### Kirish validatsiyasi va parol siyosati

Mijoz yuborgan hamma narsa ishonchsiz. Tekshiruv qatlami: (1) shakl (maydon bor, tip to'g'ri) JSON deserialize paytida, 75-dars; (2) qiymat qoidalari (email shakli, parol uzunligi) alohida funksiyada; (3) xatolarni **birinchisida to'xtamasdan** yig'ib, maydon va kod bilan `422` qilib qaytarish (82-darsdagi konfiguratsiya g'oyasi, 77-darsdagi `AppError`).

OWASP Authentication Cheat Sheet'dan parol siyosati:

- minimal uzunlikni ilova majburlaydi, maksimal uzunlik **kamida 64** belgi (parol-iboralar uchun) va parolni jimgina **kesmang**;
- **barcha** belgilar, jumladan Unicode va bo'shliq ruxsat; **kompozitsiya qoidalari yo'q** (katta harf, raqam, maxsus belgi talabi);
- keng tarqalgan va sizib chiqqan parollar bloklanadi (masalan, Pwned Passwords xizmati).

Quyidagi model bu qoidalarni std bilan ifodalaydi (Playground'da ishlaydi): `validate_registration` xatolarni yig'adi, `ct_eq` doimiy vaqtli solishtirish, `Auth::login` esa bir xil xato, soxta hash va urinishlar cheklovini ko'rsatadi. Hash o'rniga oddiy soxta funksiya ishlatilgan: bu model himoya **mantiqini** ko'rsatadi, kriptografiyani emas:

```rust run
use std::collections::HashMap;

#[derive(Debug, PartialEq)]
struct FieldError {
    field: &'static str,
    code: &'static str,
}

const COMMON: [&str; 4] = ["password123", "qwertyuiop", "1234567890", "parol12345"];

// Parol siyosati: uzunlik (belgilar soni, bayt emas), umumiy parollar ro'yxati.
// Katta/kichik harf yoki belgi talab qilinmaydi (composition rules yo'q).
fn validate_registration(email: &str, password: &str) -> Vec<FieldError> {
    let mut errors = Vec::new();

    let email_ok = email.len() <= 254
        && email.split_once('@').is_some_and(|(local, domain)| {
            !local.is_empty()
                && domain.contains('.')
                && !domain.starts_with('.')
                && !domain.ends_with('.')
        })
        && email.matches('@').count() == 1;
    if !email_ok {
        errors.push(FieldError {
            field: "email",
            code: "invalid",
        });
    }

    let len = password.chars().count();
    if len < 10 {
        errors.push(FieldError {
            field: "password",
            code: "too_short",
        });
    } else if len > 128 {
        errors.push(FieldError {
            field: "password",
            code: "too_long",
        });
    } else if COMMON.contains(&password.to_lowercase().as_str()) {
        errors.push(FieldError {
            field: "password",
            code: "too_common",
        });
    }
    errors
}

// Doimiy vaqtli solishtirish: birinchi farqda to'xtamaydi.
fn ct_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for (x, y) in a.iter().zip(b) {
        diff |= x ^ y;
    }
    diff == 0
}

// "Hash" o'rniga model: haqiqiy dasturda argon2. Ish hajmini sanash uchun ishlatiladi.
fn fake_hash(password: &str) -> String {
    format!("h:{}", password.chars().rev().collect::<String>())
}

struct Auth {
    users: HashMap<String, String>,
    failures: HashMap<String, u32>,
    hash_calls: u32,
}

#[derive(Debug, PartialEq)]
enum LoginError {
    InvalidCredentials,
    TooManyAttempts,
}

impl Auth {
    fn login(&mut self, email: &str, password: &str) -> Result<(), LoginError> {
        if self.failures.get(email).copied().unwrap_or(0) >= 3 {
            return Err(LoginError::TooManyAttempts);
        }
        // Foydalanuvchi bo'lmasa ham bir xil ish bajariladi (soxta hash bilan solishtirish),
        // shunda javob vaqti "bu email bor" degan ma'lumotni oshkor qilmaydi.
        let stored = self.users.get(email).cloned();
        let target = stored.clone().unwrap_or_else(|| fake_hash("soxta"));
        self.hash_calls += 1;
        let ok = ct_eq(fake_hash(password).as_bytes(), target.as_bytes()) && stored.is_some();
        if ok {
            self.failures.remove(email);
            Ok(())
        } else {
            *self.failures.entry(email.to_string()).or_insert(0) += 1;
            // Ikkala holatda bir xil xato: email yo'q yoki parol noto'g'ri.
            Err(LoginError::InvalidCredentials)
        }
    }
}

fn main() {
    println!(
        "{:?}",
        validate_registration("ali@fleet.uz", "yaxshi-uzun-parol")
    );
    println!("{:?}", validate_registration("ali-fleet.uz", "qisqa"));
    println!("{:?}", validate_registration("ali@fleet.uz", "Password123"));
    println!(
        "{:?}",
        validate_registration("ali@fleet.uz", "парол-хавфсиз-2026")
    );

    println!("ct_eq: {} {}", ct_eq(b"abc", b"abc"), ct_eq(b"abc", b"abd"));

    let mut auth = Auth {
        users: HashMap::from([("ali@fleet.uz".to_string(), fake_hash("yaxshi-uzun-parol"))]),
        failures: HashMap::new(),
        hash_calls: 0,
    };
    println!("{:?}", auth.login("yoq@fleet.uz", "x"));
    println!("{:?}", auth.login("ali@fleet.uz", "noto'g'ri"));
    println!("{:?}", auth.login("ali@fleet.uz", "yaxshi-uzun-parol"));
    for _ in 0..3 {
        let _ = auth.login("ali@fleet.uz", "taxmin");
    }
    println!("{:?}", auth.login("ali@fleet.uz", "yaxshi-uzun-parol"));
    println!("hash hisoblash soni: {}", auth.hash_calls);
}
```

```text
[]
[FieldError { field: "email", code: "invalid" }, FieldError { field: "password", code: "too_short" }]
[FieldError { field: "password", code: "too_common" }]
[]
ct_eq: true false
Err(InvalidCredentials)
Err(InvalidCredentials)
Ok(())
Err(TooManyAttempts)
hash hisoblash soni: 6
```

Chiqishni o'qiymiz. Birinchi to'rt qator validatsiya: to'g'ri ma'lumot bo'sh ro'yxat; noto'g'ri email va qisqa parol ikki xato beradi; `Password123` kompozitsiyaga mos bo'lsa-da `too_common` bilan rad etildi; kirill harfli 18 belgili parol qabul qilindi (uzunlik `chars().count()` bilan sanaladi, bayt bilan emas). Login qismida: noma'lum email va noto'g'ri parol **bir xil** `InvalidCredentials` oldi; uchta muvaffaqiyatsiz urinishdan keyin to'g'ri parol ham `TooManyAttempts` bilan rad etildi; `hash_calls` oxirida 6: noma'lum email uchun ham hisoblash bajarilgan (soxta hash), bloklangan urinishda esa yo'q.

`ct_eq` farq topilgandan keyin ham oxirigacha aylanadi: birinchi farqda `return` qilsa, solishtirish vaqti qancha belgi mos kelganini oshkor qiladi (timing attack). Haqiqiy kodda parol hash'larini `argon2` crate'ining `verify_password` funksiyasi tekshiradi, qo'lda yozilgan solishtirish kerak emas; doimiy vaqtli solishtirish token va imzo kabi boshqa sirlar uchun kerak (ularga ham tayyor kutubxona ishlating, `ct_eq` faqat g'oyani ko'rsatadi).

## Chuqurroq: login oqimi

### Bir xil xato va soxta hash

Login'da uchta holat bor: email yo'q, email bor-u parol xato, hammasi to'g'ri. Birinchi ikkisi tashqaridan **ajratib bo'lmaydigan** bo'lishi kerak. Matn bir xil (`invalid_credentials`, ikkalasida `401`) yetarli emas: email yo'q bo'lsa hash tekshirilmasdan darhol qaytsa, javob tezroq keladi va vaqt farqi ma'lumot sizdiradi. Shuning uchun server ishga tushganda bitta soxta hash yaratadi va foydalanuvchi topilmasa, parol shunga qarshi tekshiriladi (natija baribir rad). Biz vaqtni o'lchamadik: bu himoyaning mantiqi, uning samaradorligini siz o'z muhitingizda o'lchang.

### spawn_blocking

Argon2 ataylab CPU va xotira talab qiladi. `async fn` ichida chaqirsangiz, runtime thread'i hash tugamaguncha band va shu thread'dagi boshqa task'lar kutadi (58-dars: `await` nuqtalarigina to'xtash joyi). Yechim `tokio::task::spawn_blocking`: ish alohida blocking thread'larda bajariladi, handler esa `.await` bilan natijani kutadi. Quyidagi serverda `hash_password` va `verify_password` shunday yozilgan.

### Urinishlarni cheklash

Parol taxminlashga qarshi: muvaffaqiyatsiz urinishlar hisobi (bu yerda xotirada; ko'p nusxali servisda Redis, 82-dars) va chegaradan keyin `429`. Bu usulning o'z narxi bor: hujumchi boshqa odamning emailiga ataylab xato urinishlar yuborib, uni vaqtincha bloklay oladi (lockout orqali DoS). Amalda hisob vaqt bilan tiklanadi, IP va email bo'yicha birga cheklanadi, ba'zan CAPTCHA qo'shiladi; bizning demo bularni amalga oshirmagan.

## Misol: register, login va himoyalangan marshrut

Hammasi bitta axum servisida: `POST /register` (validatsiya, hash, saqlash), `POST /login` (bir xil xato, soxta hash, cheklov, token), `GET /me` (`Authorization: Bearer` tokenini tekshiruvchi extractor, 76-dars). Foydalanuvchilar va sessiyalar xotirada (`Mutex<HashMap>`); `Mutex` hech qachon `await` orqali ushlanmaydi (77-dars). Token `getrandom::fill` bilan 32 tasodifiy baytdan olingan. Bu `getrandom` crate'i (versiya 0.4) alohida dependency: kod lokal, `argon2`, `axum` va `getrandom` bilan ishga tushirilgan va `curl` bilan tekshirilgan (Playground'da yo'q):

```rust
use argon2::{
    Argon2,
    password_hash::{PasswordHasher, PasswordVerifier, phc::PasswordHash},
};
use axum::{
    Json, Router,
    extract::{FromRequestParts, State},
    http::{StatusCode, header, request::Parts},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use serde::Deserialize;
use serde_json::json;
use std::{
    collections::HashMap,
    sync::{Arc, Mutex, OnceLock},
};

#[derive(Default)]
struct Store {
    users: HashMap<String, String>,    // email -> PHC hash
    sessions: HashMap<String, String>, // token -> email
    failures: HashMap<String, u32>,
}

type Shared = Arc<Mutex<Store>>; // std Mutex: await orqali ushlanmaydi

#[derive(Deserialize)]
struct Credentials {
    email: String,
    password: String,
}

enum AppError {
    Validation(Vec<(&'static str, &'static str)>),
    EmailTaken,
    InvalidCredentials,
    TooManyAttempts,
    Unauthorized,
    Internal,
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, body) = match self {
            AppError::Validation(f) => {
                let fields: Vec<_> = f
                    .iter()
                    .map(|(field, code)| json!({ "field": field, "code": code }))
                    .collect();
                (
                    StatusCode::UNPROCESSABLE_ENTITY,
                    json!({ "error": { "code": "validation", "fields": fields } }),
                )
            }
            AppError::EmailTaken => (
                StatusCode::CONFLICT,
                json!({ "error": { "code": "email_taken" } }),
            ),
            AppError::InvalidCredentials => (
                StatusCode::UNAUTHORIZED,
                json!({ "error": { "code": "invalid_credentials" } }),
            ),
            AppError::TooManyAttempts => (
                StatusCode::TOO_MANY_REQUESTS,
                json!({ "error": { "code": "too_many_attempts" } }),
            ),
            AppError::Unauthorized => (
                StatusCode::UNAUTHORIZED,
                json!({ "error": { "code": "unauthorized" } }),
            ),
            AppError::Internal => (
                StatusCode::INTERNAL_SERVER_ERROR,
                json!({ "error": { "code": "internal" } }),
            ),
        };
        (status, Json(body)).into_response()
    }
}

fn validate(c: &Credentials) -> Vec<(&'static str, &'static str)> {
    let mut errors = Vec::new();
    let email_ok = c.email.len() <= 254
        && c.email.matches('@').count() == 1
        && c.email.split_once('@').is_some_and(|(l, d)| {
            !l.is_empty() && d.contains('.') && !d.starts_with('.') && !d.ends_with('.')
        });
    if !email_ok {
        errors.push(("email", "invalid"));
    }
    match c.password.chars().count() {
        0..=9 => errors.push(("password", "too_short")),
        129.. => errors.push(("password", "too_long")),
        _ => {}
    }
    errors
}

// Argon2 CPU va xotirani band qiladi: async handler ichida emas, spawn_blocking'da.
async fn hash_password(password: String) -> Result<String, AppError> {
    tokio::task::spawn_blocking(move || {
        Argon2::default()
            .hash_password(password.as_bytes())
            .map(|h| h.to_string())
    })
    .await
    .map_err(|_| AppError::Internal)?
    .map_err(|_| AppError::Internal)
}

async fn verify_password(password: String, phc: String) -> bool {
    tokio::task::spawn_blocking(move || {
        PasswordHash::new(&phc)
            .map(|p| {
                Argon2::default()
                    .verify_password(password.as_bytes(), &p)
                    .is_ok()
            })
            .unwrap_or(false)
    })
    .await
    .unwrap_or(false)
}

// Foydalanuvchi topilmaganda ham shu hash bilan solishtiriladi: vaqt farqi email'ni oshkor qilmaydi.
static DUMMY_HASH: OnceLock<String> = OnceLock::new();

async fn register(
    State(st): State<Shared>,
    Json(c): Json<Credentials>,
) -> Result<(StatusCode, Json<serde_json::Value>), AppError> {
    let errors = validate(&c);
    if !errors.is_empty() {
        return Err(AppError::Validation(errors));
    }
    let hash = hash_password(c.password).await?;
    let mut store = st.lock().unwrap();
    if store.users.contains_key(&c.email) {
        return Err(AppError::EmailTaken);
    }
    store.users.insert(c.email.clone(), hash);
    Ok((StatusCode::CREATED, Json(json!({ "email": c.email }))))
}

fn new_token() -> String {
    let mut bytes = [0u8; 32];
    getrandom::fill(&mut bytes).expect("RNG ishlamadi");
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}

async fn login(
    State(st): State<Shared>,
    Json(c): Json<Credentials>,
) -> Result<Json<serde_json::Value>, AppError> {
    let stored = {
        let store = st.lock().unwrap();
        if store.failures.get(&c.email).copied().unwrap_or(0) >= 3 {
            return Err(AppError::TooManyAttempts);
        }
        store.users.get(&c.email).cloned()
    }; // qulf await'dan oldin qo'yib yuborildi
    let known = stored.is_some();
    let phc = stored.unwrap_or_else(|| DUMMY_HASH.get().unwrap().clone());
    let ok = verify_password(c.password, phc).await && known;

    let mut store = st.lock().unwrap();
    if !ok {
        *store.failures.entry(c.email).or_insert(0) += 1;
        return Err(AppError::InvalidCredentials);
    }
    store.failures.remove(&c.email);
    let token = new_token();
    store.sessions.insert(token.clone(), c.email);
    Ok(Json(json!({ "token": token })))
}

// Himoyalangan marshrut uchun extractor: `Authorization: Bearer <token>`.
struct AuthUser(String);

impl FromRequestParts<Shared> for AuthUser {
    type Rejection = AppError;

    async fn from_request_parts(parts: &mut Parts, st: &Shared) -> Result<Self, AppError> {
        let token = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .ok_or(AppError::Unauthorized)?;
        let store = st.lock().unwrap();
        store
            .sessions
            .get(token)
            .cloned()
            .map(AuthUser)
            .ok_or(AppError::Unauthorized)
    }
}

async fn me(AuthUser(email): AuthUser) -> Json<serde_json::Value> {
    Json(json!({ "email": email }))
}

async fn health() -> &'static str {
    "ok"
}

#[tokio::main]
async fn main() {
    let dummy = Argon2::default()
        .hash_password(b"soxta-parol")
        .unwrap()
        .to_string();
    DUMMY_HASH.set(dummy).unwrap();
    let app = Router::new()
        .route("/health", get(health))
        .route("/register", post(register))
        .route("/login", post(login))
        .route("/me", get(me))
        .with_state(Shared::default());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3087")
        .await
        .unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

Stsenariy (token tasodifiy, shuning uchun javobda uning o'rniga izoh qo'yilgan; keyingi so'rov haqiqiy token bilan yuborilgan):

```text
$ curl -X POST localhost:3087/register -H 'content-type: application/json' -d '{"email":"ali-fleet.uz","password":"qisqa"}'
HTTP/1.1 422 Unprocessable Entity
content-type: application/json
content-length: 117

{"error":{"code":"validation","fields":[{"code":"invalid","field":"email"},{"code":"too_short","field":"password"}]}}

$ curl -X POST localhost:3087/register -H 'content-type: application/json' -d '{"email":"ali@fleet.uz","password":"yaxshi-uzun-parol"}'
HTTP/1.1 201 Created
content-type: application/json
content-length: 24

{"email":"ali@fleet.uz"}

$ curl -X POST localhost:3087/register -H 'content-type: application/json' -d '{"email":"ali@fleet.uz","password":"yaxshi-uzun-parol"}'
HTTP/1.1 409 Conflict
content-type: application/json
content-length: 32

{"error":{"code":"email_taken"}}

$ curl -X POST localhost:3087/login -H 'content-type: application/json' -d '{"email":"ali@fleet.uz","password":"noto-g-ri-parol"}'
HTTP/1.1 401 Unauthorized
content-type: application/json
content-length: 40

{"error":{"code":"invalid_credentials"}}

$ curl -X POST localhost:3087/login -H 'content-type: application/json' -d '{"email":"yoq@fleet.uz","password":"noto-g-ri-parol"}'
HTTP/1.1 401 Unauthorized
content-type: application/json
content-length: 40

{"error":{"code":"invalid_credentials"}}

$ curl localhost:3087/me
HTTP/1.1 401 Unauthorized
content-type: application/json
content-length: 33

{"error":{"code":"unauthorized"}}

$ curl -X POST localhost:3087/login -H 'content-type: application/json' -d '{"email":"ali@fleet.uz","password":"yaxshi-uzun-parol"}'
HTTP/1.1 200 OK
content-type: application/json

{"token":"<64 ta hex belgi>"}

$ curl localhost:3087/me -H "Authorization: Bearer $TOKEN"
HTTP/1.1 200 OK
content-type: application/json
content-length: 24

{"email":"ali@fleet.uz"}

$ curl localhost:3087/me -H 'Authorization: Bearer nomalum'
HTTP/1.1 401 Unauthorized
content-type: application/json
content-length: 33

{"error":{"code":"unauthorized"}}

$ curl -X POST localhost:3087/login -H 'content-type: application/json' -d '{"email":"ali@fleet.uz","password":"yaxshi-uzun-parol"}'
HTTP/1.1 429 Too Many Requests
content-type: application/json
content-length: 38

{"error":{"code":"too_many_attempts"}}
```

Kuzatuvlar:

- Noto'g'ri email va qisqa parol **bir javobda** ikki xato berdi (`422`).
- Takror ro'yxatdan o'tish `409 email_taken` berdi. Bu oqim mavjud email'ni oshkor qiladi: OWASP ro'yxatdan o'tishda ham bir xil xabar tamoyilini eslatadi (masalan, "tasdiqlash xati yuborildi"). Biz soddalik uchun `409` ni qoldirdik va buni cheklov deb qayd qilamiz.
- Noma'lum email va noto'g'ri parol **bir xil** `401 invalid_credentials` oldi, tana ham bayt-bayt bir xil (`content-length: 40`).
- `/me` tokensiz va noto'g'ri tokenda `401`, to'g'ri tokenda `200`. Himoyalangan handler faqat `AuthUser` parametrini yozadi: autentifikatsiya imzoda ko'rinadi va unutib bo'lmaydi.
- Uch xato urinishdan keyin to'g'ri parol ham `429` oldi.

`curl` buyruqlarida parollar ochiq matnda ko'rinadi: faqat lokal sinov uchun. Haqiqiy tizimda faqat HTTPS orqali yuboriladi va hech qachon logga, URL'ga yoki xato xabariga yozilmaydi (81-dars: `#[instrument]` argumentlarini `skip_all` qiling).

## Qachon qo'llamaslik kerak

- **O'z autentifikatsiya tizimini noldan yozish.** Parol tiklash, email tasdiqlash, 2FA, sessiyalarni bekor qilish, token aylantirish, brute force himoyasi: ko'p tafsilot va ularning har biri xavfsizlik teshigi bo'lishi mumkin. Ichki yoki yirik loyihada tayyor OIDC provayderi (identity provider) yoki sinalgan kutubxona ko'pincha to'g'riroq. Bu dars mexanizmni tushunish uchun.
- **Tez hash'lar (SHA-256, MD5) yoki o'zingiz o'ylab topgan sxema.** Parol uchun faqat maxsus sekin algoritmlar (Argon2id, bcrypt, PBKDF2). "SHA-256 ni 1000 marta aylantiraman" o'ylab topilgan sxema, standart emas.
- **Parametrlarni kichraytirib tezlashtirish.** `m` va `t` ni pasaytirish login'ni tezlashtiradi, lekin hujumni ham. Yuklama muammosi bo'lsa, hash'ni alohida pool'ga ko'chiring yoki instansiyalarni ko'paytiring; OWASP minimal parametrlaridan pastga tushmang.
- **Kompozitsiya qoidalari va majburiy muddatli almashtirish.** "Katta harf + raqam + belgi" va "har 90 kunda almashtiring" foydalanuvchilarni `Parol1!`, `Parol2!` ga olib boradi. Uzunlik va bloklash ro'yxati samaraliroq.
- **Sirni qaytarma xabarda yoki logda qoldirish.** Xato matniga parol yoki hash qo'shmang; `Debug` chiqishida maxfiy maydonlarni yashiring (82-dars: `Secret`).
- **Faqat mijoz tomonida validatsiya.** Brauzer tekshiruvi qulaylik uchun; xavfsizlik tekshiruvi serverda.
- **Parol uzunligini cheksiz qoldirish.** Juda uzun parol (megabaytlab) hash'ni haddan tashqari qimmat qiladi. Maksimal (bizda 128 belgi) va so'rov tanasi limiti (76-dars) buni to'xtatadi.
- **Tokenni URL yoki logda ko'rsatish.** Token sir. `Authorization` header'ida yuboring, va uni loglardan olib tashlang.

## Boshqa tillar bilan: Node.js va Go

Node.js'da parol hash uchun `bcrypt` yoki `argon2` paketlari keng tarqalgan; ularning asinxron API'si hash'ni libuv thread pool'ida ishlatadi, shuning uchun event loop bloklanmaydi. Rust'da bu intizom sizda: `spawn_blocking` ni unutish async runtime'ni bloklaydi. Validatsiya uchun Zod yoki `express-validator`; Rust'da `serde` bilan shakl, qiymat qoidalari esa qo'lda yoki tayyor kutubxonada (bu darsda tekshirilmagan). Rate limit Express'da `express-rate-limit`, tower'da esa o'xshash layer'lar bor (78-dars, bu darsda tekshirilmagan).

Go'da `golang.org/x/crypto/argon2` past darajali (`argon2.IDKey`): tuzni, parametrlarni va satr formatini o'zingiz boshqarasiz, ko'pincha PHC satriga o'zingiz yig'asiz yoki qo'shimcha paket olasiz. Rust'dagi `argon2` crate'i PHC satrni va tekshirishni tayyor beradi. Go'da goroutine'lar bloklashga chidamliroq, shuning uchun `spawn_blocking` kabi alohida qadam kerak emas. `crypto/subtle.ConstantTimeCompare` doimiy vaqtli solishtirish uchun standart kutubxonada bor. Ikkala tilda ham asosiy tamoyillar bir xil: sekin hash, tuz, bir xil xato, cheklov.

## Xulosa

- Parolni **Argon2id** bilan hash qiling (OWASP minimal: `m=19456`, `t=2`, `p=1`, `Argon2::default()` shuni beradi); tuz avtomatik, natija PHC satr, `verify_password` hash ichidagi parametrlarni ishlatadi.
- Argon2 CPU va xotirani band qiladi: async handler ichida `tokio::task::spawn_blocking` bilan chaqiring.
- Kirish validatsiyasi: xatolarni yig'ib, maydon va kod bilan `422` qaytaring. Parol siyosati: minimal uzunlik, maksimal kamida 64, hamma Unicode, kompozitsiya qoidalari yo'q, keng tarqalgan parollarni rad etish, uzunlikni belgilarda sanash.
- Login'da email yo'q va parol xato holatlari bir xil javob (`401 invalid_credentials`) va bir xil ish (soxta hash) bilan ajratib bo'lmaydigan bo'lsin; urinishlar sonini cheklang (lockout'ning DoS xavfini hisobga oling).
- Sessiya tokeni OS tasodifiy generatoridan olingan uzun qiymat bo'lsin; himoyalangan marshrutlarda autentifikatsiya extractor (`AuthUser`) bilan imzoda ko'rinsin.
- Parol, hash va token logga, xato xabariga va URL'ga tushmasin. Haqiqiy tizimda tayyor, audit qilingan autentifikatsiya yechimlarini afzal ko'ring.
