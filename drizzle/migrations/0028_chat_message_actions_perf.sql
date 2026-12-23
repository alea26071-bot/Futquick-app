CREATE INDEX chat_messages_reply_thread_idx ON public.chat_messages (reply_to_id, thread_id);
DROP INDEX public.chat_messages_reply_to_idx;
CREATE INDEX chat_message_reactions_message_thread_idx ON public.chat_message_reactions (message_id, thread_id);

DROP POLICY "Participants view reactions" ON public.chat_message_reactions;
DROP POLICY "Participants add own reactions" ON public.chat_message_reactions;
DROP POLICY "Participants change own reactions" ON public.chat_message_reactions;

CREATE POLICY "Participants view reactions" ON public.chat_message_reactions FOR SELECT TO authenticated
  USING (thread_id IN (SELECT t.id FROM public.chat_threads t WHERE t.organizer_id = (select auth.uid()) OR t.player_id = (select auth.uid())));
CREATE POLICY "Participants add own reactions" ON public.chat_message_reactions FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND thread_id IN (SELECT t.id FROM public.chat_threads t WHERE (t.organizer_id = (select auth.uid()) OR t.player_id = (select auth.uid())) AND NOT public.is_blocked(t.organizer_id, t.player_id)));
CREATE POLICY "Participants change own reactions" ON public.chat_message_reactions FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()) AND thread_id IN (SELECT t.id FROM public.chat_threads t WHERE (t.organizer_id = (select auth.uid()) OR t.player_id = (select auth.uid())) AND NOT public.is_blocked(t.organizer_id, t.player_id)));