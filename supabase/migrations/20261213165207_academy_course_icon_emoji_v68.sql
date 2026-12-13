alter table public.gb_academy_courses
  add column if not exists icon_emoji text not null default '📘';

comment on column public.gb_academy_courses.icon_emoji is
  'Unicode emoji displayed as the visual marker for an Academy subject; kept as text rather than converted into an SVG icon.';
