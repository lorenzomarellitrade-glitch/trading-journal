-- Trading journal 2026-12-25: trigger di entrata (Lore).
-- Incollare nel SQL Editor di Supabase ed eseguire PRIMA del deploy. Si può rieseguire: non duplica e non tocca i trade esistenti.
-- Il journal online di adesso continua a funzionare anche dopo.

begin;

-- 1. COPIA DI SICUREZZA di trade e note com'erano prima, in uno schema che l'app non vede.
create schema if not exists backup;
revoke all on schema backup from public, anon, authenticated;
create table if not exists backup.journal_trade_2026_12_25 as select * from public.journal_trade;
create table if not exists backup.journal_nota_2026_12_25  as select * from public.journal_nota;

-- 2. I TRIGGER: contenuti di Lore, modificabili dalla sezione Trigger.
--    punti: ["primo punto", ...] in ordine · varianti: [{"k":"A","t":"nome","ex":["nome precedente"]}, ...]
create table if not exists public.journal_trigger (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome        text not null,
  punti       jsonb not null default '[]',
  varianti    jsonb not null default '[]',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
drop trigger if exists journal_trigger_updated on public.journal_trigger;
create trigger journal_trigger_updated before update on public.journal_trigger
  for each row execute function public.journal_tocca_updated_at();

alter table public.journal_trigger enable row level security;
drop policy if exists "journal_trigger: solo i propri" on public.journal_trigger;
create policy "journal_trigger: solo i propri" on public.journal_trigger
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.journal_trigger from anon;
grant select, insert, update, delete on public.journal_trigger to authenticated;

-- 3. NEL TRADE: una copia del trigger com'era quel giorno. I trade vecchi restano vuoti = "non specificato".
--    {"trigger":id,"nome":"...","punti":[{"t":"...","ok":true}],"tipo":{"k":"A","t":"..."},"note":"...","m1":"percorso immagine"}
--    tipo.k = "+" quando Lore scrive a mano un pattern che non è tra i tipi.
alter table public.journal_trade add column if not exists setup jsonb;

-- 4. Il primo trigger di Lore è stato inserito a mano il 2026-12-25: il testo non sta qui perché il repo è pubblico.

commit;

-- 5. CONTROLLO: "trade_cambiati" e "trade_mancanti" devono essere 0. Vale alla PRIMA esecuzione:
--    più avanti i trade che chiudi o modifichi risultano cambiati rispetto alla copia, ed è giusto così.
select
  (select count(*) from backup.journal_trade_2026_12_25) as trade_nella_copia,
  (select count(*) from public.journal_trade)            as trade_adesso,
  (select count(*) from backup.journal_trade_2026_12_25 b join public.journal_trade t using (id)
     where (to_jsonb(t) - 'setup') is distinct from (to_jsonb(b) - 'setup')) as trade_cambiati,
  (select count(*) from backup.journal_trade_2026_12_25 b
     where not exists (select 1 from public.journal_trade t where t.id = b.id)) as trade_mancanti,
  (select count(*) from public.journal_trigger) as trigger_salvati;
