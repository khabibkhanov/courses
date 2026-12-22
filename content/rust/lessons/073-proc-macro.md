---
n: 73
slug: proc-macro
title: "Procedural makroslar: derive, attribute va function-like"
summary: "Procedural makroslarning uch turi: proc-macro crate tuzilishi, TokenStream, syn va quote bilan derive, attribute va function-like makros yozish; helper atributlar, xatolarni span bilan xabar qilish, hygiene yo'qligi, kengaytmani ko'rish va makroslarning narxi."
duration: 55
sources:
  - id: rust-ref
    note: "Procedural Macros bo'limi: proc-macro crate turi, uch xil makros, TokenStream va Span, 'procedural macros are unhygienic', derive helper atributlar, xatolarni panic yoki compile_error bilan xabar qilish, build script bilan bir xil xavfsizlik masalasi"
  - id: syn
    note: "DeriveInput, ItemFn, LitStr, parse_macro_input!, parse_quote!, Error::new_spanned va into_compile_error, Attribute::parse_nested_meta, Generics::split_for_impl"
  - id: rust-book
    note: "Macros bo'limi: procedural makroslarning uch turi va custom derive yozish namunasi (syn va quote bilan)"
quiz:
  - q: "Procedural makrosni qayerda e'lon qilish kerak va uni qayerda ishlatish mumkin?"
    options:
      - "Istalgan library crate'ning istalgan modulida; uni o'sha crate ichida ham, tashqarida ham ishlatsa bo'ladi"
      - "`#[cfg(proc_macro)]` bilan belgilangan alohida modulda; uni faqat shu crate ichida ishlatish mumkin"
      - "`build.rs` faylida, chunki u kompilyatsiyadan oldin ishlaydi; asosiy crate undan `use` qilib oladi"
      - "`proc-macro = true` crate ildizida; uni faqat uni import qilgan boshqa crate ishlatadi"
    answer: 3
    explain: "Reference: procedural makroslar proc-macro turidagi crate (`[lib] proc-macro = true`) ildizida `pub fn` sifatida e'lon qilinadi, o'sha crate'dan ishlatib bo'lmaydi va faqat boshqa crate import qilganda ishlaydi. Shuning uchun loyiha odatda ikki-uch crate'ga bo'linadi: makroslar, runtime kutubxona va ilova."
  - q: "`#[derive(Describe)]` bilan belgilangan struct uchun makros funksiyasi `impl ...` ni qaytardi. Natijada struct o'zi bilan nima bo'ladi?"
    options:
      - "Struct o'zgarishsiz qoladi, makros qaytargan itemlar uning ketidan qo'shiladi"
      - "Struct ta'rifi qaytgan kod bilan almashtiriladi va faqat `impl` bloki qoladi"
      - "Struct nomi o'zgartirilib, asl nom qaytgan `impl` blokiga beriladi"
      - "Struct ikki marta e'lon qilinib qoladi, shuning uchun makros uni qaytarmasligi xato"
    answer: 0
    explain: "Reference: derive makrosining chiqishi (bo'sh bo'lishi mumkin bo'lgan itemlar to'plami) kirish itemining ketidan, o'sha modul yoki blokka qo'shiladi. Attribute makroslar esa aksincha: item chiqish bilan almashtiriladi, shuning uchun ular itemni qaytarishi shart."
  - q: "Makros hosil qilgan kodda `::fleet_core::Field` va `::std::println!` kabi absolyut yo'llar yozilgan. Nega `Field` yoki `println!` deb yozilmagan?"
    options:
      - "Bu faqat uslub masalasi: qisqa nom yozilsa ham kod har doim aynan bir xil narsaga bog'lanadi"
      - "Absolyut yo'l name resolution bosqichini chetlab o'tadi va shu tufayli compile vaqti ancha kamayadi"
      - "Makros unhygienic: nom foydalanuvchining o'z `Field` yoki `println!`iga bog'lanib qolishi mumkin"
      - "`quote!` ichida qisqa nomlar ruxsat etilmaydi, har bir identifikator to'liq yo'l bilan yoziladi"
    answer: 2
    explain: "Reference: procedural makroslar hygiene'ga ega emas, ular tashqi itemlardan ta'sirlanadi va tashqi importlarga ta'sir qiladi. Shuning uchun makros mualliflariga kutubxona itemlariga absolyut yo'l (`::std::option::Option`) ishlatish va yordamchi nomlarni noyob qilish tavsiya etiladi."
  - q: "Makros noto'g'ri kirish topdi. Foydalanuvchi uchun eng yaxshi xabar berish usuli qaysi?"
    options:
      - "`panic!` chaqirish: kompilyator uni xatoga aylantirib, aynan noto'g'ri tokenni ko'rsatadi"
      - "`std::process::exit(1)`: kompilyator makros to'xtaganini kirish tokeniga bog'lab xabar beradi"
      - "Bo'sh `TokenStream` qaytarish: kompilyator yetishmagan kodni o'zi topib, aniq tushuntiradi"
      - "`syn::Error::new_spanned` yaratib, `into_compile_error()` bilan kerakli tokenni ko'rsatish"
    answer: 3
    explain: "Reference ikki usulni beradi: panic yoki compile_error. Panic ham xatoga aylanadi (`proc macro panicked`), lekin xabar `help` qatorida chiqadi va butun chaqiruvni belgilaydi. `syn::Error` hosil qiladigan `compile_error!` esa tanlangan span'ga bog'lanadi, shuning uchun foydalanuvchi kodidagi kerakli tokenni aniq ko'rsatadi. Bo'sh `TokenStream` esa keyingi, tushunarsiz xatolarga olib keladi."
  - q: "`#[derive(Describe)] struct V { #[describe(skip)] cache: u8 }` da kompilyator `cannot find attribute 'describe' in this scope` dedi. Sabab nima?"
    options:
      - "`skip` Rust'da zahiraga olingan so'z, shuning uchun `describe(skip)` atributi o'qilmay qoladi"
      - "Derive makrosi `attributes(describe)` bilan helper atributni e'lon qilmagan"
      - "Derive helper atributlarini struct ustiga yozsa bo'ladi, lekin maydon ustida ishlatib bo'lmaydi"
      - "`syn` kutubxonasi `full` feature bilan ulanmagan, usiz maydon atributlari parse qilinmay qoladi"
    answer: 1
    explain: "Helper atribut `attributes(...)` ro'yxatida e'lon qilinishi shart: shundan keyin u derive qo'llangan item va maydonlari doirasida ko'rinadi. U inert: o'zi hech narsa qilmaydi, makros uni o'zi o'qiydi (hatto kengaytirilgan kodda ham maydon ustida qoladi)."
  - q: "Procedural makros crate'ini loyihaga qo'shish xavfsizlik nuqtai nazaridan nimani anglatadi?"
    options:
      - "Makros kompilyatsiya vaqtida kompilyator huquqlari bilan ixtiyoriy kod bajara oladi"
      - "Jiddiy xavf yo'q: makros faqat tokenlarni almashtiradi va boshqa hech qanday kod bajarmaydi"
      - "Makros kompilyator sandbox'ida ishlaydi, shuning uchun fayl tizimi va tarmoqqa kira olmaydi"
      - "Xavf faqat runtime'da: makros kodi dastur ishga tushgandagina bajariladi, build paytida emas"
    answer: 0
    explain: "Reference: procedural makroslar kompilyatorning resurslariga ega (stdin/stdout, fayl tizimi, tarmoq, muhit o'zgaruvchilari) va build script'lar bilan bir xil xavfsizlik masalalariga ega. Bu dependency audit (cargo-deny, cargo-vet) va ishonchli manbalardan foydalanish uchun sabab."
task:
  title: "FieldCount derive makrosini yozing"
  prompt: |
    Ikki crate'li workspace bor (`count_derive`: proc-macro crate, `app`: ilova). Fayllar ostida `// =====` bilan ajratilgan. Cargo.toml fayllari:

    ```toml
    # Cargo.toml (workspace ildizi)
    [workspace]
    members = ["count_derive", "app"]
    resolver = "3"

    # count_derive/Cargo.toml
    [package]
    name = "count_derive"
    version = "0.1.0"
    edition = "2024"

    [lib]
    proc-macro = true

    [dependencies]
    syn = "2"
    quote = "1"
    proc-macro2 = "1"

    # app/Cargo.toml
    [package]
    name = "app"
    version = "0.1.0"
    edition = "2024"

    [dependencies]
    count_derive = { path = "../count_derive" }
    ```

    Vazifa: `#[derive(FieldCount)]` ni yozing. U nomli maydonli struct uchun inherent `impl` hosil qilishi kerak:
    - `pub const FIELD_COUNT: usize` - maydonlar soni;
    - `pub fn field_names() -> [&'static str; N]` - maydon nomlari, e'lon qilingan tartibda.

    Talablar: generic struct (`Wrapper<T>`) ishlashi kerak (`split_for_impl`); enum yoki tuple struct uchun foydalanuvchi kodidagi struct nomini ko'rsatadigan aniq xato qaytaring (`syn::Error::new_spanned` va `into_compile_error`). `app` dagi test (`cargo test`) o'tishi kerak va `cargo run -p app` `3 ["id", "speed_kmh", "route"]` va `1` chiqarishi kerak.
  lang: rust
  starter: |
    // ===== count_derive/src/lib.rs =====
    use proc_macro::TokenStream;
    use quote::quote;
    use syn::{DeriveInput, parse_macro_input};

    #[proc_macro_derive(FieldCount)]
    pub fn derive_field_count(input: TokenStream) -> TokenStream {
        let input = parse_macro_input!(input as DeriveInput);
        // TODO: nomli maydonli struct bo'lmasa, aniq xato qaytaring (Error::new_spanned).
        // TODO: maydonlar sonini va nomlarini hisoblab, quyidagi impl'ni hosil qiling:
        //   impl Nom { pub const FIELD_COUNT: usize = N; pub fn field_names() -> [&'static str; N] { [...] } }
        let _ = &input;
        quote!(compile_error!("FieldCount hali yozilmagan");).into()
    }

    // ===== app/src/main.rs =====
    use count_derive::FieldCount;

    #[allow(dead_code)]
    #[derive(FieldCount)]
    struct Vehicle {
        id: String,
        speed_kmh: f64,
        route: Vec<u32>,
    }

    #[allow(dead_code)]
    #[derive(FieldCount)]
    struct Wrapper<T> {
        inner: T,
    }

    fn main() {
        println!("{} {:?}", Vehicle::FIELD_COUNT, Vehicle::field_names());
        println!("{}", Wrapper::<u8>::FIELD_COUNT);
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn counts_and_names() {
            assert_eq!(Vehicle::FIELD_COUNT, 3);
            assert_eq!(Vehicle::field_names(), ["id", "speed_kmh", "route"]);
            assert_eq!(Wrapper::<u8>::FIELD_COUNT, 1);
        }
    }
  solution: |
    // ===== count_derive/src/lib.rs =====
    use proc_macro::TokenStream;
    use quote::quote;
    use syn::{Data, DeriveInput, Fields, parse_macro_input};

    #[proc_macro_derive(FieldCount)]
    pub fn derive_field_count(input: TokenStream) -> TokenStream {
        let input = parse_macro_input!(input as DeriveInput);
        expand(input)
            .unwrap_or_else(syn::Error::into_compile_error)
            .into()
    }

    fn expand(input: DeriveInput) -> syn::Result<proc_macro2::TokenStream> {
        let Data::Struct(data) = &input.data else {
            return Err(syn::Error::new_spanned(
                &input.ident,
                "FieldCount faqat struct uchun",
            ));
        };
        let Fields::Named(fields) = &data.fields else {
            return Err(syn::Error::new_spanned(
                &input.ident,
                "FieldCount faqat nomli maydonlar uchun",
            ));
        };

        let names: Vec<String> = fields
            .named
            .iter()
            .map(|f| f.ident.as_ref().expect("nomli maydon").to_string())
            .collect();
        let count = names.len();
        let name = &input.ident;
        let (impl_generics, ty_generics, where_clause) = input.generics.split_for_impl();

        Ok(quote! {
            impl #impl_generics #name #ty_generics #where_clause {
                pub const FIELD_COUNT: usize = #count;

                pub fn field_names() -> [&'static str; #count] {
                    [ #(#names),* ]
                }
            }
        })
    }

    // ===== app/src/main.rs =====
    use count_derive::FieldCount;

    #[allow(dead_code)]
    #[derive(FieldCount)]
    struct Vehicle {
        id: String,
        speed_kmh: f64,
        route: Vec<u32>,
    }

    #[allow(dead_code)]
    #[derive(FieldCount)]
    struct Wrapper<T> {
        inner: T,
    }

    fn main() {
        println!("{} {:?}", Vehicle::FIELD_COUNT, Vehicle::field_names());
        println!("{}", Wrapper::<u8>::FIELD_COUNT);
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn counts_and_names() {
            assert_eq!(Vehicle::FIELD_COUNT, 3);
            assert_eq!(Vehicle::field_names(), ["id", "speed_kmh", "route"]);
            assert_eq!(Wrapper::<u8>::FIELD_COUNT, 1);
        }
    }
  solutionNotes: |
    - `parse_macro_input!(input as DeriveInput)` kirishni parse qiladi; parse xatosi o'zi kompilyator xatosiga aylanadi.
    - `Data::Struct` va `Fields::Named` bo'yicha `let ... else` bilan tekshiruv: boshqa shakl uchun `syn::Error::new_spanned(&input.ident, ...)` va `unwrap_or_else(syn::Error::into_compile_error)` xatoni struct nomiga bog'laydi.
    - `quote!` ichida `#count` literal sifatida, `#(#names),*` esa nomlar ro'yxati sifatida takrorlanadi (matn literal bo'lib kiradi).
    - `input.generics.split_for_impl()` generic parametrlar va `where` shartini nusxalaydi; shu sababli `Wrapper<T>` ham ishlaydi.
    - Kuchaytirish: `#[field_count(skip)]` helper atributini qo'shing (`attributes(field_count)` va `parse_nested_meta`), `Describe` namunasidagi kabi. Yana: enum uchun xato holatini `trybuild` kutubxonasi bilan test qiling.
  checklist:
    - "`FIELD_COUNT` va `field_names()` nomli maydonli struct uchun hosil bo'ladi va test o'tadi"
    - "Generic struct (`Wrapper<T>`) ishlaydi: `split_for_impl` ishlatilgan"
    - "Enum va tuple struct uchun `compile_error` struct nomiga bog'langan xabar bilan chiqadi (`new_spanned`)"
    - "`cargo run -p app` `3 [\"id\", \"speed_kmh\", \"route\"]` va `1` chiqaradi"
---

## Muammo

72-darsda `macro_rules!` ning chegarasini ko'rdik: u kirishni qoliplar bo'yicha solishtiradi. Lekin quyidagi ishlar u bilan qulay emas. Avtopark platformasida har bir ma'lumot strukturasi (`Vehicle`, `Driver`, `Route`) uchun "sxema" kerak: maydonlar nomlari va turlari ro'yxati, admin panelga yoki validatsiyaga uzatish uchun. `macro_rules!` bilan har strukturani makros ichida qayta yozish kerak bo'ladi: ya'ni maydonlar ro'yxati ikki joyda (struct'da va makros chaqiruvida), ularning sinxronligini hech kim kafolatlamaydi. Boshqa ehtiyoj: funksiya tanasiga log yoki metrika o'rab qo'yish (`#[tokio::main]`, `#[test]` kabi), yoki matn literalini kompilyatsiya vaqtida tekshirish (`sqlx::query!` SQL'ni tekshiradi).

Bularni **procedural makroslar** hal qiladi. Ular Rust funksiyasi sifatida yoziladi: kompilyator makros funksiyasini chaqirib, unga kod (token oqimi) beradi va qaytgan kodni dasturga qo'yadi. Rust Reference'da aytilganidek, ularni AST'dan AST'ga funksiya deb o'ylash mumkin. `serde` ning `#[derive(Serialize)]`, `thiserror` ning `#[derive(Error)]`, `clap` ning `#[derive(Parser)]` va `tokio::main` hammasi procedural makros. Ularni yozishni o'rganish ularning xatti-harakatini tushunish uchun ham muhim (xato xabarlari, compile vaqti, `cargo expand` natijasi).

## Asosiy g'oya

### Uch xil makros

Reference procedural makrosning uch turini beradi:

| Tur | Chaqirilishi | Atribut | Kirish va chiqish |
|---|---|---|---|
| Function-like | `plate!("01A123BC")` | `#[proc_macro]` | qavs ichidagi tokenlar; chaqiruv chiqish bilan almashtiriladi |
| Derive | `#[derive(Describe)]` | `#[proc_macro_derive(Describe)]` | struct, enum yoki union; chiqish itemning ketidan **qo'shiladi** |
| Attribute | `#[log_calls]` | `#[proc_macro_attribute]` | atribut argumentlari va item (ikki `TokenStream`); item chiqish bilan **almashtiriladi** |

Uchalasi ham funksiya: `fn(TokenStream) -> TokenStream` (attribute makros ikki argumentli). `TokenStream` bu kodning token'larga ajratilgan ko'rinishi (identifikatorlar, belgilar, literallar, qavslar guruhi), taxminan `Vec<TokenTree>` bilan teng, lekin klonlash arzon. Har token `Span` bilan keladi: manba kodidagi joy. Span xato xabarlarini kerakli joyga ko'rsatish uchun ishlatiladi.

### Proc-macro crate

Procedural makros **alohida crate**da bo'lishi shart: Reference'ga ko'ra u proc-macro turidagi crate ildizida `pub fn` sifatida e'lon qilinadi, o'sha crate'ning o'zida ishlatib bo'lmaydi. Kompilyator bunday crate'ni avval alohida kompilyatsiya qilib, o'z jarayoniga yuklaydi va chaqiruv joyida funksiyani bajaradi. Cargo'da buning uchun manifestda `proc-macro = true` yoziladi. Amalda loyiha uch qismga bo'linadi (xuddi `serde` va `serde_derive` kabi):

- `fleet_macros`: makroslar (proc-macro crate, faqat makroslar eksport qila oladi);
- `fleet_core`: oddiy kutubxona: trait va tiplar, makroslarni qayta eksport qiladi;
- `app`: ilova.

Nega `fleet_core` kerak? Derive hosil qiladigan `impl` trait'ga murojaat qiladi, trait'ni esa proc-macro crate eksport qila olmaydi. Shuning uchun trait `fleet_core` da yashaydi va makros kodi `::fleet_core::Describe` deb yozadi. Manifestlar:

```toml
# Cargo.toml (workspace ildizi)
[workspace]
members = ["fleet_macros", "fleet_core", "app"]
resolver = "3"
```

```toml
# fleet_macros/Cargo.toml
[package]
name = "fleet_macros"
version = "0.1.0"
edition = "2024"

[lib]
proc-macro = true

[dependencies]
syn = { version = "2", features = ["full"] }
quote = "1"
proc-macro2 = "1"
```

```toml
# fleet_core/Cargo.toml
[package]
name = "fleet_core"
version = "0.1.0"
edition = "2024"

[dependencies]
fleet_macros = { path = "../fleet_macros" }
```

```toml
# app/Cargo.toml
[package]
name = "app"
version = "0.1.0"
edition = "2024"

[dependencies]
fleet_core = { path = "../fleet_core" }
```

Bu darsdagi workspace kodining hammasi `cargo build`, `cargo clippy` va `cargo run` bilan lokal tekshirilgan (syn 2.0, quote 1.0). Procedural makros crate'i bir faylli dastur emas, shuning uchun bu bloklar `run` emas: ular o'z loyihangizda ishlaydi.

### syn va quote

Standart `proc_macro` crate faqat `TokenStream`, `TokenTree`, `Span` kabi past darajadagi tiplarni beradi. Amalda ikki crate ishlatiladi:

- **`syn`** token oqimini daraxtga parse qiladi: `DeriveInput` (struct yoki enum), `ItemFn` (funksiya), `LitStr` (matn literal) va ko'plab boshqalar. `ItemFn` kabi to'liq Rust sintaksisi uchun `features = ["full"]` kerak. `parse_macro_input!(input as DeriveInput)` kirishni parse qiladi va xato bo'lsa funksiyadan darhol kompilyator xatosi bilan qaytadi.
- **`quote`** teskari yo'nalishda: `quote! { ... }` ichida Rust kodi yoziladi, `#nom` o'zgaruvchini joylaydi, `#(#items),*` esa takrorlaydi (`macro_rules!` ga o'xshash, lekin `#` bilan). Natija `proc_macro2::TokenStream`.
- **`proc_macro2`** `proc_macro` ning "o'rami": u makros kontekstidan tashqarida ham ishlaydi, shuning uchun makros mantig'ini oddiy unit-testlarda sinash mumkin.

Quyida `fleet_macros/src/lib.rs` to'liq berilgan. U uch makrosni o'z ichiga oladi: derive `Describe` (helper atribut `skip` bilan), attribute `log_calls` va function-like `plate!`.

```rust
use proc_macro::TokenStream;
use quote::quote;
use syn::{Data, DeriveInput, Fields, ItemFn, LitStr, parse_macro_input, parse_quote};

/// `#[derive(Describe)]`: nomli maydonlari bor struct uchun `fleet_core::Describe` implement qiladi.
/// Helper atribut: `#[describe(skip)]` maydonni ro'yxatdan chiqarib tashlaydi.
#[proc_macro_derive(Describe, attributes(describe))]
pub fn derive_describe(input: TokenStream) -> TokenStream {
    let input = parse_macro_input!(input as DeriveInput);
    expand_describe(input)
        .unwrap_or_else(syn::Error::into_compile_error)
        .into()
}

fn expand_describe(input: DeriveInput) -> syn::Result<proc_macro2::TokenStream> {
    let name = &input.ident;
    let Data::Struct(data) = &input.data else {
        return Err(syn::Error::new_spanned(
            &input.ident,
            "Describe faqat struct uchun derive qilinadi",
        ));
    };
    let Fields::Named(fields) = &data.fields else {
        return Err(syn::Error::new_spanned(
            &input.ident,
            "Describe faqat nomli maydonlari bor struct uchun",
        ));
    };

    let mut entries = Vec::new();
    for field in &fields.named {
        if is_skipped(field)? {
            continue;
        }
        let ident = field.ident.as_ref().expect("nomli maydon").to_string();
        let ty = &field.ty;
        let ty_text = quote!(#ty).to_string().replace(' ', "");
        entries.push(quote! {
            ::fleet_core::Field { name: #ident, ty: #ty_text }
        });
    }

    let (impl_generics, ty_generics, where_clause) = input.generics.split_for_impl();
    let type_name = name.to_string();
    Ok(quote! {
        impl #impl_generics ::fleet_core::Describe for #name #ty_generics #where_clause {
            const NAME: &'static str = #type_name;

            fn fields() -> &'static [::fleet_core::Field] {
                &[ #(#entries),* ]
            }
        }
    })
}

fn is_skipped(field: &syn::Field) -> syn::Result<bool> {
    let mut skip = false;
    for attr in &field.attrs {
        if attr.path().is_ident("describe") {
            attr.parse_nested_meta(|meta| {
                if meta.path.is_ident("skip") {
                    skip = true;
                    Ok(())
                } else {
                    Err(meta.error("noma'lum describe parametri; faqat `skip` bor"))
                }
            })?;
        }
    }
    Ok(skip)
}

/// `#[log_calls]` yoki `#[log_calls("nom")]`: funksiya boshlanishi va tugashini chop etadi.
#[proc_macro_attribute]
pub fn log_calls(attr: TokenStream, item: TokenStream) -> TokenStream {
    let mut func = parse_macro_input!(item as ItemFn);
    let label = if attr.is_empty() {
        func.sig.ident.to_string()
    } else {
        parse_macro_input!(attr as LitStr).value()
    };
    let body = &func.block;
    func.block = parse_quote!({
        ::std::println!("[log] {} boshlandi", #label);
        let result = (|| #body)();
        ::std::println!("[log] {} tugadi", #label);
        result
    });
    quote!(#func).into()
}

/// `plate!("01A123BC")`: davlat raqami formatini kompilyatsiya vaqtida tekshiradi.
/// Format: 2 raqam, 1 katta harf, 3 raqam, 2 katta harf.
#[proc_macro]
pub fn plate(input: TokenStream) -> TokenStream {
    let lit = parse_macro_input!(input as LitStr);
    let text = lit.value();
    if !is_valid_plate(&text) {
        return syn::Error::new(
            lit.span(),
            format!("`{text}` raqam formatiga mos emas (kutilgan: 01A123BC)"),
        )
        .into_compile_error()
        .into();
    }
    quote!(::fleet_core::Plate::new_unchecked(#lit)).into()
}

fn is_valid_plate(text: &str) -> bool {
    let b = text.as_bytes();
    b.len() == 8
        && b[0..2].iter().all(u8::is_ascii_digit)
        && b[2].is_ascii_uppercase()
        && b[3..6].iter().all(u8::is_ascii_digit)
        && b[6..8].iter().all(u8::is_ascii_uppercase)
}
```

(`plate!` dagi format bu kurs uchun soddalashtirilgan; haqiqiy raqam qoidalari bilan aynan mos kelishi shart emas.) `fleet_core/src/lib.rs` runtime tomonini beradi: trait, `Field`, `Plate` va makroslarni qayta eksport:

```rust
//! Runtime kutubxona: trait va tiplar. Makroslar `fleet_macros` da, bu yerdan qayta eksport qilinadi.

pub use fleet_macros::{Describe, log_calls, plate};

/// Struct maydonining nomi va turi (matn ko'rinishida).
#[derive(Debug, PartialEq)]
pub struct Field {
    pub name: &'static str,
    pub ty: &'static str,
}

/// `#[derive(Describe)]` shu trait'ni implement qiladi.
pub trait Describe {
    const NAME: &'static str;
    fn fields() -> &'static [Field];
}

/// Davlat raqami: kompilyatsiya vaqtida `plate!` tekshiradi.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Plate(&'static str);

impl Plate {
    #[doc(hidden)]
    pub const fn new_unchecked(text: &'static str) -> Plate {
        Plate(text)
    }

    pub fn as_str(&self) -> &'static str {
        self.0
    }
}
```

`pub use fleet_macros::Describe` va `pub trait Describe` bir xil nom bilan yonma-yon yashaydi: derive makrosi makro nomlar fazosida, trait esa tip nomlar fazosida turadi. `serde` shu usulda `use serde::Serialize` bilan ham trait'ni, ham derive'ni olib keladi. Ilova esa shunchaki ishlatadi:

```rust
use fleet_core::{Describe, log_calls, plate};

// Maydonlar faqat sxema uchun: dasturning o'zi ularni o'qimaydi.
#[allow(dead_code)]
#[derive(Describe)]
struct Vehicle {
    id: String,
    speed_kmh: f64,
    route: Vec<u32>,
    #[describe(skip)]
    cache: Option<String>,
}

#[log_calls]
fn average_speed(speeds: &[f64]) -> f64 {
    if speeds.is_empty() {
        return 0.0;
    }
    speeds.iter().sum::<f64>() / speeds.len() as f64
}

fn main() {
    println!("{}:", Vehicle::NAME);
    for field in Vehicle::fields() {
        println!("  {}: {}", field.name, field.ty);
    }

    let avg = average_speed(&[62.5, 71.0, 58.5]);
    println!("o'rtacha = {avg:.1}");

    let truck = plate!("01A123BC");
    println!("raqam: {}", truck.as_str());
}
```

`cargo run -p app` ning haqiqiy chiqishi:

```text
Vehicle:
  id: String
  speed_kmh: f64
  route: Vec<u32>
[log] average_speed boshlandi
[log] average_speed tugadi
o'rtacha = 64.0
raqam: 01A123BC
```

### Derive makros qanday ishlaydi

`derive_describe` funksiyasi `DeriveInput` oladi: unda tip nomi (`ident`), generic parametrlar (`generics`) va ma'lumotlar (`data`: struct, enum yoki union) bor. Makros avval kirish shaklini tekshiradi: faqat nomli maydonli struct qabul qilinadi (`let ... else` bilan), qolgani uchun `syn::Error::new_spanned` xato yaratadi. So'ng har maydon uchun `Field { name, ty }` ifodasi `quote!` bilan qurib, ro'yxatga yig'iladi va `#(#entries),*` bilan massivga joylanadi. `input.generics.split_for_impl()` generic'li structlar uchun `impl<T> ... for Nom<T> where ...` qismlarini tayyor beradi. Natija `impl ::fleet_core::Describe for Vehicle { ... }` bo'lib, struct ta'rifining ketidan qo'shiladi.

Tur matni uchun `quote!(#ty).to_string().replace(' ', "")` ishlatildi: token oqimi matnga aylanganda `Vec < u32 >` kabi bo'shliqlar bilan chiqadi, ularni olib tashlash oddiy turlar uchun yetarli (`&'static str` kabi turlarda bu usul buziladi: ularda bo'shliq ma'noga ega). Aniqroq natija kerak bo'lsa, turni o'zingiz formatlashga to'g'ri keladi.

### Helper atributlar

`#[proc_macro_derive(Describe, attributes(describe))]` ning ikkinchi qismi `describe` helper atributini e'lon qiladi. Reference'ga ko'ra helper atributlar **inert**: ular o'zlari hech narsa qilmaydi va faqat derive makrosi o'qishi uchun mavjud. Derive qo'llangan item va uning maydonlarida ishlatiladi. E'lon qilinmasa, kompilyator `describe` ni noma'lum atribut deb rad etadi (`attributes(describe)` ni olib tashlab haqiqiy xabarni oldik):

```text
error: cannot find attribute `describe` in this scope
  --> app/src/main.rs:10:7
   |
10 |     #[describe(skip)]
   |       ^^^^^^^^

error: could not compile `app` (bin "app") due to 1 previous error
```

Makros `Attribute::parse_nested_meta` bilan atribut ichini o'qiydi: `skip` ni taniydi, boshqa so'z uchun `meta.error` bilan xato qaytaradi. Kengaytirilgan kodda ham `#[describe(skip)]` maydon ustida qoladi (quyida ko'rasiz): derive atributni olib tashlamaydi.

### Attribute va function-like makroslar

`log_calls` attribute makros: u **ikki** `TokenStream` oladi: atributning o'z argumentlari (`#[log_calls("nom")]` dagi `"nom"`; argument bo'lmasa `attr` bo'sh) va atribut qo'llangan item. Funksiya `ItemFn` sifatida parse qilinadi, tanasi `parse_quote!` bilan yangi blokka o'raladi va item chiqishda **almashtiriladi**. `(|| #body)()` tanani yopiq funksiyaga (closure) joylaydi: shunda tanadagi `return` faqat closure'dan qaytadi va oxirgi log chop etiladi. Bu usulning cheklovi bor: `async fn` yoki `?` bilan murakkab xato turlari uchun alohida ishlov kerak.

`plate!` function-like makros: qavs ichidagi token'larni `LitStr` sifatida parse qiladi, matnni kompilyatsiya vaqtida tekshiradi va to'g'ri bo'lsa `Plate::new_unchecked("...")` ga kengayadi. Natijada noto'g'ri raqam yozilgan dastur umuman kompilyatsiya bo'lmaydi: bu runtime tekshiruvdan afzal.

## Chuqurroq

### Xatolarni xabar qilish

Reference procedural makroslarda xatoni ikki usul bilan xabar qilish mumkin deydi: `panic!` yoki `compile_error!` chaqiruvi chiqarish. Yaxshi usul ikkinchisi, chunki xato tanlangan `Span` ga bog'lanadi. `syn::Error::new(span, "...")` yoki `new_spanned(token, "...")` yaratib, `into_compile_error()` bilan qaytarasiz. `plate!("1A123BC")` uchun haqiqiy `rustc` xabari:

```text
error: `1A123BC` raqam formatiga mos emas (kutilgan: 01A123BC)
  --> app/src/main.rs:31:24
   |
31 |     let truck = plate!("1A123BC");
   |                        ^^^^^^^^^
```

Strelka aynan foydalanuvchi yozgan literalni ko'rsatmoqda. `enum Status` ga `#[derive(Describe)]` qo'yilsa, xato enum nomiga bog'lanadi:

```text
error: Describe faqat struct uchun derive qilinadi
 --> app/src/main.rs:4:6
  |
4 | enum Status {
  |      ^^^^^^

error: could not compile `app` (bin "app") due to 1 previous error
```

Xato `#[describe(hide)]` (noma'lum parametr) uchun ham o'sha usulda ishlaydi, lekin bu holda derive impl hosil qilmaydi va kompilyator keyin `Vehicle::NAME` topilmadi deb qo'shimcha xatolar ham beradi. Birinchi xabar muhim, qolgani uning oqibati:

```text
error: noma'lum describe parametri; faqat `skip` bor
  --> app/src/main.rs:10:16
   |
10 |     #[describe(hide)]
   |                ^^^^
```

Panic ham xatoga aylanadi: makrosga vaqtincha `assert!(!text.is_empty(), "raqam bo'sh bo'lishi mumkin emas")` qo'shib `plate!("")` yozilsa, kompilyator quyidagini beradi:

```text
error: proc macro panicked
  --> app/src/main.rs:31:17
   |
31 |     let truck = plate!("");
   |                 ^^^^^^^^^^
   |
   = help: message: raqam bo'sh bo'lishi mumkin emas
```

Panic xabari `help: message:` qatorida yashirinib qoladi va butun chaqiruvni belgilaydi. Shuning uchun foydalanuvchi kiritishidagi xatolar uchun `compile_error`, makros ichidagi "bunday bo'lishi mumkin emas" holatlari uchun `expect`/`panic` ishlatiladi.

### Hygiene yo'q

`macro_rules!` dan farqli ravishda (72-dars), procedural makroslar **unhygienic**: Reference ularni chiqish token oqimi chaqiruv joyiga to'g'ridan-to'g'ri yozilgandek ishlaydi deb ta'riflaydi. Chiqarilgan kod tashqi itemlardan ta'sirlanadi va tashqi importlarga ta'sir qiladi. Reference ikki himoyani tavsiya qiladi: kutubxona itemlariga absolyut yo'l (`::std::option::Option`; bizda `::fleet_core::Field` va `::std::println!`) va yordamchi funksiyalarga noyob nom (`__fleet_ichki`). Aks holda foydalanuvchining o'z `Field` nomli tipi sizning makrongizni buzishi mumkin.

### Kengaytmani ko'rish

Procedural makros nima qilganini ko'rish uchun nightly kompilyatorda `cargo +nightly rustc -p app --bin app -- -Zunpretty=expanded` (yoki `cargo expand` vositasi) ishlatiladi. `app` crate'i uchun haqiqiy nightly 1.102 chiqishining muhim qismlari (bo'sh qatorlar olib tashlangan):

```text
impl ::fleet_core::Describe for Vehicle {
    const NAME: &'static str = "Vehicle";
    fn fields() -> &'static [::fleet_core::Field] {
        &[::fleet_core::Field { name: "id", ty: "String" },
                    ::fleet_core::Field { name: "speed_kmh", ty: "f64" },
                    ::fleet_core::Field { name: "route", ty: "Vec<u32>" }]
    }
}

fn average_speed(speeds: &[f64]) -> f64 {
    {
        ::std::io::_print(format_args!("[log] {0} boshlandi\n",
                "average_speed"));
    };
    let result =
        (||
                    {
                        if speeds.is_empty() { return 0.0; }
                        speeds.iter().sum::<f64>() / speeds.len() as f64
                    })();
    {
        ::std::io::_print(format_args!("[log] {0} tugadi\n",
                "average_speed"));
    };
    result
}

// main ichida:
    let truck = ::fleet_core::Plate::new_unchecked("01A123BC");
```

Derive struct ketidan `impl` qo'shgan (`cache` maydoni tashlab ketilgan). `log_calls` esa funksiya tanasini almashtirgan. `plate!` esa oddiy konstruktor chaqiruviga aylangan, tekshiruv kompilyatsiya vaqtida allaqachon bajarilgan. Kengaytmani ko'rish makros xatolarini tuzatishning birinchi qadami.

### Narxi

- **Compile vaqti.** `syn` (ayniqsa `full` feature bilan) va `quote` kompilyatsiyasi sezilarli vaqt oladi, makros crate'i esa har qanday dependent loyihaning kritik yo'liga tushadi. Makroslar sonini va `syn` feature'larini minimal tuting.
- **Xavfsizlik.** Reference: procedural makroslar kompilyator bilan bir xil resurslarga (fayl tizimi, muhit, stdin va stdout) ega va build script'lar bilan bir xil xavfsizlik masalalariga ega. Dependency qo'shish makrosning kodini sizning mashinangizda va CI'da ishga tushirishni anglatadi.
- **Debug.** Kengaytirilgan kod manba faylda ko'rinmaydi, xato xabarlari esa makros muallifi span'larni to'g'ri qo'yganiga bog'liq.
- **Barqarorlik.** Makros chiqishi ham API'ning bir qismi: uni o'zgartirish foydalanuvchilarni buzishi mumkin.

## Misol: kengaytmani qo'lda yozish

Procedural makrosning nima qilishini tushunishning eng yaxshi yo'li: uning chiqishini qo'lda yozib ko'rish. Quyidagi dastur faqat std ishlatadi: `Describe` trait'i, `Field` va `Vehicle` uchun `impl` bevosita yozilgan, aynan `#[derive(Describe)]` hosil qilgan kod. `cache` maydoni (`#[describe(skip)]`) ro'yxatda yo'q. Generic `print_schema<T: Describe>()` esa istalgan "derive qilingan" tip bilan ishlaydi:

```rust run
// proc-macro crate'siz, faqat std: `#[derive(Describe)]` aynan shu kodni hosil qiladi.
#[derive(Debug, PartialEq)]
struct Field {
    name: &'static str,
    ty: &'static str,
}

trait Describe {
    const NAME: &'static str;
    fn fields() -> &'static [Field];
}

#[allow(dead_code)]
struct Vehicle {
    id: String,
    speed_kmh: f64,
    route: Vec<u32>,
    cache: Option<String>, // #[describe(skip)] bilan belgilangan maydon
}

// Makros kengaytmasi (qo'lda yozilgan): maydonlar tartibi va `cache` ning tashlab ketilishi.
impl Describe for Vehicle {
    const NAME: &'static str = "Vehicle";

    fn fields() -> &'static [Field] {
        &[
            Field {
                name: "id",
                ty: "String",
            },
            Field {
                name: "speed_kmh",
                ty: "f64",
            },
            Field {
                name: "route",
                ty: "Vec<u32>",
            },
        ]
    }
}

// Generic funksiya trait orqali istalgan "derive qilingan" tip bilan ishlaydi.
fn print_schema<T: Describe>() {
    println!("{}:", T::NAME);
    for field in T::fields() {
        println!("  {}: {}", field.name, field.ty);
    }
}

fn main() {
    print_schema::<Vehicle>();
    println!("maydonlar soni: {}", Vehicle::fields().len());
}
```

```text
Vehicle:
  id: String
  speed_kmh: f64
  route: Vec<u32>
maydonlar soni: 3
```

Makros ishi shu: `impl` ni har struct uchun qo'lda yozish o'rniga, uni struct ta'rifidan hosil qilish. Maydon qo'shsangiz yoki nomini o'zgartirsangiz, `impl` o'zi yangilanadi va sxema struct bilan hech qachon farq qilmaydi.

## Qachon qo'llamaslik kerak

- **`macro_rules!` yoki oddiy funksiya yetarli bo'lsa.** Procedural makros uchun alohida crate, `syn`/`quote` dependency va compile vaqti kerak. Oddiy takrorlanuvchi kod uchun 72-darsdagi declarative makros yoki generic yetadi.
- **Faqat bir-ikki joyda ishlatiladigan mantiq uchun.** Makrosning narxi (alohida crate, test, xato xabarlari) kam ishlatilganda o'zini oqlamaydi. Avval oddiy kodni yozing, takrorlanish ko'payganda makrosga o'ting.
- **Tayyor crate bo'lsa.** Serializatsiya, CLI argumentlari, xato turlari, builder va ko'p boshqa ehtiyojlar uchun yaxshi sinalgan derive makroslar mavjud (`serde`, `clap`, `thiserror`, `derive_builder`). O'zingiznikini yozish faqat domen-spetsifik ehtiyojda mantiqli.
- **Ishonchsiz manbadan dependency olishda.** Har procedural makros crate'i build vaqtida kod bajaradi. Mashhur va audit qilingan makroslarni afzal ko'ring (`cargo-deny`, `cargo-vet`).
- **Tashqi ma'lumotga bog'liq makroslarda ehtiyot bo'ling.** Fayl o'qiydigan yoki tarmoqqa chiqadigan makros build'ni qaytarilmas va sekin qiladi (`sqlx::query!` bunday: u DB yoki oldindan tayyorlangan metadata talab qiladi).

## Boshqa tillar bilan: Go, TypeScript va Python

Go'da struct maydonlari haqida ma'lumot **runtime**da reflection (`reflect`, struct tag'lar) bilan olinadi, yoki `go generate` bilan tashqi vosita kod yozadi. Rust'da bu ish kompilyatsiya vaqtida, tur tekshiruvidan oldin va reflection xarajatisiz bajariladi, lekin makros crate'i va uning compile vaqti kerak. TypeScript'da tur ma'lumotlari runtime'da o'chib ketadi, shuning uchun sxema kerak bo'lsa runtime kutubxona (masalan Zod) yoki decorator + `reflect-metadata` yoki build bosqichidagi transformer ishlatiladi; Rust derive'i bularning o'rniga to'g'ridan-to'g'ri kompilyatorga o'rnatilgan. Python'dagi decorator'lar va `dataclasses` runtime'da sinfni o'zgartiradi; Rust attribute makrosi esa kodni kompilyatsiya vaqtida o'zgartiradi va natijani `cargo expand` bilan ko'rish mumkin.

## Xulosa

- Procedural makroslar uch xil: function-like (`name!(...)`), derive (`#[derive(Name)]`) va attribute (`#[name]`). Hammasi `TokenStream` oladi va qaytaradi; derive chiqishi item ketidan qo'shiladi, attribute chiqishi itemni almashtiradi.
- Ular alohida `proc-macro = true` crate'da, ildizda `pub fn` sifatida e'lon qilinadi. Odatiy tuzilma: makroslar crate'i, trait va tiplar crate'i (makroslarni qayta eksport qiladi) va ilova.
- `syn` kirishni parse qiladi (`DeriveInput`, `ItemFn`, `LitStr`), `quote!` kodni quradi (`#nom`, `#(#items),*`), `proc_macro2` makrosdan tashqarida test qilishni beradi.
- Helper atributlar `attributes(nom)` bilan e'lon qilinadi va inert; makros ularni `parse_nested_meta` bilan o'qiydi.
- Xatolarni `syn::Error` bilan span'ga bog'lab `into_compile_error()` orqali qaytaring; panic ham xatoga aylanadi, lekin xabari yomonroq.
- Procedural makroslar unhygienic: hosil qilingan kodda absolyut yo'llar (`::std::...`, `::crate_nomi::...`) va noyob yordamchi nomlar ishlating.
- Kengaytmani `cargo +nightly rustc -p app --bin app -- -Zunpretty=expanded` yoki `cargo expand` bilan ko'ring.
- Narxi: compile vaqti, build vaqtida ixtiyoriy kod bajarilishi (build.rs bilan bir xil xavfsizlik masalasi) va debug qiyinligi. Avval oddiy kod, `macro_rules!` yoki tayyor crate'ni sinab ko'ring.
