import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  canDeleteMessage, canEditMessage, messagePreview, receiptState, replySwipeOffset,
  shouldDismissSwipe, summarizeReactions, REPLY_SWIPE_MAX,
} from './chat-messages';

const base = { id: 'm1', sender_id: 'me', kind: 'text', body: 'Oi' };

describe('chat message rules', () => {
  it('only the sender edits, and only live text messages', () => {
    assert.equal(canEditMessage(base, 'me'), true);
    assert.equal(canEditMessage(base, 'other'), false);
    assert.equal(canEditMessage({ ...base, kind: 'location' }, 'me'), false);
    assert.equal(canEditMessage({ ...base, deleted_at: '2026-12-23T10:00:00Z' }, 'me'), false);
  });
  it('only the sender deletes, once', () => {
    assert.equal(canDeleteMessage({ ...base, kind: 'location' }, 'me'), true);
    assert.equal(canDeleteMessage(base, 'other'), false);
    assert.equal(canDeleteMessage({ ...base, deleted_at: '2026-12-23T10:00:00Z' }, 'me'), false);
  });
  it('ticks turn blue only after the message is seen', () => {
    assert.equal(receiptState({ read_at: null }), 'sent');
    assert.equal(receiptState({ read_at: '2026-12-23T10:00:00Z' }), 'read');
  });
  it('a deleted message never shows its old text', () => {
    assert.equal(messagePreview({ ...base, body: 'segredo', deleted_at: '2026-12-23T10:00:00Z' }), 'Mensagem apagada');
    assert.equal(messagePreview({ ...base, kind: 'location' }), '📍 Localização');
  });
  it('groups reactions per message and ignores removed ones', () => {
    const map = summarizeReactions([
      { message_id: 'm1', user_id: 'me', emoji: '👍' },
      { message_id: 'm1', user_id: 'other', emoji: '👍' },
      { message_id: 'm2', user_id: 'other', emoji: null },
    ], 'me');
    assert.deepEqual(map.get('m1'), [{ emoji: '👍', count: 2, mine: true }]);
    assert.equal(map.has('m2'), false);
  });
  it('reply swipe follows only rightward horizontal drags', () => {
    assert.equal(replySwipeOffset(-30, 0), 0);
    assert.equal(replySwipeOffset(20, 40), 0);
    assert.equal(replySwipeOffset(40, 5), 40);
    assert.equal(replySwipeOffset(300, 0), REPLY_SWIPE_MAX);
  });
  it('notification is dismissed only after a clear swipe in either direction', () => {
    assert.equal(shouldDismissSwipe(60, 340), false);
    assert.equal(shouldDismissSwipe(130, 340), true);
    assert.equal(shouldDismissSwipe(-130, 340), true);
  });
});
