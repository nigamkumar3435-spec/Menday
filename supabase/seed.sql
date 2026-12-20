-- Menday — optional demo data
--
-- 1. Sign in to Menday once so your profile exists.
-- 2. Replace the email below with the email you signed in with.
-- 3. Run this file in the Supabase SQL Editor.
--
-- The tickets and notes are owned by that signed-in account, so they stay
-- inside your own row-level security boundary. Delete them any time in the app.

do $$
declare
  v_user uuid;
  v_lamp uuid;
  v_toaster uuid;
  v_coat uuid;
  v_bike uuid;
begin
  select id into v_user
  from auth.users
  where lower(email) = lower('you@example.com')
  order by created_at
  limit 1;

  if v_user is null then
    raise exception 'No account found for that email. Sign in once, then update the email in seed.sql.';
  end if;

  if exists (select 1 from public.tickets where user_id = v_user) then
    raise notice 'This account already has tickets. Seed skipped.';
    return;
  end if;

  insert into public.tickets (
    user_id, item_name, owner_name, owner_contact, category, issue, status, priority,
    received_on, target_date, diagnosis, resolution_note
  ) values (
    v_user, 'Brass desk lamp', 'Elena Marsh', 'Text 07700 900142', 'electronics',
    'Flickers when switched on and cuts out after a few minutes. The cable near the plug feels loose.',
    'diagnosing', 'high', current_date - 2, current_date + 2,
    'Worn switch contacts and a frayed inner cable. A replacement switch is in the parts drawer.', null
  ) returning id into v_lamp;

  insert into public.tickets (
    user_id, item_name, owner_name, owner_contact, category, issue, status, priority,
    received_on, target_date, diagnosis, resolution_note
  ) values (
    v_user, 'Four-slice toaster', 'Jonah Patel', 'jonah@example.com', 'appliance',
    'The lever will not stay down and the bread barely warms.',
    'ready', 'medium', current_date - 9, current_date,
    'Burnt crumb build-up in the latch and a weak spring.',
    'Cleaned the latch, fitted a new spring and tested three full toasting cycles.'
  ) returning id into v_toaster;

  insert into public.tickets (
    user_id, item_name, owner_name, owner_contact, category, issue, status, priority,
    received_on, target_date, diagnosis, resolution_note
  ) values (
    v_user, 'Wool walking coat', 'Marta Lindqvist', 'Postcard in pocket', 'clothing',
    'The zip teeth have separated near the bottom pocket and the lining seam is open.',
    'waiting_part', 'medium', current_date - 6, current_date + 5,
    'Needs a replacement zip slider and a few minutes at the sewing machine.', null
  ) returning id into v_coat;

  insert into public.tickets (
    user_id, item_name, owner_name, owner_contact, category, issue, status, priority,
    received_on, target_date, diagnosis, resolution_note
  ) values (
    v_user, 'Child''s balance bike', 'Sam Okafor', 'sam@example.com', 'bicycle',
    'The rear tyre will not hold air and the headset feels loose.',
    'collected', 'low', current_date - 16, current_date - 9,
    'Perished valve and a dry headset bearing.',
    'New inner tube, greased and adjusted the headset. Sam tested it in the yard.'
  ) returning id into v_bike;

  insert into public.repair_notes (ticket_id, user_id, body, minutes_spent, created_at) values
    (v_lamp, v_user, 'Opened the base and checked the flex. The outer sheath is split where it enters the plug.', 20, now() - interval '1 day'),
    (v_lamp, v_user, 'Loom has a 3A rocker switch. Reserved one in the parts drawer for Saturday.', 10, now() - interval '4 hours'),
    (v_toaster, v_user, 'Cleared the latch and tested the spring tension. Still sticky on the second slot.', 25, now() - interval '3 days'),
    (v_toaster, v_user, 'Fitted a new spring from the donor box. All four slots latch cleanly and toast evenly.', 30, now() - interval '1 day'),
    (v_coat, v_user, 'Measured the zip: 55 cm metal, chunky teeth. Added a slider to the shopping list.', 15, now() - interval '2 days'),
    (v_bike, v_user, 'Replaced the inner tube, greased and tightened the headset. Rear brake pads still have life left.', 40, now() - interval '8 days');
end $$;
