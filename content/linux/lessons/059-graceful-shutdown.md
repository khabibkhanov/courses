---
n: 59
slug: graceful-shutdown
title: "Graceful shutdown: SIGTERM, Node.js va Kubernetes"
summary: "Servisni to'g'ri to'xtatish: docker stop, Kubernetes pod'ni o'chirish va systemd stop bir xil sxemada ishlaydi (SIGTERM, kutish muddati, SIGKILL). Signal kimga yetadi: konteynerda ilova PID 1 bo'lsa kernel handler'siz signal'ni tashlab yuboradi, sh -c va npm start o'rtada turib signal'ni yutadi, tini esa uni bolaga uzatadi va zombie'larni yig'adi. Node.js'da server.close(), keep-alive ulanishlar va kutish byudjeti (preStop + drain <= terminationGracePeriodSeconds). Real unshare --pid tajribalari, os.Kernel modelida PID 1 qoidalari va muddat hisoblovchi mashq."
duration: 60
sources:
  - id: node-process
    note: "process.on('SIGTERM'/'SIGINT'), signal event'lari va ularning cheklovlari (SIGKILL, SIGUSR1)"
  - id: k8s-pod-lifecycle
    note: "Pod termination: terminationGracePeriodSeconds (default 30 s), preStop hook, TERM PID 1 ga, muddatdan keyin KILL, EndpointSlice'dan olib tashlash bir vaqtda"
  - id: man-systemd-kill
    note: "KillMode=, KillSignal=, SendSIGKILL=, TimeoutStopSec= bilan birga SIGTERM keyin SIGKILL tartibi"
  - id: tini
    note: "tini: signal'larni bolaga uzatish, zombie'larni yig'ish, -g (jarayon guruhiga signal), -s (subreaper)"
quiz:
  - q: "Konteynerda `CMD node server.js` (exec shakli) bor, `docker stop` hamisha aniq 10 soniya oladi va exit code 137. Ilovada `process.on('SIGTERM')` yo'q. Nega 137?"
    options:
      - "Docker SIGTERM'ni yubormaydi, faqat SIGKILL yuboradi"
      - "Node.js SIGTERM'ni ushlamaydi, shuning uchun jarayon darhol o'ladi va kod 143 bo'ladi"
      - "Ilova PID 1: handler'siz SIGTERM kernel tomonidan tashlab yuboriladi, 10 soniyadan keyin SIGKILL (128+9=137) yuboriladi"
      - "SIGTERM yetib bordi, ammo ilova xotira yetishmasligidan OOMKilled bo'ldi"
    answer: 2
    explain: "PID 1 ga faqat u o'zi handler o'rnatgan signal'lar yetkaziladi. Handler yo'q, SIGTERM e'tiborsiz qoladi (real tajribada Node.js PID 1 sifatida TERM ga ham, INT ga ham javob bermadi), runtime kutish muddatidan keyin SIGKILL yuboradi. Xuddi shu ilova PID 1 bo'lmasa, SIGTERM'dan darhol o'lardi (143). OOM bo'lsa Reason `OOMKilled` ko'rinardi va 10 s kutish bo'lmasdi."
  - q: "Dockerfile'da `CMD npm start`. Pod o'chirilganda ilovaning shutdown handler'i hech qachon log yozmaydi. Eng ehtimolli sabab?"
    options:
      - "npm va ichki `sh -c` signal'ni ilovaga uzatmaydi: PID 1 (npm) o'ladi yoki signal o'rtada qoladi, ilova esa SIGKILL oladi"
      - "Kubernetes SIGTERM'ni faqat Deployment o'chirilganda yuboradi, pod o'chirilganda emas"
      - "Node.js handler'lari faqat `process.exit()` bilan ishlaydi"
      - "SIGTERM faqat oxirgi konteynerga yuboriladi"
    answer: 0
    explain: "`npm start` va `sh -c` o'rtada turadigan jarayonlar. Real tajribada npm PID 1 bo'lganda ilova 'SIGTERM keldi' deb yozmadi: PID 1 chiqib ketgach namespace ichidagi hamma jarayon SIGKILL oladi. Yechim: `CMD [\"node\", \"server.js\"]` (to'g'ridan-to'g'ri), shell kerak bo'lsa `exec node ...`, yoki tini kabi init."
  - q: "`terminationGracePeriodSeconds: 30`, `preStop: sleep 20`, ilovaning SIGTERM'dan keyingi drain vaqti 15 soniya. Natija?"
    options:
      - "Graceful: preStop va drain alohida hisoblanadi, har biriga 30 soniya"
      - "Graceful: 20 soniyalik preStop grace period'ga kirmaydi"
      - "Ilova 15 soniyada chiqadi va 0 qaytaradi, chunki SIGTERM darhol yuboriladi"
      - "SIGKILL: grace period preStop bilan birga sanaladi, SIGTERM 20-soniyada yuboriladi va 10 soniya qoladi, 15 soniya drain sig'maydi (exit 137)"
    answer: 3
    explain: "Kubernetes hujjati bo'yicha preStop avval ishlaydi va SIGTERM undan keyin yuboriladi; umumiy kutish muddati bitta. 20 + 15 = 35 > 30, shuning uchun 30-soniyada SIGKILL. Yechim: `terminationGracePeriodSeconds` ni oshirish yoki preStop/drain'ni qisqartirish."
  - q: "Node.js serverida SIGTERM handler'ida `server.close()` chaqirildi, lekin jarayon tugamayapti va 30 soniyadan keyin SIGKILL oladi. Eng ehtimolli sabab?"
    options:
      - "`server.close()` faqat SIGINT bilan ishlaydi"
      - "Hali tugamagan ulanishlar, intervallar yoki ochiq resurslar (DB pool, queue consumer) event loop'ni tirik ushlab turibdi"
      - "Kernel SIGTERM'ni ikkinchi marta yuborishni talab qiladi"
      - "`server.close()` jarayonni darhol o'ldiradi, shuning uchun muammo boshqa joyda"
    answer: 1
    explain: "Node.js event loop'da faol handle bor ekan chiqmaydi. `server.close()` yangi ulanishni to'xtatadi va (Node 19+) idle keep-alive ulanishlarni yopadi, lekin ishlayotgan so'rovlar, `setInterval`, DB pool va queue consumer'lar alohida yopilishi kerak. Qolgan handle'larni `why-is-node-running` kabi vosita yoki `process.getActiveResourcesInfo()` ko'rsatadi; kutish muddati uchun `unref()` qilingan taymer ham kerak."
  - q: "Kubernetes'da pod o'chirilmoqda. Load balancer bir necha soniya hali ham yangi so'rovlarni shu pod'ga yuboryapti, ilova esa SIGTERM'dan keyin darhol ulanishlarni rad qilmoqda va 502 chiqmoqda. Nima sodir bo'lyapti va nima qilish kerak?"
    options:
      - "Pod'ni endpoint'lardan olib tashlash SIGTERM yuborish bilan bir vaqtda boshlanadi va tarmoqqa tarqalishi vaqt oladi: preStop'da qisqa kutish (yoki handler'da kichik pauza) yangi so'rovlar to'xtaguncha pod'ni tirik ushlaydi"
      - "Kubernetes noto'g'ri ishlayapti, bu bug"
      - "SIGTERM'ni umuman ushlamaslik kerak"
      - "`terminationGracePeriodSeconds: 0` qo'yish kerak"
    answer: 0
    explain: "Control plane pod'ni EndpointSlice'dan olib tashlashni kubelet shutdown boshlagan bir paytda boshlaydi, lekin balansirovshchiklar va kube-proxy buni biroz keyin ko'radi (hujjat ikkalasi bir vaqtda ketishini aytadi). Natijada SIGTERM'dan keyin ham so'rov kelishi mumkin. Odatiy yechim: preStop'da qisqa `sleep`, so'ng drain. Grace 0 esa darhol SIGKILL degani."
  - q: "systemd unit `Type=simple`, `KillMode=control-group` (default), `TimeoutStopSec` berilmagan. `systemctl stop` qanday ishlaydi?"
    options:
      - "Faqat asosiy jarayonga SIGKILL yuboriladi"
      - "Unit'ning hamma jarayonlariga SIGTERM yuboriladi, `TimeoutStopSec` (default 90 s, DefaultTimeoutStopSec) ichida chiqmaganlariga SIGKILL"
      - "Hech narsa yuborilmaydi, systemd faqat unit holatini o'zgartiradi"
      - "SIGHUP yuboriladi va jarayon konfiguratsiyani qayta o'qiydi"
    answer: 1
    explain: "systemd.kill(5): avval KillSignal (default SIGTERM), keyin muddat tugasa SIGKILL (SendSIGKILL=yes). `control-group` rejimida unit cgroup'idagi hamma jarayon nishon. Timeout ko'rsatilmasa DefaultTimeoutStopSec (systemd-system.conf'da 90 s) ishlatiladi. Docker (10 s) va Kubernetes (30 s) bilan bir xil sxema, faqat default muddatlar farq qiladi."
task:
  title: "Shutdown muddati hisoblagichi"
  prompt: |
    Kubernetes'da pod o'chirilganda vaqt `0` dan sanaladi. Avval `preStop` hook ishlaydi (`preStop` soniya), keyin ilovaga SIGTERM yuboriladi. Umumiy muddat `grace` soniya, undan keyin SIGKILL. `shutdown(c)` funksiyasini yozing, u `Outcome` qaytaradi:

    - `handler: true` (ilova SIGTERM'ni ushlaydi va `drain` soniya ichida yopiladi): `preStop + drain <= grace` bo'lsa `{ exitCode: 0, endsAt: preStop + drain, graceful: true }`, aks holda SIGKILL `grace` da: `{ exitCode: 137, endsAt: grace, graceful: false }`.
    - `handler: false` va `pid1: false`: SIGTERM default harakat bilan darhol o'ldiradi: `{ exitCode: 143, endsAt: preStop, graceful: false }`.
    - `handler: false` va `pid1: true`: kernel SIGTERM'ni tashlaydi, SIGKILL `grace` da: `{ exitCode: 137, endsAt: grace, graceful: false }`.

    Hamma holatda `preStop < grace` deb hisoblang.
  lang: ts
  starter: |
    type Case = { grace: number; preStop: number; drain: number; handler: boolean; pid1: boolean };
    type Outcome = { exitCode: number; endsAt: number; graceful: boolean };

    function shutdown(c: Case): Outcome {
      // TODO: handler / pid1 holatlariga qarab natijani hisoblang
      return { exitCode: 0, endsAt: c.preStop + c.drain, graceful: true };
    }

    console.log(shutdown({ grace: 30, preStop: 5, drain: 10, handler: true, pid1: true }));
    console.log(shutdown({ grace: 30, preStop: 5, drain: 10, handler: false, pid1: true }));
  solution: |
    type Case = { grace: number; preStop: number; drain: number; handler: boolean; pid1: boolean };
    type Outcome = { exitCode: number; endsAt: number; graceful: boolean };

    function shutdown(c: Case): Outcome {
      if (c.handler) {
        const done = c.preStop + c.drain;
        return done <= c.grace
          ? { exitCode: 0, endsAt: done, graceful: true }
          : { exitCode: 137, endsAt: c.grace, graceful: false };
      }
      if (!c.pid1) return { exitCode: 143, endsAt: c.preStop, graceful: false };
      return { exitCode: 137, endsAt: c.grace, graceful: false };
    }

    console.log(shutdown({ grace: 30, preStop: 5, drain: 10, handler: true, pid1: true }));
    console.log(shutdown({ grace: 30, preStop: 5, drain: 10, handler: false, pid1: true }));
  solutionNotes: |
    - Muddat bitta: preStop va drain bir xil `grace` byudjetidan sarflanadi. Shuning uchun uzun `preStop: sleep` drain uchun vaqtni kamaytiradi.
    - `143 = 128 + 15` (SIGTERM bilan o'lish) va `137 = 128 + 9` (SIGKILL) 57-darsdagi qoida. Handler'siz, PID 1 bo'lmagan ilova SIGTERM'dan darhol o'ladi: bu graceful emas, lekin tez.
    - PID 1 bo'lib handler'siz qolish eng yomon holat: signal e'tiborsiz va butun muddat sarflanadi, keyin SIGKILL. Deploy shu muddatga sekinlashadi.
    - Chegara holati: `preStop + drain === grace` graceful hisoblanadi (`<=`). Real tizimda bunday tor byudjetga tayanmang.
  checklist:
    - "`handler: true` holatida `preStop + drain` va `grace` solishtiriladi (`<=`)"
    - "SIGKILL holatida `endsAt` aynan `grace`"
    - "Handler'siz, PID 1 bo'lmagan ilova 143 bilan `preStop` da tugaydi"
    - "Handler'siz PID 1 holati 137 beradi va muddatni to'liq sarflaydi"
---

## Muammo

Deploy paytida mijozlar vaqti-vaqti bilan `502 Bad Gateway` yoki `ECONNRESET` oladi. Navbat ishchisi (worker) bajarayotgan vazifa o'rtasida uziladi va to'liq bajarilmagan qoladi. `docker stop` aniq 10 soniya oladi, `kubectl delete pod` esa pod'ni 30 soniya "Terminating" holatida ushlab turadi, so'ng oxirgi holat `Exit Code: 137`. Node.js'da `process.on('SIGTERM')` yozilgan, lekin logda handler hech qachon ko'rinmaydi.

Bularning hammasi bitta savolga olib keladi: servisga "to'xta" deyilganda nima sodir bo'ladi va ilova yopilishga ulguradimi? Oldingi ikki darsda signal va handler mexanizmini ko'rdik (57, 58). Bu darsda ularni production'dagi eng muhim holatga qo'llaymiz: **graceful shutdown**, ya'ni jarayonni yangi ish qabul qilmaydigan, boshlangan ishni tugatadigan va resurslarni yopadigan tarzda to'xtatish. Asosiy murakkablik signalning o'zida emas, uning kimga yetishida: konteynerda ilova PID 1 bo'lsa, qoidalar o'zgaradi.

## Asosiy g'oya

### Hamma joyda bir sxema

Docker, Kubernetes va systemd jarayonni to'xtatishda bir xil kelishuvga amal qiladi: avval SIGTERM yuborib so'raydi, kutish muddati beradi, muddat tugasa SIGKILL bilan majburlaydi.

| Tizim | Birinchi signal | Kutish muddati | Keyin |
| --- | --- | --- | --- |
| `docker stop` | SIGTERM (yoki image'dagi `STOPSIGNAL`) | `-t` bilan sozlanadi (default 10 s) | SIGKILL |
| Kubernetes pod | SIGTERM (PID 1 ga), oldin `preStop` hook | `terminationGracePeriodSeconds` (default 30 s) | SIGKILL |
| systemd | `KillSignal=` (default SIGTERM) | `TimeoutStopSec=` (default 90 s) | SIGKILL (`SendSIGKILL=yes`) |

SIGTERM ushlanadigan signal, shuning uchun ilova yopilishga tayyorlanishi mumkin. SIGKILL ushlanmaydi (57-dars): undan keyin faqat kernel tozalaydi. Graceful shutdown shu ikki signal orasidagi oynada bajariladigan ish.

### Graceful shutdown bosqichlari

To'g'ri to'xtatish tartibi ko'p servislarda bir xil:

1. **Yangi ishni to'xtatish.** HTTP server yangi ulanish qabul qilmaydi, readiness tekshiruvi "tayyor emas" deydi, worker navbatdan yangi vazifa olmaydi.
2. **Boshlangan ishni tugatish (drain).** Ishlayotgan so'rovlar javob beradi, joriy vazifa bajariladi va tasdiqlanadi (ack).
3. **Resurslarni yopish.** DB pool, Redis ulanishi, navbat consumer'i, log buferi: tartib bilan, bog'liqligiga qarab.
4. **Chiqish.** Event loop bo'shaydi yoki `process.exit(0)`. Kutish muddati tugashidan oldin.

Muhim: muddat chegaralangan. 1-3 qadamlar uchun byudjet `terminationGracePeriodSeconds` yoki `docker stop -t`. Ilovada ham o'z ichki taymeri bo'lishi kerak: drain tugamasa, majburan chiqish va xatoni logga yozish, hamma narsani SIGKILL'ga topshirib osilib turishdan yaxshi.

### Signal kimga yetadi: PID 1

Kubernetes va Docker signal'ni konteynerning birinchi jarayoniga, ya'ni konteyner PID namespace'idagi PID 1 ga yuboradi. Kernel qoidasi (57-dars, `kill(2)` va `pid_namespaces(7)`): PID 1 ga boshqa jarayonlardan faqat u o'zi handler o'rnatgan signal'lar yetkaziladi. Ota namespace'dan ham shunday, faqat SIGKILL va SIGSTOP majburan yetkaziladi. Handler'siz PID 1 uchun SIGTERM ning default harakati (Term) ishlamaydi, signal jim tashlab yuboriladi.

Bundan uch amaliy oqibat kelib chiqadi:

- Ilova to'g'ridan-to'g'ri PID 1 bo'lsa, SIGTERM handler'i **shart**. Handler'siz u signalga javob bermaydi.
- Ilova oldida boshqa jarayon (`sh -c`, `npm start`) PID 1 bo'lsa, ular signalni bolaga uzatmasa, ilova signal olmaydi. Shell'ning `exec` buyrug'i yoki exec shakli (`CMD ["node", "server.js"]`) buni hal qiladi.
- PID 1 o'lsa, kernel namespace ichidagi qolgan hamma jarayonga SIGKILL yuboradi. Shell o'lib, ilova hali drain qilayotgan bo'lsa, ilova hech narsa sezmasdan o'ladi.

Shuningdek PID 1 yetim (orphan) jarayonlarni qabul qiladi va ularni `wait()` bilan yig'ishi kerak, aks holda zombie'lar to'planadi (20-darsda batafsil). Oddiy ilova bu vazifaga mo'ljallanmagan. Buning uchun **tini** kabi kichik init bor: u PID 1 bo'ladi, ilovani bolasi sifatida ishga tushiradi, signal'larni (SIGTERM, SIGINT) bolaga uzatadi, zombie'larni yig'adi va bolaning exit code'i bilan chiqadi. `docker run --init` image'ga tini kabi init qo'shadi.

## Chuqurroq: Kubernetes vaqt jadvali va Node.js

### Pod o'chirilish tartibi

Kubernetes hujjatidagi tartib (pod termination flow) sodda: pod "Terminating" deb belgilanadi va muddat hisoblanishi boshlanadi (default 30 s). Kubelet `preStop` hook bo'lsa uni ishga tushiradi, tugagach container runtime orqali PID 1 ga SIGTERM yuboriladi. Shu bilan bir vaqtda control plane pod'ni Service'ning EndpointSlice'laridan olib tashlashni boshlaydi. Muddat tugasa va konteynerlar hali ishlayotgan bo'lsa, SIGKILL.

```mermaid
sequenceDiagram
    participant U as "kubectl delete pod"
    participant API as "API server"
    participant CP as "endpoints controller"
    participant K as "kubelet"
    participant A as "ilova (PID 1)"
    U->>API: "o'chirish, muddat = 30 s"
    API->>K: "pod Terminating"
    API->>CP: "pod Terminating"
    par kubelet
        K->>A: "preStop hook"
        K->>A: "SIGTERM"
    and control plane
        CP->>CP: "EndpointSlice'dan olib tashlash"
    end
    Note over A: "drain: so'rovlarni tugatish, resurslarni yopish"
    A-->>K: "exit 0"
    K->>API: "pod o'chirildi"
    Note over K,A: "30 s o'tsa va ilova hali ishlasa: SIGKILL"
```

Ikkita nozik joy bor. Birinchisi, **muddat bitta**: `preStop` ham, drain ham shu 30 soniyadan olinadi. `preStop: sleep 20` va drain 15 soniya bo'lsa, 35 > 30, SIGKILL keladi. Hujjatga ko'ra `preStop` hali ishlayotgan paytda muddat tugasa, kubelet 2 soniyalik bir martalik kengaytma so'raydi, shu bilan chegara ortiqcha cho'zilmaydi. Ikkinchisi, **endpoint'larni olib tashlash bilan SIGTERM parallel**: balansirovshchik yoki kube-proxy o'zgarishni biroz kechroq ko'radi, shu sababli SIGTERM'dan keyin ham yangi so'rov kelishi mumkin. Ilova SIGTERM'da darhol ulanishlarni rad qilsa, shu so'rovlar 502 oladi. Mashhur yechim: `preStop` da qisqa `sleep` (bir necha soniya) yoki handler'da kichik pauza, shundan keyin `server.close()`. Kerakli pauza uzunligi balansirovshchigingizga bog'liq, uni o'zingiz o'lchang.

### Node.js: nima to'g'ri ketma-ketlik

Node.js'da signal event loop orqali keladi (58-dars). Minimal to'g'ri handler: bir marta ishlaydi, yangi ulanishni to'xtatadi, ishlayotganini kutadi, kutish muddatini cheklaydi.

```ts
let closing = false;
function shutdown(sig: string) {
  if (closing) return;            // ikkinchi signal drain'ni buzmasin
  closing = true;
  server.close(async () => {      // yangi ulanish yo'q, idle keep-alive yopildi
    await db.end();               // resurslar, bog'liqlik tartibida
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 25_000).unref();  // grace period'dan qisqa
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
```

`server.close()` yangi ulanishni qabul qilishni to'xtatadi va callback hamma ulanish yopilganda chaqiriladi. Node.js 19 dan boshlab u idle keep-alive ulanishlarni ham yopadi (quyida v22 da tekshirildi); eski versiyalarda `server.closeIdleConnections()` alohida chaqirilardi, ishlayotgan so'rovlarni majburan uzish uchun esa `closeAllConnections()` bor. `unref()` taymer kutish muddatini beradi, lekin o'zi event loop'ni tirik ushlab turmaydi. Va `process.exit()` ni handler'da darhol chaqirmang: u kutayotgan yozuvlar va ochiq so'rovlarni tashlab ketadi.

## Misol: PID 1 qoidalari, wrapper'lar va real tajribalar

Birinchi laboratoriya PID 1 qoidasini ko'rsatadi. `init: false` bilan ilovaning o'zi PID 1 bo'ladi (konteynerdagi holat). Tashqaridan SIGTERM yuboramiz.

```os run
function trial(withHandler: boolean) {
  console.log(withHandler ? "handler bor:" : "handler yo'q:");
  const k = new os.Kernel({ init: false });
  k.spawn(function* api(sys) {
    let stop = false;
    if (withHandler) yield sys.signal("SIGTERM", function* () { stop = true; });
    while (!stop) yield sys.sleep(5);
    yield sys.write(1, "  api: SIGTERM keldi, toza chiqdim\n");
    return 0;
  }, { name: "api" });
  k.run({ maxSteps: 6 });
  k.kill(1, "SIGTERM");
  k.run({ maxSteps: 60 });
  const st = k.status(1);
  console.log(`  holat: ${st.state === "Z" || st.state === "X" ? "chiqdi" : "tirik"}`);
  console.log(k.logs.filter((l) => l.includes("---")).map((l) => "  " + l).join("\n"));
}
trial(false);
trial(true);
```

```text
handler yo'q:
  holat: tirik
  [pid   1] --- SIGTERM e'tiborsiz: PID 1 da handler yo'q ---
handler bor:
  api: SIGTERM keldi, toza chiqdim
  holat: chiqdi
  [pid   1] --- SIGTERM ---
```

Handler'siz PID 1 signalni jim tashlaydi (log'dagi `e'tiborsiz`), jarayon tirik qoladi va faqat SIGKILL uni to'xtata oladi. Handler bilan signal yetkazildi, ilova toza chiqdi. Bu model, lekin qoida real Linux'dagi `kill(2)` va `pid_namespaces(7)` bilan bir xil.

Ikkinchi laboratoriya konteynerning uch xil kirish nuqtasini taqqoslaydi. "runtime" jarayoni konteynerni yangi PID namespace'da ishga tushiradi, 12 birlikdan keyin SIGTERM yuboradi, 40 birlik kutadi, keyin SIGKILL. Ilova SIGTERM'dan keyin 8 birlik drain qiladi.

```os run
const app = function* (sys: any) {
  let stop = false;
  yield sys.signal("SIGTERM", function* () { stop = true; });
  while (!stop) yield sys.sleep(5);
  yield sys.write(1, "    [node] SIGTERM: ulanishlar yopildi, DB pool yopildi\n");
  yield sys.sleep(8);
  yield sys.write(1, "    [node] toza chiqdim\n");
  return 0;
};
const shell = function* (sys: any) { yield sys.fork(app, "node"); yield sys.wait(); return 0; };
const shellExec = function* (sys: any) { yield sys.exec(app, [], "node"); };
const tini = function* (sys: any) {
  const child = yield sys.fork(app, "node");
  yield sys.signal("SIGTERM", function* (s: any, sig: number) { yield s.kill(child, sig); }, { restart: true });
  const st = yield sys.wait();
  return st.code ?? 128 + st.signal;
};

function container(label: string, entry: any, grace = 40) {
  console.log(label);
  const k = new os.Kernel();
  k.spawn(function* runtime(sys) {
    const c = yield sys.clone(entry, { newpid: true, name: "PID1" });
    yield sys.sleep(12);
    yield sys.write(1, "  [runtime] SIGTERM -> PID 1\n");
    yield sys.kill(c, "SIGTERM");
    let waited = 0, st = 0;
    while (waited < grace) {
      yield sys.sleep(5);
      waited += 5;
      st = yield sys.waitpid(c, { nohang: true });
      if (st !== 0) break;
    }
    if (st === 0) {
      yield sys.write(1, `  [runtime] ${grace} birlik o'tdi: SIGKILL\n`);
      yield sys.kill(c, "SIGKILL");
      st = yield sys.waitpid(c);
    }
    yield sys.write(1, `  [runtime] container tugadi: ${JSON.stringify(st)}\n`);
    return 0;
  }, { name: "runtime" });
  k.run();
}
container("1) shell wrapper (sh -c 'node app.js'):", shell);
container("2) exec node app.js (node = PID 1):", shellExec);
container("3) tini PID 1, node uning bolasi:", tini);
```

```text
1) shell wrapper (sh -c 'node app.js'):
  [runtime] SIGTERM -> PID 1
  [runtime] 40 birlik o'tdi: SIGKILL
  [runtime] container tugadi: {"pid":3,"signal":9,"core":false}
2) exec node app.js (node = PID 1):
  [runtime] SIGTERM -> PID 1
    [node] SIGTERM: ulanishlar yopildi, DB pool yopildi
    [node] toza chiqdim
  [runtime] container tugadi: {"pid":3,"code":0}
3) tini PID 1, node uning bolasi:
  [runtime] SIGTERM -> PID 1
    [node] SIGTERM: ulanishlar yopildi, DB pool yopildi
    [node] toza chiqdim
  [runtime] container tugadi: {"pid":3,"code":0}
```

Birinchi holatda shell PID 1: handler'i yo'q, SIGTERM tashlandi, ichidagi `node` hech narsa sezmadi. Muddat tugagach SIGKILL shell'ni o'ldirdi va kernel namespace'dagi `node` ga ham SIGKILL yubordi: `[node]` qatorlari yo'q, tozalash bajarilmadi. Ikkinchi holatda `exec` shell'ni ilovaning o'zi bilan almashtirdi, ilova PID 1 va handler'i bor. Uchinchi holatda tini signalni bolaga uzatdi, kutdi va bolaning exit code'i (0) bilan chiqdi. Real Linux'da tini bundan tashqari zombie'larni yig'adi, modelda esa bu qism ko'rsatilmagan.

### Real tajribalar

Xuddi shu uchlikni real Linux'da `unshare --pid --fork --mount-proc` bilan tekshirdik: ilova yangi PID namespace'da PID 1 bo'ladi, SIGTERM'ni namespace'dan tashqaridan (ota namespace'dan) `kill` bilan yubordik, 1 soniyadan keyin jarayon tirikligi tekshirildi. `nohandler.js` oddiy HTTP server, `app.js` esa yuqoridagi kabi SIGTERM handler'li server.

```bash
unshare --pid --fork --mount-proc node nohandler.js &   # node = PID 1
kill -TERM <node host PID>; sleep 1; kill -0 <node host PID>
```

```text
node handler'siz (PID 1):
  TERM -> tirik
  INT -> tirik
node handler bilan (PID 1):
  TERM -> o'ldi
sh -c 'node app.js; echo tugadi' (PID 1 = sh):
  TERM -> tirik
tini -- node nohandler.js:
  TERM -> o'ldi
```

Handler'siz Node.js PID 1 bo'lganda na SIGTERM'ga, na SIGINT'ga (Ctrl+C) javob berdi. Handler qo'shilgach o'ldi. `sh -c` PID 1 bo'lganda SIGTERM'ga javob bermadi. `tini -- node nohandler.js` esa handler'siz ilovani ham to'g'ri to'xtatdi: tini signalni ilovaga uzatdi, ilova PID 1 emas va default harakat (Term) ishladi. `/proc/<pid>/status` buni to'g'ridan-to'g'ri ko'rsatmaydi: handler'siz Node.js jarayonida ham `SigCgt: 0000000100004602`, ya'ni SIGINT (bit 1), SIGUSR1 (9), SIGSEGV (10), SIGTERM (14, `0x4000`) va 33-signal (32-bit) runtime'ning ichki handler'lari bilan ushlangan. Bu ichki handler signalni ilova mantiqi uchun emas, terminalni tiklab jarayonni signal bilan tugatish uchun o'rnatilgan, PID 1 bo'lganda esa baribir ishlamadi. Shuning uchun Node uchun SIGTERM bitiga emas, xatti-harakatga qarang: jarayonga SIGTERM yuborib, to'xtash va log'ni tekshiring. 58-darsdagi mashqdagi usul bilan maskalarni o'qing.

`npm start` ham xuddi shu muammoni beradi. Image'da `CMD npm start` bo'lganda npm PID 1, ilovaga signal o'z vaqtida yetmadi:

```text
PID 1: npm start
TERM -> o'ldi

> l59app@1.0.0 start
> node /tmp/l59/app.js

tinglayapti
npm error path /tmp/l59/npmapp
npm error command failed
npm error signal SIGTERM
npm error command sh -c node /tmp/l59/app.js
```

SIGTERM'dan keyin hamma narsa to'xtadi, lekin ilovaning handler logi (`SIGTERM keldi`) yo'q: ilova drain qilmadi. Logdan ko'rinishicha SIGTERM `sh -c` qatlamiga yetdi, ilovaga esa uzatilmadi. PID 1 (npm) chiqishi bilan kernel namespace'dagi qolgan jarayonlarni SIGKILL bilan tozaladi. Ilova to'g'ridan-to'g'ri ishga tushganda esa tartib to'g'ri. HTTP serverli ilovada ketma-ketlik (SIGTERM yuborilgandan keyin 1.5 soniyalik so'rov hali ishlab turgan paytda), real chiqish:

```text
node exit code: 0
tinglayapti
so'rov keldi
SIGTERM keldi: yangi ulanishlar to'xtatildi
so'rov tugadi
server yopildi
```

Ishlayotgan so'rov SIGTERM'dan keyin ham oxirigacha bajarildi, yangi ulanishlar rad etildi (shu paytda `curl` `connection refused`, kod 7, oldi), `server.close()` callback'i so'rov tugagach chaqirildi va jarayon 0 bilan chiqdi. Handler'siz xuddi shu server SIGTERM'dan darhol 143 bilan o'ldi.

Idle keep-alive ulanish bilan `server.close()` (Node.js v22.23.5): mijoz javob olgandan keyin ulanish ochiq qoladi, lekin server uni yopdi va `close` callback'i tez chaqirildi:

```text
mijoz: javob olindi, ulanish keep-alive'da ochiq
server.close() callback: tez (idle ulanish yopildi)
```

### Mashq: shutdown muddati hisoblagichi

Kubernetes qoidalarini kod bilan yozing: `preStop` va drain bitta muddatdan olinadi, handler'siz PID 1 butun muddatni sarflaydi va 137 oladi.

```os run
type Case = { grace: number; preStop: number; drain: number; handler: boolean; pid1: boolean };
type Outcome = { exitCode: number; endsAt: number; graceful: boolean };

function shutdown(c: Case): Outcome {
  // TODO: handler / pid1 holatlariga qarab natijani hisoblang
  return { exitCode: 0, endsAt: c.preStop + c.drain, graceful: true };
}

console.log(shutdown({ grace: 30, preStop: 5, drain: 10, handler: true, pid1: true }));
console.log(shutdown({ grace: 30, preStop: 5, drain: 10, handler: false, pid1: true }));
```

```os test
const eq = (a: Outcome, b: Outcome) => a.exitCode === b.exitCode && a.endsAt === b.endsAt && a.graceful === b.graceful;
check("handler bor va byudjetga sig'adi: 0 va preStop + drain", () => eq(shutdown({ grace: 30, preStop: 5, drain: 10, handler: true, pid1: true }), { exitCode: 0, endsAt: 15, graceful: true }));
check("drain sig'maydi: SIGKILL grace'da (137)", () => eq(shutdown({ grace: 30, preStop: 5, drain: 40, handler: true, pid1: true }), { exitCode: 137, endsAt: 30, graceful: false }));
check("uzun preStop byudjetni yeydi: 25 + 10 > 30", () => shutdown({ grace: 30, preStop: 25, drain: 10, handler: true, pid1: false }).exitCode === 137);
check("handler'siz PID 1: SIGTERM tashlanadi, SIGKILL grace'da", () => eq(shutdown({ grace: 60, preStop: 3, drain: 1, handler: false, pid1: true }), { exitCode: 137, endsAt: 60, graceful: false }));
check("handler'siz oddiy jarayon: SIGTERM'dan darhol 143", () => eq(shutdown({ grace: 30, preStop: 4, drain: 9, handler: false, pid1: false }), { exitCode: 143, endsAt: 4, graceful: false }));
check("chegara: preStop + drain === grace graceful", () => shutdown({ grace: 30, preStop: 10, drain: 20, handler: true, pid1: true }).graceful === true);
```

## Qachon qo'llamaslik kerak

Graceful shutdown ishonchlilik uchun yetarli emas. U rejali to'xtatishni (deploy, scale down, node drain) yumshatadi, lekin OOM kill, node'ning o'chib qolishi, `kill -9` yoki quvvat uzilishi vaqtida bajarilmaydi. Shu sababli ish idempotent yoki qayta urinishga chidamli bo'lishi kerak: navbat vazifasi tasdiqlanmasa qayta yetkaziladi, tranzaksiya yarim qolsa rollback bo'ladi. "Crash-only" yondashuv (har to'xtatish halokat deb hisoblanadi) graceful'dan ishonchli, graceful esa foydalanuvchi ko'radigan xatolarni kamaytiradi.

Uzun `terminationGracePeriodSeconds` deploy'ni sekinlashtiradi: pod muddatni to'liq sarflasa, har yangilash shuncha kutadi. Uni haqiqiy drain vaqtiga (o'lchangan p99 + zaxira) moslang, 10 daqiqa qo'ymang. Katta `preStop: sleep` ham shu byudjetdan oladi (yuqoridagi mashq).

Shutdown handler'ida og'ir mantiq qilmang: cheksiz kutish, tarmoqqa bog'liq chaqiruvlar (agar tashqi servis ishlamasa, drain ham tiqiladi). Hamma narsaga ichki timeout bering. Dev'da `SIGINT` (Ctrl+C) uchun ham xuddi shu funksiyani ishlatish qulay, lekin production'da SIGINT yuboruvchi yo'q, SIGTERM asosiy.

`tini` yoki `docker run --init` har holatda ham kerak emas: ilova to'g'ri signal handler'ga ega, bola jarayon ochmaydi va PID 1 sifatida to'g'ri ishlaydi. Lekin ilova `child_process`, `sh -c` yoki shell skriptlar bilan bola jarayonlar yaratsa (headless brauzer, ffmpeg, git), zombie'lar to'planadi va init foydali. Va oxirgi noto'g'ri tasavvur: "Kubernetes o'zi hal qiladi". Kubernetes faqat signal yuboradi va kutadi; ilova uni ushlamasa, 137 bilan SIGKILL oladi.

## Production'da

Deploy paytidagi xatolarni shutdown bilan bog'lash uchun avval o'lchang: SIGTERM kelgan vaqt va jarayon chiqqan vaqtni logga yozing (`shutdown boshlandi`, `shutdown tugadi, 3.2 s`). Exit code'larni o'qing: 0 - toza, 143 - SIGTERM bilan o'ldi (handler yo'q yoki handler `process.exit` qilmadi), 137 - SIGKILL (muddat yetmadi yoki signal PID 1 ga yetmadi, 57-dars). `kubectl describe pod` da `Last State: Terminated` va `Exit Code`, `docker inspect --format '{{.State.ExitCode}}'` ham shuni beradi.

Signal PID 1 ga yetadimi, buni konteyner ichida tekshiring: `kubectl exec <pod> -- grep -E 'Sig(Cgt|Ign)' /proc/1/status` va `SigCgt` ni ko'ring: SIGTERM biti (`0x4000`) yo'q bo'lsa ilova uni ushlamaydi. Istisno Node.js: u ichki handler tufayli bu bitni `process.on('SIGTERM')`siz ham yoqadi, shuning uchun Node uchun bit graceful shutdown ishlashini isbotlamaydi: haqiqiy `SIGTERM` yuborib (`kubectl delete pod` yoki `kill -TERM`) jarayon to'xtashini va shutdown log'ini tekshiring. `cat /proc/1/cmdline` PID 1 aslida kim ekanini ko'rsatadi: `sh -c ...` yoki `npm` chiqsa, kirish nuqtasini exec shakliga o'tkazing.

Byudjetni hisoblang: `terminationGracePeriodSeconds >= preStop + p99 drain + zaxira`. Servisingiz uchun yangi so'rov to'xtashini tekshiring (readiness probe va endpoint tarqalishi), preStop pauzasini balansirovshchigingizga moslang. systemd'da `TimeoutStopSec=` ni sozlang (default 90 s) va `KillMode=control-group` ni o'zgartirmang: bola jarayonlar ham tozalanadi. Image'da `STOPSIGNAL` bilan boshqa signal tanlash mumkin (masalan nginx uchun SIGQUIT graceful), shuning uchun ilovangiz qaysi signalni kutishini hujjatdan tekshiring.

## Xulosa

- Docker, Kubernetes va systemd bir xil ishlaydi: SIGTERM, kutish muddati (10 s, 30 s, 90 s default), SIGKILL. Graceful shutdown shu oynaga sig'ishi kerak: yangi ishni to'xtat, boshlanganini tugat, resurslarni yop, chiq.
- Konteynerda signal PID 1 ga yuboriladi. Handler'siz PID 1 SIGTERM'ni kernel darajasida tashlab yuboradi va jarayon SIGKILL'gacha tirik turadi. PID 1 chiqsa, qolgan hamma jarayon SIGKILL oladi.
- `sh -c`, `npm start` kabi o'rtadagi qatlamlar signalni uzatmaydi. Exec shakli (`CMD ["node", "server.js"]`), `exec node ...` yoki tini/`docker run --init` bilan hal qilinadi. tini zombie'larni ham yig'adi.
- Kubernetes'da `preStop` va drain bitta `terminationGracePeriodSeconds` byudjetidan olinadi. Endpoint'dan olib tashlash SIGTERM bilan parallel ketadi, shuning uchun qisqa pauza kerak bo'lishi mumkin.
- Node.js'da `server.close()` (v19+ idle ulanishlarni ham yopadi), resurslarni tartib bilan yopish va `unref()` qilingan ichki taymer. Handler'da darhol `process.exit()` yo'q.
- Diagnostika: exit code (0, 143, 137), `/proc/1/status` dagi `SigCgt`, `cat /proc/1/cmdline`, shutdown vaqtini logga yozish.
