-- Migrazione: generi preferiti e notifica del weekend (F-01, F-10, F-22; iterazione 13)
-- Documentazione: docs/DATA_MODEL.md §5.1 (profili_privati), §5.1 (notifiche), §5.10
-- (esporta_miei_dati), §8 (job); regole: R-05, R-20, R-23, R-43, R-64
--
-- I generi preferiti stanno in profili_privati: li legge e li cambia solo il titolare, con le
-- policy esistenti (R-05). Il comune di partenza non arriva mai qui: resta sul dispositivo
-- (R-33). La notifica del weekend è disattivata di default, parte al massimo una volta alla
-- settimana e ha un testo di sistema senza nomi (R-43).

-- ---------------------------------------------------------------------------------------------
-- Preferenze in profili_privati
-- ---------------------------------------------------------------------------------------------
alter table public.profili_privati
  add column if not exists generi_preferiti text[] not null default '{}'
    constraint profili_privati_generi_preferiti check (cardinality(generi_preferiti) <= 11),
  add column if not exists notifica_weekend boolean not null default false;

comment on column public.profili_privati.generi_preferiti is
  'Generi musicali scelti dal titolare (codici di generi_musicali, senza ripetizioni): Scopri li mette prima.';
comment on column public.profili_privati.notifica_weekend is
  'Notifica del weekend di Noxa il giovedì alle 18, disattivata di default (F-22, R-43).';

grant update (generi_preferiti, notifica_weekend) on public.profili_privati to authenticated;

-- Solo codici esistenti, senza ripetizioni, in ordine: un array non può avere chiavi esterne.
-- Codice di errore NX064 (apps/web/src/lib/errori.ts).
create or replace function private.verifica_generi_preferiti()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.generi_preferiti is null then
    new.generi_preferiti := '{}';
  end if;
  if exists (select 1 from unnest(new.generi_preferiti) g(codice)
             where not exists (select 1 from public.generi_musicali m where m.codice = g.codice)) then
    raise exception using errcode = 'NX064', message = 'Genere musicale sconosciuto.';
  end if;
  new.generi_preferiti := coalesce((select array_agg(distinct g.codice order by g.codice)
                                    from unnest(new.generi_preferiti) g(codice)), '{}');
  return new;
end;
$$;

drop trigger if exists profili_privati_verifica_generi on public.profili_privati;
create trigger profili_privati_verifica_generi
  before insert or update of generi_preferiti on public.profili_privati
  for each row execute function private.verifica_generi_preferiti();

-- ---------------------------------------------------------------------------------------------
-- Notifica `weekend_pronto`
-- ---------------------------------------------------------------------------------------------
alter table public.notifiche drop constraint notifiche_tipo;
alter table public.notifiche add constraint notifiche_tipo check (tipo in (
  'richiesta_amicizia', 'amicizia_accettata', 'invito_gruppo', 'nuova_serata',
  'aggiornamento_serata', 'checkin_amico', 'ritorno_avviato', 'ritorno_allerta',
  'ritorno_arrivato', 'esito_moderazione', 'rimozione_gruppo', 'badge_ottenuto',
  'riepilogo_pronto', 'weekend_pronto'));

-- Serate visibili a una persona tra venerdì e domenica del weekend che contiene `giorno` (o
-- del successivo, se `giorno` è da lunedì a giovedì). Stesse regole della RLS: età per
-- entrare (R-20) e niente alcol ai minorenni (R-23).
create or replace function private.serate_weekend_visibili(utente uuid, giorno date)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  with weekend as (
    -- isodow: lunedì 1 … domenica 7. Il venerdì della settimana di `giorno`, o oggi se è
    -- già sabato o domenica (si guarda il resto del weekend).
    select case when extract(isodow from giorno) >= 6 then giorno
                else giorno + (5 - extract(isodow from giorno))::integer end as dal,
           giorno + (7 - extract(isodow from giorno))::integer as al
  )
  select count(*)::integer
  from public.eventi e, weekend w
  where e.data_serata between w.dal and w.al
    and e.stato = 'pubblicato'
    and e.eta_minima <= coalesce(private.eta_di(utente), 0)
    and (not e.riferimenti_alcol or not private.e_minorenne(utente));
$$;

-- Job del giovedì: una notifica a chi l'ha attivata, con almeno una serata da vedere, un
-- account attivo e nessuna notifica del weekend negli ultimi 6 giorni. pg_cron lavora in UTC:
-- il job parte alle 16 e alle 17 UTC e scrive solo quando a Roma sono le 18 (ora legale
-- compresa). `adesso` serve ai test. Restituisce il numero di notifiche create.
create or replace function private.notifica_weekend(adesso timestamptz default now())
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  locale timestamp := adesso at time zone 'Europe/Rome';
  creati integer;
begin
  if extract(isodow from locale) <> 4 or extract(hour from locale) <> 18 then
    return 0;
  end if;
  insert into public.notifiche (utente_id, tipo, dati, creata_il)
  select pp.utente_id, 'weekend_pronto',
         jsonb_build_object('settimana', to_char(locale::date, 'IYYY-"W"IW')), adesso
  from public.profili_privati pp
  join public.profili p on p.id = pp.utente_id
  where pp.notifica_weekend
    and p.stato_account = 'attivo'
    and not exists (select 1 from public.notifiche n
                    where n.utente_id = pp.utente_id and n.tipo = 'weekend_pronto'
                      and n.creata_il > adesso - interval '6 days')
    and private.serate_weekend_visibili(pp.utente_id, locale::date) > 0;
  get diagnostics creati = row_count;
  return creati;
end;
$$;

-- Chi spegne la notifica non riceve più quella della settimana, se non l'ha ancora aperta.
create or replace function private.togli_notifica_weekend()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.notifica_weekend and not new.notifica_weekend then
    delete from public.notifiche n
    where n.utente_id = new.utente_id and n.tipo = 'weekend_pronto' and n.letta_il is null;
  end if;
  return null;
end;
$$;

drop trigger if exists profili_privati_togli_notifica_weekend on public.profili_privati;
create trigger profili_privati_togli_notifica_weekend
  after update of notifica_weekend on public.profili_privati
  for each row execute function private.togli_notifica_weekend();

select cron.schedule('notifica-weekend', '0 16,17 * * 4', $$select private.notifica_weekend()$$);

-- ---------------------------------------------------------------------------------------------
-- Esportazione dei dati (R-64): si aggiungono le preferenze
-- ---------------------------------------------------------------------------------------------
create or replace function public.esporta_miei_dati()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  io uuid := auth.uid();
begin
  return private.esporta_dati_vivi() || jsonb_build_object(
    'badge', coalesce((
      select jsonb_agg(jsonb_build_object('codice', b.badge_codice, 'nome', c.nome,
                                          'ottenuto_il', b.ottenuto_il)
                       order by b.ottenuto_il)
      from public.badge_utente b join public.badge c on c.codice = b.badge_codice
      where b.utente_id = io), '[]'::jsonb),
    'riepiloghi_annuali', coalesce((
      select jsonb_agg(jsonb_build_object('anno', r.anno, 'dati', r.dati,
                                          'generato_il', r.generato_il)
                       order by r.anno)
      from public.riepiloghi_annuali r where r.utente_id = io), '[]'::jsonb),
    -- Avviso di inattività (SAFETY_PRIVACY.md §10), se c'è: solo la data.
    'avviso_inattivita', (select jsonb_build_object('avvisato_il', a.avvisato_il)
                          from private.avvisi_inattivita a where a.utente_id = io),
    -- Preferenze di Scopri (iterazione 13); il comune di partenza è solo sul dispositivo.
    'preferenze', (select jsonb_build_object('generi_preferiti', to_jsonb(pp.generi_preferiti),
                                             'notifica_weekend', pp.notifica_weekend)
                   from public.profili_privati pp where pp.utente_id = io)
  );
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- Permessi delle funzioni
-- ---------------------------------------------------------------------------------------------
revoke all on function private.verifica_generi_preferiti() from public;
revoke all on function private.serate_weekend_visibili(uuid, date) from public;
revoke all on function private.notifica_weekend(timestamptz) from public;
revoke all on function private.togli_notifica_weekend() from public;
revoke all on function public.esporta_miei_dati() from public, anon;
grant execute on function public.esporta_miei_dati() to authenticated;
