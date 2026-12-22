---
n: 78
slug: tower-middleware
title: "tower: Service, Layer va middleware"
summary: "tower'ning Service va Layer trait'lari, poll_ready orqali backpressure, ServiceBuilder va axum'da middleware tartibi, from_fn, route_layer, tower-http (trace, timeout, cors); mexanizm std bilan qo'lda yozilgan modelda."
duration: 50
sources:
  - id: tower
    note: "Service trait'i (poll_ready va call shartnomasi), Layer trait'i va ServiceBuilder hujjatidagi Order bo'limi"
  - id: tower-http
    note: "TraceLayer, TimeoutLayer (with_status_code) va CorsLayer modullari"
  - id: axum
    note: "Middleware bo'limi (from_fn, Ordering), Router::layer va route_layer hujjatlari, error handling bo'limi (Infallible talabi)"
quiz:
  - q: "`Service::poll_ready` nima uchun mavjud?"
    options:
      - "So'rovni `call` dan oldin parse qilib, formati to'g'ri ekanini tekshirish uchun"
      - "Handler birinchi chaqiruvidan oldin ulanishlarni bir marta tayyorlab olish uchun"
      - "Xizmat band bo'lsa buni bildirib, `call` dan oldin backpressure berish uchun"
      - "`call` qaytargan future'ning javobi tayyor bo'lganini chaqiruvchiga bildirish uchun"
    answer: 2
    explain: "`poll_ready` so'rov yuborishdan oldin ishlatiladi. `Pending` xizmat to'lib qolganini bildiradi va chaqiruvchi to'xtab turadi (backpressure). Javob tayyor bo'lishi `call` qaytargan future orqali aniqlanadi."
  - q: "`Router::new().route(\"/x\", get(h)).layer(mw_a).layer(mw_b)` va `ServiceBuilder::new().layer(mw_a).layer(mw_b)` (ikkalasi ham shu router'ga `.layer(...)` sifatida berilgan). So'rov qaysi tartibda o'tadi?"
    options:
      - "Birinchisida `mw_b`, keyin `mw_a`; ikkinchisida `mw_a`, keyin `mw_b`"
      - "Ikkalasida ham `mw_a`, keyin `mw_b`"
      - "Ikkalasida ham `mw_b`, keyin `mw_a`"
      - "Birinchisida `mw_a`, keyin `mw_b`; ikkinchisida `mw_b`, keyin `mw_a`"
    answer: 0
    explain: "`Router::layer` har chaqirilganda oldingi hamma narsani o'rab oladi, shuning uchun oxirgi qo'shilgan eng tashqarida va so'rovni birinchi ko'radi. `ServiceBuilder` esa yuqoridan pastga o'qiladi: birinchi qo'shilgan eng tashqarida. Shu sababli axum hujjati bir nechta middleware uchun `ServiceBuilder` ni tavsiya qiladi."
  - q: "`/health` ham, noma'lum yo'llar ham `401` qaytaryapti, chunki auth middleware butun router'ga `.layer(...)` bilan berilgan. Eng to'g'ri tuzatish qaysi?"
    options:
      - "Middleware ichida `if path == \"/health\"` bilan ochiq yo'llarni o'tkazish"
      - "Himoyalangan `Router`ni ajratib, `route_layer` berish va ochiq qismga `merge` qilish"
      - "Auth middleware'ni olib tashlab, tekshiruvni har bir himoyalangan handler ichida yozish"
      - "`/health` handler'ini `Router::fallback` ichiga ko'chirib, `layer` dan chetlab o'tish"
    answer: 1
    explain: "`layer` fallback'ni ham o'raydi, shuning uchun `/yoq` 404 o'rniga 401 oladi. `route_layer` faqat marshrut mos kelganda ishlaydi, fallback 404 bo'lib qoladi. Yo'l nomlarini middleware ichida qo'lda sanash nozik va yangi marshrutda unutiladi."
  - q: "Brauzer mijozi `/slow` ga so'rov yubordi va `408` oldi, lekin brauzer buni CORS xatosi deb ko'rsatdi. Eng ehtimoliy sabab nima?"
    options:
      - "408 status kodi CORS'ning ruxsat etilgan javoblariga kirmaydi, brauzer uni doim bloklaydi"
      - "`CorsLayer` `TimeoutLayer`dan ichkarida, shuning uchun 408 javobda CORS header'lari yo'q"
      - "`CorsLayer` `TimeoutLayer`dan tashqarida turgani uchun u timeout javobidagi header'larni o'chirgan"
      - "tower-http `TimeoutLayer` javobdan barcha header'larni, shu jumladan tashqi layer'nikini ham tozalaydi"
    answer: 1
    explain: "Javob qaysi layer'lar orqali o'tib chiqsa, faqat shularning header'lari qo'shiladi. Timeout ichki xizmatni (shu jumladan ichkaridagi `CorsLayer`ni) to'xtatib, o'zi javob yasaganda, 408 javob CORS header'larini olmaydi. CORS (va request id) tashqarida turishi kerak, shunda xato javoblari ham header oladi."
  - q: "`from_fn` middleware'ida `next.run(req).await` chaqirilmasdan `StatusCode::UNAUTHORIZED.into_response()` qaytarildi. Nima bo'ladi?"
    options:
      - "Handler baribir ishlaydi, javobi esa 401 bilan almashtiriladi"
      - "Runtime'da panic bo'ladi, chunki `from_fn` `next` ishlatilmaganini sezib qoladi"
      - "So'rov handler'ga yetmaydi: middleware javobni o'zi beradi (short-circuit)"
      - "Kompilyatsiya xatosi: `from_fn` da `next.run` chaqirish majburiy"
    answer: 2
    explain: "Middleware ichki xizmatni faqat `next.run(req)` bilan chaqiradi. Chaqirmasa, zanjir shu yerda uziladi: avtorizatsiya, rate limit va validatsiya shunday ishlaydi. `next.run(...)` dan keyingi kod esa javob yo'lida ishlaydi (vaqtni o'lchash, header qo'shish)."
  - q: "Nega tower'da `Layer` alohida trait, `Service` emas?"
    options:
      - "`Service` `async`, `Layer` esa uni sinxron qilib, tezroq ishlatish uchun"
      - "`Layer` istalgan xizmatni o'rab yangisini yasaydigan, qayta ishlatiladigan 'fabrika'"
      - "`Service` faqat bitta so'rovga xizmat qiladi, `Layer` esa har yangi so'rov uchun nusxa yaratadi"
      - "`Layer` axum router'iga xos trait, tower'dagi `Service` esa undan mustaqil ravishda ishlaydi"
    answer: 1
    explain: "`Layer<S>` `S` xizmatidan yangi xizmat yasaydi (`layer(&self, inner: S)`). Middleware (`Log<S>`) tipi alohida, uni yasovchi sozlama esa `LogLayer`. Shu ajratish tufayli bitta layer (timeout yoki log) turli xizmatlarga qo'llanadi va ServiceBuilder stack tipini kompilyatsiya vaqtida hosil qiladi."
task:
  title: "Auth faqat himoyalangan marshrutga, vaqt o'lchash hammaga"
  prompt: |
    Starter kodida ikkita middleware bor: `require_key` (`x-api-key` tekshiradi) va `timing` (javobga `x-response-time-ms` header'ini qo'shadi). Ikkalasi butun router'ga `.layer(...)` bilan berilgan. Natijada `/health` ham, noma'lum yo'llar ham `401` qaytaradi va `401` javoblarida vaqt header'i yo'q.

    Router'ni qayta quring: `/health` ochiq qolsin; `require_key` faqat `/devices` ga tegsin (`route_layer` bilan), noma'lum yo'l `404` qaytarsin; `timing` esa hamma javobda (401 va 404 ham) bo'lsin. Middleware funksiyalarini o'zgartirmang, faqat `main` ichidagi router'ni.

    Cargo.toml: `axum = "0.8.9"`, `tokio = { version = "1", features = ["full"] }`.
  lang: rust
  starter: |
    use axum::{
        Router,
        extract::Request,
        http::{HeaderValue, StatusCode},
        middleware::{self, Next},
        response::{IntoResponse, Response},
        routing::get,
    };
    use std::time::Instant;

    async fn require_key(req: Request, next: Next) -> Response {
        match req.headers().get("x-api-key") {
            Some(v) if v.as_bytes() == b"sir-kalit" => next.run(req).await,
            _ => StatusCode::UNAUTHORIZED.into_response(),
        }
    }

    async fn timing(req: Request, next: Next) -> Response {
        let start = Instant::now();
        let mut res = next.run(req).await;
        let ms = start.elapsed().as_millis() as u64;
        res.headers_mut()
            .insert("x-response-time-ms", HeaderValue::from(ms));
        res
    }

    async fn health() -> &'static str {
        "ok"
    }

    async fn list_devices() -> &'static str {
        "[]"
    }

    #[tokio::main]
    async fn main() {
        let app = Router::new()
            .route("/health", get(health))
            .route("/devices", get(list_devices))
            .layer(middleware::from_fn(timing))
            .layer(middleware::from_fn(require_key));

        let listener = tokio::net::TcpListener::bind("127.0.0.1:3082")
            .await
            .unwrap();
        axum::serve(listener, app).await.unwrap();
    }
  solution: |
    use axum::{
        Router,
        extract::Request,
        http::{HeaderValue, StatusCode},
        middleware::{self, Next},
        response::{IntoResponse, Response},
        routing::get,
    };
    use std::time::Instant;

    async fn require_key(req: Request, next: Next) -> Response {
        match req.headers().get("x-api-key") {
            Some(v) if v.as_bytes() == b"sir-kalit" => next.run(req).await,
            _ => StatusCode::UNAUTHORIZED.into_response(),
        }
    }

    async fn timing(req: Request, next: Next) -> Response {
        let start = Instant::now();
        let mut res = next.run(req).await;
        let ms = start.elapsed().as_millis() as u64;
        res.headers_mut()
            .insert("x-response-time-ms", HeaderValue::from(ms));
        res
    }

    async fn health() -> &'static str {
        "ok"
    }

    async fn list_devices() -> &'static str {
        "[]"
    }

    #[tokio::main]
    async fn main() {
        let private = Router::new()
            .route("/devices", get(list_devices))
            .route_layer(middleware::from_fn(require_key));

        let app = Router::new()
            .route("/health", get(health))
            .merge(private)
            .layer(middleware::from_fn(timing));

        let listener = tokio::net::TcpListener::bind("127.0.0.1:3082")
            .await
            .unwrap();
        axum::serve(listener, app).await.unwrap();
    }
  solutionNotes: |
    - `/devices` alohida `Router`da turadi va `route_layer(from_fn(require_key))` faqat shu marshrutga tegadi. `/health` va fallback auth'dan o'tmaydi.
    - `merge` ikkala router'ni birlashtiradi, shundan keyin `.layer(from_fn(timing))` hammasini (fallback bilan birga) o'raydi.
    - `timing` eng tashqarida bo'lishi kerak. Starter'da `require_key` oxirgi qo'shilgani uchun eng tashqarida edi va 401 javoblari `timing` ga yetmasdan qaytardi.
    - Natijani curl bilan tekshiring: `/health` 200, `/devices` kalitsiz 401, kalit bilan 200, `/yoq` 404, hammasida `x-response-time-ms`.
    - Bir nechta layer kerak bo'lsa, `tower::ServiceBuilder` o'qilishi osonroq: yuqoridan pastga, birinchisi tashqarida.
  checklist:
    - "`/health` kalitsiz 200 qaytaradi"
    - "`/devices` kalitsiz 401, `x-api-key: sir-kalit` bilan 200"
    - "Noma'lum yo'l 404 qaytaradi (401 emas)"
    - "`x-response-time-ms` header'i 200, 401 va 404 javoblarida bor"
    - "`require_key` va `timing` funksiyalari o'zgarmagan"
---

## Muammo

Har bir HTTP servisda handler'dan tashqarida ishlaydigan ishlar bor: so'rovni log qilish, vaqt cheklovi, autentifikatsiya, CORS, request id, siqish, rate limit. Express'da buning uchun middleware zanjiri bor: `app.use((req, res, next) => ...)`. NestJS'da guard, interceptor va pipe. Ikkalasida ham tartib muhim, lekin u kod fayllarida tarqalib ketadi: qaysi middleware birinchi ishlashini `app.use` chaqiruvlari ketma-ketligidan, modullar importidan yoki dekoratorlardan yig'ib topasiz. Express'da `next()` ni unutish so'rovni osib qo'yadi va xatoni sezmaysiz.

Rust ekotizimida bu muammo `tower` kutubxonasi bilan hal qilingan. U HTTP'ga bog'liq emas: "so'rov oladi, javob qaytaradi" degan har qanday komponent `Service` trait'ini amalga oshiradi, o'rovchi komponent (middleware) esa `Layer` bilan yasaladi. Shu sababli bir xil timeout yoki trace layer'i axum server'ida ham, gRPC server'ida (tonic), HTTP mijozda ham ishlaydi. Masalan, `reqwest` ham ichida `tower-http` ni ishlatadi (loyihaning dependency daraxtida `reqwest` -> `tower-http` bog'lanishi bor). axum o'zining middleware tizimini yaratmagan: u shu tower ekotizimiga to'liq ulanadi. Bu dars `Service`, `Layer` va tartib qoidalarini, `poll_ready` ma'nosini va amaliy tuzoqlarni ko'rsatadi.

## Asosiy g'oya

### Service: so'rovdan javobga funksiya

tower'ning markaziy trait'i `Service<Request>`. Soddalashtirib aytganda, bu "asinxron funksiya" (`Request -> Result<Response, Error>`) va yana bir qo'shimcha metod:

```text
trait Service<Request> {
    type Response;
    type Error;
    type Future: Future<Output = Result<Self::Response, Self::Error>>;

    fn poll_ready(&mut self, cx: &mut Context<'_>) -> Poll<Result<(), Self::Error>>;
    fn call(&mut self, req: Request) -> Self::Future;
}
```

`call` so'rovni oladi va javob future'ini qaytaradi (future 58-darsdagi `Future` trait'i). `poll_ready` esa tower'ni oddiy `async fn(Request)` dan ajratadigan tushuncha: xizmat yangi so'rovni qabul qila oladimi yoki yo'qmi, shuni bildiradi. Hujjat shartnomasi: `call` chaqirilishidan oldin `poll_ready` `Ready(Ok(()))` qaytargan bo'lishi kerak, xizmat to'lib qolgan bo'lsa `Pending` qaytaradi va holat o'zgarganda task'ni waker bilan uyg'otadi. Bu **backpressure**: ulanishlar soni cheklangan xizmat (masalan, ma'lumotlar bazasi pool'iga tayangan yoki `concurrency_limit` qo'yilgan) yuklanishni yuqoriga uzatadi, o'zi yiqilmaydi. Handler'lar odatda har doim tayyor, shuning uchun axum'dagi ko'p xizmat uchun `poll_ready` darhol `Ready`.

### Layer va ServiceBuilder

Middleware - `Service`ni o'rab oluvchi `Service`. U ichki xizmatni saqlaydi, so'rovni oldin ishlaydi, ichki xizmatni chaqiradi, javobni keyin ishlaydi. Bunday o'rovchini yasovchi "fabrika" `Layer` trait'i:

```text
trait Layer<S> {
    type Service;
    fn layer(&self, inner: S) -> Self::Service;
}
```

`Layer` aslida `S -> Self::Service` funksiyasi: u har qanday `S` ni oladi. Shu tufayli bitta `TimeoutLayer` ni turli xizmatlarga qo'llash mumkin. `ServiceBuilder` esa layer'larni ketma-ket yig'adi: `ServiceBuilder::new().layer(A).layer(B).service(inner)` natijasi `A(B(inner))`. tower hujjatida aytilishicha, birinchi qo'shilgan layer so'rovni birinchi ko'radi.

### Mexanizm: o'zimiz yozamiz

`Service`, `Layer` va `ServiceBuilder`ni tower'dagi shaklini saqlab, faqat std bilan yozamiz. Model: `Hello` ichki xizmat, `Log`, `Auth` va `Limit` middleware'lari; `block_on` esa executor o'rniga future'ni qo'lda poll qiladi (58-dars). `Limit` `poll_ready`ni haqiqiy cheklash uchun ishlatadi: ishlayotgan so'rovlar soni `max` ga yetsa, `Pending` qaytaradi. Bu kod Playground'da ishlaydi (faqat std):

```rust run
use std::convert::Infallible;
use std::future::{Future, poll_fn};
use std::pin::Pin;
use std::pin::pin;
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::task::{Context, Poll, Waker};

// tower::Service ning o'quv nusxasi: poll_ready + call.
trait Service<Req> {
    type Response;
    type Error;
    type Future: Future<Output = Result<Self::Response, Self::Error>>;

    fn poll_ready(&mut self, cx: &mut Context<'_>) -> Poll<Result<(), Self::Error>>;
    fn call(&mut self, req: Req) -> Self::Future;
}

// tower::Layer: xizmatni o'rab, yangisini qaytaradi.
trait Layer<S> {
    type Service;
    fn layer(&self, inner: S) -> Self::Service;
}

struct Req {
    path: &'static str,
    token: Option<&'static str>,
}

type BoxFut = Pin<Box<dyn Future<Output = Result<String, Infallible>>>>;

// Bir marta Pending qaytaradigan future: I/O kutishning eng sodda modeli.
struct YieldNow(bool);

impl Future for YieldNow {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.0 {
            return Poll::Ready(());
        }
        self.0 = true;
        cx.waker().wake_by_ref();
        Poll::Pending
    }
}

// Executor o'rniga: future tugaguncha poll qiladi (noop waker).
fn block_on<F: Future>(fut: F) -> F::Output {
    let mut fut = pin!(fut);
    let mut cx = Context::from_waker(Waker::noop());
    loop {
        if let Poll::Ready(v) = fut.as_mut().poll(&mut cx) {
            return v;
        }
    }
}

// Eng ichki xizmat: "handler".
struct Hello;

impl Service<Req> for Hello {
    type Response = String;
    type Error = Infallible;
    type Future = BoxFut;

    fn poll_ready(&mut self, _: &mut Context<'_>) -> Poll<Result<(), Infallible>> {
        Poll::Ready(Ok(()))
    }

    fn call(&mut self, req: Req) -> BoxFut {
        Box::pin(async move {
            YieldNow(false).await; // I/O kutishni modellashtiradi
            Ok(format!("200 {}", req.path))
        })
    }
}

// --- Middleware 1: log ---
struct Log<S> {
    name: &'static str,
    inner: S,
}

impl<S> Service<Req> for Log<S>
where
    S: Service<Req, Response = String, Error = Infallible>,
    S::Future: 'static,
{
    type Response = String;
    type Error = Infallible;
    type Future = BoxFut;

    fn poll_ready(&mut self, cx: &mut Context<'_>) -> Poll<Result<(), Infallible>> {
        self.inner.poll_ready(cx)
    }

    fn call(&mut self, req: Req) -> BoxFut {
        let name = self.name;
        println!("  {name}: kirdi {}", req.path);
        let fut = self.inner.call(req);
        Box::pin(async move {
            let res = fut.await;
            println!("  {name}: chiqdi {res:?}");
            res
        })
    }
}

struct LogLayer(&'static str);

impl<S> Layer<S> for LogLayer {
    type Service = Log<S>;
    fn layer(&self, inner: S) -> Log<S> {
        Log {
            name: self.0,
            inner,
        }
    }
}

// --- Middleware 2: auth (ichki xizmatni umuman chaqirmasligi mumkin) ---
struct Auth<S>(S);

impl<S> Service<Req> for Auth<S>
where
    S: Service<Req, Response = String, Error = Infallible>,
    S::Future: 'static,
{
    type Response = String;
    type Error = Infallible;
    type Future = BoxFut;

    fn poll_ready(&mut self, cx: &mut Context<'_>) -> Poll<Result<(), Infallible>> {
        self.0.poll_ready(cx)
    }

    fn call(&mut self, req: Req) -> BoxFut {
        if req.token != Some("sir") {
            return Box::pin(async { Ok("401 kalit kerak".to_string()) });
        }
        Box::pin(self.0.call(req))
    }
}

struct AuthLayer;

impl<S> Layer<S> for AuthLayer {
    type Service = Auth<S>;
    fn layer(&self, inner: S) -> Auth<S> {
        Auth(inner)
    }
}

// --- Middleware 3: bir vaqtda ishlayotgan so'rovlarni cheklash (poll_ready orqali) ---
struct Limit<S> {
    inner: S,
    max: usize,
    in_flight: Arc<AtomicUsize>,
}

impl<S> Service<Req> for Limit<S>
where
    S: Service<Req, Response = String, Error = Infallible>,
    S::Future: 'static,
{
    type Response = String;
    type Error = Infallible;
    type Future = BoxFut;

    fn poll_ready(&mut self, cx: &mut Context<'_>) -> Poll<Result<(), Infallible>> {
        if self.in_flight.load(Ordering::SeqCst) >= self.max {
            cx.waker().wake_by_ref(); // o'quv modelda: darhol qayta uyg'otamiz
            return Poll::Pending;
        }
        self.inner.poll_ready(cx)
    }

    fn call(&mut self, req: Req) -> BoxFut {
        self.in_flight.fetch_add(1, Ordering::SeqCst);
        let counter = self.in_flight.clone();
        let fut = self.inner.call(req);
        Box::pin(async move {
            let res = fut.await;
            counter.fetch_sub(1, Ordering::SeqCst);
            res
        })
    }
}

struct LimitLayer(usize);

impl<S> Layer<S> for LimitLayer {
    type Service = Limit<S>;
    fn layer(&self, inner: S) -> Limit<S> {
        Limit {
            inner,
            max: self.0,
            in_flight: Arc::new(AtomicUsize::new(0)),
        }
    }
}

// --- ServiceBuilder: layer'larni stack qiladi, birinchisi eng tashqarida ---
struct Identity;

impl<S> Layer<S> for Identity {
    type Service = S;
    fn layer(&self, inner: S) -> S {
        inner
    }
}

struct Stack<Inner, Outer> {
    inner: Inner,
    outer: Outer,
}

impl<S, In: Layer<S>, Out: Layer<In::Service>> Layer<S> for Stack<In, Out> {
    type Service = Out::Service;
    fn layer(&self, svc: S) -> Out::Service {
        self.outer.layer(self.inner.layer(svc))
    }
}

struct ServiceBuilder<L>(L);

impl ServiceBuilder<Identity> {
    fn new() -> Self {
        ServiceBuilder(Identity)
    }
}

impl<L> ServiceBuilder<L> {
    fn layer<T>(self, layer: T) -> ServiceBuilder<Stack<T, L>> {
        ServiceBuilder(Stack {
            inner: layer,
            outer: self.0,
        })
    }

    fn service<S>(&self, svc: S) -> L::Service
    where
        L: Layer<S>,
    {
        self.0.layer(svc)
    }
}

fn main() {
    println!("1) auth tashqarida, log ichkarida");
    let mut svc = ServiceBuilder::new()
        .layer(AuthLayer)
        .layer(LogLayer("log"))
        .service(Hello);
    for token in [None, Some("sir")] {
        block_on(poll_fn(|cx| svc.poll_ready(cx))).unwrap();
        println!(
            "  natija: {:?}",
            block_on(svc.call(Req {
                path: "/devices",
                token
            }))
        );
    }

    println!("2) log tashqarida, auth ichkarida");
    let mut svc = ServiceBuilder::new()
        .layer(LogLayer("log"))
        .layer(AuthLayer)
        .service(Hello);
    block_on(poll_fn(|cx| svc.poll_ready(cx))).unwrap();
    println!(
        "  natija: {:?}",
        block_on(svc.call(Req {
            path: "/devices",
            token: None
        }))
    );

    println!("3) Limit(2): poll_ready band bo'lsa Pending qaytaradi");
    let mut svc = ServiceBuilder::new().layer(LimitLayer(2)).service(Hello);
    let mut cx = Context::from_waker(Waker::noop());
    let req = |path| Req {
        path,
        token: Some("sir"),
    };

    println!("  poll_ready: {:?}", svc.poll_ready(&mut cx));
    let mut f1 = svc.call(req("/a"));
    println!("  poll_ready: {:?}", svc.poll_ready(&mut cx));
    let f2 = svc.call(req("/b"));
    println!(
        "  poll_ready (ikki so'rov ishlayapti): {:?}",
        svc.poll_ready(&mut cx)
    );

    let r1 = loop {
        if let Poll::Ready(r) = f1.as_mut().poll(&mut cx) {
            break r;
        }
    };
    println!("  f1 tugadi: {r1:?}");
    println!(
        "  poll_ready (bittasi tugadi): {:?}",
        svc.poll_ready(&mut cx)
    );
    println!("  f2 tugadi: {:?}", block_on(f2));
}
```

```text
1) auth tashqarida, log ichkarida
  natija: Ok("401 kalit kerak")
  log: kirdi /devices
  log: chiqdi Ok("200 /devices")
  natija: Ok("200 /devices")
2) log tashqarida, auth ichkarida
  log: kirdi /devices
  log: chiqdi Ok("401 kalit kerak")
  natija: Ok("401 kalit kerak")
3) Limit(2): poll_ready band bo'lsa Pending qaytaradi
  poll_ready: Ready(Ok(()))
  poll_ready: Ready(Ok(()))
  poll_ready (ikki so'rov ishlayapti): Pending
  f1 tugadi: Ok("200 /a")
  poll_ready (bittasi tugadi): Ready(Ok(()))
  f2 tugadi: Ok("200 /b")
```

Chiqishdan uchta xulosa:

1. **Tartib.** 1-qismda `Auth` tashqarida: tokensiz so'rovni u o'zi rad etdi va `Log` hech narsa ko'rmadi (log chiqmadi). 2-qismda `Log` tashqarida: u hatto rad etilgan so'rovni ham ko'rdi va `401` javobini yozdi. Bir xil ikkita layer, faqat tartib farqi, natija boshqa. Qaysi biri tashqarida bo'lishi dizayn qarori: so'rovlarni to'liq log qilmoqchi bo'lsangiz, log tashqarida turadi.
2. **Short-circuit.** `Auth` ichki xizmatni chaqirmasdan javob qaytara oladi. Express'dagi `next()` chaqirmaslik shu.
3. **Backpressure.** 3-qismda ikki so'rov ishlab turganda `poll_ready` `Pending`, bittasi tugagach `Ready`. `call` esa faqat `Ready` dan keyin chaqirilgan. O'quv modelda `Pending` holatida waker darhol chaqiriladi; haqiqiy tower layer'lari (`ConcurrencyLimit`) wakerni shu holat o'zgarganda chaqiradi.

`ServiceBuilder::layer` ichida `Stack<T, L>` tuzilishiga e'tibor bering: yangi layer `inner`, eskisi `outer`. Shuning uchun birinchi qo'shilgan layer eng tashqarida qoladi. Barcha tiplar kompilyatsiya vaqtida ma'lum: stack'ning tipi `Auth<Log<Hello>>` ko'rinishida bo'ladi, middleware'lar orasida `dyn` chaqiruv yo'q (30-dars). Modeldagi `Box<dyn Future>` esa faqat future tipini bir xil qilish uchun olingan soddalashtirish. Narxi: tip uzun va xato xabarlari o'qishga qiyin, buni quyida ko'ramiz.

## Chuqurroq: axum'da middleware

### from_fn va from_fn_with_state

Layer'ni qo'lda yozish ko'p kod talab qiladi. axum eng ko'p holat uchun oddiy `async fn` ni middleware qiladi: `axum::middleware::from_fn`. Funksiya `Request` va `Next` oladi va `Response` qaytaradi. `next.run(req).await` ichki zanjirni chaqiradi; undan oldingi kod so'rov yo'lida, keyingisi javob yo'lida ishlaydi. State kerak bo'lsa, `from_fn_with_state(state, f)` va birinchi argument `State<T>`. Quyidagi server kodi uchta turdagi middleware'ni birlashtiradi: o'zimizning `request_id` va `require_key`, hamda tower-http'ning `TraceLayer`, `TimeoutLayer` va `CorsLayer`. Kod axum 0.8.9, tower-http 0.7.1 bilan kompilyatsiya qilinib ishga tushirilgan:

```rust
use axum::{
    Json, Router,
    extract::{Request, State},
    http::{HeaderValue, Method, StatusCode},
    middleware::{self, Next},
    response::{IntoResponse, Response},
    routing::get,
};
use serde_json::json;
use std::{
    sync::atomic::{AtomicU64, Ordering},
    time::Duration,
};
use tower::ServiceBuilder;
use tower_http::{
    cors::CorsLayer,
    timeout::TimeoutLayer,
    trace::{DefaultMakeSpan, DefaultOnResponse, TraceLayer},
};
use tracing::Level;

static NEXT_ID: AtomicU64 = AtomicU64::new(1);

// So'rov kelganda id beradi (yoki mijoznikini saqlaydi), javobga ham qo'yadi.
async fn request_id(mut req: Request, next: Next) -> Response {
    let id = match req.headers().get("x-request-id") {
        Some(v) => v.clone(),
        None => HeaderValue::from_str(&format!("req-{}", NEXT_ID.fetch_add(1, Ordering::Relaxed)))
            .unwrap(),
    };
    req.headers_mut().insert("x-request-id", id.clone());
    let mut res = next.run(req).await;
    res.headers_mut().insert("x-request-id", id);
    res
}

#[derive(Clone)]
struct ApiKey(&'static str);

// Handler'ga yetkazishdan oldin kalitni tekshiradi.
async fn require_key(State(key): State<ApiKey>, req: Request, next: Next) -> Response {
    match req.headers().get("x-api-key") {
        Some(v) if v.as_bytes() == key.0.as_bytes() => next.run(req).await,
        _ => {
            let body = json!({ "error": { "code": "unauthorized", "message": "x-api-key kerak" } });
            (StatusCode::UNAUTHORIZED, Json(body)).into_response()
        }
    }
}

// Tartibni ko'rsatish uchun: kirish va chiqishda nom chiqaradi.
async fn tag(State(name): State<&'static str>, req: Request, next: Next) -> Response {
    println!("  {name}: kirdi");
    let res = next.run(req).await;
    println!("  {name}: chiqdi");
    res
}

async fn health() -> &'static str {
    "ok"
}

async fn list_devices() -> Json<serde_json::Value> {
    Json(json!([{ "id": 1, "plate": "01A123BC" }]))
}

async fn slow() -> &'static str {
    tokio::time::sleep(Duration::from_secs(2)).await;
    "kech"
}

async fn traced() -> &'static str {
    println!("  handler");
    "ok"
}

fn app() -> Router {
    let private = Router::new()
        .route("/devices", get(list_devices))
        .route_layer(middleware::from_fn_with_state(
            ApiKey("sir-kalit"),
            require_key,
        ));

    // Router::layer: oxirgi qo'shilgan eng tashqarida turadi.
    let order_a = Router::new()
        .route("/order-router", get(traced))
        .route_layer(middleware::from_fn_with_state("A", tag))
        .route_layer(middleware::from_fn_with_state("B", tag));

    // ServiceBuilder: birinchi yozilgan eng tashqarida turadi.
    let order_b = Router::new()
        .route("/order-builder", get(traced))
        .route_layer(
            ServiceBuilder::new()
                .layer(middleware::from_fn_with_state("C", tag))
                .layer(middleware::from_fn_with_state("D", tag)),
        );

    Router::new()
        .route("/health", get(health))
        .route("/slow", get(slow))
        .merge(private)
        .merge(order_a)
        .merge(order_b)
        .layer(
            ServiceBuilder::new()
                .layer(
                    TraceLayer::new_for_http()
                        .make_span_with(DefaultMakeSpan::new().level(Level::INFO))
                        .on_response(DefaultOnResponse::new().level(Level::INFO)),
                )
                .layer(TimeoutLayer::with_status_code(
                    StatusCode::REQUEST_TIMEOUT,
                    Duration::from_millis(500),
                )),
        )
        .layer(
            CorsLayer::new()
                .allow_origin("https://dashboard.example".parse::<HeaderValue>().unwrap())
                .allow_methods([Method::GET, Method::POST]),
        )
        .layer(middleware::from_fn(request_id))
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .without_time()
        .with_target(false)
        .init();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3081")
        .await
        .unwrap();
    axum::serve(listener, app()).await.unwrap();
}
```

Server uchun curl so'rovlari (`date` header'i olib tashlangan):

```text
$ curl localhost:3081/health
HTTP/1.1 200 OK
content-type: text/plain; charset=utf-8
access-control-allow-origin: https://dashboard.example
x-request-id: req-1
content-length: 2

ok

$ curl localhost:3081/devices
HTTP/1.1 401 Unauthorized
content-type: application/json
access-control-allow-origin: https://dashboard.example
x-request-id: req-2
content-length: 61

{"error":{"code":"unauthorized","message":"x-api-key kerak"}}

$ curl localhost:3081/devices -H 'x-api-key: sir-kalit' -H 'x-request-id: abc-1'
HTTP/1.1 200 OK
content-type: application/json
access-control-allow-origin: https://dashboard.example
x-request-id: abc-1
content-length: 29

[{"id":1,"plate":"01A123BC"}]

$ curl localhost:3081/yoq
HTTP/1.1 404 Not Found
access-control-allow-origin: https://dashboard.example
x-request-id: req-3
content-length: 0


$ curl localhost:3081/slow
HTTP/1.1 408 Request Timeout
access-control-allow-origin: https://dashboard.example
x-request-id: req-4
content-length: 0


$ curl -X OPTIONS localhost:3081/devices -H 'origin: https://dashboard.example' -H 'access-control-request-method: GET'
HTTP/1.1 200 OK
access-control-allow-methods: GET,POST
access-control-allow-origin: https://dashboard.example
x-request-id: req-5
allow: GET,HEAD
content-length: 0
```

Server log'i (stderr'ga `tracing_subscriber` yozgan):

```text
 INFO request{method=GET uri=/health version=HTTP/1.1}: finished processing request latency=0 ms status=200
 INFO request{method=GET uri=/devices version=HTTP/1.1}: finished processing request latency=0 ms status=401
 INFO request{method=GET uri=/devices version=HTTP/1.1}: finished processing request latency=0 ms status=200
 INFO request{method=GET uri=/yoq version=HTTP/1.1}: finished processing request latency=0 ms status=404
 INFO request{method=GET uri=/slow version=HTTP/1.1}: finished processing request latency=501 ms status=408
```

Natijalarni o'qing. `/devices` kalitsiz 401 oldi va javobda JSON; kalit bilan 200. `/yoq` 404 oldi (401 emas), chunki `require_key` `route_layer` bilan faqat `/devices` ga qo'yilgan. Mijoz yuborgan `x-request-id: abc-1` javobda aynan saqlandi, boshqa so'rovlarga esa `req-N` berildi. `/slow` 2 soniya uxlaydi, `TimeoutLayer` 500 ms da to'xtatib `408` qaytardi: log'da `latency=501 ms status=408`. Preflight (`OPTIONS`) so'rovini `CorsLayer` o'zi javoblab qo'ydi va hatto handler'ga yetmadi: shu sabab log'da bu so'rov yo'q (Trace ichkarida turadi).

### Tartib: layer va ServiceBuilder

Server ikkita kichik router bilan tartibni ko'rsatadi: biri `route_layer(A).route_layer(B)` ketma-ketligi, ikkinchisi `ServiceBuilder::new().layer(C).layer(D)`. Har so'rovda tegishli middleware nomlarini chop etdi:

```text
  B: kirdi
  A: kirdi
  handler
  A: chiqdi
  B: chiqdi
 INFO request{method=GET uri=/order-router version=HTTP/1.1}: finished processing request latency=0 ms status=200
  C: kirdi
  D: kirdi
  handler
  D: chiqdi
  C: chiqdi
 INFO request{method=GET uri=/order-builder version=HTTP/1.1}: finished processing request latency=0 ms status=200
```

Birinchisida `B` birinchi kirdi (oxirgi qo'shilgan eng tashqarida), ikkinchisida `C` birinchi (birinchi yozilgan eng tashqarida). Bu axum hujjatining o'zi aytgan qoida: bir nechta middleware'ni `ServiceBuilder` bilan yig'ing, shunda yuqoridan pastga o'qiladi va tartib aniq. Tartib ahamiyati misollar: `TraceLayer` va request id tashqarida bo'lsin, shunda har bir javob (xato javoblar ham) log va id oladi; `TimeoutLayer` handler'ga yaqin bo'lsin; CORS esa tashqarida. Shuning uchun serverda `request_id` hammadan tashqarida, ichkarida `CorsLayer`, undan keyin `TraceLayer` va `TimeoutLayer`.

CORS ni timeout'dan ichkariga qo'ysak nima bo'ladi? Timeout `/slow` ni to'xtatganda ichki xizmat (CORS bilan birga) bekor bo'ladi va 408 javob `access-control-allow-origin` header'isiz ketadi. Bu mijoz brauzerida "CORS xatosi"ga o'xshab ko'rinadi va haqiqiy sababni yashiradi. Biz buni sinab ko'rdik: avvalgi tartibda 408 javobida bu header yo'q edi, hozirgi tartibda bor.

Yana bir nozik joy: `Router::layer` va `route_layer` faqat **mavjud** marshrutlarga tegadi. `layer` chaqirilgandan keyin qo'shilgan marshrutlar middleware olmaydi, shuning uchun avval marshrutlar, oxirida layer yoziladi. `layer` fallback'ni ham o'raydi, `route_layer` esa faqat mos kelgan marshrutni. Starter topshiriqda aynan shu farq: `layer(require_key)` `/health` va noma'lum yo'llarni ham 401 qiladi.

### Tip xatolari va Infallible

Tower layer'lari tipda ishlaydi, shuning uchun xatolar noqulay. Quyidagi tartib kompilyatsiya bo'lmaydi: `from_fn(request_id)` tashqarida, undan keyin `CorsLayer`, keyin `TraceLayer` va `TimeoutLayer` hammasi bitta `ServiceBuilder`da:

```rust
ServiceBuilder::new()
    .layer(middleware::from_fn(request_id))
    .layer(
        CorsLayer::new()
            .allow_origin("https://dashboard.example".parse::<HeaderValue>().unwrap())
            .allow_methods([Method::GET, Method::POST]),
    )
    .layer(
        TraceLayer::new_for_http()
            .make_span_with(DefaultMakeSpan::new().level(Level::INFO))
            .on_response(DefaultOnResponse::new().level(Level::INFO)),
    )
    .layer(TimeoutLayer::with_status_code(
        StatusCode::REQUEST_TIMEOUT,
        Duration::from_millis(500),
    ))
```

```text
error[E0277]: the trait bound `FromFn<fn(_, Next) -> _ {request_id}, (), _, _>: Service<_>` is not satisfied
   --> src/bin/r078_server.rs:107:13
    |
106 |           .layer(
    |            ----- required by a bound introduced by this call
107 | /             ServiceBuilder::new()
108 | |                 .layer(middleware::from_fn(request_id))
...   |
    |
    = note: required for `...` to implement `Service<...>`
```

Xabar `from_fn(request_id)` ni ayblaydi, haqiqiy sabab esa undan ichkaridagi zanjirda. tower-http'ning `Cors<S>` o'z o'rniga, javob body tipi `Default` bo'lishini talab qiladi (`ResBody: Default`), `TraceLayer` esa body'ni o'z tipiga o'raydi, shu sabab `Cors<Trace<...>>` `Service` bo'la olmaydi. Chiqish yo'li: `Router::layer` har chaqirilganda tipni umumiy `Route` ga keltiradi, shuning uchun serverda `Trace` va `Timeout` bitta `ServiceBuilder`da, `CorsLayer` va `request_id` esa undan keyin alohida `.layer(...)` chaqiruvlarida berilgan (ular tashqarida bo'ladi). Umumiy saboq: tower xatolari uzun va to'g'ridan-to'g'ri sababni ko'rsatmaydi. Layer qo'shganingizda kodni kichik qadamlarda kompilyatsiya qiling, shunda xato oxirgi qo'shilgan layer'dan kelganini bilasiz.

Ikkinchi cheklov: axum hamma xizmatdan `Error = Infallible` talab qiladi. Ya'ni xato bo'lishi mumkin bo'lgan tower layer'larini (masalan, `tower::timeout::TimeoutLayer` xato qaytaradi) to'g'ridan-to'g'ri ulab bo'lmaydi: ularning xatosini javobga aylantiruvchi `HandleErrorLayer` kerak. tower-http'ning `TimeoutLayer`i esa xato o'rniga o'zi `408` javob yasaydi, shuning uchun bu muammo yo'q: bu tower-http'ni tanlashning amaliy sabablaridan biri. `TimeoutLayer::new` tower-http 0.6.7 dan eskirgan (deprecated), 0.7 da ham shunday: `with_status_code(status, duration)` ishlatiladi.

## Misol: autentifikatsiya va vaqt o'lchash

`require_key` middleware'i yuqoridagi serverda eng sodda ko'rinishda. U `State<ApiKey>` oladi, header'ni solishtiradi va yoki `next.run(req)` ni chaqiradi, yoki `401` qaytaradi. Bu faqat o'quv misoli: haqiqiy servisda kalit solishtirish doimiy vaqtli bo'lishi, foydalanuvchini bazadan topish kerak (84-dars). `timing` middleware'i javob yo'lida ishlaydi: `Instant::now()` ni `next.run` dan oldin oladi, keyin `elapsed()` ni javob header'iga yozadi. Topshiriqda ikkalasini to'g'ri tartibda ulaysiz.

```mermaid
flowchart LR
    R[So'rov] --> A[request_id]
    A --> C[CorsLayer]
    C --> T[TraceLayer]
    T --> O[TimeoutLayer]
    O --> K[require_key: faqat /devices]
    K --> H[Handler]
    H -.javob.-> K
    K -.-> O
    O -.-> T
    T -.-> C
    C -.-> A
    A -.-> Q[Javob]
```

Diagrammadagi har qadam o'z "kirish" va "chiqish" kodiga ega: so'rov o'ngga o'tadi, javob orqaga qaytadi. `K` short-circuit qilsa, javob darhol shu nuqtadan qaytadi va `H` ishlamaydi, lekin undan tashqaridagi hamma layer (timeout, trace, cors, request id) o'z ishini bajaradi.

## Qachon qo'llamaslik kerak

- **Biznes mantiqni middleware'ga yashirish.** Middleware tashqi, har so'rovga tegishli ishlar uchun (log, auth, timeout). Faqat bitta handler uchun kerak bo'lgan tekshiruv extractor yoki oddiy funksiya bo'lishi kerak: u handler imzosida ko'rinadi. Aks holda "nega bu endpoint 403 qaytardi" degan savolga javobni layer zanjirida qidirasiz.
- **Hamma narsani `Router::layer` bilan alohida-alohida yozish.** Beshta `.layer(...)` ketma-ketligida tartibni o'qish qiyin. `ServiceBuilder` yuqoridan pastga o'qiladi va axum hujjati ham shuni tavsiya qiladi.
- **Har so'rovda og'ir ish qiladigan `from_fn` middleware'i.** Middleware har so'rovda ishlaydi: body'ni to'liq o'qish, bazaga so'rov yoki katta nusxa olish butun servisni sekinlashtiradi. Body o'qish kerak bo'lsa, uni ehtiyotkorlik bilan qiling (76-dars: body bir marta o'qiladi va 2 MB limit bor).
- **Layer tartibini taxmin qilish.** Tartib natijaga ta'sir qiladi (CORS va timeout misoli). Taxminga tayanmasdan, tartibni sinab ko'ring (kichik test yoki curl) va qaror sababini izohda yozing.
- **Qo'lda `Service` yozish.** Hamma oddiy middleware `from_fn` bilan yoziladi. `Service`/`Layer`ni qo'lda amalga oshirish faqat `poll_ready` kerak bo'lganda (backpressure, o'z concurrency limit'i) yoki kutubxona sifatida chiqarganda oqlanadi.

## Boshqa tillar bilan: Express, NestJS va Go

Express middleware'i `(req, res, next)` funksiyasi va `app.use` tartibi bilan belgilanadi. Xato holati alohida `(err, req, res, next)` imzosi va u oxirida ro'yxatdan o'tadi. Tower'da xato ham, javob ham bitta `Result` ichida va tartib tipda saqlanadi: uni boshqa fayldan buzib bo'lmaydi. NestJS'da guard, interceptor va pipe turli bosqichlar, ularning tartibi framework hujjatida qat'iy belgilangan. tower'da bunday bosqichlar yo'q: hamma narsa bitta abstraksiya (`Service`) va tartibni o'zingiz belgilaysiz.

Go'da middleware `func(http.Handler) http.Handler` shakli: aynan tower'dagi `Layer` g'oyasi, faqat dinamik. `http.Handler` interfeysi javob uchun `ResponseWriter` ga yozadi; backpressure tushunchasi yo'q (server har so'rovga goroutine ochadi, cheklov uchun semafor qo'lda yoziladi). tower'ning `poll_ready` bu cheklovni tip tizimiga kiritadi, lekin buning narxi murakkablik: oddiy servis uchun bu ko'pincha kerak emas, va aynan shu sababli axum `from_fn` ni beradi.

## Xulosa

- `Service` so'rovdan javob qaytaruvchi komponent; `poll_ready` bilan tayyorlikni va backpressure'ni bildiradi, `call` esa faqat `Ready` dan keyin chaqiriladi.
- `Layer` xizmatni o'rab yangi xizmat yasaydi; `ServiceBuilder` layer'larni yuqoridan pastga yig'adi: birinchi qo'shilgan eng tashqarida. `Router::layer` ketma-ket chaqirilsa, oxirgisi eng tashqarida.
- axum'da oddiy middleware `from_fn`/`from_fn_with_state` bilan yoziladi. `next.run(req)` chaqirilmasa, zanjir uziladi (short-circuit).
- `layer` hamma marshrut va fallback'ni, `route_layer` faqat mos kelgan marshrutni o'raydi; ikkalasi faqat mavjud marshrutlarga ta'sir qiladi.
- tower-http'ning `TraceLayer`, `TimeoutLayer`, `CorsLayer` tayyor yechimlar; tartib natijani o'zgartiradi (timeout ichidagi CORS 408 javobida header bermaydi).
- axum `Error = Infallible` talab qiladi; xato qaytaradigan layer'lar `HandleErrorLayer` bilan o'raladi. Tip xatolari uzun va sababi chuqurda: layer'larni birin-ketin qo'shib kompilyatsiya qiling.
