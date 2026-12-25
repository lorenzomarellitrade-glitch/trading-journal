-- Trading journal 2026-12-25: la raccolta trigger (Lore). Una chat dove incollo quello che vedo sul grafico, staccata dai trade.
-- Incollare nel SQL Editor di Supabase ed eseguire PRIMA del deploy. Idempotente. Crea solo una tabella nuova: trade e note non si toccano.
begin;

create table if not exists public.journal_osservazione (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data        date not null,
  ora         text,
  testo       text not null default '',
  immagini    text[] not null default '{}',
  tipo        text,                -- la lettera del tipo in journal_trigger.varianti; vuoto = non ancora segnato
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists journal_osservazione_user_data on public.journal_osservazione (user_id, data);

create or replace trigger journal_osservazione_updated before update on public.journal_osservazione
  for each row execute function public.journal_tocca_updated_at();

-- ognuno vede solo le proprie
alter table public.journal_osservazione enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'journal_osservazione') then
    create policy "journal_osservazione: solo le proprie" on public.journal_osservazione
      for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
  end if;
end $$;
revoke all on public.journal_osservazione from anon;
grant select, insert, update, delete on public.journal_osservazione to authenticated;

commit;

-- controllo: osservazioni 0, trade 23 (o di più se ne hai aggiunti), trade_con_trigger 0, trigger 1
select (select count(*) from public.journal_osservazione) as osservazioni,
       (select count(*) from public.journal_trade) as trade,
       (select count(*) from public.journal_trade where setup is not null) as trade_con_trigger,
       (select count(*) from public.journal_trigger) as trigger;
