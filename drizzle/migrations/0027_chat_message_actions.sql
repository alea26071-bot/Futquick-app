ALTER TABLE public.chat_messages
  ADD COLUMN edited_at timestamptz,
  ADD COLUMN deleted_at timestamptz,
  ADD COLUMN reply_to_id uuid;

ALTER TABLE public.chat_messages ADD CONSTRAINT chat_messages_id_thread_key UNIQUE (id, thread_id);
ALTER TABLE public.chat_messages ADD CONSTRAINT chat_messages_reply_same_thread
  FOREIGN KEY (reply_to_id, thread_id) REFERENCES public.chat_messages (id, thread_id) ON DELETE SET NULL (reply_to_id);
CREATE INDEX chat_messages_reply_to_idx ON public.chat_messages (reply_to_id) WHERE reply_to_id IS NOT NULL;

CREATE TABLE public.chat_message_reactions (
  message_id uuid NOT NULL,
  thread_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  emoji text CHECK (emoji IS NULL OR emoji = ANY (ARRAY['👍','❤️','😂','😮','😢','🙏','🔥','⚽'])),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (message_id, user_id),
  FOREIGN KEY (message_id, thread_id) REFERENCES public.chat_messages (id, thread_id) ON DELETE CASCADE
);
CREATE INDEX chat_message_reactions_thread_idx ON public.chat_message_reactions (thread_id);
CREATE INDEX chat_message_reactions_user_idx ON public.chat_message_reactions (user_id);

GRANT SELECT, INSERT, UPDATE ON public.chat_message_reactions TO authenticated;
GRANT ALL ON public.chat_message_reactions TO service_role;
ALTER TABLE public.chat_message_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants view reactions" ON public.chat_message_reactions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.chat_threads t WHERE t.id = thread_id AND (t.organizer_id = auth.uid() OR t.player_id = auth.uid())));
CREATE POLICY "Participants add own reactions" ON public.chat_message_reactions FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.chat_threads t WHERE t.id = thread_id AND (t.organizer_id = auth.uid() OR t.player_id = auth.uid()) AND NOT public.is_blocked(t.organizer_id, t.player_id)));
CREATE POLICY "Participants change own reactions" ON public.chat_message_reactions FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.chat_threads t WHERE t.id = thread_id AND (t.organizer_id = auth.uid() OR t.player_id = auth.uid()) AND NOT public.is_blocked(t.organizer_id, t.player_id)));
CREATE POLICY "conversation window reactions" ON public.chat_message_reactions AS RESTRICTIVE FOR ALL TO authenticated
  USING (public.is_thread_open(thread_id)) WITH CHECK (public.is_thread_open(thread_id));

CREATE OR REPLACE FUNCTION public.guard_chat_reaction() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.message_id <> OLD.message_id OR NEW.thread_id <> OLD.thread_id OR NEW.user_id <> OLD.user_id) THEN
    RAISE EXCEPTION 'Reação inválida';
  END IF;
  IF NEW.emoji IS NOT NULL AND EXISTS (SELECT 1 FROM public.chat_messages m WHERE m.id = NEW.message_id AND m.deleted_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Não é possível reagir a uma mensagem apagada';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER trg_guard_chat_reaction BEFORE INSERT OR UPDATE ON public.chat_message_reactions
  FOR EACH ROW EXECUTE FUNCTION public.guard_chat_reaction();

CREATE POLICY "Senders can edit or delete own messages" ON public.chat_messages FOR UPDATE TO authenticated
  USING (sender_id = auth.uid() AND EXISTS (SELECT 1 FROM public.chat_threads t WHERE t.id = thread_id AND (t.organizer_id = auth.uid() OR t.player_id = auth.uid())))
  WITH CHECK (sender_id = auth.uid());

CREATE OR REPLACE FUNCTION public.guard_chat_message_update() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _uid uuid := auth.uid();
  _read timestamptz := NEW.read_at;
  _body text := NEW.body;
  _deleted timestamptz := NEW.deleted_at;
BEGIN
  IF _uid IS NULL THEN RETURN NEW; END IF;
  NEW := OLD;
  IF _uid <> OLD.sender_id THEN
    IF OLD.read_at IS NULL AND _read IS NOT NULL THEN NEW.read_at := now(); END IF;
    RETURN NEW;
  END IF;
  IF OLD.deleted_at IS NOT NULL THEN RAISE EXCEPTION 'Esta mensagem já foi apagada'; END IF;
  IF _deleted IS NOT NULL THEN
    NEW.deleted_at := now();
    NEW.body := 'Mensagem apagada';
    NEW.latitude := NULL;
    NEW.longitude := NULL;
    NEW.reply_to_id := NULL;
    UPDATE public.chat_message_reactions SET emoji = NULL WHERE message_id = OLD.id AND emoji IS NOT NULL;
  ELSIF btrim(_body) IS DISTINCT FROM OLD.body THEN
    IF OLD.kind <> 'text' THEN RAISE EXCEPTION 'Só mensagens de texto podem ser editadas'; END IF;
    NEW.body := btrim(_body);
    NEW.edited_at := now();
  ELSE
    RETURN NEW;
  END IF;
  UPDATE public.chat_threads SET last_message = NEW.body, updated_at = now()
    WHERE id = OLD.thread_id AND last_message_at = OLD.created_at;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_guard_chat_message_update BEFORE UPDATE ON public.chat_messages
  FOR EACH ROW EXECUTE FUNCTION public.guard_chat_message_update();

ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_message_reactions;