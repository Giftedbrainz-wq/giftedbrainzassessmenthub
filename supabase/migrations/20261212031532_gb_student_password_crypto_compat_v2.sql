
CREATE OR REPLACE FUNCTION public.gb_student_password_hash(p_password text)
RETURNS TABLE(password_salt text, password_hash text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $gb_password_hash$
DECLARE
  generated_salt text;
  password_material text;
BEGIN
  IF p_password IS NULL OR char_length(p_password) < 8 OR char_length(p_password) > 128 THEN
    RAISE EXCEPTION 'Password must contain between 8 and 128 characters.'
      USING ERRCODE = '22023';
  END IF;

  -- SHA-256 pre-hashing produces a fixed 64-character ASCII input for bcrypt,
  -- avoiding bcrypt's 72-byte input limit without truncating user passwords.
  password_material := encode(
    extensions.digest(convert_to(p_password, 'UTF8'), 'sha256'),
    'hex'
  );
  generated_salt := extensions.gen_salt('bf', 12);
  RETURN QUERY
    SELECT generated_salt, extensions.crypt(password_material, generated_salt);
END;
$gb_password_hash$;

CREATE OR REPLACE FUNCTION public.gb_student_password_verify(
  p_password text,
  p_password_hash text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $gb_password_verify$
DECLARE
  password_material text;
BEGIN
  IF p_password IS NULL OR p_password_hash IS NULL
     OR char_length(p_password) > 128
     OR p_password_hash !~ '^\$2[aby]\$[0-9]{2}\$' THEN
    RETURN false;
  END IF;
  password_material := encode(
    extensions.digest(convert_to(p_password, 'UTF8'), 'sha256'),
    'hex'
  );
  RETURN extensions.crypt(password_material, p_password_hash) = p_password_hash;
END;
$gb_password_verify$;

REVOKE ALL ON FUNCTION public.gb_student_password_hash(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.gb_student_password_verify(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gb_student_password_hash(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.gb_student_password_verify(text, text) TO service_role;
NOTIFY pgrst, 'reload schema';
