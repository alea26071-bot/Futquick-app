// Browser-safe rules for private chat messages: reactions, read receipts, swipe gestures.
export const REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏", "🔥", "⚽"] as const;

export const REPLY_SWIPE_MAX = 72;
export const REPLY_SWIPE_TRIGGER = 56;

export type ChatMessageLike = {
  id: string;
  sender_id: string;
  kind: string;
  body: string;
  read_at?: string | null;
  deleted_at?: string | null;
  edited_at?: string | null;
};

export type ReactionRow = { message_id: string; user_id: string; emoji: string | null };
export type ReactionSummary = { emoji: string; count: number; mine: boolean };

/** How far the bubble follows the finger; only rightward, mostly-horizontal drags count. */
export function replySwipeOffset(dx: number, dy: number): number {
  if (dx <= 0 || Math.abs(dy) > Math.abs(dx)) return 0;
  return Math.min(dx, REPLY_SWIPE_MAX);
}

/** A notification is removed when dragged past a third of its width (at least 96px). */
export function shouldDismissSwipe(dx: number, width: number): boolean {
  return Math.abs(dx) >= Math.max(96, width * 0.35);
}

export function summarizeReactions(rows: ReactionRow[], me: string): Map<string, ReactionSummary[]> {
  const out = new Map<string, ReactionSummary[]>();
  for (const row of rows) {
    if (!row.emoji) continue;
    const list = out.get(row.message_id) ?? [];
    const found = list.find((r) => r.emoji === row.emoji);
    if (found) {
      found.count += 1;
      if (row.user_id === me) found.mine = true;
    } else {
      list.push({ emoji: row.emoji, count: 1, mine: row.user_id === me });
    }
    out.set(row.message_id, list);
  }
  return out;
}

/** Grey ticks until the other person opens the conversation, blue after. */
export function receiptState(m: Pick<ChatMessageLike, "read_at">): "sent" | "read" {
  return m.read_at ? "read" : "sent";
}

export function canEditMessage(m: ChatMessageLike, me: string): boolean {
  return m.sender_id === me && !m.deleted_at && m.kind === "text";
}

export function canDeleteMessage(m: ChatMessageLike, me: string): boolean {
  return m.sender_id === me && !m.deleted_at;
}

export function messagePreview(m: Pick<ChatMessageLike, "kind" | "body" | "deleted_at">): string {
  if (m.deleted_at) return "Mensagem apagada";
  if (m.kind === "location" || m.kind === "live_location") return "📍 Localização";
  return m.body;
}
