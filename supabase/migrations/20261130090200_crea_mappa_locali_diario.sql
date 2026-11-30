-- Migrazione: mappa dei tuoi locali in Ricorda (F-30; iterazione 13)
-- Documentazione: docs/DATA_MODEL.md §5.6 (RPC `miei_locali_diario`); regole: R-05 e F-30 (il
-- diario è solo del titolare)
--
-- Security invoker: la RLS di serate_tracker lascia solo le voci di chi chiama e quella di
-- locali solo i locali attivi. Le voci collegate a un evento hanno già il locale dell'evento
-- (trigger private.prepara_serata_tracker); i luoghi scritti a mano non hanno coordinate e
-- restano fuori. Nessun dato di altre persone e nessuna posizione dell'utente.
create or replace function public.miei_locali_diario()
returns table (
  locale_id uuid,
  nome text,
  comune text,
  lat double precision,
  lon double precision,
  serate integer,
  ultima_serata date
)
language sql
stable
security invoker
set search_path = ''
as $$
  select l.id, l.nome, l.comune,
         extensions.st_y(l.posizione::extensions.geometry),
         extensions.st_x(l.posizione::extensions.geometry),
         count(*)::integer,
         max(s.data_serata)
  from public.serate_tracker s
  join public.locali l on l.id = s.locale_id
  where s.utente_id = auth.uid()
  group by l.id, l.nome, l.comune, l.posizione
  order by count(*) desc, max(s.data_serata) desc, l.nome;
$$;

comment on function public.miei_locali_diario() is
  'Locali delle voci del proprio diario, con il numero di serate e l''ultima (F-30, solo il titolare).';

revoke all on function public.miei_locali_diario() from public, anon;
grant execute on function public.miei_locali_diario() to authenticated;
