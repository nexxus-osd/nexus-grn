-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Drop existing tables if they exist to start fresh
drop table if exists subtasks cascade;
drop table if exists account_records cascade;
drop table if exists payment_entries cascade;
drop table if exists apps cascade;
drop table if exists doc_items cascade;
drop table if exists websites cascade;
drop table if exists soft_tech_projects cascade;
drop table if exists agents cascade;
drop table if exists app_records cascade;
drop table if exists inventory_items cascade;
drop table if exists accounts cascade;
drop table if exists finance_records cascade;
drop table if exists tasks cascade;
drop table if exists projects cascade;
drop table if exists workspaces cascade;

-- 1. WORKSPACES
create table workspaces (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid references auth.users(id) not null,
  name text not null,
  modules text[], -- Storing allowed modules as array of strings
  color text default 'bg-indigo-600',
  created_at timestamptz default now()
);

alter table workspaces enable row level security;

create policy "Users can manage their own workspaces"
  on workspaces for all
  using (auth.uid() = owner_id);

-- 2. PROJECTS
create table projects (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  title text not null,
  description text,
  type text not null, -- ProjectType enum as string
  status text default 'Active',
  progress int default 0,
  budget numeric,
  metadata jsonb, -- Flexible JSON for ebook metadata, etc.
  created_at timestamptz default now()
);

alter table projects enable row level security;

create policy "Users can manage projects in their workspaces"
  on projects for all
  using (
    exists (
      select 1 from workspaces
      where workspaces.id = projects.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

-- 3. TASKS
create table tasks (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references projects(id) on delete cascade not null,
  title text not null,
  status text default 'Por Hacer', -- TaskStatus enum
  priority text default 'Media', -- Priority enum
  assignee text,
  dependencies text[],
  subtasks jsonb default '[]', -- JSONB for recursive subtasks
  type text,
  due_date timestamptz,
  description text,
  comments jsonb default '[]',
  custom_fields jsonb default '[]',
  attachments jsonb default '[]',
  sprint text,
  created_at timestamptz default now()
);

alter table tasks enable row level security;

create policy "Users can manage tasks in their projects"
  on tasks for all
  using (
    exists (
      select 1 from projects
      join workspaces on workspaces.id = projects.workspace_id
      where projects.id = tasks.project_id
      and workspaces.owner_id = auth.uid()
    )
  );

-- 4. FINANCE RECORDS (Transactions)
create table finance_records (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  concept text not null,
  category text,
  amount numeric not null,
  type text not null check (type in ('Ingreso', 'Gasto')),
  date timestamptz default now(),
  project_id uuid references projects(id) on delete set null,
  contact text,
  custom_fields jsonb default '[]',
  created_at timestamptz default now()
);

alter table finance_records enable row level security;

create policy "Users can manage finance records in their workspaces"
  on finance_records for all
  using (
    exists (
      select 1 from workspaces
      where workspaces.id = finance_records.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

-- 5. ACCOUNTS (CxC / CxP)
create table accounts (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  entity_name text not null,
  contact text,
  concept text,
  total_amount numeric not null default 0,
  paid_amount numeric not null default 0,
  due_date timestamptz,
  status text default 'Pending' check (status in ('Pending', 'Partial', 'Paid')),
  type text not null check (type in ('CxC', 'CxP')),
  history jsonb default '[]', -- PaymentEntry[]
  created_at timestamptz default now()
);

alter table accounts enable row level security;

create policy "Users can manage accounts in their workspaces"
  on accounts for all
  using (
    exists (
      select 1 from workspaces
      where workspaces.id = accounts.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

-- 6. INVENTORY ITEMS
create table inventory_items (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  sku text,
  name text not null,
  brand text,
  model text,
  year int,
  category text,
  quantity int default 0,
  min_quantity int default 0,
  unit text,
  purchase_price numeric default 0,
  price numeric default 0,
  contact text,
  status text default 'Out of Stock',
  last_updated timestamptz default now(),
  custom_fields jsonb default '[]'
);

alter table inventory_items enable row level security;

create policy "Users can manage inventory in their workspaces"
  on inventory_items for all
  using (
    exists (
      select 1 from workspaces
      where workspaces.id = inventory_items.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

-- 7. APPS
create table app_records (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  name text not null,
  description text,
  category text,
  status text default 'Building',
  icon text,
  version text,
  author text,
  capabilities text[],
  created_at timestamptz default now()
);

alter table app_records enable row level security;

create policy "Users can manage apps in their workspaces"
  on app_records for all
  using (
    exists (
      select 1 from workspaces
      where workspaces.id = app_records.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

-- 8. AGENTS
create table agents (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  name text not null,
  role text,
  status text default 'Idle',
  instruction text,
  icon text,
  model text,
  created_at timestamptz default now()
);

alter table agents enable row level security;

create policy "Users can manage agents in their workspaces"
  on agents for all
  using (
    exists (
      select 1 from workspaces
      where workspaces.id = agents.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

-- 9. SOFT TECH PROJECTS
create table soft_tech_projects (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  name text not null,
  description text,
  selected_agent_ids text[], -- Array of IDs referencing agents(id) or logical IDs
  status text default 'Planning',
  progress int default 0,
  roadmap jsonb default '[]',
  created_at timestamptz default now()
);

alter table soft_tech_projects enable row level security;

create policy "Users can manage soft tech projects in their workspaces"
  on soft_tech_projects for all
  using (
    exists (
      select 1 from workspaces
      where workspaces.id = soft_tech_projects.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

-- 10. WEBSITES
create table websites (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  name text not null,
  description text,
  domain text,
  status text default 'Draft',
  sections jsonb default '[]',
  theme jsonb default '{}',
  created_at timestamptz default now()
);

alter table websites enable row level security;

create policy "Users can manage websites in their workspaces"
  on websites for all
  using (
    exists (
      select 1 from workspaces
      where workspaces.id = websites.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );

-- 11. DOCS
create table doc_items (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references workspaces(id) on delete cascade not null,
  parent_id uuid references doc_items(id) on delete cascade,
  name text not null,
  type text not null, -- 'folder', 'doc', 'file'
  content text,
  file_size text,
  extension text,
  updated_at timestamptz default now(),
  created_at timestamptz default now()
);

alter table doc_items enable row level security;

create policy "Users can manage docs in their workspaces"
  on doc_items for all
  using (
    exists (
      select 1 from workspaces
      where workspaces.id = doc_items.workspace_id
      and workspaces.owner_id = auth.uid()
    )
  );
