import { useEffect, useRef, useState, type ReactNode } from "react";
import { CheckCheck, Copy, Pencil, Reply, Trash2, X } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import {
  REACTION_EMOJIS,
  REPLY_SWIPE_TRIGGER,
  canDeleteMessage,
  canEditMessage,
  messagePreview,
  receiptState,
  replySwipeOffset,
  type ReactionSummary,
} from "@/lib/chat-messages";

export type ChatMessage = Tables<"chat_messages">;

const LONG_PRESS_MS = 450;

export function ChatMessageBubble({
  m,
  mine,
  replied,
  repliedAuthor,
  reactions,
  children,
  onReply,
  onActions,
  onReact,
  onJump,
}: {
  m: ChatMessage;
  mine: boolean;
  replied: ChatMessage | null;
  repliedAuthor: string;
  reactions: ReactionSummary[];
  children: ReactNode;
  onReply: (m: ChatMessage) => void;
  onActions: (m: ChatMessage) => void;
  onReact: (m: ChatMessage, emoji: string) => void;
  onJump: (id: string) => void;
}) {
  const [dx, setDx] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);
  const deleted = !!m.deleted_at;

  const clearTimer = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };
  useEffect(() => clearTimer, []);

  const time = new Date(m.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const read = receiptState(m) === "read";

  return (
    <div
      id={`msg-${m.id}`}
      className={`relative flex touch-pan-y ${mine ? "justify-end" : "justify-start"}`}
      onTouchStart={(e) => {
        if (deleted) return;
        const t = e.touches[0];
        if (!t) return;
        start.current = { x: t.clientX, y: t.clientY };
        longPressed.current = false;
        clearTimer();
        timer.current = setTimeout(() => {
          longPressed.current = true;
          setDx(0);
          onActions(m);
        }, LONG_PRESS_MS);
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (!t || !start.current) return;
        const moveX = t.clientX - start.current.x;
        const moveY = t.clientY - start.current.y;
        if (Math.abs(moveX) > 8 || Math.abs(moveY) > 8) clearTimer();
        if (!longPressed.current) setDx(replySwipeOffset(moveX, moveY));
      }}
      onTouchEnd={() => {
        clearTimer();
        if (!longPressed.current && dx >= REPLY_SWIPE_TRIGGER) onReply(m);
        start.current = null;
        setDx(0);
      }}
      onTouchCancel={() => {
        clearTimer();
        start.current = null;
        setDx(0);
      }}
      onContextMenu={(e) => {
        if (deleted) return;
        e.preventDefault();
        onActions(m);
      }}
    >
      <div
        className="absolute left-1 top-1/2 -translate-y-1/2 size-8 rounded-full bg-navy-soft border border-white/10 grid place-items-center pointer-events-none"
        style={{ opacity: Math.min(dx / REPLY_SWIPE_TRIGGER, 1), transform: `scale(${0.6 + Math.min(dx / REPLY_SWIPE_TRIGGER, 1) * 0.4})` }}
        aria-hidden
      >
        <Reply className="size-4 text-cyan" />
      </div>

      <div
        className={`max-w-[75%] min-w-0 flex flex-col ${mine ? "items-end" : "items-start"}`}
        style={{ transform: `translateX(${dx}px)`, transition: dx === 0 ? "transform 160ms ease-out" : "none" }}
      >
        <div
          className={`px-4 py-2 rounded-2xl text-sm select-none ${
            mine ? "bg-cyan text-navy rounded-br-sm" : "bg-navy-soft text-white rounded-bl-sm border border-white/5"
          }`}
          style={{ WebkitTouchCallout: "none" }}
        >
          {deleted ? (
            <p className="italic opacity-70">Mensagem apagada</p>
          ) : (
            <>
              {replied && (
                <button
                  type="button"
                  onClick={() => onJump(replied.id)}
                  className={`block w-full text-left mb-1.5 pl-2 pr-2 py-1 rounded-lg border-l-2 ${
                    mine ? "bg-navy/15 border-navy/60" : "bg-white/5 border-cyan"
                  }`}
                >
                  <span className={`block text-[11px] font-bold ${mine ? "" : "text-cyan"}`}>{repliedAuthor}</span>
                  <span className="block text-xs opacity-80 line-clamp-2 break-words">{messagePreview(replied)}</span>
                </button>
              )}
              {children}
            </>
          )}
        </div>

        {reactions.length > 0 && (
          <div className={`-mt-1.5 flex flex-wrap gap-1 ${mine ? "justify-end pr-1" : "pl-1"}`}>
            {reactions.map((r) => (
              <button
                key={r.emoji}
                type="button"
                onClick={() => onReact(m, r.emoji)}
                aria-label={`Reação ${r.emoji}${r.mine ? " (sua)" : ""}`}
                className={`px-1.5 py-0.5 rounded-full text-xs bg-navy-soft border ${
                  r.mine ? "border-cyan/40" : "border-white/10"
                } text-white active:scale-95 transition-transform`}
              >
                {r.emoji}
                {r.count > 1 && <span className="ml-0.5 text-[10px] text-white/60">{r.count}</span>}
              </button>
            ))}
          </div>
        )}

        <p className="mt-0.5 px-1 flex items-center gap-1 text-[10px] text-white/40">
          {m.edited_at && !deleted && <span>editada ·</span>}
          <span>{time}</span>
          {mine && !deleted && (
            <CheckCheck
              className={`size-3.5 ${read ? "text-cyan" : "text-white/40"}`}
              strokeWidth={2.5}
              aria-label={read ? "Vista" : "Enviada"}
            />
          )}
        </p>
      </div>
    </div>
  );
}

export function ChatMessageActions({
  m,
  me,
  myReaction,
  onClose,
  onReact,
  onReply,
  onEdit,
  onDelete,
  onCopy,
}: {
  m: ChatMessage;
  me: string;
  myReaction: string | null;
  onClose: () => void;
  onReact: (emoji: string) => void;
  onReply: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCopy: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const row =
    "w-full flex items-center gap-3 p-3.5 rounded-2xl bg-navy border border-white/10 text-left text-sm font-bold active:scale-[0.98] transition-transform";

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Ações da mensagem"
        className="bg-navy-soft rounded-t-3xl border-t border-white/10 p-5 pb-8 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <p className="flex-1 min-w-0 text-xs text-white/60 line-clamp-2 break-words">{messagePreview(m)}</p>
          <button onClick={onClose} className="size-9 rounded-full bg-navy grid place-items-center flex-none" aria-label="Fechar">
            <X className="size-4 text-white" />
          </button>
        </div>

        <div className="flex justify-between gap-1 mb-4">
          {REACTION_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => onReact(emoji)}
              aria-label={`Reagir com ${emoji}`}
              aria-pressed={myReaction === emoji}
              className={`size-10 rounded-full grid place-items-center text-xl active:scale-90 transition-transform border ${
                myReaction === emoji ? "bg-cyan/20 border-cyan/40" : "bg-navy border-white/10"
              }`}
            >
              {emoji}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <button type="button" onClick={onReply} className={`${row} text-white`}>
            <Reply className="size-4 text-cyan" /> Responder
          </button>
          {m.kind === "text" && (
            <button type="button" onClick={onCopy} className={`${row} text-white`}>
              <Copy className="size-4 text-cyan" /> Copiar
            </button>
          )}
          {canEditMessage(m, me) && (
            <button type="button" onClick={onEdit} className={`${row} text-white`}>
              <Pencil className="size-4 text-cyan" /> Editar
            </button>
          )}
          {canDeleteMessage(m, me) && (
            <button
              type="button"
              onClick={() => (confirming ? onDelete() : setConfirming(true))}
              className={`${row} text-destructive`}
            >
              <Trash2 className="size-4" /> {confirming ? "Toque de novo para apagar" : "Excluir"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
