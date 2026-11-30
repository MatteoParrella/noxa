-- Migrazione: data di pubblicazione degli eventi, per «Nuova» in Scopri (F-01; iterazione 13)
-- Documentazione: docs/DATA_MODEL.md §5.3 (`eventi`, RPC `cerca_eventi`); regole: R-20, R-23
-- (visibilità invariata), R-33 (l'ultima visita resta sul dispositivo).
--
-- `pubblicato_il` è il momento della prima pubblicazione: lo scrive solo il trigger, anche se
-- chi aggiorna l'evento (worker o moderatori) prova a impostarlo. Un evento ripubblicato dopo
-- un annullamento resta con la data della prima pubblicazione.

alter table public.eventi add column if not exists pubblicato_il timestamptz;
comment on column public.eventi.pubblicato_il is
  'Prima pubblicazione dell''evento, scritta dal trigger private.imposta_pubblicato_il (F-01, «Nuova»).';

-- Per gli eventi già pubblicati vale la creazione: senza trigger, per non toccare aggiornato_il.
set local session_replication_role = replica;
update public.eventi set pubblicato_il = creato_il
where stato in ('pubblicato', 'annullato') and pubblicato_il is null;
set local session_replication_role = origin;

create or replace function private.imposta_pubblicato_il()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.pubblicato_il := case when new.stato = 'pubblicato' then now() end;
  elsif old.pubblicato_il is not null then
    new.pubblicato_il := old.pubblicato_il;
  else
    new.pubblicato_il := case when new.stato = 'pubblicato' then now() end;
  end if;
  return new;
end;
$$;

drop trigger if exists eventi_pubblicato_il on public.eventi;
create trigger eventi_pubblicato_il
  before insert or update on public.eventi
  for each row execute function private.imposta_pubblicato_il();

-- La RPC restituisce anche pubblicato_il: cambia il tipo restituito, quindi drop e create.
drop function public.cerca_eventi(double precision, double precision, numeric, date, date, text[],
                                  smallint, boolean);

create function public.cerca_eventi(
  lat double precision default null,
  lon double precision default null,
  raggio_km numeric default null,
  dal date default null,
  al date default null,
  generi text[] default null,
  eta_minima_max smallint default null,
  solo_amici boolean default false
)
returns table (
  id uuid,
  titolo text,
  inizio timestamptz,
  fine timestamptz,
  data_serata date,
  eta_minima smallint,
  eta_minima_dichiarata boolean,
  stato public.stato_evento,
  prezzo_min_centesimi integer,
  generi_evento text[],
  locale_id uuid,
  locale_nome text,
  locale_comune text,
  locale_lat double precision,
  locale_lon double precision,
  distanza_m integer,
  copertina_tipo text,
  copertina_path text,
  copertina_attribuzione text,
  amici_partecipano integer,
  amici_interessati integer,
  amici jsonb,
  mia_partecipazione public.stato_partecipazione_evento,
  copertina_colori jsonb,
  pubblicato_il timestamptz
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  oggi date := ((now() at time zone 'Europe/Rome') - interval '6 hours')::date;
  v_dal date := coalesce(dal, oggi);
  v_al date := coalesce(al, dal, oggi);
  punto extensions.geography;
begin
  if (lat is null) <> (lon is null)
     or lat not between -90 and 90 or lon not between -180 and 180 then
    raise exception using errcode = '22023', message = 'Coordinate non valide.';
  end if;
  if raggio_km is not null and raggio_km not between 1 and 100 then
    raise exception using errcode = '22023', message = 'Distanza non valida.';
  end if;
  if v_al < v_dal or v_al - v_dal > 62 then
    raise exception using errcode = '22023', message = 'Intervallo di date non valido.';
  end if;
  if lat is not null then
    punto := extensions.st_setsrid(extensions.st_makepoint(lon, lat), 4326)::extensions.geography;
  end if;

  -- Prima si scelgono i (al massimo) 300 eventi da restituire, poi si calcolano generi e amici
  -- solo per quelli: con un mese di eventi la ricerca resta sotto gli 800 ms (PRD F-01).
  return query
  with scelti as (
    select e.id
    from public.eventi e
    join public.locali l on l.id = e.locale_id
    where e.data_serata between v_dal and v_al
      and coalesce(e.fine, e.inizio + interval '6 hours') > now()
      and (eta_minima_max is null or e.eta_minima <= eta_minima_max)
      and (generi is null or cardinality(generi) = 0
           or exists (select 1 from public.eventi_generi g
                      where g.evento_id = e.id and g.genere_codice = any (generi)))
      and (punto is null or raggio_km is null
           or extensions.st_dwithin(l.posizione, punto, raggio_km * 1000))
      -- R-67: la RLS lascia solo le partecipazioni visibili degli amici confermati.
      and (not solo_amici
           or exists (select 1 from public.partecipazioni_evento p
                      join public.profili pr on pr.id = p.utente_id
                      where p.evento_id = e.id and p.utente_id <> auth.uid()))
    order by e.inizio, e.titolo, e.id
    limit 300
  )
  select e.id, e.titolo, e.inizio, e.fine, e.data_serata, e.eta_minima,
         e.eta_minima_dichiarata, e.stato, e.prezzo_min_centesimi,
         coalesce((select array_agg(g.genere_codice order by g.genere_codice)
                   from public.eventi_generi g where g.evento_id = e.id), '{}'),
         l.id, l.nome, l.comune,
         extensions.st_y(l.posizione::extensions.geometry),
         extensions.st_x(l.posizione::extensions.geometry),
         case when punto is not null
              then round(extensions.st_distance(l.posizione, punto))::integer end,
         c.tipo, c.percorso, c.attribuzione_copertina,
         coalesce(a.partecipano, 0),
         coalesce(a.interessati, 0),
         coalesce(a.primi, '[]'::jsonb),
         (select p.stato from public.partecipazioni_evento p
          where p.evento_id = e.id and p.utente_id = auth.uid()),
         e.copertina_colori,
         e.pubblicato_il
  from scelti s
  join public.eventi e on e.id = s.id
  join public.locali l on l.id = e.locale_id
  cross join lateral private.copertina_evento(e.id, l.id, l.immagine_path, e.immagine_path,
                                              l.immagine_attribuzione) c
  left join lateral (
    select count(*) filter (where p.stato = 'partecipo')::integer as partecipano,
           count(*) filter (where p.stato = 'interessato')::integer as interessati,
           to_jsonb((array_agg(jsonb_build_object('id', pr.id,
                                                  'nome_visualizzato', pr.nome_visualizzato,
                                                  'avatar_path', case when not pr.avatar_nascosto
                                                                      then pr.avatar_path end,
                                                  'avatar_nascosto', pr.avatar_nascosto,
                                                  'stato', p.stato)
                               order by p.stato desc, pr.nome_visualizzato))[1:3]) as primi
    from public.partecipazioni_evento p
    join public.profili pr on pr.id = p.utente_id
    where p.evento_id = e.id and p.utente_id <> auth.uid()
  ) a on true
  order by e.inizio, e.titolo, e.id;
end;
$$;

revoke all on function private.imposta_pubblicato_il() from public;
revoke all on function public.cerca_eventi(double precision, double precision, numeric, date, date,
                                           text[], smallint, boolean) from public, anon;
grant execute on function public.cerca_eventi(double precision, double precision, numeric, date,
                                              date, text[], smallint, boolean) to authenticated;
