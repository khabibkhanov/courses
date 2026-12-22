---
n: 51
slug: race
title: "Race condition va critical section"
summary: "Ikki oqim bitta ma'lumotni sinxronizatsiyasiz o'zgartirsa nima bo'ladi: counter++ ning load, add, store qadamlari, yo'qolgan yangilanish, check-then-act xatosi va C kompilyatori data race'ni qanday buzib ko'rsatishi. Laboratoriyada hamma interleaving'lar sanaladi, real C va Node.js worker'lar bilan natija o'lchanadi, ThreadSanitizer race'ni topadi. Critical section, mutual exclusion va uch yechim (mutex, atomic, ma'lumotni bo'lishmaslik) taqqoslanadi."
duration: 50
sources:
  - id: ostep
    note: "26-bob (Concurrency: An Introduction): race condition, critical section, mutual exclusion, counter misoli; 28-bob (Locks)"
  - id: perfbook
    note: "4-bob (Tools of the Trade) va 5-bob (Counting): oddiy hisoblagich nega noto'g'ri va nega lock'li hisoblagich sekin"
quiz:
  - q: "Ikki oqim bir vaqtda `counter++` bajaradi, ikkalasi ham 1 000 000 marta. Yakuniy qiymat 2 000 000 emas, 1 100 000 atrofida. Eng aniq sabab qaysi?"
    options:
      - "Yadro bir vaqtda kelgan ikki yozuvdan bittasini taqiqlab, uni jimgina tashlab yuboradi"
      - "`counter++` bo'linmas emas (load, add, store): bir xil eski qiymat o'qilib, yangilanish yo'qoladi"
      - "Oqimlar bir-birining stack'ini buzib, `counter` qiymatini tasodifiy ravishda qaytarib qo'yadi"
      - "Hisoblagich `long` turida bo'lgani uchun 32 bitdan oshganda to'lib, noldan boshlanadi"
    answer: 1
    explain: "x86-64'da `long` 64 bit, to'lish yo'q. Yadro yozuvlarni tashlamaydi: har store bajariladi, lekin ikkinchi oqim birinchining natijasini bilmasdan o'z eski-qiymat+1 ni ustiga yozadi. Stack har oqimda alohida va bu natijaga aloqasi yo'q."
  - q: "Xuddi shu dastur `gcc -O1` bilan yig'ilganda hisoblagich aynan 1 000 000 chiqdi. `taskset -c 0` bilan esa -O0 ham 2 000 000 berdi. Bu nimani bildiradi?"
    options:
      - "Dastur -O1 da to'g'ri bo'ldi, chunki kompilyator race'ni aniqlab, o'zi tuzatib beradi"
      - "`taskset` bitta CPU'ga bog'lab, `counter` atrofiga amalda mutex qo'yadi"
      - "Race yo'qolmagan: kompilyator optimizatsiyasi va bitta CPU xatoni shunchaki yashiradi"
      - "Bag kompilyatorning -O0 rejimida: unda `counter++` atayin uch buyruqqa bo'linadi"
    answer: 2
    explain: "Data race C standartida undefined behavior: kompilyator oqim yagona deb hisoblab optimallashtiradi. Bitta CPU'da oqim faqat taymer uzilishida almashadi va 3 ta buyruqli oynaga kamdan-kam tushadi. Natijaning 'to'g'ri' chiqishi dasturning to'g'riligini bildirmaydi."
  - q: "Node.js servisida `const cur = balance; await db.query(...); balance = cur - n;` kodi bor. Node bitta oqimda ishlaydi, lekin ikki parallel so'rovda balans noto'g'ri chiqdi. Nega?"
    options:
      - "`await` paytida boshqa so'rov o'sha eski `balance` ni o'qiydi: bitta oqimda ham race bo'ladi"
      - "Node.js ichida yashirin ikkinchi JavaScript oqimi bor va u `balance` ga parallel yozadi"
      - "Parallel so'rovlarda `await` kutgan promise ikki marta bajarilib, `n` ikki bor ayiriladi"
      - "V8 `balance` ni registrda keshlab qo'yadi va boshqa so'rov yozgan qiymatni ko'rmaydi"
    answer: 0
    explain: "Race uchun thread shart emas, kerak bo'lgani: o'qish va yozish orasida boshqa kod ishlay olishi. `await` aynan shunday nuqta. Yechim: o'qishni va yozishni bitta tranzaktsiyada (`UPDATE ... SET balance = balance - $1 WHERE balance >= $1`) yoki ketma-ket navbatda bajarish."
  - q: "Laboratoriyada `balance >= 80` tekshiruvi va `balance - 80` yozuvi alohida load va store bo'lgan ikki oqim 100 ni 20 ga tushirdi, lekin ikkalasi ham `true` qaytardi. Nima yetishmaydi?"
    options:
      - "Tekshiruv va yozuv bitta lock ostidagi critical section'da bo'lishi kerak"
      - "Faqat `store`ni atomik qilish kerak, shunda eskirgan tekshiruvning zarari qolmaydi"
      - "Oqimlarni bittaga tushirish kerak, chunki bitta balansni ikki oqim o'zgartira olmaydi"
      - "`balance`ni `volatile` qilish kerak, shunda har o'qish boshqa oqim yozuvini ko'radi"
    answer: 0
    explain: "Bu check-then-act: shartni tekshirish natijasi yozuv paytigacha eskirishi mumkin. Alohida atomik store yordam bermaydi, chunki muammo yozuvda emas, tekshiruv bilan yozuv orasidagi oraliqda. `volatile` C'da sinxronizatsiya emas."
  - q: "Hisoblagichni uch usul bilan tuzatish mumkin: mutex, `atomic_fetch_add`, har oqimga alohida hisoblagich va oxirida yig'ish. Qaysi biri yadrolar soni oshganda eng yaxshi masshtablanadi?"
    options:
      - "Mutex: yadrolar ko'paysa kutuvchilar uxlaydi, shu sabab tezlik yadro soniga qarab o'sadi"
      - "Atomic: u lock-free bo'lgani uchun yadrolar bitta o'zgaruvchiga xalaqitsiz yoza oladi"
      - "Uchchalasi bir xil: tezlik sinxronizatsiya usuliga emas, qo'shishlar soniga bog'liq"
      - "Har oqimga alohida hisoblagich: umumiy cache line'ga tegmaydi, oxirida yig'iladi"
    answer: 3
    explain: "Atomic ham bitta cache line'ni yadrolar o'rtasida ko'chirib turadi (52-dars), mutex esa qo'shimcha kutish qo'shadi. Ma'lumotni bo'lishmaslik sinxronizatsiyani yo'qotadi, shuning uchun u masshtablanadi (Perfbook, Counting bobi)."
  - q: "ThreadSanitizer `Write of size 8 ... Previous read of size 8 ...` ogohlantirishini berdi, lekin dasturning natijasi to'g'ri chiqdi. Nima qilish kerak?"
    options:
      - "Ogohlantirishni e'tiborsiz qoldirish: natija to'g'ri chiqdi, demak bu TSan'ning yolg'on signali"
      - "Race'ni sinxronizatsiya bilan tuzatish: bu undefined behavior, natija keyin o'zgarishi mumkin"
      - "Dasturni `taskset` bilan bitta yadroga bog'lash: parallel bo'lmasa race butunlay yo'qoladi"
      - "TSan'siz, -O2 bilan qayta yig'ish: ogohlantirish TSan qo'shgan instrumentatsiyadan chiqadi"
    answer: 1
    explain: "TSan natijaga emas, sinxronizatsiya yo'qligiga qaraydi (happens-before tahlili). 'Hozir to'g'ri chiqdi' hech narsani kafolatlamaydi: boshqa kompilyator, boshqa CPU yoki yuklama bilan natija o'zgaradi. `taskset` xatoni yashiradi, tuzatmaydi."
task:
  title: "Hamma natijalar ro'yxati"
  prompt: |
    `finals(mode, n)` funksiyasini yozing. U `n` ta oqim bitta umumiy `x` hisoblagichini 1 ga oshirganda **mumkin bo'lgan barcha yakuniy qiymatlar** ro'yxatini (o'sish tartibida, takrorlarsiz) qaytaradi. `mode` hisoblagich qanday oshirilishini aniqlaydi:

    - `"plain"`: `load`, keyin `store(v + 1)` (himoyasiz);
    - `"atomic"`: bitta `add` amali;
    - `"locked"`: `lock("m")`, `load`, `store(v + 1)`, `unlock("m")`.

    Hamma interleaving'lar uchun `os.threads.explore` ishlating va `outcomes` ichidan `final.x` qiymatlarini yig'ing. Starterda faqat `plain` ishlaydi, qolgan ikki rejim bo'sh ro'yxat qaytaradi. Testlar sizning funksiyangizni 2 va 3 oqim uchun tekshiradi.
  lang: ts
  starter: |
    function worker(mode: string) {
      return function* (t: any) {
        if (mode === "plain") {
          const v = yield t.load("x");
          yield t.store("x", v + 1);
        }
        // TODO: "atomic" va "locked" rejimlari
      };
    }

    function finals(mode: string, n: number): number[] {
      const spec = { shared: { x: 0 }, threads: Array.from({ length: n }, () => worker(mode)) };
      const r = os.threads.explore(spec);
      // TODO: har outcome'dan final.x ni yig'ing, takrorlarni olib tashlang, o'sish tartibida qaytaring
      return [];
    }

    console.log("plain, 2 oqim:", finals("plain", 2));
  solution: |
    function worker(mode: string) {
      return function* (t: any) {
        if (mode === "plain") {
          const v = yield t.load("x");
          yield t.store("x", v + 1);
        } else if (mode === "atomic") {
          yield t.add("x", 1);
        } else {
          yield t.lock("m");
          const v = yield t.load("x");
          yield t.store("x", v + 1);
          yield t.unlock("m");
        }
      };
    }

    function finals(mode: string, n: number): number[] {
      const spec = { shared: { x: 0 }, threads: Array.from({ length: n }, () => worker(mode)) };
      const r = os.threads.explore(spec);
      const set = new Set<number>(r.outcomes.map((o: any) => o.final.x));
      return [...set].sort((a, b) => a - b);
    }

    console.log("plain, 2 oqim:", finals("plain", 2));
  solutionNotes: |
    - `explore` har outcome uchun `final` (umumiy xotira oxirgi holati) beradi. Natijalar to'plami (`Set`) takrorlarni olib tashlaydi, `sort` raqamli tartibni beradi (`sort()` argumentsiz satr bo'yicha tartiblaydi).
    - `plain` rejimda `n` oqim uchun `1..n` oralig'idagi hamma qiymat mumkin: eng yomon holatda hamma oqim `0` ni o'qib, `1` ni yozadi.
    - `atomic` rejimda faqat `n` chiqadi: `add` o'qish va yozishni bitta bo'linmas qadamga birlashtiradi.
    - `locked` rejimda ham faqat `n`: lock ostida load va store orasiga boshqa oqim kira olmaydi. Lock'ni ushlab turgan oqim ishlayotganda boshqalar `lock` qadamida bloklanadi.
  checklist:
    - "`plain` rejimida 2 oqim uchun `[1, 2]` chiqadi"
    - "`atomic` rejimi bitta `add` qadamidan foydalanadi"
    - "`locked` rejimi `lock` va `unlock` bilan load/store'ni o'raydi"
    - "Qiymatlar takrorlarsiz va raqamli o'sish tartibida qaytariladi"
---

## Muammo

Telemetriya qabul qiluvchi servisingiz har kelgan GPS paketini hisoblaydi: `received++`. Bitta jarayon, to'rtta worker oqimi. Kecha servis aniq 12 million paket qabul qilgan, lekin metrika 9.4 million deydi. Yo'qotilgan paket yo'q: log'da hammasi bor. Qayta ishga tushirilganda natija boshqacha chiqadi, bitta yadroli test mashinasida esa muammo umuman ko'rinmaydi. Boshqa kuni Node.js servisida balansdan pul yechish ikki parallel so'rovda bir xil eski qoldiqni o'qib, ikkinchi so'rov birinchining natijasini ustiga yozib yuboradi, va bu kodda bitta ham thread yo'q.

Bu ikkalasi ham bitta kasallikning belgilari: **race condition**. Natija operatsiyalarning bajarilish tartibiga bog'liq, tartib esa har safar boshqacha. Bu dars race'ning aniq mexanizmini ochadi: nega `counter++` bo'linmas emas, qanday qilib hamma tartiblarni sanash mumkin, nega xato ba'zan umuman ko'rinmaydi va uni qanday uch yo'l bilan tuzatadilar. Keyingi darslar (52-56) shu tuzatish vositalarining ichini ochadi.

## Asosiy g'oya

### counter++ uch qadam

Yuqori darajali tilda `counter++` bitta amal ko'rinadi. Protsessor uchun u uch qadam: RAM'dan registrga o'qish (load), registrda bittaga oshirish (add), natijani xotiraga yozish (store). Real kompilyator chiqishi `-O0` da shunday ko'rinadi:

```bash
gcc -O0 -pthread race.c -o race0 && objdump -d race0 --no-show-raw-insn | awk '/<work>:/,/ret/'
```

```text
00000000000011a9 <work>:
    11a9:	endbr64
    11ad:	push   %rbp
    11ae:	mov    %rsp,%rbp
    11b1:	mov    %rdi,-0x18(%rbp)
    11b5:	movl   $0x0,-0x4(%rbp)
    11bc:	jmp    11d4 <work+0x2b>
    11be:	mov    0x2e53(%rip),%rax        # 4018 <counter>
    11c5:	add    $0x1,%rax
    11c9:	mov    %rax,0x2e48(%rip)        # 4018 <counter>
    11d0:	addl   $0x1,-0x4(%rbp)
    11d4:	cmpl   $0xf423f,-0x4(%rbp)
    11db:	jle    11be <work+0x15>
    11dd:	mov    $0x0,%eax
    11e2:	pop    %rbp
    11e3:	ret
```

`11be`, `11c5`, `11c9` manzillaridagi uchta buyruq aynan load, add, store (`counter` global o'zgaruvchi, `4018` uning manzili). Ikki oqim bu uch qadamni aralashtirib bajarishi mumkin: ikkalasi ham `counter = 5` ni o'qiydi, ikkalasi ham `6` ni yozadi. Ikkita oshirish bajarildi, natija esa bittaga oshgan. Bu **lost update** (yo'qolgan yangilanish).

### Race, data race va critical section

Bu atamalar aralashib ketadi, shuning uchun aniq ajratamiz:

- **Race condition** - dastur natijasi oqimlar bajarilish tartibiga bog'liq bo'lgan holat. Ma'no darajasidagi xato.
- **Data race** - ikki oqim bitta xotira joyiga sinxronizatsiyasiz murojaat qiladi va kamida bittasi yozadi. C11 va C++11 standartlarida bu undefined behavior: kompilyator oqim bitta deb hisoblab optimallashtirishga haqli.
- **Critical section** - umumiy ma'lumotga tegadigan va bir vaqtda faqat bitta oqim bajarishi kerak bo'lgan kod qismi. Shu talab **mutual exclusion** (o'zaro istisno) deyiladi.

Ikkalasi bir-biridan mustaqil: data race'siz ham race condition bo'lishi mumkin (har bir alohida amal atomik, lekin ularning ketma-ketligi noto'g'ri), va aksincha. Pastda `check-then-act` shu holatni ko'rsatadi.

### Uch yechim

Critical section'ni himoyalashning uchta yo'li bor:

1. **Mutex** (53-dars): kirishdan oldin lock olinadi, chiqishda qaytariladi. Boshqa oqim lock bo'shaguncha kutadi. Har qanday uzunlikdagi critical section uchun ishlaydi.
2. **Atomic operatsiya** (52-dars): protsessor o'zi read-modify-write'ni bo'linmas bajaradi (x86'da `lock add`). Faqat bitta mashina so'zi ustidagi oddiy amallar uchun.
3. **Ma'lumotni bo'lishmaslik**: har oqim o'z nusxasida ishlaydi, natijalar oxirida yig'iladi. Sinxronizatsiya yo'qoladi, shuning uchun eng tez masshtablanadi.

## Chuqurroq: hamma tartiblarni sanash

### Interleaving va state space

Ikki oqim har biri `n` ta qadam qilsa, qadamlarni aralashtirish usullari soni `C(2n, n)`: 3 qadamdan 20, 10 qadamdan 184 756. Faqat bir nechtasi xato beradi, shuning uchun testda "ishladi" degan natija hech narsa isbotlamaydi. Laboratoriyadagi `os.threads.explore` hamma tartibni sanab chiqadi va har xil natijani ko'rsatadi. Bu **model**: har `yield` bitta atomik qadam, haqiqiy protsessorning keshlari va qayta tartiblashi yo'q (bu 52-darsda). Lekin mantiqiy xatolarni topish uchun yetarli.

### Check-then-act

Ikkinchi klassik shakl: shartni tekshir, keyin harakat qil. Hisobdan 80 yechish: `if (balance >= 80) balance -= 80`. Har bir qadam alohida to'g'ri, lekin tekshiruv natijasi yozuv paytiga eskirishi mumkin. Fayl tizimidagi `if (!exists(path)) create(path)` (TOCTOU) ham shu naqsh: tekshirishdan keyin boshqa jarayon faylni yaratib ulguradi.

### Kompilyator va undefined behavior

Race faqat protsessor tartibi bilan emas, kompilyator bilan ham bog'liq. Kompilyator oqim bitta deb hisoblaydi: tsiklda `counter++` ni ko'rsa, o'zgaruvchini registrda saqlab, tsikl oxirida bir marta yozishi mumkin. Pastdagi real o'lchashda aynan shu `-O1` da yuz beradi.

## Misol: race'ni ushlash va tuzatish

### Haqiqiy C: hisoblagich

Ikkita oqim, har biri 1 000 000 marta `counter++`. `-O0` da har iteratsiya xotiraga tegadi:

```bash
gcc -O0 -pthread race.c -o race0
for i in 1 2 3; do ./race0; done
```

```text
counter = 1103090 (kutilgan 2000000)
counter = 1043545 (kutilgan 2000000)
counter = 1020274 (kutilgan 2000000)
```

Ikki million o'rniga bir millionning ustida: yo'qotilgan yangilanishlar deyarli yarmini oladi, va har safar natija boshqacha. Bu muhit 4 yadroli VM, shuning uchun oqimlar chindan parallel ishlaydi. Bitta yadroga bog'lasak:

```bash
for i in 1 2 3; do taskset -c 0 ./race0; done
```

```text
counter = 2000000 (kutilgan 2000000)
counter = 2000000 (kutilgan 2000000)
counter = 2000000 (kutilgan 2000000)
```

Xato yo'qolgandek ko'rinadi. Aslida bitta yadroda oqimlar faqat taymer uzilishida almashadi va uch buyruqli oynaga kamdan-kam tushadi. Dastur to'g'ri bo'lib qolgani yo'q, xatoni ko'rish ehtimoli tushdi. Shuning uchun bitta yadroli test mashinasi race'ni topmaydi, production'ning 32 yadrosi topadi.

`-O1` bilan yig'sak, boshqa hodisa:

```bash
gcc -O1 -pthread race.c -o race && ./race
```

```text
counter = 1000000 (kutilgan 2000000)
```

Aynan 1 000 000, har safar. Kompilyator `counter`ni registrda yig'ib, oxirida bir marta xotiraga yozgan, ikkala oqim ham o'z 1 000 000 ini yozgan va oxirgisi ustiga yozib yuborgan. Bu yaxlit tasodif emas, ammo undefined behavior natijasi: boshqa kompilyator versiyasi boshqa natija beradi.

### ThreadSanitizer

`-fsanitize=thread` kodni shunday instrumentatsiya qiladiki, har xotira murojaati va har sinxronizatsiya hodisasi kuzatiladi. Natija to'g'ri chiqqan taqdirda ham u sinxronizatsiyasiz juft murojaatni topadi:

```bash
gcc -O1 -fsanitize=thread -g race.c -o race_tsan && ./race_tsan 2>&1 | head -9
```

```text
==================
WARNING: ThreadSanitizer: data race (pid=12832)
  Write of size 8 at 0x55bed2c0d018 by thread T1:
    #0 work /tmp/l51/race.c:5 (race_tsan+0x128d) (BuildId: b90c8c925952e937bc82a4149f7b30f22f8cca78)

  Previous read of size 8 at 0x55bed2c0d018 by thread T2:
    #0 work /tmp/l51/race.c:5 (race_tsan+0x1263) (BuildId: b90c8c925952e937bc82a4149f7b30f22f8cca78)

  Location is global 'counter' of size 8 at 0x55bed2c0d018 (race_tsan+0x4018)
```

Hisobot qaysi satr (`race.c:5`), qaysi oqimlar va qaysi manzil ekanini aytadi. TSan sekin (odatda bir necha barobar) va xotirani ko'p oladi, shuning uchun uni CI'da testlar bilan ishlating, production'da emas.

### Tuzatish: mutex va atomic

```bash
gcc -O1 -pthread fixed.c -o fixed && ./fixed
objdump -d fixed --no-show-raw-insn | grep -E "lock addq|pthread_mutex_lock@plt>$"
```

```text
mutex = 2000000, atomic = 2000000
    1202:	call   10f0 <pthread_mutex_lock@plt>
    1217:	lock addq $0x1,0x2e48(%rip)        # 4068 <atom>
```

Ikkala usul ham 2 000 000 beradi. Mutex variant `pthread_mutex_lock` chaqiruviga, atomik variant esa bitta `lock addq` buyrug'iga aylangan: protsessor uni bo'linmas bajaradi va kutubxona chaqiruvi ham, kernel'ga murojaat ham kerak emas. (Mutex qismini 53-darsda ichidan ko'ramiz.)

### Laboratoriya: hamma interleaving

Ikki oqim, har biri `load` va `store(v + 1)`:

```os run
const spec = { shared: { x: 0 }, threads: [
  function* (t) { const v = yield t.load("x"); yield t.store("x", v + 1); },
  function* (t) { const v = yield t.load("x"); yield t.store("x", v + 1); },
]};
const r = os.threads.explore(spec);
console.log("runs:", r.runs);
r.print();
const bad = r.find((f) => f.x === 1)!;
console.log("yo'qolgan yangilanish tartibi:");
console.log(bad.trace.join("\n"));
```

```text
runs: 6
 natija  | qaytgan     | nechta yo'l
---------+-------------+-------------
 {"x":2} | [null,null] | 2
 {"x":1} | [null,null] | 4
yo'qolgan yangilanish tartibi:
T0: load("x") -> 0
T1: load("x") -> 0
T0: store("x", 1)
T1: store("x", 1)
```

Check-then-act: ikki oqim 100 so'mlik hisobdan 80 yechmoqchi.

```os run
const withdraw = function* (t: any) {
  const b = yield t.load("balance");
  if (b >= 80) { yield t.store("balance", b - 80); return true; }
  return false;
};
const racy = os.threads.explore({ shared: { balance: 100 }, threads: [withdraw, withdraw] });
racy.print();

const safe = function* (t: any) {
  yield t.lock("m");
  const b = yield t.load("balance");
  let ok = false;
  if (b >= 80) { yield t.store("balance", b - 80); ok = true; }
  yield t.unlock("m");
  return ok;
};
const fixed = os.threads.explore({ shared: { balance: 100 }, threads: [safe, safe] });
fixed.print();
```

```text
 natija         | qaytgan      | nechta yo'l
----------------+--------------+-------------
 {"balance":20} | [true,false] | 1
 {"balance":20} | [true,true]  | 4
 {"balance":20} | [false,true] | 1
 natija         | qaytgan      | nechta yo'l
----------------+--------------+-------------
 {"balance":20} | [true,false] | 1
 {"balance":20} | [false,true] | 1
```

Atomik `add` va lock bilan himoyalangan variant uch oqimda:

```os run
const plain = function* (t: any) { const v = yield t.load("x"); yield t.store("x", v + 1); };
const atomic = function* (t: any) { yield t.add("x", 1); };
const locked = function* (t: any) {
  yield t.lock("m"); const v = yield t.load("x"); yield t.store("x", v + 1); yield t.unlock("m");
};
for (const [name, f] of [["plain", plain], ["atomic", atomic], ["locked", locked]] as const) {
  const r = os.threads.explore({ shared: { x: 0 }, threads: [f, f, f] });
  const finals = [...new Set(r.outcomes.map((o) => o.final.x))].sort();
  console.log(name.padEnd(7), "yo'llar:", String(r.runs).padStart(4), " natijalar:", finals.join(", "));
}
```

```text
plain   yo'llar:   90  natijalar: 1, 2, 3
atomic  yo'llar:    6  natijalar: 3
locked  yo'llar:    6  natijalar: 3
```

### Node.js: ikki turdagi race

Node.js'da ikki holat bor. Birinchisi, bitta oqim ichida `await` o'qish va yozish orasiga boshqa kodni kiritadi:

```ts
let balance = 100;
async function withdraw(n: number) {
  const cur = balance;           // o'qish
  await sleep(1);                // I/O: boshqa so'rov shu yerda ishlaydi
  balance = cur - n;             // eski qiymat asosida yozish
}
await Promise.all([withdraw(30), withdraw(50)]);
```

```text
balance = 50 (kutilgan 20)
```

Ikkala so'rov ham `100` ni o'qidi, ikkinchi yozuv birinchisini ustiga yozdi (`100 - 50`). Bu yerda thread yo'q, lekin race bor. Yechim: tekshiruv va yozuvni bitta SQL buyrug'ida (`UPDATE accounts SET balance = balance - $1 WHERE balance >= $1`) bajarish yoki so'rovlarni bitta ro'yxatga qo'yib ketma-ket ishlatish.

Ikkinchisi, `worker_threads` va `SharedArrayBuffer`: haqiqiy parallel oqimlar bitta xotirani bo'lishadi. Ikki worker, har biri 1 000 000 marta `v[0]++` (oddiy) va `Atomics.add(v, 1, 1)`:

```text
oddiy ++ : 1761779   Atomics.add: 2000000   kutilgan: 2000000
oddiy ++ : 1733821   Atomics.add: 2000000   kutilgan: 2000000
oddiy ++ : 1649412   Atomics.add: 2000000   kutilgan: 2000000
```

Oddiy `++` yangilanishlarni yo'qotadi, `Atomics.add` esa yo'qotmaydi. Bu natijalar Node.js 22 da, shu 4 yadroli mashinada olingan.

### Mashq: hamma natijalar ro'yxati

`finals(mode, n)` funksiyasini to'ldiring: `n` oqim hisoblagichni oshirganda barcha mumkin bo'lgan yakuniy qiymatlar.

```os run
function worker(mode: string) {
  return function* (t: any) {
    if (mode === "plain") {
      const v = yield t.load("x");
      yield t.store("x", v + 1);
    }
    // TODO: "atomic" va "locked" rejimlari
  };
}

function finals(mode: string, n: number): number[] {
  const spec = { shared: { x: 0 }, threads: Array.from({ length: n }, () => worker(mode)) };
  const r = os.threads.explore(spec);
  // TODO: har outcome'dan final.x ni yig'ing, takrorlarni olib tashlang, o'sish tartibida qaytaring
  return [];
}

console.log("plain, 2 oqim:", finals("plain", 2));
```

```os test
check("plain, 2 oqim: [1, 2]", () => JSON.stringify(finals("plain", 2)) === "[1,2]");
check("plain, 3 oqim: [1, 2, 3]", () => JSON.stringify(finals("plain", 3)) === "[1,2,3]");
check("atomic, 3 oqim faqat [3]", () => JSON.stringify(finals("atomic", 3)) === "[3]");
check("locked, 2 oqim faqat [2]", () => JSON.stringify(finals("locked", 2)) === "[2]");
check("locked, 3 oqim faqat [3]", () => JSON.stringify(finals("locked", 3)) === "[3]");
```

## Qachon qo'llamaslik kerak

Hamma narsani lock bilan o'rash yechim emas. Lock'ni ortiqcha qo'ysangiz, parallellik yo'qoladi: to'rt oqim bitta lock atrofida navbatga turadi va bitta oqimdan sekinroq ishlaydi. Atomic'ni hamma joyda ishlatsangiz ham xavfli: bitta atomik hisoblagich to'g'ri, lekin "ikkita hisoblagich bir-biriga mos bo'lishi kerak" degan invariant ikki alohida atomik amal bilan saqlanmaydi (invariant bir vaqtda ikki joyga tegsa, uni umumiy lock yoki bitta tranzaktsiya himoya qiladi).

Uchta keng tarqalgan noto'g'ri qaror:

- **`volatile` bilan tuzatish.** C va C++'da `volatile` kompilyatorga o'zgaruvchini har safar RAM'dan o'qishni aytadi, lekin atomiklikni ham, tartibni ham bermaydi. `volatile long counter; counter++` hamon load, add, store. Java'dagi `volatile` boshqa ma'noga ega, ularni aralashtirmang.
- **"Faqat bir yadroda ishlatamiz."** `cpu.max` kvotasi oqimlarni parallel ishlashdan to'xtatmaydi (u faqat jami CPU vaqtini cheklaydi, oqimlar bir necha yadroda bir vaqtda ishlashi mumkin). Faqat `taskset` yoki cpuset oqimlarni bitta yadroga bog'laydi, bunda ham scheduler ularni istalgan buyruqda almashtirishi mumkin. Race kamayadi, yo'qolmaydi.
- **Sleep qo'shib tuzatish.** `sleep(1)` race oynasini surib qo'yadi. Yuklama oshganda oyna yana ochiladi.

Eng yaxshi yechim ko'pincha sinxronizatsiyasiz: o'zgarmas ma'lumot, har oqimga alohida holat (har worker o'z hisoblagichi, metrika agent'i yig'adi), yoki serverda tranzaktsiya (PostgreSQL'da `UPDATE ... SET x = x + 1` qatorni qulflaydi). Umumiy o'zgaruvchan holat qanchalik kam bo'lsa, shuncha kam race.

## Production'da

- Race'ni topish: C, C++, Go va Rust'da sinov yig'ilishini `-fsanitize=thread` (Go'da `go test -race`) bilan CI'da ishlating. Natija to'g'ri chiqqan testlar ham sinxronizatsiyasiz murojaatni ko'rsatadi.
- Production'da race belgisi: metrikaning mantiqsiz tushishi, har ishga tushirishda boshqa natija, "faqat yuklama ostida" xato, yadro soni ko'p mashinada ko'proq xato. Bitta yadroli test buni yashiradi.
- Node.js'da `await`dan oldin o'qilgan va keyin yozilgan har o'zgaruvchiga shubha bilan qarang. Holat bazada bo'lsa, tekshiruvni `WHERE` ichiga ko'chiring yoki `SELECT ... FOR UPDATE` ishlating.
- Hisoblagich kerak bo'lsa, avval savol bering: aniq qiymat kerakmi yoki yaqin qiymat? Yaqin qiymat uchun har oqimga alohida hisoblagich va davriy yig'ish eng arzon.
- Race'ni takrorlashda `stress-ng` yoki ko'p yadroli yuklama ishlating, va dasturni `taskset -c 0` bilan ishga tushirib "tuzaldi" deb xulosa qilmang.

## Xulosa

- `counter++` bitta amal emas: load, add, store. Ikki oqim ularni aralashtirsa, yangilanish yo'qoladi (lost update).
- Race condition natija tartibga bog'liqligi, data race esa sinxronizatsiyasiz bir vaqtdagi murojaat va undefined behavior. Thread bo'lmasa ham (`await` orasida) race bo'lishi mumkin.
- Natija bir marta to'g'ri chiqqani isbot emas: bitta yadro, kompilyator optimizatsiyasi va tasodif xatoni yashiradi. TSan va hamma interleaving'ni sanash tizimli yo'l.
- Uch yechim: mutex (istalgan critical section), atomic (bitta so'z ustidagi oddiy amal), ma'lumotni bo'lishmaslik (eng yaxshi masshtablanadi).
- Check-then-act'da tekshiruv va harakat bitta critical section ichida bo'lishi kerak; alohida atomik yozuv yetmaydi.
- Keyingi darsda atomic operatsiya protsessor ichida qanday ishlashi va nega xotira tartibi (memory ordering) muammo ekanligi ko'riladi.
