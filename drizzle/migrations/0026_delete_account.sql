CREATE OR REPLACE FUNCTION public.delete_account(_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
 IF _user_id IS NULL THEN RAISE EXCEPTION 'Conta inválida'; END IF;
 PERFORM 1 FROM auth.users WHERE id = _user_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Conta não encontrada'; END IF;

 -- Avisos de outras pessoas que citam esta conta, seus pedidos, conversas ou jogos.
 DELETE FROM public.notifications n WHERE n.user_id <> _user_id AND (
   n.data::text LIKE '%' || _user_id::text || '%'
   OR n.url LIKE '%' || _user_id::text || '%'
   OR n.data->>'requestId' IN (SELECT r.id::text FROM public.pelada_requests r WHERE r.user_id = _user_id)
   OR n.url IN (SELECT '/chat/' || t.id::text FROM public.chat_threads t WHERE _user_id IN (t.organizer_id, t.player_id))
   OR n.url IN (SELECT '/pelada/' || p.id::text FROM public.peladas p WHERE p.organizer_id = _user_id)
   OR n.url IN (SELECT '/grupo/' || p.id::text FROM public.peladas p WHERE p.organizer_id = _user_id));

 -- Libera a vaga nos jogos de outras pessoas (esses jogos continuam).
 UPDATE public.pelada_requests r SET status = 'cancelled'
   FROM public.peladas p
   WHERE r.pelada_id = p.id AND r.user_id = _user_id AND r.status = 'accepted' AND p.organizer_id <> _user_id;

 -- Presenças de outras pessoas confirmadas por esta conta em jogos que hoje têm outro organizador.
 UPDATE public.pelada_attendance a SET confirmed_by = p.organizer_id
   FROM public.peladas p
   WHERE a.pelada_id = p.id AND a.confirmed_by = _user_id AND p.organizer_id <> _user_id;

 DELETE FROM public.peladas WHERE organizer_id = _user_id;
 DELETE FROM public.pelada_templates WHERE organizer_id = _user_id;
 DELETE FROM public.pelada_attendance WHERE user_id = _user_id;
 DELETE FROM public.pelada_posture_ratings WHERE rated_id = _user_id OR organizer_id = _user_id;

 -- Remove o login; perfil e demais registros pessoais saem em cascata.
 DELETE FROM auth.users WHERE id = _user_id;
END $function$;

REVOKE ALL ON FUNCTION public.delete_account(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_account(uuid) TO service_role;