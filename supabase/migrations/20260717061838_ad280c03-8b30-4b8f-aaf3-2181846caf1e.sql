
create extension if not exists vector;

create table public.assistant_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  mime text not null,
  size_bytes integer not null default 0,
  storage_path text not null,
  status text not null default 'processing',
  error text,
  chunk_count integer not null default 0,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.assistant_documents to authenticated;
grant all on public.assistant_documents to service_role;
alter table public.assistant_documents enable row level security;

create policy "own docs read" on public.assistant_documents for select to authenticated using (auth.uid() = user_id);
create policy "own docs insert" on public.assistant_documents for insert to authenticated with check (auth.uid() = user_id);
create policy "own docs update" on public.assistant_documents for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own docs delete" on public.assistant_documents for delete to authenticated using (auth.uid() = user_id);

create table public.assistant_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.assistant_documents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  chunk_index integer not null,
  page integer,
  content text not null,
  embedding vector(1536) not null,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.assistant_chunks to authenticated;
grant all on public.assistant_chunks to service_role;
alter table public.assistant_chunks enable row level security;

create policy "own chunks read" on public.assistant_chunks for select to authenticated using (auth.uid() = user_id);
create policy "own chunks insert" on public.assistant_chunks for insert to authenticated with check (auth.uid() = user_id);
create policy "own chunks delete" on public.assistant_chunks for delete to authenticated using (auth.uid() = user_id);

create index assistant_chunks_embedding_idx on public.assistant_chunks using hnsw (embedding vector_cosine_ops);
create index assistant_chunks_doc_idx on public.assistant_chunks(document_id);
create index assistant_documents_user_idx on public.assistant_documents(user_id, created_at desc);

create or replace function public.match_assistant_chunks(
  query_embedding vector(1536),
  match_user uuid,
  match_count int default 6
)
returns table (
  id uuid,
  document_id uuid,
  chunk_index int,
  page int,
  content text,
  similarity float
)
language sql stable security definer set search_path = public as $$
  select c.id, c.document_id, c.chunk_index, c.page, c.content,
    1 - (c.embedding <=> query_embedding) as similarity
  from public.assistant_chunks c
  where c.user_id = match_user
  order by c.embedding <=> query_embedding
  limit match_count
$$;

grant execute on function public.match_assistant_chunks(vector, uuid, int) to authenticated;

-- Storage policies: users manage files under {user_id}/...
create policy "assistant docs read own" on storage.objects for select to authenticated
  using (bucket_id = 'assistant-docs' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "assistant docs insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'assistant-docs' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "assistant docs delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'assistant-docs' and auth.uid()::text = (storage.foldername(name))[1]);
