
BEGIN;

CREATE OR REPLACE FUNCTION public.gb_student_password_hash(p_password text)
RETURNS TABLE(password_salt text, password_hash text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $gb_password_hash$
DECLARE
  generated_salt text;
BEGIN
  IF p_password IS NULL
     OR char_length(p_password) < 8
     OR octet_length(convert_to(p_password, 'UTF8')) > 72 THEN
    RAISE EXCEPTION 'Password must contain at least 8 characters and no more than 72 UTF-8 bytes.'
      USING ERRCODE = '22023';
  END IF;

  generated_salt := extensions.gen_salt('bf', 12);
  RETURN QUERY
    SELECT generated_salt, extensions.crypt(p_password, generated_salt);
END;
$gb_password_hash$;

CREATE OR REPLACE FUNCTION public.gb_student_password_verify(
  p_password text,
  p_password_hash text
)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $gb_password_verify$
  SELECT CASE
    WHEN p_password IS NULL
      OR p_password_hash IS NULL
      OR octet_length(convert_to(p_password, 'UTF8')) > 72
      OR p_password_hash !~ '^\$2[aby]\$[0-9]{2}\$'
    THEN false
    ELSE extensions.crypt(p_password, p_password_hash) = p_password_hash
  END;
$gb_password_verify$;

REVOKE ALL ON FUNCTION public.gb_student_password_hash(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.gb_student_password_verify(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gb_student_password_hash(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.gb_student_password_verify(text, text) TO service_role;

COMMIT;
