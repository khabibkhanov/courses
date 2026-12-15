---
n: 16
slug: paketlar
title: "Paketlar: apt, dpkg, repository va dependency"
summary: "Debian oilasida dasturlar .deb paketlari bo'lib keladi: dpkg bitta paketni o'rnatadi va fayllarni hisobga oladi, apt esa repository'lardan paketlarni topadi, dependency'larni hal qiladi va dpkg'ni to'g'ri tartibda chaqiradi. Dars Ubuntu 24.04 dagi real dpkg -s, dpkg -S, dpkg -L, apt-cache depends, policy va rdepends chiqishlarini, deb822 ko'rinishidagi ubuntu.sources faylini, versiya tartibi (epoch, tilda, revision) va candidate tanlashni ko'rsatadi. Laboratoriyada dpkg versiya solishtirishi, apt policy candidate tanlashi va dependency tartibini (alternativa, virtual paket, sikl) hisoblaydigan model yoziladi."
duration: 60
sources:
  - id: debian-apt
    note: "apt(8): apt update, install, show, search va asosiy buyruqlar; apt interaktiv foydalanish uchun, skriptlarda apt-get va apt-cache"
  - id: debian-dpkg
    note: "dpkg(1): -s, -S, -L, -l, --compare-versions; dpkg paketni o'rnatadi, lekin dependency'ni o'zi yuklab olmaydi"
  - id: debian-handbook
    note: "Packaging System bobi: .deb tuzilishi, Depends, Provides va virtual paketlar, versiya tartibi, repository va pin'lash"
quiz:
  - q: "`dpkg -S /usr/bin/awk` real mashinada `no path found matching pattern /usr/bin/awk` chiqardi, `dpkg -S /usr/bin/mawk` esa `mawk: /usr/bin/mawk`. Nega?"
    options:
      - "`awk` o'rnatilmagan, shuning uchun buyruq ishlamaydi"
      - "`/usr/bin/awk` hech bir paketning ro'yxatida yo'q: uni paket fayl sifatida emas, alternatives tizimi symlink sifatida yaratadi va u `mawk` ga ishora qiladi. `dpkg -S` faqat paket ro'yxatidagi yo'llarni topadi"
      - "`dpkg -S` faqat `/usr/bin` dan boshqa katalogni qidiradi"
      - "`awk` kernel ichida, fayl emas"
    answer: 1
    explain: "Paketlar o'z fayllarini `dpkg -L` ro'yxatida e'lon qiladi. `mawk` paketi `/usr/bin/mawk` ni e'lon qiladi va `Provides: awk` beradi, `/usr/bin/awk` esa postinst vaqtida alternatives yaratgan havola, shuning uchun egasi topilmadi."
  - q: "dpkg tartibida `1.0~rc1` va `1.0` qaysi biri katta?"
    options:
      - "`1.0~rc1`, chunki u uzunroq"
      - "Teng, tilda e'tiborsiz qoldiriladi"
      - "`1.0~rc1`, chunki `r` harfi raqamdan katta"
      - "`1.0`: tilda (`~`) hamma narsadan, hatto qator oxiridan ham kichik hisoblanadi, shuning uchun `1.0~rc1` `1.0` dan oldin keladi. Release candidate'lar shu uchun ishlatiladi"
    answer: 3
    explain: "Laboratoriyada `1.0~rc1 lt 1.0`, real `dpkg --compare-versions 1.0~rc1 lt 1.0` ham to'g'ri chiqdi. Satr oxiri 0 qiymatga ega, tilda esa -1."
  - q: "`apt-cache policy tmux` da `Installed: 3.4-1ubuntu0.2` va `Candidate: 3.4-1ubuntu0.3` ko'rsatildi. `apt install tmux` nima qiladi?"
    options:
      - "Candidate'ni o'rnatadi: u eng yuqori priority (500, `noble-updates`) va bir xil priority'dagi versiyalar ichida eng yuqori versiya. O'rnatilgan versiyaning priority'si 100 (`/var/lib/dpkg/status`) bo'lgani uchun yangilanish taklif qilinadi"
      - "Hech narsa: tmux allaqachon o'rnatilgan"
      - "Eng eski versiyani (`3.4-1build1`) o'rnatadi"
      - "Foydalanuvchidan versiyani so'raydi"
    answer: 0
    explain: "Real jadval: `3.4-1ubuntu0.3 500`, o'rnatilgan `*** 3.4-1ubuntu0.2 100`, `3.4-1build1 500`. Modelda ham candidate = eng yuqori priority, teng bo'lsa eng yuqori versiya."
  - q: "`ca-certificates` ning Depends'ida `debconf (>= 0.5) | debconf-2.0` yozilgan. Bu nimani anglatadi?"
    options:
      - "Ikkala paket ham majburiy"
      - "Ikkala paketdan birortasi ham kerak emas"
      - "Muqobil (OR) guruh: `debconf` 0.5 yoki undan yangi versiyada yoki `debconf-2.0` ni ta'minlovchi (Provides) istalgan paket bo'lsa shart bajarilgan. `debconf-2.0` virtual paket"
      - "`debconf` ni 0.5 dan eski versiyada o'rnatish kerak"
    answer: 2
    explain: "Real chiqish: `ca-certificates: openssl (>= 1.1.1), debconf (>= 0.5) | debconf-2.0`. Vergul VA, vertikal chiziq YOKI degani. apt birinchi bajarilishi mumkin variantni tanlaydi."
  - q: "`Provides: awk` bo'lgan `mawk` paketi `awk (>= 1.0)` kabi versiyali dependency'ni qanoatlantiradimi?"
    options:
      - "Ha, har qanday dependency'ni qanoatlantiradi"
      - "Ha, agar `mawk` versiyasi 1.0 dan katta bo'lsa"
      - "Faqat root o'rnatganda"
      - "Yo'q: virtual paket faqat versiyasiz dependency'ni (`Depends: awk`) qanoatlantiradi, chunki `Provides` versiya bermaydi. Laboratoriya modelida ham shunday: `!a.op` sharti bilan tekshiriladi"
    answer: 3
    explain: "Debian siyosatiga ko'ra versiyasiz Provides faqat versiyasiz dependency'ni qanoatlantiradi. Model shu qoidani `provides` tekshiruvini faqat `op` yo'q bo'lganda bajarish bilan ifodalaydi."
  - q: "Eski kutubxona paketini o'chirishdan oldin undan kim foydalanayotganini bilmoqchisiz. Qaysi buyruq mos?"
    options:
      - "`apt-cache rdepends --installed libutempter0`: o'rnatilgan paketlar ichida shu paketga bog'liqlarni ko'rsatadi (bu mashinada `tmux` va `xterm`)"
      - "`dpkg -L libutempter0`: u shu paketga bog'liqlarni ko'rsatadi"
      - "`apt-cache depends libutempter0`: bu kutubxonaga bog'liq paketlarni ko'rsatadi"
      - "`dpkg -S libutempter0`: bu bog'liqlarni ko'rsatadi"
    answer: 0
    explain: "`depends` paket nimaga muhtojligini, `rdepends` esa kimga kerakligini ko'rsatadi (teskari yo'nalish). `dpkg -L` fayllar ro'yxati, `dpkg -S` fayl egasi."
task:
  title: "Dependency tartibi: installPlan"
  prompt: |
    `installPlan(db, installed, target)` funksiyasini tugallang: u `apt install target` ning o'rnatish tartibini hisoblaydi (dependency'lar avval, paket o'zi oxirida).

    Qoidalar:

    1. `depends` qatori vergul bilan ajratilgan guruhlardan iborat (VA). Guruh ichida `|` bilan alternativalar (YOKI), ularning har biri `nom` yoki `nom (>= versiya)` ko'rinishida. Operatorlar: `>=`, `<=`, `<<`, `>>`, `=`. Versiya solishtirish uchun tayyor `vcmp` ishlatiladi.
    2. Guruh allaqachon qanoatlangan bo'lsa (o'rnatilgan, rejaga qo'shilgan yoki hozir ko'rilayotgan zanjirdagi paket bilan) uni o'tkazib yuboring. Bu sikllarni ham to'xtatadi.
    3. Aks holda guruhdagi birinchi mavjud va versiya sharti bajariladigan alternativani tanlang. Virtual paket (`provides`) faqat versiyasiz alternativani qanoatlantiradi, birinchi provayder olinadi.
    4. Tartib DFS post-order: avval tanlangan paketning dependency'lari, keyin o'zi.
    5. Hech bir alternativa mos kelmasa `{ order: [], error: "<paket>: <guruh> qanoatlantirib bo'lmaydi" }`, noma'lum paket uchun `"<nom>: paket topilmadi"`. Target allaqachon o'rnatilgan bo'lsa `{ order: [] }`.

    Tekshiruv: virtual paket, muqobil, versiya sharti, sikl va xato holatlari.
  lang: ts
  starter: |
    type Pkg = { name: string; version: string; depends?: string; provides?: string[] };

    // Soddalashtirilgan versiya solishtirish: faqat nuqta bilan ajratilgan sonlar ("2.1" va "10.0").
    const vcmp = (a: string, b: string) => {
      const x = a.split(".").map(Number), y = b.split(".").map(Number);
      for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return Math.sign((x[i] ?? 0) - (y[i] ?? 0));
      return 0;
    };

    // apt'ning o'rnatish tartibi: dependency'lar avval, paket o'zi oxirida.
    // Hozir: har depends yozuvining faqat birinchi nomi olinadi, o'rnatilganlar, versiya sharti, "a | b" muqobillari,
    // virtual (Provides) paketlar va xato hisobotini bilmaydi.
    // TODO: bu qoidalarni qo'shing (vcmp tayyor).
    function installPlan(db: Pkg[], installed: Record<string, string>, target: string): { order: string[]; error?: string } {
      const order: string[] = [];
      const visit = (name: string, depth: number) => {
        if (depth > 20 || order.includes(name)) return;           // xavfsizlik chegarasi
        const p = db.find((x) => x.name === name);
        if (!p) return;
        for (const d of (p.depends ?? "").split(",").filter(Boolean)) visit(d.trim().split(/[\s(|]/)[0], depth + 1);
        order.push(name);
      };
      visit(target, 0);
      return { order };
    }

    const db: Pkg[] = [
      { name: "libc6", version: "2.39" },
      { name: "libnet", version: "2.1", depends: "libc6 (>= 2.30)" },
      { name: "app", version: "1.0", depends: "libnet (>= 2.0)" },
    ];
    console.log(installPlan(db, { libc6: "2.39" }, "app").order.join(" "));
  solution: |
    type Pkg = { name: string; version: string; depends?: string; provides?: string[] };

    // Soddalashtirilgan versiya solishtirish: faqat nuqta bilan ajratilgan sonlar ("2.1" va "10.0").
    const vcmp = (a: string, b: string) => {
      const x = a.split(".").map(Number), y = b.split(".").map(Number);
      for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return Math.sign((x[i] ?? 0) - (y[i] ?? 0));
      return 0;
    };

    type Alt = { name: string; op?: string; ver?: string };
    const parse = (s: string): Alt[][] =>
      s.split(",").map((g) => g.trim()).filter(Boolean).map((g) => g.split("|").map((a) => {
        const m = a.trim().match(/^([^\s(]+)(?:\s*\((>=|<=|<<|>>|=)\s*([^)]+)\))?$/)!;
        return { name: m[1], op: m[2], ver: m[3] };
      }));
    const ok = (v: string, a: Alt) => {
      if (!a.op) return true;
      const c = vcmp(v, a.ver!);
      return a.op === ">=" ? c >= 0 : a.op === "<=" ? c <= 0 : a.op === "<<" ? c < 0 : a.op === ">>" ? c > 0 : c === 0;
    };

    // apt'ning o'rnatish tartibi: dependency'lar avval, paket o'zi oxirida.
    function installPlan(db: Pkg[], installed: Record<string, string>, target: string): { order: string[]; error?: string } {
      const byName = new Map(db.map((p) => [p.name, p]));
      const order: string[] = [], stack = new Set<string>();
      const have = (a: Alt) =>
        Object.entries(installed).some(([n, v]) => (n === a.name && ok(v, a)) || (!a.op && byName.get(n)?.provides?.includes(a.name))) ||
        order.some((n) => (n === a.name && ok(byName.get(n)!.version, a)) || (!a.op && byName.get(n)?.provides?.includes(a.name))) ||
        [...stack].some((n) => (n === a.name && ok(byName.get(n)!.version, a)) || (!a.op && byName.get(n)?.provides?.includes(a.name)));
      const pick = (a: Alt): string | undefined => {
        const p = byName.get(a.name);
        if (p && ok(p.version, a)) return p.name;
        if (!a.op) return db.find((x) => x.provides?.includes(a.name))?.name;      // virtual paket: birinchi provayder
        return undefined;
      };
      const text = (g: Alt[]) => g.map((a) => a.name + (a.op ? ` (${a.op} ${a.ver})` : "")).join(" | ");
      const visit = (name: string): string | undefined => {
        const p = byName.get(name);
        if (!p) return `${name}: paket topilmadi`;
        stack.add(name);
        for (const g of parse(p.depends ?? "")) {
          if (g.some(have)) continue;                                              // qanoatlangan (o'rnatilgan, reja yoki sikl)
          const chosen = g.map(pick).find(Boolean);
          if (!chosen) return `${name}: ${text(g)} qanoatlantirib bo'lmaydi`;
          const err = visit(chosen);
          if (err) return err;
        }
        stack.delete(name);
        order.push(name);
      };
      if (installed[target]) return { order: [] };
      const error = visit(target);
      return error ? { order: [], error } : { order };
    }

    const db: Pkg[] = [
      { name: "libc6", version: "2.39" },
      { name: "libnet", version: "2.1", depends: "libc6 (>= 2.30)" },
      { name: "app", version: "1.0", depends: "libnet (>= 2.0)" },
    ];
    console.log(installPlan(db, { libc6: "2.39" }, "app").order.join(" "));
  solutionNotes: |
    - Dependency qatorini bir marta `parse` qiling: guruhlar (vergul) ichida alternativalar (`|`), har biri `{ name, op, ver }`. Starter faqat birinchi nomni oladi, shuning uchun `|`, versiya sharti va virtual paketlarni bilmaydi.
    - `have(alt)` uchta joyni tekshiradi: `installed`, hozirgacha rejaga qo'shilganlar (`order`) va joriy zanjir (`stack`). Zanjirni tekshirish siklni to'xtatadi: `ping-a` -> `ping-b` -> `ping-a` da ikkinchi `ping-a` allaqachon zanjirda.
    - `pick(alt)` paketni nomi bo'yicha oladi va versiya shartini tekshiradi. Nom topilmasa va shart (`op`) yo'q bo'lsa, `provides` ichida shu nom bor birinchi paketni oladi. Shart bor bo'lsa virtual paket yaramaydi.
    - Post-order: `visit` avval hamma guruhni hal qiladi, keyin paketni `order` ga qo'shadi. Guruh bo'yicha birinchi `have` bajarilsa o'tkazib yuboriladi, aks holda `chosen` tanlanadi va xato bo'lsa darhol qaytariladi.
    - Xato matni guruhni asl ko'rinishida (`libnet (>= 3.0)`) beradi, shuning uchun foydalanuvchi qaysi shart buzilganini ko'radi.
  checklist:
    - "depends qatorini guruhlar (vergul) va alternativalarga (|) ajratadi"
    - "Versiya shartini vcmp bilan tekshiradi"
    - "O'rnatilgan, rejadagi va zanjirdagi paketni qanoatlangan hisoblaydi (sikl to'xtaydi)"
    - "Virtual paketni faqat versiyasiz dependency uchun provayder orqali hal qiladi"
    - "Post-order tartib va aniq xato matni"
---

## Muammo

Yangi server'da `tmux` kerak. Siz `apt install tmux` yozasiz va apt kerakli kutubxonalarni ham o'zi qo'shadi. Boshqa kuni boshqa holat: kimdir tarmoqdan `.deb` fayl yuklab, `dpkg -i` bilan o'rnatdi va dpkg dependency yo'qligi haqida xato berdi. Uchinchi holat: bitta kutubxonani "keraksiz" deb o'chirdingiz, va apt u bilan birga unga bog'liq paketlarni ham olib tashlashni taklif qildi.

Uchalasi bitta savolga bog'liq: paket nima, dpkg bilan apt orasida ish qanday taqsimlangan va dependency'larni kim, qanday qoidalar bilan hal qiladi. Bu dars Ubuntu 24.04 da real buyruqlar bilan shuni ochib beradi, so'ng versiya tartibini, candidate tanlashni va o'rnatish tartibini laboratoriya modelida takrorlaydi.

## Asosiy g'oya

### dpkg va apt: ikki qatlam

Debian oilasida (Debian, Ubuntu) dastur **paket** ko'rinishida tarqatiladi: `.deb` fayl, ichida fayllar arxivi va metama'lumotlar (nomi, versiyasi, `Depends` va boshqalar). Pastki qatlam **dpkg**: bitta `.deb` ni ochadi, fayllarni joyiga qo'yadi, o'rnatilgan paketlar bazasini yuritadi. dpkg(1) bo'yicha u paketlarni o'zi tarmoqdan olmaydi. Yuqori qatlam **apt**: repository'lardagi paket ro'yxatlarini biladi, kerakli paketlarni topadi, dependency'larni hisoblaydi, yuklaydi va dpkg'ni to'g'ri tartibda chaqiradi. Shuning uchun `dpkg -i fayl.deb` dependency yetmasa to'xtaydi, `apt install` esa yetishmaganini o'zi qo'shadi.

Real so'rovlar (skript `16a.sh`, Ubuntu 24.04, o'rnatilgan `tmux`):

```bash
dpkg -s tmux | grep -E '^(Package|Version|Depends)'
apt-cache depends tmux
dpkg -S /usr/bin/tmux
dpkg -L tmux | sed -n 1,5p
```

```text
Package: tmux
Version: 3.4-1ubuntu0.2
Depends: libc6 (>= 2.38), libevent-core-2.1-7t64 (>= 2.1.8-stable), libsystemd0 (>= 221), libtinfo6 (>= 6.4+20230603), libtinfo6 (<< 6.5~), libutempter0 (>= 1.1.5)
tmux
  Depends: libc6
  Depends: libevent-core-2.1-7t64
  Depends: libsystemd0
  Depends: libtinfo6
  Depends: libtinfo6
  Depends: libutempter0
tmux: /usr/bin/tmux
/.
/usr
/usr/bin
/usr/bin/tmux
/usr/share
```

`dpkg -s` paketning holatini ko'rsatadi: versiya va `Depends` qatori. `apt-cache depends` o'sha qatorni bitta dependency'dan bir qatorga yoyadi. E'tibor bering: `libtinfo6` ikki marta ko'rinadi, chunki unga ikki shart qo'yilgan (`>= 6.4+20230603` va `<< 6.5~`): oraliq beriladi. `dpkg -S fayl` fayl qaysi paketga tegishli ekanini, `dpkg -L paket` paket qaysi fayllarni o'rnatganini aytadi. Bu ikkisi "bu fayl qayerdan kelgan?" va "bu paket tizimda nima qoldirdi?" savollariga javob.

Hajm haqida tasavvur uchun bu mashinada `dpkg -l | grep -c '^ii'` 896 chiqardi: shuncha paket o'rnatilgan holatda (`ii` ustuni "kerakli holat o'rnatish, haqiqiy holat o'rnatilgan" degani). `apt-cache pkgnames | wc -l` esa 89847 ni berdi: apt repository ro'yxatlarida shuncha paket nomi bor. Ikkala son mashinaga va vaqtga bog'liq, ular faqat tartibni ko'rsatadi: o'rnatilgani ozchilik, mavjudi ko'p, shuning uchun "nima o'rnatilgan" va "nima mavjud" savollari ikki xil buyruqqa tegishli. Birinchisiga dpkg bazasi javob beradi, ikkinchisiga apt yuklagan ro'yxatlar.

Oddiy ish tartibi shunday: `apt update` repository ro'yxatlarini yangilaydi (apt(8)), `apt install paket` candidate versiyani va yetishmayotgan dependency'larni tanlab yuklaydi, dpkg esa ularni ochib o'rnatadi. Ro'yxat yangilanmagan bo'lsa apt eski nomlar va versiyalar bilan ishlaydi, shuning uchun `update` odatda `install` dan oldin yoziladi. Oxirgi qadamni (fayllarni joyiga qo'yish va skriptlarni bajarish) doim dpkg bajaradi: apt o'zi fayl yozmaydi, u rejani tuzadi va dpkg'ni chaqiradi.

### Repository: qaerdan keladi

Apt paketlarni **repository** lardan oladi. Ular `/etc/apt/` ostidagi fayllarda yoziladi. Bu mashinadagi `ubuntu.sources` (yangi deb822 formati, izohlar va bo'sh qatorlar olib tashlangan):

```bash
grep -v -e '^#' -e '^$' /etc/apt/sources.list.d/ubuntu.sources
apt-cache show tmux | grep -E '^(Version|Filename|Size)' | head -3
```

```text
Types: deb
URIs: http://archive.ubuntu.com/ubuntu/
Suites: noble noble-updates noble-backports
Components: main universe restricted multiverse
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg
Types: deb
URIs: http://security.ubuntu.com/ubuntu/
Suites: noble-security
Components: main universe restricted multiverse
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg
Version: 3.4-1ubuntu0.3
Filename: pool/main/t/tmux/tmux_3.4-1ubuntu0.3_amd64.deb
Size: 480518
```

Ikki stanza: asosiy arxiv va alohida xavfsizlik serveri. **Suites** bu nashr oqimlari: `noble` (24.04 ning chiqarilgan holati), `noble-updates` (keyingi tuzatishlar), `noble-backports` va `noble-security` (xavfsizlik tuzatishlari). **Components** esa bo'limlar: `main`, `universe` va boshqalar. `Signed-By` ko'rsatgan kalit bilan ro'yxatlar imzosi tekshiriladi: repository'ga ishonch aynan shu kalitga ishonchdir. `apt-cache show` dagi `Filename` paket repository ichida qayerda turishini beradi (`pool/main/t/tmux/...`), `Size` baytlarda hajm.

## Chuqurroq: versiya, candidate va dependency turlari

### Versiya tartibi: epoch, tilda, revision

Paket versiyasi `[epoch:]upstream[-revision]` ko'rinishida. Solishtirish oddiy son yoki satr taqqoslash emas: `1.10` `1.9` dan katta, `~` esa hamma narsadan kichik. Epoch ustun turadi: `1:1.0` `2.0` dan katta, chunki avval epoch solishtiriladi. **epoch** nomi dasturning versiya sxemasi o'zgarganda (masalan, `2.0` dan keyin yana `1.0` chiqsa) tartibni tiklash uchun beriladigan raqam. Birinchi laboratoriya dpkg algoritmini modellaydi: satr harf-bo'lmagan va son qismlarga bo'linadi, harflar `~` dan katta, boshqa belgilar harflardan katta, qism tugashi 0. Natijalar real `dpkg --compare-versions` chiqishlari bilan solishtirilgan (skript `16v.sh`, hamma oltita holat bir xil chiqdi):

```os run
// dpkg versiya tartibi: [epoch:]upstream[-revision]. Har qism "harf-bo'lmagan qism, son qismi" juftliklari bo'yicha solishtiriladi.
const ord = (c: string | undefined) =>
  c === undefined ? 0 : /[0-9]/.test(c) ? 0 : /[A-Za-z]/.test(c) ? c.charCodeAt(0) : c === "~" ? -1 : c.charCodeAt(0) + 256;
function verrevcmp(a: string, b: string): number {
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    while ((i < a.length && !/[0-9]/.test(a[i])) || (j < b.length && !/[0-9]/.test(b[j]))) {
      const d = ord(a[i]) - ord(b[j]);
      if (d !== 0) return Math.sign(d);
      i++; j++;
    }
    let x = "", y = "";
    while (i < a.length && /[0-9]/.test(a[i])) x += a[i++];
    while (j < b.length && /[0-9]/.test(b[j])) y += b[j++];
    const d = (parseInt(x || "0", 10)) - (parseInt(y || "0", 10));
    if (d !== 0) return Math.sign(d);
  }
  return 0;
}
function split(v: string) {
  const e = v.match(/^(\d+):(.*)$/);
  const rest = e ? e[2] : v;
  const k = rest.lastIndexOf("-");
  return { epoch: e ? +e[1] : 0, up: k < 0 ? rest : rest.slice(0, k), rev: k < 0 ? "" : rest.slice(k + 1) };
}
function compare(a: string, b: string): number {
  const x = split(a), y = split(b);
  return Math.sign(x.epoch - y.epoch) || verrevcmp(x.up, y.up) || verrevcmp(x.rev, y.rev);
}
const cases: [string, string][] = [
  ["1.10", "1.9"], ["3.4-1ubuntu0.2", "3.4-1ubuntu0.3"], ["3.4-1ubuntu0.3", "3.4-1build1"],
  ["1.0~rc1", "1.0"], ["1:1.0", "2.0"], ["1.0-1", "1.0-1ubuntu1"],
];
for (const [a, b] of cases) {
  const c = compare(a, b);
  console.log(`${a} ${c < 0 ? "lt" : c > 0 ? "gt" : "eq"} ${b}: ha`);
}
```

```text
1.10 gt 1.9: ha
3.4-1ubuntu0.2 lt 3.4-1ubuntu0.3: ha
3.4-1ubuntu0.3 gt 3.4-1build1: ha
1.0~rc1 lt 1.0: ha
1:1.0 gt 2.0: ha
1.0-1 lt 1.0-1ubuntu1: ha
```

`3.4-1ubuntu0.3` `3.4-1build1` dan katta: revision `1ubuntu0.3` va `1build1` solishtirilganda `u` harfi `b` dan keyin keladi. Model chegarasi: bu bitta qism-qismlab solishtirish mantiqi, dpkg'ning to'liq xato tekshiruvi (noto'g'ri belgilar, bo'sh qism) modellanmagan.

### Candidate: apt qaysi versiyani tanlaydi

Bitta paketning bir necha versiyasi bo'lishi mumkin (turli suites'da). `apt-cache policy` ularni ko'rsatadi. Real chiqish:

```bash
apt-cache policy tmux
```

```text
tmux:
  Installed: 3.4-1ubuntu0.2
  Candidate: 3.4-1ubuntu0.3
  Version table:
     3.4-1ubuntu0.3 500
        500 http://archive.ubuntu.com/ubuntu noble-updates/main amd64 Packages
 *** 3.4-1ubuntu0.2 100
        100 /var/lib/dpkg/status
     3.4-1build1 500
        500 http://archive.ubuntu.com/ubuntu noble/main amd64 Packages
```

Har versiyaning yonidagi raqam **priority**. Repository'lar odatda 500, o'rnatilgan paketning `/var/lib/dpkg/status` dagi yozuvi 100. `***` o'rnatilgan versiyani bildiradi. **candidate versiya** bu `apt install` o'rnatadigan versiya: eng yuqori priority'li, teng bo'lsa eng yuqori versiyali. Bu yerda ikki 500 ning ichida `3.4-1ubuntu0.3` katta, shuning uchun u candidate. O'rnatilgan versiya 100 bo'lgani uchun uni ustun qilib bo'lmaydi: yangilanish shundan kelib chiqadi.

**pin** bu priority'ni qo'lda o'zgartirish: `/etc/apt/preferences` orqali ma'lum paket yoki repository uchun priority beriladi. Pin yordamida paketni muayyan versiyada ushlab turish yoki boshqa suite'dan olish mumkin. Ikkinchi laboratoriya shu tanlashni modellaydi va oxirida gipoteza ko'rsatadi: agar `noble/main` ga 1000 dan yuqori priority berilsa candidate o'zgaradi. Real apt'da o'rnatilgandan eski versiyaga qaytish (downgrade) faqat priority 1000 dan yuqori bo'lganda candidate bo'ladi: sinov faylida `Pin-Priority: 1001` bilan `apt-cache policy tmux` candidate'ni `3.4-1build1` qildi, `600` bilan esa `3.4-1ubuntu0.3` qoldi (modelda bu 1000 chegarasi hisobga olinmagan):

```os run
// apt-cache policy modeli: har versiya manbasi va priority'si bor. Candidate = eng yuqori priority, teng bo'lsa eng yuqori versiya.
interface Entry { version: string; priority: number; source: string }
const ord = (c: string | undefined) =>
  c === undefined ? 0 : /[0-9]/.test(c) ? 0 : /[A-Za-z]/.test(c) ? c.charCodeAt(0) : c === "~" ? -1 : c.charCodeAt(0) + 256;
function cmpPart(a: string, b: string): number {
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    while ((i < a.length && !/[0-9]/.test(a[i])) || (j < b.length && !/[0-9]/.test(b[j]))) {
      const d = ord(a[i]) - ord(b[j]);
      if (d) return Math.sign(d);
      i++; j++;
    }
    let x = "", y = "";
    while (i < a.length && /[0-9]/.test(a[i])) x += a[i++];
    while (j < b.length && /[0-9]/.test(b[j])) y += b[j++];
    const d = (+x || 0) - (+y || 0);
    if (d) return Math.sign(d);
  }
  return 0;
}
const cmpVer = (a: string, b: string) => {
  const k = (v: string) => { const r = v.lastIndexOf("-"); return r < 0 ? [v, ""] : [v.slice(0, r), v.slice(r + 1)]; };
  const [ua, ra] = k(a), [ub, rb] = k(b);
  return cmpPart(ua, ub) || cmpPart(ra, rb);
};
function candidate(table: Entry[]): Entry {
  return [...table].sort((x, y) => y.priority - x.priority || cmpVer(y.version, x.version))[0];
}

// Real `apt-cache policy tmux` jadvali
const tmux: Entry[] = [
  { version: "3.4-1ubuntu0.3", priority: 500, source: "noble-updates/main" },
  { version: "3.4-1ubuntu0.2", priority: 100, source: "/var/lib/dpkg/status (o'rnatilgan)" },
  { version: "3.4-1build1", priority: 500, source: "noble/main" },
];
const installed = "3.4-1ubuntu0.2";
const c = candidate(tmux);
console.log("Installed:", installed);
console.log("Candidate:", c.version, `(${c.source})`);
console.log("yangilanish kerakmi:", cmpVer(c.version, installed) > 0 ? "ha" : "yo'q");
// Gipoteza (modelda): noble/main ga yuqoriroq priority berilsa candidate o'zgaradi
const pinned = tmux.map((e) => (e.source === "noble/main" ? { ...e, priority: 1001 } : e));
console.log("noble/main priority 1001 bo'lsa candidate:", candidate(pinned).version);
```

```text
Installed: 3.4-1ubuntu0.2
Candidate: 3.4-1ubuntu0.3 (noble-updates/main)
yangilanish kerakmi: ha
noble/main priority 1001 bo'lsa candidate: 3.4-1build1
```

Model chegarasi: real apt priority'ni pin qoidalari, `NotAutomatic` bayrog'i va boshqa sozlamalardan hisoblaydi, modelda esa jadval tayyor beriladi.

### Dependency turlari: VA, YOKI, virtual paket

`Depends` qatori guruhlardan iborat. Vergul VA: hamma guruh bajarilishi kerak. Guruh ichidagi `|` YOKI: shulardan biri yetadi. Real misol: `ca-certificates` uchun `dpkg-query -W` quyidagini beradi:

```bash
dpkg-query -W -f='${Package}: ${Depends}\n' ca-certificates
dpkg -s mawk | grep -E '^(Package|Provides)'
dpkg -S /usr/bin/awk
dpkg -S /usr/bin/mawk
apt-cache rdepends --installed libutempter0 | sort -u
```

```text
ca-certificates: openssl (>= 1.1.1), debconf (>= 0.5) | debconf-2.0
Package: mawk
Provides: awk
dpkg-query: no path found matching pattern /usr/bin/awk
mawk: /usr/bin/mawk
  tmux
  xterm
Reverse Depends:
libutempter0
```

Birinchi qator: `openssl (>= 1.1.1)` majburiy, ikkinchi guruh esa `debconf (>= 0.5)` yoki `debconf-2.0`. `debconf-2.0` real paket emas: bu **virtual paket**, ya'ni bir nechta haqiqiy paket `Provides: debconf-2.0` deb e'lon qiladigan nom. `mawk` ham `Provides: awk` beradi: `awk` ni talab qilgan har qanday paket `mawk`, `gawk` yoki boshqa provayder bilan qanoatlanadi. Versiya sharti bilan (`awk (>= 1.0)`) virtual paket qanoatlantirilmaydi, chunki `Provides` versiya bermaydi.

`dpkg -S /usr/bin/awk` hech narsa topmadi, `/usr/bin/mawk` esa topildi: `/usr/bin/awk` paket ro'yxatida emas, uni alternatives tizimi symlink sifatida yaratgan. `apt-cache rdepends --installed libutempter0` teskari yo'nalishni beradi: bu mashinada o'rnatilgan `tmux` va `xterm` shu kutubxonaga bog'liq. Shuni ko'rmay turib kutubxonani o'chirsangiz, olib tashlash ro'yxatiga bog'liq paketlar ham tushadi.

## Misol: o'rnatish tartibi modeli

Apt dependency daraxtini aylanib chiqadi va dpkg'ga paketlarni shunday tartibda beradi: har paket o'z dependency'laridan keyin. Siklda (`a` `b` ga, `b` `a` ga bog'liq) dpkg ularni baribir birga sozlay oladi, shuning uchun zanjirda allaqachon turgan paket qanoatlangan hisoblanadi. Mashq shu mantiqni yozadi. Starter faqat har dependency'ning birinchi nomini oladi: o'rnatilganlarni ham, `|` muqobillarini ham, versiya shartini ham, virtual paketlarni ham bilmaydi va xato hisoboti yo'q. Natija bilan qoidalarni solishtiring:

```os run
type Pkg = { name: string; version: string; depends?: string; provides?: string[] };

// Soddalashtirilgan versiya solishtirish: faqat nuqta bilan ajratilgan sonlar ("2.1" va "10.0").
const vcmp = (a: string, b: string) => {
  const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return Math.sign((x[i] ?? 0) - (y[i] ?? 0));
  return 0;
};

// apt'ning o'rnatish tartibi: dependency'lar avval, paket o'zi oxirida.
// Hozir: har depends yozuvining faqat birinchi nomi olinadi, o'rnatilganlar, versiya sharti, "a | b" muqobillari,
// virtual (Provides) paketlar va xato hisobotini bilmaydi.
// TODO: bu qoidalarni qo'shing (vcmp tayyor).
function installPlan(db: Pkg[], installed: Record<string, string>, target: string): { order: string[]; error?: string } {
  const order: string[] = [];
  const visit = (name: string, depth: number) => {
    if (depth > 20 || order.includes(name)) return;           // xavfsizlik chegarasi
    const p = db.find((x) => x.name === name);
    if (!p) return;
    for (const d of (p.depends ?? "").split(",").filter(Boolean)) visit(d.trim().split(/[\s(|]/)[0], depth + 1);
    order.push(name);
  };
  visit(target, 0);
  return { order };
}

const db: Pkg[] = [
  { name: "libc6", version: "2.39" },
  { name: "libnet", version: "2.1", depends: "libc6 (>= 2.30)" },
  { name: "app", version: "1.0", depends: "libnet (>= 2.0)" },
];
console.log(installPlan(db, { libc6: "2.39" }, "app").order.join(" "));
```

```os test
const PK: Pkg[] = [
  { name: "libc6", version: "2.39" },
  { name: "libnet", version: "2.1", depends: "libc6 (>= 2.30)" },
  { name: "syslog-ng", version: "4.0", depends: "libc6", provides: ["system-log"] },
  { name: "rsyslog", version: "8.2", depends: "libc6", provides: ["system-log"] },
  { name: "app", version: "1.0", depends: "libnet (>= 2.0), system-log" },
  { name: "app2", version: "1.0", depends: "libnet (>= 3.0)" },
  { name: "ping-a", version: "1.0", depends: "ping-b" },
  { name: "ping-b", version: "1.0", depends: "ping-a" },
  { name: "tool", version: "1.0", depends: "missing-lib | libnet" },
  { name: "bundle", version: "1.0", depends: "app, tool" },
];
const J = (r: { order: string[] }) => r.order.join(",");
check("o'rnatilganlar o'tkazib yuboriladi, virtual paket birinchi provayder bilan: app -> libnet, syslog-ng, app", () =>
  J(installPlan(PK, { libc6: "2.39" }, "app")) === "libnet,syslog-ng,app");
check("virtual paket allaqachon o'rnatilgan provayder bilan qanoatlanadi (rsyslog): faqat app", () =>
  J(installPlan(PK, { libc6: "2.39", rsyslog: "8.2", libnet: "2.1" }, "app")) === "app");
check("versiya sharti bajarilmasa xato matni paket va guruhni ko'rsatadi", () => {
  const r = installPlan(PK, { libc6: "2.39" }, "app2");
  return r.order.length === 0 && r.error === "app2: libnet (>= 3.0) qanoatlantirib bo'lmaydi";
});
check("muqobil guruh: birinchi alternativa yo'q, ikkinchisi (libnet) olinadi", () =>
  J(installPlan(PK, { libc6: "2.39" }, "tool")) === "libnet,tool");
check("sikl to'xtaydi: ping-a -> ping-b -> (ping-a zanjirda)", () =>
  J(installPlan(PK, {}, "ping-a")) === "ping-b,ping-a");
check("bundle: ikki guruhda umumiy libnet bir marta, post-order saqlanadi", () =>
  J(installPlan(PK, { libc6: "2.39" }, "bundle")) === "libnet,syslog-ng,app,tool,bundle");
check("noma'lum paket va allaqachon o'rnatilgan target", () => {
  const a = installPlan(PK, {}, "nomalum");
  const b = installPlan(PK, { app: "1.0" }, "app");
  return a.order.length === 0 && a.error === "nomalum: paket topilmadi" && b.order.length === 0 && b.error === undefined;
});
```

Testlar yuqoridagi qoidalarni bittadan tekshiradi: virtual paket va o'rnatilgan provayder, versiya sharti xatosi, muqobil, sikl, umumiy dependency'ni ikki marta qo'shmaslik va chekka holatlar. Modelning chegarasi: u dpkg'ning `Pre-Depends`, `Conflicts`, `Breaks` va versiya `=` bilan virtual paket kabi murakkabliklarini hisobga olmaydi, shuningdek yechimni qaytarib olish (backtracking) yo'q: birinchi mos alternativa olinadi. Haqiqiy apt'ning resolver'i ancha murakkab.

## Qachon qo'llamaslik kerak

- **`dpkg -i` bilan dependency'siz o'rnatmang.** U yetishmayotgan paketlarni olib kelmaydi va tizimni yarim sozlangan holatda qoldirishi mumkin. Mahalliy `.deb` fayl uchun ham `apt install ./fayl.deb` qulayroq: apt dependency'larni o'zi hal qiladi.
- **Noma'lum uchinchi tomon repository'sini ko'r-ko'rona qo'shmang.** Repository qo'shish o'sha manbaga tizimingizdagi hamma paketni almashtirish huquqini berish demak. Faqat kerakli manbaga `Signed-By` bilan alohida kalit bog'lang.
- **Skriptda `apt` ning interaktiv chiqishiga tayanmang.** apt(8) uni interaktiv foydalanish uchun mo'ljallaydi va chiqish formati o'zgarishi mumkin. Skriptda `apt-get`, `apt-cache` va `dpkg-query -W -f` kabi barqaror shakllar ishlatiladi.
- **`pin` bilan hamma narsani qotirib qo'ymang.** Paketni eski versiyada ushlab qo'ysangiz, xavfsizlik tuzatishlari ham kelmaydi. Pin sababini va muddatini yozib qo'ying.
- **Qo'lda fayl o'chirish bilan paketni "o'chirmang".** dpkg bazasida paket hamon o'rnatilgan ko'rinadi, holat haqiqatga mos kelmay qoladi. `apt remove` yoki `apt purge` ishlating.

## Production'da

- **O'rnatishdan oldin ko'ring:** `apt-cache policy paket` qaysi versiya va qaysi repository'dan kelishini, `apt-cache depends paket` nimalar qo'shilishini ko'rsatadi. Production'da kutilmagan major yangilanish shu bilan oldindan ushlanadi.
- **O'chirishdan oldin:** `apt-cache rdepends --installed kutubxona` ishlatadi. Kutubxonaga bog'liq paketlar ro'yxati bo'sh bo'lmasa, o'chirish ularni ham olib ketadi.
- **Qaysi paket bu fayl?** `dpkg -S /yo'l` va `dpkg -L paket` incident paytida kerak: noma'lum binary qayerdan kelganini yoki paket nimani o'zgartirganini bilish. Egasi topilmasa (`no path found`), fayl paketdan tashqarida yaratilgan: alternatives, postinst yoki qo'lda qo'yilgan.
- **Versiyani aniq belgilang:** reproducible muhit uchun `apt install paket=3.4-1ubuntu0.3` shaklida aniq versiya yozing va versiya satrlarini `dpkg --compare-versions` bilan solishtiring, oddiy satr taqqoslash bilan emas (`1.10` va `1.9` holati).
- **Versiyani vaqtincha qotirish:** `apt-mark hold paket` paketni yangilanishdan saqlaydi, `apt-mark showhold` qotirilganlar ro'yxatini beradi (bu mashinada hozir bo'sh, chiqish kodi 0). Pin bilan farqi: hold dpkg tanlov holati, pin esa apt'ning priority qoidasi. Ikkalasini ham yozib qo'ying, aks holda keyingi odam yangilanish nega kelmayotganini topolmaydi.
- **Xavfsizlik tuzatishlari:** `noble-security` suite'ini o'chirmang. Manbalar faylini kod sifatida saqlang (konfiguratsiya boshqaruvi), shunda barcha mashinalarda bir xil repository va kalit bo'ladi.
- **Konteyner va CI:** `apt update` ro'yxatni yangilaydi, shuning uchun `update` va `install` bitta qatlam yoki bitta buyruqda bo'lsin, aks holda eskirgan ro'yxat keshlanib qoladi.

## Xulosa

- Paket bu `.deb` fayl: fayllar va metama'lumotlar. dpkg bitta paketni o'rnatadi va fayllar bazasini yuritadi, apt repository'lardan topadi, dependency'larni hal qiladi va dpkg'ni to'g'ri tartibda chaqiradi.
- `dpkg -s` holat, `dpkg -L` paket fayllari, `dpkg -S` fayl egasi, `apt-cache depends` va `rdepends` bog'liqlik yo'nalishlari. Egasi topilmagan fayl (`/usr/bin/awk`) alternatives yoki qo'lda yaratilgan bo'lishi mumkin.
- Repository suites (`noble`, `noble-updates`, `noble-security`) va components (`main`, `universe`) bilan beriladi, `Signed-By` kalit bilan ishonch o'rnatiladi.
- Versiya tartibi `[epoch:]upstream[-revision]`: `1.10 > 1.9`, `1.0~rc1 < 1.0`, epoch hamma narsadan ustun. candidate versiya eng yuqori priority, teng bo'lsa eng yuqori versiya; pin priority'ni qo'lda o'zgartiradi.
- Dependency: vergul VA, `|` YOKI, virtual paket `Provides` bilan faqat versiyasiz dependency'ni qanoatlantiradi. O'rnatish tartibi DFS post-order, zanjirdagi paket qanoatlangan hisoblanadi (sikl).
