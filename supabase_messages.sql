-- Run this in your Supabase SQL Editor to enable messaging

create table if not exists messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references auth.users(id) on delete cascade not null,
  recipient_id uuid references auth.users(id) on delete cascade not null,
  content text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

alter table messages enable row level security;

-- Allow users to read messages where they are sender or recipient
create policy "Users can read their own messages"
  on messages for select
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

-- Allow users to send messages
create policy "Users can send messages"
  on messages for insert
  with check (auth.uid() = sender_id);
