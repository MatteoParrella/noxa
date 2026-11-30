-- Preferenze in profili_privati, notifica del weekend, eventi.pubblicato_il e
-- miei_locali_diario (DATA_MODEL.md §5.1, §5.3, §5.6, §8; iterazione 13).
-- Regole: R-05 (solo il titolare), R-20 e R-23 (serate visibili), R-43 (notifica facoltativa,
-- al massimo una alla settimana), R-64 (esportazione). Funzioni: verifica_generi_preferiti,
-- serate_weekend_visibili, notifica_weekend, togli_notifica_weekend, imposta_pubblicato_il.
begin;
select plan(82);

-- ---------------------------------------------------------------------------------------------
-- Preferenze: ogni età del seed legge e cambia solo le proprie (R-05)
-- ---------------------------------------------------------------------------------------------
select tests.autentica_come('minore_14');
select is(
  (select notifica_weekend from public.profili_privati where utente_id = tests.id('minore_14')), false,
  'minore_14: la notifica del weekend è disattivata di default');
select lives_ok(
  $$ update public.profili_privati set generi_preferiti = '{techno,house,techno}', notifica_weekend = true
     where utente_id = tests.id('minore_14') $$,
  'minore_14: cambia i propri generi preferiti e la notifica');
select is(
  (select generi_preferiti from public.profili_privati where utente_id = tests.id('minore_14')),
  '{house,techno}'::text[], 'minore_14: i generi sono salvati senza ripetizioni e in ordine');
select is_empty(
  $$ select 1 from public.profili_privati where utente_id = tests.id('adulto_21') $$,
  'minore_14: non vede le preferenze di adulto_21');
select results_eq(
  $$ with cambiati as (update public.profili_privati set generi_preferiti = '{latino}'
                       where utente_id = tests.id('adulto_21') returning 1)
     select count(*)::integer from cambiati $$,
  $$ values (0) $$, 'minore_14: non cambia le preferenze di adulto_21');
select tests.autentica_come('moderatore_senza_mfa');
select is(
  (select notifica_weekend from public.profili_privati where utente_id = tests.id('moderatore_senza_mfa')), false,
  'moderatore_senza_mfa: la notifica del weekend è disattivata di default');
select is_empty(
  $$ select 1 from public.profili_privati where utente_id = tests.id('minore_14') $$,
  'moderatore_senza_mfa: non vede le preferenze di minore_14');
select results_eq(
  $$ with cambiati as (update public.profili_privati set generi_preferiti = '{latino}'
                       where utente_id = tests.id('minore_14') returning 1)
     select count(*)::integer from cambiati $$,
  $$ values (0) $$, 'moderatore_senza_mfa: non cambia le preferenze di minore_14');

select tests.autentica_come('minore_15');
select is(
  (select notifica_weekend from public.profili_privati where utente_id = tests.id('minore_15')), false,
  'minore_15: la notifica del weekend è disattivata di default');
select lives_ok(
  $$ update public.profili_privati set generi_preferiti = '{techno,house,techno}', notifica_weekend = true
     where utente_id = tests.id('minore_15') $$,
  'minore_15: cambia i propri generi preferiti e la notifica');
select is(
  (select generi_preferiti from public.profili_privati where utente_id = tests.id('minore_15')),
  '{house,techno}'::text[], 'minore_15: i generi sono salvati senza ripetizioni e in ordine');
select is_empty(
  $$ select 1 from public.profili_privati where utente_id = tests.id('adulto_21') $$,
  'minore_15: non vede le preferenze di adulto_21');
select results_eq(
  $$ with cambiati as (update public.profili_privati set generi_preferiti = '{latino}'
                       where utente_id = tests.id('adulto_21') returning 1)
     select count(*)::integer from cambiati $$,
  $$ values (0) $$, 'minore_15: non cambia le preferenze di adulto_21');
select tests.autentica_come('minore_16');
select is(
  (select notifica_weekend from public.profili_privati where utente_id = tests.id('minore_16')), false,
  'minore_16: la notifica del weekend è disattivata di default');
select lives_ok(
  $$ update public.profili_privati set generi_preferiti = '{techno,house,techno}', notifica_weekend = true
     where utente_id = tests.id('minore_16') $$,
  'minore_16: cambia i propri generi preferiti e la notifica');
select is(
  (select generi_preferiti from public.profili_privati where utente_id = tests.id('minore_16')),
  '{house,techno}'::text[], 'minore_16: i generi sono salvati senza ripetizioni e in ordine');
select is_empty(
  $$ select 1 from public.profili_privati where utente_id = tests.id('adulto_21') $$,
  'minore_16: non vede le preferenze di adulto_21');
select results_eq(
  $$ with cambiati as (update public.profili_privati set generi_preferiti = '{latino}'
                       where utente_id = tests.id('adulto_21') returning 1)
     select count(*)::integer from cambiati $$,
  $$ values (0) $$, 'minore_16: non cambia le preferenze di adulto_21');
select tests.autentica_come('minore_17');
select is(
  (select notifica_weekend from public.profili_privati where utente_id = tests.id('minore_17')), false,
  'minore_17: la notifica del weekend è disattivata di default');
select lives_ok(
  $$ update public.profili_privati set generi_preferiti = '{techno,house,techno}', notifica_weekend = true
     where utente_id = tests.id('minore_17') $$,
  'minore_17: cambia i propri generi preferiti e la notifica');
select is(
  (select generi_preferiti from public.profili_privati where utente_id = tests.id('minore_17')),
  '{house,techno}'::text[], 'minore_17: i generi sono salvati senza ripetizioni e in ordine');
select is_empty(
  $$ select 1 from public.profili_privati where utente_id = tests.id('adulto_21') $$,
  'minore_17: non vede le preferenze di adulto_21');
select results_eq(
  $$ with cambiati as (update public.profili_privati set generi_preferiti = '{latino}'
                       where utente_id = tests.id('adulto_21') returning 1)
     select count(*)::integer from cambiati $$,
  $$ values (0) $$, 'minore_17: non cambia le preferenze di adulto_21');
select tests.autentica_come('adulto_18');
select is(
  (select notifica_weekend from public.profili_privati where utente_id = tests.id('adulto_18')), false,
  'adulto_18: la notifica del weekend è disattivata di default');
select lives_ok(
  $$ update public.profili_privati set generi_preferiti = '{techno,house,techno}', notifica_weekend = true
     where utente_id = tests.id('adulto_18') $$,
  'adulto_18: cambia i propri generi preferiti e la notifica');
select is(
  (select generi_preferiti from public.profili_privati where utente_id = tests.id('adulto_18')),
  '{house,techno}'::text[], 'adulto_18: i generi sono salvati senza ripetizioni e in ordine');
select is_empty(
  $$ select 1 from public.profili_privati where utente_id = tests.id('adulto_21') $$,
  'adulto_18: non vede le preferenze di adulto_21');
select results_eq(
  $$ with cambiati as (update public.profili_privati set generi_preferiti = '{latino}'
                       where utente_id = tests.id('adulto_21') returning 1)
     select count(*)::integer from cambiati $$,
  $$ values (0) $$, 'adulto_18: non cambia le preferenze di adulto_21');
select tests.autentica_come('adulto_20');
select is(
  (select notifica_weekend from public.profili_privati where utente_id = tests.id('adulto_20')), false,
  'adulto_20: la notifica del weekend è disattivata di default');
select lives_ok(
  $$ update public.profili_privati set generi_preferiti = '{techno,house,techno}', notifica_weekend = true
     where utente_id = tests.id('adulto_20') $$,
  'adulto_20: cambia i propri generi preferiti e la notifica');
select is(
  (select generi_preferiti from public.profili_privati where utente_id = tests.id('adulto_20')),
  '{house,techno}'::text[], 'adulto_20: i generi sono salvati senza ripetizioni e in ordine');
select is_empty(
  $$ select 1 from public.profili_privati where utente_id = tests.id('adulto_21') $$,
  'adulto_20: non vede le preferenze di adulto_21');
select results_eq(
  $$ with cambiati as (update public.profili_privati set generi_preferiti = '{latino}'
                       where utente_id = tests.id('adulto_21') returning 1)
     select count(*)::integer from cambiati $$,
  $$ values (0) $$, 'adulto_20: non cambia le preferenze di adulto_21');
select tests.autentica_come('adulto_21');
select is(
  (select notifica_weekend from public.profili_privati where utente_id = tests.id('adulto_21')), false,
  'adulto_21: la notifica del weekend è disattivata di default');
select lives_ok(
  $$ update public.profili_privati set generi_preferiti = '{techno,house,techno}', notifica_weekend = true
     where utente_id = tests.id('adulto_21') $$,
  'adulto_21: cambia i propri generi preferiti e la notifica');
select is(
  (select generi_preferiti from public.profili_privati where utente_id = tests.id('adulto_21')),
  '{house,techno}'::text[], 'adulto_21: i generi sono salvati senza ripetizioni e in ordine');
select is_empty(
  $$ select 1 from public.profili_privati where utente_id = tests.id('minore_14') $$,
  'adulto_21: non vede le preferenze di minore_14');
select results_eq(
  $$ with cambiati as (update public.profili_privati set generi_preferiti = '{latino}'
                       where utente_id = tests.id('minore_14') returning 1)
     select count(*)::integer from cambiati $$,
  $$ values (0) $$, 'adulto_21: non cambia le preferenze di minore_14');
select tests.autentica_come('moderatore');
select is(
  (select notifica_weekend from public.profili_privati where utente_id = tests.id('moderatore')), false,
  'moderatore: la notifica del weekend è disattivata di default');
select lives_ok(
  $$ update public.profili_privati set generi_preferiti = '{techno,house,techno}', notifica_weekend = true
     where utente_id = tests.id('moderatore') $$,
  'moderatore: cambia i propri generi preferiti e la notifica');
select is(
  (select generi_preferiti from public.profili_privati where utente_id = tests.id('moderatore')),
  '{house,techno}'::text[], 'moderatore: i generi sono salvati senza ripetizioni e in ordine');
select is_empty(
  $$ select 1 from public.profili_privati where utente_id = tests.id('adulto_21') $$,
  'moderatore: non vede le preferenze di adulto_21');
select results_eq(
  $$ with cambiati as (update public.profili_privati set generi_preferiti = '{latino}'
                       where utente_id = tests.id('adulto_21') returning 1)
     select count(*)::integer from cambiati $$,
  $$ values (0) $$, 'moderatore: non cambia le preferenze di adulto_21');

select tests.autentica_come('minore_15');

select throws_ok(
  $$ update public.profili_privati set generi_preferiti = '{techno,birra}'
     where utente_id = tests.id('minore_15') $$,
  'NX064', null, 'Un genere che non esiste è rifiutato');
select throws_ok(
  $$ update public.profili_privati
     set generi_preferiti = '{techno,house,hip_hop,reggaeton,commerciale,latino,drum_and_bass,elettronica,indie,live,altro,vino}'
     where utente_id = tests.id('minore_15') $$,
  'NX064', null, 'Un elenco con un genere sconosciuto è rifiutato tutto');
select lives_ok(
  $$ update public.profili_privati set generi_preferiti = '{}' where utente_id = tests.id('minore_15') $$,
  'Si possono togliere tutti i generi');
select throws_ok(
  $$ update public.profili_privati set data_nascita = '2000-01-01' where utente_id = tests.id('minore_15') $$,
  '42501', null, 'R-02: la data di nascita resta non modificabile');
select is(
  (select public.esporta_miei_dati() -> 'preferenze'),
  '{"generi_preferiti": [], "notifica_weekend": true}'::jsonb,
  'R-64: l''esportazione contiene le preferenze');
select tests.esci();
select is(
  (select count(*)::integer from public.profili_privati
   where generi_preferiti <> '{}' or notifica_weekend),
  8, 'Le modifiche degli altri non hanno toccato nessuna riga in più');

-- ---------------------------------------------------------------------------------------------
-- Notifica del weekend: giovedì 3 gennaio 2030 alle 18 a Roma (17 UTC)
-- ---------------------------------------------------------------------------------------------
-- Una serata 18+ di venerdì, una 16+ con alcol di sabato, una 16+ senza alcol di domenica e
-- una 14+ del lunedì dopo, fuori dal weekend.
insert into public.eventi (id, locale_id, titolo, inizio, eta_minima, eta_minima_dichiarata,
                           riferimenti_alcol, stato)
values
  ('00000000-0000-4000-8000-0000000013e1', '00000000-0000-4000-8000-00000000c001', 'Venerdì 18+',
   '2030-01-04 23:00+01', 18, true, false, 'pubblicato'),
  ('00000000-0000-4000-8000-0000000013e2', '00000000-0000-4000-8000-00000000c002', 'Sabato con alcol',
   '2030-01-05 22:00+01', 16, true, true, 'pubblicato'),
  ('00000000-0000-4000-8000-0000000013e3', '00000000-0000-4000-8000-00000000c002', 'Domenica 16+',
   '2030-01-06 18:00+01', 16, true, false, 'pubblicato'),
  ('00000000-0000-4000-8000-0000000013e4', '00000000-0000-4000-8000-00000000c002', 'Lunedì 14+',
   '2030-01-07 21:00+01', 14, true, false, 'pubblicato');
-- Notifica attiva per tutti tranne adulto_20.
update public.profili_privati set notifica_weekend = (utente_id <> tests.id('adulto_20'));

select is(private.serate_weekend_visibili(tests.id('minore_14'), '2030-01-03'), 0,
  'R-20, R-23: per chi ha 14 anni nessuna serata del weekend è visibile');
select is(private.serate_weekend_visibili(tests.id('minore_17'), '2030-01-03'), 1,
  'R-23: a 17 anni la serata con alcol non conta');
select is(private.serate_weekend_visibili(tests.id('adulto_18'), '2030-01-03'), 3,
  'A 18 anni contano le tre serate del weekend e non quella del lunedì');
select is(private.serate_weekend_visibili(tests.id('adulto_18'), '2030-01-05'), 2,
  'Di sabato contano solo sabato e domenica');
select is(private.notifica_weekend('2030-01-03 16:10+00'), 0,
  'Alle 17 a Roma il job non scrive nulla');
select is(private.notifica_weekend('2030-01-02 17:10+00'), 0,
  'Di mercoledì il job non scrive nulla');
select is(private.notifica_weekend('2030-01-03 17:10+00'), 6,
  'Giovedì alle 18 la notifica arriva a chi l''ha attivata e ha serate da vedere');
select bag_eq(
  $$ select p.username::text from public.notifiche n join public.profili p on p.id = n.utente_id
     where n.tipo = 'weekend_pronto' $$,
  $$ values ('minore_16'), ('minore_17'), ('adulto_18'), ('adulto_21'), ('moderatore'),
            ('moderatore_senza_mfa') $$,
  'Niente a chi ha 14 anni senza serate né a chi non l''ha attivata');
-- minore_15 ha 15 anni: la serata 16+ non è sua.
select is(private.serate_weekend_visibili(tests.id('minore_15'), '2030-01-03'), 0,
  'A 15 anni nessuna serata del weekend è visibile');
select is(
  (select n.dati from public.notifiche n where n.tipo = 'weekend_pronto' limit 1),
  '{"settimana": "2030-W01"}'::jsonb, 'R-43: la notifica contiene solo la settimana');
select is(private.notifica_weekend('2030-01-03 17:30+00'), 0,
  'R-43: al massimo una notifica alla settimana');
insert into public.eventi (id, locale_id, titolo, inizio, eta_minima, eta_minima_dichiarata, stato)
values ('00000000-0000-4000-8000-0000000013e6', '00000000-0000-4000-8000-00000000c002',
        'Luglio 14+', '2030-07-06 21:00+02', 14, true, 'pubblicato');
select is(private.notifica_weekend('2030-07-04 16:10+00'), 8,
  'Con l''ora legale il job scrive alle 16 UTC, le 18 a Roma (tutti tranne chi l''ha spenta)');

select tests.autentica_come('adulto_21');
select lives_ok(
  $$ update public.profili_privati set notifica_weekend = false where utente_id = tests.id('adulto_21') $$,
  'Si spegne la notifica');
select is_empty(
  $$ select 1 from public.notifiche where tipo = 'weekend_pronto' and letta_il is null $$,
  'Spegnendola sparisce la notifica non ancora letta');
select tests.esci();
select ok(exists (select 1 from cron.job where jobname = 'notifica-weekend' and schedule = '0 16,17 * * 4'),
  'Job notifica-weekend pianificato il giovedì alle 16 e alle 17 UTC');

-- ---------------------------------------------------------------------------------------------
-- eventi.pubblicato_il
-- ---------------------------------------------------------------------------------------------
select isnt((select pubblicato_il from public.eventi where id = '00000000-0000-4000-8000-0000000013e1'),
  null, 'Un evento inserito pubblicato ha la data di pubblicazione');
insert into public.eventi (id, locale_id, titolo, inizio, stato, pubblicato_il)
values ('00000000-0000-4000-8000-0000000013e5', '00000000-0000-4000-8000-00000000c001',
        'In revisione', '2030-01-04 22:00+01', 'in_revisione', '2020-01-01');
select is((select pubblicato_il from public.eventi where id = '00000000-0000-4000-8000-0000000013e5'),
  null, 'Un evento in revisione non ha data di pubblicazione, anche se chi scrive la imposta');
update public.eventi set stato = 'pubblicato' where id = '00000000-0000-4000-8000-0000000013e5';
select ok((select pubblicato_il >= now() - interval '1 minute' from public.eventi
            where id = '00000000-0000-4000-8000-0000000013e5'),
  'Alla pubblicazione la data è quella del momento');
update public.eventi set pubblicato_il = '2020-01-01', stato = 'annullato'
where id = '00000000-0000-4000-8000-0000000013e5';
select ok((select pubblicato_il >= now() - interval '1 minute' from public.eventi
            where id = '00000000-0000-4000-8000-0000000013e5'),
  'La data della prima pubblicazione non si cambia');
select tests.autentica_come('adulto_21');
select ok(
  (select bool_and(pubblicato_il is not null)
   from public.cerca_eventi(dal => '2030-01-04', al => '2030-01-06')),
  'cerca_eventi restituisce la data di pubblicazione');
select tests.esci();

-- ---------------------------------------------------------------------------------------------
-- miei_locali_diario: solo il titolare, solo locali visibili
-- ---------------------------------------------------------------------------------------------
insert into public.serate_tracker (utente_id, data_serata, locale_id) values
  (tests.id('adulto_20'), '2025-03-01', '00000000-0000-4000-8000-00000000c001'),
  (tests.id('adulto_20'), '2025-04-01', '00000000-0000-4000-8000-00000000c004'),
  (tests.id('minore_17'), '2025-05-03', '00000000-0000-4000-8000-00000000c002');
-- Serata collegata a un evento passato del seed (Indie al Binario, locale c001).
insert into public.serate_tracker (utente_id, data_serata, evento_id) values
  (tests.id('adulto_20'), '2025-01-01', '00000000-0000-4000-8000-00000000e101');
insert into public.serate_tracker (utente_id, data_serata, nome_locale_libero) values
  (tests.id('adulto_20'), '2025-06-01', 'Da Marco');
select tests.autentica_come('adulto_20');
select results_eq(
  $$ select locale_id, serate from public.miei_locali_diario() $$,
  $$ values ('00000000-0000-4000-8000-00000000c001'::uuid, 2),
            ('00000000-0000-4000-8000-00000000c004'::uuid, 1) $$,
  'Il titolare vede i suoi locali, anche dalle serate collegate a un evento, senza i luoghi scritti a mano');
select is((select ultima_serata from public.miei_locali_diario()
           where locale_id = '00000000-0000-4000-8000-00000000c004'), '2025-04-01'::date,
  'Con la data dell''ultima serata');
select ok((select bool_and(lat between 45 and 46 and lon between 8 and 10)
            from public.miei_locali_diario()), 'Con le coordinate del locale');
select tests.esci();
update public.locali set attivo = false where id = '00000000-0000-4000-8000-00000000c004';
select tests.autentica_come('adulto_20');
select is((select count(*)::integer from public.miei_locali_diario()), 1,
  'Un locale disattivato non compare');
select tests.autentica_come('minore_17');
select results_eq(
  $$ select locale_id, serate from public.miei_locali_diario() $$,
  $$ values ('00000000-0000-4000-8000-00000000c002'::uuid, 1) $$,
  'Ognuno vede solo i locali del proprio diario');
select tests.autentica_come('minore_14');
select is_empty($$ select 1 from public.miei_locali_diario() $$,
  'minore_14: non vede i locali del diario di altri');
select tests.autentica_come('minore_15');
select is_empty($$ select 1 from public.miei_locali_diario() $$,
  'minore_15: non vede i locali del diario di altri');
select tests.autentica_come('minore_16');
select is_empty($$ select 1 from public.miei_locali_diario() $$,
  'minore_16: non vede i locali del diario di altri');
select tests.autentica_come('adulto_18');
select is_empty($$ select 1 from public.miei_locali_diario() $$,
  'adulto_18: non vede i locali del diario di altri');
select tests.autentica_come('moderatore_senza_mfa');
select is_empty($$ select 1 from public.miei_locali_diario() $$,
  'R-69: moderatore_senza_mfa non vede i locali del diario di altri');
select tests.autentica_come('adulto_21');
select is_empty($$ select 1 from public.miei_locali_diario() $$,
  'adulto_21: non vede i locali del diario di altri');
select tests.autentica_come('moderatore');
select is_empty($$ select 1 from public.miei_locali_diario() $$,
  'R-69: moderatore non vede i locali del diario di altri');
select tests.esci();
select is_empty(
  $$ select 1 from information_schema.role_routine_grants
     where routine_name = 'miei_locali_diario' and grantee = 'anon' $$,
  'R-07: miei_locali_diario non è eseguibile senza account');

select * from finish();
rollback;
