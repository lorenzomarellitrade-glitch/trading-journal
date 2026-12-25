-- Trading journal 2026-12-25: fascia oraria, 1:2 raggiunto e RR massimo nella raccolta trigger (Lore). Solo tre colonne nuove su journal_osservazione: trade e note non si toccano.
-- Incollare nel SQL Editor di Supabase ed eseguire PRIMA del deploy. Idempotente.
alter table public.journal_osservazione
  add column if not exists ora_fine text,
  add column if not exists esito text check (esito in ('si','no')),        -- 1:2 raggiunto prima dello stop; vuoto = non segnato
  add column if not exists rr_max numeric check (rr_max > 0);              -- RR massimo toccato prima dello stop (4 = 1:4)

-- controllo: colonne 3, osservazioni 0 (o di più se ne hai aggiunte), trade e note come prima
select (select count(*) from information_schema.columns where table_schema='public' and table_name='journal_osservazione' and column_name in ('ora_fine','esito','rr_max')) as colonne,
       (select count(*) from public.journal_osservazione) as osservazioni,
       (select count(*) from public.journal_trade) as trade,
       (select count(*) from public.journal_nota) as note;
