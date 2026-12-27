-- Paper Drift — Phase 2 Supabase Schema & Seed Data
-- Run this entire script inside the Supabase Dashboard → SQL Editor.

-- 1. Enable pgcrypto if not already available (for gen_random_uuid)
create extension if not exists pgcrypto;

-- 2. Create the `letters` table
create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  genre text not null,
  city text not null,
  country text not null,
  content text not null,
  resonates integer not null default 0 check (resonates >= 0),
  created_at timestamptz not null default now()
);

-- Index for fast chronological feed queries (newest first)
create index if not exists letters_created_at_idx
  on public.letters (created_at desc);

-- 3. Grant table-level privileges to Supabase API roles
-- (RLS policies below still govern row access; PostgreSQL requires these grants first)
grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.letters to anon, authenticated;

-- 4. Enable Row Level Security (RLS)
alter table public.letters enable row level security;

-- Drop existing policies first so this script can be re-run safely
drop policy if exists "Allow public read access to letters" on public.letters;
drop policy if exists "Allow public insert access to letters" on public.letters;
drop policy if exists "Allow public update access for resonates" on public.letters;

-- Allow anyone to read letters
create policy "Allow public read access to letters"
  on public.letters
  for select
  to anon, authenticated
  using (true);

-- Allow anyone to submit a new anonymous letter
create policy "Allow public insert access to letters"
  on public.letters
  for insert
  to anon, authenticated
  with check (true);

-- Allow anyone to update letters (used for incrementing/toggling resonates)
create policy "Allow public update access for resonates"
  on public.letters
  for update
  to anon, authenticated
  using (true)
  with check (resonates >= 0);

-- 5. Seed 8 rich, poetic sample letters (only inserted if not already present)
insert into public.letters (title, genre, city, country, content, resonates, created_at)
select seed.title, seed.genre, seed.city, seed.country, seed.content, seed.resonates, seed.created_at
from (
  values
    (
      'To the stranger who shared an umbrella at Shimokitazawa',
      'Unsent Letters',
      'Tokyo',
      'Japan',
      E'You probably do not remember the Tuesday evening when the rain came down sideways outside the south exit. I was standing under the narrow green awning with a bag of paperbacks turning soft at the corners and no coin left in my coat for a plastic umbrella from the konbini.\n\nYou stepped beside me without speaking, tilted your clear umbrella halfway over my shoulder, and nodded toward the crosswalk. For four blocks we matched each other''s pace past glowing laundry windows and the smell of roasted sweet potatoes. Neither of us asked a name or traded a destination.\n\nAt the corner by the bakery, you handed me the umbrella entirely, smiled as though the rain were only an ordinary guest, and disappeared into the stairwell of your building. I waited there a moment too long, trying to think of how to return it, before realizing some kindnesses aren''t meant to be repaid in the same direction.\n\nI still keep that umbrella by my front door. Every time the clouds gather over the train line, I carry it with me in case someone else forgets to check the sky.',
      142,
      now() - interval '2 days'
    ),
    (
      'The clockmaker of Alfama keeps one watch stopped at five',
      'Short Stories',
      'Lisbon',
      'Portugal',
      E'Down a flight of stone steps worn smooth by three hundred summers, behind a blue shutter that sticks in August, there is a room no wider than a hallway. Every wall ticks in a different dialect.\n\nOld Senhor Mateus repairs brass pocket watches, stubborn kitchen timers, and the delicate wristwatches sailors leave behind before crossing the Tagus. Most customers come in apologizing for bringing something too old to save. He never agrees with them. He only sets his loupe over one eye and says that metal has a longer patience than people.\n\nAbove his workbench hangs a single silver watch whose hands have not moved since 1984. They rest cleanly at five o''clock. When I finally gathered the courage to ask why he never wound it, he wiped a speck of dust from its crystal and smiled softly.\n\n"That is the hour my wife closed the bakery down the street and leaned in through my door with two warm pastries and flour on her elbow," he said. "Everything else in this shop moves because people are waiting for tomorrow. That one stays still so I never forget how lucky I was to have one ordinary afternoon."',
      98,
      now() - interval '5 days'
    ),
    (
      'Things I only admit when the sky refuses to go dark',
      'Midnight Thoughts',
      'Reykjavik',
      'Iceland',
      E'At two in the morning in winter, the harbor looks like hammered iron and every window across the bay holds its breath. I sit at the kitchen table with my mug already lukewarm and listen to the radiator hum its small, steady song.\n\nIt is strange how honest we become when there is no one left awake to impress. In daylight, I am good at translating every fear into a practical plan. I say I am "busy," or "figuring things out," or "just tired." Here, under the blue weight of the night, the sentences simplify themselves.\n\nI miss the version of myself who did not measure rest by whether I had earned it. I miss calling people without needing a reason to justify the minutes. I am quietly proud of how many winters I have kept the kettle boiling through, even the ones when I wondered if the spring had forgotten our address.\n\nIf you are reading this past your bedtime in another country where the lamps are still lit: unclench your jaw. Drop your shoulders. The world is wide enough to hold your unfinished plans until morning.',
      184,
      now() - interval '9 days'
    ),
    (
      'The first monsoon always smells like starting over',
      'Hope',
      'Mumbai',
      'India',
      E'For weeks the heat sits heavy over Marine Drive like an unopened envelope. Every afternoon everyone checks the western horizon, squinting past the white glare, pretending not to hope too loudly.\n\nThen, usually in the middle of an unremarkable Tuesday, the wind swings around and carries that impossible sweetness of wet earth and sea salt straight through the balcony grilles. You hear it before you see it: the soft drumming on corrugated roofs, the sudden laughter of schoolchildren spilling out without bothering to open their bags, the whole city exhaling at once.\n\nI used to think hope was a loud thing—a grand promise, a sudden turning point. Living here taught me better. Hope is simply the certainty that a dry season is still only a season. Even when the air feels thick and unmoving, somewhere far out over the Arabian Sea the rain is already assembling itself, quiet and generous, on its way to you.',
      216,
      now() - interval '14 days'
    ),
    (
      'What my grandmother''s mended teacup knew about grief',
      'Life Lessons',
      'Kyoto',
      'Japan',
      E'When I was nineteen and clumsy with rushing, I dropped my grandmother''s favorite celadon cup on the wooden floorboards. It split into three pale crescents. I stood there braced for disappointment, already calculating how long it would take to find a replacement.\n\nShe knelt quietly beside me with a folded newspaper, gathered every shard, and told me not to throw even the smallest chip away. Over the next week she sat by the garden window in the late afternoon light, mending the seam slowly with lacquer and a whisper of gold dust.\n\nNow the cup holds sencha differently than it did before. Your thumb notices the raised golden ridge every time you lift it. It does not pretend the fall never happened.\n\nWe spend so much energy trying to hide the fractures in our lives, rushing to look untouched. But the people I trust most in this world are the ones whose gold seams catch the light. Nothing truly lived stays smooth forever, and nothing broken is automatically finished.',
      263,
      now() - interval '19 days'
    ),
    (
      'Letters to the apartment I left on a rainy April morning',
      'Unsent Letters',
      'Prague',
      'Czechia',
      E'Dear fourth-floor room with the stubborn brass latch,\n\nI locked your door for the last time three years ago, yet I still wake up occasionally expecting the tram bell to drift through the tall window before my alarm rings. You were cold in January, loud when the courtyard pigeons held their morning arguments, and too narrow for a proper desk.\n\nStill, you held the quietest, bravest version of my twenties. You saw me cook pasta at midnight after failed interviews, read novels cover to cover while sleet tapped the sill, and learn how to live inside my own company without switching the television on to fill the silence.\n\nI hope whoever hangs curtains there now leaves the top pane cracked in May to catch the linden blossoms. I hope you are still gentle with people who arrive carrying only two suitcases and a slightly crooked sense of direction.',
      119,
      now() - interval '24 days'
    ),
    (
      'The late bus driver who waited for the running light',
      'Short Stories',
      'Seoul',
      'South Korea',
      E'It was 11:48 PM on Route 143, the hour when the city glows neon-soft and everyone on board leans their temple against the cool glass. Only four passengers remained, none of us looking up from our coats.\n\nThe driver closed the folding doors and signaled to pull away from the stop outside the subway exit. Just as the tires began to roll, the headlights of a distant convenience store revealed a young baker sprinting down the block, a white box balanced flat on one hand like a fragile lantern.\n\nWithout a murmur, the driver tapped the brake, slid the doors back open, and waited—not impatiently, not checking his watch, simply holding the yellow light of the doorway steady against the dark street.\n\nWhen the baker finally climbed up breathless, his cheeks flushed bright red, he bowed twice and tried to catch his words. The driver only waved a gloved hand toward the empty seat behind him. "Careful with the cake," he said gently. "Sit down. We''re not in a hurry tonight."\n\nSomehow, the rest of the ride felt warmer for everyone on the bus.',
      157,
      now() - interval '31 days'
    ),
    (
      'Keep leaving small chairs out for good surprises',
      'Hope',
      'Melbourne',
      'Australia',
      E'My neighbor across the laneway paints every Tuesday afternoon on his porch with the gate propped open by a brick. Even when it drizzles, he drags a second folding chair onto the veranda, wipes it dry with an old dish towel, and leaves it facing the garden.\n\nOne morning I asked him if he was always expecting company. He laughed and shook his head, brush dripping cerulean onto a scrap of cardboard.\n\n"Hardly ever," he said. "Most weeks nobody sits in it except a stray magpie. I just like reminding myself that the afternoon still has room for someone I haven''t met yet."\n\nThat idea hasn''t left me since. Too often I lock my schedule down tight to protect myself from disappointment, forgetting that walls built to keep bad luck out also stop wonder at the gate. So lately, I have been trying to leave a small chair out—an unscheduled Saturday, a book I wouldn''t usually pick up, a reply to an old friend before I talk myself out of it.',
      175,
      now() - interval '38 days'
    )
) as seed(title, genre, city, country, content, resonates, created_at)
where not exists (
  select 1 from public.letters existing where existing.title = seed.title
);
