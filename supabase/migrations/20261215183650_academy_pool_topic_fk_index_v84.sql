-- Cover the pool_topic_id foreign key for delete/update lookups.
CREATE INDEX IF NOT EXISTS idx_gb_academy_programme_resources_pool_topic_id_fk
  ON public.gb_academy_programme_resources(pool_topic_id);
