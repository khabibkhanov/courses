---
n: 46
slug: kubectl-api
title: "kubectl va API: REST, verb'lar, watch va server-side apply"
summary: "kubectl sehrli asbob emas, oddiy REST mijoz: har buyruq GET, POST, PATCH yoki DELETE so'roviga aylanadi. `-v=6` va `-v=8` bilan haqiqiy so'rovlarni ko'rish, API yo'llari (`/api/v1`, `/apis/apps/v1`, subresource'lar), `kubectl get` nega Table so'raydi, list va watch, `resourceVersion` bilan uzilmagan oqim va 410 Gone, client-side va server-side apply farqi, field manager'lar va conflict. Real k3s klasterida har buyruq ketma-ketligi ko'rsatiladi, laboratoriyada esa informer'ning list-then-watch kesh mantig'i yoziladi. Mashqda verb va obyektdan REST yo'lini hisoblash."
duration: 55
sources:
  - id: k8s-api-concepts
    note: "Resurs URI'lari, verb'lar, watch va resourceVersion, 410 Gone, chunking, Table fetch, update mexanizmlari"
  - id: k8s-ssa
    note: "Server-side apply: field manager, managed fields va conflict"
  - id: k8s-kubectl
    note: "kubectl buyruqlari, verbosity bayroqlari (-v) va chiqish formatlari"
quiz:
  - q: "`kubectl apply -f cm.yaml -v=6` birinchi marta `GET .../configmaps/ingest-cfg 404 Not Found`, keyin `POST .../configmaps 201 Created` ko'rsatdi. Bu xato emasmi?"
    options:
      - "Xato: kubectl noto'g'ri URL'ga murojaat qildi"
      - "Normal: client-side apply avval obyekt bormi deb so'raydi (GET). Yo'q bo'lsa yaratadi (POST), bor bo'lsa farqni hisoblab PATCH yuboradi"
      - "Normal: har `apply` doim avval o'chirib, keyin yaratadi"
      - "Xato: ConfigMap uchun POST emas, PUT ishlatilishi kerak"
    answer: 1
    explain: "Client-side apply mantig'i kubectl ichida: obyektni o'qiydi, `last-applied-configuration` bilan taqqoslaydi va POST yoki PATCH tanlaydi. 404 bu yerda oddiy 'hali yo'q' javobi. O'chirib-yaratish `apply` ning ishi emas, yaratish uchun POST to'g'ri."
  - q: "Informer `list` qildi (resourceVersion 5471), keyin `watch?resourceVersion=5471` ochdi, lekin server `410 Expired: too old resource version` qaytardi (masalan, mijoz uzoq vaqt uzilgan edi). Mijoz nima qilishi kerak?"
    options:
      - "Watch'ni o'sha resourceVersion bilan qayta-qayta ochish"
      - "resourceVersion'ni 1 ga tushirib qayta watch qilish"
      - "Hech narsa: mijoz xatoni e'tiborsiz qoldirishi mumkin"
      - "Lokal keshni tashlab, yangi `list` qilish va watch'ni yangi `resourceVersion` bilan boshlash: server eski tarixni saqlamaydi (compaction)"
    answer: 3
    explain: "Server cheklangan muddat tarix saqlaydi (etcd 3 da default 5 daqiqa). Eski versiyadan watch ochib bo'lmaydi, uni qayta urinish yordam bermaydi. To'g'ri yo'l: relist, keshni qayta qurish, yangi versiyadan watch. Client-go Reflector buni avtomatik bajaradi."
  - q: "Nega `kubectl get pods -A` so'rovida URL oxirida `?limit=500` bor?"
    options:
      - "kubectl katta ro'yxatlarni bo'laklab (chunk) oladi: server 500 tagacha obyekt va davom ettirish tokenini (`continue`) qaytaradi, shu tufayli server va mijoz xotirasi bitta ulkan javob bilan yuklanmaydi"
      - "Kubernetes bir namespace'da 500 tadan ortiq pod'ga ruxsat bermaydi"
      - "Bu foydalanuvchi bergan filtr"
      - "500 millisekund timeout"
    answer: 0
    explain: "`limit` va `continue` bilan sahifalash katta klasterlarda zarur. `kubectl --chunk-size` bilan o'zgartiriladi. Bu cheklov emas, shunchaki sahifa o'lchami: ro'yxat baribir to'liq olinadi."
  - q: "CI `kubectl apply --server-side --field-manager=ci` bilan Deployment'ni `replicas: 3` bilan qo'lladi. Keyin HPA yoki kimdir `kubectl scale --replicas=5` qildi. CI keyingi deploy'da conflict xatosini oldi. Nima uchun va qanday to'g'rilanadi?"
    options:
      - "Server xato qildi, qayta urinish kerak"
      - "Manifest sintaksisi noto'g'ri"
      - "`replicas` maydoniga boshqa manager (`kubectl`, `scale` subresource) egalik qilyapti. To'g'ri yechim: manifest'dan `replicas` ni olib tashlash (HPA bilan boshqariladigan maydonni CI egallamasin), yoki ataylab ustidan yozish kerak bo'lsa `--force-conflicts`"
      - "`--field-manager` bayrog'i server-side apply'da ishlamaydi"
    answer: 2
    explain: "Server-side apply maydon egaligini kuzatadi. Boshqa manager o'zgartirgan maydonni sizning qiymatingiz bilan jimgina ustidan yozmaydi: conflict beradi. Bu 43-darsdagi 'maydonga bitta ega' qoidasi, API darajasida. `--force-conflicts` egalikni o'zingizga oladi, shuning uchun uni ataylab ishlating."
  - q: "Rolga `deployments` uchun `get`, `patch` ruxsati berilgan, lekin `kubectl scale deploy web --replicas=2` `Forbidden` xatosini qaytaradi. Nima uchun?"
    options:
      - "`scale` alohida subresource (`deployments/scale`) orqali PATCH qiladi, RBAC'da subresource uchun alohida ruxsat kerak"
      - "scale buyrug'i faqat cluster-admin uchun"
      - "Rolga `create` ruxsati yetishmayapti"
      - "RBAC verb'larni tekshirmaydi"
    answer: 0
    explain: "Yuqorida ko'rilgan so'rov: `PATCH /apis/apps/v1/namespaces/<ns>/deployments/web/scale`. Subresource (`scale`, `status`, `log`, `exec`) uchun RBAC'da `deployments/scale` kabi alohida resurs yoziladi (116-darsda). `create` bu holat bilan bog'liq emas."
  - q: "`kubectl get cm tracker-cfg -v=8` da `Accept: application/json;as=Table;v=v1;g=meta.k8s.io` sarlavhasi bor. Bu nimani anglatadi?"
    options:
      - "kubectl javobni jadval formatida chop etish uchun o'zi hisoblaydi, server esa faqat JSON beradi"
      - "Server jadval (Table) ko'rinishida ustunlar va qatorlarni o'zi tayyorlab qaytaradi: `get` chiqishidagi ustunlarni (`NAME`, `DATA`, `AGE`) server aniqlaydi, shuning uchun kubectl CRD'larning ustunlarini ham bilmasdan ko'rsata oladi"
      - "Faqat ConfigMap uchun maxsus format"
      - "Mijoz serverga jadval yuboryapti"
    answer: 1
    explain: "Server-side printing: `get` ustunlari resurs turi bilan serverda aniqlanadi (CRD'da `additionalPrinterColumns`). kubectl faqat Table'ni chizadi. `-o yaml` yoki `-o json` so'ralganda esa to'liq obyekt keladi."
  - q: "Ikki xil Pod'ning `resourceVersion` qiymatlari: `5472` va `5495`. Ularni solishtirish haqida to'g'ri gap?"
    options:
      - "Solishtirish mumkin emas, ular har doim shaffof bo'lmagan satr"
      - "Faqat bir xil namespace'dagi obyektlarni solishtirish mumkin"
      - "5495 doim 5472 dan 23 ta o'zgarish keyin degani, o'rtadagi har qiymat shu obyektniki"
      - "Bir turdagi obyektlar (ikkalasi Pod) uchun Kubernetes 1.35+ da bu butun sonlar sifatida tartiblanadi: 5495 keyinroq o'zgargan. Lekin qiymatni o'zgartirmasdan serverga qaytarish va turli turlar orasida solishtirmaslik kerak"
    answer: 3
    explain: "Hujjat: resourceVersion bir tur ichida monoton oshuvchi butun son sifatida tartiblanadi (1.35 dan conformance talabi) va namespace'lar orasida ham solishtiriladi. Qiymatni o'zgartirmasdan qaytarish shart. Oradagi sonlar boshqa obyektlarning o'zgarishlariga ham tegishli bo'lishi mumkin, ular global hisoblagichdan keladi."
task:
  title: "Verb va obyektdan REST so'rovi"
  prompt: |
    `request(verb, kind, opts)` funksiyasini yozing. U `"METHOD /yo'l"` ko'rinishidagi matn qaytaradi: kubectl (`-v=6`) aynan shunday so'rov yuboradi.

    - Yo'l asosi: asosiy guruh (`group: ""`) uchun `/api/<version>`, qolgan guruhlar uchun `/apis/<group>/<version>`.
    - Namespace'li turlar uchun `/namespaces/<ns>/<plural>`; namespace berilmasa (`list` hamma namespace'dan), faqat `/<plural>`. Klaster darajasidagi turlar (Node va boshqalar) uchun doim `/<plural>`.
    - `get`, `update`, `patch`, `delete` yo'lga `/<name>` qo'shadi, `list`, `create`, `watch` qo'shmaydi.
    - `opts.subresource` bo'lsa, oxiriga `/<subresource>` qo'shiladi (`scale`, `status`).
    - Metodlar: `get`, `list`, `watch` -> GET; `create` -> POST; `update` -> PUT; `patch` -> PATCH; `delete` -> DELETE.
    - `watch` yo'lga `?watch=true` qo'shadi, `opts.resourceVersion` berilsa `&resourceVersion=<qiymat>` ham.

    Starter har so'rovni asosiy guruhning namespace'li `get` yo'li sifatida qaytaradi.
  lang: ts
  starter: |
    type Kind = { group: string; version: string; plural: string; namespaced: boolean };
    const KINDS: Record<string, Kind> = {
      Pod: { group: "", version: "v1", plural: "pods", namespaced: true },
      ConfigMap: { group: "", version: "v1", plural: "configmaps", namespaced: true },
      Node: { group: "", version: "v1", plural: "nodes", namespaced: false },
      Deployment: { group: "apps", version: "v1", plural: "deployments", namespaced: true },
      Job: { group: "batch", version: "v1", plural: "jobs", namespaced: true },
      StorageClass: { group: "storage.k8s.io", version: "v1", plural: "storageclasses", namespaced: false },
    };
    type Opts = { namespace?: string; name?: string; subresource?: string; resourceVersion?: string };

    function request(verb: string, kind: string, opts: Opts = {}): string {
      const k = KINDS[kind];
      // TODO: guruh (/api yoki /apis), namespace, name, subresource, metod va watch parametrlari
      return `GET /api/${k.version}/namespaces/${opts.namespace ?? "default"}/${k.plural}/${opts.name}`;
    }

    console.log(request("get", "Pod", { namespace: "l46", name: "web-1" }));
    console.log(request("patch", "Deployment", { namespace: "l46", name: "web", subresource: "scale" }));
  solution: |
    type Kind = { group: string; version: string; plural: string; namespaced: boolean };
    const KINDS: Record<string, Kind> = {
      Pod: { group: "", version: "v1", plural: "pods", namespaced: true },
      ConfigMap: { group: "", version: "v1", plural: "configmaps", namespaced: true },
      Node: { group: "", version: "v1", plural: "nodes", namespaced: false },
      Deployment: { group: "apps", version: "v1", plural: "deployments", namespaced: true },
      Job: { group: "batch", version: "v1", plural: "jobs", namespaced: true },
      StorageClass: { group: "storage.k8s.io", version: "v1", plural: "storageclasses", namespaced: false },
    };
    type Opts = { namespace?: string; name?: string; subresource?: string; resourceVersion?: string };

    const METHOD: Record<string, string> = { get: "GET", list: "GET", watch: "GET", create: "POST", update: "PUT", patch: "PATCH", delete: "DELETE" };

    function request(verb: string, kind: string, opts: Opts = {}): string {
      const k = KINDS[kind];
      let path = k.group ? `/apis/${k.group}/${k.version}` : `/api/${k.version}`;
      if (k.namespaced && opts.namespace) path += `/namespaces/${opts.namespace}`;
      path += `/${k.plural}`;
      if (["get", "update", "patch", "delete"].includes(verb) && opts.name) path += `/${opts.name}`;
      if (opts.subresource) path += `/${opts.subresource}`;
      if (verb === "watch") {
        path += "?watch=true";
        if (opts.resourceVersion) path += `&resourceVersion=${opts.resourceVersion}`;
      }
      return `${METHOD[verb]} ${path}`;
    }

    console.log(request("get", "Pod", { namespace: "l46", name: "web-1" }));
    console.log(request("patch", "Deployment", { namespace: "l46", name: "web", subresource: "scale" }));
  solutionNotes: |
    - Yo'l qatlamlari: guruh (`/api` yoki `/apis/<guruh>`), versiya, ixtiyoriy `namespaces/<ns>`, ko'plik nomi, ixtiyoriy nom, ixtiyoriy subresource. Shu tartib `kubectl -v=6` chiqishida ko'rilgan.
    - Klaster darajasidagi turlar (`Node`, `StorageClass`) namespace'siz: `namespaced` bayrog'i bilan ajratiladi, berilgan `namespace` ularga ta'sir qilmaydi.
    - `list` va `create` kolleksiya yo'liga ishlaydi (nom yo'q), `get/update/patch/delete` esa bitta obyekt yo'liga.
    - `watch` aslida GET: farqi `?watch=true`. `resourceVersion` berilsa, server shu versiyadan keyingi o'zgarishlarni qaytaradi.
    - Metodlarni jadval (`METHOD`) bilan yozish `if/else` zanjiridan o'qishga oson va xatosiz.
  checklist:
    - "Asosiy guruh `/api/v1`, boshqalari `/apis/<guruh>/<versiya>` orqali"
    - "Namespace faqat namespace'li turlarga qo'shiladi, klaster turlariga emas"
    - "`list/create/watch` nomsiz, `get/update/patch/delete` nom bilan"
    - "Subresource nom'dan keyin; metod to'g'ri"
    - "`watch` uchun `?watch=true` va ixtiyoriy `&resourceVersion=`"
---

## Muammo

Pipeline'da `kubectl apply -f deploy.yaml` ba'zan 20 soniya qotib turadi, ba'zan `error: ... Apply failed with 1 conflict` bilan qaytadi, ba'zan esa hamkasbning o'zgarishini jimgina bosib ketadi. `kubectl rollout status` uzilib, yana boshlanadi. CI tokeni `Forbidden` beradi, lekin "`patch` ruxsati bor edi-ku". Bularning hammasi kubectl'ni "Kubernetes bilan gaplashadigan sehrli buyruq" deb tasavvur qilishdan keladi. Aslida kubectl oddiy HTTP mijoz: har buyruq API server'ga bir yoki bir nechta so'rov yuboradi. 44-darsda ko'rdik, hamma narsa API server orqali o'tadi. Endi shu eshikka qanday kirishni, so'rovlarni qanday ko'rishni va ularning ma'nosini bilamiz.

Bu bilim ikki holatda foydali. Birinchisi debug: `-v=6` har buyruq ortidagi haqiqiy so'rovlarni ko'rsatadi va "nega sekin", "nega Forbidden" savollariga javob beradi. Ikkinchisi: kubectl'ni qo'lda yozgan CI skript yoki controller bilan almashtirish. Controller aynan shu API'dan foydalanadi (48-darsda).

## Asosiy g'oya

### REST: resurs, yo'l va verb

API server REST API: har obyekt turi (resource) o'z yo'liga ega va standart HTTP metodlari bilan ishlaydi. Yo'l tuzilishi:

- Asosiy (core) guruh: `/api/v1/...`, masalan `/api/v1/namespaces/l46/pods/web-1`.
- Nomli guruhlar: `/apis/<guruh>/<versiya>/...`, masalan `/apis/apps/v1/namespaces/l46/deployments`.
- Namespace'li turlar `.../namespaces/<ns>/<ko'plik nomi>` ostida, klaster darajasidagi turlar (Node, StorageClass) to'g'ridan-to'g'ri `.../<ko'plik nomi>` da.
- Subresource obyekt yo'lining oxirida: `/status`, `/scale`, `/log`, `/exec`.

Hujjatdagi verb'lar HTTP metodlariga mos keladi, lekin Kubernetes o'ziga xos nomlarni ham ishlatadi:

| Verb | HTTP | Yo'l |
|---|---|---|
| get | GET | bitta obyekt |
| list | GET | kolleksiya (`...pods`) |
| watch | GET `?watch=true` | kolleksiya yoki obyekt, o'zgarishlar oqimi |
| create | POST | kolleksiya |
| update | PUT | bitta obyekt, to'liq almashtirish |
| patch | PATCH | bitta obyekt, qisman o'zgartirish |
| delete | DELETE | bitta obyekt |

Bu verb'lar RBAC'da ham ishlatiladi (116-darsda). Subresource alohida resurs hisoblanadi: `kubectl scale` Deployment'ni emas, uning `scale` subresource'ini PATCH qiladi, shuning uchun `deployments` ruxsati yetmaydi, `deployments/scale` kerak.

```mermaid
sequenceDiagram
    participant K as kubectl
    participant A as kube-apiserver
    K->>A: GET /apis/apps/v1/namespaces/l46/deployments/web
    A-->>K: 200 OK, obyekt (resourceVersion 5471)
    K->>A: PATCH .../deployments/web/scale
    A-->>K: 200 OK
    K->>A: GET .../deployments?watch=true&resourceVersion=5471
    A-->>K: oqim: MODIFIED, MODIFIED, ...
```

### list va watch

Polling (har soniyada "o'zgardimi?") ham serverni, ham tarmoqni yuklaydi. Shuning uchun API **watch** beradi. Klient avval `list` qiladi: javobda kolleksiya va uning `metadata.resourceVersion` qiymati bor. Keyin shu qiymat bilan `watch` ochadi va server shu versiyadan keyingi barcha o'zgarishlarni (`ADDED`, `MODIFIED`, `DELETED`) oqim sifatida yuboradi. List va watch o'rtasida o'zgarish o'tkazib yuborilmaydi: o'sha `resourceVersion` ikkalasini bog'laydi. Bu 43-darsdagi controller'ning "kuzat" qadamining texnik asosi: client-go'dagi `Reflector` (list-then-watch), informer kesh va workqueue (48-darsda).

`resourceVersion` obyektning saqlangan versiyasi: har yozuvda server uni oshiradi. Hujjatga ko'ra (Kubernetes 1.35 dan), bir tur ichida u monoton oshuvchi butun son sifatida tartiblanadi, lekin mijoz uni o'zgartirmasdan serverga qaytarishi shart. Bu raqam optimistik concurrency uchun ham ishlatiladi (47-darsda).

Server tarixni cheksiz saqlamaydi. Eski versiyadan watch ochilsa, `410 Gone` (`Expired`) keladi va mijoz keshni tashlab qayta `list` qiladi. Ro'yxat katta bo'lsa, `limit` va `continue` bilan bo'laklab olinadi (chunking). `kubectl get` default'da 500 tadan oladi.

### kubectl apply: client-side va server-side

`kubectl apply` ikki xil ishlaydi:

- **Client-side apply** (default): kubectl obyektni o'qiydi, manifest va `kubectl.kubernetes.io/last-applied-configuration` annotation'ini solishtirib, farqni hisoblaydi va POST yoki PATCH yuboradi. Mantiq kubectl ichida.
- **Server-side apply** (`--server-side`): kubectl manifest'ni to'liq yuboradi (`PATCH` va `Content-Type: application/apply-patch+yaml`), farqni **server** hisoblaydi va har maydon egasini (field manager) qayd qiladi. Ikki manager bitta maydonga boshqa-boshqa qiymat yozsa, conflict qaytariladi.

Server-side apply bir necha mustaqil tizim (CI, HPA, operator, qo'lda tuzatish) bitta obyektni boshqarganda xavfsiz: kim qaysi maydonni yozganini `metadata.managedFields` saqlaydi.

## Chuqurroq: so'rovlar, to'qnashuvlar va narx

- **`-v` bayrog'i.** `kubectl -v=6` har HTTP so'rovning metodi, URL'i va statusini chop etadi. `-v=8` so'rov va javob sarlavhalari hamda javob tanasini qo'shadi. `kubectl -v=8` dagi `X-Kubernetes-Pf-...` sarlavhalari API server'ning Priority and Fairness tizimi (so'rovlarni navbatlashtirish) belgilaridir.
- **Server-side printing.** `kubectl get` `Accept: application/json;as=Table;...` yuboradi. Server ustunlarni (`NAME`, `READY`, `AGE`) o'zi hisoblab Table qaytaradi. Shuning uchun kubectl CRD ustunlarini ham bilmay ko'rsata oladi, `-o yaml` esa to'liq obyektni so'raydi.
- **OpenAPI sxemalari.** `kubectl apply` boshida `/openapi/v3` dan sxemalarni oladi (manifest'ni oldindan tekshirish uchun). Bu so'rovlar quyidagi jadvallarda tashlab ketilgan, lekin `-v=6` da ko'rinadi.
- **`fieldManager`.** Har yozuvga manager nomi qo'shiladi (`kubectl-client-side-apply`, `kubectl-create`, `kubectl-edit`, yoki `--field-manager` bilan sizniki). `fieldValidation=Strict` noma'lum maydonlarni rad etadi: manifest'dagi xato yozilgan maydon (`replica:`) jimgina e'tiborsiz qolmaydi, xato beradi.
- **Conflict.** Server-side apply'da boshqa manager egalik qilayotgan maydonni o'zgartirmoqchi bo'lsangiz xato keladi. Uch yo'l: manifest'dan maydonni olib tashlash (egalikdan voz kechish), qiymatni mavjudiga tenglab egalikni bo'lishish (co-own), yoki `--force-conflicts` bilan egalikni olish.
- **Bog'langan resurs.** Bitta `kubectl scale` ikkita so'rov: avval GET (obyektni o'qish), keyin PATCH `.../scale`. Bitta buyruq bir necha so'rov bo'lishi mumkin, shuning uchun sekinlikni `-v=6` bilan ajrating.
- **Watch uzilishi.** Watch uzoq muddatli ulanish, balanslovchi yoki proxy uni qirqishi mumkin. Mijoz oxirgi olgan `resourceVersion` dan qayta ochadi. Server timeout berganda ham shu. `BOOKMARK` voqealari (`allowWatchBookmarks=true`) qisqa tarix oynasi ta'sirini kamaytiradi: server mijozga "shu versiyagacha hammasi yuborildi" deb xabar beradi, lekin ularni kafolat deb bo'lmaydi.

## Misol: list, watch va kesh

Avval modelda `list` va `watch` birga qanday kesh yaratishini ko'ramiz. Mijoz ro'yxatni oladi, kesh quradi, keyin `watch` voqealari bilan yangilaydi. O'zgarishlardan keyin kesh serverdagi holat bilan bir xil bo'lishi kerak.

```ops run
const c = new ops.k8s.Cluster({ seed: 6 });
c.apply(`apiVersion: v1
kind: ConfigMap
metadata: { name: tracker-cfg }
data: { mode: blue }`);
const list = c.api.list("ConfigMap");
console.log("list:", list.kind, "rv", list.metadata.resourceVersion, "obyekt", list.items.length);
const cache = new Map<string, any>(list.items.map((o: any) => [o.metadata.name, o]));
const log: string[] = [];
const stop = c.api.watch("ConfigMap", (type, o) => {
  log.push(`${type} ${o.metadata.name} rv=${o.metadata.resourceVersion} mode=${o.data?.mode}`);
  if (type === "DELETED") cache.delete(o.metadata.name); else cache.set(o.metadata.name, o);
});
c.apply(`apiVersion: v1
kind: ConfigMap
metadata: { name: extra }
data: { mode: x }`);
c.patch("ConfigMap", "tracker-cfg", { data: { mode: "green" } });
c.patch("ConfigMap", "tracker-cfg", { data: { mode: "red" } });
c.delete("ConfigMap", "extra");
stop();
console.log(log.join("\n"));
const fmt = (os: any[]) => os.map((o) => `${o.metadata.name}=${o.data.mode}@${o.metadata.resourceVersion}`).join(", ");
console.log("kesh:  ", fmt([...cache.values()]));
console.log("server:", fmt(c.api.list("ConfigMap").items));
ops.table(c.api.requests.filter((r) => r.kind === "ConfigMap").map((r) => ({ verb: r.verb, name: r.name, manager: r.user, code: r.code })));
```

```text
list: ConfigMapList rv 1011 obyekt 1
ADDED extra rv=1012 mode=x
MODIFIED tracker-cfg rv=1013 mode=green
MODIFIED tracker-cfg rv=1014 mode=red
DELETED extra rv=1015 mode=x
kesh:   tracker-cfg=red@1014
server: tracker-cfg=red@1014
 verb   | name        | manager                   | code
--------+-------------+---------------------------+------
 create | tracker-cfg | kubectl-client-side-apply | 201
 list   |             | api                       | 200
 create | extra       | kubectl-client-side-apply | 201
 update | tracker-cfg | kubectl-patch             | 200
 update | tracker-cfg | kubectl-patch             | 200
 delete | extra       | kubectl                   | 200
 list   |             | api                       | 200
```

`list` javobida `resourceVersion` 1011, undan keyingi har yozuv yangi, kattaroq qiymat oladi (1012, 1013, ...). Barcha to'rt voqea tartib bilan keldi va kesh serverdagi bilan bir xil bo'ldi: `tracker-cfg=red@1014`. Audit jadvalida har yozuv o'z manager nomi bilan ko'rinadi (`kubectl-client-side-apply`, `kubectl-patch`, `kubectl`). Real klasterda ham `kubectl apply` shunday yozadi (quyida). Modelda watch faqat ochilgandan keyingi voqealarni beradi (real klasterda esa `resourceVersion` berilsa, o'tmish voqealari ham qaytadi, quyida ko'ramiz).

### Real klaster: har buyruq qanday so'rov

Real k3s (Kubernetes 1.37) da `l46` namespace. Birinchi: bitta oddiy `get` ning to'liq HTTP ko'rinishi:

```bash
kubectl -n l46 get cm tracker-cfg -v=8 2>&1 | grep -E '"Request" verb|Accept:|"Response" status|Response Body'
```

```text
"Request" verb="GET" url="/api/v1/namespaces/l46/configmaps/tracker-cfg" headers=<
	Accept: application/json;as=Table;v=v1;g=meta.k8s.io,application/json;as=Table;v=v1beta1;g=meta.k8s.io,application/json
"Response" status="200 OK" headers=<
"Response Body" body="{\"kind\":\"Table\",\"apiVersion\":\"meta.k8s.io/v1\",\"metadata\":{\"resourceVersion\":\"5344\"},\"columnDefinitions\":[...
```

Bitta `GET`, so'rovda `as=Table` (server-side printing), javob `kind: Table` va unda `resourceVersion` 5344. Endi turli buyruqlarning `-v=6` natijasi (`openapi` va `fieldManager` qismlari qisqartirilgan):

```text
$ kubectl get pods -A
GET    /api/v1/pods?limit=500                                          200 OK
$ kubectl get node vm
GET    /api/v1/nodes/vm                                                200 OK
$ kubectl -n l46 create deployment web --image=nginx:alpine
POST   /apis/apps/v1/namespaces/l46/deployments                        201 Created
$ kubectl -n l46 scale deploy web --replicas=2
GET    /apis/apps/v1/namespaces/l46/deployments/web                    200 OK
PATCH  /apis/apps/v1/namespaces/l46/deployments/web/scale              200 OK
$ kubectl -n l46 delete deploy web
DELETE /apis/apps/v1/namespaces/l46/deployments/web                    200 OK
GET    /apis/apps/v1/namespaces/l46/deployments/web                    404 Not Found
```

Hamma yo'llar yuqoridagi tuzilishga mos: `Node` klaster darajasida (`/api/v1/nodes/vm`), Deployment `apps` guruhida, `scale` subresource. `kubectl delete` o'chirgandan keyin obyekt haqiqatan yo'qolganini tasdiqlash uchun yana GET qiladi (404 shu uchun). Bu jadvaldagi tuzilmaning o'zini mashqda yozasiz.

### Real klaster: client-side va server-side apply

Client-side apply ketma-ketligi (`-v=6`, `/openapi/` so'rovlari tashlab ketilgan):

```text
$ kubectl apply -f cm.yaml            (yangi obyekt)
GET    /api/v1/namespaces/l46/configmaps/ingest-cfg                    404 Not Found
POST   /api/v1/namespaces/l46/configmaps?fieldManager=kubectl-client-side-apply   201 Created
$ kubectl apply -f cm.yaml            (o'zgarishsiz)
GET    /api/v1/namespaces/l46/configmaps/ingest-cfg                    200 OK
$ kubectl apply -f cm.yaml            (mode: blue -> green)
GET    /api/v1/namespaces/l46/configmaps/ingest-cfg                    200 OK
PATCH  /api/v1/namespaces/l46/configmaps/ingest-cfg?fieldManager=kubectl-client-side-apply   200 OK
```

Birinchi buyruq `404` olib POST qildi, ikkinchi buyruq farq topmadi va hech narsa yubormadi (faqat o'qidi), uchinchisi farqni hisoblab PATCH qildi. `404` xato emas: kubectl "obyekt bormi?" deb so'radi. Server-side apply esa bitta PATCH yuboradi:

```bash
kubectl apply --server-side --field-manager=ci -f dep.yaml -v=8 2>&1 | grep -E '"Request" verb="PATCH|Content-Type: application/apply|"Response" status'
```

```text
"Request" verb="PATCH" url="/apis/apps/v1/namespaces/l46/deployments/ingest-ssa?fieldManager=ci&fieldValidation=Strict&force=false" headers=<
	Content-Type: application/apply-patch+yaml
"Response" status="201 Created" headers=<
```

PATCH, `application/apply-patch+yaml` va `fieldManager=ci`: server yangi obyektni yaratdi (`201`), `force=false` esa conflict bo'lsa to'xtash degani. Endi 43-darsdagi "maydonga bitta ega" qoidasi amalda. Deployment `replicas: 3` bilan qo'llangan. Keyin kimdir `scale` qildi:

```bash
kubectl -n l46 scale deploy ingest-ssa --replicas=5
kubectl apply --server-side --field-manager=ci -f dep.yaml
```

```text
deployment.apps/ingest-ssa scaled
error: Apply failed with 1 conflict: conflict with "kubectl" with subresource "scale" using apps/v1: .spec.replicas
Please review the fields above--they currently have other managers. Here
are the ways you can resolve this warning:
* If you intend to manage all of these fields, please re-run the apply
  command with the `--force-conflicts` flag.
* If you do not intend to manage all of the fields, please edit your
  manifest to remove references to the fields that should keep their
  current managers.
* You may co-own fields by updating your manifest to match the existing
  value; in this case, you'll become the manager if the other manager(s)
  stop managing the field (remove it from their configuration).
See https://kubernetes.io/docs/reference/using-api/server-side-apply/#conflicts
```

Server `.spec.replicas` maydoniga `kubectl` (`scale` subresource) egalik qilayotganini aytdi va CI'ning `3` qiymatini jimgina qo'ymadi. Egalarni `managedFields` ko'rsatadi:

```bash
kubectl -n l46 get deploy ingest-ssa --show-managed-fields -o json | jq -c '.metadata.managedFields[]|{manager,operation,subresource}'
```

```text
{"manager":"ci","operation":"Apply","subresource":null}
{"manager":"kubectl","operation":"Update","subresource":"scale"}
{"manager":"k3s","operation":"Update","subresource":"status"}
```

Uch manager: `ci` (sizning manifest'ingiz), `kubectl` (`scale`) va `k3s` (controller'lar yozgan `status`; k3s'da hammasi `k3s` nomi bilan, 44-darsda). Real loyihada `replicas` ni HPA boshqarsa, manifest'dan `replicas` olib tashlanadi: shunda CI bu maydonga da'vo qilmaydi va conflict ham chiqmaydi.

### Real klaster: resourceVersion bilan watch

Endi watch'ning real ko'rinishi. Avval `list` qilib `resourceVersion` olamiz, keyin pod'ni o'chiramiz va o'sha versiyadan watch ochamiz (`jq` bilan voqea turi, nom oxiri, phase va `resourceVersion`):

```bash
R=$(kubectl get --raw /api/v1/namespaces/l46/pods | jq -r .metadata.resourceVersion)   # 5471
kubectl -n l46 delete pod ingest-ssa-xxxxx-4hgbx --wait=false
kubectl get --raw "/api/v1/namespaces/l46/pods?watch=1&resourceVersion=$R&timeoutSeconds=2" | jq -r '[.type, .object.metadata.name[-5:], .object.status.phase, .object.metadata.resourceVersion] | @tsv'
```

```text
MODIFIED	4hgbx	Running	5472
ADDED	wqmsk	Pending	5473
MODIFIED	wqmsk	Pending	5475
MODIFIED	4hgbx	Running	5478
MODIFIED	wqmsk	Pending	5482
MODIFIED	4hgbx	Succeeded	5484
MODIFIED	wqmsk	Pending	5488
MODIFIED	wqmsk	Running	5491
MODIFIED	4hgbx	Succeeded	5494
DELETED	4hgbx	Succeeded	5495
```

Watch o'sha `5471` dan keyingi hamma o'zgarishni, jumladan o'chirish boshlangandan keyingi voqealarni (watch ochilishidan oldin sodir bo'lganlarni ham) qaytardi: `resourceVersion` 5472 dan 5495 gacha monoton oshadi. Birinchi voqea pod'ga `deletionTimestamp` qo'yilishi, ikkinchisi ReplicaSet'ning yangi pod yaratishi: 43-darsdagi loop aynan shu oqimni kuzatadi. Raqamlar bitta ro'yxatga emas, global hisoblagichdan keladi (`wqmsk` va `4hgbx` voqealari aralash). Eskirgan versiyadan watch esa rad etiladi:

```bash
kubectl get --raw "/api/v1/namespaces/l46/pods?watch=1&resourceVersion=1&timeoutSeconds=2" | jq -c '{type, code:.object.code, reason:.object.reason, message:.object.message}'
```

```text
{"type":"ERROR","code":410,"reason":"Expired","message":"too old resource version: 1 (4876)"}
```

`410 Expired`: server 4876 dan oldingi tarixni allaqachon tozalagan (compaction). Mijoz keshni tashlab qayta `list` qilishi kerak. Nega tarix kesiladi va qayerda saqlanadi, 47-darsda (k3s'da bu etcd emas, kine/SQLite).

### Mashq: REST yo'li

Yuqoridagi jadvaldagi mantiqni o'zingiz yozing. Starter har so'rovni asosiy guruhning `get` yo'li sifatida qaytaradi.

```ops run
type Kind = { group: string; version: string; plural: string; namespaced: boolean };
const KINDS: Record<string, Kind> = {
  Pod: { group: "", version: "v1", plural: "pods", namespaced: true },
  ConfigMap: { group: "", version: "v1", plural: "configmaps", namespaced: true },
  Node: { group: "", version: "v1", plural: "nodes", namespaced: false },
  Deployment: { group: "apps", version: "v1", plural: "deployments", namespaced: true },
  Job: { group: "batch", version: "v1", plural: "jobs", namespaced: true },
  StorageClass: { group: "storage.k8s.io", version: "v1", plural: "storageclasses", namespaced: false },
};
type Opts = { namespace?: string; name?: string; subresource?: string; resourceVersion?: string };

function request(verb: string, kind: string, opts: Opts = {}): string {
  const k = KINDS[kind];
  // TODO: guruh (/api yoki /apis), namespace, name, subresource, metod va watch parametrlari
  return `GET /api/${k.version}/namespaces/${opts.namespace ?? "default"}/${k.plural}/${opts.name}`;
}

console.log(request("get", "Pod", { namespace: "l46", name: "web-1" }));
console.log(request("patch", "Deployment", { namespace: "l46", name: "web", subresource: "scale" }));
```

```ops test
check("core get: GET /api/v1/namespaces/l46/pods/web-1", () => request("get", "Pod", { namespace: "l46", name: "web-1" }) === "GET /api/v1/namespaces/l46/pods/web-1");
check("apps guruhi, subresource: PATCH .../deployments/web/scale", () => request("patch", "Deployment", { namespace: "l46", name: "web", subresource: "scale" }) === "PATCH /apis/apps/v1/namespaces/l46/deployments/web/scale");
check("klaster turi namespace'siz: GET /api/v1/nodes/vm", () => request("get", "Node", { name: "vm", namespace: "x" }) === "GET /api/v1/nodes/vm");
check("create kolleksiyaga POST, nomsiz", () => request("create", "Job", { namespace: "l46" }) === "POST /apis/batch/v1/namespaces/l46/jobs");
check("list hamma namespace'dan: GET /api/v1/pods", () => request("list", "Pod") === "GET /api/v1/pods");
check("watch resourceVersion bilan", () => request("watch", "ConfigMap", { namespace: "l46", resourceVersion: "5471" }) === "GET /api/v1/namespaces/l46/configmaps?watch=true&resourceVersion=5471");
check("delete va update metodlari, boshqa guruh", () => request("delete", "StorageClass", { name: "fast" }) === "DELETE /apis/storage.k8s.io/v1/storageclasses/fast" && request("update", "Deployment", { namespace: "a", name: "b", subresource: "status" }) === "PUT /apis/apps/v1/namespaces/a/deployments/b/status");
```

## Qachon qo'llamaslik kerak

- **Polling o'rniga watch.** CI yoki skriptda `while true; do kubectl get ...; sleep 1; done` API server'ni yuklaydi. Kutish uchun `kubectl wait --for=condition=...` yoki `kubectl rollout status` (watch ishlatadi). Katta klasterda "list butun klasterni" so'rovlari ham qimmat: `-A` va katta ro'yxatlarni cheklang, label selector bering.
- **`kubectl apply` hamma narsa uchun emas.** Client-side apply bir muallifli manifest uchun yetarli. Bir obyektni bir necha tizim boshqarsa (CI, HPA, operator), server-side apply va aniq field manager nomlari ishlating, aks holda ular bir-biri ustidan jimgina yozadi.
- **`--force-conflicts` ni odat qilmang.** U conflict signalini o'chiradi: boshqa tizim yozgan maydon ustidan yozadi va keyin u o'z qiymatini qaytarib yozishi mumkin. Conflict xabari ko'pincha haqiqiy muammoni ko'rsatadi (ikki eganing bitta maydoni).
- **`kubectl edit` va `patch` bilan klaster holatini o'zgartirish.** Manifest'ga yozilmagan o'zgarish keyingi apply'da yo'qoladi yoki conflict beradi (drift, 80-darsda GitOps).
- **`-v=8` ni CI loglarida yoqmang.** U javob tanasini chop etadi: Secret o'qilsa, uning (base64) ma'lumotlari logga tushadi.

## Production'da

- Sekin yoki tushunarsiz buyruqda `-v=6` ni birinchi yoqing: nechta so'rov, qaysi biri sekin (`milliseconds` qiymati), qaysi biri xato. `-v=8` faqat sarlavha va tanani ko'rish kerak bo'lganda.
- RBAC debug: `kubectl auth can-i patch deployments/scale -n prod --as=system:serviceaccount:ci:deployer` kabi subresource bilan tekshiring (116-darsda).
- CI'da `kubectl apply --server-side --field-manager=<ilova nomi>` ishlating va `replicas` kabi boshqa tizim boshqaradigan maydonlarni manifest'dan chiqaring. `kubectl diff --server-side` o'zgarishni oldindan ko'rsatadi.
- Controller yozayotgan bo'lsangiz: list-then-watch'ni qo'lda emas, tayyor informer bilan qiling (48-darsda): 410, qayta ulanish va bookmark'larni u hal qiladi.
- API server yuklamasini metrikalar bilan kuzating: `apiserver_request_total` (verb va resource bo'yicha) va `apiserver_request_duration_seconds` (13-modulda Prometheus). Qimmat `list` so'rovlari `LIST` verb'i bo'yicha ajralib turadi.

## Xulosa

- kubectl oddiy REST mijoz: `get/list/watch` GET, `create` POST, `update` PUT, `patch` PATCH, `delete` DELETE. Yo'l `/api/v1/...` (asosiy guruh) yoki `/apis/<guruh>/<versiya>/...`, subresource (`scale`, `status`) oxirida va RBAC'da alohida.
- `kubectl -v=6` har buyruq ortidagi haqiqiy so'rovlarni ko'rsatadi, `-v=8` sarlavha va javob tanasini. `kubectl get` serverdan Table so'raydi (server-side printing).
- List-then-watch: `list` javobidagi `resourceVersion` dan `watch` ochiladi va o'zgarishlar tartib bilan, o'tkazib yuborilmay keladi. Tarix chegaralangan, eski versiya `410 Expired` beradi va mijoz qayta `list` qilishi kerak.
- Client-side apply farqni kubectl'da hisoblaydi (GET va POST yoki PATCH), server-side apply esa bitta PATCH yuboradi va maydon egaligini (field manager) saqlaydi.
- Boshqa manager egalik qilgan maydonni o'zgartirishga urinish conflict beradi: manifest'dan maydonni olib tashlang yoki ataylab `--force-conflicts` ishlating.
