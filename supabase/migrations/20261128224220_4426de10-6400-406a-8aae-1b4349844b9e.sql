REVOKE EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) FROM anon;
ALTER FUNCTION public.set_user_role(uuid,public.app_role) SECURITY INVOKER;