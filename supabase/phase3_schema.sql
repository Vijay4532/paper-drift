create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters(id) on delete cascade,
  city text not null,
  country text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists replies_letter_id_created_at_idx
  on public.replies (letter_id, created_at asc);

grant usage on schema public to anon, authenticated;
grant select, insert on table public.replies to anon, authenticated;

alter table public.replies enable row level security;

drop policy if exists "Allow public read access to replies" on public.replies;
drop policy if exists "Allow public insert access to replies" on public.replies;

create policy "Allow public read access to replies"
  on public.replies
  for select
  to anon, authenticated
  using (true);

create policy "Allow public insert access to replies"
  on public.replies
  for insert
  to anon, authenticated
  with check (true);

insert into public.replies (letter_id, city, country, content, created_at)
select l.id, seed.city, seed.country, seed.content, seed.created_at
from (
  values
    (
      'To the stranger who shared an umbrella at Shimokitazawa',
      'Delhi',
      'India',
      'I read this while listening to late traffic outside my balcony in South Delhi. Last July a chai seller lent me his torn newspaper as a hat during a sudden downpour, and I never saw him again after that week. Somehow the umbrellas and newspapers we hand off to strangers seem to keep the whole city stitched together.',
      now() - interval '36 hours'
    ),
    (
      'The clockmaker of Alfama keeps one watch stopped at five',
      'Buenos Aires',
      'Argentina',
      'My grandfather kept a pocket watch on his nightstand that stopped the morning my grandmother moved their kitchen table to face the winter sun. I used to think broken clocks were sad. Tonight, reading about Senhor Mateus, I realized some hours simply deserve a frame.',
      now() - interval '3 days'
    ),
    (
      'Things I only admit when the sky refuses to go dark',
      'Edinburgh',
      'United Kingdom',
      'It is past midnight here in Scotland too, and the wind is brushing rain across the sash window. Thank you for the reminder to unclench my jaw. I have been carrying next week''s worries around all evening like heavy grocery bags — setting them down until morning feels like a small mercy.',
      now() - interval '6 days'
    ),
    (
      'The first monsoon always smells like starting over',
      'London',
      'United Kingdom',
      'We get rain almost every week here, yet somehow it never feels quite like that first monsoon exhale you described. Reading your letter made me miss the smell of hot pavement drinking its first real storm. Wishing you a soft, unhurried season ahead.',
      now() - interval '10 days'
    ),
    (
      'What my grandmother''s mended teacup knew about grief',
      'San Francisco',
      'United States',
      'I kept the cracked handle of a ceramic mug my sister painted when we were kids. For years it sat hidden at the back of the shelf because I was embarrassed I dropped it. Tomorrow morning I think I will bring it back out to the windowsill where the fog catches the light.',
      now() - interval '14 days'
    )
) as seed(letter_title, city, country, content, created_at)
join public.letters l on l.title = seed.letter_title
where not exists (
  select 1
  from public.replies existing
  where existing.letter_id = l.id
    and existing.city = seed.city
    and existing.content = seed.content
);
