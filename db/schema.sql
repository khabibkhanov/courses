-- Idempotent sxema: har build'da (DATABASE_URL bo'lsa) scripts/migrate.ts ishga tushiradi.

-- Dars oxiridagi baho. Bitta qurilma bitta darsga bitta baho beradi, keyin o'zgartirishi mumkin.
create table if not exists lesson_rating (
  course      text        not null,
  lesson      integer     not null,
  device_id   uuid        not null,
  stars       smallint    not null check (stars between 1 and 5),
  tags        text[]      not null default '{}',
  comment     text        check (char_length(comment) <= 1000),
  ip_hash     text        not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (course, lesson, device_id)
);

create index if not exists lesson_rating_ip_recent on lesson_rating (ip_hash, updated_at);

-- Matndan belgilangan joyga izoh. Joy pozitsiya bilan emas, matn bilan saqlanadi
-- (W3C Web Annotation TextQuoteSelector uslubi): quote + oldingi/keyingi kontekst + bo'lim.
create table if not exists lesson_feedback (
  id           bigint generated always as identity primary key,
  course       text        not null,
  lesson       integer     not null,
  kind         text        not null check (kind in ('wrong', 'unclear', 'typo', 'suggestion')),
  quote        text        not null check (char_length(quote) between 1 and 500),
  prefix       text        not null default '' check (char_length(prefix) <= 64),
  suffix       text        not null default '' check (char_length(suffix) <= 64),
  section      text        check (char_length(section) <= 200),
  comment      text        check (char_length(comment) <= 1000),
  lesson_hash  text        not null,
  status       text        not null default 'new' check (status in ('new', 'fixed', 'rejected')),
  device_id    uuid        not null,
  ip_hash      text        not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists lesson_feedback_status on lesson_feedback (status, course, lesson);
create index if not exists lesson_feedback_ip_recent on lesson_feedback (ip_hash, created_at);

-- GitHub Issues: fikr qaysi issue'ga tushgani (src/lib/feedback-issues.ts). Bir xil joyga
-- tushgan izohlar bitta issue'ni bo'lishadi; baho esa qurilma bo'yicha bitta issue.
alter table lesson_feedback add column if not exists github_issue integer;
alter table lesson_rating add column if not exists github_issue integer;

-- Admin: bitta foydalanuvchi. Birinchi kirishda "admin" + ADMIN_PASSWORD env bilan yaratiladi,
-- keyin login va parol /admin/sozlamalar'da o'zgartiriladi.
create table if not exists admin_user (
  id             integer     primary key default 1 check (id = 1),
  username       text        not null check (char_length(username) between 3 and 64),
  password_hash  text        not null,
  updated_at     timestamptz not null default now()
);

-- Sessiya: cookie'da tasodifiy token, bazada faqat uning sha256 hash'i.
create table if not exists admin_session (
  token_hash  text        primary key,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);

-- Noto'g'ri kirish urinishlari: parolni terib topishni sekinlatish uchun.
create table if not exists admin_login_attempt (
  ip_hash  text        not null,
  at       timestamptz not null default now()
);
create index if not exists admin_login_attempt_ip on admin_login_attempt (ip_hash, at);

-- Qo'llangan dars raqamlash qadamlari (src/lib/renumber.ts, src/lib/renumber-db.ts): har qadam bir marta.
create table if not exists lesson_renumber (
  course      text        not null,
  step        text        not null,
  applied_at  timestamptz not null default now(),
  primary key (course, step)
);

-- Qator qaysi raqamlash qadamida yozilgan (null: birinchi qadamdan oldin). renumber-db.ts faqat eski qatorlarni ko'chiradi,
-- shuning uchun preview yoki yangi kod yangi raqam bilan yozgan qator ikkinchi marta siljimaydi.
alter table lesson_rating add column if not exists numbering text;
alter table lesson_feedback add column if not exists numbering text;
