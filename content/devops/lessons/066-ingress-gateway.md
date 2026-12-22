---
n: 66
slug: ingress-gateway
title: "Ingress va Gateway API"
summary: "Service L4 kirish beradi, HTTP bo'yicha yo'naltirish (host, path, header, TLS) esa Ingress yoki Gateway API vazifasi. Ingress faqat qoidalar to'plami: ularni controller (ingress-nginx, Traefik, Envoy asosidagi) o'qib proksini sozlaydi. Ingress API muzlatilgan, Gateway API (GatewayClass, Gateway, HTTPRoute) rollar bo'yicha ajratilgan va kengroq. Dars real klasterda controller'siz Ingress, kichik namespaced controller, Gateway API holatlari va CRD validatsiyasini ko'rsatadi."
duration: 70
sources:
  - id: k8s-ingress
    note: "Ingress: ingressClassName, IngressClass, pathType (Exact, Prefix element-wise, ImplementationSpecific), ko'p moslikda ustuvorlik, wildcard host, defaultBackend, Resource backend, Ingress API muzlatilgani"
  - id: gateway-api
    note: "Gateway API: GatewayClass, Gateway, HTTPRoute, GRPCRoute, parentRefs, allowedRoutes, rollar bo'yicha ajratish va HTTPRoute moslik ustuvorligi"
  - id: ingress-nginx-retirement
    note: "Ingress NGINX loyihasining to'xtatilishi va migratsiya"
  - id: gateway-api-httproute-types
    note: "HTTPRoute qoidalari ustuvorligi (match aniqligi bo'yicha tartib)"
quiz:
  - q: "Klasterda `kind: Ingress` obyekti bor, lekin hech qaysi Ingress controller o'rnatilmagan. `kubectl get ingress` nima ko'rsatadi va trafik ishlaydimi?"
    options:
      - "ADDRESS to'ladi: kube-proxy qoidalarni o'zi bajarib, trafik ishlaydi"
      - "ADDRESS bo'sh qoladi: controller'siz qoidalar amalga oshmaydi"
      - "Obyekt yaratilmaydi: controller yo'qligida API server uni rad etadi"
      - "ADDRESS bo'sh, lekin CoreDNS host qoidalarini o'qib yo'naltiradi"
    answer: 1
    explain: "Ingress API server'da oddiy ma'lumot sifatida saqlanadi. Controller yo'q bo'lsa hech kim uni o'qimaydi, shuning uchun ADDRESS bo'sh. Real klasterda (Traefik o'chirilgan k3s) aynan shunday: obyekt yaratildi, ADDRESS bo'sh, bir necha soniyadan keyin kichik controller ishga tushganda to'ldirildi."
  - q: "Ingress'da `path: /api` (`pathType: Prefix`). Qaysi so'rov yo'li shu qoidaga mos KELMAYDI?"
    options:
      - "`/api`"
      - "`/api/`"
      - "`/api/users`"
      - "`/apiv2`"
    answer: 3
    explain: "Prefix `/` bilan ajratilgan elementlar bo'yicha solishtiriladi: `/api` elementi `api`, `/apiv2` esa `apiv2`, ular teng emas. Oddiy satr prefiksi (`startsWith`) bu yerda xato beradi. `/api/` va `/api/users` mos keladi."
  - q: "Bir Ingress'da `/shop` (Prefix) va `/shop` (Exact) bor. So'rov `/shop`. Qaysi qoida tanlanadi?"
    options:
      - "Exact: uzunlik teng bo'lsa u ustun"
      - "Prefix: manifestda oldin yozilgan"
      - "Ikkalasi: trafik ikkiga bo'linadi"
      - "Hech biri: API bu juftlikni rad etadi"
    answer: 0
    explain: "Hujjat qoidasi: avval eng uzun mos kelgan path, uzunlik teng bo'lsa Exact tur Prefix'dan ustun. Yozilish tartibi hal qilmaydi."
  - q: "`*.example.test` host qoidasi qaysi `Host` sarlavhasiga mos keladi?"
    options:
      - "`example.test`, `api.example.test` va `a.b.example.test` nomlariga"
      - "Aynan bitta label qo'shilgan nomlarga, masalan `api.example.test` ga"
      - "`api.example.test` va `a.b.example.test`ga, `example.test`ga emas"
      - "`example.test` va `api.example.test`ga, `a.b.example.test`ga emas"
    answer: 1
    explain: "Hujjat jadvaliga ko'ra wildcard faqat bitta DNS label'ni qamrab oladi: `bar.foo.com` mos, `baz.bar.foo.com` va `foo.com` mos emas."
  - q: "Gateway API'da Gateway obyekti shu darsdagi klasterda `gatewayClassName: l66-none` bilan yaratildi, shunday GatewayClass yo'q. Gateway holati qanday?"
    options:
      - "`Programmed=True`, ADDRESS bo'sh: CRD o'rnatilgani controller uchun yetarli"
      - "Obyekt yaratilmaydi: API server mavjud bo'lmagan GatewayClass'ni rad etadi"
      - "`Accepted`/`Programmed` `Unknown`, ADDRESS bo'sh: boshqaradigan controller yo'q"
      - "`Accepted=True`, ADDRESS node IP'si bilan to'ladi: kube-proxy uni bajaradi"
    answer: 2
    explain: "Gateway API CRD'lari faqat sxema. Gateway'ning holatini GatewayClass'ni amalga oshiruvchi controller yozadi. Controller yo'q: shartlar `Unknown`, sabab `Pending`."
  - q: "HTTPRoute'da bir nechta qoida bir so'rovga mos keladi: bittasi `PathPrefix /v1` (header yo'q), ikkinchisi `Exact /v1/status`, uchinchisi `PathPrefix /v1/status` va 2 ta header. Spetsifikatsiya bo'yicha qaysi biri ustun?"
    options:
      - "`PathPrefix /v1`: kengroq yo'l boshqalardan oldin turadi"
      - "Header'li `PathPrefix /v1/status`: shartlari ko'proq"
      - "Birinchi yozilgan qoida: tartib ustunlikni belgilaydi"
      - "`Exact /v1/status`: Exact moslik Prefix'dan ustun"
    answer: 3
    explain: "Gateway API tartibi: 1) Exact path, 2) eng uzun Prefix, 3) method, 4) header soni, 5) query soni. Teng bo'lsa eng eski Route, keyin `{namespace}/{name}` alifbo tartibi, bitta Route ichida esa birinchi qoida."
task:
  title: "Ingress path moslashtirish"
  prompt: |
    `pickRule(rules, requestPath)` funksiyasini yozing. `rules` - `{ path, type }` ro'yxati, `type` `"Exact"` yoki `"Prefix"`. Funksiya g'olib qoidaning indeksini qaytaradi, hech qaysi mos kelmasa `-1` (default backend).

    Qoidalar (kubernetes.io Ingress hujjati):
    - `Exact`: so'rov yo'li path bilan to'liq va katta-kichik harfga sezgir tengligi (`/foo` va `/foo/` teng emas).
    - `Prefix`: `/` bo'yicha elementlarga bo'linadi va element-element solishtiriladi; oxiridagi `/` e'tiborga olinmaydi. `/aaa/bbb` `/aaa/bbbxyz` ga mos kelmaydi, `/` hamma yo'lga mos.
    - Bir nechta qoida mos kelsa: eng uzun `path` (satr uzunligi) g'olib; teng bo'lsa `Exact` `Prefix` dan ustun; hali teng bo'lsa birinchi.
  lang: ts
  starter: |
    type Rule = { path: string; type: "Exact" | "Prefix" };

    function matches(rule: Rule, req: string): boolean {
      // TODO: Prefix element-element solishtirilsin ("/aaa/bb" "/aaa/bbb" ga mos kelmasin)
      if (rule.type === "Exact") return rule.path === req;
      return req.startsWith(rule.path);
    }

    function pickRule(rules: Rule[], req: string): number {
      // TODO: eng uzun path, teng bo'lsa Exact ustun
      return rules.findIndex((r) => matches(r, req));
    }

    console.log(pickRule([{ path: "/", type: "Prefix" }, { path: "/aaa", type: "Prefix" }], "/aaa/ccc"));
  solution: |
    type Rule = { path: string; type: "Exact" | "Prefix" };

    const parts = (p: string) => p.split("/").filter(Boolean);

    function matches(rule: Rule, req: string): boolean {
      if (rule.type === "Exact") return rule.path === req;
      const a = parts(rule.path), b = parts(req);
      return a.length <= b.length && a.every((x, i) => x === b[i]);
    }

    function pickRule(rules: Rule[], req: string): number {
      let best = -1;
      rules.forEach((r, i) => {
        if (!matches(r, req)) return;
        if (best === -1) { best = i; return; }
        const b = rules[best];
        if (r.path.length > b.path.length || (r.path.length === b.path.length && r.type === "Exact" && b.type === "Prefix")) best = i;
      });
      return best;
    }

    console.log(pickRule([{ path: "/", type: "Prefix" }, { path: "/aaa", type: "Prefix" }], "/aaa/ccc"));
  solutionNotes: |
    - Prefix moslik `split("/")` va `filter(Boolean)` bilan elementlarga ajratiladi: bo'sh elementlar (oxirgi `/`, bosh `/`) tushib qoladi, shuning uchun `/foo/` `/foo` ga ham mos keladi va `/` hamma narsaga mos (bo'sh ro'yxat har qanday ro'yxatning prefiksi).
    - `startsWith` bilan `/aaa/bbb` `/aaa/bbbxyz` ga mos keladi, hujjatga ko'ra esa yo'q: element `bbb` va `bbbxyz` teng emas.
    - G'olibni tanlashda `>` qat'iy: teng uzunlik va tur bo'lsa birinchi yozilgan qoida qoladi. Exact faqat teng uzunlikda va Prefix'ga qarshi ustun.
    - Exact moslik oxirgi `/` ga sezgir (`/foo` va `/foo/` teng emas), Prefix esa sezgir emas. Bu asimmetriya hujjat jadvalidan.
  checklist:
    - "Prefix element-element solishtiriladi, `/aaa/bb` `/aaa/bbb` ga mos kelmaydi"
    - "Oxirgi `/` Prefix uchun e'tiborga olinmaydi, Exact uchun hisobga olinadi"
    - "Eng uzun path g'olib, `/` eng zaif Prefix"
    - "Uzunlik teng bo'lsa Exact Prefix'dan ustun"
    - "Hech qaysi mos kelmasa -1"
---

## Muammo

63 va 64-darslarda `ingest-api` va `dashboard` uchun Service'lar yaratdik. Tashqariga chiqarish uchun har biriga `LoadBalancer` qo'ysak, bulutda ikkita balansirovka qiluvchi, ikkita tashqi IP va ikkita hisob bo'ladi. Keyin `docs`, `admin`, `webhooks` qo'shiladi. Bundan tashqari talablar HTTP darajasida: `api.example.com/v1` bir servisga, `example.com/dashboard` boshqasiga ketsin, TLS sertifikat bir joyda tugatilsin, `X-Forwarded-For` to'g'ri qo'yilsin. Service buni qila olmaydi: u faqat L4, port va IP bilan ishlaydi (64-dars).

Ingress aynan shu uchun. Bitta tashqi kirish nuqtasi (bitta LoadBalancer) ortida `Host` sarlavhasi va URL yo'li bo'yicha so'rovlar turli Service'larga tarqatiladi. Lekin Ingress'ning o'zi hech narsa qilmaydi: u faqat qoidalar to'plami, ularni o'qib proksini sozlaydigan alohida dastur (controller) kerak. Klasterda controller bo'lmasa, `kubectl get ingress` da ADDRESS ustuni bo'sh qoladi va hech narsa ishlamaydi. Ikkinchi muammo: Ingress API cheklangan (header bo'yicha moslik, vaznli bo'linish, qayta yozish uchun standart maydonlar yo'q), shuning uchun har controller o'z annotation'larini qo'shgan va qoidalar ko'chmas bo'lib qolgan. Gateway API shu muammolarni hal qilish uchun yaratilgan.

## Asosiy g'oya

### Ingress: qoidalar va controller

Ingress (`networking.k8s.io/v1`) obyekti quyidagilardan iborat: `ingressClassName` (qaysi controller bajaradi), `rules` (har biri `host` va `http.paths`), `defaultBackend` (hech qaysi qoida mos kelmasa) va `tls`. Har yo'l `path`, majburiy `pathType` va `backend.service` (nom va port) ga ega. `IngressClass` esa klaster darajasidagi obyekt: u controller nomini (`spec.controller`) va ixtiyoriy parametrlarni saqlaydi. Controller o'zini shu nom bilan tanishtiradi va faqat o'z sinfidagi Ingress'larni o'qiydi.

Controller klasterdagi oddiy dastur (odatda Deployment): Ingress, Service va EndpointSlice'larni kuzatadi, o'z proksisining (nginx, Envoy, Traefik) konfiguratsiyasini quradi va Ingress holatiga (`status.loadBalancer`) tashqi manzilni yozadi. Proksi o'zi trafikni ko'taradi; kube-proxy bu yo'lda ishtirok etmaydi (controller ko'pincha endpoint'larga to'g'ridan-to'g'ri yoki Service IP'si orqali boradi).

Kubernetes hujjati Ingress API'ni muzlatilgan deb belgilaydi: yangi imkoniyatlar qo'shilmaydi, tavsiya etilgan yo'nalish Gateway API. Shuningdek ingress-nginx loyihasi uchun kubernetes.io bloglarida (2025-yil 11-noyabr) e'lon qilindi: 2026-yil martigacha best-effort qo'llab-quvvatlash, undan keyin yangi release, xato tuzatish va xavfsizlik yangilanishlari yo'q. Mavjud o'rnatishlar ishlashda davom etadi, lekin Gateway API'ga o'tish tavsiya etiladi.

### Gateway API: rollar bo'yicha ajratilgan model

Gateway API uchta asosiy resursni rollar bo'yicha ajratadi:

- `GatewayClass` (klaster darajasi): qaysi controller amalga oshirishini belgilaydi, infratuzilma provayderi yozadi (`controllerName`).
- `Gateway`: klaster operatori yaratadi. Listener'lar (port, protokol, hostname, TLS) va qaysi namespace'lardagi Route'lar unga ulanishi mumkinligi (`allowedRoutes`) shu yerda.
- `HTTPRoute`, `GRPCRoute`: ilova jamoasi yaratadi. `parentRefs` orqali Gateway'ga ulanadi, `hostnames`, `rules` (moslik, filtr, `backendRefs`) beradi.

Shu ajratish sababli ilova jamoasi Route'ni o'z namespace'ida o'zgartiradi, TLS sertifikatlar va tashqi IP esa operator qo'lida qoladi. `Gateway` standart sozlamada faqat o'z namespace'idagi Route'larni qabul qiladi (`allowedRoutes.namespaces.from: Same`). Boshqa namespace'dagi Service'ga `backendRefs` bilan murojaat qilish uchun u namespace'da `ReferenceGrant` kerak.

`GatewayClass`, `Gateway`, `HTTPRoute` va `GRPCRoute` v1 (barqaror) darajada. Muhim farq: moslik (path, method, header, query), vaznli bo'linish (`weight`), filtrlar (header o'zgartirish, redirect, rewrite) va TLS kabi imkoniyatlar standart maydonlarda, annotation'larda emas.

## Chuqurroq: moslik va ustuvorlik

### pathType va host

`pathType` majburiy: berilmasa API server rad etadi (real xato quyida). Uch qiymat:

- `Exact`: yo'l to'liq va katta-kichik harfga sezgir teng. `/foo` `/foo/` ga mos emas.
- `Prefix`: `/` bo'yicha elementlarga ajratiladi, element-element solishtiriladi. `/foo/bar` `/foo/bar/baz` ga mos, `/foo/barbaz` ga mos emas. `/` (yo'l oxirida) e'tiborga olinmaydi.
- `ImplementationSpecific`: moslikni IngressClass'ning o'zi hal qiladi.

Bir so'rovga bir nechta yo'l mos kelsa avval eng uzun yo'l, teng bo'lsa `Exact` `Prefix` dan ustun. Bu qoida yo'llar uchun. Host uchun hujjat wildcard qoidasini beradi: `*.foo.com` faqat bitta DNS label'ni qamrab oladi (`bar.foo.com` mos, `baz.bar.foo.com` va `foo.com` mos emas). Aniq host va wildcard bir vaqtda mos kelganda qaysi biri ustun ekanini hujjat belgilamaydi: bu controller'ga bog'liq (real tajribada pastda ko'ramiz).

### HTTPRoute ustuvorligi

Gateway API spetsifikatsiyasi (HTTPRoute tiplari) ustuvorlikni aniq beradi. Bir so'rovga mos kelgan barcha Route qoidalari orasida g'olib shunday tanlanadi:

1. `Exact` path moslik.
2. Eng ko'p belgili `PathPrefix`.
3. Method moslik bor.
4. Eng ko'p header moslik.
5. Eng ko'p query parametr moslik.

Teng bo'lsa: eng eski Route (yaratilgan vaqt bo'yicha), keyin `{namespace}/{name}` alifbo tartibi, bitta Route ichida esa birinchi qoida. `RegularExpression` path turining ustuvorligi implementatsiyaga bog'liq. Bu qat'iy tartib Ingress'dagi "controller'ga bog'liq" holatlardan farqli ravishda ko'chiriladigan xatti-harakat beradi.

### Qoida o'zgarishi va status

Ingress yoki Route o'zgarganda controller yangi konfiguratsiyani proksiga yuklaydi (ko'pincha reload'siz, Envoy'da xDS orqali). Uning ishlash natijasi obyekt holatida ko'rinadi: Ingress'da `status.loadBalancer.ingress`, Gateway'da `conditions` (`Accepted`, `Programmed`), HTTPRoute'da `status.parents[].conditions` (`Accepted`, `ResolvedRefs`). Muammo tekshirishda birinchi qarash joyi aynan shu status va `kubectl describe`.

## Misol: laboratoriya va real node

### Laboratoriya: wildcard host

Host moslikni hujjat jadvali bilan tekshiramiz (`*.foo.com`: faqat bitta label):

```ops run
function hostMatches(rule: string, host: string): boolean {
  if (!rule.startsWith("*.")) return rule === host;
  const suffix = rule.slice(1); // ".foo.com"
  if (!host.endsWith(suffix)) return false;
  const label = host.slice(0, host.length - suffix.length);
  return label.length > 0 && !label.includes(".");
}
const rows: [string, string][] = [
  ["*.foo.com", "bar.foo.com"],
  ["*.foo.com", "baz.bar.foo.com"],
  ["*.foo.com", "foo.com"],
  ["api.foo.com", "api.foo.com"],
  ["api.foo.com", "API.foo.com"],
];
for (const [rule, host] of rows) console.log(`${rule.padEnd(12)} ${host.padEnd(18)} ${hostMatches(rule, host) ? "mos" : "mos emas"}`);
```

```text
*.foo.com    bar.foo.com        mos
*.foo.com    baz.bar.foo.com    mos emas
*.foo.com    foo.com            mos emas
api.foo.com  api.foo.com        mos
api.foo.com  API.foo.com        mos emas
```

Birinchi uch qator hujjat jadvali bilan bir xil. Oxirgi qatorda katta harf bilan yozilgan host mos emas: bu funksiyada solishtirish katta-kichik harfga sezgir, real proksilar esa `Host` ni odatda kichik harfga o'tkazadi, shuning uchun bu yerda faqat sodda model.

### Laboratoriya: HTTPRoute ustuvorligi

`GET /v1/status` so'rovi va `x-env: canary` sarlavhasiga bir nechta qoida mos keladi. Spetsifikatsiya tartibini kod bilan qo'llaymiz:

```ops run
type M = { route: string; created: number; pathType: "Exact" | "Prefix"; path: string; method?: string; headers: number; query: number };
const ms: M[] = [
  { route: "prod/api#0", created: 100, pathType: "Prefix", path: "/v1", headers: 0, query: 0 },
  { route: "prod/api#1", created: 100, pathType: "Exact", path: "/v1/status", headers: 1, query: 0 },
  { route: "prod/canary#0", created: 50, pathType: "Prefix", path: "/v1/status", method: "GET", headers: 0, query: 0 },
  { route: "prod/team-b#0", created: 80, pathType: "Prefix", path: "/v1/status", headers: 2, query: 0 },
  { route: "prod/team-a#0", created: 80, pathType: "Prefix", path: "/v1/status", headers: 2, query: 0 },
];
function cmp(a: M, b: M): number {
  if ((a.pathType === "Exact") !== (b.pathType === "Exact")) return a.pathType === "Exact" ? -1 : 1;
  if (a.pathType === "Prefix" && a.path.length !== b.path.length) return b.path.length - a.path.length;
  if (!!a.method !== !!b.method) return a.method ? -1 : 1;
  if (a.headers !== b.headers) return b.headers - a.headers;
  if (a.query !== b.query) return b.query - a.query;
  if (a.created !== b.created) return a.created - b.created;
  return a.route.localeCompare(b.route);
}
[...ms].sort(cmp).forEach((m, i) => console.log(`${i + 1}. ${m.route.padEnd(16)} ${m.pathType.padEnd(6)} ${m.path.padEnd(12)} method=${m.method ?? "-"} headers=${m.headers} created=${m.created}`));
```

```text
1. prod/api#1       Exact  /v1/status   method=- headers=1 created=100
2. prod/canary#0    Prefix /v1/status   method=GET headers=0 created=50
3. prod/team-a#0    Prefix /v1/status   method=- headers=2 created=80
4. prod/team-b#0    Prefix /v1/status   method=- headers=2 created=80
5. prod/api#0       Prefix /v1          method=- headers=0 created=100
```

Birinchi o'rinda `Exact /v1/status`, hamma Prefix'lardan oldin. Prefix'lar orasida uzunligi teng (`/v1/status`), shuning uchun method (GET) hal qiladi, undan keyin header soni va keyin Route yoshi (`team-a` va `team-b` yoshi teng, alifbo tartibi hal qiladi). Eng zaif: `/v1`.

### Real node: Ingress controller'siz

k3s node'da Traefik o'chirilgan: `IngressClass` yo'q. Avval Service'lar va pod'lar (`ingest-api`, `dashboard`, `docs` nomli, `nginx` har javobga o'z nomini yozadi) tayyorlandi. Mavjud bo'lmagan `pathType` bilan Ingress:

```bash
kubectl get ingressclass,gatewayclass
kubectl -n l66 apply -f - <<'Y'
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata: { name: bad }
spec:
  rules:
  - http:
      paths:
      - { path: /v1, backend: { service: { name: ingest-api, port: { number: 80 } } } }
Y
```

```text
No resources found
The Ingress "bad" is invalid: spec.rules[0].http.paths[0].pathType: Required value: pathType must be specified
```

`IngressClass` va `GatewayClass` yo'q. `pathType` bo'lmagan Ingress API serverda rad etiladi. Yana bir validatsiya: `path` mutlaq bo'lishi kerak.

```bash
kubectl -n l66 apply -f - <<'Y'
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata: { name: bad2 }
spec:
  rules:
  - http:
      paths:
      - { path: "v1", pathType: Prefix, backend: { service: { name: ingest-api, port: { number: 80 } } } }
Y
```

```text
The Ingress "bad2" is invalid: spec.rules[0].http.paths[0].path: Invalid value: "v1": must be an absolute path
```

Endi to'g'ri Ingress. `ingressClassName: mini`, ikki host (aniq `api.example.test` va wildcard `*.example.test`), aniq va prefiks yo'llar hamda `defaultBackend`:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata: { name: shop }
spec:
  ingressClassName: mini
  defaultBackend: { service: { name: docs, port: { number: 80 } } }
  rules:
  - host: api.example.test
    http:
      paths:
      - { path: /v1, pathType: Prefix, backend: { service: { name: ingest-api, port: { number: 80 } } } }
      - { path: /v1/status, pathType: Exact, backend: { service: { name: dashboard, port: { number: 80 } } } }
  - host: "*.example.test"
    http:
      paths:
      - { path: /, pathType: Prefix, backend: { service: { name: dashboard, port: { number: 80 } } } }
```

```bash
kubectl -n l66 apply -f shop.yaml; kubectl -n l66 get ingress
```

```text
ingress.networking.k8s.io/shop created
NAME   CLASS   HOSTS                             ADDRESS   PORTS   AGE
shop   mini    api.example.test,*.example.test             80      1s
```

Obyekt yaratildi, ADDRESS bo'sh: `mini` nomli controller yo'q (o'sha vaqtda `mini-ingress` pod'i hali Ingress'ni ko'rmagan edi, pastda ko'ramiz).

### Real node: kichik namespaced controller

Controller nima ekanini ko'rsatish uchun `l66` namespace'ida o'quv uchun yozilgan kichik controller ishga tushirildi (`mini-ingress`, `node:22-alpine` image'ida bor-yo'g'i 60 qator JavaScript). Bu ingress-nginx emas, faqat g'oya: Ingress'larni API'dan o'qiydi (har 2 soniyada), o'z sinfidagilarni (`ingressClassName: mini`) tanlaydi, `status.loadBalancer`ga o'z IP'sini yozadi va HTTP so'rovlarni o'zi proksilaydi. Unga Role (faqat `ingresses` list/watch va `ingresses/status` patch) berilgan. Moslik qismi (kodning asosiy mantig'i):

```js
function hostMatch(rule, host) {
  if (!rule) return true;
  if (rule.startsWith("*.")) { const rest = host.slice(host.indexOf(".")); return host.includes(".") && rest === rule.slice(1); }
  return rule === host;
}
function pathMatch(p, req) {
  if (p.pathType === "Exact") return p.path === req;
  const a = p.path.split("/").filter(Boolean), b = req.split("/").filter(Boolean);
  return a.length <= b.length && a.every((x, i) => x === b[i]);
}
// route(): barcha mos qoidalardan score = path.length * 2 + (Exact ? 1 : 0) eng kattasini tanlaydi,
// hech biri mos kelmasa defaultBackend
```

Bir necha soniyadan keyin status to'ldirildi:

```bash
sleep 4; kubectl -n l66 get ingress
```

```text
NAME   CLASS   HOSTS                             ADDRESS       PORTS   AGE
shop   mini    api.example.test,*.example.test   10.42.0.158   80      5s
```

ADDRESS controller pod IP'si. Aynan shuni haqiqiy controller ham qiladi (LoadBalancer IP'sini yozadi). Endi `client` pod'idan turli `Host` va yo'llar bilan so'rovlar (har javobda backend nomi, ko'rgan host va yo'li bor):

```bash
kubectl -n l66 exec client -- sh /tmp/probe.sh
```

```text
api.example.test   /v1            -> ingest-api host=api.example.test uri=/v1
api.example.test   /v1/users      -> ingest-api host=api.example.test uri=/v1/users
api.example.test   /v1/status     -> dashboard host=api.example.test uri=/v1/status
api.example.test   /v1/status/x   -> ingest-api host=api.example.test uri=/v1/status/x
api.example.test   /v10           -> dashboard host=api.example.test uri=/v10
shop.example.test  /cart          -> dashboard host=shop.example.test uri=/cart
a.b.example.test   /              -> docs host=a.b.example.test uri=/
other.test         /anything      -> docs host=other.test uri=/anything
```

Har qatorni qoidalar bilan solishtiring. `/v1` va `/v1/users` Prefix `/v1` ga tushdi. `/v1/status` aniq `Exact` qoidaga (dashboard) ketdi, lekin `/v1/status/x` Exact'ga mos emas va Prefix `/v1` ga (ingest-api) ketdi. `shop.example.test` wildcard'ga mos, `a.b.example.test` esa mos emas (ikki label), shuning uchun `defaultBackend` (docs). `other.test` hech bir host'ga mos kelmaydi, u ham defaultBackend'ga ketdi.

Beshinchi qator ajablantiradi: `api.example.test /v10` dashboard'ga ketdi. Sababi: `/v10` `/v1` Prefix'iga mos emas (element `v10` va `v1` teng emas), lekin `api.example.test` ham `*.example.test` wildcard'iga mos keladi va uning `/` Prefix'i uni ushladi. Bu kichik controller barcha mos qoidalarni birlashtiradi. Hujjat aniq host bilan wildcard orasidagi ustuvorlikni belgilamaydi, shuning uchun bunday ikki qoida yozmang yoki real controller'ingiz hujjatini tekshiring. Controller jurnali shuni tasdiqlaydi:

```bash
kubectl -n l66 logs mini-ingress | tail -9
```

```text
status: shop -> 10.42.0.158
api.example.test/v1 -> ingest-api:80 (Prefix /v1)
api.example.test/v1/users -> ingest-api:80 (Prefix /v1)
api.example.test/v1/status -> dashboard:80 (Exact /v1/status)
api.example.test/v1/status/x -> ingest-api:80 (Prefix /v1)
api.example.test/v10 -> dashboard:80 (Prefix /)
shop.example.test/cart -> dashboard:80 (Prefix /)
a.b.example.test/ -> docs:80 (defaultBackend)
other.test/anything -> docs:80 (defaultBackend)
```

### Real node: Gateway API controller'siz

k3s Gateway API CRD'larini o'rnatgan (`gatewayclasses`, `gateways`, `httproutes`, `grpcroutes`, `referencegrants` va boshqalar), lekin GatewayClass va controller yo'q. `l66-none` nomli GatewayClass bilan Gateway va vaznli (`90/10`) hamda header bo'yicha HTTPRoute yaratamiz:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata: { name: shop-gw }
spec:
  gatewayClassName: l66-none
  listeners:
  - name: http
    port: 80
    protocol: HTTP
    hostname: "*.example.test"
    allowedRoutes: { namespaces: { from: Same } }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: api }
spec:
  parentRefs: [{ name: shop-gw }]
  hostnames: ["api.example.test"]
  rules:
  - matches: [{ path: { type: PathPrefix, value: /v1 } }]
    backendRefs:
    - { name: ingest-api, port: 80, weight: 90 }
    - { name: dashboard, port: 80, weight: 10 }
  - matches: [{ path: { type: Exact, value: /v1/status }, headers: [{ name: x-env, value: canary }] }]
    filters: [{ type: RequestHeaderModifier, requestHeaderModifier: { set: [{ name: x-via, value: gateway }] } }]
    backendRefs: [{ name: dashboard, port: 80 }]
```

```bash
kubectl -n l66 apply -f gw.yaml; kubectl -n l66 get gateway,httproute
kubectl -n l66 get gateway shop-gw -o jsonpath='{.status}'; echo
kubectl -n l66 get httproute api -o jsonpath='{.status}'; echo "|"
```

```text
gateway.gateway.networking.k8s.io/shop-gw created
httproute.gateway.networking.k8s.io/api created
NAME                                        CLASS      ADDRESS   PROGRAMMED   AGE
gateway.gateway.networking.k8s.io/shop-gw   l66-none             Unknown      0s

NAME                                      HOSTNAMES              AGE
httproute.gateway.networking.k8s.io/api   ["api.example.test"]   0s

{"conditions":[{"lastTransitionTime":"1970-01-01T00:00:00Z","message":"Waiting for controller","reason":"Pending","status":"Unknown","type":"Accepted"},{"lastTransitionTime":"1970-01-01T00:00:00Z","message":"Waiting for controller","reason":"Pending","status":"Unknown","type":"Programmed"}]}
|
```

Obyektlar saqlandi, lekin Gateway'ning `Accepted` va `Programmed` shartlari `Unknown` (`Waiting for controller`) va ADDRESS bo'sh, HTTPRoute holati umuman bo'sh (hech bir controller uni `parents[]` ga yozmagan). Bu Ingress holatiga o'xshash: CRD faqat sxema. `1970-01-01` vaqti ham shuni ko'rsatadi: hech kim shartni yangilamagan.

Gateway API CRD'lari esa validatsiyani o'zi bajaradi (CEL qoidalari), controller'siz ham:

To'rtta qisqa manifest sinab ko'rildi: `bad1` (HTTPRoute, `path.value: v1`), `bad2` (`hostnames: ["*.*.example.test"]`), `bad3` (bitta qoidada `RequestRedirect` filtri, `URLRewrite` filtri va `backendRefs` birga) va `bad4` (Gateway, ikki listener bir xil port, protokol va hostname bilan). Natijalar:

```text
The HTTPRoute "bad1" is invalid: spec.rules[0].matches[0].path: Invalid value: value must be an absolute path and start with '/' when type one of ['Exact', 'PathPrefix']
The HTTPRoute "bad2" is invalid: spec.hostnames[0]: Invalid value: "*.*.example.test": spec.hostnames[0] in body should match '^(\*\.)?[a-z0-9]([-a-z0-9]*[a-z0-9])?(\.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*$'
The HTTPRoute "bad3" is invalid: 
* spec.rules[0]: Invalid value: RequestRedirect filter must not be used together with backendRefs
* spec.rules[0].filters: Invalid value: May specify either httpRouteFilterRequestRedirect or httpRouteFilterRequestRewrite, but not both
The Gateway "bad4" is invalid: spec.listeners: Invalid value: Combination of port, protocol and hostname must be unique for each listener
```

Muhim jihat: Ingress'da shunday ma'nosiz kombinatsiyalar annotation ichida jimgina e'tiborsiz qolardi, Gateway API'da esa API server darhol rad etadi.

### Mashq: Ingress path moslashtirish

Boshlang'ich kod `startsWith` ishlatadi va birinchi mos qoidani qaytaradi. Hujjatdagi jadvalga mos qilib tuzating:

```ops run
type Rule = { path: string; type: "Exact" | "Prefix" };

function matches(rule: Rule, req: string): boolean {
  // TODO: Prefix element-element solishtirilsin ("/aaa/bb" "/aaa/bbb" ga mos kelmasin)
  if (rule.type === "Exact") return rule.path === req;
  return req.startsWith(rule.path);
}

function pickRule(rules: Rule[], req: string): number {
  // TODO: eng uzun path, teng bo'lsa Exact ustun
  return rules.findIndex((r) => matches(r, req));
}

console.log(pickRule([{ path: "/", type: "Prefix" }, { path: "/aaa", type: "Prefix" }], "/aaa/ccc"));
```

```ops test
const P = (path: string): Rule => ({ path, type: "Prefix" });
const E = (path: string): Rule => ({ path, type: "Exact" });
check("Exact: /foo faqat /foo ga, /foo/ ga emas", () => pickRule([E("/foo")], "/foo") === 0 && pickRule([E("/foo")], "/foo/") === -1 && pickRule([E("/foo/")], "/foo") === -1);
check("Prefix: /aaa/bb /aaa/bbb ga mos emas", () => pickRule([P("/aaa/bb")], "/aaa/bbb") === -1);
check("Prefix: oxirgi / e'tiborga olinmaydi (/aaa/bbb/ va /aaa/bbb)", () => pickRule([P("/aaa/bbb/")], "/aaa/bbb") === 0 && pickRule([P("/aaa/bbb")], "/aaa/bbb/") === 0);
check("Prefix: /aaa/bbb /aaa/bbbxyz ga mos emas, /aaa/bbb/ccc ga mos", () => pickRule([P("/aaa/bbb")], "/aaa/bbbxyz") === -1 && pickRule([P("/aaa/bbb")], "/aaa/bbb/ccc") === 0);
check("/, /aaa, /aaa/bbb: /aaa/bbb eng uzun, /ccc faqat / ga", () => { const r = [P("/"), P("/aaa"), P("/aaa/bbb")]; return pickRule(r, "/aaa/bbb") === 2 && pickRule(r, "/aaa/ccc") === 1 && pickRule(r, "/ccc") === 0; });
check("/foo Prefix va /foo Exact: Exact g'olib (tartibdan qat'i nazar)", () => pickRule([P("/foo"), E("/foo")], "/foo") === 1 && pickRule([E("/foo"), P("/foo")], "/foo") === 0);
check("Exact uzunroq Prefix'dan oldin: /v1/status Exact va /v1 Prefix", () => pickRule([P("/v1"), E("/v1/status")], "/v1/status") === 1 && pickRule([P("/v1"), E("/v1/status")], "/v1/status/x") === 0);
check("Hech narsa mos emas: -1 (default backend)", () => pickRule([P("/aaa")], "/ccc") === -1);
```

## Qachon qo'llamaslik kerak

- **Faqat TCP/UDP yoki L4 trafik uchun Ingress.** Ingress HTTP(S) uchun. Kafka, Postgres kabi protokollar uchun `LoadBalancer` Service (64-dars) yoki Gateway API'ning `TCPRoute`/`TLSRoute` (Gateway API'dagi alohida resurslar, barqarorlik darajasini o'rnatilgan versiyada tekshiring).
- **Bitta servis va bitta host uchun.** Servis soni bitta va boshqa HTTP qoidalari yo'q bo'lsa, `LoadBalancer` Service oddiyroq. Ingress controller qo'shimcha komponent, yangilash va monitoring talab qiladi.
- **Yangi loyihada Ingress annotation'lariga tayanish.** Annotation'lar controller'ga bog'liq va ko'chmaydi. Yangi klasterlar uchun Gateway API standart maydonlari. Eski ingress-nginx o'rnatishlarini esa migratsiya rejasi bilan davom ettiring, chunki loyihaga 2026-yil martidan keyin yangilanishlar yo'q.
- **Ingress'ni xavfsizlik chegarasi deb hisoblash.** U autentifikatsiya, WAF, rate limit bermaydi (controller'ning qo'shimcha imkoniyatlari bor, lekin standart emas). Ichki Service'lar uchun `NetworkPolicy` (67-dars) va ilova darajasidagi autentifikatsiya kerak.
- **Aniq host va wildcard host'ni bir xil yo'llar bilan aralashtirish.** Ustuvorlik controller'ga bog'liq: yuqoridagi `/v10` misolidagi kabi kutilmagan yo'naltirish chiqadi.

## Production'da

Tekshirish ro'yxati:

1. **Controller bormi:** `kubectl get pods -A` da controller, `kubectl get ingressclass` (yoki `gatewayclass`) mavjudmi, `ingressClassName` mosmi. Eng ko'p uchraydigan sabab: sinf nomi yozilmagan yoki xato.
2. **Status:** `kubectl describe ingress`, `kubectl get gateway -o wide`, `kubectl describe httproute` dagi shartlar (`Accepted`, `ResolvedRefs`). `ResolvedRefs=False` odatda mavjud bo'lmagan Service yoki `ReferenceGrant` yo'qligi.
3. **Backend:** `kubectl get endpointslices` bilan Service'da tayyor endpoint borligini tekshiring (63-dars). Ingress controller 503 qaytarsa, odatda endpoint yo'q.
4. **TLS:** sertifikatlar `Secret` da (`tls.secretName`) yoki Gateway listener'da; cert-manager bilan avtomatik yangilash. Yangilanish muddatini kuzating.
5. **Haqiqiy mijoz IP'si:** controller'dan oldingi LoadBalancer'ning `externalTrafficPolicy` (64-dars) va `X-Forwarded-For` / PROXY protocol sozlamalari.
6. **Yangilash:** controller yangilanganda uzilishsiz bo'lishi uchun kamida 2 replika, `PodDisruptionBudget`, `preStop` va graceful shutdown (55-dars). Controller o'zi ham kritik komponent.
7. **Migratsiya:** ingress-nginx'dan Gateway API'ga o'tishda Ingress va Route'larni parallel yuritish, DNS'ni bosqichma-bosqich o'tkazish, har controller'ning annotation'lari standart maydonlarga qanday mos kelishini tekshirish.

Kuzatish: controller metrikalari (so'rovlar soni, 5xx ulushi, kechikish, upstream xatolari), sertifikat muddati, reload yoki konfiguratsiya xatolari soni. Service mesh (70-dars) o'rnatilgan bo'lsa, tashqi kirish ko'pincha mesh gateway orqali ham beriladi.

## Xulosa

- Service L4. HTTP host va path bo'yicha yo'naltirish, TLS va bitta tashqi kirish nuqtasi uchun Ingress yoki Gateway API.
- Ingress faqat qoidalar to'plami: uni o'qiydigan controller bo'lmasa ADDRESS bo'sh qoladi va hech narsa ishlamaydi. Controller `ingressClassName` bo'yicha o'z obyektlarini tanlaydi va statusga manzil yozadi.
- `pathType` majburiy. Prefix `/` bo'yicha element-element solishtiriladi, Exact to'liq teng. Bir nechta moslikda eng uzun path, teng bo'lsa Exact g'olib. Wildcard host faqat bitta label'ni qamraydi. Aniq host va wildcard ustuvorligi hujjatda yo'q.
- Ingress API muzlatilgan va ingress-nginx 2026-yil martidan keyin yangilanmaydi (mavjud o'rnatishlar ishlaydi). Tavsiya: Gateway API.
- Gateway API: GatewayClass (provayder), Gateway (operator), HTTPRoute (jamoa), `parentRefs`, `allowedRoutes`, `ReferenceGrant`. Moslik ustuvorligi spetsifikatsiyada qat'iy: Exact path, eng uzun Prefix, method, header, query, keyin eng eski Route va alifbo tartibi.
- Controller'siz Gateway shartlari `Unknown` (`Waiting for controller`) va Route holati bo'sh; CRD validatsiyasi esa controller'siz ham xatolarni darhol rad etadi.
