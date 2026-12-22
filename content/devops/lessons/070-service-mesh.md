---
n: 70
slug: service-mesh
title: "Service mesh: sidecar, ambient va mTLS"
summary: "Service mesh servislar orasidagi trafikni ilova kodidan tashqarida boshqaradi: mTLS, identifikatsiya, authorization, retry va telemetriya. Sidecar rejimida har pod'ga proxy (Istio'da Envoy, Linkerd'da linkerd2-proxy) admission webhook bilan qo'shiladi va iptables orqali trafikni ushlaydi. Istio ambient'da har node'da ztunnel (L4, mTLS, HBONE port 15008) va kerak bo'lsa namespace uchun waypoint proxy (Envoy, L7). Identifikator ServiceAccount'ga bog'langan sertifikat, PeerAuthentication rejimlari (PERMISSIVE, STRICT, DISABLE) va ierarxiyasi, ztunnel L7 atributli AuthorizationPolicy'ni qanday o'tkazib yuboradi, NetworkPolicy bilan o'zaro ta'sir. Real k3s'da mesh o'rnatilmagani, Gateway API CRD'lari va ServiceAccount identifikatori ko'rsatiladi, manifestlar Istio va Linkerd hujjatlari bo'yicha tushuntiriladi, laboratoriyada hop soni, resurs hisobi va policy enforcement hisoblanadi."
duration: 60
sources:
  - id: istio-ambient
    note: "Ambient mode overview: ztunnel (per-node L4 proxy), waypoint proxy (L7), qatlamli yondashuv, sidecar rejimi bilan birga yashashi; HBONE va port 15008; istio.io/dataplane-mode label'i"
  - id: istio-security
    note: "Istio security concepts: PeerAuthentication rejimlari (PERMISSIVE, STRICT, DISABLE), selector bo'yicha mesh/namespace/workload ierarxiyasi, AuthorizationPolicy, principals formati"
  - id: linkerd
    note: "Linkerd: avtomatik proxy injection (linkerd.io/inject annotation, admission webhook), avtomatik mTLS (identity CA, ServiceAccount'ga bog'langan sertifikatlar)"
quiz:
  - q: "Namespace'ga `istio-injection=enabled` label'i qo'yildi. Mavjud `ingest-api` pod'lari hech o'zgarmadi, sidecar yo'q. Nega va nima qilish kerak?"
    options:
      - "Label ishlamagan: har Deployment'ga proxy konteynerni qo'lda yozish kerak bo'ladi"
      - "Istio sidecar'ni DaemonSet pod'lariga qo'shadi: ilovani DaemonSet qilish kerak"
      - "Sidecar mavjud pod'ga bir necha daqiqada qo'shiladi: kutib turish kifoya"
      - "Sidecar webhook orqali pod yaratilganda qo'shiladi: mavjud pod'larni qayta yaratish kerak"
    answer: 3
    explain: "Injection mutating admission webhook orqali pod yaratilish vaqtida bajariladi, shuning uchun faqat yangi pod'lar proxy oladi. Rollout restart pod'larni qayta yaratadi. Ambient rejimda `istio.io/dataplane-mode=ambient` label'i qo'yilganda restart kerak emas, chunki proxy pod ichida emas, node'dagi ztunnel'da."
  - q: "Ambient mesh'da namespace `istio.io/dataplane-mode=ambient` bilan belgilangan, waypoint yo'q. Qaysi imkoniyat ISHLAYDI?"
    options:
      - "mTLS hamda `principals` bo'yicha L4 authorization"
      - "HTTP yo'li (`paths`) bo'yicha `AuthorizationPolicy`"
      - "HTTPRoute orqali trafikni 90/10 nisbatda bo'lish"
      - "HTTP header'ga qarab retry qilishni sozlash"
    answer: 0
    explain: "ztunnel L3/L4 darajasida ishlaydi: mTLS, autentifikatsiya, L4 authorization va telemetriya. HTTP yo'li, route'lar va retry kabi L7 imkoniyatlar waypoint proxy (Envoy) qo'shilgandan keyin mavjud bo'ladi, shunda uning Gateway'i `istio-waypoint` sinfidan yaratiladi va workload'lar `istio.io/use-waypoint` label'i bilan unga yo'naltiriladi."
  - q: "Ambient'da ztunnel'ga yo'naltirilgan `DENY` siyosati faqat `to.operation.methods: [\"DELETE\"]` dan iborat. Waypoint yo'q. `DELETE` so'rovi nima bo'ladi?"
    options:
      - "Rad etiladi: DENY waypoint'siz ham ztunnel'da ijro etiladi"
      - "Rad etiladi: ztunnel siyosatni xato deb, hamma trafikni bloklaydi"
      - "O'tadi: ztunnel L7 darajasidagi `methods` qoidasini baholay olmaydi"
      - "O'tadi: DENY waypoint'ni avtomatik o'rnatguncha kutib turadi"
    answer: 2
    explain: "Istio hujjati: faqat L7 atributli DENY ztunnel'da o'tkazib yuboriladi va hech narsani bloklamaydi. Xavfli joyi: siyosat yozilgan, lekin ijro etilmayapti. Yechim: waypoint'ga biriktirish yoki siyosatni L4 atributlarga (principals, namespaces, ports) asoslash. ALLOW'da esa o'xshash qoida o'tkazib yuborilib, trafik rad etiladi."
  - q: "Ambient namespace'da default-deny ingress `NetworkPolicy` qo'yildi va ilova portiga ruxsat berildi. Mesh trafigi uzildi. Nega?"
    options:
      - "NetworkPolicy ambient mesh bilan mos emas, uni o'chirib tashlash kerak"
      - "Trafik 15008 portdagi HBONE orqali keladi, unga ruxsat yo'q"
      - "mTLS sabab NetworkPolicy manba pod label'ini o'qiy olmay, hammasini rad etadi"
      - "ztunnel NetworkPolicy'ni chetlab o'tadi, demak uzilish boshqa sababdan"
    answer: 1
    explain: "Hujjat: ambient NetworkPolicy'ni hech qachon chetlab o'tmaydi. Tunnellangan trafik maqsad pod'ga 15008 portga keladi va ztunnel uni asl portga yo'naltiradi. NetworkPolicy tashqarida bo'lgani uchun faqat ilova portiga ruxsat yetmaydi. 15008 ga ham ingress qoidasi qo'shing."
  - q: "`PeerAuthentication` namespace uchun `STRICT`, shu namespace'dagi `legacy-importer` workload'iga esa selector bilan `DISABLE`, mesh-wide policy yo'q. `legacy-importer` va boshqa pod'lar uchun amaldagi rejim?"
    options:
      - "`legacy-importer`da `DISABLE`, qolgan pod'larda esa `STRICT`"
      - "Hammasida `STRICT`: qattiqroq rejim torroq siyosatdan ustun"
      - "Hammasida `DISABLE`: keyinroq yaratilgan siyosat ustun keladi"
      - "Hammasida `PERMISSIVE`: ziddiyatli siyosatlar default'ga qaytadi"
    answer: 0
    explain: "Istio eng tor mos siyosatni qo'llaydi: workload-specific, keyin namespace-wide, keyin mesh-wide. `legacy-importer` o'z siyosatini oladi (DISABLE), boshqalar namespace siyosatini (STRICT). Yaratilish tartibi faqat bir scope'dagi bir nechta siyosat orasida hal qiladi (eskisi yutadi)."
  - q: "Nega service mesh'dagi identifikator NetworkPolicy'dagi label selector'dan kuchliroq autentifikatsiya beradi?"
    options:
      - "Mesh pod label'larini shifrlab saqlaydi, shuning uchun ularni soxtalashtirib bo'lmaydi"
      - "Mesh pod IP'larini o'zgartirmaydi, shuning uchun manzil ishonchli identifikator bo'ladi"
      - "NetworkPolicy TCP'ni tushunadi, mesh esa HTTP'ni ham, shuning uchun manba aniqlanadi"
      - "ServiceAccount'ga bog'langan sertifikat har ulanishda mTLS bilan tekshiriladi"
    answer: 3
    explain: "NetworkPolicy pod label'lari va IP'lariga tayanadi: label'ni o'zgartirish huquqi bor foydalanuvchi pod'ni boshqa selector'ga ko'chira oladi. Mesh'da identifikator pod'ning ServiceAccount'iga bog'langan, mesh CA imzolagan sertifikat. Uni soxtalashtirish uchun CA yoki ServiceAccount'ga kirish kerak. TCP/UDP farqi sabab emas."
  - q: "Jamoada 3 ta servis, hammasi bitta namespace'da, faqat tashqi trafikni TLS bilan Ingress'da tugatish va oddiy retry kerak. Mesh haqida qaror?"
    options:
      - "Istio ambient o'rnatish: sidecar'siz mesh'ning resurs va operatsion yuki nolga teng"
      - "Mesh kerak emas: Ingress'dagi TLS, `NetworkPolicy` va klient kutubxonasi retry'i yetadi"
      - "Sidecar rejimini o'rnatish: ambient kichik klaster uchun mo'ljallanmagan"
      - "Istio o'rnatish: mesh'siz servislar orasida mTLS qilib bo'lmaydi"
    answer: 1
    explain: "Mesh qiymati servislar ko'p, tillar xilma-xil, mTLS va uniform policy markazdan kerak bo'lganda ortadi. Kichik tizimda u operatsion yuk va resurs sarfini oshiradi. Ingress TLS, NetworkPolicy va kutubxona darajasidagi retry kerakli ishlarni qoplaydi. Mesh'siz mTLS mumkin (kutubxona yoki cert-manager bilan), faqat ko'proq qo'lda ish."
task:
  title: "PeerAuthentication: amaldagi mTLS rejimi"
  prompt: |
    `effectiveMode(policies, w)` funksiyasini yozing: workload `w` uchun Istio'ning amaldagi `PeerAuthentication` rejimini qaytaradi (`STRICT`, `PERMISSIVE` yoki `DISABLE`).

    Qoidalar (Istio security concepts hujjatidagidek):

    - **Mesh-wide**: root namespace (`istio-system`) dagi selector'siz siyosat. **Namespace-wide**: workload namespace'idagi selector'siz siyosat. **Workload-specific**: workload namespace'idagi, selector'i workload label'lariga to'liq mos siyosat.
    - Bir scope'da bir nechta mos siyosat bo'lsa eng eskisi (`created` kichigi) amal qiladi.
    - Eng tor scope amal qiladi (workload, keyin namespace, keyin mesh), lekin siyosatda `mode` berilmagan bo'lsa kengroq scope'dan meros olinadi. Hech narsa berilmagan bo'lsa `PERMISSIVE`.

    Starter birinchi siyosatni oladi va scope'ni hisobga olmaydi. Testlar mesh, namespace va workload scope'larini, meros va "eng eskisi" qoidasini tekshiradi.
  lang: ts
  starter: |
    type Mode = "STRICT" | "PERMISSIVE" | "DISABLE";
    type PeerAuth = { ns: string; created: number; selector?: Record<string, string>; mode?: Mode };
    type Workload = { ns: string; labels: Record<string, string> };
    const ROOT = "istio-system"; // root namespace: shu yerdagi selector'siz siyosat butun mesh uchun

    // Workload uchun amaldagi mTLS rejimi. Qoidalar (Istio hujjati):
    // - mesh-wide: ROOT'dagi selector'siz siyosat; namespace-wide: workload namespace'idagi selector'siz;
    //   workload-specific: workload namespace'idagi selector'i workload label'lariga mos siyosat.
    // - Bir scope'da bir nechta siyosat bo'lsa eng eskisi (kichik `created`) amal qiladi.
    // - Eng tor scope amal qiladi, lekin mode berilmagan bo'lsa kengroq scope'dan meros olinadi.
    // - Hech narsa berilmagan bo'lsa PERMISSIVE.
    function effectiveMode(policies: PeerAuth[], w: Workload): Mode {
      // TODO
      return policies.length ? policies[0].mode ?? "PERMISSIVE" : "PERMISSIVE";
    }

    const policies: PeerAuth[] = [
      { ns: ROOT, created: 1, mode: "STRICT" },
      { ns: "l70", created: 2, mode: "PERMISSIVE" },
    ];
    console.log("l70/dashboard:", effectiveMode(policies, { ns: "l70", labels: { app: "dashboard" } }));
    console.log("prod/api:", effectiveMode(policies, { ns: "prod", labels: { app: "api" } }));
  solution: |
    type Mode = "STRICT" | "PERMISSIVE" | "DISABLE";
    type PeerAuth = { ns: string; created: number; selector?: Record<string, string>; mode?: Mode };
    type Workload = { ns: string; labels: Record<string, string> };
    const ROOT = "istio-system"; // root namespace: shu yerdagi selector'siz siyosat butun mesh uchun

    // Workload uchun amaldagi mTLS rejimi. Qoidalar (Istio hujjati):
    // - mesh-wide: ROOT'dagi selector'siz siyosat; namespace-wide: workload namespace'idagi selector'siz;
    //   workload-specific: workload namespace'idagi selector'i workload label'lariga mos siyosat.
    // - Bir scope'da bir nechta siyosat bo'lsa eng eskisi (kichik `created`) amal qiladi.
    // - Eng tor scope amal qiladi, lekin mode berilmagan bo'lsa kengroq scope'dan meros olinadi.
    // - Hech narsa berilmagan bo'lsa PERMISSIVE.
    function effectiveMode(policies: PeerAuth[], w: Workload): Mode {
      const noSel = (p: PeerAuth) => !p.selector || Object.keys(p.selector).length === 0;
      const oldest = (ps: PeerAuth[]) => [...ps].sort((a, b) => a.created - b.created)[0];
      const mesh = oldest(policies.filter((p) => p.ns === ROOT && noSel(p)));
      const nsWide = oldest(policies.filter((p) => p.ns === w.ns && noSel(p)));
      const own = oldest(policies.filter((p) => p.ns === w.ns && !noSel(p) && Object.entries(p.selector!).every(([k, v]) => w.labels[k] === v)));
      let mode: Mode = "PERMISSIVE";
      for (const p of [mesh, nsWide, own]) if (p?.mode) mode = p.mode;
      return mode;
    }

    const policies: PeerAuth[] = [
      { ns: ROOT, created: 1, mode: "STRICT" },
      { ns: "l70", created: 2, mode: "PERMISSIVE" },
    ];
    console.log("l70/dashboard:", effectiveMode(policies, { ns: "l70", labels: { app: "dashboard" } }));
    console.log("prod/api:", effectiveMode(policies, { ns: "prod", labels: { app: "api" } }));
  solutionNotes: |
    - Uchta scope'ni alohida topamiz va har birida eng eski siyosatni olamiz: Istio ikkita mesh-wide yoki ikkita namespace-wide siyosat bo'lsa yangisini e'tiborsiz qoldiradi.
    - Rejimni eng kengdan eng torgacha ketma-ket qo'llaymiz: `PERMISSIVE` dan boshlab, `mode` berilgan har siyosat uni almashtiradi. Bu "eng tor yutadi" va "berilmagan mode meros oladi" qoidalarini bitta sikl bilan beradi.
    - Boshqa namespace'dagi siyosat faqat root namespace bo'lsa ta'sir qiladi. Shuning uchun filtr `ns === ROOT` va `ns === w.ns` bilan cheklanadi.
    - Workload selector'i `matchLabels` kabi hamma juftlik mos kelishini talab qiladi (`every`), bo'sh selector esa namespace-wide hisoblanadi.
  checklist:
    - "Mesh-wide faqat root namespace'dagi selector'siz siyosat"
    - "Har scope'da eng eski siyosat tanlanadi"
    - "Eng tor mode berilgan siyosat yutadi, berilmagani meros oladi"
    - "Siyosat yo'q bo'lsa PERMISSIVE"
---

## Muammo

`ingest-api`, `worker`, `dashboard` va yana o'nlab servislar bir klasterda ishlaydi. Xavfsizlik jamoasi uchta talab qo'ydi: servislar orasidagi trafik shifrlansin, `ingest-api` ga faqat `dashboard` va `worker` murojaat qila olsin (nafaqat IP, balki identifikator bo'yicha), har so'rovning kechikishi va xato ulushi servis bo'yicha ko'rinsin. Tillar xilma-xil: Node.js, Go, Python. Har jamoa TLS'ni o'zicha sozladi: biri sertifikat muddatini unutdi va to'satdan `CERT_HAS_EXPIRED` chiqdi, ikkinchisi retry'ni cheksiz qildi va kaskad hosil qildi.

NetworkPolicy (67-dars) bu yerda yetmaydi: u L3/L4 filtr, label va IP bo'yicha ishlaydi, shifrlamaydi va "kim" degan savolga kriptografik javob bermaydi. Bunday ishlarni har servis kodida takrorlash o'rniga, trafik yo'lidagi proxy qatlamiga ko'chirish mumkin. Shu qatlam service mesh. Dars uning ikki shaklini (sidecar va ambient), mTLS identifikatori qayerdan kelishini, policy qayerda ijro etilishini va qachon mesh kerak emasligini ko'rsatadi.

## Asosiy g'oya

### Data plane va control plane

Service mesh ikki qismdan iborat. **Data plane** - trafik yo'lidagi proxy'lar: ular ulanishlarni qabul qiladi va yuboradi, mTLS'ni tugatadi, policy'ni tekshiradi, metrikalar va trace yozadi. **Control plane** - proxy'larni sozlaydigan komponent: sertifikat beradi, siyosatlar va endpoint'larni proxy'larga yetkazadi. Ilova kodi o'zgarmaydi: u oddiy `http://ingest-api` ga ulanadi, proxy esa uni shifrlab maqsad proxy'ga yetkazadi.

### Sidecar rejimi

Klassik shakl: har pod'ga proxy konteyner qo'shiladi. Istio'da bu Envoy, Linkerd'da `linkerd-proxy`. Qo'shish pod yaratilganda mutating admission webhook orqali bajariladi (pod ichidagi sidecar konteynerlar 49-darsda, admission webhook'lar 118-darsda). Istio'da namespace'ga `istio-injection=enabled` label'i qo'yiladi, Linkerd'da `linkerd.io/inject: enabled` annotation'i. Linkerd hujjatiga ko'ra har pod'ga ikkita konteyner kiradi: init konteyner (`linkerd-init`, iptables bilan barcha kiruvchi va chiquvchi TCP'ni proxy'ga yo'naltiradi, Linkerd CNI plugin yoqilgan bo'lsa u kerak emas) va proxy'ning o'zi. Linkerd 2.20 dan proxy default'da native sidecar konteyner sifatida (init konteyner, `restartPolicy: Always`) qo'shiladi.

Natijalar: (1) injection pod yaratilishda bo'lgani uchun mavjud pod'lar qayta yaratilishi kerak (`kubectl rollout restart`); (2) har pod'da qo'shimcha proxy xotira va CPU yeydi, pod'lar ko'p bo'lsa jami katta; (3) proxy yangilanishi ham pod restart degani; (4) app va proxy bir pod'da yashagani uchun ularning ishga tushish va to'xtash tartibi muhim (55-dars graceful shutdown'dagi kabi muammolar).

### Ambient rejimi

Istio ambient proxy'ni pod'dan chiqaradi va ikki qatlamga ajratadi:

- **ztunnel** - har node'da bitta, Rust'da yozilgan L3/L4 proxy. Vazifasi: mTLS, autentifikatsiya, L4 authorization va telemetriya. U HTTP'ni to'xtatmaydi va header'larni o'qimaydi.
- **waypoint proxy** - kerak bo'lganda qo'shiladigan Envoy deployment'i, application pod'lardan tashqarida ishlaydi, mustaqil o'sadi va yangilanadi. U L7 imkoniyatlar beradi: HTTP routing, L7 authorization, L7 telemetriya.

Namespace yoki pod'ni ambient'ga qo'shish uchun `istio.io/dataplane-mode=ambient` label'i qo'yiladi. Hujjatga ko'ra pod'lar qayta ishga tushirilmaydi va ularda qo'shimcha konteyner ko'rinmaydi. L7 uchun waypoint Gateway API resursi sifatida e'lon qilinadi (`gatewayClassName: istio-waypoint`) va namespace, servis yoki pod unga `istio.io/use-waypoint` label'i bilan biriktiriladi. Sidecar'li va ambient pod'lar bir mesh'da birga ishlay oladi.

Tashish protokoli HBONE: HTTP/2 ustida HTTP CONNECT va mTLS. Bitta shifrlangan ulanishda ko'p ilova ulanishlari multiplekslanadi. Konvensiya bo'yicha HBONE'ni tushunadigan proxy'lar TCP 15008 portda tinglaydi.

```mermaid
flowchart LR
    subgraph N1["node-1"]
        A["dashboard pod"] --> Z1["ztunnel"]
    end
    subgraph N2["node-2"]
        Z2["ztunnel"] --> B["ingest-api pod"]
    end
    Z1 -- "HBONE: mTLS, port 15008" --> Z2
    Z1 -. "L7 kerak bo'lsa" .-> W["waypoint (Envoy)"]
    W -.-> Z2
```

### Identifikator va mTLS

Mesh'ning asosiy qiymati: har workload'ga kriptografik identifikator. Istio'da identifikator pod'ning ServiceAccount'idan kelib chiqadi va `cluster.local/ns/<namespace>/sa/<serviceaccount>` ko'rinishida (hujjat misollarida `principals` shu formatda). Linkerd'da control plane'ning `identity` CA'si har proxy'ga sertifikat beradi; sertifikat pod'ning ServiceAccount'iga bog'langan, hujjatga ko'ra 24 soatda tugaydi va avtomatik yangilanadi. Linkerd default'da meshed pod'lar orasidagi barcha TCP trafikka mTLS qo'llaydi. Ikkala tomon sertifikat ko'rsatadi: server klientni, klient serverni tekshiradi. Natijada policy IP yoki label'ga emas, tekshirilgan identifikatorga yoziladi.

Istio'da mTLS talabi `PeerAuthentication` bilan beriladi: `PERMISSIVE` (mTLS ham, oddiy matn ham qabul qilinadi, migratsiya uchun), `STRICT` (faqat mTLS) va `DISABLE`. Rejim berilmasa kengroq scope'dan meros olinadi, mesh-wide siyosatda ham berilmasa `PERMISSIVE`. Siyosat scope'lari `selector` bilan aniqlanadi: root namespace'dagi selector'siz siyosat butun mesh uchun, boshqa namespace'dagi selector'siz siyosat shu namespace uchun, selector'li siyosat konkret workload'lar uchun. Eng tor mos siyosat amal qiladi.

## Chuqurroq: policy qayerda ijro etiladi, narx va NetworkPolicy

### Ambient'da L4 va L7 policy

`AuthorizationPolicy` ALLOW yoki DENY, `from.source` (principals, namespaces, ipBlocks), `to.operation` (ports, methods, paths, hosts) va `when` bo'limlaridan iborat. ztunnel faqat L4 atributlarni biladi (principals, namespaces, ipBlocks, ports va ularning `not` variantlari). Ijro nuqtasi qabul qiluvchi (server tomondagi) ztunnel. Hujjat L7 atributli qoida ztunnel'ga tushganda nima bo'lishini aniq beradi: ALLOW qoidasi o'tkazib yuboriladi, ya'ni hech qachon mos kelmaydi va trafik rad etiladi; faqat L7 atributli DENY qoidasi o'tkazib yuboriladi va trafik **o'tadi**; L4 va L7 bir elementda aralash DENY'da faqat L4 qismi ijro etiladi (niyatdan kengroq bloklaydi); turli elementlarda bo'lsa L7 element o'tkazib yuboriladi va qoida mos kelmaydi. Policy to'g'ri yozilgan va hech narsani bloklamayotgan bo'lishi mumkin: eng xavfli holat.

### NetworkPolicy bilan birga

NetworkPolicy node'da ijro etiladi va ambient uni hech qachon chetlab o'tmaydi: Istio CNI emas. Mesh trafigi pod'lar orasida 15008 portga HBONE sifatida keladi, shuning uchun default deny ingress bor namespace'da ilova portiga qo'shimcha 15008 ga ham ruxsat berish kerak:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-hbone, namespace: l70 }
spec:
  podSelector: { matchLabels: { app: ingest-api } }
  policyTypes: [Ingress]
  ingress:
  - from:
    - podSelector: {}
    ports:
    - { protocol: TCP, port: 15008 }
```

Ikki qatlam bir-birini to'ldiradi: NetworkPolicy tarmoq qatlamida "kimga kim yeta oladi", mesh policy identifikator va (waypoint bilan) L7 darajada "nimaga ruxsat".

### Narx

Mesh bepul emas. Har trafik yo'lida qo'shimcha proxy hop'lari va ularning kechikishi bor, har komponent CPU va xotira yeydi, control plane qo'shimcha nosozlik nuqtasi, yangi diagnostika qatlami (proxy loglari, `istioctl`/`linkerd` buyruqlari) paydo bo'ladi. Sidecar'da resurs sarfi pod soniga, ambient'da node soniga (va waypoint'larga) proporsional. Aniq raqamlarni faqat o'z klasteringizda o'lchang: `kubectl top pod --containers` sidecar'larning xotirasini beradi.

| Xususiyat | Istio sidecar | Istio ambient | Linkerd |
| --- | --- | --- | --- |
| Proxy joyi | Har pod'da (Envoy) | Node'da ztunnel (L4), kerak bo'lsa waypoint (Envoy, L7) | Har pod'da (linkerd-proxy) |
| Qo'shilish | `istio-injection=enabled`, pod restart | `istio.io/dataplane-mode=ambient`, restart yo'q | `linkerd.io/inject: enabled`, pod restart |
| mTLS | PeerAuthentication bilan | ztunnel, HBONE (15008) | Default'da avtomatik |
| L7 imkoniyatlar | Sidecar'da | Faqat waypoint'da | Proxy'da |

## Misol: real k3s va laboratoriya

Bu muhitda mesh o'rnatilmaydi (klaster umumiy, klaster miqyosidagi o'rnatish taqiqlangan), shuning uchun manifestlar hujjatlar bo'yicha ko'rsatiladi, real klasterdan esa mesh yo'qligini va u foydalanadigan umumiy qismlarni tekshiramiz.

```bash
kubectl get mutatingwebhookconfigurations
kubectl api-resources --api-group=security.istio.io
kubectl get crd | grep gateway.networking.k8s.io | head -3
```

```text
No resources found
NAME   SHORTNAMES   APIVERSION   NAMESPACED   KIND
backendtlspolicies.gateway.networking.k8s.io   Namespaced   v1(storage)           2026-12-16T02:08:29Z
gatewayclasses.gateway.networking.k8s.io       Cluster      v1(storage),v1beta1   2026-12-16T02:08:29Z
gateways.gateway.networking.k8s.io             Namespaced   v1(storage)           2026-12-16T02:08:29Z
```

Mutating webhook yo'q (sidecar injection mexanizmi yo'q), `security.istio.io` API guruhi yo'q (`PeerAuthentication` va `AuthorizationPolicy` bilishmaydi). Gateway API CRD'lari bor (66-dars): waypoint aynan shu API resursi, shuning uchun ambient o'rnatilsa u shu CRD'larga tayanadi. Identifikator formati ham real klasterdan olinadi: ServiceAccount `dashboard` bilan pod `l70` namespace'ida:

```bash
kubectl -n l70 get pod dashboard -o jsonpath='containers: {.spec.containers[*].name}{"\n"}sa: {.spec.serviceAccountName}{"\n"}'
echo "identity: cluster.local/ns/$(kubectl -n l70 get pod dashboard -o jsonpath='{.metadata.namespace}/sa/{.spec.serviceAccountName}')"
```

```text
containers: web
sa: dashboard
identity: cluster.local/ns/l70/sa/dashboard
```

Pod'da bitta konteyner (`web`), sidecar yo'q: mesh'siz pod shunday ko'rinadi. Istio `principals` shu `cluster.local/ns/l70/sa/dashboard` formatida yoziladi.

Ambient'ni yoqish va mTLS'ni majburiy qilish (Istio hujjatidagi shakl, bu klasterda ishga tushirilmadi):

```bash
kubectl label namespace l70 istio.io/dataplane-mode=ambient
istioctl waypoint apply -n l70 --enroll-namespace   # L7 kerak bo'lsa
```

```yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata: { name: default, namespace: l70 }
spec:
  mtls: { mode: STRICT }
---
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata: { name: allow-dashboard, namespace: l70 }
spec:
  selector: { matchLabels: { app: ingest-api } }
  action: ALLOW
  rules:
  - from:
    - source:
        principals: ["cluster.local/ns/l70/sa/dashboard"]
```

Sidecar uchun o'rniga `kubectl label namespace l70 istio-injection=enabled` va `kubectl rollout restart deployment -n l70`. Linkerd'da `kubectl annotate namespace l70 linkerd.io/inject=enabled` va restart.

### Hop'lar, kechikish va resurs

Laboratoriyada trace modeli bilan uchta servisli zanjir (`dashboard` -> `ingest-api` -> `worker-cache` va PostgreSQL) quriladi. Har servis chaqiruvi orasiga rejimga mos proxy'lar qo'yiladi: sidecar'da chaqiruvchi va qabul qiluvchi pod'ning proxy'si, ambient L4'da ikkita node'dagi ztunnel, waypoint bilan yana bitta. `PROXY_MS` modelning farazi (bitta proxy'dan o'tish vaqti 1 ms), o'lchangan qiymat emas. Hop soni va resurs hisobi esa to'g'ridan-to'g'ri sanalgan natija. Resurs jadvalidagi MiB qiymatlari ham faraz.

```ops run
type Node = { service: string; op: string; dur?: number; net?: number; db?: string; children?: Node[] };
const base: Node = { service: "dashboard", op: "GET /map", dur: 4, children: [
  { service: "ingest-api", op: "GET /tracks", dur: 6, children: [
    { service: "worker-cache", op: "GET /last", dur: 3 },
    { service: "postgres", op: "SELECT tracks", db: "postgresql", dur: 12 }] }] };
type Mode = "yo'q" | "sidecar" | "ambient L4" | "ambient + waypoint";
const PROXY_MS = 1;  // modelning farazi: bitta proxy'dan o'tish vaqti (o'lchov emas)
function proxies(mode: Mode, from: string, to: string): string[] {
  if (mode === "sidecar") return [`${from}/envoy`, `${to}/envoy`];
  if (mode === "ambient L4") return ["ztunnel@node-1", "ztunnel@node-2"];
  if (mode === "ambient + waypoint") return ["ztunnel@node-1", "waypoint", "ztunnel@node-2"];
  return [];
}
function mesh(n: Node, mode: Mode): Node {
  const out: Node = { ...n, children: undefined };
  if (!n.children) return out;
  out.children = n.children.map((c) => {
    const inner = c.db ? c : mesh(c, mode);
    const chain = c.db ? [] : proxies(mode, n.service, c.service);
    return chain.reduceRight((acc: Node, p) => ({ service: p, op: "forward", dur: PROXY_MS, net: 0, children: [acc] }), inner);
  });
  return out;
}
const modes: Mode[] = ["yo'q", "sidecar", "ambient L4", "ambient + waypoint"];
const rows = modes.map((m) => {
  const r = ops.trace.simulateRequest(mesh(base, m) as any, { seed: 1 });
  return { rejim: m, span: r.spans.length, hop: r.hops.length, "e2e ms": r.duration };
});
ops.table(rows);

// Resurs: sidecar har pod'da, ztunnel har node'da (faraz: o'lchamlar o'z klasteringizda o'lchanadi)
const SIDECAR_MIB = 60, ZTUNNEL_MIB = 80, WAYPOINT_MIB = 120;
const res = (pods: number, nodes: number, namespaces: number) => ({
  pod: pods, node: nodes,
  "sidecar MiB": pods * SIDECAR_MIB,
  "ambient L4 MiB": nodes * ZTUNNEL_MIB,
  "ambient+waypoint MiB": nodes * ZTUNNEL_MIB + namespaces * WAYPOINT_MIB,
});
ops.table([res(30, 3, 2), res(300, 6, 5)]);
```

```text
 rejim              | span | hop | e2e ms
--------------------+------+-----+--------
 yo'q               | 6    | 2   | 29
 sidecar            | 14   | 6   | 33
 ambient L4         | 14   | 6   | 33
 ambient + waypoint | 18   | 8   | 35
 pod | node | sidecar MiB | ambient L4 MiB | ambient+waypoint MiB
-----+------+-------------+----------------+----------------------
 30  | 3    | 1800        | 240            | 480
 300 | 6    | 18000       | 480            | 1080
```

Mesh'siz so'rov 6 span va 2 hop. Sidecar'da har servis chaqiruvi ikkita proxy hop qo'shadi (chaqiruvchi pod'ning proxy'si va qabul qiluvchining): hop'lar 6 ga, kechikish 4 ms ga o'sdi (4 ta proxy x 1 ms). Ambient L4'da hop soni xuddi shunday: ikkita ztunnel. Farq kechikishda emas, resursda: 30 pod va 3 node'da sidecar 1800 MiB, ambient 240 MiB. Waypoint har chaqiruvga yana bitta proxy qo'shadi (8 hop, +6 ms) va namespace boshiga resurs oladi, shuning uchun uni faqat L7 kerak bo'lgan namespace'larga qo'ying. Pod'lar ko'paygan sari (300 pod, 6 node) sidecar jami 18000 MiB ga yetdi, ambient esa node soniga bog'liq. Bu jadvallar tendensiyani ko'rsatadi: qiymatlar o'zgaradi, tendensiya qoladi.

### Laboratoriyada policy ijrosi

Endi ztunnel va waypoint orasidagi farq. Modelda `AuthorizationPolicy` baholanadi: DENY avval, keyin ALLOW (policy yo'q bo'lsa hammaga ruxsat, ALLOW siyosat bor bo'lsa faqat mos kelganlarga). `forZtunnel` hujjat jadvalidagi qoidani bajaradi: L7 atributli elementlarni o'tkazib yuboradi. Waypoint hamma atributni baholaydi. Bu model soddalashtirilgan: qoidada `from` va `to` bittadan element deb olinadi, `when` yo'q va waypoint'dan tashqari ztunnel'ning L4 tekshiruvi alohida qaytarilmaydi.

```ops run
type Entry = Record<string, string[]>;
type Rule = { from?: { source: Entry }[]; to?: { operation: Entry }[] };
type Policy = { name: string; action: "ALLOW" | "DENY"; rules: Rule[] };
type Req = { principal: string; port: string; method: string; path: string };

const L4 = ["principals", "namespaces", "ports"]; // ztunnel faqat shularni biladi
const l4Only = (e: Entry) => Object.keys(e).every((k) => L4.includes(k));

// ztunnel qoidani ijro eta oladimi: L7 atributli elementlar tashlab yuboriladi (docs: "L7 attributes" jadvali)
function forZtunnel(action: string, rule: Rule): Rule | null {
  const entries = [...(rule.from ?? []).map((f) => f.source), ...(rule.to ?? []).map((t) => t.operation)];
  if (action === "ALLOW") return entries.every(l4Only) ? rule : null;
  const strip = (e: Entry) => Object.fromEntries(Object.entries(e).filter(([k]) => L4.includes(k)));
  if (entries.some((e) => Object.keys(strip(e)).length === 0 && Object.keys(e).length > 0)) return null;
  return { from: rule.from?.map((f) => ({ source: strip(f.source) })), to: rule.to?.map((t) => ({ operation: strip(t.operation) })) };
}
const attr = (k: string, r: Req) => ({ principals: r.principal, ports: r.port, methods: r.method, paths: r.path } as Record<string, string>)[k];
const entryOk = (e: Entry, r: Req) => Object.entries(e).every(([k, vals]) => vals.includes(attr(k, r)));
const ruleOk = (rule: Rule, r: Req) =>
  (!rule.from || rule.from.some((f) => entryOk(f.source, r))) && (!rule.to || rule.to.some((t) => entryOk(t.operation, r)));

function decide(policies: Policy[], r: Req, at: "ztunnel" | "waypoint"): string {
  const live = (p: Policy) => p.rules.map((x) => (at === "ztunnel" ? forZtunnel(p.action, x) : x)).filter((x): x is Rule => x !== null);
  for (const p of policies.filter((p) => p.action === "DENY")) if (live(p).some((x) => ruleOk(x, r))) return `deny (${p.name})`;
  const allows = policies.filter((p) => p.action === "ALLOW");
  if (!allows.length) return "allow";
  return allows.some((p) => live(p).some((x) => ruleOk(x, r))) ? "allow" : "deny (ALLOW mos kelmadi)";
}

const dash = "cluster.local/ns/l70/sa/dashboard";
const stranger = "cluster.local/ns/l70/sa/stranger";
const sets: Record<string, Policy[]> = {
  "ALLOW principal": [{ name: "p1", action: "ALLOW", rules: [{ from: [{ source: { principals: [dash] } }] }] }],
  "ALLOW principal+GET": [{ name: "p2", action: "ALLOW", rules: [{ from: [{ source: { principals: [dash] } }], to: [{ operation: { methods: ["GET"] } }] }] }],
  "DENY faqat DELETE": [{ name: "p3", action: "DENY", rules: [{ to: [{ operation: { methods: ["DELETE"] } }] }] }],
};
const reqs: [string, Req][] = [
  ["dashboard GET", { principal: dash, port: "8080", method: "GET", path: "/tracks" }],
  ["dashboard DELETE", { principal: dash, port: "8080", method: "DELETE", path: "/tracks" }],
  ["stranger GET", { principal: stranger, port: "8080", method: "GET", path: "/tracks" }],
];
const rows: Record<string, string>[] = [];
for (const [sn, pol] of Object.entries(sets)) for (const [rn, rq] of reqs)
  rows.push({ siyosat: sn, so_rov: rn, ztunnel: decide(pol, rq, "ztunnel"), waypoint: decide(pol, rq, "waypoint") });
ops.table(rows);
```

```text
 siyosat             | so_rov           | ztunnel                  | waypoint
---------------------+------------------+--------------------------+--------------------------
 ALLOW principal     | dashboard GET    | allow                    | allow
 ALLOW principal     | dashboard DELETE | allow                    | allow
 ALLOW principal     | stranger GET     | deny (ALLOW mos kelmadi) | deny (ALLOW mos kelmadi)
 ALLOW principal+GET | dashboard GET    | deny (ALLOW mos kelmadi) | allow
 ALLOW principal+GET | dashboard DELETE | deny (ALLOW mos kelmadi) | deny (ALLOW mos kelmadi)
 ALLOW principal+GET | stranger GET     | deny (ALLOW mos kelmadi) | deny (ALLOW mos kelmadi)
 DENY faqat DELETE   | dashboard GET    | allow                    | allow
 DENY faqat DELETE   | dashboard DELETE | allow                    | deny (p3)
 DENY faqat DELETE   | stranger GET     | allow                    | allow
```

Jadvaldan uchta saboq. `ALLOW principal`: L4 atribut, ikkala nuqtada bir xil. `ALLOW principal+GET`: ztunnel `methods` ni bilmagani uchun qoidani o'tkazib yuboradi, `dashboard GET` ham rad etiladi (waypoint ruxsat beradi). `DENY faqat DELETE`: ztunnel o'tkazib yuboradi, `DELETE` o'tib ketadi, waypoint rad etadi. Ya'ni L7 policy'ni waypoint'siz yozish sokin xavf: ALLOW'da servis ochilmaydi (tez sezilgan xato), DENY'da esa himoya yo'q bo'lib qoladi (sezilmaydigan xato).

### Mashq: amaldagi mTLS rejimi

Istio'ning `PeerAuthentication` ierarxiyasini o'zingiz yozing: mesh, namespace va workload scope'lari, "eng eskisi" qoidasi, meros va default PERMISSIVE. Starter scope'ni hisobga olmaydi.

```ops run
type Mode = "STRICT" | "PERMISSIVE" | "DISABLE";
type PeerAuth = { ns: string; created: number; selector?: Record<string, string>; mode?: Mode };
type Workload = { ns: string; labels: Record<string, string> };
const ROOT = "istio-system"; // root namespace: shu yerdagi selector'siz siyosat butun mesh uchun

// Workload uchun amaldagi mTLS rejimi. Qoidalar (Istio hujjati):
// - mesh-wide: ROOT'dagi selector'siz siyosat; namespace-wide: workload namespace'idagi selector'siz;
//   workload-specific: workload namespace'idagi selector'i workload label'lariga mos siyosat.
// - Bir scope'da bir nechta siyosat bo'lsa eng eskisi (kichik `created`) amal qiladi.
// - Eng tor scope amal qiladi, lekin mode berilmagan bo'lsa kengroq scope'dan meros olinadi.
// - Hech narsa berilmagan bo'lsa PERMISSIVE.
function effectiveMode(policies: PeerAuth[], w: Workload): Mode {
  // TODO
  return policies.length ? policies[0].mode ?? "PERMISSIVE" : "PERMISSIVE";
}

const policies: PeerAuth[] = [
  { ns: ROOT, created: 1, mode: "STRICT" },
  { ns: "l70", created: 2, mode: "PERMISSIVE" },
];
console.log("l70/dashboard:", effectiveMode(policies, { ns: "l70", labels: { app: "dashboard" } }));
console.log("prod/api:", effectiveMode(policies, { ns: "prod", labels: { app: "api" } }));
```

```ops test
const W = (ns: string, app = "api"): Workload => ({ ns, labels: { app } });
check("siyosat yo'q: PERMISSIVE", () => effectiveMode([], W("a")) === "PERMISSIVE");
check("mesh-wide STRICT hamma namespace'ga", () => effectiveMode([{ ns: ROOT, created: 1, mode: "STRICT" }], W("a")) === "STRICT" && effectiveMode([{ ns: ROOT, created: 1, mode: "STRICT" }], W("b")) === "STRICT");
check("namespace-wide mesh-wide'ni faqat o'z namespace'ida bekor qiladi", () => {
  const ps: PeerAuth[] = [{ ns: ROOT, created: 1, mode: "STRICT" }, { ns: "a", created: 2, mode: "PERMISSIVE" }];
  return effectiveMode(ps, W("a")) === "PERMISSIVE" && effectiveMode(ps, W("b")) === "STRICT";
});
check("workload-specific faqat selector mos kelgan workload'ga", () => {
  const ps: PeerAuth[] = [{ ns: "a", created: 1, mode: "STRICT" }, { ns: "a", created: 2, selector: { app: "legacy" }, mode: "DISABLE" }];
  return effectiveMode(ps, W("a", "legacy")) === "DISABLE" && effectiveMode(ps, W("a", "api")) === "STRICT";
});
check("mode berilmagan workload siyosati namespace'dan meros oladi", () => {
  const ps: PeerAuth[] = [{ ns: "a", created: 1, mode: "STRICT" }, { ns: "a", created: 2, selector: { app: "api" } }];
  return effectiveMode(ps, W("a", "api")) === "STRICT";
});
check("bir scope'da bir nechta siyosat: eng eskisi", () => {
  const ps: PeerAuth[] = [{ ns: "a", created: 9, mode: "DISABLE" }, { ns: "a", created: 3, mode: "STRICT" }];
  return effectiveMode(ps, W("a")) === "STRICT";
});
check("boshqa namespace'dagi siyosat ta'sir qilmaydi", () => effectiveMode([{ ns: "b", created: 1, mode: "STRICT" }], W("a")) === "PERMISSIVE");
```

## Qachon qo'llamaslik kerak

- **Kichik tizimda.** Uch-besh servis, bitta jamoa, bitta til: Ingress'da TLS, NetworkPolicy va klient kutubxonasidagi retry/timeout yetadi. Mesh control plane, proxy resurslari va diagnostika murakkabligini qo'shadi.
- **Mesh'ni "xavfsizlik" deb ishlatib, NetworkPolicy'siz qoldirish.** Mesh policy faqat mesh'ga kirgan pod'lar uchun: mesh'dan tashqaridagi pod proxy'ni chetlab to'g'ridan-to'g'ri ulanishi mumkin, STRICT yoki NetworkPolicy buni yopadi. Ikki qatlam bir-birini to'ldiradi.
- **L7 policy'ni waypoint'siz.** Yuqoridagi jadval: DENY sokin o'tib ketadi. L7 qoida kerak bo'lsa waypoint'ga biriktiring va ijro nuqtasini tekshiring.
- **Birdan STRICT.** Mesh'ga kirmagan klientlar (eski servislar, boshqa klaster, sidecar'siz pod'lar) mTLS bermaydi va rad etiladi. Hujjat tavsiyasi: avval PERMISSIVE, hamma migratsiyadan keyin STRICT.
- **Katta gRPC/ulanish streaming trafigini proxy ostida o'lchamasdan.** Qo'shimcha hop va ulanish tugatilishi (idle timeout, max connection) xulqini o'zgartiradi: yuklama sinovi (kechikish p99) shart.
- **Faqat shifrlash kerak bo'lsa.** Tarmoq shifrlashi CNI darajasida (WireGuard bilan flannel/Cilium kabi) ham mavjud va mesh'dan engilroq; lekin u identifikator va L7 policy bermaydi.

## Production'da

- **Rollout tartibi:** avval kuzatuv (mTLS holati, `PERMISSIVE`), keyin namespace bo'yicha `STRICT`, keyin AuthorizationPolicy. Har bosqichda 4xx/5xx va `connection reset` ulushini kuzating.
- **Sidecar tekshiruvi:** `kubectl get pod -n <ns> -o jsonpath='{.items[*].spec.containers[*].name}'` da proxy konteyneri bor-yo'qligini ko'ring. Injection'dan oldingi pod'lar proxy'siz qoladi va STRICT'da uzilishi mumkin.
- **Resurs:** sidecar uchun `requests/limits` (56-dars) ko'rsatilgan bo'lsin: limitsiz proxy node xotirasini yeydi. Ambient'da ztunnel DaemonSet'ining resurslarini node'ga qarab belgilang.
- **Policy sinovi:** har AuthorizationPolicy uchun ruxsat berilgan va berilmagan chaqiruvni haqiqatda sinang (`kubectl exec ... curl`); ambient'da qoida L7 atributga tayansa waypoint ulanganini tekshiring.
- **NetworkPolicy:** ambient + default deny bo'lsa 15008 portni unutmang (67-dars).
- **Trace:** proxy span yaratishi mumkin, lekin ilova kiruvchi so'rovdagi `traceparent` ni chiquvchi so'rovga o'zi o'tkazishi kerak, aks holda trace uziladi (103-dars).
- **Checklist:** control plane komponentlari monitoring ostida; sertifikat muddati va CA yangilanishi (Linkerd identity sertifikatlari 24 soat) kuzatiladi; yangilanish tartibi (control plane, keyin data plane) hujjatlashtirilgan; mesh'dan chiqish yo'li (label olib tashlash) sinalgan.

## Xulosa

- Service mesh mTLS, identifikator, policy va telemetriyani ilovadan proxy qatlamiga ko'chiradi. Control plane sozlaydi, data plane trafikni olib yuradi.
- Sidecar rejimida har pod'ga proxy admission webhook bilan qo'shiladi (restart kerak, resurs pod soniga proporsional). Ambient'da L4 ni node'dagi ztunnel bajaradi (HBONE, port 15008, restart yo'q), L7 kerak bo'lsa namespace uchun waypoint (Envoy) qo'shiladi.
- Identifikator ServiceAccount'ga bog'langan sertifikat: `cluster.local/ns/<ns>/sa/<sa>`. `PeerAuthentication` rejimlari PERMISSIVE, STRICT, DISABLE; eng tor scope amal qiladi, berilmagan mode meros oladi.
- ztunnel L7 atributli policy'ni baholay olmaydi: ALLOW rad etadi, faqat L7 DENY esa trafikni o'tkazib yuboradi. L7 qoida uchun waypoint kerak.
- NetworkPolicy mesh bilan birga yashaydi va chetlab o'tilmaydi: ambient'da 15008 portga ruxsat kerak.
- Mesh narxi bor (hop, resurs, murakkablik). Kichik tizimda Ingress TLS, NetworkPolicy va kutubxona darajasidagi retry yetadi; raqamlarni o'z klasteringizda o'lchang.
