-- 0006_media_rating_precision.sql
-- Allow exact catalogue ratings with two decimal places (e.g. 8.71 from MyAnimeList)
alter table public.media alter column rating type numeric(4,2);
