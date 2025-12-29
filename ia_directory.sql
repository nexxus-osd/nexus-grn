
-- Create ia_directory_items table
create table if not exists public.ia_directory_items (
  id uuid default gen_random_uuid() primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  name text not null,
  url text not null,
  description text,
  category text default 'General',
  tags text[],
  icon text,
  is_favorite boolean default false,
  last_used timestamptz,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.ia_directory_items enable row level security;

-- Policies
create policy "Users can view items in their workspaces"
  on public.ia_directory_items for select
  using (
    exists (
      select 1 from public.workspaces
      where workspaces.id = ia_directory_items.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

create policy "Users can insert items in their workspaces"
  on public.ia_directory_items for insert
  with check (
    exists (
      select 1 from public.workspaces
      where workspaces.id = ia_directory_items.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

create policy "Users can update items in their workspaces"
  on public.ia_directory_items for update
  using (
    exists (
      select 1 from public.workspaces
      where workspaces.id = ia_directory_items.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

create policy "Users can delete items in their workspaces"
  on public.ia_directory_items for delete
  using (
    exists (
      select 1 from public.workspaces
      where workspaces.id = ia_directory_items.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );
