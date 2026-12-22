---
n: 82
slug: pgx-tranzaksiya
title: "pgx: tranzaksiya, migratsiya va PostgreSQL imkoniyatlari"
summary: "Tranzaksiya yordamchisi withTx (rollback, asl xatoni saqlash, panic), ErrTxDone va Tx nozikliklari, izolyatsiya va 40001 da qayta urinish, pgx/pgxpool, COPY, batch va LISTEN/NOTIFY, migratsiyalarni xavfsiz qo'llash."
duration: 55
sources:
  - id: pgx
    note: "pgx v5: pgxpool.Config (MaxConns, MaxConnLifetime, MaxConnIdleTime, HealthCheckPeriod), BeginTxFunc, CollectRows, CopyFrom, Batch/SendBatch, WaitForNotification, ErrNoRows, QueryExecMode va PgBouncer; pgconn.PgError.SQLState"
  - id: pkg-database-sql
    note: "BeginTx va TxOptions, Tx.Commit/Rollback, ErrTxDone, Conn (bitta sessiya), Stmt"
  - id: 100go
    note: "#78 \"Common SQL mistakes\" (tranzaksiya va xatolar konteksti)"
quiz:
  - q: "Tranzaksiya yordamchisida `fn` xato qaytardi, so'ng `tx.Rollback()` ham xato berdi. Qaysi xatoni qaytarish to'g'ri?"
    options:
      - "Rollback xatosini: u keyin yuz bergani uchun asl xato o'rnini bosadi"
      - "Hech qaysini: rollback ham yiqilsa, log yozib, nil qaytarish kerak"
      - "Ikkalasini ham `errors.Join(err, rbErr)` bilan, asl sabab saqlanadi"
      - "`tx.Commit()` chaqirib, faqat undan qaytgan yakuniy xatoni uzatish"
    answer: 2
    explain: "Asl xato (masalan 'omborda yetarli emas') chaqiruvchiga kerak, rollback xatosi esa qo'shimcha ma'lumot. errors.Join ikkalasini saqlaydi; lokal sinovda errors.Is(err, errStock) true bo'ldi."
  - q: "pgxpool da `MaxConns` ni ko'rsatmadingiz. Hujjatga ko'ra default nima?"
    options:
      - "max(4, runtime.NumCPU())"
      - "Cheklanmagan (0 qiymati)"
      - "min(100, 4 * runtime.NumCPU())"
      - "100 (Postgres default'i)"
    answer: 0
    explain: "pgx v5 pgxpool.Config hujjati: MaxConns default max(4, runtime.NumCPU()); MaxConnLifetime 1 soat, MaxConnIdleTime 30 daqiqa. Pool kattaligini Postgres'ning max_connections ga va jami instance soniga qarab belgilang."
  - q: "`tx.Commit()` xato qaytardi (`serialization failure`). Keyin `defer` ichidagi `tx.Rollback()` chaqirildi. Nima bo'ladi va yordamchida nima qilish kerak?"
    options:
      - "Rollback commit'ni yana urinib ko'radi; yordamchi uning natijasini asosiy deb qaytaradi"
      - "Rollback panic beradi; yordamchida uni `recover` bilan ushlab, commit xatosini qaytarish kerak"
      - "Rollback hech narsa qilmay nil qaytaradi; yordamchida buning uchun alohida kod shart emas"
      - "Rollback `sql.ErrTxDone` qaytaradi; uni `errors.Is` bilan ajratib, asl xatoga qo'shmaslik kerak"
    answer: 3
    explain: "Darsdagi dasturda commit xatosidan keyin Rollback driverga yetmadi va ErrTxDone berdi. Filtrlamasangiz errors.Join log va xabarga ortiqcha 'transaction has already been committed or rolled back' qatorini qo'shadi, asl sabab esa saqlanadi."
  - q: "Serializable izolyatsiyada tranzaksiya `40001` (serialization_failure) bilan tugadi. To'g'ri javob qaysi?"
    options:
      - "Xato bergan `UPDATE` ni o'sha tranzaksiyada kutib qayta yuborish"
      - "Butun tranzaksiyani BEGIN dan boshlab cheklangan urinish bilan qayta bajarish"
      - "Oldin o'qilgan qiymatlarni saqlab, yozishlarni yangi tranzaksiyada takrorlash"
      - "Izolyatsiyani ReadUncommitted ga tushirib, konflikt tekshiruvini o'chirish"
    answer: 1
    explain: "Konflikt serializable'da normal holat: tranzaksiya o'qigan ma'lumot eskirgan bo'lishi mumkin, shuning uchun hamma o'qish va yozish qayta bajariladi. Cheksiz urinish bazani yuklaydi; tashqi ta'sir qayta urinishda ikki marta bajariladi. Darsdagi dasturda 2 ta 40001 dan keyin uchinchi urinish o'tdi, 5 tadan keyin esa 3 urinishda 40001 saqlangan xato qaytdi."
  - q: "Dars migratsiya dasturida buzuq 4-migratsiya (`alter table vehicles xato`) bajarilmadi. Nima kafolatlandi va nega?"
    options:
      - "4-versiya `schema_migrations` ga yozildi, keyingi ishga tushirish uni o'tkazadi"
      - "SQL va versiya yozuvi bitta tranzaksiyada bo'lgani uchun 4-versiya yozilmadi"
      - "Barcha migratsiyalar bitta tranzaksiyada, shuning uchun 1-3 ham bekor bo'ldi"
      - "Versiya yozuvi alohida tranzaksiyada saqlandi, jadval o'zgarishi bekor bo'ldi"
    answer: 1
    explain: "Dasturda har migratsiya o'z tranzaksiyasida: xato bo'lsa rollback va versiya yozuvi yo'q, 1-3 saqlanadi. Muhim: bu mexanizm ma'lumotlar bazasi DDL'ni tranzaksiyaga qo'shishiga bog'liq; bu dars hujjatdan emas, mashhur Postgres xususiyatiga tayanadi (tekshirilmagan), ba'zi buyruqlar tranzaksiyada ishlamaydi."
  - q: "`LISTEN vehicle_events` ni nega `pool.Query` bilan emas, `pool.Acquire` bilan olingan bitta ulanishda bajarish va o'sha ulanishda `WaitForNotification` chaqirish kerak?"
    options:
      - "Chunki LISTEN tranzaksiya talab qiladi, pool.Query esa tranzaksiya ocha olmaydi"
      - "Chunki pgxpool `LISTEN` buyrug'ini pool.Query orqali yuborishni xato bilan rad etadi"
      - "Chunki obuna sessiyaga bog'liq: xabarlar faqat LISTEN bajargan ulanishga keladi"
      - "Chunki bildirishnomalar COPY protokoli bilan keladi va u alohida ulanish talab qiladi"
    answer: 2
    explain: "LISTEN holati ulanishda saqlanadi (Postgres sessiya semantikasi); pgx hujjati Conn.WaitForNotification ni beradi. Shuning uchun uzoq yashovchi obunachiga havzadan alohida ulanish ajratiladi va u havzaning chegarasidan bitta ulanishni oladi. Bu bayonning Postgres tomoni bu darsda hujjat bilan tekshirilmadi."
task:
  title: "withTx: rollback, asl xato va panic"
  prompt: |
    `withTx` fn muvaffaqiyatli bo'lsa commit qiladi, lekin fn xato qaytarsa yoki panic qilsa tranzaksiyani yopmaydi. `MaxOpenConns=1` bo'lgani uchun keyingi chaqiruv bo'sh ulanish kutadi va `context deadline exceeded` bilan to'xtaydi; starter oxirida `band ulanishlar: 1` va jurnal `[BEGIN]` chiqaradi.

    Yordamchini to'g'rilang:
    - fn xato qaytarsa `Rollback` chaqiring; rollback xatosi (u `sql.ErrTxDone` bo'lmasa) asl xatoga `errors.Join` bilan qo'shilsin, `errors.Is(err, errStock)` true qolsin;
    - fn panic qilsa `Rollback` qiling va panic'ni qayta tashlang (yutmang);
    - kutilgan natija: 1-chaqiruvda asl xato, 2-chaqiruv `<nil>`, 3-chaqiruvda panic qayta tashlangani, oxirida `band ulanishlar: 0`.
  lang: go
  starter: |
    package main

    import (
        "context"
        "database/sql"
        "database/sql/driver"
        "errors"
        "fmt"
        "time"
    )

    // Soxta driver: tranzaksiya amallarini jurnalga yozadi.
    type logDriver struct{ journal *[]string }

    func (d logDriver) Open(string) (driver.Conn, error)             { return &logConn{d.journal}, nil }
    func (d logDriver) Connect(context.Context) (driver.Conn, error) { return &logConn{d.journal}, nil }
    func (d logDriver) Driver() driver.Driver                        { return d }

    type logConn struct{ j *[]string }

    func (c *logConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("yo'q") }
    func (c *logConn) Close() error                        { return nil }
    func (c *logConn) Begin() (driver.Tx, error) {
        *c.j = append(*c.j, "BEGIN")
        return &logTx{c.j}, nil
    }

    type logTx struct{ j *[]string }

    func (t *logTx) Commit() error   { *t.j = append(*t.j, "COMMIT"); return nil }
    func (t *logTx) Rollback() error { *t.j = append(*t.j, "ROLLBACK"); return nil }

    // withTx fn muvaffaqiyatli bo'lsa commit qiladi.
    // Muammo: fn xato qaytarsa yoki panic qilsa tranzaksiya yopilmaydi.
    func withTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {
        tx, err := db.BeginTx(ctx, nil)
        if err != nil {
            return err
        }
        if err := fn(tx); err != nil {
            return err
        }
        return tx.Commit()
    }

    func main() {
        var journal []string
        db := sql.OpenDB(logDriver{&journal})
        defer db.Close()
        db.SetMaxOpenConns(1)

        errStock := errors.New("omborda yetarli emas")
        err := withTx(context.Background(), db, func(*sql.Tx) error { return errStock })
        fmt.Println("1:", err, "| asl xato:", errors.Is(err, errStock))

        ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
        defer cancel()
        err = withTx(ctx, db, func(*sql.Tx) error { return nil })
        fmt.Println("2:", err)

        func() {
            defer func() { fmt.Println("3: panic qayta tashlandi:", recover()) }()
            ctx3, cancel3 := context.WithTimeout(context.Background(), 100*time.Millisecond)
            defer cancel3()
            withTx(ctx3, db, func(*sql.Tx) error { panic("kutilmagan holat") })
        }()

        fmt.Println("band ulanishlar:", db.Stats().InUse, "| jurnal:", journal)
    }
  solution: |
    package main

    import (
        "context"
        "database/sql"
        "database/sql/driver"
        "errors"
        "fmt"
        "time"
    )

    // Soxta driver: tranzaksiya amallarini jurnalga yozadi.
    type logDriver struct{ journal *[]string }

    func (d logDriver) Open(string) (driver.Conn, error)             { return &logConn{d.journal}, nil }
    func (d logDriver) Connect(context.Context) (driver.Conn, error) { return &logConn{d.journal}, nil }
    func (d logDriver) Driver() driver.Driver                        { return d }

    type logConn struct{ j *[]string }

    func (c *logConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("yo'q") }
    func (c *logConn) Close() error                        { return nil }
    func (c *logConn) Begin() (driver.Tx, error) {
        *c.j = append(*c.j, "BEGIN")
        return &logTx{c.j}, nil
    }

    type logTx struct{ j *[]string }

    func (t *logTx) Commit() error   { *t.j = append(*t.j, "COMMIT"); return nil }
    func (t *logTx) Rollback() error { *t.j = append(*t.j, "ROLLBACK"); return nil }

    // withTx fn xato qaytarsa yoki panic qilsa rollback, aks holda commit qiladi.
    // Rollback xatosi asl xatoga errors.Join bilan qo'shiladi (ErrTxDone hisobga olinmaydi).
    func withTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) (err error) {
        tx, err := db.BeginTx(ctx, nil)
        if err != nil {
            return err
        }
        defer func() {
            if p := recover(); p != nil {
                _ = tx.Rollback()
                panic(p)
            }
            if err != nil {
                if rbErr := tx.Rollback(); rbErr != nil && !errors.Is(rbErr, sql.ErrTxDone) {
                    err = errors.Join(err, rbErr)
                }
            }
        }()
        if err = fn(tx); err != nil {
            return err
        }
        return tx.Commit()
    }

    func main() {
        var journal []string
        db := sql.OpenDB(logDriver{&journal})
        defer db.Close()
        db.SetMaxOpenConns(1)

        errStock := errors.New("omborda yetarli emas")
        err := withTx(context.Background(), db, func(*sql.Tx) error { return errStock })
        fmt.Println("1:", err, "| asl xato:", errors.Is(err, errStock))

        ctx, cancel := context.WithTimeout(context.Background(), 100*time.Millisecond)
        defer cancel()
        err = withTx(ctx, db, func(*sql.Tx) error { return nil })
        fmt.Println("2:", err)

        func() {
            defer func() { fmt.Println("3: panic qayta tashlandi:", recover()) }()
            ctx3, cancel3 := context.WithTimeout(context.Background(), 100*time.Millisecond)
            defer cancel3()
            withTx(ctx3, db, func(*sql.Tx) error { panic("kutilmagan holat") })
        }()

        fmt.Println("band ulanishlar:", db.Stats().InUse, "| jurnal:", journal)
    }
  solutionNotes: |
    - fn xatosida tranzaksiya yopilmasa, ulanish havzaga qaytmaydi (81-darsdagi yopilmagan `Rows` bilan bir xil alomat): `InUse=1`, keyingi `BeginTx` kutadi.
    - `defer` ichida `recover` panic'ni ushlab, `Rollback` qiladi va `panic(p)` bilan qayta tashlaydi; panic yutilsa, chaqiruvchi xatoni bilmaydi.
    - `Commit` xatosidan keyin tranzaksiya tugagan hisoblanadi, shuning uchun defer'dagi `Rollback` `sql.ErrTxDone` qaytaradi; uni `errors.Is` bilan o'tkazib yuborish asl xatoni toza saqlaydi.
    - Lokal tekshiruv (Go 1.24.7, soxta driver): starter `2: context deadline exceeded` va `band ulanishlar: 1` berdi; yechim `[BEGIN ROLLBACK BEGIN COMMIT BEGIN ROLLBACK]` jurnali va `band ulanishlar: 0` berdi. Soxta driver ishlatildi, haqiqiy Postgres emas.
  checklist:
    - "fn xato qaytarsa Rollback chaqiriladi va asl xato `errors.Is` bilan topiladi"
    - "Panic'da Rollback bajariladi va panic qayta tashlanadi"
    - "`sql.ErrTxDone` rollback xatosi sifatida qo'shilmaydi"
    - "Oxirida `band ulanishlar: 0`"
    - "`go vet` ogohlantirishsiz o'tadi"
---

## Muammo

Tranzaksiya "BEGIN ... COMMIT" ga o'xshab oddiy ko'rinadi, lekin servisda uni xatosiz yozish qiyin. Xato yo'lida `Rollback` unutilsa, ulanish tranzaksiyada qotib qoladi va 81-darsdagi yopilmagan `Rows` kabi havzani bo'g'adi. `Commit` xato qaytarsa, keyingi `Rollback` ham xato beradi va asl sabab yo'qoladi. Serializable izolyatsiyada konflikt normal holat va uni qayta urinmasangiz, foydalanuvchi tasodifiy xato ko'radi. Migratsiya esa ikki instance bir vaqtda ishga tushganda sxemani buzishi mumkin.

Ikkinchi qavat: `database/sql` Postgres'ning ko'p imkoniyatini yashiradi. Ommaviy yozish (`COPY`), bir aylanishda ko'p so'rov (batch), `LISTEN/NOTIFY`, Postgres'ga xos turlar (massiv, jsonb) uchun pgx native API kerak bo'ladi. Telemetriya platformasi sekundiga minglab GPS nuqtasini yozadi: bitta-bitta `INSERT` o'rniga `COPY` yoki batch qaror shu yerda.

Bu darsda tranzaksiya yordamchisini yozamiz, uning chegara holatlarini tekshiramiz, izolyatsiya va qayta urinishni ko'ramiz, so'ng pgx/pgxpool, COPY/batch/LISTEN va migratsiyalarga o'tamiz. Havza, `Rows`, context va prepared statement'lar 81-darsda.

Sandbox'da Postgres yo'q: mexanizm `database/sql/driver` interfeysi bilan yozilgan soxta driver ustida ko'rsatiladi. pgx kodi esa hujjatdagi API'ga tayanadi va kompilyatsiya qilinmagan (modul yuklanmaydi); har bunday blok shunday belgilangan.

## Asosiy g'oya

### Tranzaksiya yordamchisi (withTx)

Qo'lda `Begin` / `Commit` / `Rollback` ko'p yo'l hosil qiladi va biri unutilsa ulanish tranzaksiyada qotib qoladi. Odat: bitta yordamchi funksiya. Quyidagisi `sql.DB` ustida yozilgan, jurnal yozuvchi soxta driver bilan sinalgan:

```go run
package main

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"fmt"
)

// Tx amallarini jurnalga yozadigan soxta driver.
type logDriver struct{ journal *[]string }

func (d logDriver) Open(string) (driver.Conn, error) { return &logConn{d.journal}, nil }
func (d logDriver) Connect(context.Context) (driver.Conn, error) {
	return &logConn{d.journal}, nil
}
func (d logDriver) Driver() driver.Driver { return d }

type logConn struct{ j *[]string }

func (c *logConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("qo'llanmaydi") }
func (c *logConn) Close() error                        { return nil }
func (c *logConn) Begin() (driver.Tx, error) {
	return c.BeginTx(context.Background(), driver.TxOptions{})
}
func (c *logConn) BeginTx(_ context.Context, o driver.TxOptions) (driver.Tx, error) {
	*c.j = append(*c.j, fmt.Sprintf("BEGIN (isolation=%d)", o.Isolation))
	return &logTx{c.j}, nil
}
func (c *logConn) ExecContext(_ context.Context, q string, _ []driver.NamedValue) (driver.Result, error) {
	*c.j = append(*c.j, "EXEC "+q)
	return driver.RowsAffected(1), nil
}

type logTx struct{ j *[]string }

func (t *logTx) Commit() error   { *t.j = append(*t.j, "COMMIT"); return nil }
func (t *logTx) Rollback() error { *t.j = append(*t.j, "ROLLBACK"); return nil }

// withTx: fn xato qaytarsa yoki panic qilsa rollback, aks holda commit.
func withTx(ctx context.Context, db *sql.DB, opts *sql.TxOptions, fn func(*sql.Tx) error) (err error) {
	tx, err := db.BeginTx(ctx, opts)
	if err != nil {
		return err
	}
	defer func() {
		if p := recover(); p != nil {
			_ = tx.Rollback()
			panic(p)
		}
		if err != nil {
			if rbErr := tx.Rollback(); rbErr != nil {
				err = errors.Join(err, rbErr)
			}
		}
	}()
	if err = fn(tx); err != nil {
		return err
	}
	return tx.Commit()
}

func main() {
	var journal []string
	db := sql.OpenDB(logDriver{&journal})
	defer db.Close()
	ctx := context.Background()

	show := func(title string, err error) {
		fmt.Printf("%s: xato=%v\n", title, err)
		for _, l := range journal {
			fmt.Println("   ", l)
		}
		journal = journal[:0]
	}

	err := withTx(ctx, db, nil, func(tx *sql.Tx) error {
		_, err := tx.ExecContext(ctx, "insert order")
		return err
	})
	show("muvaffaqiyatli", err)

	errStock := errors.New("omborda yetarli emas")
	err = withTx(ctx, db, &sql.TxOptions{Isolation: sql.LevelSerializable}, func(tx *sql.Tx) error {
		tx.ExecContext(ctx, "insert order")
		return errStock
	})
	show("xato bilan", err)
	fmt.Println("asl xato saqlangan:", errors.Is(err, errStock))
}
```

```text
muvaffaqiyatli: xato=<nil>
    BEGIN (isolation=0)
    EXEC insert order
    COMMIT
xato bilan: xato=omborda yetarli emas
    BEGIN (isolation=6)
    EXEC insert order
    ROLLBACK
asl xato saqlangan: true
```

Mexanika:

- `fn` xato qaytarsa yoki panic qilsa `Rollback`; aks holda `Commit`.
- Rollback xatosi bo'lsa `errors.Join` bilan asl xatoga biriktiriladi: `errors.Is(err, errStock)` hamon true (lokal chiqishda "asl xato saqlangan: true").
- Panic qayta tashlanadi (yutilmaydi).
- `sql.TxOptions{Isolation: sql.LevelSerializable}` driverga izolyatsiya darajasini uzatadi (soxta driver `isolation=6` yozdi).
- Tranzaksiya ichida **faqat `tx`** ishlatiladi, `db` emas: `db` boshqa ulanishdan ishlaydi va tranzaksiya doirasidan chiqib ketadi.


### Izolyatsiya darajasi va qayta urinish

`sql.TxOptions{Isolation: ...}` (yoki pgx'da `pgx.TxOptions{IsoLevel: ...}`) izolyatsiya darajasini `BEGIN` ga uzatadi. Daraja tanlash: kerakli kafolatni bering, ortig'ini emas. Postgres hujjati (bu darsning manbalarida emas, tekshirilmagan) repeatable read va serializable darajalarida ilova serialization xatolarida tranzaksiyani qayta urinishga tayyor bo'lishi kerakligini aytadi. Xato kodi `40001` (serialization_failure); `40P01` (deadlock_detected) ham shu sinfda (`40`, Transaction Rollback).

Qayta urinish qoidalari:

- **Butun tranzaksiyani** qayta bajaring (BEGIN dan boshlab, o'qishlar ham), faqat oxirgi so'rovni emas: konfliktli tranzaksiya o'qigan ma'lumot eskirgan bo'lishi mumkin.
- Urinishlar soni chegaralangan va orasida kichik, o'suvchi kutish bo'lsin; `ctx` bekor bo'lsa to'xtang.
- Tranzaksiya ichida tashqi ta'sir (email, HTTP) bo'lmasin: qayta urinish uni ikki marta bajaradi. Hodisa kerak bo'lsa, outbox jadvaliga yozing (84-dars).
- Kodni xato matni bo'yicha emas, SQLSTATE bo'yicha taniting. Pastdagi misolda `SQLState() string` metodi bor xato `errors.As` bilan topiladi; pgx'ning `*pgconn.PgError` tipida ham shunday metod bor (pgconn hujjatida ko'rindi, bu bloklarda kompilyatsiya qilinmagan).

## Chuqurroq: Tx nozikliklari, pgx, COPY/batch/LISTEN va migratsiyalar

### database/sql: Tx nozikliklari

Tranzaksiya havzadan bitta ulanishni oladi va `Commit` yoki `Rollback` gacha o'zida ushlab turadi. Bundan uchta amaliy oqibat kelib chiqadi.

**Birinchisi: tranzaksiya ichida `db` ishlatish.** `db.QueryContext` boshqa ulanishdan ketadi: u tranzaksiyaning hali commit qilinmagan o'zgarishlarini ko'rmaydi va tranzaksiya ushlab turgan qulflarni kutishi mumkin. Havza kichik bo'lsa, o'zingizni o'zingiz to'sasiz: `MaxOpenConns=1` da tranzaksiya ochiq turganda `db` orqali yuborilgan so'rov bo'sh ulanish kutadi. Muddatsiz context bilan bu cheksiz osilish, muddatli context bilan `context deadline exceeded`.

**Ikkinchisi: context hayoti.** `BeginTx` hujjati: berilgan context tranzaksiya commit yoki rollback qilinguncha ishlatiladi; context bekor qilinsa, `sql` paketi tranzaksiyani o'zi rollback qiladi va `Tx.Commit` xato qaytaradi. Demak `BeginTx` ga so'rov contextini bersangiz, mijoz uzilganda tranzaksiya o'zi tozalanadi (ko'pincha aynan shu kerak), lekin fon ishi uchun alohida context kerak.

**Uchinchisi: `ErrTxDone`.** `Commit` yoki `Rollback` dan keyin tranzaksiya ustidagi har amal `sql.ErrTxDone` bilan tugaydi va driverga yetib bormaydi. Shuning uchun `defer tx.Rollback()` (muvaffaqiyatli commit'dan keyin zararsiz chaqiruv) keng tarqalgan andoza. Quyidagi dastur (soxta driver, Go 1.24.7) to'rtala holatni ko'rsatadi:

```go
package main

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"fmt"
	"io"
	"time"
)

type drv struct {
	rollbacks, commits int
	failCommit         bool
}

func (d *drv) Connect(context.Context) (driver.Conn, error) { return &conn{d}, nil }
func (d *drv) Driver() driver.Driver                        { return d }
func (d *drv) Open(string) (driver.Conn, error)             { return &conn{d}, nil }

type conn struct{ d *drv }

func (conn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("yo'q") }
func (conn) Close() error                        { return nil }
func (c *conn) Begin() (driver.Tx, error)        { return &tx{c.d}, nil }
func (c *conn) QueryContext(context.Context, string, []driver.NamedValue) (driver.Rows, error) {
	return &rows{}, nil
}

type rows struct{ done bool }

func (*rows) Columns() []string { return []string{"n"} }
func (*rows) Close() error      { return nil }
func (r *rows) Next(dst []driver.Value) error {
	if r.done {
		return io.EOF
	}
	r.done = true
	dst[0] = int64(1)
	return nil
}

type tx struct{ d *drv }

func (t *tx) Commit() error {
	if t.d.failCommit {
		return errors.New("serialization failure")
	}
	t.d.commits++
	return nil
}
func (t *tx) Rollback() error { t.d.rollbacks++; return nil }

func main() {
	d := &drv{}
	db := sql.OpenDB(d)
	defer db.Close()

	// 1. Commit'dan keyin Rollback: ErrTxDone, driverga yetmaydi.
	tx1, _ := db.BeginTx(context.Background(), nil)
	fmt.Println("commit:", tx1.Commit())
	err := tx1.Rollback()
	fmt.Println("commit'dan keyin rollback:", err, "| ErrTxDone:", errors.Is(err, sql.ErrTxDone))
	fmt.Printf("driver: commits=%d rollbacks=%d\n", d.commits, d.rollbacks)

	// 2. Commit xato bersa ham tranzaksiya tugagan hisoblanadi.
	d.failCommit = true
	tx2, _ := db.BeginTx(context.Background(), nil)
	fmt.Println("commit xatosi:", tx2.Commit())
	fmt.Println("helper shunday qo'shsa:", errors.Join(errors.New("serialization failure"), tx2.Rollback()))
	d.failCommit = false

	// 3. BeginTx konteksti bekor bo'lsa sql paketi o'zi rollback qiladi.
	ctx, cancel := context.WithCancel(context.Background())
	tx3, _ := db.BeginTx(ctx, nil)
	cancel()
	time.Sleep(50 * time.Millisecond)
	fmt.Println("bekor qilingan kontekstda commit:", tx3.Commit())
	fmt.Printf("driver: commits=%d rollbacks=%d\n", d.commits, d.rollbacks)

	// 4. Tranzaksiya ichida db ishlatilsa, u boshqa ulanish kutadi (MaxOpenConns=1 da bo'sh ulanish yo'q).
	db.SetMaxOpenConns(1)
	tx4, _ := db.BeginTx(context.Background(), nil)
	short, cancel2 := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer cancel2()
	_, err = db.QueryContext(short, "select 1")
	fmt.Println("tx ochiq, db.QueryContext:", err)
	tx4.Rollback()
	rs, err := db.QueryContext(context.Background(), "select 1")
	fmt.Println("tx yopilgach:", err)
	rs.Close()
	fmt.Println("InUse:", db.Stats().InUse)
}
```

```text
commit: <nil>
commit'dan keyin rollback: sql: transaction has already been committed or rolled back | ErrTxDone: true
driver: commits=1 rollbacks=0
commit xatosi: serialization failure
helper shunday qo'shsa: serialization failure
sql: transaction has already been committed or rolled back
bekor qilingan kontekstda commit: sql: transaction has already been committed or rolled back
driver: commits=1 rollbacks=1
tx ochiq, db.QueryContext: context deadline exceeded
tx yopilgach: <nil>
InUse: 0
```

Chiqishdan:

- Muvaffaqiyatli `Commit` dan keyingi `Rollback` driverga yetmadi (`rollbacks=0`) va `ErrTxDone` berdi.
- `Commit` xato qaytarganda ham tranzaksiya tugagan hisoblanadi: keyingi `Rollback` yana `ErrTxDone` qaytardi. Bundan yuqoridagi `withTx` uchun nozik xulosa: `Commit` xatosidan keyin defer ichidagi `tx.Rollback()` `ErrTxDone` beradi va `errors.Join` uni asl xatoga qo'shadi, ya'ni log va xabarda ortiqcha satr paydo bo'ladi (chiqishning beshinchi va oltinchi qatori). Asl sabab (`serialization failure`) saqlanadi, shuning uchun `errors.Is` ishlayveradi, lekin toza variant: `if rbErr := tx.Rollback(); rbErr != nil && !errors.Is(rbErr, sql.ErrTxDone) { err = errors.Join(err, rbErr) }`.
- Bekor qilingan contextda `sql` paketi tranzaksiyani o'zi rollback qildi (`rollbacks=1`), keyingi `Commit` xato berdi. Bu dasturda `Commit` aynan `ErrTxDone` qaytardi; hujjat umuman "xato qaytaradi" deydi, aniq qiymat poyga holatiga bog'liq bo'lishi mumkin (tekshirilmagan), shuning uchun xatoni matn bo'yicha emas, faqat `err != nil` deb ishlang.
- Tranzaksiya ochiq turganda `db.QueryContext` ulanish topolmadi va 100 ms dan keyin tugadi; tranzaksiya yopilgach xuddi shu so'rov o'tdi.


### pgx va pgxpool

`database/sql` umumiy interfeys, pgx esa Postgres'ga xos tabiiy driver: Postgres turlari (massiv, jsonb, UUID), `COPY`, `LISTEN/NOTIFY` va batch'larni qo'llab-quvvatlaydi. pgx README'si uni past darajali, yuqori tezlikli interfeys deb ta'riflaydi va `database/sql` uchun adapter ham beradi. `pgxpool` pgx'ning o'z havzasi: 81-darsdagi `sql.DB` havzasi bilan tushuncha bir xil (ulanishlarni qayta ishlatish, chegara, kutish), sozlamalar nomi boshqa. Quyidagi kod pgx v5 hujjatiga tayanadi va sandbox'da **kompilyatsiya qilinmagan** (modul yuklanmaydi):

```go
// pgx v5 (kompilyatsiya qilinmagan)
cfg, err := pgxpool.ParseConfig(os.Getenv("DATABASE_URL"))
if err != nil {
	return err
}
cfg.MaxConns = 20
cfg.MaxConnLifetime = 30 * time.Minute
cfg.MaxConnIdleTime = 5 * time.Minute

pool, err := pgxpool.NewWithConfig(ctx, cfg)
if err != nil {
	return err
}
defer pool.Close()

type Vehicle struct {
	ID   int64  `db:"id"`
	Name string `db:"name"`
}

rows, err := pool.Query(ctx, "select id, name from vehicles where fleet_id = $1", fleetID)
if err != nil {
	return err
}
vs, err := pgx.CollectRows(rows, pgx.RowToStructByName[Vehicle]) // Close va Err ichida
if err != nil {
	return err
}

err = pgx.BeginTxFunc(ctx, pool, pgx.TxOptions{IsoLevel: pgx.Serializable}, func(tx pgx.Tx) error {
	_, err := tx.Exec(ctx, "update stock set qty = qty - $1 where sku = $2", n, sku)
	return err
})
```

Eslatmalar (pgx hujjati bo'yicha):

- `pgxpool.Config` da `MaxConns` default `max(4, runtime.NumCPU())`, `MaxConnLifetime` 1 soat, `MaxConnIdleTime` 30 daqiqa. Default'larga ishonmang, o'zingiz belgilang.
- `pgx.CollectRows` + `RowToStructByName` qatorlarni struct'ga yig'ib, `Rows` ni o'zi yopadi va `Err()` ni qaytaradi; qo'lda `Next/Scan` siklining ikkita odatiy xatosini yo'q qiladi. Bir qator uchun `CollectOneRow`.
- `pgx.BeginTxFunc` yordamchimizning analogi: funksiya xato bersa rollback, aks holda commit.
- Postgres xatolari `*pgconn.PgError` bo'lib keladi: `errors.As` bilan ochiladi, `Code` maydoni SQLSTATE: `23505` (unique_violation, takror kalit), `40001` (serialization_failure, tranzaksiyani qayta urinish kerak). `40001` da butun tranzaksiyani qayta bajarish to'g'ri, faqat oxirgi so'rovni emas.
- Statement keshlash va PgBouncer: transaction pooling rejimida prepared statement'lar muammo tug'dirishi mumkin; pgx hujjatidagi `QueryExecMode` sozlamasiga qarang.
- Yuqoridagi default'lar pkg.go.dev'dagi pgx v5 hujjatidan qayta tekshirildi (sahifa v5.13.0 ni ko'rsatdi). Qo'shimcha: `pgxpool.Config.HealthCheckPeriod` default 1 daqiqa (bo'sh ulanishlarni tekshirish oralig'i); `MinConns` kichik bo'lsa, `MaxConnLifetime` dan keyin havza vaqtincha bo'sh qolishi mumkin va ulanishlar health check paytida qayta yaratiladi.
- `pgx.ErrNoRows` v5.12.0 manbasida `sql.ErrNoRows` ni o'rovchi xato sifatida e'lon qilingan, shuning uchun `errors.Is(err, sql.ErrNoRows)` bilan ham ishlashini kutish mumkin (bu faqat hujjatdagi e'londan chiqarilgan xulosa, biz kompilyatsiya qilib tekshirmadik). Eng xavfsizi: bitta joyda `errors.Is(err, pgx.ErrNoRows)` ni domen xatosiga o'tkazing.
- Prepared statement keshi: hujjatga ko'ra standart rejim `QueryExecModeCacheStatement`, ya'ni statement tavsifi keshlanadi va sxema o'zgarsa (masalan `SELECT *` ustunlari) eski kesh xato berishi mumkin. PgBouncer bilan bu rejim hujjatda `max_prepared_statements` noldan katta bo'lgan zamonaviy PgBouncer uchun ko'rsatilgan; eski versiya yoki o'chirilgan sozlamada `ConnConfig.DefaultQueryExecMode` ni almashtirish kerak.
- SQLSTATE sinflari: `40` ("Transaction Rollback") sinfiga `40001` (serialization_failure) va `40P01` (deadlock_detected) kiradi, `23505` esa unique_violation (Postgres hujjati, xato kodlari ilovasi). Postgres hujjati repeatable read darajasi haqida: bu darajadan foydalanadigan ilova serialization xatolarida tranzaksiyani qayta urinishga tayyor bo'lishi kerak. Qayta urinish mantig'ida `40001` va `40P01` ni bir xil yo'lga qo'yish tabiiy, ammo ikkinchisi uchun ham hujjatdan to'g'ridan-to'g'ri talab olmadik: bu muallifning tavsiyasi.


### COPY, batch va LISTEN/NOTIFY

pgx README'si past darajali interfeys Postgres'ga xos imkoniyatlarni (`LISTEN/NOTIFY`, `COPY`) ochib beradi deb yozadi. Hujjatdagi imzolarga ko'ra (v5.13.0 sahifasi):

- **COPY**: `pool.CopyFrom(ctx, tableName pgx.Identifier, columnNames []string, rowSrc pgx.CopyFromSource) (int64, error)` Postgres copy protokoli bilan ommaviy yozadi va nusxalangan qatorlar sonini qaytaradi. Manba: `pgx.CopyFromRows([][]any)`, `CopyFromSlice` yoki `CopyFromFunc`. Hujjat: `CopyFrom` hamma qiymat binary formatda bo'lishini talab qiladi, deyarli hamma pgx turi buni qo'llaydi; enum turlari ro'yxatdan o'tkazilishi kerak.
- **Batch**: `pgx.Batch` bir nechta so'rovni bitta tarmoq aylanishida yuboradi (hujjat: keraksiz aylanishlarni oldini oladi). `b.Queue(sql, args...)`, `br := pool.SendBatch(ctx, b)`, natijalar `br.Exec()` / `br.Query()` bilan tartib bo'yicha o'qiladi va `br.Close()` shart: Close chaqirilmaguncha ulanish boshqa ishga yaramaydi. Batch'ni atomik qilish kerak bo'lsa, tranzaksiya ichida yuboring.
- **LISTEN/NOTIFY**: `LISTEN` sessiya holati, shuning uchun obunachi uchun havzadan bitta ulanish ajratiladi (`pool.Acquire`, `defer conn.Release()`), unda `conn.Exec(ctx, "listen vehicle_events")` va `conn.Conn().WaitForNotification(ctx)` chaqiriladi. Natija `*pgconn.Notification` (`Channel`, `Payload`, `PID` maydonlari). Bu ulanish havza chegarasidan bir joy oladi: `MaxConns` ni shunga ko'ra hisoblang.

```go
// pgx v5 (kompilyatsiya qilinmagan)
rows := [][]any{
	{int64(417), time.Now(), 41.3111, 69.2797},
	{int64(418), time.Now(), 41.3120, 69.2801},
}
n, err := pool.CopyFrom(ctx,
	pgx.Identifier{"gps_points"},
	[]string{"vehicle_id", "ts", "lat", "lon"},
	pgx.CopyFromRows(rows),
)
if err != nil {
	return err
}
log.Printf("COPY: %d qator", n)

b := &pgx.Batch{}
b.Queue("update vehicles set odometer = $1 where id = $2", odo, id)
b.Queue("insert into trips (vehicle_id) values ($1)", id)
br := pool.SendBatch(ctx, b)
if _, err := br.Exec(); err != nil { // 1-so'rov natijasi
	br.Close()
	return err
}
if _, err := br.Exec(); err != nil { // 2-so'rov natijasi
	br.Close()
	return err
}
if err := br.Close(); err != nil {
	return err
}

conn, err := pool.Acquire(ctx) // LISTEN uchun alohida ulanish
if err != nil {
	return err
}
defer conn.Release()
if _, err := conn.Exec(ctx, "listen vehicle_events"); err != nil {
	return err
}
for {
	n, err := conn.Conn().WaitForNotification(ctx)
	if err != nil {
		return err // ctx bekor bo'lganda ham shu yerga tushadi
	}
	handle(n.Channel, n.Payload)
}
```

`NOTIFY` bildirishnomalari "kamida bir marta" kafolati bermaydi (obunachi uzilgan bo'lsa yo'qoladi; bu Postgres xususiyati, bu darsda hujjat bilan tekshirilmagan), shuning uchun ishonchli yetkazish uchun outbox (84-dars) kerak; `LISTEN` esa kesh bekor qilish kabi "yo'qolsa ham tuzaladigan" signal uchun mos.

### Migratsiyalar

Sxema o'zgarishi kod o'zgarishi kabi versiyalanadi: tartiblangan migratsiya fayllari (`0001_create_vehicles.sql`, ...) va qaysilari qo'llanganini saqlaydigan jadval (`schema_migrations`). Qoidalar:

- **Qo'llangan versiyani migratsiya bilan birga yozing**: SQL va `insert into schema_migrations` bitta tranzaksiyada. Buzuq migratsiya versiya yozuvini qoldirmaydi va keyingi ishga tushirishda yana uriniladi.
- **Bir vaqtda faqat bitta migrator**: bir nechta instance birga ishga tushsa, Postgres advisory lock (`pg_advisory_lock`) bitta sessiyada olinadi. Lock sessiyaga bog'liq, shuning uchun `db.Conn` (81-dars) bilan bitta ulanish ushlab turiladi va oxirida `pg_advisory_unlock` bajariladi.
- **Orqaga mos o'zgarishlar**: eski va yangi kod birga ishlaydigan oraliq davr bo'ladi (rolling deploy). Ustunni o'chirish yoki qayta nomlashni ikki bosqichga bo'ling: avval qo'shing va yangi kodni chiqaring, keyin eskisini olib tashlang. Bu muallifning amaliy tavsiyasi, manbalardan emas.
- Ba'zi Postgres buyruqlari tranzaksiya ichida ishlamaydi (masalan, `CREATE INDEX CONCURRENTLY`); bunday migratsiyani alohida, tranzaksiyasiz qo'llang. Bu Postgres xususiyati, bu darsda hujjat bilan tekshirilmagan.

Quyidagi dastur shu qoidalarni soxta bazada ko'rsatadi: `schema_migrations` xotirada, tranzaksiya commit'da qo'llanadi. U advisory lock uchun `db.Conn` ni ishlatadi (lock so'rovlari soxta driverda faqat jurnalga yoziladi, haqiqiy qulf yo'q).

```go run
package main

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"fmt"
	"io"
	"sort"
	"strings"
)

// Soxta "baza": schema_migrations jadvali xotirada, tranzaksiya commit'da qo'llanadi.
type db0 struct {
	applied map[int64]bool
	journal []string
}

func (d *db0) Connect(context.Context) (driver.Conn, error) { return &mconn{d: d}, nil }
func (d *db0) Driver() driver.Driver                        { return d }
func (d *db0) Open(string) (driver.Conn, error)             { return &mconn{d: d}, nil }

type mconn struct {
	d       *db0
	pending []int64
}

func (c *mconn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("qo'llanmaydi") }
func (c *mconn) Close() error                        { return nil }
func (c *mconn) Begin() (driver.Tx, error)           { return &mtx{c}, nil }
func (c *mconn) ExecContext(_ context.Context, q string, args []driver.NamedValue) (driver.Result, error) {
	c.d.journal = append(c.d.journal, q)
	if strings.HasPrefix(q, "insert into schema_migrations") {
		c.pending = append(c.pending, args[0].Value.(int64))
	}
	if strings.Contains(q, "xato") {
		return nil, errors.New("sintaksis xatosi")
	}
	return driver.RowsAffected(1), nil
}
func (c *mconn) QueryContext(_ context.Context, q string, _ []driver.NamedValue) (driver.Rows, error) {
	var vs []int64
	for v := range c.d.applied {
		vs = append(vs, v)
	}
	sort.Slice(vs, func(i, j int) bool { return vs[i] < vs[j] })
	return &vrows{vs: vs}, nil
}

type mtx struct{ c *mconn }

func (t *mtx) Commit() error {
	for _, v := range t.c.pending {
		t.c.d.applied[v] = true
	}
	t.c.pending = nil
	return nil
}
func (t *mtx) Rollback() error { t.c.pending = nil; return nil }

type vrows struct {
	vs []int64
	i  int
}

func (*vrows) Columns() []string { return []string{"version"} }
func (*vrows) Close() error      { return nil }
func (r *vrows) Next(dst []driver.Value) error {
	if r.i >= len(r.vs) {
		return io.EOF
	}
	dst[0] = r.vs[r.i]
	r.i++
	return nil
}

type migration struct {
	version int64
	sql     string
}

var migrations = []migration{
	{1, "create table vehicles (id bigint primary key, name text not null)"},
	{2, "alter table vehicles add column odometer bigint not null default 0"},
	{3, "create index vehicles_name_idx on vehicles (name)"},
}

func migrate(ctx context.Context, db *sql.DB, ms []migration) error {
	// Bitta ulanishda advisory lock: ikki instance bir vaqtda migratsiya qilmaydi.
	conn, err := db.Conn(ctx)
	if err != nil {
		return err
	}
	defer conn.Close()
	if _, err := conn.ExecContext(ctx, "select pg_advisory_lock(727001)"); err != nil {
		return err
	}
	defer conn.ExecContext(ctx, "select pg_advisory_unlock(727001)")

	rows, err := conn.QueryContext(ctx, "select version from schema_migrations")
	if err != nil {
		return err
	}
	defer rows.Close()
	done := map[int64]bool{}
	for rows.Next() {
		var v int64
		if err := rows.Scan(&v); err != nil {
			return err
		}
		done[v] = true
	}
	if err := rows.Err(); err != nil {
		return err
	}
	rows.Close()

	for _, m := range ms {
		if done[m.version] {
			continue
		}
		// Har migratsiya o'z tranzaksiyasida: SQL va versiya yozuvi birga commit yoki rollback.
		tx, err := conn.BeginTx(ctx, nil)
		if err != nil {
			return err
		}
		if _, err := tx.ExecContext(ctx, m.sql); err != nil {
			tx.Rollback()
			return fmt.Errorf("migratsiya %d: %w", m.version, err)
		}
		if _, err := tx.ExecContext(ctx, "insert into schema_migrations (version) values ($1)", m.version); err != nil {
			tx.Rollback()
			return err
		}
		if err := tx.Commit(); err != nil {
			return err
		}
		fmt.Println("qo'llandi:", m.version)
	}
	return nil
}

func main() {
	d := &db0{applied: map[int64]bool{1: true}}
	db := sql.OpenDB(d)
	defer db.Close()
	ctx := context.Background()

	fmt.Println("1-ishga tushirish (versiya 1 allaqachon bor):")
	fmt.Println("xato:", migrate(ctx, db, migrations))
	fmt.Println("2-ishga tushirish:")
	fmt.Println("xato:", migrate(ctx, db, migrations))

	bad := append([]migration{}, migrations...)
	bad = append(bad, migration{4, "alter table vehicles xato"})
	fmt.Println("buzuq migratsiya:")
	err := migrate(ctx, db, bad)
	fmt.Println("xato:", err)
	fmt.Println("4-versiya yozilganmi:", d.applied[4])
}
```

```text
1-ishga tushirish (versiya 1 allaqachon bor):
qo'llandi: 2
qo'llandi: 3
xato: <nil>
2-ishga tushirish:
xato: <nil>
buzuq migratsiya:
xato: migratsiya 4: sintaksis xatosi
4-versiya yozilganmi: false
```

Ikkinchi ishga tushirishda hech narsa qo'llanmadi (idempotent), buzuq migratsiya esa 4-versiyani yozmadi. Haqiqiy loyihada tayyor vosita (masalan, golang-migrate yoki goose) ishlatiladi; ularning API'si bu darsning manbalarida yo'q, shuning uchun bu yerda ular haqida da'vo qilmaymiz.

## Misol: qayta urinadigan tranzaksiya

Serializable izolyatsiyada konflikt normal holat. Quyidagi dastur `withTx` ustiga `withRetry` ni qo'yadi. Soxta driver dastlabki commit'larni `40001` bilan rad etadi (Go 1.24.7):

```go run
package main

import (
	"context"
	"database/sql"
	"database/sql/driver"
	"errors"
	"fmt"
	"time"
)

// sqlStateError Postgres xatosining SQLSTATE kodini beruvchi xato.
// pgx'ning *pgconn.PgError tipida ham shunday SQLState() metodi bor.
type sqlStateError struct{ code string }

func (e sqlStateError) Error() string    { return "SQLSTATE " + e.code }
func (e sqlStateError) SQLState() string { return e.code }

// flakyDriver dastlabki `failures` ta commit'ni 40001 bilan rad etadi.
type flakyDriver struct{ failures, begins, commits, rollbacks int }

func (d *flakyDriver) Connect(context.Context) (driver.Conn, error) { return &flakyConn{d}, nil }
func (d *flakyDriver) Driver() driver.Driver                        { return d }
func (d *flakyDriver) Open(string) (driver.Conn, error)             { return &flakyConn{d}, nil }

type flakyConn struct{ d *flakyDriver }

func (c *flakyConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New("qo'llanmaydi") }
func (c *flakyConn) Close() error                        { return nil }
func (c *flakyConn) Begin() (driver.Tx, error)           { c.d.begins++; return &flakyTx{c.d}, nil }

type flakyTx struct{ d *flakyDriver }

func (t *flakyTx) Commit() error {
	if t.d.failures > 0 {
		t.d.failures--
		return sqlStateError{"40001"}
	}
	t.d.commits++
	return nil
}
func (t *flakyTx) Rollback() error { t.d.rollbacks++; return nil }

func withTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) (err error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer func() {
		if p := recover(); p != nil {
			_ = tx.Rollback()
			panic(p)
		}
		if err != nil {
			if rbErr := tx.Rollback(); rbErr != nil && !errors.Is(rbErr, sql.ErrTxDone) {
				err = errors.Join(err, rbErr)
			}
		}
	}()
	if err = fn(tx); err != nil {
		return err
	}
	return tx.Commit()
}

// retryable: serialization_failure (40001) va deadlock_detected (40P01).
func retryable(err error) bool {
	var st interface{ SQLState() string }
	if !errors.As(err, &st) {
		return false
	}
	return st.SQLState() == "40001" || st.SQLState() == "40P01"
}

// withRetry butun tranzaksiyani qayta bajaradi, faqat oxirgi so'rovni emas.
func withRetry(ctx context.Context, attempts int, fn func() error) error {
	var err error
	for i := 0; i < attempts; i++ {
		if err = fn(); err == nil || !retryable(err) {
			return err
		}
		select {
		case <-time.After(time.Duration(i+1) * 5 * time.Millisecond):
		case <-ctx.Done():
			return ctx.Err()
		}
	}
	return fmt.Errorf("%d urinishdan keyin: %w", attempts, err)
}

func main() {
	ctx := context.Background()
	for _, failures := range []int{2, 5} {
		d := &flakyDriver{failures: failures}
		db := sql.OpenDB(d)
		attempts := 0
		err := withRetry(ctx, 3, func() error {
			attempts++
			return withTx(ctx, db, func(tx *sql.Tx) error { return nil })
		})
		fmt.Printf("xatolar=%d: urinish=%d commit=%d rollback=%d xato=%v\n",
			failures, attempts, d.commits, d.rollbacks, err)
		if err != nil {
			fmt.Println("   asl SQLSTATE saqlangan (errors.As):", retryable(err))
		}
		db.Close()
	}
}
```

```text
xatolar=2: urinish=3 commit=1 rollback=0 xato=<nil>
xatolar=5: urinish=3 commit=0 rollback=0 xato=3 urinishdan keyin: SQLSTATE 40001
   asl SQLSTATE saqlangan (errors.As): true
```

Birinchi qatorda ikki konfliktdan keyin uchinchi urinish commit qildi. Ikkinchida beshta konflikt bor, shuning uchun uch urinishdan keyin xato qaytdi va `%w` tufayli asl SQLSTATE `errors.As` bilan hamon topiladi. `rollback=0`: `Commit` xatosidan keyin `Rollback` driverga yetmaydi (`ErrTxDone`), `withTx` esa uni xatoga qo'shmaydi. `40P01` ni ham shu yo'lga qo'yish tabiiy, lekin hujjatdan to'g'ridan-to'g'ri talab olmadik: bu muallifning tavsiyasi.

Qoida: faqat idempotent yoki to'liq rollback bo'lgan tranzaksiyani qayta urining; tashqi dunyoga ta'sir qilgan (email, HTTP) amalni tranzaksiya ichida bajarmang, chunki qayta urinish uni ikki marta bajaradi (84-darsdagi outbox shu muammoni hal qiladi). Qayta urinish g'oyasi HTTP mijozidagi retry bilan bir xil (76-dars): chegaralangan urinish va o'suvchi kutish.

## Qachon qo'llamaslik kerak

- **Uzoq tranzaksiyalar**: tranzaksiya ichida tarmoq chaqiruvi yoki foydalanuvchi kutishi qulflarni uzoq ushlaydi va havzani bo'g'adi. Tranzaksiya qisqa va faqat ma'lumotlar bilan ishlasin.
- **Tranzaksiya ichida `db` yoki ikkinchi `Conn`**: ikkinchi ulanish birinchisi ushlab turgan qulfni kutib, o'zini o'zi to'sishi mumkin (kichik havzada darhol, katta havzada yuk ostida). Tranzaksiya ichida faqat `tx`; bir nechta ulanish kerak bo'lsa, tartibni oldindan loyihalang.
- **Har joyga serializable**: u konfliktni qayta urinish bilan to'laydi. Ko'p yozuvchi bo'lgan issiq qatorda qayta urinishlar to'lqini bazani yuklaydi; avval kafolat kerakmi yoki yo'qligini aniqlang.
- **Cheksiz qayta urinish**: har doim chegara va kutish.
- **COPY har yerda**: bir necha qator uchun `INSERT` yetarli; `COPY` katta hajmli yuklash uchun. Qator darajasida xatolarni alohida qayta ishlash kerak bo'lsa, u noqulay (bu darsda tekshirilmagan umumiy fikr).
- **Ilova startida migratsiya** ko'p instance'li servisda: lock yoki alohida migratsiya jobi (92-dars, build va release) bo'lmasa poyga paydo bo'ladi.
- **`LISTEN` ishonchli yetkazish uchun**: u uzilishda yo'qoladi; kritik hodisalarga outbox.
- **Sinov uchun yangi havza**: har testda yangi `pgxpool` yaratish sekin; testlar uchun umumiy havza va tranzaksiya ichida rollback.

## Stack'da: Node.js/TypeScript bilan solishtirish

Node.js'da TypeORM yoki Prisma `transaction(async (tx) => {...})` beradi: callback xato tashlasa rollback, aks holda commit. `withTx` va `pgx.BeginTxFunc` shu g'oyaning Go versiyasi; farq: xatolar qiymat sifatida qaytadi, shuning uchun rollback xatosini asl xatoga biriktirish (`errors.Join`) va `ErrTxDone` ni filtrlash qo'lda qilinadi. `pg` kutubxonasida `client.query('BEGIN')` va `release()` ni qo'lda boshqarish Go'dagi tranzaksiyani unutish bilan bir xil xavf.

Node ORM'lari serialization xatolarini ko'pincha o'zi qayta urinmaydi; Go'da ham yo'q: `withRetry` o'zingiz yozasiz. pgx'ning `CollectRows` / `RowToStructByName` TypeScript'dagi tip-xavfsiz so'rov quruvchilariga (masalan, Kysely) o'xshash niyatda: ustun nomi bo'yicha moslash. Migratsiyalar TypeORM'da `migration:run`, Prisma'da `migrate deploy` buyrug'i bilan; Go'da tayyor vosita yoki yuqoridagi kabi o'zingiz yozgan runner.

Servis uchun andoza:

- Bitta `*pgxpool.Pool` (yoki `*sql.DB`), `main` da yaratilib, bog'liqlik sifatida uzatiladi; sozlamalari aniq.
- Tranzaksiya faqat yordamchi orqali (`BeginTxFunc` yoki `withTx`); ichida faqat `tx`.
- Serializable/repeatable read ishlatilsa `withRetry`; `40001` va `40P01` SQLSTATE bo'yicha.
- Ommaviy yozuv uchun `CopyFrom`, bir aylanishda ko'p so'rov uchun `Batch`.
- Migratsiya bitta jarayonda, lock bilan, versiya yozuvi bilan birga tranzaksiyada.
- Postgres xatolari (`23505`, `40001`) domen xatolariga bitta joyda o'tkaziladi.

## Xulosa

- Tranzaksiya yordamchisi: xato/panic -> rollback, asl xato `errors.Join` bilan saqlanadi, `ErrTxDone` filtrlanadi, ichida faqat `tx`.
- `Commit` xato bersa ham tranzaksiya tugagan; `BeginTx` contexti bekor bo'lsa `sql` o'zi rollback qiladi.
- `40001` da butun tranzaksiya cheklangan marta va kutish bilan qayta bajariladi; tashqi ta'sir tranzaksiya ichida bo'lmaydi.
- pgx/pgxpool: default `MaxConns = max(4, NumCPU)`, `CollectRows` va `BeginTxFunc` oqishlarni kamaytiradi; `CopyFrom`, `Batch`, `LISTEN` (alohida ulanishda) Postgres'ga xos imkoniyatlar. pgx kodi bu darsda kompilyatsiya qilinmagan.
- Migratsiya: versiya yozuvi SQL bilan bir tranzaksiyada, bitta migrator (advisory lock), orqaga mos o'zgarishlar.
