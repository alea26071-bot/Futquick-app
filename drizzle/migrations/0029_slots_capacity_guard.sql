CREATE OR REPLACE FUNCTION public.pelada_slot_sync_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE gained boolean := false; lost boolean := false;
BEGIN
  IF TG_OP = 'INSERT' THEN
    gained := NEW.status = 'accepted';
  ELSIF TG_OP = 'UPDATE' THEN
    gained := NEW.status = 'accepted' AND OLD.status <> 'accepted';
    lost := OLD.status = 'accepted' AND NEW.status <> 'accepted';
  END IF;
  IF gained THEN
    -- Atomic: the row lock taken by this UPDATE serializes concurrent confirmations.
    UPDATE public.peladas SET filled_slots = filled_slots + 1
      WHERE id = NEW.pelada_id AND filled_slots < total_slots;
    IF NOT FOUND THEN RAISE EXCEPTION 'Pelada lotada'; END IF;
  ELSIF lost THEN
    UPDATE public.peladas SET filled_slots = GREATEST(1, filled_slots - 1) WHERE id = NEW.pelada_id;
  END IF;
  RETURN NULL;
END; $function$;

CREATE OR REPLACE FUNCTION public.validate_slots_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.total_slots > public.max_slots_for(NEW.field_type) THEN
    RAISE EXCEPTION 'Limite de % participantes para %', public.max_slots_for(NEW.field_type), NEW.field_type;
  END IF;
  IF NEW.total_slots < NEW.filled_slots THEN
    RAISE EXCEPTION 'Já há % confirmados — o total não pode ser menor.', NEW.filled_slots;
  END IF;
  RETURN NEW;
END; $function$;

ALTER PUBLICATION supabase_realtime ADD TABLE public.peladas;