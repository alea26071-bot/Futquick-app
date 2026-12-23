import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Send, MapPin, Pencil, Reply, Check, X } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { notifyChatMessage } from "@/lib/notifications.functions";
import { conversationWindow } from "@/lib/conversation-window";
import { Button } from "@/components/ui/button";
import { ChatMessageActions, ChatMessageBubble, type ChatMessage } from "@/components/ChatMessageParts";
import { messagePreview, summarizeReactions, type ReactionRow } from "@/lib/chat-messages";
import {
  LiveLocationBanner,
  LocationMessageCard,
  LocationShareSheet,
  useLiveLocationShare,
  type LiveLocationRow,
} from "@/components/ChatLocation";

export const Route = createFileRoute("/_authenticated/chat/$threadId")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Conversa com jogador | Futquick" },
    { name: "description", content: "Converse sobre sua pelada no Futquick." },
    { property: "og:title", content: "Conversa com jogador | Futquick" },
    { property: "og:description", content: "Converse sobre sua pelada no Futquick." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ChatThreadPage,
});

function ChatThreadPage() {
  const { threadId } = Route.useParams();
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const notify = useServerFn(notifyChatMessage);
  const live = useLiveLocationShare(threadId, user.id);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const [actionFor, setActionFor] = useState<ChatMessage | null>(null);

  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const { data: thread, isLoading: loadingThread } = useQuery({
    queryKey: ["chat-thread", threadId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_threads")
        .select("id, pelada_id, organizer_id, player_id, peladas(name, starts_at, duration_minutes, chat_purged_at)")
        .eq("id", threadId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const otherId = thread
    ? thread.organizer_id === user.id
      ? thread.player_id
      : thread.organizer_id
    : null;

  const { data: other } = useQuery({
    queryKey: ["profile", otherId],
    enabled: !!otherId,
    queryFn: async () => {
      if (!otherId) return null;
      const { data } = await supabase.from("profiles").select("id, name, avatar_url").eq("id", otherId).maybeSingle();
      return data;
    },
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["chat-messages", threadId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  // Active live locations in this thread
  const { data: liveRows = [] } = useQuery({
    queryKey: ["live-locations", threadId],
    refetchInterval: 20_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("live_locations")
        .select("*")
        .eq("thread_id", threadId)
        .gt("expires_at", new Date().toISOString());
      return (data ?? []) as LiveLocationRow[];
    },
  });

  // Realtime: messages
  useEffect(() => {
    const channel = supabase
      .channel(`chat-messages-${threadId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages", filter: `thread_id=eq.${threadId}` },
        (payload) => {
          qc.setQueryData(["chat-messages", threadId], (prev: any[] = []) => {
            if (prev.some((m) => m.id === (payload.new as any).id)) return prev;
            return [...prev, payload.new];
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "chat_messages", filter: `thread_id=eq.${threadId}` },
        (payload) => {
          qc.setQueryData(["chat-messages", threadId], (prev: any[] = []) =>
            prev.map((m) => (m.id === (payload.new as any).id ? payload.new : m)),
          );
        },
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [threadId, qc]);

  // Reactions (a removed reaction keeps its row with no emoji)
  const { data: reactionRows = [] } = useQuery({
    queryKey: ["chat-reactions", threadId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_message_reactions")
        .select("message_id, user_id, emoji")
        .eq("thread_id", threadId)
        .not("emoji", "is", null);
      if (error) throw error;
      return (data ?? []) as ReactionRow[];
    },
  });
  const reactions = useMemo(() => summarizeReactions(reactionRows, user.id), [reactionRows, user.id]);
  const byId = useMemo(() => new Map(messages.map((m) => [m.id, m])), [messages]);

  useEffect(() => {
    const refresh = () => { void qc.invalidateQueries({ queryKey: ["chat-reactions", threadId] }); };
    const channel = supabase
      .channel(`chat-reactions-${threadId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_message_reactions", filter: `thread_id=eq.${threadId}` }, refresh)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_message_reactions", filter: `thread_id=eq.${threadId}` }, refresh)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [threadId, qc]);

  // Mark received messages as seen while the conversation is on screen
  useEffect(() => {
    const mark = () => {
      if (document.visibilityState !== "visible") return;
      if (!messages.some((m) => m.sender_id !== user.id && !m.read_at)) return;
      void supabase
        .from("chat_messages")
        .update({ read_at: new Date().toISOString() })
        .eq("thread_id", threadId)
        .neq("sender_id", user.id)
        .is("read_at", null)
        .then(() => {});
    };
    mark();
    document.addEventListener("visibilitychange", mark);
    return () => document.removeEventListener("visibilitychange", mark);
  }, [messages, threadId, user.id]);

  // Realtime: live locations
  useEffect(() => {
    const channel = supabase
      .channel(`live-locations-${threadId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "live_locations", filter: `thread_id=eq.${threadId}` },
        () => { void qc.invalidateQueries({ queryKey: ["live-locations", threadId] }); },
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [threadId, qc]);

  // Autoscroll
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length]);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const notifySafe = (messageId: string) => {
    void notify({ data: { messageId } }).catch(() => {});
  };

  const patchMessage = (row: ChatMessage) => {
    qc.setQueryData(["chat-messages", threadId], (prev: ChatMessage[] = []) =>
      prev.map((m) => (m.id === row.id ? row : m)),
    );
  };

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    if (editing) {
      const { data, error } = await supabase
        .from("chat_messages")
        .update({ body })
        .eq("id", editing.id)
        .select("*")
        .maybeSingle();
      setSending(false);
      if (error || !data) {
        toast.error(error?.message ?? "Não foi possível editar a mensagem.");
        return;
      }
      patchMessage(data);
      setEditing(null);
      setText("");
      return;
    }
    const { data, error } = await supabase
      .from("chat_messages")
      .insert({ thread_id: threadId, sender_id: user.id, body, ...(replyTo ? { reply_to_id: replyTo.id } : {}) })
      .select("id")
      .maybeSingle();
    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (data?.id) notifySafe(data.id);
    setReplyTo(null);
    setText("");
    inputRef.current?.focus();
  };

  const startReply = (m: ChatMessage) => {
    setEditing(null);
    setReplyTo(m);
    inputRef.current?.focus();
  };

  const startEdit = (m: ChatMessage) => {
    setReplyTo(null);
    setEditing(m);
    setText(m.body);
    inputRef.current?.focus();
  };

  const cancelCompose = () => {
    if (editing) setText("");
    setEditing(null);
    setReplyTo(null);
  };

  const deleteMessage = async (m: ChatMessage) => {
    const { data, error } = await supabase
      .from("chat_messages")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", m.id)
      .select("*")
      .maybeSingle();
    if (error || !data) {
      toast.error(error?.message ?? "Não foi possível apagar a mensagem.");
      return;
    }
    patchMessage(data);
    if (editing?.id === m.id || replyTo?.id === m.id) cancelCompose();
    void qc.invalidateQueries({ queryKey: ["chat-reactions", threadId] });
  };

  const myReactionFor = (id: string) =>
    reactionRows.find((r) => r.message_id === id && r.user_id === user.id)?.emoji ?? null;

  const react = async (m: ChatMessage, emoji: string) => {
    const next = myReactionFor(m.id) === emoji ? null : emoji;
    qc.setQueryData(["chat-reactions", threadId], (prev: ReactionRow[] = []) => [
      ...prev.filter((r) => !(r.message_id === m.id && r.user_id === user.id)),
      ...(next ? [{ message_id: m.id, user_id: user.id, emoji: next }] : []),
    ]);
    const { error } = await supabase
      .from("chat_message_reactions")
      .upsert({ message_id: m.id, thread_id: threadId, user_id: user.id, emoji: next }, { onConflict: "message_id,user_id" });
    if (error) {
      toast.error("Não foi possível reagir agora.");
      void qc.invalidateQueries({ queryKey: ["chat-reactions", threadId] });
    }
  };

  const copyMessage = async (m: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(m.body);
      toast.success("Mensagem copiada");
    } catch {
      toast.error("Não foi possível copiar.");
    }
  };

  const jumpTo = (id: string) => {
    document.getElementById(`msg-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const sendCurrentLocation = async () => {
    setSheetOpen(false);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast.error("Localização não disponível neste dispositivo");
      return;
    }
    const pos = await new Promise<GeolocationPosition | null>((resolve) =>
      navigator.geolocation.getCurrentPosition(
        (p) => resolve(p),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 10000 },
      ),
    );
    if (!pos) {
      toast.error("Permita o acesso à localização para compartilhar");
      return;
    }
    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        thread_id: threadId,
        sender_id: user.id,
        kind: "location",
        body: "Localização atual",
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      })
      .select("id")
      .maybeSingle();
    if (error) {
      toast.error(error.message);
      return;
    }
    if (data?.id) notifySafe(data.id);
  };

  const startLive = async (minutes: number) => {
    setSheetOpen(false);
    await live.start(minutes);
    void qc.invalidateQueries({ queryKey: ["live-locations", threadId] });
  };

  if (!loadingThread && (!thread?.peladas || !conversationWindow(thread.peladas, now).open)) return <div className="min-h-screen bg-background grid place-items-center text-center text-foreground"><div><h2 className="text-xl font-bold">Conversa indisponível</h2><p className="mt-3 text-muted-foreground">Esta conversa está fora do período de funcionamento.</p><Button variant="link" onClick={() => navigate({ to: '/chat' })}>Voltar às conversas</Button></div></div>;
  return (
    <div className="h-screen bg-navy flex flex-col">
      <header className="pt-12 px-4 pb-3 flex items-center gap-3 border-b border-white/10 bg-navy-soft">
        <button onClick={() => navigate({ to: "/chat" })} className="size-10 rounded-full grid place-items-center">
          <ArrowLeft className="size-5 text-white" />
        </button>
        <div className="size-10 rounded-full bg-cyan/20 grid place-items-center overflow-hidden flex-none">
          {other?.avatar_url ? (
            <img src={other.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-cyan font-bold">{(other?.name ?? "?")[0]?.toUpperCase()}</span>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-white font-bold truncate">{other?.name ?? "..."}</p>
          <p className="text-xs text-cyan/70 truncate">{(thread?.peladas as any)?.name ?? ""}</p>
        </div>
      </header>

      {liveRows.map((row) => (
        <LiveLocationBanner
          key={row.id}
          row={row}
          isMine={row.user_id === user.id}
          label={row.user_id === user.id ? "Você" : (other?.name ?? "Participante")}
          onStop={async () => {
            await live.stop();
            void qc.invalidateQueries({ queryKey: ["live-locations", threadId] });
          }}
        />
      ))}

      <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {messages.length === 0 && (
          <p className="text-center text-white/40 text-sm mt-8">Comece a conversa 👋</p>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === user.id;
          const isLocation = m.kind === "location" || m.kind === "live_location";
          const replied = m.reply_to_id ? (byId.get(m.reply_to_id) ?? null) : null;
          return (
            <ChatMessageBubble
              key={m.id}
              m={m}
              mine={mine}
              replied={replied}
              repliedAuthor={replied?.sender_id === user.id ? "Você" : (other?.name ?? "Participante")}
              reactions={reactions.get(m.id) ?? []}
              onReply={startReply}
              onActions={setActionFor}
              onReact={(msg, emoji) => void react(msg, emoji)}
              onJump={jumpTo}
            >
              {isLocation && m.latitude != null && m.longitude != null ? (
                <div className="py-1">
                  <LocationMessageCard
                    lat={m.latitude}
                    lng={m.longitude}
                    live={m.kind === "live_location"}
                    mine={mine}
                  />
                  {m.body && (
                    <p className={`text-[11px] mt-1.5 ${mine ? "text-navy/70" : "text-white/60"}`}>{m.body}</p>
                  )}
                </div>
              ) : (
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
              )}
            </ChatMessageBubble>
          );
        })}
      </div>

      {(replyTo || editing) && (
        <div className="px-4 py-2 border-t border-white/10 bg-navy-soft flex items-center gap-3">
          {editing ? <Pencil className="size-4 text-cyan flex-none" /> : <Reply className="size-4 text-cyan flex-none" />}
          <div className="flex-1 min-w-0 border-l-2 border-cyan pl-2">
            <p className="text-[11px] font-bold text-cyan">
              {editing
                ? "Editando mensagem"
                : `Respondendo a ${replyTo?.sender_id === user.id ? "você" : (other?.name ?? "participante")}`}
            </p>
            <p className="text-xs text-white/60 truncate">{messagePreview((editing ?? replyTo)!)}</p>
          </div>
          <button type="button" onClick={cancelCompose} className="size-8 rounded-full bg-navy grid place-items-center flex-none" aria-label="Cancelar">
            <X className="size-4 text-white" />
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => { e.preventDefault(); send(); }}
        className="p-3 border-t border-white/10 bg-navy-soft flex items-center gap-2 pb-safe"
      >
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="size-11 rounded-full bg-navy border border-white/10 grid place-items-center active:scale-95 transition-transform"
          aria-label="Compartilhar localização"
        >
          <MapPin className="size-5 text-cyan" />
        </button>
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Mensagem..."
          maxLength={2000}
          className="flex-1 px-4 py-3 rounded-full bg-navy border border-white/10 text-white text-sm focus:border-cyan outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="size-11 rounded-full bg-cyan text-navy grid place-items-center disabled:opacity-30 active:scale-95 transition-transform"
          aria-label={editing ? "Salvar edição" : "Enviar"}
        >
          {editing ? <Check className="size-5" strokeWidth={2.5} /> : <Send className="size-5" strokeWidth={2.5} />}
        </button>
      </form>

      {actionFor && (
        <ChatMessageActions
          m={actionFor}
          me={user.id}
          myReaction={myReactionFor(actionFor.id)}
          onClose={() => setActionFor(null)}
          onReact={(emoji) => { void react(actionFor, emoji); setActionFor(null); }}
          onReply={() => { startReply(actionFor); setActionFor(null); }}
          onEdit={() => { startEdit(actionFor); setActionFor(null); }}
          onDelete={() => { void deleteMessage(actionFor); setActionFor(null); }}
          onCopy={() => { void copyMessage(actionFor); setActionFor(null); }}
        />
      )}

      {sheetOpen && (
        <LocationShareSheet
          onClose={() => setSheetOpen(false)}
          onSendCurrent={() => void sendCurrentLocation()}
          onStartLive={(m) => void startLive(m)}
        />
      )}
    </div>
  );
}
