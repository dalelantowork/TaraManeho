# Adding real accounts later

Today accounts (name and password) are saved on the phone only. They keep two people on one phone apart, but do not
follow you to another phone. The app is built so that real accounts (email and
password, progress on any phone) need **one new file, no changes to the screens**.

All reading and writing goes through `js/store.js`, which talks to an "adapter" with four functions:

| Function | What it does |
| --- | --- |
| `listUsers()` | returns `[{ id, name }]` |
| `saveUsers(users)` | saves that list |
| `load(userId)` | returns that learner's progress, or `null` |
| `save(userId, data)` | saves that learner's progress |

## The plan, using Supabase (it has a free tier)

1. Create a project at supabase.com and turn on Email sign-in. **Never write your own password storage.**
2. Run this in its SQL editor. The policies make sure each person can only see their own row.

```sql
create table progress (
  user_id uuid primary key references auth.users on delete cascade,
  name text not null default 'Rider',
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table progress enable row level security;
create policy "own row: read"   on progress for select using (auth.uid() = user_id);
create policy "own row: insert" on progress for insert with check (auth.uid() = user_id);
create policy "own row: update" on progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

3. Write `js/cloud.js` with the four functions, then change `const adapter = LocalAdapter` in `js/store.js`.
4. Keep saving on the phone too, and upload when there is signal, so the app still works offline.
5. Add a sign-in screen. On first sign-in, upload the progress already on the phone.

Only the Supabase **anon / publishable** key may be in this repository. Never the `service_role` key.
