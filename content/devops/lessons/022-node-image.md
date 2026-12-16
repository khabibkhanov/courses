---
n: 22
slug: node-image
title: "Node.js image: npm ci, NODE_ENV, non-root user va PID 1"
summary: "Node.js servis uchun Dockerfile'ning to'rt qarori: `npm ci` (lock fayl bilan takrorlanadigan o'rnatish, `package.json` va lock mos kelmasa build yiqiladi), `NODE_ENV=production` va `--omit=dev` (devDependencies image'ga tushmaydi), `USER node` (EACCES va `COPY --chown`) hamda PID 1 muammosi: shell form, `npm start` va `--init` (tini) bilan `docker stop` qancha vaqt oladi va qaysi exit kod bilan tugaydi. Real Docker 29 va npm 10 chiqishlari hamda `ops.docker.build` va `ops.docker.Engine` modellari bilan."
duration: 55
sources:
  - id: node-docker-best
    note: "NODE_ENV, non-root user, kernel signal'lar va `CMD [\"node\", ...]` tavsiyalari"
  - id: npm-ci
    note: "`npm ci` lock fayl bilan ishlashi, `node_modules`ni o'chirishi va sinxron bo'lmasa xato berishi"
  - id: tini
    note: "tini: bitta child, signal forwarding va zombie reaping; Docker 1.13 dan `--init`"
  - id: dockerfile-ref
    note: "`CMD` va `ENTRYPOINT` shell va exec form, `USER`, `COPY --chown`"
quiz:
  - q: "Dockerfile'da `COPY . .` dan keyin `RUN npm install` bor. Lock fayl `package.json` bilan mos emas (kimdir `ms` versiyasini qo'lda o'zgartirgan). Build nima qiladi va `npm ci` bilan nima farq qiladi?"
    options:
      - "Ikkalasi ham xatosiz o'tadi, farqi faqat tezlikda"
      - "`npm install` build'ni jimgina o'tkazadi va lock faylni o'zgartirib, boshqa versiyalarni o'rnatishi mumkin; `npm ci` esa `EUSAGE` xatosi bilan to'xtaydi"
      - "`npm install` xato beradi, `npm ci` jimgina o'tadi"
      - "Ikkalasi ham lock faylga qarab, `package.json` ni e'tiborsiz qoldiradi"
    answer: 1
    explain: "`npm ci` lock fayl va `package.json` sinxron emasligini xato deb hisoblaydi va hech narsa o'rnatmaydi. `npm install` esa nomuvofiqlikni o'zi tuzatadi: image build'dan build'ga boshqa paketlar bilan chiqishi mumkin. Shuning uchun build'da `npm ci`."
  - q: "`NODE_ENV=production` o'rnatilgan holda `npm ci` ishga tushdi. `node_modules` ichida nima bo'ladi?"
    options:
      - "Hamma paket o'rnatiladi, `NODE_ENV` faqat ilovaga ta'sir qiladi"
      - "Faqat `devDependencies` o'rnatiladi"
      - "Faqat `dependencies` o'rnatiladi (devDependencies tushirib qoldiriladi)"
      - "`npm ci` `NODE_ENV` ga umuman qaramaydi, faqat `--omit=dev` bayrog'iga"
    answer: 2
    explain: "npm `NODE_ENV=production` bo'lsa dev paketlarni o'tkazib yuboradi, buni darsdagi real o'lchovda ko'rdik (faqat `ms`). Lekin bu yashirin bog'liqlik: build bosqichida `NODE_ENV=production` bo'lsa `tsc` kabi vositalar o'rnatilmaydi. Shuning uchun `--omit=dev` ni ochiq yozish va qaysi bosqichda `ENV` qo'yilishini bilish kerak."
  - q: "`WORKDIR /app` va `COPY package*.json ./` root bilan bajarilgan, keyin `USER node` va `RUN npm ci`. Nima bo'ladi va qanday tuzatiladi?"
    options:
      - "`npm ci` EACCES (errno -13, exit kod 243) bilan yiqiladi: `/app` ni root yaratgan. `USER` dan oldin papka egasini `node` qiling yoki `npm ci` ni root bilan ishga tushirib, faqat natijani `COPY --chown`/`chown` bilan bering"
      - "Hech narsa bo'lmaydi, `node` foydalanuvchi har qanday papkaga yozadi"
      - "Docker `USER` ni e'tiborsiz qoldiradi, chunki `WORKDIR` allaqachon bor"
      - "`npm ci` o'zi `sudo` bilan qayta urinadi"
    answer: 0
    explain: "Real build'da `npm error errno -13` va `exit code: 243` chiqdi. `WORKDIR` papkani root egaligida yaratadi. Yechim: `USER` dan oldin kerakli joyni tayyorlash, `COPY --chown=node:node`, yoki runtime image'ga faqat tayyor `node_modules` ni olib o'tish (multi-stage)."
  - q: "`FROM node:22-bookworm-slim` bazasida `CMD node server.js` (shell form) bilan konteyner ishga tushdi, ilovada SIGTERM handler bor. `docker stop -t 3` nima beradi?"
    options:
      - "Toza to'xtash, exit kod 0, 0.1 s ichida"
      - "3 soniya kutib, exit kod 137 (SIGKILL): PID 1 `/bin/sh -c`, signalni `node` ga uzatmaydi"
      - "Exit kod 143, chunki sh signalni uzatadi"
      - "Docker xato beradi, shell form `docker stop` bilan ishlamaydi"
    answer: 1
    explain: "Darsdagi real o'lchov: `docker top` da PID 1 `/bin/sh -c node server.js`, `docker stop` 3.4 s va 137. dash `sh -c` ni exec qilmaydi, handler esa node'da, sh'da emas. Shuning uchun exec form (`CMD [\"node\", \"server.js\"]`). Alpine'dagi busybox ash esa bitta buyruqni exec qiladi, shuning uchun u yerda shell form tasodifan ishlab ketadi."
  - q: "Ilovada SIGTERM handler yo'q, `CMD [\"node\", \"nohandler.js\"]` (exec form), `docker stop -t 3`. Nega 3 soniya kutiladi va `--init` nimani o'zgartiradi?"
    options:
      - "Node PID 1 bo'lgani uchun kernel handler'siz signalni unga yetkazmaydi; `--init` bilan PID 1 tini bo'ladi, signalni node'ga uzatadi va node default action bilan o'ladi (143)"
      - "Node SIGTERM'ni umuman qabul qilmaydi; `--init` Node'ni yangilaydi"
      - "Docker `-t 3` ni e'tiborsiz qoldiradi; `--init` buni tuzatadi"
      - "Handler'siz jarayon uchun SIGKILL darhol yuboriladi, kutish yo'q"
    answer: 0
    explain: "PID 1 uchun kernel default signal action'larini qo'llamaydi (Linux kursida PID 1 va signal'lar). Handler yo'q va signal e'tiborsiz: Docker timeout'ni kutib SIGKILL yuboradi (137). tini signalni bola jarayonga uzatadi; bola PID 1 emas, shuning uchun default action ishlaydi va 143 (128 + 15) bilan tugaydi."
  - q: "`CMD [\"npm\", \"start\"]` bilan ishlayotgan konteynerda `docker top` ikkita jarayon ko'rsatdi: `npm start` (PID 1) va `node server.js`. Jamoa 'bu ishlayapti, `docker stop` tez' dedi. Nega baribir exec form'da `node` ni to'g'ridan-to'g'ri ishga tushirish tavsiya etiladi?"
    options:
      - "`npm start` Node.js'ni sekinlashtiradi"
      - "npm signal'ni uzatishi npm versiyasi va sozlamasiga bog'liq; qo'shimcha jarayon xotira oladi, exit kodni yashirishi mumkin va xatoni ko'rish qiyinlashadi. Node'ni PID 1 qilish soddaroq va bashorat qilinadi"
      - "`npm start` faqat root bilan ishlaydi"
      - "`npm start` `NODE_ENV` ni o'chirib yuboradi"
    answer: 1
    explain: "Bizning o'lchovda npm 10 SIGTERM'ni uzatdi (stop 0.2 s, exit 0), lekin bu npm'ning xatti-harakati, Docker kafolati emas. Node Docker jamoasi `CMD [\"node\", ...]` ni tavsiya qiladi: jarayonlar kamroq va signal to'g'ridan-to'g'ri ilovaga boradi. Boshqa variantlar noto'g'ri: tezlik, root talabi va `NODE_ENV` bilan bog'liq emas."
  - q: "Laboratoriyada `CMD npm run migrate && node server.js` yozilgan image shell form hisoblanadi. Real Alpine'da `docker exec ps` PID 1 ni `node server.js` deb ko'rsatdi. Bu nimani anglatadi?"
    options:
      - "Model xato, shell form hech qachon muammo bermaydi"
      - "Shell form har doim PID 1 muammosini beradi, Alpine istisno emas"
      - "Alpine'da `sh` busybox ash: u `sh -c` dagi oxirgi buyruqni exec qiladi, shuning uchun PID 1 node bo'ladi. Debian dash bunday qilmaydi. Natija shell'ga bog'liq, shuning uchun ishonchli yo'l: exec form yoki `exec node server.js`"
      - "Docker shell form'ni avtomatik exec form'ga o'giradi"
    answer: 2
    explain: "Model klassik holatni (sh PID 1) ko'rsatadi va bu Debian/dash uchun to'g'ri. Alpine'da busybox ash tail-exec qiladi, shuning uchun u yerda tasodifan ishlaydi. Bazani almashtirish (alpine'dan debian-slim'ga) jimgina 10 soniyalik stop va 137 olib kelishi mumkin. Aniq yozilgan exec form bu xavfni yo'q qiladi."
task:
  title: "Node.js Dockerfile auditi"
  prompt: |
    `dockerfileIssues(dockerfile)` funksiyasini yozing. U Dockerfile matnini tekshirib, topilgan muammo kodlarini **alifbo tartibida** massiv qilib qaytaradi. Kodlar:

    - `no-node-env` - hech bir `ENV` instruksiyasida `NODE_ENV` yo'q;
    - `no-user` - `USER` instruksiyasi yo'q;
    - `npm-install` - biror `RUN` da `npm install` bor (`npm ci` emas); backslash bilan davom etgan qatorlarni birlashtirib tekshiring;
    - `npm-start` - oxirgi `CMD`/`ENTRYPOINT` exec form va birinchi element `"npm"`;
    - `shell-cmd` - oxirgi `CMD`/`ENTRYPOINT` shell form (`[` bilan boshlanmaydi).

    Izoh qatorlari (`#`) va bo'sh qatorlar hisobga olinmaydi. Starter faqat `USER` ni va oddiy `RUN npm install` ni tekshiradi. Testlar bir nechta Dockerfile bilan solishtiradi.
  lang: ts
  starter: |
    function dockerfileIssues(df: string): string[] {
      const issues: string[] = [];
      // TODO: backslash bilan davom etgan qatorlarni birlashtiring, izohlarni tashlang
      const lines = df.split("\n").map((l) => l.trim());
      if (!lines.some((l) => l.startsWith("USER"))) issues.push("no-user");
      if (lines.some((l) => l.startsWith("RUN npm install"))) issues.push("npm-install");
      // TODO: no-node-env, npm-start, shell-cmd
      return issues.sort();
    }

    const sample = `FROM node:22-alpine
    WORKDIR /app
    COPY . .
    RUN npm install
    CMD npm start
    `;
    console.log(dockerfileIssues(sample).join(", "));
  solution: |
    function dockerfileIssues(df: string): string[] {
      const lines = df
        .replace(/\\\n/g, " ")
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#"));
      const has = (re: RegExp) => lines.some((l) => re.test(l));
      const issues: string[] = [];
      if (!has(/^ENV\s.*NODE_ENV/i)) issues.push("no-node-env");
      if (!has(/^USER\s/i)) issues.push("no-user");
      if (has(/^RUN\s.*\bnpm install\b/i)) issues.push("npm-install");
      const last = [...lines].reverse().find((l) => /^(CMD|ENTRYPOINT)\s/i.test(l));
      if (last) {
        const arg = last.replace(/^\w+\s+/, "");
        if (!arg.startsWith("[")) issues.push("shell-cmd");
        else if (/^\[\s*"npm"/.test(arg)) issues.push("npm-start");
      }
      return issues.sort();
    }

    const sample = `FROM node:22-alpine
    WORKDIR /app
    COPY . .
    RUN npm install
    CMD npm start
    `;
    console.log(dockerfileIssues(sample).join(", "));
  solutionNotes: |
    - Davom etgan qatorlarni birlashtirish (`\\\n` ni bo'sh joyga almashtirish) parserdan oldin bajariladi: aks holda ko'p qatorli `RUN apk add ... && npm install` ko'rinmay qoladi. Docker parser ham xuddi shunday qiladi.
    - `CMD` va `ENTRYPOINT` dan faqat **oxirgisi** kuchda: Dockerfile'da bir nechta bo'lsa oldingilari bekor bo'ladi. Shuning uchun massivni teskari aylantirib birinchi mos qatorni olamiz.
    - Exec form JSON massiv, shuning uchun `[` bilan boshlanishi yetarli belgi. `["npm", "start"]` exec form, lekin 'npm' ni PID 1 qiladi: alohida kod.
    - `npm ci` chiqishi `npm install` qatoriga mos kelmaydi (`\bnpm install\b`): `npm ci --omit=dev` sof.
    - Natija alifbo tartibida: `sort()` satrlar uchun to'g'ri.
  checklist:
    - "Backslash bilan davom etgan qatorlar birlashtirilgan, izohlar va bo'sh qatorlar tashlangan"
    - "Faqat oxirgi CMD/ENTRYPOINT hisobga olinadi"
    - "Shell form va `npm start` alohida kodlar bilan ajratilgan"
    - "`npm ci` ni `npm-install` deb xato belgilamaydi"
---

## Muammo

`ingest-api` image'i yig'ildi va ishlayapti. Lekin production'da uchta kichik, bir-biriga bog'liq bo'lmagan muammo ko'rinadi. Birinchisi: CI'da bir kuni build qizil bo'ldi, ertasiga shu commit bilan yashil, lekin ichidagi paket versiyalari boshqa. Ikkinchisi: image kerak bo'lganidan katta: ichida `typescript` va test kutubxonalari bor, production'da ularni hech kim ishlatmaydi. Uchinchisi: deploy paytida eski konteyner har safar to'liq 10 soniya "osilib" turadi va `docker inspect` exit kodi `137` ko'rsatadi, ya'ni jarayon so'ralmagan holda o'ldirilgan, o'zi chiqmagan. Qo'shimcha: `docker run` ichida kimdir `id` yozib ko'rsa, ilova `root` bilan ishlayotganini ko'radi.

Bu to'rt belgi Node.js image'ning to'rt qaroridan kelib chiqadi: qaysi buyruq bilan o'rnatiladi (`npm ci` yoki `npm install`), qaysi paketlar kiradi (`NODE_ENV` va `--omit=dev`), kim bilan ishlaydi (`USER`) va jarayon konteynerda qaysi o'rinda turadi (PID 1). Har birining mexanizmi sodda, lekin noto'g'ri tanlov jimgina ishlaydi va xatoni faqat deploy yoki xavfsizlik tekshiruvi paytida ko'rsatadi. 21-darsda base image tanladik. Bu darsda shu base ustiga Node.js ilovasini to'g'ri o'rnatamiz.

## Asosiy g'oya

### npm ci: lock fayl bilan takrorlanadigan o'rnatish

`npm install` `package.json` dagi diapazonlarni (`^5.0.0`) hal qiladi va lock faylni kerak bo'lsa yangilaydi. Ya'ni bugungi build ertangi build'dan boshqa versiya olishi mumkin va lock fayl o'zgarib ketadi. `npm ci` (clean install) boshqacha: u faqat lock faylga qaraydi, mavjud `node_modules` ni o'chirib tashlab, lock faylda yozilgan aniq versiyalarni o'rnatadi va lock fayl o'zgarmaydi. Agar `package.json` va lock mos kelmasa, hech narsa o'rnatmasdan xato beradi.

Buni shu muhitdagi real npm 10.9.9 bilan ko'ramiz. `ms` paketini `2.1.3` deb o'rnatib lock yaratdik, so'ng `package.json` da `2.1.2` ga o'zgartirdik:

```bash
npm ci 2>&1 | head -6
```

```text
npm error code EUSAGE
npm error
npm error `npm ci` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with `npm install` before continuing.
npm error
npm error Invalid: lock file's ms@2.1.3 does not satisfy ms@2.1.2
```

Build'ni qizil qilish aynan kerak bo'lgan narsa: dasturchi lock faylni commit qilishni unutgan, deb darhol bilinadi. `npm install` bo'lsa build'ni o'tkazib yuborar, lekin image lock'da yozilganidan boshqa paketlar bilan chiqardi. Lock faylning o'zi `COPY` qilinishi kerak, aks holda `npm ci` boshlanmaydi. (18-darsdagi cache qoidasi shu yerda ham: `package.json` va lock avval, kod keyin.)

### NODE_ENV va devDependencies

Node.js image'da `NODE_ENV` default'da o'rnatilmagan. Node Docker jamoasining tavsiyasi: production'da `NODE_ENV=production`. Bu ikki joyda ta'sir qiladi. Birinchisi, ko'p kutubxona va framework (masalan Express) production rejimida ichki keshlar va kamroq debug chiqishi bilan ishlaydi. Ikkinchisi, npm `NODE_ENV=production` bo'lsa dev paketlarni o'tkazib yuboradi. Bir xil natijani ochiq yozish mumkin: `npm ci --omit=dev`. Biz quyidagi tajribani real o'tkazdik: `dependencies` da `ms`, `devDependencies` da `is-odd` bo'lgan loyihada:

```text
npm ci                       -> node_modules: is-number, is-odd, ms
NODE_ENV=production npm ci   -> node_modules: ms
npm ci --omit=dev            -> node_modules: ms
```

Bundan ikki xulosa. Birinchisi: runtime image'da `typescript`, `vitest`, `eslint` kabi paketlar bo'lmasligi kerak, ular hajm va hujum yuzasini oshiradi. Ikkinchisi: `ENV NODE_ENV=production` ni Dockerfile'ning boshiga qo'ysangiz, build bosqichi ham dev paketlarni tushirmaydi va `RUN npm run build` ichidagi `tsc` topilmay qoladi (exit kod 127). Shuning uchun yo `--omit=dev` ni ochiq yozasiz, yo `ENV NODE_ENV=production` ni faqat runtime bosqichiga qo'yasiz (multi-stage'da 19-dars).

### Non-root: USER node

Docker image default'da `root` bilan ishlaydi. Konteyner ichidagi root hali xost root'i emas (namespace va capability cheklovlari bor, Linux kursida), lekin ilovadagi xatolik (path traversal, noto'g'ri yuklangan fayl) ichkarida to'liq huquq oladi. Rasmiy `node` image'larida tayyor `node` foydalanuvchisi bor (uid 1000), shuning uchun `USER node` yetarli. Biz buni real tekshirdik: `docker run --rm <image> id` natijasi `uid=1000(node) gid=1000(node)`.

Asosiy tuzoq: `WORKDIR /app` papkani **root** egaligida yaratadi. `USER node` dan keyin `node` bu papkaga yoza olmaydi. Real build:

```text
#8 [4/4] RUN npm ci
#8 0.545 npm error code EACCES
#8 0.545 npm error syscall mkdir
#8 0.545 npm error path /app/node_modules
#8 0.545 npm error errno -13
...
ERROR: process "/bin/sh -c npm ci" did not complete successfully: exit code: 243
```

`errno -13` (EACCES) npm'da exit kod `243` ga aylanadi (-13 ni 8 bit'ga o'girsak 256 - 13). Yechimlar: fayllarni `COPY --chown=node:node` bilan nusxalash, yozish kerak bo'lgan papkalarni `USER` dan oldin `RUN mkdir -p /app/data && chown node:node /app/data` bilan tayyorlash. Real tekshiruv: `COPY --chown` dan keyin `/app/server.js` egasi `node:node`, `/app` esa root'da qoladi (ilova uni o'zgartira olmaydi: bu yaxshi). Eslatma: `RUN chown -R node:node /app` alohida qatlamda butun papkaning nusxasini yaratadi (17-18-darslardagi layer qoidasi), shuning uchun `COPY --chown` afzal.

### PID 1: signal, zombie va exec form

Konteynerda Dockerfile'dagi buyruq PID 1 bo'ladi. Linux kursida ko'rganimizdek, kernel PID 1 uchun signal'larning default action'ini qo'llamaydi: handler o'rnatilmagan bo'lsa signal e'tiborsiz qoladi. `docker stop` SIGTERM yuboradi, `--stop-timeout` (default 10 soniya) kutadi, so'ng SIGKILL (exit 137) (14-darsda `docker stop` va restart policy). Deploy paytida eski konteyner nega 10 soniya osilib turishi mana shu.

Shu yerda `CMD` ning ikki shakli hal qiladi (Dockerfile reference):

- **exec form**: `CMD ["node", "server.js"]`. `node` to'g'ridan-to'g'ri PID 1. Signal ilovaga boradi.
- **shell form**: `CMD node server.js`. Docker buni `/bin/sh -c "node server.js"` ga aylantiradi. PID 1 shell. Shell signalni bolasiga uzatmaydi (agar o'zi `exec` qilmasa).

Real o'lchov (Docker 29, `docker top` va `docker stop -t 3`, ilovada SIGTERM handler bor):

| Bazasi va CMD | PID 1 | stop vaqti | exit kod |
|---|---|---|---|
| `node:22-bookworm-slim`, `CMD node server.js` | `/bin/sh -c node server.js` | 3.4 s | 137 |
| `node:22-bookworm-slim`, `CMD ["node", "server.js"]` | `node server.js` | 0.5 s | 0 |
| `node:22-alpine`, `CMD node server.js` | `node server.js` | 0.2 s | 0 |
| `node:22-alpine`, `CMD ["npm", "start"]` | `npm start` va uning bolasi `node` | 0.2 s | 0 |

Jadvaldagi uchinchi qator ajablantiradi: shell form Alpine'da ishladi. Sabab: Alpine'da `sh` busybox ash va u `sh -c` ichidagi oxirgi buyruqni `exec` qiladi (`a && b` shaklida ham, biz `CMD node -e "..." && node server.js` bilan tekshirdik, PID 1 baribir node edi). Debian'dagi dash buni qilmaydi. Natija: base image'ni alpine'dan debian-slim'ga almashtirish jimgina 10 soniyalik stop va 137 olib keladi. Xulosa: shell'ning tasodifiy xulqiga tayanmang, exec form yozing.

`npm start` holatida PID 1 npm, node uning bolasi. Bizning o'lchovda npm 10.9.9 SIGTERM'ni uzatdi va stop tez bo'ldi. Lekin bu npm'ning xatti-harakati, Docker'ning kafolati emas. Qo'shimcha jarayon xotira oladi va xato chiqish kodini yashirishi mumkin. Node Docker jamoasi shu sababli `CMD ["node", "index.js"]` ni tavsiya qiladi.

### Handler yo'q bo'lsa: --init va tini

Ikkinchi holat: ilovada SIGTERM handler yo'q. Exec form'da ham node PID 1, signal e'tiborsiz. Real o'lchov (`nohandler.js`, `docker stop -t 3`):

| Rejim | PID 1 | stop vaqti | exit kod |
|---|---|---|---|
| `CMD ["node", "nohandler.js"]` | `node nohandler.js` | 3.2 s | 137 |
| xuddi shu, `docker run --init` | `/sbin/docker-init -- docker-entrypoint.sh node nohandler.js` | 0.1 s | 143 |

`--init` Docker'ga ichiga o'rnatilgan tini'ni PID 1 qilib qo'yadi (docker-init). tini bitta bolani ishga tushiradi, signal'larni unga uzatadi va yetim qolgan zombie jarayonlarni yig'adi (reaping). Bola endi PID 1 emas, shuning uchun kernel default action'ni qo'llaydi: node SIGTERM'dan o'ladi, exit kod 128 + 15 = 143. Bu graceful shutdown emas (ulanishlar yopilmadi), faqat "10 soniya kutmasdan o'lish". To'liq graceful shutdown uchun ilovaga `process.on("SIGTERM", ...)` kerak (55-darsda batafsil).

## Chuqurroq: Dockerfile'ning to'liq shakli va chegara holatlar

Yuqoridagi to'rt qaror bitta Dockerfile'da shunday ko'rinadi:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --chown=node:node server.js ./
ENV NODE_ENV=production
USER node
CMD ["node", "server.js"]
```

Tartibda ma'no bor. `npm ci` qatlami faqat `package.json` va lock o'zgarganda qayta quriladi (build cache). `ENV NODE_ENV` ni `RUN npm ci` dan keyin qo'ydik: o'rnatish `--omit=dev` bilan ochiq boshqariladi, `ENV` esa faqat runtime'ga ta'sir qiladi. `npm ci` root bilan ishlaydi, `node_modules` root egaligida qoladi: ilova uni o'qiydi, yoza olmaydi. Bu to'g'ri, `node_modules` runtime'da o'zgarmasligi kerak. Ilova yoza oladigan yagona joy (`/app/data` yoki `/tmp`) alohida tayyorlanadi.

Chegara holatlar:

- **ENTRYPOINT va CMD birga.** Rasmiy `node` image'da `ENTRYPOINT ["docker-entrypoint.sh"]` bor (lab modelida ham). U `exec "$@"` bilan CMD'ni almashtiradi, shuning uchun exec form'da node baribir PID 1 bo'ladi. Siz o'z `ENTRYPOINT` ni yozsangiz, bu skript ham oxirida `exec node ...` qilishi shart, aks holda skript PID 1 bo'lib qoladi.
- **Skript va `exec`.** Migratsiya va keyin server kerak bo'lsa: `CMD ["sh", "-c", "npm run migrate && exec node server.js"]`. `exec` shell'ni node bilan almashtiradi va signal to'g'ri boradi. Yaxshiroq yo'l: migratsiyani alohida job qilish (41-darsda).
- **tini kerakmi.** Ilova o'z SIGTERM handler'iga va bola jarayon yaratmasa (worker thread'lar jarayon emas), `--init` shart emas. Agar ilova `child_process` bilan tashqi dasturlarni ishga tushirsa va ularni yig'masa, zombie to'planadi: `--init` yoki Dockerfile'da `ENTRYPOINT ["/sbin/tini", "--"]` (Alpine: `apk add --no-cache tini`) foydali.
- **`USER` raqam bilan.** `USER 1000` ham ishlaydi, lekin Kubernetes'ning `runAsNonRoot` tekshiruvi image'dagi `USER` nomini uid'ga o'gira olmasa pod'ni rad etadi, raqamli uid esa bunday xavf tug'dirmaydi. Buni 117-darsda ko'ramiz, lekin raqamli uid yozish xavfsiz odat.

## Misol: Dockerfile'ni laboratoriyada yig'ish

Avval ikkita Dockerfile'ni `ops.docker.build` bilan yig'amiz: oddiy ("yomon") va yuqoridagi to'g'ri variant. Kontekstda `fastify` va `pg` runtime, `typescript` va `vitest` dev paketlar. Modelda `npm` kichik interpretator: `npm ci` lock fayl bor-yo'qligini tekshiradi va `--omit=dev` ni hisobga oladi. Hajmlar modeldagi o'lchangan base image'lar bo'yicha.

```ops run
const pk = { name: "ingest-api", version: "1.0.0", dependencies: { fastify: "^5.0.0", pg: "^8.13.0" }, devDependencies: { typescript: "^5.7.0", vitest: "^2.0.0" } };
const ctx = { "package.json": JSON.stringify(pk), "package-lock.json": "{}", "server.js": "console.log(1)\n" };
const bad = `FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm install
CMD npm start
`;
const good = `FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --chown=node:node server.js ./
ENV NODE_ENV=production
USER node
CMD ["node", "server.js"]
`;
const rows = [["bad", bad], ["good", good]].map(([name, d]) => {
  const r = ops.docker.build(d, ctx);
  const c = r.image.config.config;
  return { variant: name, size: ops.bytesHuman(r.size), user: c.User ?? "(root)", typescript: r.fs.has("/app/node_modules/typescript/package.json"), pid1Shell: r.pid1Shell, cmd: JSON.stringify(c.Cmd) };
});
ops.table(rows);
```

```text
 variant | size    | user   | typescript | pid1Shell | cmd
---------+---------+--------+------------+-----------+------------------------------
 bad     | 209.2Mi | (root) | true       | true      | ["/bin/sh","-c","npm start"]
 good    | 178.5Mi | node   | false      | false     | ["node","server.js"]
```

Farq uch joyda ko'rinadi. `bad` image'da `typescript` bor (dev paketlar kirgan) va hajm kattaroq. `bad` root bilan ishlaydi (`User` bo'sh). `CMD npm start` model uchun shell form: Engine buni `/bin/sh -c` deb hisoblaydi (`pid1Shell: true`). `good` da dev paketlar yo'q, `User` `node`, `CMD` esa to'g'ridan-to'g'ri massiv.

Endi `docker stop` ni modellashtiramiz. Modelda `Engine.stop` uch narsani hisobga oladi: PID 1 shellmi, ilovada SIGTERM handler bormi, `--init` berilganmi. Model klassik holatni ko'rsatadi (sh PID 1 signalni uzatmaydi), shuning uchun Alpine'dagi busybox istisnosini ko'rsatmaydi: u Debian dash uchun to'g'ri. Real o'lchov bilan solishtirish uchun taymaut `-t 3`.

```ops run
const ctx = { "package.json": JSON.stringify({ name: "x", version: "1.0.0", dependencies: { fastify: "^5.0.0" } }), "package-lock.json": "{}", "server.js": "1\n" };
const deb = (cmd) => `FROM node:22-bookworm-slim\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY server.js ./\nUSER node\nCMD ${cmd}\n`;
const shellForm = ops.docker.build(deb("node server.js"), ctx);
const execForm = ops.docker.build(deb('["node", "server.js"]'), ctx);
const e = new ops.docker.Engine();
const cases = [
  ["shell form, handler bor", shellForm, {}, { handlesSigterm: true, shutdownSeconds: 0.5 }],
  ["exec form, handler bor", execForm, {}, { handlesSigterm: true, shutdownSeconds: 0.5 }],
  ["exec form, handler yo'q", execForm, {}, { handlesSigterm: false }],
  ["exec form, handler yo'q, --init", execForm, { init: true }, { handlesSigterm: false }],
  ["shell form, handler bor, --init", shellForm, { init: true }, { handlesSigterm: true }],
];
const rows = cases.map(([name, img, opt, app], i) => {
  e.run(img, { name: "c" + i, ...opt, app });
  e.advance(2);
  const s = e.stop("c" + i, { time: 3 });
  return { holat: name, "stop, s": s.seconds, exit: s.exitCode };
});
ops.table(rows);
```

```text
 holat                           | stop, s | exit
---------------------------------+---------+------
 shell form, handler bor         | 3       | 137
 exec form, handler bor          | 0.5     | 0
 exec form, handler yo'q         | 3       | 137
 exec form, handler yo'q, --init | 0.05    | 143
 shell form, handler bor, --init | 0.05    | 143
```

Real o'lchovlar bilan mos: handler'siz exec form 3 soniya va 137, `--init` bilan tez va 143, shell form handler'ga qaramay 3 soniya va 137 (Debian'da). Oxirgi qator: shell form va `--init` birga bo'lsa signal yetib boradi, lekin uni shell oladi va 143 bilan o'ladi, node'dagi handler ishlamaydi, ya'ni graceful shutdown bo'lmaydi. Modeldagi bu qator klassik Debian holatini ko'rsatadi, real natija shell'ga bog'liq.

### Mashq: Dockerfile auditi

Dockerfile'ni qo'lda tekshirish o'rniga kichik linter yozamiz. Starter faqat ikki qoidani oddiy usulda tekshiradi.

```ops run
function dockerfileIssues(df: string): string[] {
  const issues: string[] = [];
  // TODO: backslash bilan davom etgan qatorlarni birlashtiring, izohlarni tashlang
  const lines = df.split("\n").map((l) => l.trim());
  if (!lines.some((l) => l.startsWith("USER"))) issues.push("no-user");
  if (lines.some((l) => l.startsWith("RUN npm install"))) issues.push("npm-install");
  // TODO: no-node-env, npm-start, shell-cmd
  return issues.sort();
}

const sample = `FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm install
CMD npm start
`;
console.log(dockerfileIssues(sample).join(", "));
```

```ops test
const clean = `# runtime
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
ENV NODE_ENV=production
USER node
CMD ["node", "server.js"]
`;
check("toza Dockerfile'da muammo yo'q", () => dockerfileIssues(clean).length === 0);
check("namuna: uchta muammo alifbo tartibida", () => dockerfileIssues("FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD npm start\n").join() === "no-node-env,no-user,npm-install,shell-cmd");
check("backslash bilan davom etgan RUN ichidagi npm install topiladi", () => dockerfileIssues("FROM node:22\nENV NODE_ENV=production\nUSER node\nRUN apt-get update \\\n && npm install\nCMD [\"node\", \"a.js\"]\n").join() === "npm-install");
check("npm ci muammo emas", () => !dockerfileIssues(clean.replace("npm ci --omit=dev", "npm ci")).includes("npm-install"));
check("exec form npm start alohida kod", () => dockerfileIssues(clean.replace('["node", "server.js"]', '["npm", "start"]')).join() === "npm-start");
check("faqat oxirgi CMD hisoblanadi, izoh tashlanadi", () => dockerfileIssues(clean.replace("USER node", "# USER node\nUSER node\nCMD node old.js")).join() === "");
```

## Qachon qo'llamaslik kerak

- **`npm ci` har joyda emas.** Lock fayl yo'q loyihada (kutubxona, tez prototip) `npm ci` ishlamaydi. Lekin servis uchun lock faylni commit qilmaslik o'zi xato.
- **`NODE_ENV=production` hamma bosqichda emas.** Build bosqichida (TypeScript, bundler) dev paketlar kerak. Bir ENV'ni butun Dockerfile'ga qo'yish `tsc: not found` bilan tugaydi. Multi-stage'da (19-dars) `build` bosqichida dev paketlar bilan o'rnatiladi, runtime bosqichida faqat production paketlar.
- **Non-root hamma narsani hal qilmaydi.** `USER node` yozish xavfsizlik chorasi, lekin konteyner baribir kernel'ni xost bilan bo'lishadi. Qo'shimcha chora: faqat o'qish uchun fayl tizimi, capability'larni tushirish va Kubernetes `securityContext` (117-dars). Non-root ilova uchun 3000 kabi yuqori port qulay.
- **`--init` shart emas.** Ilova SIGTERM'ni to'g'ri ushlasa va bola jarayon yaratmasa, init ortiqcha. Kubernetes pod spetsifikatsiyasida `--init` ga o'xshash bayroq yo'q, shuning uchun tini kerak bo'lsa uni image ichiga qo'shib, `ENTRYPOINT` orqali ishga tushirish universal yo'l.
- **Real va model farqi.** `ops.docker.build` modelida `npm` kichik interpretator va paket tarkibi `package.json` dagi nomlardan generatsiya qilinadi, real registry'dan emas. Hajm farqi tendensiyani ko'rsatadi, real hajmni `docker image ls` ko'rsatadi (23-darsda).

## Production'da

Image'ni ishga tushirishdan oldin va keyin shu buyruqlarni ishlating:

- `docker run --rm <image> id` va `docker inspect -f '{{.Config.User}}' <image>`: `root` emasligini tekshiring. Bo'sh qiymat root degani.
- `docker top <konteyner> -o pid,ppid,user,args`: PID 1 nima? `/bin/sh -c ...` ko'rsangiz, shell form yozilgan.
- `docker stop` vaqti va `docker inspect -f '{{.State.ExitCode}}' <konteyner>`: 137 va 10 soniyaga yaqin vaqt bo'lsa signal yetmayapti. Kubernetes'da bunga mos signal: pod `terminationGracePeriodSeconds` oxirida o'ldiriladi (55-darsda).
- `docker run --rm <image> ls node_modules | head`: dev paketlar ketganini tekshiring (yoki `npm ls --omit=dev` ni CI'da).
- Dockerfile ko'rik ro'yxati: `npm ci --omit=dev`, lock fayl `COPY` qilingan, `USER node`, `COPY --chown`, exec form `CMD`, `NODE_ENV=production` runtime'da.
- Signal belgisi: deploy paytida har eski pod 10 soniya osilib turadi va exit kod 137: bu birinchi navbatda PID 1 yoki handler muammosi, resurs emas.

## Xulosa

- `npm ci` lock fayl bilan takrorlanadigan o'rnatish beradi va `package.json` bilan mos kelmasa build'ni yiqitadi. Bu xato emas, xususiyat.
- `NODE_ENV=production` va `--omit=dev` runtime image'dan dev paketlarni olib tashlaydi, lekin build bosqichida `NODE_ENV=production` bo'lsa build vositalari tushmay qoladi.
- `WORKDIR` papkani root yaratadi: `USER node` dan keyin EACCES (exit 243) bo'lmasligi uchun `COPY --chown` yoki tayyorlangan papkalardan foydalaning.
- PID 1 signal'ni handler'siz qabul qilmaydi: shell form (Debian) va handler'siz exec form 10 soniya kutib, 137 bilan tugaydi.
- Exec form (`CMD ["node", "server.js"]`) va kerak bo'lsa `--init` (tini) deploy paytida to'xtash vaqtini 10 soniyadan soniyaning bir bo'lagigacha tushiradi.
- Alpine'dagi busybox sh bitta buyruqni exec qiladi, Debian dash qilmaydi: bunga tayanmang, exec form yozing.
