---
n: 83
slug: backend-testlash
title: "Backend'ni testlash: handler testlari, test baza va fake'lar"
summary: "axum handler'larini tarmoqsiz oneshot bilan testlash, trait orqali fake repository, #[sqlx::test] bilan har test uchun alohida baza, umumiy bazaning flaky testlari va async fn in trait bilan Send tuzog'i."
duration: 55
sources:
  - id: axum
    note: "Testing namunasi (Router ustida tower::ServiceExt::oneshot), axum::body::to_bytes va Router::clone"
  - id: sqlx-docs
    note: "#[sqlx::test] hujjati: har test uchun yangi baza, avtomatik migratsiyalar, fixtures, muvaffaqiyatli testlarda tozalash va yiqilganda bazani saqlash"
  - id: rust-book
    note: "Testlar bobi (#[test], assert_eq!, #[cfg(test)] modul, cargo test va --test-threads)"
quiz:
  - q: "axum handler testida nega `TcpListener` ochib, `reqwest` bilan so'rov yuborish shart emas?"
    options:
      - "Chunki handler'lar testda sinxron chaqiriladi va HTTP so'rov kerak emas"
      - "Chunki `#[tokio::test]` axum uchun yashirin port ochib, `Router`ni o'zi o'sha yerga ulaydi"
      - "Chunki `reqwest` test runtime'ida ishlamaydi, axum esa o'zining ichki mijozini beradi"
      - "Chunki `Router` o'zi `tower::Service`: `oneshot` so'rovni to'g'ridan-to'g'ri beradi"
    answer: 3
    explain: "`Router` `Service<Request>`ni amalga oshiradi (78-dars). `ServiceExt::oneshot` uni bir marta chaqiradi. Bu tez, portlar to'qnashmaydi va test parallel ishlaydi. TCP orqali to'liq test faqat transport qatlamini (TLS, keep-alive) tekshirmoqchi bo'lsangiz kerak."
  - q: "Trait'da `async fn count(&self) -> ...` yozilgan, generik handler `State<Arc<R>>` bilan `get(count::<R>)` ga berildi va `Handler<_, _>` bajarilmagani haqidagi xato chiqdi. Sabab va tuzatish?"
    options:
      - "Future `Send` ekani noma'lum: trait'da `impl Future<..> + Send` deb e'lon qilish"
      - "`async fn` trait'da hali barqaror emas: `Box<dyn Future>` qaytarish shart"
      - "`State<Arc<R>>` generik tipli bo'la olmaydi: handler'ni aniq repo tipiga bog'lab yozish kerak"
      - "`R` `Clone` emas: trait'ga `Clone` supertrait qo'shilsa, `State<Arc<R>>` handler bo'ladi"
    answer: 0
    explain: "Generik kontekstda kompilyator `R::count()` future'i `Send` ekanini bilmaydi, axum esa `Send` future talab qiladi. Trait'da `fn count(&self) -> impl Future<Output = ...> + Send;` deb yozilsa, muammo hal bo'ladi (implementatsiyada `async fn` qoladi). `debug_handler` xabarni aniqroq qiladi, lekin muammoni tuzatmaydi."
  - q: "`#[sqlx::test(migrations = \"migrations/r080\")] async fn t(pool: PgPool)` har ishga tushganda nima bo'ladi?"
    options:
      - "Mavjud development bazasiga ulanadi va test tugagach jadvallarni tozalab qo'yadi"
      - "Barcha testlar bitta umumiy test bazasini oladi, har biri alohida tranzaksiyada"
      - "Yangi vaqtinchalik baza yaratilib, migratsiyalar qo'llanadi va `PgPool` beriladi"
      - "Xotirada vaqtinchalik SQLite ochilib, migratsiyalar unga qo'llanadi va pool beriladi"
    answer: 2
    explain: "Hujjat: har annotatsiyalangan funksiya uchun yangi test bazasi yaratiladi, testlar bir-biridan izolyatsiyalangan; test muvaffaqiyatli tugasa baza o'chiriladi. `DATABASE_URL` baza yaratish va o'chirish huquqli foydalanuvchini ko'rsatishi kerak."
  - q: "`#[sqlx::test]` testi `panic` bilan yiqildi. Test bazasi nima bo'ladi va nega?"
    options:
      - "Darhol o'chiriladi: panic paytida pool `Drop` bo'lib, bazani ham birga tozalaydi"
      - "Debug uchun joyida qoladi, keyingi ishga tushishda esa eski test bazalari tozalanadi"
      - "Bazadagi o'zgarishlar rollback qilinadi, bo'sh baza esa keyingi testga qayta beriladi"
      - "Faqat `--nocapture` bilan ishga tushirilgan bo'lsa saqlanadi, aks holda o'chiriladi"
    answer: 1
    explain: "Hujjat: muvaffaqiyatli testlarda baza avtomatik tozalanadi, yiqilganlarda esa debug qulayligi uchun joyida qoladi (panic har doim yiqilish hisoblanadi, `#[should_panic]` ham). Disk to'lmasligi uchun eski test bazalari keyingi ishga tushishda o'chiriladi."
  - q: "`let app = app(repo); post(app.clone(), ..).await; post(app, ..).await;` kodida nega `clone()` kerak?"
    options:
      - "`oneshot` `self`ni iste'mol qiladi, ikkinchi so'rovga `Router` nusxasi kerak"
      - "`oneshot` `&mut self` oladi va birinchi future tugaguncha qarzni qo'yib yubormaydi"
      - "Har so'rov `State`ni o'zgartiradi, `clone()` esa toza holatli yangi `Router` beradi"
      - "`Router` `Send` emas, shuning uchun har `.await` oldidan nusxa olish shart"
    answer: 0
    explain: "`ServiceExt::oneshot(self, req)` xizmatni iste'mol qiladi. `Router` arzon `Clone`, holat esa `Arc` ichida va nusxalar uni ulashadi: shuning uchun birinchi so'rovdagi o'zgarish (qurilma band bo'ldi) ikkinchisida ko'rinadi va `409` chiqadi."
  - q: "Jamoa umumiy `dev` bazasiga ulanadigan ikkita `#[tokio::test]` yozdi, ikkalasi bir xil unique davr raqamini qo'shadi. Nima bo'ladi va yechim qaysi?"
    options:
      - "Ikkalasi o'tadi: testlar fayldagi tartib bilan bitta-bittalab bajarilgani uchun to'qnashmaydi"
      - "Ikkalasi o'tadi: `#[tokio::test]` har test tugagach bazadagi o'zgarishlarni rollback qiladi"
      - "Testlar unique buzilishi bilan bir-biriga bog'lanib qoladi: har testga alohida baza kerak"
      - "Faqat `--test-threads=1` yetarli: ketma-ket ishlasa, ikkala test har safar muvaffaqiyatli o'tadi"
    answer: 2
    explain: "Demoda aynan shu bo'ldi: `b_second_test` `23505` bilan yiqildi, ikkinchi ishga tushirishda `a_first_test` ham yiqildi, chunki qator bazada qolgan edi. Umumiy holat testlarni tartibga va oldingi ishga tushirishlarga bog'laydi (flaky). Yechim: har test uchun alohida baza (`#[sqlx::test]`) yoki har test o'z ma'lumotini yaratib/tozalab, unikal qiymatlar ishlatishi."
task:
  title: "Fake repository bilan service testlari"
  prompt: |
    Starter'dagi `release` funksiyasi qurilmani bo'shatadi: yo'q raqam uchun `NotFound`, band bo'lmagan qurilma uchun `NotBusy`, repository xatosida `Repo(...)` qaytaradi va faqat band qurilma uchun yozuv (`mark_idle`) qiladi. Hozir bitta test bor (`busy_device_is_released`).

    `tests` moduliga uchta test qo'shing: (1) yo'q raqam: natija `NotFound` va `calls()` faqat `find(YOQ)` ni ko'rsatadi, yozuv yo'q; (2) band bo'lmagan qurilma: natija `NotBusy` va yozuv yo'q; (3) `fail` yoqilganda xato `Repo(Unavailable)` bo'lib o'tadi. `release`, `FakeRepo` va `main` ni o'zgartirmang.

    Cargo.toml: `tokio = { version = "1", features = ["full"] }`. Tekshirish: `cargo test`.
  lang: rust
  starter: |
    use std::collections::HashMap;
    use std::sync::Mutex;

    #[derive(Debug, Clone, PartialEq)]
    struct Device {
        id: i64,
        plate: String,
        busy: bool,
    }

    #[derive(Debug, PartialEq)]
    enum RepoError {
        Unavailable,
    }

    trait DeviceRepo {
        async fn find_by_plate(&self, plate: &str) -> Result<Option<Device>, RepoError>;
        async fn mark_idle(&self, id: i64) -> Result<(), RepoError>;
    }

    #[derive(Debug, PartialEq)]
    enum ReleaseError {
        NotFound,
        NotBusy,
        Repo(RepoError),
    }

    impl From<RepoError> for ReleaseError {
        fn from(e: RepoError) -> Self {
            ReleaseError::Repo(e)
        }
    }

    // Qurilmani bo'shatadi: faqat band bo'lsa. Aks holda yozuv qilinmaydi.
    async fn release<R: DeviceRepo>(repo: &R, plate: &str) -> Result<(), ReleaseError> {
        let device = repo
            .find_by_plate(plate)
            .await?
            .ok_or(ReleaseError::NotFound)?;
        if !device.busy {
            return Err(ReleaseError::NotBusy);
        }
        repo.mark_idle(device.id).await?;
        Ok(())
    }

    #[derive(Default)]
    struct FakeRepo {
        devices: Mutex<HashMap<i64, Device>>,
        fail: Mutex<bool>,
        calls: Mutex<Vec<String>>,
    }

    impl FakeRepo {
        fn with(devices: Vec<Device>) -> FakeRepo {
            FakeRepo {
                devices: Mutex::new(devices.into_iter().map(|d| (d.id, d)).collect()),
                ..FakeRepo::default()
            }
        }

        fn calls(&self) -> Vec<String> {
            self.calls.lock().unwrap().clone()
        }
    }

    impl DeviceRepo for FakeRepo {
        async fn find_by_plate(&self, plate: &str) -> Result<Option<Device>, RepoError> {
            self.calls.lock().unwrap().push(format!("find({plate})"));
            if *self.fail.lock().unwrap() {
                return Err(RepoError::Unavailable);
            }
            let map = self.devices.lock().unwrap();
            Ok(map.values().find(|d| d.plate == plate).cloned())
        }

        async fn mark_idle(&self, id: i64) -> Result<(), RepoError> {
            self.calls.lock().unwrap().push(format!("mark_idle({id})"));
            if let Some(d) = self.devices.lock().unwrap().get_mut(&id) {
                d.busy = false;
            }
            Ok(())
        }
    }

    fn dev(id: i64, plate: &str, busy: bool) -> Device {
        Device {
            id,
            plate: plate.to_string(),
            busy,
        }
    }

    #[tokio::main]
    async fn main() {
        let repo = FakeRepo::with(vec![dev(1, "01A123BC", true), dev(2, "01B777AA", false)]);
        println!("1: {:?}", release(&repo, "01A123BC").await);
        println!("2: {:?}", release(&repo, "01B777AA").await);
        println!("3: {:?}", release(&repo, "YOQ").await);
        println!("chaqiruvlar: {:?}", repo.calls());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[tokio::test]
        async fn busy_device_is_released() {
            let repo = FakeRepo::with(vec![dev(1, "01A123BC", true)]);
            assert_eq!(release(&repo, "01A123BC").await, Ok(()));
            assert_eq!(repo.calls(), vec!["find(01A123BC)", "mark_idle(1)"]);
        }

        // TODO: NotFound (yozuvsiz), NotBusy (yozuvsiz) va repo xatosi uchun testlar qo'shing.
    }
  solution: |
    use std::collections::HashMap;
    use std::sync::Mutex;

    #[derive(Debug, Clone, PartialEq)]
    struct Device {
        id: i64,
        plate: String,
        busy: bool,
    }

    #[derive(Debug, PartialEq)]
    enum RepoError {
        Unavailable,
    }

    trait DeviceRepo {
        async fn find_by_plate(&self, plate: &str) -> Result<Option<Device>, RepoError>;
        async fn mark_idle(&self, id: i64) -> Result<(), RepoError>;
    }

    #[derive(Debug, PartialEq)]
    enum ReleaseError {
        NotFound,
        NotBusy,
        Repo(RepoError),
    }

    impl From<RepoError> for ReleaseError {
        fn from(e: RepoError) -> Self {
            ReleaseError::Repo(e)
        }
    }

    // Qurilmani bo'shatadi: faqat band bo'lsa. Aks holda yozuv qilinmaydi.
    async fn release<R: DeviceRepo>(repo: &R, plate: &str) -> Result<(), ReleaseError> {
        let device = repo
            .find_by_plate(plate)
            .await?
            .ok_or(ReleaseError::NotFound)?;
        if !device.busy {
            return Err(ReleaseError::NotBusy);
        }
        repo.mark_idle(device.id).await?;
        Ok(())
    }

    #[derive(Default)]
    struct FakeRepo {
        devices: Mutex<HashMap<i64, Device>>,
        fail: Mutex<bool>,
        calls: Mutex<Vec<String>>,
    }

    impl FakeRepo {
        fn with(devices: Vec<Device>) -> FakeRepo {
            FakeRepo {
                devices: Mutex::new(devices.into_iter().map(|d| (d.id, d)).collect()),
                ..FakeRepo::default()
            }
        }

        fn calls(&self) -> Vec<String> {
            self.calls.lock().unwrap().clone()
        }
    }

    impl DeviceRepo for FakeRepo {
        async fn find_by_plate(&self, plate: &str) -> Result<Option<Device>, RepoError> {
            self.calls.lock().unwrap().push(format!("find({plate})"));
            if *self.fail.lock().unwrap() {
                return Err(RepoError::Unavailable);
            }
            let map = self.devices.lock().unwrap();
            Ok(map.values().find(|d| d.plate == plate).cloned())
        }

        async fn mark_idle(&self, id: i64) -> Result<(), RepoError> {
            self.calls.lock().unwrap().push(format!("mark_idle({id})"));
            if let Some(d) = self.devices.lock().unwrap().get_mut(&id) {
                d.busy = false;
            }
            Ok(())
        }
    }

    fn dev(id: i64, plate: &str, busy: bool) -> Device {
        Device {
            id,
            plate: plate.to_string(),
            busy,
        }
    }

    #[tokio::main]
    async fn main() {
        let repo = FakeRepo::with(vec![dev(1, "01A123BC", true), dev(2, "01B777AA", false)]);
        println!("1: {:?}", release(&repo, "01A123BC").await);
        println!("2: {:?}", release(&repo, "01B777AA").await);
        println!("3: {:?}", release(&repo, "YOQ").await);
        println!("chaqiruvlar: {:?}", repo.calls());
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[tokio::test]
        async fn busy_device_is_released() {
            let repo = FakeRepo::with(vec![dev(1, "01A123BC", true)]);
            assert_eq!(release(&repo, "01A123BC").await, Ok(()));
            assert_eq!(repo.calls(), vec!["find(01A123BC)", "mark_idle(1)"]);
        }

        #[tokio::test]
        async fn unknown_plate_is_not_found_and_nothing_is_written() {
            let repo = FakeRepo::default();
            assert_eq!(release(&repo, "YOQ").await, Err(ReleaseError::NotFound));
            assert_eq!(repo.calls(), vec!["find(YOQ)"]);
        }

        #[tokio::test]
        async fn idle_device_is_not_busy_and_nothing_is_written() {
            let repo = FakeRepo::with(vec![dev(1, "01A123BC", false)]);
            assert_eq!(release(&repo, "01A123BC").await, Err(ReleaseError::NotBusy));
            assert_eq!(repo.calls(), vec!["find(01A123BC)"]);
        }

        #[tokio::test]
        async fn repo_failure_is_propagated() {
            let repo = FakeRepo::with(vec![dev(1, "01A123BC", true)]);
            *repo.fail.lock().unwrap() = true;
            assert_eq!(
                release(&repo, "01A123BC").await,
                Err(ReleaseError::Repo(RepoError::Unavailable))
            );
        }
    }
  solutionNotes: |
    - `FakeRepo.calls()` chaqiruvlar jurnalini beradi: "yozuv qilinmadi" degan qoida `assert_eq!(repo.calls(), vec!["find(YOQ)"])` bilan tekshiriladi. Natijaning o'ziga qo'shimcha tekshiruv.
    - Xatoni kiritish uchun `*repo.fail.lock().unwrap() = true;`. Haqiqiy bazada bunday yo'l qiyin, shuning uchun xato yo'llari fake'da sinaladi.
    - Testlar mustaqil: har biri o'z `FakeRepo`sini yaratadi, umumiy holat yo'q va tartibga bog'liq emas.
    - `--test-threads=1` faqat chiqish tartibini barqaror qilish uchun ishlatildi; testlar parallel ham o'tadi.
    - Fake bilan tekshirilgan qoidalar haqiqiy bazada ham ishlashini ta'minlash uchun xuddi shu stsenariylardan bir nechtasini `#[sqlx::test]` bilan takrorlang (bu darsdagi `pg_*` testlar).
  checklist:
    - "`NotFound` testi natijani va yozuv yo'qligini (`calls()`) tekshiradi"
    - "`NotBusy` testi natijani va yozuv yo'qligini tekshiradi"
    - "Repo xatosi `Repo(Unavailable)` sifatida tekshiriladi"
    - "Har test o'z `FakeRepo`sini yaratadi"
    - "`release`, `FakeRepo` va `main` o'zgarmagan"
---

## Muammo

Backend kodini testlash uchun uch narsa kerak bo'ladi va uchalasi ham qiyin. Birinchi: handler'ni chaqirish. Agar buning uchun haqiqiy server ishga tushirib, port band qilib, so'rov yuborishga to'g'ri kelsa, test sekin va portlarga bog'liq bo'ladi. Ikkinchi: baza. Umumiy `dev` bazaga yozadigan testlar bir-biriga va oldingi ishga tushirishlarga bog'lanib qoladi: bugun o'tadi, ertaga yiqiladi, CI'da boshqacha. Uchinchi: xato yo'llari. "Baza uzildi" yoki "tashqi servis `503` berdi" holatlarini haqiqiy bazada hosil qilish qiyin, lekin aynan shu yo'llar production'da yiqiladi.

Node.js'da bu `supertest`, `jest.mock` va test konteynerlari (testcontainers) bilan hal qilinadi; Go'da `httptest.NewRecorder`, interfeys fake'lari va alohida test bazalari bilan. Rust'da hal qilish yo'li uchta qismdan iborat va birinchi ikkitasi tilning tip tizimidan keladi: (1) `Router` o'zi `tower::Service`, shuning uchun handler'larni tarmoqsiz chaqirish mumkin; (2) repository trait bilan berilsa, mantiq fake bilan tez va xato kiritib sinaladi; (3) `#[sqlx::test]` har test uchun yangi baza yaratadi. Bu dars (avtopark servisida "qurilmani band qilish" misolida) uchalasini va ularning tuzoqlarini ko'rsatadi.

## Asosiy g'oya

### Test darajalari

Backend testlarini uch darajaga bo'lish qulay:

1. **Mantiq testlari fake bilan.** Biznes funksiya repository'ni trait orqali oladi. Testda xotiradagi fake beriladi: tez (mikrosekundlar), baza kerak emas, xatoni istalgan joyda kiritish mumkin.
2. **Handler testlari** (`oneshot`). Butun `Router` (routing, extractor, xatolarni javobga aylantirish, middleware) tarmoqsiz, so'rov obyekti bilan chaqiriladi. Ichkarida fake yoki haqiqiy repository bo'lishi mumkin.
3. **Integratsiya testlari bazada.** SQL semantikasi (unique, shartli `UPDATE`, tranzaksiya, poyga) faqat haqiqiy bazada sinaladi. Har test o'z bazasida ishlaydi.

Daraja qancha past bo'lsa, test shuncha tez va ko'p; yuqorisi sekinroq va kamroq, lekin fake yashira olmaydigan narsani ushlaydi.

### Mexanizm: trait, fake va testlar

Mantiq darajasini Playground'da ko'rsatamiz: `DeviceRepo` trait'i, `reserve` funksiyasi (find, keyin shartli band qilish), chaqiruvlarni yozib boradigan va xato kiritiladigan `FakeRepo`. Trait'dagi `async fn` Rust 1.75 dan beri barqaror. `main` stsenariylarni chop etadi, `#[cfg(test)]` modulida esa xuddi shu holatlar testlar sifatida yozilgan (Playground'da "Test" tugmasi, lokal `cargo test`):

```rust run
use std::collections::HashMap;
use std::sync::Mutex;

#[derive(Debug, Clone, PartialEq)]
struct Device {
    id: i64,
    plate: String,
    busy: bool,
}

#[derive(Debug, PartialEq)]
enum RepoError {
    Unavailable,
}

// Haqiqiy kodda bu trait'ni PostgreSQL (PgRepo) va test uchun fake amalga oshiradi.
trait DeviceRepo {
    async fn find_by_plate(&self, plate: &str) -> Result<Option<Device>, RepoError>;
    // Shartli yangilash: faqat bo'sh bo'lsa band qiladi (79-80-darslardagi UPDATE ... WHERE).
    async fn mark_busy(&self, id: i64) -> Result<bool, RepoError>;
}

#[derive(Debug, PartialEq)]
enum ReserveError {
    NotFound,
    Taken,
    Repo(RepoError),
}

impl From<RepoError> for ReserveError {
    fn from(e: RepoError) -> Self {
        ReserveError::Repo(e)
    }
}

// Biznes mantiq repository'ga trait orqali bog'liq: bazani bilmaydi.
async fn reserve<R: DeviceRepo>(repo: &R, plate: &str) -> Result<Device, ReserveError> {
    let mut device = repo
        .find_by_plate(plate)
        .await?
        .ok_or(ReserveError::NotFound)?;
    if !repo.mark_busy(device.id).await? {
        return Err(ReserveError::Taken);
    }
    device.busy = true;
    Ok(device)
}

// Fake: xotirada, chaqiruvlarni yozib boradi, xatoni "kiritish" mumkin.
#[derive(Default)]
struct FakeRepo {
    devices: Mutex<HashMap<i64, Device>>,
    fail: Mutex<bool>,
    calls: Mutex<Vec<String>>,
}

impl FakeRepo {
    fn with(devices: Vec<Device>) -> FakeRepo {
        FakeRepo {
            devices: Mutex::new(devices.into_iter().map(|d| (d.id, d)).collect()),
            ..FakeRepo::default()
        }
    }

    fn calls(&self) -> Vec<String> {
        self.calls.lock().unwrap().clone()
    }
}

impl DeviceRepo for FakeRepo {
    async fn find_by_plate(&self, plate: &str) -> Result<Option<Device>, RepoError> {
        self.calls.lock().unwrap().push(format!("find({plate})"));
        if *self.fail.lock().unwrap() {
            return Err(RepoError::Unavailable);
        }
        let map = self.devices.lock().unwrap();
        Ok(map.values().find(|d| d.plate == plate).cloned())
    }

    async fn mark_busy(&self, id: i64) -> Result<bool, RepoError> {
        self.calls.lock().unwrap().push(format!("mark_busy({id})"));
        let mut map = self.devices.lock().unwrap();
        match map.get_mut(&id) {
            Some(d) if !d.busy => {
                d.busy = true;
                Ok(true)
            }
            _ => Ok(false),
        }
    }
}

fn dev(id: i64, plate: &str, busy: bool) -> Device {
    Device {
        id,
        plate: plate.to_string(),
        busy,
    }
}

#[tokio::main]
async fn main() {
    let repo = FakeRepo::with(vec![dev(1, "01A123BC", false)]);
    println!("1: {:?}", reserve(&repo, "01A123BC").await);
    println!("2: {:?}", reserve(&repo, "01A123BC").await);
    println!("3: {:?}", reserve(&repo, "YOQ").await);
    *repo.fail.lock().unwrap() = true;
    println!("4: {:?}", reserve(&repo, "01A123BC").await);
    println!("chaqiruvlar: {:?}", repo.calls());
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn idle_device_is_reserved() {
        let repo = FakeRepo::with(vec![dev(1, "01A123BC", false)]);
        let d = reserve(&repo, "01A123BC").await.unwrap();
        assert!(d.busy);
    }

    #[tokio::test]
    async fn busy_device_is_taken() {
        let repo = FakeRepo::with(vec![dev(1, "01A123BC", true)]);
        assert_eq!(reserve(&repo, "01A123BC").await, Err(ReserveError::Taken));
    }

    #[tokio::test]
    async fn unknown_plate_is_not_found_and_nothing_is_written() {
        let repo = FakeRepo::default();
        assert_eq!(reserve(&repo, "YOQ").await, Err(ReserveError::NotFound));
        assert_eq!(repo.calls(), vec!["find(YOQ)"]);
    }

    #[tokio::test]
    async fn repo_failure_is_propagated() {
        let repo = FakeRepo::with(vec![dev(1, "01A123BC", false)]);
        *repo.fail.lock().unwrap() = true;
        assert_eq!(
            reserve(&repo, "01A123BC").await,
            Err(ReserveError::Repo(RepoError::Unavailable))
        );
    }
}
```

```text
1: Ok(Device { id: 1, plate: "01A123BC", busy: true })
2: Err(Taken)
3: Err(NotFound)
4: Err(Repo(Unavailable))
chaqiruvlar: ["find(01A123BC)", "mark_busy(1)", "find(01A123BC)", "mark_busy(1)", "find(YOQ)", "find(01A123BC)"]
```

Chiqish to'rt holatni ko'rsatadi: muvaffaqiyat, ikkinchi urinishda `Taken`, yo'q raqamda `NotFound` va repository xatosida `Repo(Unavailable)`. Oxirgi qator chaqiruvlar jurnali: yo'q raqamda faqat `find(YOQ)` bor, ya'ni hech narsa yozilmagan. Shu jurnal testda ham tekshiriladi. Lokal `cargo test` (`--test-threads=1` bilan, chiqish tartibi barqaror bo'lishi uchun):

```text

running 4 tests
test tests::busy_device_is_taken ... ok
test tests::idle_device_is_reserved ... ok
test tests::repo_failure_is_propagated ... ok
test tests::unknown_plate_is_not_found_and_nothing_is_written ... ok

test result: ok. 4 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out
```

Fake'ning kuchi `fail` bayrog'ida: bitta qator bilan "baza uzildi" holatini hosil qildik va xato to'g'ri uzatilishini tekshirdik. Haqiqiy bazada buni qilish uchun ulanishni uzish kerak bo'lardi.

## Chuqurroq: handler va baza

### Send tuzog'i: trait'dagi async fn

Mantiq darajasidagi trait'ni axum handler ichida generik ishlatmoqchi bo'lsak, birinchi tuzoq chiqadi. Quyidagi kod kompilyatsiya bo'lmaydi: trait'da oddiy `async fn`, handler esa generik `R: DeviceRepo` bilan `get(count::<R>)` ga berilgan:

```rust
use axum::{Json, Router, extract::State, routing::get};
use std::sync::Arc;

trait DeviceRepo: Send + Sync + 'static {
    async fn count(&self) -> Result<i64, String>;
}

struct Fake;

impl DeviceRepo for Fake {
    async fn count(&self) -> Result<i64, String> {
        Ok(3)
    }
}

async fn count<R: DeviceRepo>(State(repo): State<Arc<R>>) -> Json<i64> {
    Json(repo.count().await.unwrap())
}

fn app<R: DeviceRepo>(repo: Arc<R>) -> Router {
    Router::new()
        .route("/count", get(count::<R>))
        .with_state(repo)
}

fn main() {
    let _ = app(Arc::new(Fake));
}
```

```text
error[E0277]: the trait bound `fn(State<Arc<R>>) -> impl Future<Output = Json<i64>> {count::<R>}: Handler<_, _>` is not satisfied
   --> src/bin/r083_e.rs:22:30
    |
 22 |         .route("/count", get(count::<R>))
    |                          --- ^^^^^^^^^^ the trait `Handler<_, _>` is not implemented for fn item `fn(State<Arc<R>>) -> impl Future<Output = Json<i64>> {count::<R>}`
    |                          |
    |                          required by a bound introduced by this call
    |
    = note: Consider using `#[axum::debug_handler]` to improve the error message
note: required by a bound in `axum::routing::get`
   --> axum-0.8.9/src/routing/method_routing.rs:167:16
    |
167 |             H: Handler<T, S>,
    |                ^^^^^^^^^^^^^ required by this bound in `get`
...
441 | top_level_handler_fn!(get, GET);
    | ------------------------------- in this macro invocation
    = note: this error originates in the macro `top_level_handler_fn` (in Nightly builds, run with -Z macro-backtrace for more info)

For more information about this error, try `rustc --explain E0277`.
error: could not compile `rustcheck` (bin "r083_e") due to 1 previous error
```

Xabar noaniq ("`Handler<_, _>` bajarilmagan"), lekin sabab oddiy: trait'dagi `async fn` qaytaradigan future'ning `Send` ekani generik kontekstda noma'lum, axum esa handler future'i `Send` bo'lishini talab qiladi (tokio uni boshqa thread'ga ko'chirishi mumkin, 50-dars). Yechim: trait'da imzoni qo'lda yozib, `Send` va'dasini berish:

```text
fn find_by_plate(&self, plate: &str)
    -> impl Future<Output = Result<Option<Device>, RepoError>> + Send;
```

Implementatsiyalarda esa `async fn` yozish davom etadi, kompilyator ularning future'i `Send` ekanini tekshiradi. Bu o'zgarish quyidagi to'liq misolda ishlatilgan. `#[axum::debug_handler]` xabarni aniqroq qiladi (76-dars), lekin muammoni tuzatmaydi.

### oneshot: Router'ni tarmoqsiz chaqirish

`Router` `tower::Service<Request>`ni amalga oshiradi (78-dars). `tower::ServiceExt::oneshot(request)` uni bir marta chaqiradi va `Response` qaytaradi: port, `TcpListener` va fon task kerak emas. So'rovni `Request::builder()` yasaydi, javob tanasini `axum::body::to_bytes(body, limit)` o'qiydi (limit ham majburiy, 76-darsdagi 2 MB haqidagi fikr bilan bir xil). `oneshot` xizmatni **iste'mol qiladi**, shuning uchun bir ilovaga ikkinchi so'rov uchun `app.clone()` kerak: `Router` arzon nusxalanadi va `State` (`Arc`) umumiy qoladi, birinchi so'rovdagi o'zgarish ikkinchisida ko'rinadi.

### #[sqlx::test]: har test uchun baza

`#[sqlx::test]` oddiy `#[tokio::test]` o'rniga yoziladi va funksiya `PgPool` qabul qilsa, sqlx **har test uchun yangi baza yaratadi**, unga migratsiyalarni qo'llaydi (`migrations = "yo'l"` yoki standart `migrations` papkasi) va shu bazaga ulangan pool beradi. Tuzilmaning xususiyatlari hujjatdan:

- `DATABASE_URL` baza yaratish va o'chirish huquqli foydalanuvchini ko'rsatishi kerak (bizda lokal superuser).
- Muvaffaqiyatli test tugagach baza o'chiriladi. **Yiqilgan** testning bazasi debug uchun joyida qoladi, keyingi ishga tushishda eski test bazalari tozalanadi.
- Barcha testlar server ulanish limitini bo'lishadi; ko'p parallel testda `PoolTimedOut` chiqsa, `--test-threads` ni kamaytiring yoki test pool'ini kichraytiring.
- `fixtures` bilan testga boshlang'ich SQL ma'lumotlarini ulash mumkin (bu darsda sinalmagan).

Aksincha, umumiy bazaga yozadigan oddiy testlarni ko'ramiz: ikkita `#[tokio::test]` bir xil davlat raqamini `r080` bazasiga qo'shadi:

```rust
fn main() {}

#[cfg(test)]
mod tests {
    use sqlx::PgPool;

    async fn insert(plate: &str) {
        let url = std::env::var("DATABASE_URL").unwrap();
        let pool = PgPool::connect(&url).await.unwrap();
        sqlx::query("INSERT INTO devices (plate) VALUES ($1)")
            .bind(plate)
            .execute(&pool)
            .await
            .unwrap();
    }

    #[tokio::test]
    async fn a_first_test_inserts_plate() {
        insert("TEST001").await;
    }

    #[tokio::test]
    async fn b_second_test_inserts_same_plate() {
        insert("TEST001").await;
    }
}
```

```text

running 2 tests
test tests::a_first_test_inserts_plate ... ok
test tests::b_second_test_inserts_same_plate ... FAILED

failures:

---- tests::b_second_test_inserts_same_plate stdout ----

thread 'tests::b_second_test_inserts_same_plate' panicked at src/bin/r083_shared.rs:14:14:
called `Result::unwrap()` on an `Err` value: Database(PgDatabaseError { severity: Error, code: "23505", message: "duplicate key value violates unique constraint \"devices_plate_key\"", detail: Some("Key (plate)=(TEST001) already exists."), hint: None, position: None, where: None, schema: Some("public"), table: Some("devices"), column: None, data_type: None, constraint: Some("devices_plate_key"), file: Some("nbtinsert.c"), line: Some(666), routine: Some("_bt_check_unique") })
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace


failures:
    tests::b_second_test_inserts_same_plate

test result: FAILED. 1 passed; 1 failed; 0 ignored; 0 measured; 0 filtered out;

error: test failed, to rerun pass `--bin r083_shared`
```

Birinchi test o'tdi, ikkinchisi unique buzilishi (`23505`) bilan yiqildi. Yomoni: qator bazada qoldi, shuning uchun testlarni qayta ishga tushirganda **ikkalasi** ham yiqildi (lokal sinovda shunday bo'ldi, qatorni qo'lda o'chirib tuzatdik). Testlar tartibga va oldingi ishga tushirishlarga bog'lanib qoldi: flaky testning klassik ko'rinishi. `#[sqlx::test]` bu muammoni izolyatsiya bilan hal qiladi.

## Misol: avtopark servisi uchun to'liq test to'plami

Quyidagi bitta fayl: `DeviceRepo` trait'i (`+ Send` bilan), haqiqiy `PgRepo` (sqlx `query!` makrolari bilan, 79-dars), `FakeRepo`, `AppError` (77-dars) va `POST /devices/{plate}/reserve` handler'i. Pastda test moduli: to'rtta fake testi va uchta bazadagi test. Kod PostgreSQL 16 va `r080` migratsiyalariga qarshi lokal ishga tushirilgan:

```rust
use axum::{
    Json, Router,
    extract::{Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::post,
};
use serde::Serialize;
use serde_json::json;
use sqlx::PgPool;
use std::{collections::HashMap, sync::Arc, sync::Mutex};

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct Device {
    pub id: i64,
    pub plate: String,
    pub status: String,
}

#[derive(Debug, PartialEq)]
pub enum RepoError {
    Unavailable,
}

// Handler'lar Send future talab qiladi, shuning uchun `async fn` o'rniga `+ Send` bilan yoziladi.
pub trait DeviceRepo: Send + Sync + 'static {
    fn find_by_plate(
        &self,
        plate: &str,
    ) -> impl Future<Output = Result<Option<Device>, RepoError>> + Send;
    // Shartli yangilash: faqat idle bo'lsa band qiladi. true = muvaffaqiyatli.
    fn mark_busy(&self, id: i64) -> impl Future<Output = Result<bool, RepoError>> + Send;
}

// --- Haqiqiy repository: PostgreSQL ---
pub struct PgRepo(pub PgPool);

impl DeviceRepo for PgRepo {
    async fn find_by_plate(&self, plate: &str) -> Result<Option<Device>, RepoError> {
        sqlx::query_as!(
            Device,
            "SELECT id, plate, status FROM devices WHERE plate = $1",
            plate
        )
        .fetch_optional(&self.0)
        .await
        .map_err(|_| RepoError::Unavailable)
    }

    async fn mark_busy(&self, id: i64) -> Result<bool, RepoError> {
        let r = sqlx::query!(
            "UPDATE devices SET status = 'busy' WHERE id = $1 AND status = 'idle'",
            id
        )
        .execute(&self.0)
        .await
        .map_err(|_| RepoError::Unavailable)?;
        Ok(r.rows_affected() == 1)
    }
}

// --- Fake: xotirada, xato kiritish bilan ---
#[derive(Default)]
pub struct FakeRepo {
    devices: Mutex<HashMap<i64, Device>>,
    pub fail: Mutex<bool>,
}

impl FakeRepo {
    pub fn with(devices: Vec<Device>) -> FakeRepo {
        FakeRepo {
            devices: Mutex::new(devices.into_iter().map(|d| (d.id, d)).collect()),
            fail: Mutex::new(false),
        }
    }
}

impl DeviceRepo for FakeRepo {
    async fn find_by_plate(&self, plate: &str) -> Result<Option<Device>, RepoError> {
        if *self.fail.lock().unwrap() {
            return Err(RepoError::Unavailable);
        }
        let map = self.devices.lock().unwrap();
        Ok(map.values().find(|d| d.plate == plate).cloned())
    }

    async fn mark_busy(&self, id: i64) -> Result<bool, RepoError> {
        let mut map = self.devices.lock().unwrap();
        match map.get_mut(&id) {
            Some(d) if d.status == "idle" => {
                d.status = "busy".to_string();
                Ok(true)
            }
            _ => Ok(false),
        }
    }
}

// --- Ilova ---
pub enum AppError {
    NotFound,
    Taken,
    Repo(RepoError),
}

impl From<RepoError> for AppError {
    fn from(e: RepoError) -> Self {
        AppError::Repo(e)
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, code) = match self {
            AppError::NotFound => (StatusCode::NOT_FOUND, "device_not_found"),
            AppError::Taken => (StatusCode::CONFLICT, "device_taken"),
            AppError::Repo(_) => (StatusCode::INTERNAL_SERVER_ERROR, "internal"),
        };
        (status, Json(json!({ "error": { "code": code } }))).into_response()
    }
}

async fn reserve<R: DeviceRepo>(
    State(repo): State<Arc<R>>,
    Path(plate): Path<String>,
) -> Result<Json<Device>, AppError> {
    let mut device = repo
        .find_by_plate(&plate)
        .await?
        .ok_or(AppError::NotFound)?;
    if !repo.mark_busy(device.id).await? {
        return Err(AppError::Taken);
    }
    device.status = "busy".to_string();
    Ok(Json(device))
}

pub fn app<R: DeviceRepo>(repo: Arc<R>) -> Router {
    Router::new()
        .route("/devices/{plate}/reserve", post(reserve::<R>))
        .with_state(repo)
}

#[tokio::main]
async fn main() {
    let url = std::env::var("DATABASE_URL").expect("DATABASE_URL kerak");
    let pool = PgPool::connect(&url).await.unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3086")
        .await
        .unwrap();
    axum::serve(listener, app(Arc::new(PgRepo(pool))))
        .await
        .unwrap();
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{body::Body, http::Request};
    use tower::ServiceExt; // oneshot

    fn dev(id: i64, plate: &str, status: &str) -> Device {
        Device {
            id,
            plate: plate.to_string(),
            status: status.to_string(),
        }
    }

    async fn post_reserve(app: Router, plate: &str) -> (StatusCode, serde_json::Value) {
        let req = Request::builder()
            .method("POST")
            .uri(format!("/devices/{plate}/reserve"))
            .body(Body::empty())
            .unwrap();
        let res = app.oneshot(req).await.unwrap();
        let status = res.status();
        let bytes = axum::body::to_bytes(res.into_body(), 64 * 1024)
            .await
            .unwrap();
        (status, serde_json::from_slice(&bytes).unwrap())
    }

    // --- Fake bilan: tez, baza kerak emas ---

    #[tokio::test]
    async fn fake_idle_device_is_reserved() {
        let app = app(Arc::new(FakeRepo::with(vec![dev(1, "01A123BC", "idle")])));
        let (status, body) = post_reserve(app, "01A123BC").await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(body["status"], "busy");
    }

    #[tokio::test]
    async fn fake_unknown_plate_is_404() {
        let app = app(Arc::new(FakeRepo::default()));
        let (status, body) = post_reserve(app, "YOQ").await;
        assert_eq!(status, StatusCode::NOT_FOUND);
        assert_eq!(body["error"]["code"], "device_not_found");
    }

    #[tokio::test]
    async fn fake_second_reserve_is_409() {
        let app = app(Arc::new(FakeRepo::with(vec![dev(1, "01A123BC", "idle")])));
        let (first, _) = post_reserve(app.clone(), "01A123BC").await;
        let (second, body) = post_reserve(app, "01A123BC").await;
        assert_eq!(first, StatusCode::OK);
        assert_eq!(second, StatusCode::CONFLICT);
        assert_eq!(body["error"]["code"], "device_taken");
    }

    #[tokio::test]
    async fn fake_repo_failure_is_500_without_details() {
        let repo = FakeRepo::with(vec![dev(1, "01A123BC", "idle")]);
        *repo.fail.lock().unwrap() = true;
        let (status, body) = post_reserve(app(Arc::new(repo)), "01A123BC").await;
        assert_eq!(status, StatusCode::INTERNAL_SERVER_ERROR);
        assert_eq!(body, json!({ "error": { "code": "internal" } }));
    }

    // --- Haqiqiy PostgreSQL bilan: har test o'z bazasida ---

    async fn insert_device(pool: &PgPool, plate: &str) {
        sqlx::query("INSERT INTO devices (plate) VALUES ($1)")
            .bind(plate)
            .execute(pool)
            .await
            .unwrap();
    }

    #[sqlx::test(migrations = "migrations/r080")]
    async fn pg_idle_device_is_reserved(pool: PgPool) {
        insert_device(&pool, "01A123BC").await;
        let (status, body) = post_reserve(app(Arc::new(PgRepo(pool.clone()))), "01A123BC").await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(body["status"], "busy");
        let db: String = sqlx::query_scalar("SELECT status FROM devices WHERE plate = '01A123BC'")
            .fetch_one(&pool)
            .await
            .unwrap();
        assert_eq!(db, "busy");
    }

    // Xuddi shu davlat raqami: boshqa testda ham bor, lekin baza alohida, to'qnashuv yo'q.
    #[sqlx::test(migrations = "migrations/r080")]
    async fn pg_same_plate_in_another_test_db(pool: PgPool) {
        insert_device(&pool, "01A123BC").await;
        let n: i64 = sqlx::query_scalar("SELECT count(*) FROM devices")
            .fetch_one(&pool)
            .await
            .unwrap();
        assert_eq!(n, 1);
    }

    #[sqlx::test(migrations = "migrations/r080")]
    async fn pg_race_exactly_one_wins(pool: PgPool) {
        insert_device(&pool, "01A123BC").await;
        let app = app(Arc::new(PgRepo(pool)));
        let (a, b) = tokio::join!(
            post_reserve(app.clone(), "01A123BC"),
            post_reserve(app.clone(), "01A123BC")
        );
        let mut codes = [a.0.as_u16(), b.0.as_u16()];
        codes.sort();
        assert_eq!(codes, [200, 409]);
    }
}
```

```text

running 7 tests
test tests::fake_idle_device_is_reserved ... ok
test tests::fake_repo_failure_is_500_without_details ... ok
test tests::fake_second_reserve_is_409 ... ok
test tests::fake_unknown_plate_is_404 ... ok
test tests::pg_idle_device_is_reserved ... ok
test tests::pg_race_exactly_one_wins ... ok
test tests::pg_same_plate_in_another_test_db ... ok

test result: ok. 7 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out
```

Testlarga nazar solamiz.

- **`fake_*` testlari** HTTP qatlamini tekshiradi: status kodlari (`200`, `404`, `409`, `500`) va xato JSON shakli. `fake_repo_failure_is_500_without_details` mijozga faqat `{"error":{"code":"internal"}}` chiqishini va ichki sabab chiqmasligini tasdiqlaydi.
- **`fake_second_reserve_is_409`** `app.clone()` bilan ikkinchi so'rovni yuboradi va `409 device_taken` oladi.
- **`pg_idle_device_is_reserved`** nafaqat HTTP javobini, balki bazadagi qator `busy` bo'lganini ham tekshiradi.
- **`pg_same_plate_in_another_test_db`** `pg_idle_device_is_reserved` bilan **bir xil** `01A123BC` raqamini qo'shadi va to'qnashmaydi: baza boshqa. Bu yuqoridagi flaky testning davosi.
- **`pg_race_exactly_one_wins`** ikkita so'rovni `tokio::join!` bilan bir vaqtda yuboradi va javoblar aynan `[200, 409]` bo'lishini kutadi. Bu shartli `UPDATE ... WHERE status = 'idle'` (80-dars) haqiqatan ishlashining isboti. Fake buni isbotlay olmaydi: u `Mutex` ostida ishlaydi va SQL semantikasini bilmaydi.

Fake va haqiqiy bazani bir xil kontrakt bo'yicha sinash (ikkinchi rezerv `409`) fake'ning haqiqiy bazadan uzoqlashib ketmasligini ta'minlaydi; poyga kabi bazaga xos qoidalar faqat haqiqiy bazada tekshiriladi.

## Qachon qo'llamaslik kerak

- **Hamma narsani fake bilan sinab, bazani sinamaslik.** Fake sizning SQL'ingizni, unique cheklovlarni, tranzaksiya va poyga holatlarini bilmaydi. Hamma testlar fake bilan o'tib, production'da xato chiqishi odatiy. Kamida muhim so'rovlar va yozish yo'llari haqiqiy bazada sinalsin.
- **Mock'larda chaqiruv tartibini qotirib qo'yish.** "`find` keyin `mark_busy` chaqirilishi kerak" kabi tekshiruvlar implementatsiyaga yopishadi: refaktoringda test yiqiladi, xulq o'zgarmagan bo'lsa ham. Jurnal tekshiruvini faqat muhim kafolat uchun (masalan, "yozuv qilinmadi") ishlating, natija va holatni afzal ko'ring.
- **Har bir handler uchun TCP orqali to'liq (e2e) test.** Sekin, portlarga va tartibga bog'liq. `oneshot` ko'p holatni tekshiradi; TCP faqat transport qatlami (TLS, keep-alive, haqiqiy mijoz) uchun, bir nechta "smoke" test yetadi.
- **Umumiy test bazasi va qo'lda tozalash.** `TRUNCATE` ni har test oxirida chaqirish unutiladi va testlar bir-biriga bog'lanadi. `#[sqlx::test]` yoki test boshida o'z unikal ma'lumotini yaratish yaxshiroq.
- **`sleep` bilan kutish.** "100 ms kutamiz, keyin tekshiramiz" CI'da flaky. Kutilayotgan hodisani aniq kuting (kanal, `JoinHandle`, so'rov javobi).
- **Coverage foizini maqsad qilish.** Getter va oddiy konstruktorni sinash o'rniga xatoga moyil joylarni (biznes qoida, xato yo'llari, poyga) sinang. Foiz sifatni bildirmaydi.
- **Testni natijaga emas, amalga bog'lash.** Test nomi va tekshiruvi "nima kafolatlanadi"ni aytsin: `rejects_negative_fuel` o'qiladi, `test_3` o'qilmaydi. Test yiqilganda CI chiqishidagi nomning o'zi nima buzilganini ko'rsatsa, xatoni topish uchun kod ochish shart emas. Bir testda bir nechta mustaqil xulq aralashib ketsa, birinchi `assert` yiqilgach qolganlari tekshirilmay qoladi va asl sabab yashirinadi.
- **Framework ichini sinash.** `Json` extractor noto'g'ri tanani `422` bilan rad etishi axum'ning ishi. Sizning xato formatingiz (`AppJson`, 77-dars) esa sinashga arziydi.

## Boshqa tillar bilan: Node.js va Go

Node.js'da `supertest` `app` ni oladi va (ichkarida vaqtinchalik server ochib) HTTP so'rov yuboradi; g'oya `oneshot`ga o'xshash, lekin tarmoq qatlami qisman ishtirok etadi. Bazalar uchun testcontainers (har test to'plami uchun konteyner) yoki umumiy test bazasi va `beforeEach` da tozalash keng tarqalgan. `jest.mock` modulni dinamik almashtiradi, bu qulay, lekin tip xavfsizligi kamayadi. Rust'da almashtirish trait va generik orqali tipda ko'rinadi: qaysi handler qaysi repository bilan ishlashi imzoda yozilgan.

Go'da `httptest.NewRecorder` va `handler.ServeHTTP(rec, req)` aynan `oneshot` g'oyasi: tarmoqsiz chaqirish. Interfeys fake'lari Go'ning odatiy uslubi (implicit interfeys, ko'pincha test fayli ichida yoziladi). Alohida test bazalari uchun `testcontainers-go` yoki har paket uchun alohida schema ishlatiladi; sqlx'ning `#[sqlx::test]` kabi kutubxona darajasidagi "har test uchun baza" integratsiyasi Go ekotizimida standart emas (bu darsda tekshirilmagan, umumiy kuzatuv). Rust'da fake yozishda trait'dagi `async fn` va `Send` masalasi qo'shimcha e'tibor talab qiladi (yuqoridagi tuzoq).

## Xulosa

- `Router` `tower::Service`: handler'larni `oneshot(Request)` bilan tarmoqsiz sinang. `oneshot` xizmatni iste'mol qiladi, ikkinchi so'rov uchun `Router::clone()`; javob tanasini `axum::body::to_bytes` bilan o'qing.
- Biznes mantiqni repository trait'iga bog'lang: fake tez, xatoni kiritish va "yozuv qilinmadi" kabi qoidalarni tekshirish oson. Generik handler'da trait'dagi `async fn` o'rniga `-> impl Future<...> + Send` yozing.
- Fake SQL semantikasini bilmaydi: unique, shartli `UPDATE` va poyga uchun haqiqiy bazada test yozing. Bir xil stsenariylarni ikkala darajada ham ishga tushirish fake'ni halol saqlaydi.
- `#[sqlx::test]` har test uchun yangi baza yaratadi, migratsiyalarni qo'llaydi, muvaffaqiyatda o'chiradi, yiqilganda debug uchun qoldiradi. `DATABASE_URL` baza yarata oladigan foydalanuvchi bo'lsin.
- Umumiy bazadagi testlar tartibga va oldingi ishga tushirishga bog'lanadi (flaky): demoda ikkinchi test unique buzilishi bilan yiqildi, qayta ishga tushirishda ikkalasi ham.
- Testlar xulqni tekshirsin, implementatsiyani emas: natija va holatni tekshiring, chaqiruv tartibini faqat muhim kafolat uchun.
