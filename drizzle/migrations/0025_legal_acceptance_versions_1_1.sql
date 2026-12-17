CREATE OR REPLACE FUNCTION public.require_legal_acceptance()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ BEGIN
 IF NEW.onboarding_complete AND NOT COALESCE(OLD.onboarding_complete,false) THEN
  IF NOT public.registration_is_open() THEN RAISE EXCEPTION 'Novos cadastros estão pausados até a revisão dos Termos e da Política de Privacidade'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.legal_acceptances WHERE user_id=NEW.id AND terms_version='1.1' AND privacy_version='1.1') THEN RAISE EXCEPTION 'Aceite dos Termos e da Política de Privacidade vigentes é obrigatório'; END IF;
 END IF; RETURN NEW; END $function$;