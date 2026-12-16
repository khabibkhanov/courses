---
n: 26
slug: compose
title: "Compose: service, network va volume"
summary: "Docker Compose bitta `compose.yaml` bilan butun lokal stekni tavsiflaydi: `ingest-api`, PostgreSQL va Redis. Project nomi va undan hosil bo'ladigan resurs nomlari, service, default network va service nomi bo'yicha DNS (127.0.0.11), `ports` va ichki portlar farqi, named volume va `docker compose down` bilan `down -v` o'rtasidagi farq (ma'lumot yo'qolishi), `docker compose config` bilan normalizatsiya. Real `docker compose` chiqishlari va laboratoriya modelida tarmoqlar orqali ajratilgan servislarni topib bo'lmasligi ko'rsatiladi."
duration: 55
sources:
  - id: compose-spec
    note: "Compose fayli tuzilishi: yuqori darajadagi `services`, `networks`, `volumes`; standart fayl nomlari (`compose.yaml`), project nomi"
  - id: compose-services
    note: "`image`, `build`, `ports` qisqa va uzun sintaksis, `volumes`, `depends_on` (uzun shakli 27-darsda)"
  - id: compose-networking
    note: "Default network `<project>_default`, service nomi bo'yicha topish, custom va internal tarmoqlar, `network_mode`"
quiz:
  - q: "`ingest-api` konteyneri `DATABASE_URL=postgres://postgres:dev@localhost:5432/app` bilan ishga tushdi va `ECONNREFUSED 127.0.0.1:5432` xatosini beryapti. PostgreSQL esa shu Compose loyihasidagi `db` servisi sifatida ishlayapti. Sababi nima?"
    options:
      - "PostgreSQL hali ishga tushmagan, `depends_on` yetishmaydi"
      - "`ports` bo'limida `5432:5432` yozilmagan"
      - "`localhost` konteynerning o'zi: ulanish manzili servis nomi bo'lishi kerak (`db:5432`)"
      - "Compose default network yaratmaydi, `networks` qo'lda e'lon qilinishi shart"
    answer: 2
    explain: "Har konteynerning o'z network namespace'i bor, shuning uchun `localhost` konteynerning o'zini bildiradi, `db` konteyneri emas. Compose default network yaratadi va servis nomini ichki DNS'ga yozadi, shu sababli `db:5432` ishlaydi. `ports` faqat host (tashqi dunyo) uchun kerak, konteynerlararo aloqa uchun emas. `depends_on` boshqa muammo (27-dars) va xato matni boshqacha bo'lardi."
  - q: "Jamoadosh `docker compose down` qildi, keyin `docker compose up -d`. PostgreSQL'dagi jadvallar saqlanib qoldi. Boshqa kuni `docker compose down -v` qilib, qayta `up` qilgach baza bo'sh chiqdi. Nima uchun?"
    options:
      - "`down` konteynerlarni o'chirmaydi, faqat to'xtatadi, `-v` esa image'larni ham o'chiradi"
      - "Ma'lumot konteyner qatlamida turgan, `-v` uni tozalagan"
      - "Compose ma'lumotni `.env` faylga yozib qo'yadi, `-v` shu faylni o'chiradi"
      - "Ma'lumot named volume'da turadi: `down` konteyner va tarmoqni o'chiradi, volume'ni qoldiradi; `-v` volume'ni ham o'chiradi"
    answer: 3
    explain: "`down` konteynerlar va network'ni o'chiradi (to'xtatmaydi, aynan o'chiradi), named volume esa alohida resurs sifatida qoladi. `-v` e'lon qilingan named volume'larni ham o'chiradi va ma'lumot yo'qoladi. Agar ma'lumot konteyner qatlamida bo'lganida, oddiy `down` ham uni yo'qotardi."
  - q: "Compose faylida `proxy` faqat `frontend`, `db` faqat `backend` tarmog'ida, `api` esa ikkalasida. `proxy` konteyneridan `getent hosts db` hech narsa qaytarmaydi, `api` dan esa IP qaytaradi. Nega?"
    options:
      - "Docker DNS faqat birinchi e'lon qilingan tarmoqdagi servislarni topadi"
      - "Servis nomi faqat umumiy tarmoqdagi konteynerlar uchun topiladi: `proxy` va `db` birorta ham umumiy tarmoqqa ega emas"
      - "`proxy` da `ports` yo'q, shuning uchun DNS ishlamaydi"
      - "`db` image'i DNS so'rovlariga javob bermaydi"
    answer: 1
    explain: "Embedded DNS (127.0.0.11) har konteynerga faqat u ulangan tarmoqlardagi nomlarni beradi. `api` ikkala tarmoqda bo'lgani uchun ikkala tomonni ko'radi. Shu usul bilan db'ni tashqi qatlamdan ajratish mumkin. Boshqa variantlar mavjud bo'lmagan qoidalarga tayanadi."
  - q: "`ingest-api` servisida `ports: [\"127.0.0.1:3026:3000\"]` yozilgan. Bu yozuv nimani anglatadi?"
    options:
      - "Konteynerning 3000-porti hostning faqat loopback interfeysidagi 3026-portiga ulanadi; tashqaridan ko'rinmaydi"
      - "Hostning 3000-porti konteynerning 3026-portiga yo'naltiriladi"
      - "Port faqat boshqa konteynerlarga ochiladi, host'dan kirib bo'lmaydi"
      - "Port hamma interfeyslarda ochiladi, `127.0.0.1` faqat log uchun"
    answer: 0
    explain: "Format `host_ip:host_port:container_port`. `docker compose config` buni `host_ip: 127.0.0.1`, `published: 3026`, `target: 3000` ko'rinishida beradi. IP yozilmasa port `0.0.0.0` da, ya'ni mashinaning hamma interfeyslarida ochiladi: ofis tarmog'ida ham ko'rinadi."
  - q: "Faylda `depends_on: [db, cache]` yozilgan. `docker compose config` chiqishida esa `condition: service_started` va `required: true` ko'rinadi. Bu nimani bildiradi?"
    options:
      - "Compose faylni o'zgartirib yozgan, endi `compose.yaml` shu ko'rinishda saqlanadi"
      - "Bu `config` buyrug'ining xatosi: ro'yxat shaklida shartlar yo'q"
      - "Qisqa sintaksis normalizatsiya qilinadi: `config` hamma qisqa yozuvni to'liq model ko'rinishida chiqaradi, default shart `service_started`"
      - "`required: true` ni qo'lda yozish shart, aks holda `up` xato beradi"
    answer: 2
    explain: "`config` birlashtirilgan va normalizatsiya qilingan modelni chop etadi, faylni o'zgartirmaydi. Qisqa shakldagi `depends_on`, `ports`, `volumes` shu yerda uzun shaklga o'tadi, default qiymatlar (`service_started`, `required: true`) ko'rinadi. Bu qo'shimcha sintaksisni tekshirishning eng oson yo'li."
  - q: "`ingest-api` konfiguratsiyasi (masalan, muhit o'zgaruvchisi) o'zgardi va `docker compose up -d` ishga tushirildi. Oldingi konteyner nima bo'ladi va ilova nimani hisobga olishi kerak?"
    options:
      - "Konteyner joyida yangilanadi, IP va ulanishlar saqlanadi"
      - "Eski konteyner o'chirilib yangisi yaratiladi: yangi IP oladi, eski ulanishlar uziladi, shuning uchun boshqalar nom bilan qayta ulanishi kerak"
      - "Compose o'zgarishni sezmaydi, `--force-recreate` shart"
      - "Faqat o'zgargan servisning image'i qayta yuklanadi, konteyner o'sha-o'zi qoladi"
    answer: 1
    explain: "Compose servis konfiguratsiyasi hash'ini konteynerda saqlaydi va u o'zgarsa konteynerni qayta yaratadi. Yangi konteyner shu nom bilan, lekin boshqa IP bilan tarmoqqa qo'shiladi. Eski manzilga ochiq ulanishlar uziladi, shuning uchun mijoz kutubxonalarida qayta ulanish (reconnect) bo'lishi kerak va manzilni emas, nomni ishlatish kerak."
task:
  title: "Tarmoqlar bo'yicha servislarni topish qoidasi"
  prompt: |
    Compose servislari qaysi birini nom bilan topa olishini hisoblang. Uchta funksiyani to'ldiring:

    - `networksOf(s)` - servis ulangan tarmoqlar ro'yxati. `networks` yozilmagan (yoki bo'sh) bo'lsa `["default"]`, yozilgan bo'lsa faqat o'sha ro'yxat.
    - `canResolve(services, from, to)` - `from` konteyneri `to` servisini nom bilan topadimi: servislar har xil, ikkalasi mavjud va kamida bitta umumiy tarmoqda.
    - `reachablePairs` tayyor: u `canResolve` ga tayanadi va `"from>to"` juftliklarini tartiblab qaytaradi.

    Starter hamma servisni bir-birini topadi deb hisoblaydi va `networks` ni e'tiborsiz qoldiradi. Testlar qo'lda tuzilgan misollarni va oltita servisli konfiguratsiyada `ops.compose` modelining `resolve` natijasini solishtiradi.
  lang: ts
  starter: |
    type Svc = { networks?: string[] };

    // Compose qoidasi: `networks` yozilmagan servis `default` tarmoqqa ulanadi,
    // yozilgan bo'lsa faqat o'sha tarmoqlarga (default'ga emas).
    function networksOf(s: Svc): string[] {
      // TODO
      return ["default"];
    }

    // Ikki servis kamida bitta umumiy tarmoqda bo'lsa, `from` konteyneri `to` ni nom bilan topadi.
    function canResolve(services: Record<string, Svc>, from: string, to: string): boolean {
      // TODO
      return from !== to;
    }

    // "from>to" ko'rinishidagi hamma topiladigan juftliklar, alifbo tartibida.
    function reachablePairs(services: Record<string, Svc>): string[] {
      const names = Object.keys(services);
      const out: string[] = [];
      for (const f of names) for (const t of names) if (canResolve(services, f, t)) out.push(`${f}>${t}`);
      return out.sort();
    }

    const sample: Record<string, Svc> = {
      proxy: { networks: ["frontend"] },
      api: { networks: ["frontend", "backend"] },
      db: { networks: ["backend"] },
    };
    console.log(reachablePairs(sample).join("  "));
  solution: |
    type Svc = { networks?: string[] };

    // Compose qoidasi: `networks` yozilmagan servis `default` tarmoqqa ulanadi,
    // yozilgan bo'lsa faqat o'sha tarmoqlarga (default'ga emas).
    function networksOf(s: Svc): string[] {
      return s.networks && s.networks.length ? s.networks : ["default"];
    }

    // Ikki servis kamida bitta umumiy tarmoqda bo'lsa, `from` konteyneri `to` ni nom bilan topadi.
    function canResolve(services: Record<string, Svc>, from: string, to: string): boolean {
      if (from === to || !services[from] || !services[to]) return false;
      const mine = new Set(networksOf(services[from]));
      return networksOf(services[to]).some((n) => mine.has(n));
    }

    // "from>to" ko'rinishidagi hamma topiladigan juftliklar, alifbo tartibida.
    function reachablePairs(services: Record<string, Svc>): string[] {
      const names = Object.keys(services);
      const out: string[] = [];
      for (const f of names) for (const t of names) if (canResolve(services, f, t)) out.push(`${f}>${t}`);
      return out.sort();
    }

    const sample: Record<string, Svc> = {
      proxy: { networks: ["frontend"] },
      api: { networks: ["frontend", "backend"] },
      db: { networks: ["backend"] },
    };
    console.log(reachablePairs(sample).join("  "));
  solutionNotes: |
    - Default tarmoq faqat `networks` umuman yozilmagan servislar uchun beriladi. Servis `networks: [backend]` desa, u `default` ga ulanmaydi.
    - Topish simmetrik: umumiy tarmoq bo'lsa `a` ham `b` ni, `b` ham `a` ni topadi. Shuning uchun tekshiruv ikki to'plamning kesishmasi bilan hal bo'ladi.
    - `from === to` holatini istisno qiling: servis o'zini topishi muhim emas va modelda ham juftlikka kiritilmaydi.
    - Haqiqiy Compose'da topish tarmoq a'zoligiga bog'liq: nom DNS orqali beriladi, firewall qoidasi kerak emas. Shuning uchun tarmoq ajratish eng sodda izolyatsiya vositasi.
  checklist:
    - "networks yozilmagan servis default tarmoqda, yozilgan bo'lsa default'ga ulanmaydi"
    - "Topish umumiy tarmoq borligiga bog'liq, `ports` ga emas"
    - "Servis o'zini juftlikka kiritmaydi"
    - "Natija ops.compose modeli bilan bir xil"
---

## Muammo

Yangi dasturchi jamoaga keladi va README'dagi "lokal muhit" bo'limini ochadi: PostgreSQL 18 o'rnating, Redis o'rnating, `createdb` qiling, `.env.example` ni nusxalang, `ingest-api` va `worker` ni alohida terminalda ishga tushiring. Bir kishida PostgreSQL 16, ikkinchisida 18, uchinchisida Redis umuman yo'q. `ingest-api` bir kishida ishlaydi, ikkinchisida `ECONNREFUSED 127.0.0.1:5432` beradi. "Mening mashinamda ishlayapti" jumlasi shu yerdan chiqadi (12-factor'ning dev/prod parity talabi, 5-darsda).

Konteynerlar buni hal qiladi, lekin `docker run` bilan bu juda uzun skriptga aylanadi: tarmoq yarating, volume yarating, PostgreSQL'ni parol bilan ishga tushiring, Redis'ni ishga tushiring, `ingest-api` ni ikkalasi bilan bir tarmoqda ishga tushiring, portlarni to'g'ri yozing. Ertasiga kimdir bir flagni unutadi. Docker Compose shu skriptni bitta deklarativ faylga aylantiradi: stek nimadan iboratligini yozasiz, `docker compose up` esa buni bajaradi. Bu dars faylning uchta asosiy qismini tushuntiradi: service, network va volume.

## Asosiy g'oya

### Project, service va konteyner

Compose fayli (standart nomi `compose.yaml`, eski `docker-compose.yml` ham o'qiladi) uchta yuqori daraja kalitdan iborat: `services`, `networks`, `volumes`. **Service** konteyner shabloni: image (yoki `build`), buyruq, muhit o'zgaruvchilari, portlar, mount'lar. Service'dan bitta yoki bir nechta konteyner yaratiladi (replika soni). Barcha servislar, tarmoqlar va volume'lar birgalikda **project** deb ataladi.

Project nomi faylning yuqorisidagi `name:` dan olinadi, u bo'lmasa katalog nomidan. Compose yaratgan har resurs nomi shu nom bilan boshlanadi: konteyner `<project>-<service>-<n>` (`l26-db-1`), tarmoq `<project>_default`, volume `<project>_pgdata`. Shuningdek har konteynerga `com.docker.compose.project` va `com.docker.compose.service` label'lari yoziladi. Compose'da alohida doimiy jarayon (daemon) yo'q: `docker compose up` shunchaki Docker Engine API'ga so'rovlar ketma-ketligini yuboradi (13-darsda ko'rgan CLI va `dockerd` ajratilishi), "bu loyihaga qaysi konteynerlar tegishli" degan holat esa shu label'lardan o'qiladi. Shuning uchun ikki xil katalogdagi ikki fayl bir xil `name:` ga ega bo'lsa, ular bir loyiha deb hisoblanadi va bir-birining konteynerini qayta yaratib yuboradi. Nomni `-p` flagi yoki `COMPOSE_PROJECT_NAME` bilan ham berish mumkin.

### Default network va nom bo'yicha topish

`up` bajarilganda Compose `<project>_default` nomli bridge tarmoq yaratadi (bridge va veth haqida 15-darsda) va hamma servis konteynerini unga ulaydi. Docker har user-defined tarmoqda ichki DNS serverni (`127.0.0.11`) ishga tushiradi: konteyner shu tarmoqdagi boshqa konteynerni servis nomi bilan topadi. Shuning uchun `ingest-api` bazaga `postgres://db:5432` manzili bilan ulanadi, IP kerak emas. IP'lar har yaratilganda yangidan beriladi va doimiy emas.

Eng ko'p uchraydigan xato shu yerda: `localhost`. Har konteynerning o'z network namespace'i bor (7-dars), shuning uchun konteyner ichida `localhost` konteynerning o'zini bildiradi. Bazaga `localhost:5432` bilan ulanish ishlamaydi, `db:5432` ishlaydi.

### `ports`: host uchun, konteynerlararo aloqa uchun emas

`ports: ["127.0.0.1:3026:3000"]` formati `host_ip:host_port:container_port`. U konteyner portini host'da e'lon qiladi (NAT bilan, 15-darsda). Konteynerlar bir-biri bilan **konteyner portida** gaplashadi (`db:5432`) va buning uchun `ports` shart emas. Host IP yozilmasa port `0.0.0.0` da, ya'ni mashinaning hamma interfeyslarida ochiladi. Lokal stek uchun odatda `127.0.0.1:` bilan cheklash to'g'ri: bazani ofis tarmog'iga ochmaslik kerak.

### Volume

Konteyner qatlami konteyner o'chganda yo'qoladi (10-darsda overlayfs). Baza ma'lumoti uchun named volume kerak (16-dars): yuqori darajada `volumes: { pgdata: }` e'lon qilinadi, servisda `pgdata:/var/lib/postgresql` mount qilinadi. Compose volume'ni `<project>_pgdata` nomi bilan yaratadi. Eng muhim xulq: `docker compose down` konteyner va tarmoqni o'chiradi, **volume'ni qoldiradi**. `docker compose down -v` esa shu loyiha e'lon qilgan named volume'larni ham o'chiradi va ma'lumot qaytmaydi.

```mermaid
flowchart LR
  H["host: 127.0.0.1:3026"] --> API["ingest-api :3000"]
  subgraph N["network l26_default (bridge)"]
    API -->|"db:5432"| DB["db (postgres)"]
    API -->|"cache:6379"| C["cache (redis)"]
  end
  DB --- V[("volume l26_pgdata")]
```

## Chuqurroq: normalizatsiya, tarmoqlarni ajratish va qayta yaratish

**Qisqa va uzun sintaksis.** Spetsifikatsiya ko'p maydonni ikki shaklda qabul qiladi: `ports: ["8080:3000"]` yoki `target`/`published`/`host_ip` maydonli obyekt; `depends_on: [db]` yoki `db: { condition: ... }`; `environment` ro'yxat yoki xarita. `docker compose config` hammasini birlashtirib, uzun va yagona shaklda chop etadi. Bu kutilmagan natijalarni topishning eng tez yo'li: fayl o'zgarmaydi, faqat Compose uni qanday tushunganini ko'rsatadi.

**Tarmoqlarni ajratish.** `networks` yozilmagan servis `default` ga ulanadi. Servisda `networks: [frontend]` yozilsa u faqat `frontend` da bo'ladi, `default` ga ulanmaydi. Ikki servis faqat umumiy tarmoq bo'lsa bir-birini nom bilan topadi. Shu bilan `proxy` ni `db` dan ajratish mumkin: `proxy` faqat `frontend` da, `db` faqat `backend` da, `api` ikkalasida. Yana `internal: true` tarmoq tashqi dunyoga chiqishsiz yaratiladi, `network_mode: host` esa konteynerni host tarmog'iga qo'yadi va DNS orqali topishni o'chiradi.

**Konfiguratsiya o'zgarsa.** Compose har servis konfiguratsiyasining hash'ini konteyner label'iga yozadi. `up` hash o'zgarganini ko'rsa, eski konteynerni o'chirib yangisini yaratadi. Yangi konteyner shu nom bilan, lekin boshqa IP bilan tarmoqqa qo'shiladi, eski IP'ga ochiq ulanishlar uziladi. Ilova buni o'zi hal qilishi kerak: manzilni nom bilan oladi va uzilganda qayta ulanadi (pool kutubxonalari odatda shunday qiladi).

**Nomlar.** Konteyner nomi `<project>-<service>-<n>` formatida avtomatik beriladi. `container_name:` bilan qat'iy nom berish mumkin, lekin shunda servisni bir nechta replikaga kengaytirib bo'lmaydi (nom band) va ikki loyiha to'qnashadi. Lokal muhitda ham undan qochish yaxshi.

## Misol: stek va tarmoqlar

Quyidagi loyiha shu muhitda (Docker 29, Compose v5) ishga tushirildi. `ingest-api` uchun kichik `server.js` yozilgan: u `db:5432` ga TCP bilan ulanadi va `cache:6379` ga `PING` yuboradi. Image nomlari Docker Hub'dagidek (`postgres:18-alpine`), real chiqishda mirror nomi ko'rinmasligi uchun lokal teg berilgan.

```yaml
name: l26
services:
  ingest-api:
    image: node:22-alpine
    working_dir: /app
    command: ["node", "server.js"]
    volumes:
      - ./app:/app:ro
    ports:
      - "127.0.0.1:3026:3000"
    depends_on:
      - db
      - cache
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: dev
    volumes:
      - pgdata:/var/lib/postgresql
  cache:
    image: redis:7-alpine
volumes:
  pgdata:
```

```bash
docker compose up -d
docker compose ps
curl -s localhost:3026
```

```text
 Network l26_default Created
 Volume l26_pgdata Created
 Container l26-db-1 Created
 Container l26-cache-1 Created
 Container l26-ingest-api-1 Created
 Container l26-cache-1 Started
 Container l26-db-1 Started
 Container l26-ingest-api-1 Started
NAME               IMAGE                COMMAND                  SERVICE      CREATED         STATUS         PORTS
l26-cache-1        redis:7-alpine       "docker-entrypoint.s…"   cache        4 seconds ago   Up 4 seconds   6379/tcp
l26-db-1           postgres:18-alpine   "docker-entrypoint.s…"   db           4 seconds ago   Up 4 seconds   5432/tcp
l26-ingest-api-1   node:22-alpine       "docker-entrypoint.s…"   ingest-api   4 seconds ago   Up 4 seconds   127.0.0.1:3026->3000/tcp
{"db":"tcp ok","cache":"+PONG"}
```

Chiqish ixchamlashtirildi (har resurs uchun `Creating` qatorlari tushirib qoldirildi). Nomlar yuqoridagi qoidaga mos: `l26-db-1`, `l26_default`, `l26_pgdata`. Faqat `ingest-api` ning porti host'ga chiqarilgan, `db` va `cache` faqat tarmoq ichida ko'rinadi (`5432/tcp` va `6379/tcp` yozuvlarida `->` yo'q). Endi nom bo'yicha topish:

```bash
docker compose exec ingest-api cat /etc/resolv.conf | grep -v '^#'
docker compose exec ingest-api getent hosts db cache
```

```text
nameserver 127.0.0.11
options timeout:2 attempts:3 ndots:0

172.19.0.3        db  db
172.19.0.2        cache  cache
```

`127.0.0.11` Docker'ning ichki DNS serveri. IP'lar har ishga tushirishda boshqacha bo'lishi mumkin, nom esa o'zgarmaydi. Endi volume. PostgreSQL'da jadval yaratamiz, `down` va `up` qilamiz, jadval turibdimi tekshiramiz. Keyin `down -v` va yana tekshiramiz:

```bash
docker compose exec db psql -U postgres -c "create table fixes(id serial, lat float8); insert into fixes(lat) values (41.31),(41.32);"
docker compose down
docker volume ls --filter name=l26 --format '{{.Name}}'
docker compose up -d
docker compose exec db psql -U postgres -tc "select count(*) from fixes"
docker compose down -v
docker volume ls --filter name=l26 --format '{{.Name}}'
```

```text
CREATE TABLE
INSERT 0 2
l26_pgdata
     2

```

`down` dan keyin `l26_pgdata` hamon ro'yxatda, `up` dan keyin ikkala qator joyida. `down -v` dan keyingi `docker volume ls` bo'sh: volume va ichidagi ma'lumot yo'q. Ikkinchi real tajriba: uchta servis, ikkita tarmoq (`proxy` faqat `frontend`, `api` ikkalasida, `db` faqat `backend`):

```bash
docker compose exec proxy getent hosts api
docker compose exec proxy getent hosts db; echo "exit=$?"
docker compose exec api getent hosts db
```

```text
172.19.0.3        api  api
exit=2
172.20.0.3        db  db
```

`proxy` `api` ni topdi, `db` ni topa olmadi (`getent` 2 kodi bilan chiqdi: yozuv yo'q). `api` ikkala tarmoqda bo'lgani uchun `db` ni ko'radi. Xuddi shu xulq laboratoriya modelida. Model Docker'ni emas, Compose'ning fayl modelini ko'rsatadi: konteynerlar yaratilmaydi, IP'lar model ichida beriladi (real Docker `172.19` va undan keyingi subnet'larni ishlatadi, modelda `172.18` dan boshlanadi) va servislar bir vaqtda emas, modelning o'z tartibida ishga tushadi.

```ops run
const yml = `name: l26
services:
  ingest-api:
    image: node:22-alpine
    ports: ["127.0.0.1:3026:3000"]
    depends_on: [db, cache]
  db:
    image: postgres:18-alpine
    volumes: [pgdata:/var/lib/postgresql]
  cache:
    image: redis:7-alpine
volumes:
  pgdata:
`;
const p = ops.compose.load(yml).up();
p.timeline();
p.ps();
console.log("api -> db:", p.resolve("ingest-api", "db"));
console.log("api -> cache:", p.resolve("ingest-api", "cache"));
```

```text
[  0.0s]  Network l26_default  Creating
[  0.0s]  Network l26_default  Created
[  0.0s]  Volume l26_pgdata  Creating
[  0.0s]  Volume l26_pgdata  Created
[  0.0s]  Container l26-db-1  Creating
[  0.0s]  Container l26-db-1  Created
[  0.0s]  Container l26-cache-1  Creating
[  0.0s]  Container l26-cache-1  Created
[  0.0s]  Container l26-ingest-api-1  Creating
[  0.0s]  Container l26-ingest-api-1  Created
[  0.0s]  Container l26-db-1  Starting
[  0.0s]  Container l26-db-1  Started
[  0.0s]  Container l26-cache-1  Starting
[  0.0s]  Container l26-cache-1  Started
[  0.0s]  Container l26-ingest-api-1  Starting
[  0.0s]  Container l26-ingest-api-1  Started
NAME               IMAGE                SERVICE      STATUS                  PORTS
l26-db-1           postgres:18-alpine   db           Up Less than a second
l26-cache-1        redis:7-alpine       cache        Up Less than a second
l26-ingest-api-1   node:22-alpine       ingest-api   Up Less than a second   127.0.0.1:3026->3000/tcp
api -> db: 172.18.0.2
api -> cache: 172.18.0.3
```

Model Compose'ning asosiy tartibini ko'rsatadi: avval tarmoq va volume yaratiladi, keyin hamma konteyner `Created` holatiga o'tadi, so'ng `depends_on` tartibida `Started`: `db` va `cache` birinchi, `ingest-api` oxirgi. Real chiqishda tarmoq va volume xuddi shu tartibda, konteyner start'lari esa parallel va aralash tartibda keladi. Endi ajratilgan tarmoqlar:

```ops run
const yml = `services:
  proxy:
    image: nginx
    networks: [frontend]
  api:
    image: ingest-api
    networks: [frontend, backend]
  db:
    image: postgres:18-alpine
    networks: [backend]
`;
const p = ops.compose.load(yml, { name: "l26b" }).up();
console.log("proxy -> api:", p.resolve("proxy", "api"));
console.log("api   -> db :", p.resolve("api", "db"));
try { p.resolve("proxy", "db"); } catch (e: any) { console.log(e.message); }
```

```text
proxy -> api: 172.18.0.3
api   -> db : 172.19.0.3
ops.compose.resolve: db: getaddrinfo ENOTFOUND db (DNS: proxy konteyneri tarmoqlarida bunday xizmat yo'q)
```

Model `proxy` dan `db` ga topishni real `getent` kabi rad etadi va sababini ko'rsatadi: ikkala servis umumiy tarmoqqa ega emas. Shuni kodga aylantiring.

### Mashq: tarmoqlar bo'yicha topish qoidasi

Compose qoidasini o'zingiz yozing: servis qaysi tarmoqlarda ekanini aniqlang va ikki servis bir-birini topadimi yoki yo'qmi hisoblang. Starter `networks` ni e'tiborsiz qoldiradi va hamma servisni bir-birini topadi deb hisoblaydi.

```ops run
type Svc = { networks?: string[] };

// Compose qoidasi: `networks` yozilmagan servis `default` tarmoqqa ulanadi,
// yozilgan bo'lsa faqat o'sha tarmoqlarga (default'ga emas).
function networksOf(s: Svc): string[] {
  // TODO
  return ["default"];
}

// Ikki servis kamida bitta umumiy tarmoqda bo'lsa, `from` konteyneri `to` ni nom bilan topadi.
function canResolve(services: Record<string, Svc>, from: string, to: string): boolean {
  // TODO
  return from !== to;
}

// "from>to" ko'rinishidagi hamma topiladigan juftliklar, alifbo tartibida.
function reachablePairs(services: Record<string, Svc>): string[] {
  const names = Object.keys(services);
  const out: string[] = [];
  for (const f of names) for (const t of names) if (canResolve(services, f, t)) out.push(`${f}>${t}`);
  return out.sort();
}

const sample: Record<string, Svc> = {
  proxy: { networks: ["frontend"] },
  api: { networks: ["frontend", "backend"] },
  db: { networks: ["backend"] },
};
console.log(reachablePairs(sample).join("  "));
```

```ops test
check("networks yo'q bo'lsa servis default tarmoqda", () => networksOf({}).join() === "default");
check("networks yozilgan bo'lsa default qo'shilmaydi", () => networksOf({ networks: ["backend"] }).join() === "backend");
check("proxy va db umumiy tarmoqqa ega emas", () => !canResolve({ proxy: { networks: ["frontend"] }, db: { networks: ["backend"] } }, "proxy", "db"));
check("api ikkala tarmoqda: proxy va db ni topadi", () => {
  const s = { proxy: { networks: ["frontend"] }, api: { networks: ["frontend", "backend"] }, db: { networks: ["backend"] } };
  return canResolve(s, "api", "proxy") && canResolve(s, "api", "db") && canResolve(s, "db", "api");
});
check("hammasi default tarmoqda: har juftlik topiladi", () => reachablePairs({ a: {}, b: {}, c: {} }).length === 6);
check("ops.compose modeli bilan bir xil natija", () => {
  const svc: Record<string, Svc> = {
    web: { networks: ["pub"] }, api: { networks: ["pub", "priv"] }, db: { networks: ["priv"] },
    cache: { networks: ["priv", "cachenet"] }, worker: { networks: ["cachenet"] }, tool: {},
  };
  const yml = "services:\n" + Object.entries(svc).map(([k, v]) => `  ${k}:\n    image: x\n` + (v.networks ? `    networks: [${v.networks.join(", ")}]\n` : "")).join("");
  const p = ops.compose.load(yml).up();
  const model: string[] = [];
  for (const f of Object.keys(svc)) for (const t of Object.keys(svc)) {
    if (f === t) continue;
    try { p.resolve(f, t); model.push(`${f}>${t}`); } catch { /* topilmadi */ }
  }
  return reachablePairs(svc).join() === model.sort().join();
});
```

## Qachon qo'llamaslik kerak

- **Compose production orkestratori emas.** U bitta host (bitta Docker Engine) uchun. Node ishdan chiqsa, konteynerlar boshqa mashinaga ko'chmaydi, rolling update va avtomatik masshtablash yo'q. Lokal muhit, CI va kichik bitta serverli deploy uchun mos, ko'p node'li ishonchli production uchun Kubernetes (43-darsdan boshlab).
- **`container_name` va qat'iy host port.** Qat'iy nom replikalar sonini cheklaydi, qat'iy host port (`"5432:5432"`) esa mashinada PostgreSQL allaqachon ishlayotgan bo'lsa `port is already allocated` xatosi beradi. Lokal muhitda host portni o'zgaruvchi qiling (`${DB_PORT:-5432}`, 29-darsda) yoki umuman chiqarmang.
- **Parol va kalitlarni `compose.yaml` ga yozmang.** Misoldagi `POSTGRES_PASSWORD: dev` faqat lokal uchun. Haqiqiy qiymatlar `.env` yoki secret orqali beriladi va git'ga tushmaydi (29-dars; CI'da 37-dars).
- **`down -v` ni odat qilmang.** U o'sha loyihaning hamma named volume'ini o'chiradi. Lokal bazani ataylab tozalash uchun yaxshi, lekin "shunchaki tozalab qo'yay" deb ishlatilsa kunlik ma'lumot yo'qoladi. `docker volume ls` bilan nima o'chishini oldindan ko'ring.
- **`:latest` va qayd etilmagan image.** `image: postgres` har safar boshqa versiyani tortishi mumkin va 17 dan 18 ga o'tishda ma'lumot katalogi formati o'zgaradi. Teg ko'rsating (`postgres:18-alpine`).

## Production'da

Bu dars lokal muhit haqida, shuning uchun "production" so'zi bu yerda dev mashinasi, CI runner va bitta serverli deploy'ni anglatadi:

- Fayl o'zgargandan keyin `docker compose config` ni ishga tushiring: sintaksis xatosi, interpolatsiya natijasi va normalizatsiya shu yerda ko'rinadi (`config -q` faqat xato bo'lsa chiqish beradi, CI uchun qulay).
- `docker compose ls` hozir qaysi loyihalar ishlayotganini, `docker compose ps -a` esa to'xtagan konteynerlarni ko'rsatadi. Bir mashinada bir nechta loyiha bo'lsa `-p` yoki `name:` ni aniq bering.
- Port band bo'lsa (`port is already allocated`) kim egallaganini `ss -ltnp` bilan toping (Linux kursi tarmoq darslari).
- Volume hajmini `docker system df -v` bilan, loyiha resurslarini label bo'yicha (`docker ps --filter label=com.docker.compose.project=l26`) ko'ring.
- Lokal stekda faqat kerakli portlarni `127.0.0.1` ga bog'lang, bazani esa umuman chiqarmang: `docker compose exec db psql ...` yetadi.

## Xulosa

- Compose project = `services` + `networks` + `volumes`; nomlar `<project>-<service>-<n>`, `<project>_default`, `<project>_<volume>` formatida va label'lar bilan belgilanadi. Doimiy Compose jarayoni yo'q.
- Default bridge tarmoqda konteynerlar bir-birini servis nomi bilan topadi (ichki DNS `127.0.0.11`); `localhost` konteynerning o'zi. Tarmoqlar orqali servislarni ajratish mumkin: umumiy tarmoq yo'q bo'lsa nom topilmaydi.
- `ports` host uchun (`host_ip:host_port:container_port`), konteynerlararo aloqa konteyner portida va `ports` siz ishlaydi. IP yozilmasa port hamma interfeysda ochiladi.
- `down` konteyner va tarmoqni o'chiradi, named volume'ni qoldiradi; `down -v` volume'ni ham o'chiradi.
- Konfiguratsiya o'zgarsa `up` konteynerni qayta yaratadi va IP o'zgaradi: ilova nom bo'yicha qayta ulanishi kerak. `docker compose config` qisqa sintaksisni normalizatsiya qilib ko'rsatadi.
