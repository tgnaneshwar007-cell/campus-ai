
drop function if exists public.match_assistant_chunks(vector, uuid, int);

create or replace function public.match_assistant_chunks(
  query_embedding vector(1536),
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
language sql stable security invoker set search_path = public as $$
  select c.id, c.document_id, c.chunk_index, c.page, c.content,
    1 - (c.embedding <=> query_embedding) as similarity
  from public.assistant_chunks c
  where c.user_id = auth.uid()
  order by c.embedding <=> query_embedding
  limit match_count
$$;

grant execute on function public.match_assistant_chunks(vector, int) to authenticated;
