-- 0005_openlibrary_source.sql
-- Allow 'pages' progress unit for novels and ensure 'openlibrary' source is allowed

-- 1. Update progress_unit check constraint to allow 'pages'
alter table public.media drop constraint if exists media_progress_unit_check;

alter table public.media add constraint media_progress_unit_check
  check (progress_unit in ('episodes', 'chapters', 'mins', 'volumes', 'pages'));

-- 2. Ensure source check constraint includes 'openlibrary' (idempotent re-declaration)
alter table public.media drop constraint if exists media_source_check;

alter table public.media add constraint media_source_check
  check (source is null or source in ('tmdb', 'mal', 'openlibrary'));
